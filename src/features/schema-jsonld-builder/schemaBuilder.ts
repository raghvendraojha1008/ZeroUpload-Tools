/**
 * Unified Schema.org @graph JSON-LD composer (linking Organization <-> WebSite <-> Entity)
 * plus Google Rich-Results Required/Recommended property auditor.
 */

export type PrimarySchemaType = 'Article' | 'Product' | 'SoftwareApplication' | 'FAQPage'

export interface GraphComposerInput {
  siteUrl: string
  orgName: string
  logoUrl?: string
  primaryType: PrimarySchemaType
  headlineOrName: string
  description: string
  pageUrl: string
  authorName?: string
  datePublished?: string
  price?: string
  currency?: string
  availability?: 'InStock' | 'OutOfStock' | 'PreOrder'
  appCategory?: string
  operatingSystem?: string
  faqPairs?: Array<{ q: string; a: string }>
}

export interface SchemaAuditFinding {
  severity: 'error' | 'warn'
  nodeType: string
  message: string
}

export interface SchemaAuditReport {
  validJson: boolean
  nodeCount: number
  detectedTypes: string[]
  usesGraph: boolean
  findings: SchemaAuditFinding[]
}

const REQUIRED_PROPS: Record<string, string[]> = {
  Organization: ['name', 'url'],
  WebSite: ['name', 'url'],
  Article: ['headline', 'author', 'datePublished'],
  BlogPosting: ['headline', 'author', 'datePublished'],
  NewsArticle: ['headline', 'author', 'datePublished'],
  Product: ['name', 'offers'],
  SoftwareApplication: ['name', 'applicationCategory', 'offers'],
  FAQPage: ['mainEntity'],
  BreadcrumbList: ['itemListElement'],
}

const RECOMMENDED_PROPS: Record<string, string[]> = {
  Article: ['image', 'publisher'],
  Product: ['image', 'description', 'aggregateRating'],
  SoftwareApplication: ['operatingSystem', 'description'],
  Organization: ['logo', 'sameAs'],
}

export function buildJsonLdGraph(input: GraphComposerInput): string {
  const base = input.siteUrl.trim().replace(/\/$/, '') || 'https://example.com'
  const orgId = `${base}/#organization`
  const webId = `${base}/#website`
  const pageUrl = input.pageUrl.trim() || `${base}/`

  const orgNode: Record<string, unknown> = {
    '@type': 'Organization',
    '@id': orgId,
    name: input.orgName.trim() || 'Example Organization',
    url: base,
  }
  if (input.logoUrl?.trim()) orgNode.logo = input.logoUrl.trim()

  const websiteNode: Record<string, unknown> = {
    '@type': 'WebSite',
    '@id': webId,
    name: input.orgName.trim() || 'Example Website',
    url: base,
    publisher: { '@id': orgId },
  }

  let primaryNode: Record<string, unknown>
  if (input.primaryType === 'Article') {
    primaryNode = {
      '@type': 'Article',
      '@id': `${pageUrl}#article`,
      headline: input.headlineOrName.trim() || 'Article Headline',
      description: input.description.trim(),
      url: pageUrl,
      datePublished: input.datePublished || '2026-12-26',
      author: { '@type': 'Person', name: input.authorName?.trim() || 'Editorial Team' },
      publisher: { '@id': orgId },
      isPartOf: { '@id': webId },
    }
  } else if (input.primaryType === 'Product') {
    primaryNode = {
      '@type': 'Product',
      '@id': `${pageUrl}#product`,
      name: input.headlineOrName.trim() || 'Product Name',
      description: input.description.trim(),
      url: pageUrl,
      brand: { '@id': orgId },
      offers: {
        '@type': 'Offer',
        price: input.price?.trim() || '49.00',
        priceCurrency: input.currency?.trim() || 'USD',
        availability: `https://schema.org/${input.availability || 'InStock'}`,
        url: pageUrl,
      },
    }
  } else if (input.primaryType === 'SoftwareApplication') {
    primaryNode = {
      '@type': 'SoftwareApplication',
      '@id': `${pageUrl}#app`,
      name: input.headlineOrName.trim() || 'Web Utility',
      description: input.description.trim(),
      url: pageUrl,
      applicationCategory: input.appCategory?.trim() || 'DeveloperApplication',
      operatingSystem: input.operatingSystem?.trim() || 'All',
      publisher: { '@id': orgId },
      offers: {
        '@type': 'Offer',
        price: input.price?.trim() || '0',
        priceCurrency: input.currency?.trim() || 'USD',
      },
    }
  } else {
    primaryNode = {
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      url: pageUrl,
      isPartOf: { '@id': webId },
      mainEntity: (input.faqPairs ?? [])
        .filter((f) => f.q.trim() && f.a.trim())
        .map((f) => ({
          '@type': 'Question',
          name: f.q.trim(),
          acceptedAnswer: { '@type': 'Answer', text: f.a.trim() },
        })),
    }
  }

  return JSON.stringify(
    {
      '@context': 'https://schema.org',
      '@graph': [orgNode, websiteNode, primaryNode],
    },
    null,
    2,
  )
}

