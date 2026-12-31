import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout, NotFound } from './components/Layout'

// Route-level chunks keep the first paint small; each tool loads on demand.
const Home = lazy(() => import('./pages/Home').then((module) => ({ default: module.Home })))
const JsonToCsv = lazy(() =>
  import('./pages/JsonToCsv').then((module) => ({ default: module.JsonToCsv })),
)
const JwtDecoder = lazy(() =>
  import('./pages/JwtDecoder').then((module) => ({ default: module.JwtDecoder })),
)
const CsvColumnCleaner = lazy(() =>
  import('./pages/CsvColumnCleaner').then((module) => ({ default: module.CsvColumnCleaner })),
)
const FreelanceFeeCalculator = lazy(() =>
  import('./pages/FreelanceFeeCalculator').then((module) => ({
    default: module.FreelanceFeeCalculator,
  })),
)
const RegexTester = lazy(() =>
  import('./pages/RegexTester').then((module) => ({ default: module.RegexTester })),
)
const SqlToJsonCsv = lazy(() =>
  import('./pages/SqlToJsonCsv').then((module) => ({ default: module.SqlToJsonCsv })),
)
const Base64FileConverter = lazy(() =>
  import('./pages/Base64FileConverter').then((module) => ({
    default: module.Base64FileConverter,
  })),
)
const MarkdownTableGenerator = lazy(() =>
  import('./pages/MarkdownTableGenerator').then((module) => ({
    default: module.MarkdownTableGenerator,
  })),
)
const UuidGenerator = lazy(() =>
  import('./pages/UuidGenerator').then((module) => ({ default: module.UuidGenerator })),
)
const UrlParser = lazy(() =>
  import('./pages/UrlParser').then((module) => ({ default: module.UrlParser })),
)
const CronParser = lazy(() =>
  import('./pages/CronParser').then((module) => ({ default: module.CronParser })),
)
const JsonToTypescript = lazy(() =>
  import('./pages/JsonToTypescript').then((module) => ({ default: module.JsonToTypescript })),
)
const UnixTimestampConverter = lazy(() =>
  import('./pages/UnixTimestampConverter').then((module) => ({
    default: module.UnixTimestampConverter,
  })),
)
const CurlToCode = lazy(() =>
  import('./pages/CurlToCode').then((module) => ({ default: module.CurlToCode })),
)
const HashGenerator = lazy(() =>
  import('./pages/HashGenerator').then((module) => ({ default: module.HashGenerator })),
)
const EnvConverter = lazy(() =>
  import('./pages/EnvConverter').then((module) => ({ default: module.EnvConverter })),
)
const JsonlToCsv = lazy(() =>
  import('./pages/JsonlToCsv').then((module) => ({ default: module.JsonlToCsv })),
)
const HarSanitizer = lazy(() =>
  import('./pages/HarSanitizer').then((module) => ({ default: module.HarSanitizer })),
)
const SqlToTypescript = lazy(() =>
  import('./pages/SqlToTypescript').then((module) => ({ default: module.SqlToTypescript })),
)
const HmacVerifier = lazy(() =>
  import('./pages/HmacVerifier').then((module) => ({ default: module.HmacVerifier })),
)
const PdfToolkit = lazy(() =>
  import('./pages/PdfToolkit').then((module) => ({ default: module.PdfToolkit })),
)
const ImageOptimizer = lazy(() =>
  import('./pages/ImageOptimizer').then((module) => ({ default: module.ImageOptimizer })),
)
const CsvDiffMerge = lazy(() =>
  import('./pages/CsvDiffMerge').then((module) => ({ default: module.CsvDiffMerge })),
)
const InvoiceGenerator = lazy(() =>
  import('./pages/InvoiceGenerator').then((module) => ({ default: module.InvoiceGenerator })),
)
const OpenApiToTs = lazy(() =>
  import('./pages/OpenApiToTs').then((module) => ({ default: module.OpenApiToTs })),
)
const ScanEnhancer = lazy(() =>
  import('./pages/ScanEnhancer').then((module) => ({ default: module.ScanEnhancer })),
)
const ImageRedactor = lazy(() =>
  import('./pages/ImageRedactor').then((module) => ({ default: module.ImageRedactor })),
)
const ScreenshotBeautifier = lazy(() =>
  import('./pages/ScreenshotBeautifier').then((module) => ({
    default: module.ScreenshotBeautifier,
  })),
)
const OmniMarginCalculator = lazy(() =>
  import('./pages/OmniMarginCalculator').then((module) => ({
    default: module.OmniMarginCalculator,
  })),
)
const McpConfigGenerator = lazy(() =>
  import('./pages/McpConfigGenerator').then((module) => ({
    default: module.McpConfigGenerator,
  })),
)
const LlmsTxtGenerator = lazy(() =>
  import('./pages/LlmsTxtGenerator').then((module) => ({ default: module.LlmsTxtGenerator })),
)
const SamlDecoder = lazy(() =>
  import('./pages/SamlDecoder').then((module) => ({ default: module.SamlDecoder })),
)
const ProtobufDecoder = lazy(() =>
  import('./pages/ProtobufDecoder').then((module) => ({ default: module.ProtobufDecoder })),
)
const JsonToToon = lazy(() =>
  import('./pages/JsonToToon').then((module) => ({ default: module.JsonToToon })),
)
const AiRobotsTxt = lazy(() =>
  import('./pages/AiRobotsTxt').then((module) => ({ default: module.AiRobotsTxt })),
)
const SslCsrDecoder = lazy(() =>
  import('./pages/SslCsrDecoder').then((module) => ({ default: module.SslCsrDecoder })),
)
const LlmTokenCounter = lazy(() =>
  import('./pages/LlmTokenCounter').then((module) => ({ default: module.LlmTokenCounter })),
)
const SvgOptimizer = lazy(() =>
  import('./pages/SvgOptimizer').then((module) => ({ default: module.SvgOptimizer })),
)
const PdfSigner = lazy(() =>
  import('./pages/PdfSigner').then((module) => ({ default: module.PdfSigner })),
)
const SubtitleCleaner = lazy(() =>
  import('./pages/SubtitleCleaner').then((module) => ({ default: module.SubtitleCleaner })),
)
const WebauthnCborDecoder = lazy(() =>
  import('./pages/WebauthnCborDecoder').then((module) => ({
    default: module.WebauthnCborDecoder,
  })),
)
const ParquetToCsv = lazy(() =>
  import('./pages/ParquetToCsv').then((module) => ({ default: module.ParquetToCsv })),
)
const PdfTableToCsv = lazy(() =>
  import('./pages/PdfTableToCsv').then((module) => ({ default: module.PdfTableToCsv })),
)
const PromptPiiVault = lazy(() =>
  import('./pages/PromptPiiVault').then((module) => ({ default: module.PromptPiiVault })),
)
const AudioSilenceTrimmer = lazy(() =>
  import('./pages/AudioSilenceTrimmer').then((module) => ({
    default: module.AudioSilenceTrimmer,
  })),
)
const CategoryHub = lazy(() =>
  import('./pages/CategoryHub').then((module) => ({ default: module.CategoryHub })),
)
const A2aAgentCard = lazy(() =>
  import('./pages/A2aAgentCard').then((module) => ({ default: module.A2aAgentCard })),
)
const SbomViewer = lazy(() =>
  import('./pages/SbomViewer').then((module) => ({ default: module.SbomViewer })),
)
const OpenApiToMcp = lazy(() =>
  import('./pages/OpenApiToMcp').then((module) => ({ default: module.OpenApiToMcp })),
)
const PdfDiff = lazy(() =>
  import('./pages/PdfDiff').then((module) => ({ default: module.PdfDiff })),
)
const AtsResumeMatcher = lazy(() =>
  import('./pages/AtsResumeMatcher').then((module) => ({ default: module.AtsResumeMatcher })),
)
const PrintSheetMaker = lazy(() =>
  import('./pages/PrintSheetMaker').then((module) => ({ default: module.PrintSheetMaker })),
)
const PdfBatesStamp = lazy(() =>
  import('./pages/PdfBatesStamp').then((module) => ({ default: module.PdfBatesStamp })),
)
const ResumeBulletAnalyzer = lazy(() =>
  import('./pages/ResumeBulletAnalyzer').then((module) => ({
    default: module.ResumeBulletAnalyzer,
  })),
)
const CspGenerator = lazy(() =>
  import('./pages/CspGenerator').then((module) => ({ default: module.CspGenerator })),
)
const DpdpReady = lazy(() =>
  import('./pages/DpdpReady').then((module) => ({ default: module.DpdpReady })),
)
const PiiShield = lazy(() =>
  import('./pages/PiiShield').then((module) => ({ default: module.PiiShield })),
)
const DbAnonymizer = lazy(() =>
  import('./pages/DbAnonymizer').then((module) => ({ default: module.DbAnonymizer })),
)
const ContractScanner = lazy(() =>
  import('./pages/ContractScanner').then((module) => ({ default: module.ContractScanner })),
)
const StaticQrStudio = lazy(() =>
  import('./pages/StaticQrStudio').then((module) => ({ default: module.StaticQrStudio })),
)
const PdfMetadataScrubber = lazy(() =>
  import('./pages/PdfMetadataScrubber').then((module) => ({ default: module.PdfMetadataScrubber })),
)
const AtsResumeBuilder = lazy(() =>
  import('./pages/AtsResumeBuilder').then((module) => ({ default: module.AtsResumeBuilder })),
)
const GifClipMaker = lazy(() =>
  import('./pages/GifClipMaker').then((module) => ({ default: module.GifClipMaker })),
)
const MarkdownToPdf = lazy(() =>
  import('./pages/MarkdownToPdf').then((module) => ({ default: module.MarkdownToPdf })),
)
const AccessibilityAuditor = lazy(() =>
  import('./pages/AccessibilityAuditor').then((module) => ({ default: module.AccessibilityAuditor })),
)
const WcagPaletteFixer = lazy(() =>
  import('./pages/WcagPaletteFixer').then((module) => ({ default: module.WcagPaletteFixer })),
)
const IosPrivacyManifest = lazy(() =>
  import('./pages/IosPrivacyManifest').then((module) => ({ default: module.IosPrivacyManifest })),
)
const DeepLinkManifest = lazy(() =>
  import('./pages/DeepLinkManifest').then((module) => ({ default: module.DeepLinkManifest })),
)
const GhaSecurityAuditor = lazy(() =>
  import('./pages/GhaSecurityAuditor').then((module) => ({ default: module.GhaSecurityAuditor })),
)
const SowProposalBuilder = lazy(() =>
  import('./pages/SowProposalBuilder').then((module) => ({ default: module.SowProposalBuilder })),
)
const FreelanceHourlyRate = lazy(() =>
  import('./pages/FreelanceHourlyRate').then((module) => ({ default: module.FreelanceHourlyRate })),
)
const GstVatCalculator = lazy(() =>
  import('./pages/GstVatCalculator').then((module) => ({ default: module.GstVatCalculator })),
)
const RoasRtoCalculator = lazy(() =>
  import('./pages/RoasRtoCalculator').then((module) => ({ default: module.RoasRtoCalculator })),
)
const EmailSignatureBuilder = lazy(() =>
  import('./pages/EmailSignatureBuilder').then((module) => ({ default: module.EmailSignatureBuilder })),
)
const GstRcmSelfInvoice = lazy(() =>
  import('./pages/GstRcmSelfInvoice').then((module) => ({ default: module.GstRcmSelfInvoice })),
)
const GstIrpDebugger = lazy(() =>
  import('./pages/GstIrpDebugger').then((module) => ({ default: module.GstIrpDebugger })),
)
const EwayBillChecker = lazy(() =>
  import('./pages/EwayBillChecker').then((module) => ({ default: module.EwayBillChecker })),
)
const SpfDmarcBuilder = lazy(() =>
  import('./pages/SpfDmarcBuilder').then((module) => ({ default: module.SpfDmarcBuilder })),
)
const SchemaJsonLdBuilder = lazy(() =>
  import('./pages/SchemaJsonLdBuilder').then((module) => ({ default: module.SchemaJsonLdBuilder })),
)
const TailwindOklchGenerator = lazy(() =>
  import('./pages/TailwindOklchGenerator').then((module) => ({
    default: module.TailwindOklchGenerator,
  })),
)
const SvgSpriteBundler = lazy(() =>
  import('./pages/SvgSpriteBundler').then((module) => ({ default: module.SvgSpriteBundler })),
)
const BibtexCitationStudio = lazy(() =>
  import('./pages/BibtexCitationStudio').then((module) => ({ default: module.BibtexCitationStudio })),
)
const PrivacyPolicy = lazy(() =>
  import('./pages/PrivacyPolicy').then((module) => ({ default: module.PrivacyPolicy })),
)
const TermsOfService = lazy(() =>
  import('./pages/TermsOfService').then((module) => ({ default: module.TermsOfService })),
)
const About = lazy(() =>
  import('./pages/About').then((module) => ({ default: module.About })),
)

function RouteFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto flex max-w-6xl items-center gap-2.5 px-4 py-24 text-[13px] text-slate-500 sm:px-6 dark:text-slate-400"
    >
      <span className="size-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-500 dark:border-slate-700 dark:border-t-indigo-400" />
      Loading tool…
    </div>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route
            index
            element={
              <Suspense fallback={<RouteFallback />}>
                <Home />
              </Suspense>
            }
          />
          <Route
            path="tools/json-to-csv"
            element={
              <Suspense fallback={<RouteFallback />}>
                <JsonToCsv />
              </Suspense>
            }
          />
          <Route
            path="tools/jwt-decoder"
            element={
              <Suspense fallback={<RouteFallback />}>
                <JwtDecoder />
              </Suspense>
            }
          />
          <Route
            path="tools/csv-column-cleaner"
            element={
              <Suspense fallback={<RouteFallback />}>
                <CsvColumnCleaner />
              </Suspense>
            }
          />
          <Route
            path="tools/freelance-fee-calculator"
            element={
              <Suspense fallback={<RouteFallback />}>
                <FreelanceFeeCalculator />
              </Suspense>
            }
          />
          <Route
            path="tools/regex-tester"
            element={
              <Suspense fallback={<RouteFallback />}>
                <RegexTester />
              </Suspense>
            }
          />
          <Route
            path="tools/sql-to-json-csv"
            element={
              <Suspense fallback={<RouteFallback />}>
                <SqlToJsonCsv />
              </Suspense>
            }
          />
          <Route
            path="tools/base64-file-converter"
            element={
              <Suspense fallback={<RouteFallback />}>
                <Base64FileConverter />
              </Suspense>
            }
          />
          <Route
            path="tools/markdown-table-generator"
            element={
              <Suspense fallback={<RouteFallback />}>
                <MarkdownTableGenerator />
              </Suspense>
            }
          />
          <Route
            path="tools/uuid-generator"
            element={
              <Suspense fallback={<RouteFallback />}>
                <UuidGenerator />
              </Suspense>
            }
          />
          <Route
            path="tools/url-parser"
            element={
              <Suspense fallback={<RouteFallback />}>
                <UrlParser />
              </Suspense>
            }
          />
          <Route
            path="tools/cron-parser"
            element={
              <Suspense fallback={<RouteFallback />}>
                <CronParser />
              </Suspense>
            }
          />
          <Route
            path="tools/json-to-typescript"
            element={
              <Suspense fallback={<RouteFallback />}>
                <JsonToTypescript />
              </Suspense>
            }
          />
          <Route
            path="tools/unix-timestamp-converter"
            element={
              <Suspense fallback={<RouteFallback />}>
                <UnixTimestampConverter />
              </Suspense>
            }
          />
          <Route
            path="tools/linux-timestamp-converter"
            element={
              <Suspense fallback={<RouteFallback />}>
                <UnixTimestampConverter variant="linux" />
              </Suspense>
            }
          />
          <Route
            path="tools/epoch-to-utc"
            element={
              <Suspense fallback={<RouteFallback />}>
                <UnixTimestampConverter variant="utc" />
              </Suspense>
            }
          />
          <Route
            path="tools/curl-to-code"
            element={
              <Suspense fallback={<RouteFallback />}>
                <CurlToCode />
              </Suspense>
            }
          />
          <Route
            path="tools/hash-generator"
            element={
              <Suspense fallback={<RouteFallback />}>
                <HashGenerator />
              </Suspense>
            }
          />
          <Route
            path="tools/env-converter"
            element={
              <Suspense fallback={<RouteFallback />}>
                <EnvConverter />
              </Suspense>
            }
          />
          <Route
            path="tools/jsonl-to-csv"
            element={
              <Suspense fallback={<RouteFallback />}>
                <JsonlToCsv />
              </Suspense>
            }
          />
          <Route
            path="tools/har-sanitizer"
            element={
              <Suspense fallback={<RouteFallback />}>
                <HarSanitizer />
              </Suspense>
            }
          />
          <Route
            path="tools/sql-to-typescript"
            element={
              <Suspense fallback={<RouteFallback />}>
                <SqlToTypescript />
              </Suspense>
            }
          />
          <Route
            path="tools/hmac-verifier"
            element={
              <Suspense fallback={<RouteFallback />}>
                <HmacVerifier />
              </Suspense>
            }
          />
          <Route
            path="tools/pdf-toolkit"
            element={
              <Suspense fallback={<RouteFallback />}>
                <PdfToolkit />
              </Suspense>
            }
          />
          <Route
            path="tools/image-optimizer"
            element={
              <Suspense fallback={<RouteFallback />}>
                <ImageOptimizer />
              </Suspense>
            }
          />
          <Route
            path="tools/csv-diff-merge"
            element={
              <Suspense fallback={<RouteFallback />}>
                <CsvDiffMerge />
              </Suspense>
            }
          />
          <Route
            path="tools/invoice-generator"
            element={
              <Suspense fallback={<RouteFallback />}>
                <InvoiceGenerator />
              </Suspense>
            }
          />
          <Route
            path="tools/openapi-to-ts"
            element={
              <Suspense fallback={<RouteFallback />}>
                <OpenApiToTs />
              </Suspense>
            }
          />
          <Route
            path="tools/scan-enhancer"
            element={
              <Suspense fallback={<RouteFallback />}>
                <ScanEnhancer />
              </Suspense>
            }
          />
          <Route
            path="tools/image-redactor"
            element={
              <Suspense fallback={<RouteFallback />}>
                <ImageRedactor />
              </Suspense>
            }
          />
          <Route
            path="tools/screenshot-beautifier"
            element={
              <Suspense fallback={<RouteFallback />}>
                <ScreenshotBeautifier />
              </Suspense>
            }
          />
          <Route
            path="tools/omnimargin-calculator"
            element={
              <Suspense fallback={<RouteFallback />}>
                <OmniMarginCalculator />
              </Suspense>
            }
          />
          <Route
            path="tools/mcp-config-generator"
            element={
              <Suspense fallback={<RouteFallback />}>
                <McpConfigGenerator />
              </Suspense>
            }
          />
          <Route
            path="tools/llms-txt-generator"
            element={
              <Suspense fallback={<RouteFallback />}>
                <LlmsTxtGenerator />
              </Suspense>
            }
          />
          <Route
            path="tools/saml-decoder"
            element={
              <Suspense fallback={<RouteFallback />}>
                <SamlDecoder />
              </Suspense>
            }
          />
          <Route
            path="tools/protobuf-decoder"
            element={
              <Suspense fallback={<RouteFallback />}>
                <ProtobufDecoder />
              </Suspense>
            }
          />
          <Route
            path="tools/json-to-toon"
            element={
              <Suspense fallback={<RouteFallback />}>
                <JsonToToon />
              </Suspense>
            }
          />
          <Route
            path="tools/ai-robots-txt"
            element={
              <Suspense fallback={<RouteFallback />}>
                <AiRobotsTxt />
              </Suspense>
            }
          />
          <Route
            path="tools/ssl-csr-decoder"
            element={
              <Suspense fallback={<RouteFallback />}>
                <SslCsrDecoder />
              </Suspense>
            }
          />
          <Route
            path="tools/llm-token-counter"
            element={
              <Suspense fallback={<RouteFallback />}>
                <LlmTokenCounter />
              </Suspense>
            }
          />
          <Route
            path="tools/svg-optimizer"
            element={
              <Suspense fallback={<RouteFallback />}>
                <SvgOptimizer />
              </Suspense>
            }
          />
          <Route
            path="tools/pdf-signer"
            element={
              <Suspense fallback={<RouteFallback />}>
                <PdfSigner />
              </Suspense>
            }
          />
          <Route
            path="tools/subtitle-cleaner"
            element={
              <Suspense fallback={<RouteFallback />}>
                <SubtitleCleaner />
              </Suspense>
            }
          />
          <Route
            path="tools/webauthn-cbor-decoder"
            element={
              <Suspense fallback={<RouteFallback />}>
                <WebauthnCborDecoder />
              </Suspense>
            }
          />
          <Route
            path="tools/parquet-to-csv"
            element={
              <Suspense fallback={<RouteFallback />}>
                <ParquetToCsv />
              </Suspense>
            }
          />
          <Route
            path="tools/pdf-table-to-csv"
            element={
              <Suspense fallback={<RouteFallback />}>
                <PdfTableToCsv />
              </Suspense>
            }
          />
          <Route
            path="tools/prompt-pii-vault"
            element={
              <Suspense fallback={<RouteFallback />}>
                <PromptPiiVault />
              </Suspense>
            }
          />
          <Route
            path="tools/audio-silence-trimmer"
            element={
              <Suspense fallback={<RouteFallback />}>
                <AudioSilenceTrimmer />
              </Suspense>
            }
          />
          <Route
            path="tools/a2a-agent-card"
            element={
              <Suspense fallback={<RouteFallback />}>
                <A2aAgentCard />
              </Suspense>
            }
          />
          <Route
            path="tools/sbom-viewer"
            element={
              <Suspense fallback={<RouteFallback />}>
                <SbomViewer />
              </Suspense>
            }
          />
          <Route
            path="tools/openapi-to-mcp"
            element={
              <Suspense fallback={<RouteFallback />}>
                <OpenApiToMcp />
              </Suspense>
            }
          />
          <Route
            path="tools/pdf-diff"
            element={
              <Suspense fallback={<RouteFallback />}>
                <PdfDiff />
              </Suspense>
            }
          />
          <Route
            path="tools/ats-resume-matcher"
            element={
              <Suspense fallback={<RouteFallback />}>
                <AtsResumeMatcher />
              </Suspense>
            }
          />
          <Route
            path="tools/print-sheet-maker"
            element={
              <Suspense fallback={<RouteFallback />}>
                <PrintSheetMaker />
              </Suspense>
            }
          />
          <Route
            path="tools/pdf-bates-stamp"
            element={
              <Suspense fallback={<RouteFallback />}>
                <PdfBatesStamp />
              </Suspense>
            }
          />
          <Route
            path="tools/resume-bullet-analyzer"
            element={
              <Suspense fallback={<RouteFallback />}>
                <ResumeBulletAnalyzer />
              </Suspense>
            }
          />
          <Route
            path="tools/csp-generator"
            element={
              <Suspense fallback={<RouteFallback />}>
                <CspGenerator />
              </Suspense>
            }
          />
          <Route
            path="tools/dpdp-ready"
            element={
              <Suspense fallback={<RouteFallback />}>
                <DpdpReady />
              </Suspense>
            }
          />
          <Route
            path="tools/pii-shield"
            element={
              <Suspense fallback={<RouteFallback />}>
                <PiiShield />
              </Suspense>
            }
          />
          <Route
            path="tools/db-anonymizer"
            element={
              <Suspense fallback={<RouteFallback />}>
                <DbAnonymizer />
              </Suspense>
            }
          />
          <Route
            path="tools/contract-scanner"
            element={
              <Suspense fallback={<RouteFallback />}>
                <ContractScanner />
              </Suspense>
            }
          />
          <Route
            path="tools/static-qr-studio"
            element={
              <Suspense fallback={<RouteFallback />}>
                <StaticQrStudio />
              </Suspense>
            }
          />
          <Route
            path="tools/pdf-metadata-scrubber"
            element={
              <Suspense fallback={<RouteFallback />}>
                <PdfMetadataScrubber />
              </Suspense>
            }
          />
          <Route
            path="tools/ats-resume-builder"
            element={
              <Suspense fallback={<RouteFallback />}>
                <AtsResumeBuilder />
              </Suspense>
            }
          />
          <Route
            path="tools/gif-clip-maker"
            element={
              <Suspense fallback={<RouteFallback />}>
                <GifClipMaker />
              </Suspense>
            }
          />
          <Route
            path="tools/markdown-to-pdf"
            element={
              <Suspense fallback={<RouteFallback />}>
                <MarkdownToPdf />
              </Suspense>
            }
          />
          <Route
            path="tools/accessibility-auditor"
            element={
              <Suspense fallback={<RouteFallback />}>
                <AccessibilityAuditor />
              </Suspense>
            }
          />
          <Route
            path="tools/wcag-palette-fixer"
            element={
              <Suspense fallback={<RouteFallback />}>
                <WcagPaletteFixer />
              </Suspense>
            }
          />
          <Route
            path="tools/ios-privacy-manifest"
            element={
              <Suspense fallback={<RouteFallback />}>
                <IosPrivacyManifest />
              </Suspense>
            }
          />
          <Route
            path="tools/deep-link-manifest"
            element={
              <Suspense fallback={<RouteFallback />}>
                <DeepLinkManifest />
              </Suspense>
            }
          />
          <Route
            path="tools/gha-security-auditor"
            element={
              <Suspense fallback={<RouteFallback />}>
                <GhaSecurityAuditor />
              </Suspense>
            }
          />
          <Route
            path="tools/sow-proposal-builder"
            element={
              <Suspense fallback={<RouteFallback />}>
                <SowProposalBuilder />
              </Suspense>
            }
          />
          <Route
            path="tools/freelance-hourly-rate"
            element={
              <Suspense fallback={<RouteFallback />}>
                <FreelanceHourlyRate />
              </Suspense>
            }
          />
          <Route
            path="tools/gst-vat-calculator"
            element={
              <Suspense fallback={<RouteFallback />}>
                <GstVatCalculator />
              </Suspense>
            }
          />
          <Route
            path="tools/roas-rto-calculator"
            element={
              <Suspense fallback={<RouteFallback />}>
                <RoasRtoCalculator />
              </Suspense>
            }
          />
          <Route
            path="tools/email-signature-builder"
            element={
              <Suspense fallback={<RouteFallback />}>
                <EmailSignatureBuilder />
              </Suspense>
            }
          />
          <Route
            path="tools/gst-rcm-self-invoice"
            element={
              <Suspense fallback={<RouteFallback />}>
                <GstRcmSelfInvoice />
              </Suspense>
            }
          />
          <Route
            path="tools/gst-irp-debugger"
            element={
              <Suspense fallback={<RouteFallback />}>
                <GstIrpDebugger />
              </Suspense>
            }
          />
          <Route
            path="tools/eway-bill-checker"
            element={
              <Suspense fallback={<RouteFallback />}>
                <EwayBillChecker />
              </Suspense>
            }
          />
          <Route
            path="tools/spf-dmarc-builder"
            element={
              <Suspense fallback={<RouteFallback />}>
                <SpfDmarcBuilder />
              </Suspense>
            }
          />
          <Route
            path="tools/schema-jsonld-builder"
            element={
              <Suspense fallback={<RouteFallback />}>
                <SchemaJsonLdBuilder />
              </Suspense>
            }
          />
          <Route
            path="tools/tailwind-oklch-generator"
            element={
              <Suspense fallback={<RouteFallback />}>
                <TailwindOklchGenerator />
              </Suspense>
            }
          />
          <Route
            path="tools/svg-sprite-bundler"
            element={
              <Suspense fallback={<RouteFallback />}>
                <SvgSpriteBundler />
              </Suspense>
            }
          />
          <Route
            path="tools/bibtex-citation-studio"
            element={
              <Suspense fallback={<RouteFallback />}>
                <BibtexCitationStudio />
              </Suspense>
            }
          />
          <Route
            path="tools/data"
            element={
              <Suspense fallback={<RouteFallback />}>
                <CategoryHub category="Data" />
              </Suspense>
            }
          />
          <Route
            path="tools/security"
            element={
              <Suspense fallback={<RouteFallback />}>
                <CategoryHub category="Security" />
              </Suspense>
            }
          />
          <Route
            path="tools/finance"
            element={
              <Suspense fallback={<RouteFallback />}>
                <CategoryHub category="Finance" />
              </Suspense>
            }
          />
          <Route
            path="tools/dev"
            element={
              <Suspense fallback={<RouteFallback />}>
                <CategoryHub category="Dev" />
              </Suspense>
            }
          />
          <Route
            path="tools/text"
            element={
              <Suspense fallback={<RouteFallback />}>
                <CategoryHub category="Text" />
              </Suspense>
            }
          />
          <Route
            path="privacy"
            element={
              <Suspense fallback={<RouteFallback />}>
                <PrivacyPolicy />
              </Suspense>
            }
          />
          <Route
            path="terms"
            element={
              <Suspense fallback={<RouteFallback />}>
                <TermsOfService />
              </Suspense>
            }
          />
          <Route
            path="about"
            element={
              <Suspense fallback={<RouteFallback />}>
                <About />
              </Suspense>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
