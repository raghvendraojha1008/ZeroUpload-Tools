import type { FaqItem } from '../../components/FaqAccordion'

export const STEPS = [
  {
    title: 'Choose RCMDOM or RCMIMP',
    body: 'Pick Domestic URP Reverse Charge (RCMDOM) or Import of Services (RCMIMP), enter your buyer GSTIN, supplier info, and line item.',
  },
  {
    title: 'Validate Schema v1.2 Rules',
    body: 'Verify Version "1.2", SellerDtls.Gstin = "URP", RegRev = "Y", state-code sync, and inter/intra GST tax split locally.',
  },
  {
    title: 'Download JSON or Debug IRP',
    body: 'Copy or download the NIC e-Invoice JSON payload, or pass it directly to our IRP Rejection Debugger to catch error codes early.',
  },
]

export const PRIVACY_INTRO =
  'Vendor invoices, URP supplier details, and GSTINs stay completely private in your browser. Nothing is transmitted or logged.'

export const PRIVACY_POINTS = [
  '100% browser-local JSON generation and Schema v1.2 validation.',
  'Zero account walls, ERP locks, or API uploads.',
  'Supports both RCMDOM (domestic unregistered supply) and RCMIMP (service imports).',
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Who needs e-Invoice Schema v1.2 RCMDOM and RCMIMP from January 1, 2027?',
    answer:
      'Under Notification Nos. 04/2026 & 05/2026-Central Tax, taxpayers above the ₹5 crore aggregate turnover threshold generating self-invoices under Section 31(3)(f) must generate IRNs via the IRP starting January 1, 2027 using SupTyp "RCMDOM" (domestic URP) or "RCMIMP" (import of services).',
  },
  {
    question: 'Why must SellerDtls.Gstin be set to "URP"?',
    answer:
      'For recipient-created self-invoices under RCM, the original supplier is either unregistered in India (RCMDOM) or located overseas (RCMIMP). NIC Schema v1.2 requires SellerDtls.Gstin to be literally "URP" while your own GSTIN goes in BuyerDtls.Gstin.',
  },
  {
    question: 'What is the difference between RCMDOM and RCMIMP tax rules?',
    answer:
      'RCMDOM supports both goods and services (CGST+SGST if intra-state, IGST if inter-state). RCMIMP is restricted to import of services (IsSrvc = "Y"), uses SellerDtls.Stcd = "99", and always levies IGST.',
  },
  {
    question: 'Does this tool file my IRN to the GST portal?',
    answer:
      'No. CleanDevTools builds and validates compliant JSON locally in your browser without connecting to external APIs. Always verify final filings with your CA or GSP/NIC portal.',
  },
]