export function auditJsonLd(rawJson: string): SchemaAuditReport {
  let parsed: unknown
  try {
    const cleaned = rawJson
      .trim()
      .replace(/^<script[^>]*>/i, '')
      .replace(/<\/script>$/i, '')
      .trim()
    parsed = JSON.parse(cleaned)
  } catch (err: unknown) {
    return {
      validJson: false,
      nodeCount: 0,
      detectedTypes: [],
      usesGraph: false,
      findings: [
        {
          severity: 'error',
          nodeType: 'JSON',
          message: err instanceof Error ? `Invalid JSON syntax: ${err.message}` : 'Invalid JSON syntax',
        },
      ],
    }
  }

  const root = parsed as Record<string, unknown>
  const usesGraph = Array.isArray(root['@graph'])
  const nodes: Array<Record<string, unknown>> = usesGraph
    ? (root['@graph'] as Array<Record<string, unknown>>)
    : Array.isArray(parsed)
      ? (parsed as Array<Record<string, unknown>>)
      : [root]

  const findings: SchemaAuditFinding[] = []
  const detectedTypes: string[] = []

  if (!root['@context']) {
    findings.push({
      severity: 'error',
      nodeType: 'Root',
      message: 'Missing `"@context": "https://schema.org"`.',
    })
  }

  for (const node of nodes) {
    if (!node || typeof node !== 'object') continue
    const rawType = node['@type']
    const typeName = Array.isArray(rawType) ? String(rawType[0] ?? '') : String(rawType ?? '')
    if (!typeName) {
      findings.push({ severity: 'error', nodeType: 'Node', message: 'Entity is missing `@type`.' })
      continue
    }
    detectedTypes.push(typeName)

    for (const req of REQUIRED_PROPS[typeName] ?? []) {
      const val = node[req]
      const emptyArray = Array.isArray(val) && val.length === 0
      if (val === undefined || val === null || val === '' || emptyArray) {
        findings.push({
          severity: 'error',
          nodeType: typeName,
          message: `Missing required Google Rich-Results property \`${req}\` on ${typeName}.`,
        })
      }
    }

    for (const rec of RECOMMENDED_PROPS[typeName] ?? []) {
      if (node[rec] === undefined || node[rec] === '') {
        findings.push({
          severity: 'warn',
          nodeType: typeName,
          message: `Recommended property \`${rec}\` is absent on ${typeName}.`,
        })
      }
    }
  }

  if (!usesGraph && nodes.length === 1) {
    findings.push({
      severity: 'warn',
      nodeType: 'Architecture',
      message: 'Standalone flat node: linking Organization, WebSite, and entity inside `@graph` via `@id` gives crawlers clearer site-wide context.',
    })
  }

  return {
    validJson: true,
    nodeCount: nodes.length,
    detectedTypes,
    usesGraph,
    findings,
  }
}
