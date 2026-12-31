import {
  CLOUDFLARE_ANALYTICS_TOKEN,
  GOOGLE_ANALYTICS_ID,
  MONETIZATION_FLAGS,
} from './site'

let initialized = false

function hasAnalyticsConsent(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const raw = window.localStorage.getItem('dpdp_consent_v1')
    if (!raw) return true
    const parsed = JSON.parse(raw) as { choice?: string }
    return parsed?.choice !== 'essential_only'
  } catch {
    return true
  }
}

/**
 * Loads configured analytics strictly when `MONETIZATION_FLAGS.analyticsEnabled` is true
 * and an ID/token exists; performs zero network activity while dormant.
 */
export function trackPageView(pathname: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  if (!MONETIZATION_FLAGS.analyticsEnabled) return
  if (!GOOGLE_ANALYTICS_ID && !CLOUDFLARE_ANALYTICS_TOKEN) return

  if (GOOGLE_ANALYTICS_ID && hasAnalyticsConsent()) {
    const w = window as unknown as {
      dataLayer?: unknown[]
      gtag?: (...args: unknown[]) => void
    }
    if (!initialized) {
      w.dataLayer = w.dataLayer ?? []
      w.gtag =
        w.gtag ??
        function gtag(...args: unknown[]) {
          w.dataLayer?.push(args)
        }
      const script = document.createElement('script')
      script.async = true
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GOOGLE_ANALYTICS_ID)}`
      document.head.appendChild(script)
      w.gtag('js', new Date())
      w.gtag('config', GOOGLE_ANALYTICS_ID, { send_page_view: false })
      initialized = true
    }
    w.gtag?.('event', 'page_view', { page_path: pathname })
  }

  if (CLOUDFLARE_ANALYTICS_TOKEN && !document.getElementById('cdt-cf-beacon')) {
    const cf = document.createElement('script')
    cf.id = 'cdt-cf-beacon'
    cf.defer = true
    cf.src = 'https://static.cloudflareinsights.com/beacon.min.js'
    cf.setAttribute('data-cf-beacon', JSON.stringify({ token: CLOUDFLARE_ANALYTICS_TOKEN }))
    document.body.appendChild(cf)
  }
}
