import type { GuideStep } from '../../components/ToolGuide'
import type { FaqItem } from '../../components/FaqAccordion'

export const STEPS: GuideStep[] = [
  {
    title: 'Drop any .parquet file',
    body: 'Select or drag any Apache Parquet file from DuckDB, Polars, Snowflake, Spark, or HuggingFace — no file-size paywalls.',
  },
  {
    title: 'Inspect schema & rows',
    body: 'View column names, Parquet physical/logical types, row group count, and live table preview locally.',
  },
  {
    title: 'Export full CSV or JSON',
    body: 'Download the entire dataset as clean CSV or JSON directly from browser memory with zero server uploads.',
  },
]

export const PRIVACY_INTRO =
  'Analytics exports, ML training datasets, and warehouse dumps stay strictly on your machine.'

export const PRIVACY_POINTS = [
  'Powered locally by hyparquet — zero server uploads',
  'No 5 MB or 10 MB upload cap — processes files in browser memory',
  'Supports uncompressed and Snappy-compressed Parquet files',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Is there a file size limit for Parquet conversion?',
    answer:
      'There is no artificial server or paywall cap. Files are read directly in browser memory, so anything your browser tab can hold converts cleanly to CSV or JSON.',
  },
  {
    question: 'Does it work on HuggingFace, DuckDB, and Polars Parquet files?',
    answer:
      'Yes. Standard Apache Parquet files (including Snappy-compressed row groups and nested/logical types) are parsed locally.',
  },
  {
    question: 'Why does the UI preview 500 rows while export supports all rows?',
    answer:
      'Rendering tens of thousands of DOM table cells at once slows down any browser, so the table previews the first 500 rows while Export Full CSV / JSON reads and downloads the entire file.',
  },
]
