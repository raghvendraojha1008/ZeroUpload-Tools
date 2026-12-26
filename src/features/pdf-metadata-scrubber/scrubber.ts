import { PDFArray, PDFDict, PDFDocument, PDFName, PDFRawStream } from 'pdf-lib'

export interface PdfMetadataFields {
  title: string
  author: string
  subject: string
  keywords: string
  creator: string
  producer: string
  creationDate: string
  modificationDate: string
}

export interface PdfAuditReport {
  pageCount: number
  fileBytes: number
  info: PdfMetadataFields
  hasXmpMetadata: boolean
  xmpBytes: number
  annotationCount: number
  embeddedFileCount: number
  hasJavaScriptRisk: boolean
  hasFormFields: boolean
  sha256: string
}

export interface PdfScrubOptions {
  stripInfoDict: boolean
  stripXmpMetadata: boolean
  stripAnnotations: boolean
  stripEmbeddedFiles: boolean
  stripJavaScriptActions: boolean
  clearDates: boolean
  preserveTitle: boolean
}

export const DEFAULT_SCRUB_OPTIONS: PdfScrubOptions = {
  stripInfoDict: true,
  stripXmpMetadata: true,
  stripAnnotations: true,
  stripEmbeddedFiles: true,
  stripJavaScriptActions: true,
  clearDates: true,
  preserveTitle: false,
}

export async function sha256Hex(bytes: Uint8Array): Promise<string> {
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.subtle) {
    const buf = await globalThis.crypto.subtle.digest('SHA-256', bytes as BufferSource)
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  }
  // Fallback FNV-1a hex if crypto.subtle is unavailable in a restricted runtime
  let h = 0x811c9dc5
  for (let i = 0; i < bytes.length; i++) {
    h ^= bytes[i]
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(16).padStart(8, '0')
}

function inspectCatalogAndPages(doc: PDFDocument): {
  hasXmpMetadata: boolean
  xmpBytes: number
  annotationCount: number
  embeddedFileCount: number
  hasJavaScriptRisk: boolean
  hasFormFields: boolean
} {
  const catalog = doc.catalog
  const xmpRef = catalog.get(PDFName.of('Metadata'))
  let hasXmpMetadata = false
  let xmpBytes = 0
  if (xmpRef) {
    const resolved = doc.context.lookup(xmpRef)
    if (resolved instanceof PDFRawStream) {
      hasXmpMetadata = true
      xmpBytes = resolved.contents.length
    } else if (resolved) {
      hasXmpMetadata = true
    }
  }

  let annotationCount = 0
  let hasJavaScriptRisk = Boolean(catalog.get(PDFName.of('OpenAction')))
  const pages = doc.getPages()
  for (const page of pages) {
    const annots = page.node.get(PDFName.of('Annots'))
    if (annots) {
      const resolved = doc.context.lookup(annots)
      if (resolved instanceof PDFArray) {
        annotationCount += resolved.size()
      }
    }
    if (page.node.get(PDFName.of('AA'))) {
      hasJavaScriptRisk = true
    }
  }

  let embeddedFileCount = 0
  const namesObj = catalog.get(PDFName.of('Names'))
  if (namesObj) {
    const namesDict = doc.context.lookup(namesObj)
    if (namesDict instanceof PDFDict) {
      if (namesDict.get(PDFName.of('JavaScript'))) {
        hasJavaScriptRisk = true
      }
      const efObj = namesDict.get(PDFName.of('EmbeddedFiles'))
      if (efObj) {
        const efDict = doc.context.lookup(efObj)
        if (efDict instanceof PDFDict) {
          const namesArr = efDict.get(PDFName.of('Names'))
          const resolvedArr = namesArr ? doc.context.lookup(namesArr) : undefined
          embeddedFileCount = resolvedArr instanceof PDFArray ? Math.ceil(resolvedArr.size() / 2) : 1
        }
      }
    }
  }

  const hasFormFields = Boolean(catalog.get(PDFName.of('AcroForm')))
  return {
    hasXmpMetadata,
    xmpBytes,
    annotationCount,
    embeddedFileCount,
    hasJavaScriptRisk,
    hasFormFields,
  }
}

