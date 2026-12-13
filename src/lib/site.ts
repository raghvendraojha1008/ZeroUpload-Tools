/**
 * Single source of truth for site configuration, domain, and monetization.
 * Update these values when you attach your custom domain or get approved for AdSense.
 */
export const SITE_URL = 'https://cleandevtools.com'
export const SITE_NAME = 'CleanDevTools'
export const SITE_DESCRIPTION = 'Fast, free, clean and 100% private developer utilities that run entirely in your browser.'
export const CONTACT_EMAIL = 'support@cleandevtools.com'

/**
 * Monetization & Analytics Configuration
 * Leave empty or replace with your actual IDs when ready.
 */
export const ADSENSE_CLIENT_ID = '' // e.g. 'ca-pub-1234567890123456'
export const ADSENSE_SLOT_BANNER = '' // leaderboard unit, e.g. '1234567890'
export const ADSENSE_SLOT_RAIL = '' // medium rectangle unit
export const GOOGLE_ANALYTICS_ID = '' // e.g. 'G-XXXXXXXXXX'

/**
 * Direct Tip / Sponsor & Contextual Affiliate Links
 * Leave `url` empty to hide the card until you add your real Stripe Payment Link,
 * BuyMeACoffee URL, or Wise / DigitalOcean / Cloudflare partner URL.
 */
export const SUPPORT_URL = '' // e.g. 'https://buymeacoffee.com/yourname' or Stripe Payment Link
export const SUPPORT_LABEL = 'Saved you from a paywall? Support CleanDevTools'

export const PARTNER_RECOMMENDATIONS: Record<
  string,
  { title: string; description: string; cta: string; url: string }
> = {
  Finance: {
    title: 'Cut international client wire fees',
    description: 'Receive USD, EUR, and GBP payments with real mid-market exchange rates via Wise Business.',
    cta: 'Explore Wise Business',
    url: '',
  },
  Security: {
    title: 'Sync team .env secrets safely',
    description: 'Need automated secret rotation across CI/CD and production servers?',
    cta: 'Check Doppler / 1Password',
    url: '',
  },
  Dev: {
    title: 'Deploy your APIs on fast cloud infrastructure',
    description: 'Spin up managed Postgres, workers, and containers in seconds.',
    cta: 'Get cloud credits',
    url: '',
  },
}

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString()
}
