import { renderToStaticMarkup } from 'react-dom/server'
import type { ReactElement } from 'react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { PAGE_META } from '../lib/pageMeta'
import { About } from '../pages/About'
import { Base64FileConverter } from '../pages/Base64FileConverter'
import { CsvColumnCleaner } from '../pages/CsvColumnCleaner'
import { FreelanceFeeCalculator } from '../pages/FreelanceFeeCalculator'
import { Home } from '../pages/Home'
import { JsonToCsv } from '../pages/JsonToCsv'
import { JwtDecoder } from '../pages/JwtDecoder'
import { MarkdownTableGenerator } from '../pages/MarkdownTableGenerator'
import { PrivacyPolicy } from '../pages/PrivacyPolicy'
import { RegexTester } from '../pages/RegexTester'
import { SqlToJsonCsv } from '../pages/SqlToJsonCsv'
import { TermsOfService } from '../pages/TermsOfService'
import { UrlParser } from '../pages/UrlParser'
import { UuidGenerator } from '../pages/UuidGenerator'
import { CronParser } from '../pages/CronParser'
import { JsonToTypescript } from '../pages/JsonToTypescript'
import { UnixTimestampConverter } from '../pages/UnixTimestampConverter'
import { CurlToCode } from '../pages/CurlToCode'
import { HashGenerator } from '../pages/HashGenerator'
import { EnvConverter } from '../pages/EnvConverter'
import { JsonlToCsv } from '../pages/JsonlToCsv'
import { HarSanitizer } from '../pages/HarSanitizer'
import { SqlToTypescript } from '../pages/SqlToTypescript'
import { HmacVerifier } from '../pages/HmacVerifier'
import { PdfToolkit } from '../pages/PdfToolkit'
import { ImageOptimizer } from '../pages/ImageOptimizer'
import { CsvDiffMerge } from '../pages/CsvDiffMerge'
import { InvoiceGenerator } from '../pages/InvoiceGenerator'
import { OpenApiToTs } from '../pages/OpenApiToTs'
import { ScanEnhancer } from '../pages/ScanEnhancer'
import { ImageRedactor } from '../pages/ImageRedactor'
import { ScreenshotBeautifier } from '../pages/ScreenshotBeautifier'
import { OmniMarginCalculator } from '../pages/OmniMarginCalculator'
import { McpConfigGenerator } from '../pages/McpConfigGenerator'
import { LlmsTxtGenerator } from '../pages/LlmsTxtGenerator'
import { SamlDecoder } from '../pages/SamlDecoder'
import { ProtobufDecoder } from '../pages/ProtobufDecoder'
import { JsonToToon } from '../pages/JsonToToon'
import { AiRobotsTxt } from '../pages/AiRobotsTxt'
import { SslCsrDecoder } from '../pages/SslCsrDecoder'
import { LlmTokenCounter } from '../pages/LlmTokenCounter'
import { SvgOptimizer } from '../pages/SvgOptimizer'
import { PdfSigner } from '../pages/PdfSigner'
import { SubtitleCleaner } from '../pages/SubtitleCleaner'
import { WebauthnCborDecoder } from '../pages/WebauthnCborDecoder'
import { ParquetToCsv } from '../pages/ParquetToCsv'
import { PdfTableToCsv } from '../pages/PdfTableToCsv'
import { PromptPiiVault } from '../pages/PromptPiiVault'
import { AudioSilenceTrimmer } from '../pages/AudioSilenceTrimmer'
import { CategoryHub } from '../pages/CategoryHub'
import { A2aAgentCard } from '../pages/A2aAgentCard'
import { SbomViewer } from '../pages/SbomViewer'
import { OpenApiToMcp } from '../pages/OpenApiToMcp'
import { PdfDiff } from '../pages/PdfDiff'
import { AtsResumeMatcher } from '../pages/AtsResumeMatcher'
import { PrintSheetMaker } from '../pages/PrintSheetMaker'
import { PdfBatesStamp } from '../pages/PdfBatesStamp'
import { ResumeBulletAnalyzer } from '../pages/ResumeBulletAnalyzer'
import { CspGenerator } from '../pages/CspGenerator'
import { DpdpReady } from '../pages/DpdpReady'
import { PiiShield } from '../pages/PiiShield'
import { DbAnonymizer } from '../pages/DbAnonymizer'
import { ContractScanner } from '../pages/ContractScanner'
import { StaticQrStudio } from '../pages/StaticQrStudio'
import { PdfMetadataScrubber } from '../pages/PdfMetadataScrubber'
import { AtsResumeBuilder } from '../pages/AtsResumeBuilder'
import { GifClipMaker } from '../pages/GifClipMaker'
import { MarkdownToPdf } from '../pages/MarkdownToPdf'
import { AccessibilityAuditor } from '../pages/AccessibilityAuditor'
import { WcagPaletteFixer } from '../pages/WcagPaletteFixer'
import { IosPrivacyManifest } from '../pages/IosPrivacyManifest'
import { DeepLinkManifest } from '../pages/DeepLinkManifest'
import { GhaSecurityAuditor } from '../pages/GhaSecurityAuditor'
import { SowProposalBuilder } from '../pages/SowProposalBuilder'
import { FreelanceHourlyRate } from '../pages/FreelanceHourlyRate'
import { GstVatCalculator } from '../pages/GstVatCalculator'
import { RoasRtoCalculator } from '../pages/RoasRtoCalculator'
import { EmailSignatureBuilder } from '../pages/EmailSignatureBuilder'
import { GstRcmSelfInvoice } from '../pages/GstRcmSelfInvoice'
import { GstIrpDebugger } from '../pages/GstIrpDebugger'
import { EwayBillChecker } from '../pages/EwayBillChecker'
import { SpfDmarcBuilder } from '../pages/SpfDmarcBuilder'
import { SchemaJsonLdBuilder } from '../pages/SchemaJsonLdBuilder'
import { TailwindOklchGenerator } from '../pages/TailwindOklchGenerator'
import { SvgSpriteBundler } from '../pages/SvgSpriteBundler'
import { BibtexCitationStudio } from '../pages/BibtexCitationStudio'