export async function inspectPdfMetadata(bytes: Uint8Array): Promise<PdfAuditReport> {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false, ignoreEncryption: true })
  const info: PdfMetadataFields = {
    title: doc.getTitle() ?? '',
    author: doc.getAuthor() ?? '',
    subject: doc.getSubject() ?? '',
    keywords: doc.getKeywords() ?? '',
    creator: doc.getCreator() ?? '',
    producer: doc.getProducer() ?? '',
    creationDate: doc.getCreationDate()?.toISOString() ?? '',
    modificationDate: doc.getModificationDate()?.toISOString() ?? '',
  }
  const extra = inspectCatalogAndPages(doc)
  return {
    pageCount: doc.getPageCount(),
    fileBytes: bytes.length,
    info,
    ...extra,
    sha256: await sha256Hex(bytes),
  }
}

/**
 * Strips identifying Info fields, XMP XML metadata streams, comments/annotations,
 * embedded attachments, and JavaScript OpenActions completely offline.
 */
export async function scrubPdfMetadata(
  bytes: Uint8Array,
  options: PdfScrubOptions = DEFAULT_SCRUB_OPTIONS,
): Promise<{
  cleanedBytes: Uint8Array
  before: PdfAuditReport
  after: PdfAuditReport
}> {
  const before = await inspectPdfMetadata(bytes)
  const doc = await PDFDocument.load(bytes, { updateMetadata: false, ignoreEncryption: true })
  const existingTitle = doc.getTitle()

  if (options.stripInfoDict) {
    doc.setTitle(options.preserveTitle && existingTitle ? existingTitle : '')
    doc.setAuthor('')
    doc.setSubject('')
    doc.setKeywords([])
    doc.setCreator('')
    doc.setProducer('')
  }

  if (options.clearDates) {
    const infoDict = doc.context.lookup(doc.context.trailerInfo.Info)
    if (infoDict instanceof PDFDict) {
      infoDict.delete(PDFName.of('CreationDate'))
      infoDict.delete(PDFName.of('ModDate'))
      if (options.stripInfoDict) {
        if (!options.preserveTitle) infoDict.delete(PDFName.of('Title'))
        infoDict.delete(PDFName.of('Author'))
        infoDict.delete(PDFName.of('Subject'))
        infoDict.delete(PDFName.of('Keywords'))
        infoDict.delete(PDFName.of('Creator'))
        infoDict.delete(PDFName.of('Producer'))
      }
    }
  }

  if (options.stripXmpMetadata) {
    doc.catalog.delete(PDFName.of('Metadata'))
  }

  if (options.stripAnnotations) {
    for (const page of doc.getPages()) {
      page.node.delete(PDFName.of('Annots'))
    }
  }

  if (options.stripJavaScriptActions) {
    doc.catalog.delete(PDFName.of('OpenAction'))
    doc.catalog.delete(PDFName.of('AA'))
    for (const page of doc.getPages()) {
      page.node.delete(PDFName.of('AA'))
    }
    const namesObj = doc.catalog.get(PDFName.of('Names'))
    if (namesObj) {
      const namesDict = doc.context.lookup(namesObj)
      if (namesDict instanceof PDFDict) {
        namesDict.delete(PDFName.of('JavaScript'))
      }
    }
  }

  if (options.stripEmbeddedFiles) {
    const namesObj = doc.catalog.get(PDFName.of('Names'))
    if (namesObj) {
      const namesDict = doc.context.lookup(namesObj)
      if (namesDict instanceof PDFDict) {
        namesDict.delete(PDFName.of('EmbeddedFiles'))
      }
    }
  }

  const cleanedBytes = await doc.save({ updateFieldAppearances: false })
  const after = await inspectPdfMetadata(cleanedBytes)
  return { cleanedBytes, before, after }
}
