import { type FaqItem } from '../../components/FaqAccordion'
import { ToolGuide, buildAppSchema, buildFaqSchema } from '../../components/ToolGuide'

const STEPS = [
  {
    title: 'Add your JSON',
    body: 'Drop a .json file, paste a response from your API, or load the sample data. Arrays of objects, single objects and deeply nested payloads are all accepted.',
  },
  {
    title: 'Review the flattened preview',
    body: 'Nested keys become underscore columns — user.address.city turns into user_address_city — and every row is padded to the full column set.',
  },
  {
    title: 'Choose a format and export',
    body: 'Pick a comma, semicolon or tab delimiter, optionally quote-wrap every field, then download the .csv or copy it straight into Excel or Sheets.',
  },
]

const PRIVACY_INTRO =
  'Most online converters upload your file to a server, transform it there and hand back a download link — which means your customer list, API response or financial export sits on someone else’s disk. CleanDevTools runs this entire parser inside your browser tab.'

const PRIVACY_POINTS = [
  'No request is made with your data — the file is read with the browser File API and parsed in memory.',
  'Nothing is written to a database, a cache or an analytics service. Closing the tab discards it.',
  'The converter keeps working offline once the page has loaded, which is only possible because the work never leaves your device.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Is my JSON uploaded to a server?',
    answer:
      'No. The file is read locally with the browser File API and parsed with JSON.parse inside this tab. There is no upload endpoint, so your data cannot be transmitted, logged or stored.',
  },
  {
    question: 'How are nested objects and arrays converted to columns?',
    answer:
      'Nested objects are flattened with underscore paths, so {"user":{"address":{"city":"London"}}} becomes user_address_city. Arrays of primitives are joined with a semicolon, while arrays of objects are indexed as items_0_sku, items_1_sku and so on.',
  },
  {
    question: 'Will the CSV open correctly in Excel or Google Sheets?',
    answer:
      'Yes. The export uses CRLF line endings and UTF-8 with a byte-order mark, which Excel detects automatically. Fields containing the delimiter, quotes or newlines are escaped according to RFC 4180.',
  },
  {
    question: 'Is there a file size limit?',
    answer:
      'No artificial limit. The only constraint is your available browser memory. Because nothing is uploaded, large exports convert at the speed of your machine rather than your connection.',
  },
]

export const FAQ_SCHEMA = buildFaqSchema(FAQ_ITEMS)

export const APP_SCHEMA = buildAppSchema({
  name: 'JSON to CSV Converter',
  description:
    'Convert JSON to clean CSV entirely in your browser. Flattens nested keys, previews rows and exports Excel-ready files without uploading anything.',
  features: [
    'Nested key flattening',
    'Live table preview',
    'Comma, semicolon and tab delimiters',
    'CSV quote wrapping',
    'Client-side processing',
  ],
})

export function JsonToCsvContent() {
  return (
    <ToolGuide
      howToTitle="How to convert JSON to CSV"
      howToIntro="Three steps, no sign-up, no waiting on an upload. Everything runs inside this browser tab."
      steps={STEPS}
      privacyIntro={PRIVACY_INTRO}
      privacyPoints={PRIVACY_POINTS}
      faqIntro="Everything about flattening, escaping and export formats."
      faqs={FAQ_ITEMS}
      toolId="json-to-csv"
      category="Data"
    />
  )
}
