import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Load Left (Base) and Right (Updated) CSVs',
    body: 'Paste or drop two CSV files — such as an old vs new customer export, or two tables you want to VLOOKUP-join.',
  },
  {
    title: 'Pick your matching Key Column',
    body: 'Select the shared ID, email, or SKU column. Unlike plain text diff tools, matching by key handles reordered rows accurately.',
  },
  {
    title: 'Inspect Diff or export Joined CSV',
    body: 'View added, removed, and cell-level modified records in Diff mode, or run a Left / Inner Join in VLOOKUP Merge mode and download the combined CSV.',
  },
]

export const PRIVACY_INTRO =
  'Payroll sheets, CRM exports, and financial CSVs contain sensitive customer PII that must never be uploaded to online spreadsheet diff or VLOOKUP tools.'

export const PRIVACY_POINTS = [
  'Key indexing, cell-by-cell diffing, and VLOOKUP joins run 100% locally in JavaScript.',
  'Handles reordered rows cleanly without false-positive line diffs.',
  'Zero server storage or telemetry.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why is key-based CSV diff better than a normal text diff?',
    answer:
      'A plain text diff breaks whenever rows are sorted differently or a column shifts. Key-based diff matches each record by ID or email first, then highlights exact cell-level changes.',
  },
  {
    question: 'How does the VLOOKUP Join mode work?',
    answer:
      'Left Join keeps every row from the Left CSV and appends matching columns from the Right CSV using the selected key. Inner Join outputs only rows present in both files.',
  },
]
