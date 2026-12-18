export interface SamlDecodedResult {
  xml: string
  issuer: string
  nameId: string
  audience: string
  notBefore: string
  notOnOrAfter: string
  attributes: Array<{ name: string; value: string }>
  encodingDetected: 'Raw XML' | 'Base64' | 'Base64 + Deflate'
  error?: string
}

function prettyXml(xml: string): string {
  const reg = /(>)(<)(\/*)/g
  const formatted = xml.replace(reg, '$1\n$2$3')
  let pad = 0
  return formatted
    .split('\n')
    .map((node) => {
      let indent = 0
      if (node.match(/.+<\/\w[^>]*>$/)) {
        indent = 0
      } else if (node.match(/^<\/\w/)) {
        if (pad !== 0) pad -= 1
      } else if (node.match(/^<\w([^>]*[^/])?>.*$/)) {
        indent = 1
      }
      const line = '  '.repeat(pad) + node
      pad += indent
      return line
    })
    .join('\n')
}

function extractTag(xml: string, localName: string): string {
  const re = new RegExp(`<(?:[\\w-]+:)?${localName}[^>]*>([^<]+)</(?:[\\w-]+:)?${localName}>`, 'i')
  return re.exec(xml)?.[1]?.trim() ?? ''
}

function extractAttributes(xml: string): Array<{ name: string; value: string }> {
  const attrs: Array<{ name: string; value: string }> = []
  const blockRe = /<(?:\w+:)?Attribute\b[^>]*Name=["']([^"']+)["'][^>]*>([\s\S]*?)<\/(?:\w+:)?Attribute>/gi
  let m: RegExpExecArray | null
  while ((m = blockRe.exec(xml)) !== null) {
    const valMatch = /<(?:\w+:)?AttributeValue[^>]*>([\s\S]*?)<\/(?:\w+:)?AttributeValue>/i.exec(m[2])
    attrs.push({ name: m[1], value: valMatch ? valMatch[1].trim() : '' })
  }
  return attrs
}

async function tryInflateRaw(bytes: Uint8Array): Promise<string | null> {
  if (typeof DecompressionStream === 'undefined') return null
  try {
    const ds = new DecompressionStream('deflate-raw')
    const writer = ds.writable.getWriter()
    const copy = new Uint8Array(bytes.byteLength)
    copy.set(bytes)
    writer.write(copy)
    writer.close()
    const res = await new Response(ds.readable).text()
    return res
  } catch {
    return null
  }
}

export async function decodeSamlPayload(rawInput: string): Promise<SamlDecodedResult> {
  const trimmed = rawInput.trim()
  if (!trimmed) {
    return {
      xml: '',
      issuer: '',
      nameId: '',
      audience: '',
      notBefore: '',
      notOnOrAfter: '',
      attributes: [],
      encodingDetected: 'Raw XML',
    }
  }

  let candidate = trimmed
  // Handle full redirect query string if pasted
  const qMatch = candidate.match(/(?:SAMLRequest|SAMLResponse)=([^&\s]+)/i)
  if (qMatch) {
    candidate = decodeURIComponent(qMatch[1])
  } else if (/%[0-9A-F]{2}/i.test(candidate) && !candidate.startsWith('<')) {
    try {
      candidate = decodeURIComponent(candidate)
    } catch {
      /* ignore */
    }
  }

  let xml = ''
  let encodingDetected: SamlDecodedResult['encodingDetected'] = 'Raw XML'

  if (candidate.startsWith('<')) {
    xml = candidate
  } else {
    try {
      const bin = atob(candidate.replace(/\s+/g, ''))
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0))
      const text = new TextDecoder().decode(bytes)
      if (text.trim().startsWith('<')) {
        xml = text
        encodingDetected = 'Base64'
      } else {
        const inflated = await tryInflateRaw(bytes)
        if (inflated && inflated.trim().startsWith('<')) {
          xml = inflated
          encodingDetected = 'Base64 + Deflate'
        } else {
          return {
            xml: '',
            issuer: '',
            nameId: '',
            audience: '',
            notBefore: '',
            notOnOrAfter: '',
            attributes: [],
            encodingDetected: 'Base64',
            error: 'Decoded bytes are not valid XML or DEFLATE-compressed SAML.',
          }
        }
      }
    } catch (err: unknown) {
      return {
        xml: '',
        issuer: '',
        nameId: '',
        audience: '',
        notBefore: '',
        notOnOrAfter: '',
        attributes: [],
        encodingDetected: 'Base64',
        error: err instanceof Error ? err.message : 'Invalid Base64 SAML input.',
      }
    }
  }

  const condMatch = /<(?:\w+:)?Conditions\b([^>]*)>/i.exec(xml)
  const condAttrs = condMatch?.[1] ?? ''
  const notBefore = /NotBefore=["']([^"']+)["']/i.exec(condAttrs)?.[1] ?? ''
  const notOnOrAfter = /NotOnOrAfter=["']([^"']+)["']/i.exec(condAttrs)?.[1] ?? ''

  return {
    xml: prettyXml(xml),
    issuer: extractTag(xml, 'Issuer'),
    nameId: extractTag(xml, 'NameID'),
    audience: extractTag(xml, 'Audience'),
    notBefore,
    notOnOrAfter,
    attributes: extractAttributes(xml),
    encodingDetected,
  }
}
