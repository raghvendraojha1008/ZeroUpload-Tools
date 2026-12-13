import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Paste SQL CREATE TABLE DDL',
    body: 'Paste one or multiple CREATE TABLE statements from PostgreSQL, MySQL, or SQLite — including constraints, comments, and backtick/quoted identifiers.',
  },
  {
    title: 'Choose TypeScript, Zod, or Prisma',
    body: 'Switch between TypeScript interfaces, runtime Zod schemas with z.infer types, or Prisma schema models.',
  },
  {
    title: 'Customize naming and nullability',
    body: 'Toggle snake_case to camelCase conversion, Date vs ISO string timestamps, and readonly or export modifiers.',
  },
]

export const PRIVACY_INTRO =
  'Database schemas reveal your internal table names, column structures, and business domain — keeping DDL parsing in-browser avoids leaking proprietary architecture.'

export const PRIVACY_POINTS = [
  'SQL DDL tokenization and type mapping execute 100% locally in JavaScript.',
  'Supports multi-table schema dumps in one pass with zero server uploads.',
  'Works offline and in private tabs.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Which SQL dialects are supported?',
    answer:
      'The parser handles PostgreSQL (SERIAL, BIGSERIAL, TIMESTAMPTZ, UUID, JSONB), MySQL (backticks, AUTO_INCREMENT, TINYINT, DATETIME), and SQLite types, as well as table-level PRIMARY KEY and CONSTRAINT clauses.',
  },
  {
    question: 'How is nullability (| null / .nullable()) determined?',
    answer:
      'Columns marked NOT NULL or PRIMARY KEY (including table-level PRIMARY KEY constraints) are generated as required non-null types. All other columns are automatically typed as nullable.',
  },
  {
    question: 'Can I convert multiple tables at once?',
    answer:
      'Yes. Paste an entire schema.sql file with multiple CREATE TABLE statements and every table will be emitted in order.',
  },
  {
    question: 'Does Prisma output preserve snake_case column names?',
    answer:
      'When camelCase is enabled for Prisma models, any converted field automatically receives @map("original_column") and @@map("original_table") annotations.',
  },
]
