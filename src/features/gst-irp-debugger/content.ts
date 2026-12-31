import type { FaqItem } from '../../components/FaqAccordion'

export const STEPS = [
  {
    title: 'Search IRP Code or Paste JSON',
    body: 'Look up any NIC e-Invoice error code (2150, 2172, 2211, 2265, 3028, 3043) or paste a rejected invoice JSON payload.',
  },
  {
    title: 'Pinpoint Exact Offending Fields',
    body: 'Inspect rule checks for duplicate triggers, state/GSTIN mismatches, IGST vs CGST/SGST splits, slab rates, and item totals.',
  },
  {
    title: 'Apply Fix Locally & Export',
    body: 'Follow the exact field fix or jump to our RCM Schema v1.2 Generator or GST/VAT Calculator with zero API uploads.',
  },
]

export const PRIVACY_INTRO =
  'Invoice payloads, GSTINs, line items, and buyer details stay strictly inside your browser tab.'

export const PRIVACY_POINTS = [
  '100% browser-local JSON inspection and offline NIC error dictionary.',
  'Never uploads confidential B2B customer invoices or GST credentials.',
  'Covers Schema v1.1 and Jan 2027 Schema v1.2 RCM self-invoice rules.',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Why does IRP Error 2172 or 2174 keep happening?',
    answer:
      'Error 2172 fires when IGST is billed despite SellerDtls.Stcd equalling BuyerDtls.Pos without an IgstOnIntra override. Error 2174 is the reverse: charging CGST+SGST when Seller state differs from Place of Supply.',
  },
  {
    question: 'How do I fix Error 2211 without changing my own GSTIN?',
    answer:
      'Standard B2B invoices forbid identical Seller and Buyer GSTINs. For reverse-charge self-invoices (Jan 2027 Schema v1.2), set Version="1.2", SupTyp="RCMDOM" or "RCMIMP", RegRev="Y", and SellerDtls.Gstin="URP".',
  },
  {
    question: 'Does Error 2265 check BuyerDtls.Pos or BuyerDtls.Stcd?',
    answer:
      'Error 2265 specifically checks whether BuyerDtls.Stcd matches the first two digits of BuyerDtls.Gstin. Place of Supply (Pos) can still differ legally in bill-to-ship-to flows.',
  },
  {
    question: 'Can this tool tell if a buyer GSTIN is cancelled on GSTN?',
    answer:
      'No—active GSTIN registration status checks require querying the live GST portal/IRP Sync GSTIN API. This offline debugger checks 15-character syntax, state code sync, tax logic, and arithmetic.',
  },
]
