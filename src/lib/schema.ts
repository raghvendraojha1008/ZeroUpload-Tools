import type { PageMeta } from './pageMeta'
import { SITE_NAME, SITE_URL } from './site'

/** Site-level entity for structured data. */
export function buildWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    description:
      'Fast, free and 100% private developer utilities that run entirely in the browser.',
  }
}

/** Generic page entity for routes without a tool-specific schema. */
export function buildWebPageSchema(meta: PageMeta) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `${meta.title} · ${SITE_NAME}`,
    description: meta.description,
    url: new URL(meta.path, SITE_URL).toString(),
    isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
  }
}

/** Machine-readable ItemList of all utilities on the homepage. */
export function buildToolListSchema(tools: Array<{ name: string; href: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${SITE_NAME} Utilities Directory`,
    numberOfItems: tools.length,
    itemListElement: tools.map((tool, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: tool.name,
      url: new URL(tool.href, SITE_URL).toString(),
    })),
  }
}
