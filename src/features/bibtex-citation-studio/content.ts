import type { FaqItem } from '../../components/FaqAccordion'
import type { GuideStep } from '../../components/ToolGuide'

export const STEPS: GuideStep[] = [
  {
    title: 'Paste BibTeX (.bib) or RIS (.ris) entries',
    body: 'Drop or paste any number of bibliography records with zero daily entry caps or pop-up ads.',
  },
  {
    title: 'Inspect LaTeX lint issues & pick citation format',
    body: 'Catch duplicate citekeys, missing years/authors, and unescaped & / % / _ LaTeX characters automatically.',
  },
  {
    title: 'Export .bib, .ris, CSL-JSON or APA/IEEE/MLA/Chicago',
    body: 'Cross-convert entire reference lists or copy clean formatted bibliographies straight into your paper.',
  },
]

export const PRIVACY_INTRO =
  'Convert and clean unpublished manuscripts, thesis references, and LaTeX bibliographies offline with zero tracking ads or account walls.'

export const PRIVACY_POINTS = [
  'Zero video ads, zero login paywalls, and unlimited entries per batch',
  'Bidirectional BibTeX <-> RIS -> CSL-JSON conversion plus APA 7, IEEE, MLA 9, Chicago & Vancouver output',
  'Catches duplicate citekeys and unescaped LaTeX special characters (`&`, `%`, `_`) with 1-click auto-fix',
  'Connects directly to Markdown & Code-to-Clean-PDF Publisher',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why does LaTeX fail on unescaped "&" or "%" inside BibTeX titles?',
    answer:
      'Characters like `&`, `%`, and `_` are reserved control tokens in TeX/LaTeX. Toggle "Auto-Escape LaTeX Symbols" on Step 2 to convert `&` -> `\\&` cleanly across all records.',
  },
  {
    question: 'Can I convert Zotero/Mendeley RIS files directly into BibTeX?',
    answer:
      'Yes. Switch the input format selector to RIS (or let Auto-Detect handle it), paste your `.ris` file, and copy normalized BibTeX entries immediately.',
  },
  {
    question: 'Are there any limits on how many citations I can format at once?',
    answer:
      'None. Unlike ad-heavy citation sites that limit exports behind paid accounts, everything runs locally in your browser with no caps.',
  },
]
