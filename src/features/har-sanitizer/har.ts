export interface HarHeader {
  name: string
  value: string
}

export interface HarEntry {
  request?: {
    method?: string
    url?: string
    headers?: HarHeader[]
    cookies?: Array<{ name: string; value: string }>
    queryString?: Array<{ name: string; value: string }>
    postData?: { mimeType?: string; text?: string }
  }
  response?: {
    status?: number
    statusText?: string
    headers?: HarHeader[]
    cookies?: Array<{ name: string; value: string }>
  }
  serverIPAddress?: string
  time?: number
}

export interface HarSanitizeOptions {
  stripAuthHeaders: boolean
  stripCookies: boolean
  stripQuerySecrets: boolean
  stripPostBodies: boolean
  stripServerIps: boolean
}

export interface HarSummaryItem {
  index: number
  method: string
  status: number
  url: string
  redactedCount: number
  curl: string
}

export interface HarSanitizeResult {
  sanitizedJson: string
  entries: HarSummaryItem[]
  totalRedactions: number
  error?: string
}

const SENSITIVE_HEADER_RE = /^(authorization|proxy-authorization|x-api-key|x-auth-token|api-key|x-csrf-token|x-xsrf-token|x-session-token|cookie|set-cookie)$/i
const SENSITIVE_QUERY_RE = /^(token|access_token|refresh_token|api_key|apikey|key|secret|password|sig|signature|auth|code|session)$/i

function sanitizeUrl(rawUrl: string, stripQuerySecrets: boolean): { url: string; count: number } {
  if (!stripQuerySecrets) return { url: rawUrl, count: 0 }
  try {
    const u = new URL(rawUrl)
    let count = 0
    for (const [k] of u.searchParams.entries()) {
      if (SENSITIVE_QUERY_RE.test(k)) {
        u.searchParams.set(k, '[REDACTED]')
        count++
      }
    }
    return { url: u.toString(), count }
  } catch {
    return { url: rawUrl, count: 0 }
  }
}

function buildCurl(method: string, url: string, headers: HarHeader[], body?: string): string {
  const parts = [`curl -X ${method} ${JSON.stringify(url)}`]
  for (const h of headers.slice(0, 12)) {
    if (h.name.startsWith(':')) continue
    parts.push(`-H ${JSON.stringify(`${h.name}: ${h.value}`)}`)
  }
  if (body && method !== 'GET') {
    parts.push(`-d ${JSON.stringify(body)}`)
  }
  return parts.join(' \\\n  ')
}

export function sanitizeHar(rawJson: string, options: HarSanitizeOptions): HarSanitizeResult {
  if (!rawJson.trim()) {
    return { sanitizedJson: '', entries: [], totalRedactions: 0 }
  }

  let root: { log?: { entries?: HarEntry[] } }
  try {
    root = JSON.parse(rawJson)
  } catch (err: unknown) {
    return {
      sanitizedJson: '',
      entries: [],
      totalRedactions: 0,
      error: err instanceof Error ? err.message : 'Invalid JSON',
    }
  }

  if (!root?.log || !Array.isArray(root.log.entries)) {
    return {
      sanitizedJson: '',
      entries: [],
      totalRedactions: 0,
      error: 'Not a valid HAR file (missing log.entries array).',
    }
  }

  const clone = structuredClone(root) as { log: { entries: HarEntry[] } }
  const summaries: HarSummaryItem[] = []
  let totalRedactions = 0

  clone.log.entries.forEach((entry, idx) => {
    let entryRedactions = 0
    const req = entry.request ?? {}
    const res = entry.response ?? {}

    if (req.url) {
      const { url, count } = sanitizeUrl(req.url, options.stripQuerySecrets)
      req.url = url
      entryRedactions += count
    }

    if (options.stripQuerySecrets && Array.isArray(req.queryString)) {
      for (const q of req.queryString) {
        if (SENSITIVE_QUERY_RE.test(q.name)) {
          q.value = '[REDACTED]'
          entryRedactions++
        }
      }
    }

    const scrubHeaders = (headers?: HarHeader[]) => {
      if (!Array.isArray(headers)) return
      for (const h of headers) {
        const isCookieHeader = /^(cookie|set-cookie)$/i.test(h.name)
        const isAuthHeader = SENSITIVE_HEADER_RE.test(h.name) && !isCookieHeader
        if ((options.stripCookies && isCookieHeader) || (options.stripAuthHeaders && isAuthHeader)) {
          h.value = '[REDACTED]'
          entryRedactions++
        }
      }
    }

    scrubHeaders(req.headers)
    scrubHeaders(res.headers)

    if (options.stripCookies) {
      if (Array.isArray(req.cookies) && req.cookies.length > 0) {
        entryRedactions += req.cookies.length
        req.cookies = req.cookies.map((c) => ({ ...c, value: '[REDACTED]' }))
      }
      if (Array.isArray(res.cookies) && res.cookies.length > 0) {
        entryRedactions += res.cookies.length
        res.cookies = res.cookies.map((c) => ({ ...c, value: '[REDACTED]' }))
      }
    }

    if (options.stripPostBodies && req.postData?.text) {
      req.postData.text = '[REDACTED]'
      entryRedactions++
    }

    if (options.stripServerIps && entry.serverIPAddress) {
      entry.serverIPAddress = '0.0.0.0'
      entryRedactions++
    }

    totalRedactions += entryRedactions

    summaries.push({
      index: idx + 1,
      method: req.method ?? 'GET',
      status: res.status ?? 0,
      url: req.url ?? '',
      redactedCount: entryRedactions,
      curl: buildCurl(req.method ?? 'GET', req.url ?? '', req.headers ?? [], req.postData?.text),
    })
  })

  return {
    sanitizedJson: JSON.stringify(clone, null, 2),
    entries: summaries,
    totalRedactions,
  }
}
