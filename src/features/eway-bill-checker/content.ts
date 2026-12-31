import type { FaqItem } from '../../components/FaqAccordion'

export const STEPS = [
  {
    title: 'Paste or Upload EWB / cEWB IDs',
    body: 'Drop a list of 12/14-digit E-Way Bill or 10/11-digit Consolidated EWB numbers (one per line or comma-separated).',
  },
  {
    title: 'Detect Truncation & Excel Corruption',
    body: 'Spot legacy 12-digit vs 14-digit EWB IDs, 11-digit cEWBs, malformed lengths, and spreadsheet scientific-notation (E+13) damage.',
  },
  {
    title: 'Copy Regex or Export Safe CSV',
    body: 'Grab transition-safe ERP regex / SQL column definitions or export an Excel-safe ="..." protected CSV.',
  },
]

export const PRIVACY_INTRO =
  'Logistics manifest numbers and customer dispatch IDs are checked completely inside your browser tab.'

export const PRIVACY_POINTS = [
  'Zero uploads of dispatch logs or client GST logistics batches.',
  'Detects Excel E+13 scientific notation rounding damage before ERP ingestion.',
  'Includes ready-to-use SQL VARCHAR(20), TypeScript, and Regex validation rules.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why did E-Way Bill and cEWB lengths change?',
    answer:
      'To support growing logistics volume on the NIC portal, GSTN expanded standard E-Way Bill numbers from 12 digits to 14 digits and Consolidated E-Way Bills (cEWB) from 10 digits to 11 digits.',
  },
  {
    question: 'Why do ERPs and Excel break 14-digit E-Way Bill numbers?',
    answer:
      'Legacy ERP columns constrained to VARCHAR(12) or regex ^\\d{12}$ reject or truncate 14-digit IDs. Opening raw numeric CSVs in Excel converts 14 digits to scientific notation (1.41E+13), permanently losing trailing digits unless wrapped as Text.',
  },
  {
    question: 'Should validation accept both 12-digit and 14-digit EWB IDs?',
    answer:
      'Yes. During transition, historical invoices and open shipments may still reference 12-digit EWBs alongside newer 14-digit EWBs. Accepting ^\\d{12}(\\d{2})?$ prevents breaking legacy lookups.',
  },
  {
    question: 'Can this tool query live E-Way Bill status or validity dates?',
    answer:
      'No. Live portal verification requires authenticated NIC EWB APIs. This local tool performs structural format auditing, batch cleanup, and spreadsheet corruption detection.',
  },
]