const ROUTES: Array<{ path: string; element: ReactElement }> = [
  { path: '/', element: <Home /> },
  { path: '/tools/json-to-csv', element: <JsonToCsv /> },
  { path: '/tools/jwt-decoder', element: <JwtDecoder /> },
  { path: '/tools/csv-column-cleaner', element: <CsvColumnCleaner /> },
  { path: '/tools/freelance-fee-calculator', element: <FreelanceFeeCalculator /> },
  { path: '/tools/regex-tester', element: <RegexTester /> },
  { path: '/tools/sql-to-json-csv', element: <SqlToJsonCsv /> },
  { path: '/tools/base64-file-converter', element: <Base64FileConverter /> },
  { path: '/tools/markdown-table-generator', element: <MarkdownTableGenerator /> },
  { path: '/tools/uuid-generator', element: <UuidGenerator /> },
  { path: '/tools/url-parser', element: <UrlParser /> },
  { path: '/tools/cron-parser', element: <CronParser /> },
  { path: '/tools/json-to-typescript', element: <JsonToTypescript /> },
  { path: '/tools/unix-timestamp-converter', element: <UnixTimestampConverter /> },
  { path: '/tools/linux-timestamp-converter', element: <UnixTimestampConverter variant="linux" /> },
  { path: '/tools/epoch-to-utc', element: <UnixTimestampConverter variant="utc" /> },
  { path: '/tools/curl-to-code', element: <CurlToCode /> },
  { path: '/tools/hash-generator', element: <HashGenerator /> },
  { path: '/tools/env-converter', element: <EnvConverter /> },
  { path: '/tools/jsonl-to-csv', element: <JsonlToCsv /> },
  { path: '/tools/har-sanitizer', element: <HarSanitizer /> },
  { path: '/tools/sql-to-typescript', element: <SqlToTypescript /> },
  { path: '/tools/hmac-verifier', element: <HmacVerifier /> },
  { path: '/tools/pdf-toolkit', element: <PdfToolkit /> },
  { path: '/tools/image-optimizer', element: <ImageOptimizer /> },
  { path: '/tools/csv-diff-merge', element: <CsvDiffMerge /> },
  { path: '/tools/invoice-generator', element: <InvoiceGenerator /> },
  { path: '/tools/openapi-to-ts', element: <OpenApiToTs /> },
  { path: '/tools/scan-enhancer', element: <ScanEnhancer /> },
  { path: '/tools/image-redactor', element: <ImageRedactor /> },
  { path: '/tools/screenshot-beautifier', element: <ScreenshotBeautifier /> },
  { path: '/tools/omnimargin-calculator', element: <OmniMarginCalculator /> },
  { path: '/tools/mcp-config-generator', element: <McpConfigGenerator /> },
  { path: '/tools/llms-txt-generator', element: <LlmsTxtGenerator /> },
  { path: '/tools/saml-decoder', element: <SamlDecoder /> },
  { path: '/tools/protobuf-decoder', element: <ProtobufDecoder /> },
  { path: '/tools/json-to-toon', element: <JsonToToon /> },
  { path: '/tools/ai-robots-txt', element: <AiRobotsTxt /> },
  { path: '/tools/ssl-csr-decoder', element: <SslCsrDecoder /> },
  { path: '/tools/llm-token-counter', element: <LlmTokenCounter /> },
  { path: '/tools/svg-optimizer', element: <SvgOptimizer /> },
  { path: '/tools/pdf-signer', element: <PdfSigner /> },
  { path: '/tools/subtitle-cleaner', element: <SubtitleCleaner /> },
  { path: '/tools/webauthn-cbor-decoder', element: <WebauthnCborDecoder /> },
  { path: '/tools/parquet-to-csv', element: <ParquetToCsv /> },
  { path: '/tools/pdf-table-to-csv', element: <PdfTableToCsv /> },
  { path: '/tools/prompt-pii-vault', element: <PromptPiiVault /> },
  { path: '/tools/audio-silence-trimmer', element: <AudioSilenceTrimmer /> },
  { path: '/tools/a2a-agent-card', element: <A2aAgentCard /> },
  { path: '/tools/sbom-viewer', element: <SbomViewer /> },
  { path: '/tools/openapi-to-mcp', element: <OpenApiToMcp /> },
  { path: '/tools/pdf-diff', element: <PdfDiff /> },
  { path: '/tools/ats-resume-matcher', element: <AtsResumeMatcher /> },
  { path: '/tools/print-sheet-maker', element: <PrintSheetMaker /> },
  { path: '/tools/pdf-bates-stamp', element: <PdfBatesStamp /> },
  { path: '/tools/resume-bullet-analyzer', element: <ResumeBulletAnalyzer /> },
  { path: '/tools/csp-generator', element: <CspGenerator /> },
  { path: '/tools/dpdp-ready', element: <DpdpReady /> },
  { path: '/tools/pii-shield', element: <PiiShield /> },
  { path: '/tools/db-anonymizer', element: <DbAnonymizer /> },
  { path: '/tools/contract-scanner', element: <ContractScanner /> },
  { path: '/tools/static-qr-studio', element: <StaticQrStudio /> },
  { path: '/tools/pdf-metadata-scrubber', element: <PdfMetadataScrubber /> },
  { path: '/tools/ats-resume-builder', element: <AtsResumeBuilder /> },
  { path: '/tools/gif-clip-maker', element: <GifClipMaker /> },
  { path: '/tools/markdown-to-pdf', element: <MarkdownToPdf /> },
  { path: '/tools/accessibility-auditor', element: <AccessibilityAuditor /> },
  { path: '/tools/wcag-palette-fixer', element: <WcagPaletteFixer /> },
  { path: '/tools/ios-privacy-manifest', element: <IosPrivacyManifest /> },
  { path: '/tools/deep-link-manifest', element: <DeepLinkManifest /> },
  { path: '/tools/gha-security-auditor', element: <GhaSecurityAuditor /> },
  { path: '/tools/sow-proposal-builder', element: <SowProposalBuilder /> },
  { path: '/tools/freelance-hourly-rate', element: <FreelanceHourlyRate /> },
  { path: '/tools/gst-vat-calculator', element: <GstVatCalculator /> },
  { path: '/tools/roas-rto-calculator', element: <RoasRtoCalculator /> },
  { path: '/tools/email-signature-builder', element: <EmailSignatureBuilder /> },
  { path: '/tools/gst-rcm-self-invoice', element: <GstRcmSelfInvoice /> },
  { path: '/tools/gst-irp-debugger', element: <GstIrpDebugger /> },
  { path: '/tools/eway-bill-checker', element: <EwayBillChecker /> },
  { path: '/tools/spf-dmarc-builder', element: <SpfDmarcBuilder /> },
  { path: '/tools/schema-jsonld-builder', element: <SchemaJsonLdBuilder /> },
  { path: '/tools/tailwind-oklch-generator', element: <TailwindOklchGenerator /> },
  { path: '/tools/svg-sprite-bundler', element: <SvgSpriteBundler /> },
  { path: '/tools/bibtex-citation-studio', element: <BibtexCitationStudio /> },
  { path: '/tools/data', element: <CategoryHub category="Data" /> },
  { path: '/tools/security', element: <CategoryHub category="Security" /> },
  { path: '/tools/finance', element: <CategoryHub category="Finance" /> },
  { path: '/tools/dev', element: <CategoryHub category="Dev" /> },
  { path: '/tools/text', element: <CategoryHub category="Text" /> },
  { path: '/privacy', element: <PrivacyPolicy /> },
  { path: '/terms', element: <TermsOfService /> },
  { path: '/about', element: <About /> },
]

/** Renders a single route, including the shared header/footer shell. */
export function renderRoute(pathname: string): string {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[pathname]}>
      <Routes>
        <Route element={<Layout />}>
          {ROUTES.map(({ path, element }) =>
            path === '/' ? (
              <Route key={path} index element={element} />
            ) : (
              <Route key={path} path={path.slice(1)} element={element} />
            ),
          )}
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

export const PRERENDER_PATHS = ROUTES.map((route) => route.path)
export { PAGE_META }
