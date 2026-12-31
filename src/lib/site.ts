/**
 * Single source of truth for site configuration, domain, analytics, and monetization.
 * All monetization and tracking flags remain OFF (`false` / `''`) by default so
 * every tool ships 100% free, zero-signup, zero-paywall, and zero-tracker.
 */
export const SITE_URL = 'https://cleandevtools.com'
export const SITE_NAME = 'CleanDevTools'
export const SITE_DESCRIPTION =
  'Fast, free, clean and 100% private developer utilities that run entirely in your browser.'
export const CONTACT_EMAIL = 'support@cleandevtools.com'

export interface MonetizationFlags {
  adsEnabled: boolean
  analyticsEnabled: boolean
  supportBannerEnabled: boolean
  affiliateCtasEnabled: boolean
  digitalPacksEnabled: boolean
}

/** Master runtime switches — keep all `false` during free traffic growth. */
export const MONETIZATION_FLAGS: MonetizationFlags = {
  adsEnabled: false,
  analyticsEnabled: false,
  supportBannerEnabled: false,
  affiliateCtasEnabled: false,
  digitalPacksEnabled: false,
}

/** Ad & Analytics IDs — populated only when enabling corresponding flags above. */
export const ADSENSE_CLIENT_ID = '' // e.g. 'ca-pub-1234567890123456'
export const ADSENSE_SLOT_BANNER = '' // leaderboard unit, e.g. '1234567890'
export const ADSENSE_SLOT_RAIL = '' // medium rectangle unit
export const GOOGLE_ANALYTICS_ID = '' // e.g. 'G-XXXXXXXXXX'
export const CLOUDFLARE_ANALYTICS_TOKEN = '' // e.g. Cloudflare Web Analytics beacon token

/** Direct Tip / Sponsor / Payment Config */
export const SUPPORT_URL = '' // e.g. BuyMeACoffee, Stripe Payment Link, or Razorpay Page
export const SUPPORT_LABEL = 'Saved you from a paywall? Support CleanDevTools'
export const RAZORPAY_PAYMENT_URL = '' // Centralized from tool modules; stays dormant until needed

export interface PartnerRecommendation {
  title: string
  description: string
  cta: string
  url: string
}

export const PARTNER_RECOMMENDATIONS: Record<string, PartnerRecommendation> = {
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
  Data: {
    title: 'Automate high-volume spreadsheet & ETL pipelines',
    description: 'Connect recurring CSV, Parquet, and warehouse sync jobs without manual exports.',
    cta: 'Explore cloud ETL',
    url: '',
  },
  Text: {
    title: 'Accelerate remote job applications & docs',
    description: 'Track tailored applications, portfolios, and outreach templates cleanly.',
    cta: 'View creator kit',
    url: '',
  },
}

export interface DigitalPackOffer {
  title: string
  subtitle: string
  badge: string
  cta: string
  url: string
  priceLabel: string
}

/** Optional downloadable workbook/SOP packs (dormant until `digitalPacksEnabled` + `url` are set). */
export const DIGITAL_PACK_OFFERS: Record<string, DigitalPackOffer> = {
  'dpdp-ready': {
    title: 'DPDP 2027 MSME Workbook & Tracker Kit',
    subtitle: 'Offline Excel compliance tracker, breach SOP templates, and bilingual starter notices ready for teams.',
    badge: 'Optional Pro Pack',
    cta: 'View Starter Pack',
    url: '', // Ready for Gumroad / Razorpay link in future paid phase
    priceLabel: 'INR 499 / $9',
  },
  'gst-rcm-self-invoice': {
    title: 'GST Schema v1.2 & IRP Error Audit SOP',
    subtitle: 'Team reference sheet for RCMDOM/RCMIMP workflows, SAC mappings, and ERP cutoff checklists.',
    badge: 'Optional SOP Pack',
    cta: 'View Audit Pack',
    url: '',
    priceLabel: 'INR 299 / $5',
  },
}

export function resolveMonetizationState(params?: {
  category?: string
  toolId?: string
  flags?: MonetizationFlags
  supportUrl?: string
  adsenseClientId?: string
  gaId?: string
  cfToken?: string
  partners?: Record<string, PartnerRecommendation>
  packs?: Record<string, DigitalPackOffer>
}) {
  const flags = params?.flags ?? MONETIZATION_FLAGS
  const adsenseId = params?.adsenseClientId ?? ADSENSE_CLIENT_ID
  const gaId = params?.gaId ?? GOOGLE_ANALYTICS_ID
  const cfToken = params?.cfToken ?? CLOUDFLARE_ANALYTICS_TOKEN
  const supportUrl = params?.supportUrl ?? SUPPORT_URL
  const partners = params?.partners ?? PARTNER_RECOMMENDATIONS
  const packs = params?.packs ?? DIGITAL_PACK_OFFERS

  const partner = params?.category ? partners[params.category] : undefined
  const pack = params?.toolId ? packs[params.toolId] : undefined

  return {
    showAds: flags.adsEnabled && Boolean(adsenseId),
    analyticsActive: flags.analyticsEnabled && (Boolean(gaId) || Boolean(cfToken)),
    showSupport: flags.supportBannerEnabled && Boolean(supportUrl),
    supportUrl,
    showPartner: flags.affiliateCtasEnabled && Boolean(partner?.url),
    partner: flags.affiliateCtasEnabled && partner?.url ? partner : null,
    showPack: flags.digitalPacksEnabled && Boolean(pack?.url),
    pack: flags.digitalPacksEnabled && pack?.url ? pack : null,
  }
}

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString()
}
