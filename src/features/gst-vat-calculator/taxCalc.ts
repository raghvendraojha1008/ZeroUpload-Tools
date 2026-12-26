/**
 * Multi-line mixed-slab GST (CGST+SGST / IGST / Export LUT) and EU/UK VAT
 * calculator with TDS (Tax Deducted at Source) net bank receivable calculation.
 */

export type TaxMode =
  | 'gst_intrastate'
  | 'gst_interstate'
  | 'gst_export_lut'
  | 'vat_standard'
  | 'vat_reverse_charge'

export interface TaxLineItem {
  id: string
  description: string
  qty: number
  unitPrice: number
  taxRatePct: number
  isInclusive: boolean
}

export interface ComputedTaxLine {
  id: string
  description: string
  taxableBase: number
  taxAmount: number
  cgstAmount: number
  sgstAmount: number
  igstAmount: number
  lineTotal: number
  effectiveRatePct: number
}

export interface InvoiceTaxSummary {
  lines: ComputedTaxLine[]
  taxableSubtotal: number
  totalTax: number
  cgstTotal: number
  sgstTotal: number
  igstTotal: number
  grossInvoiceTotal: number
  tdsAmount: number
  netBankReceivable: number
  amountInWords: string
}

export const SAMPLE_TAX_LINES: TaxLineItem[] = [
  {
    id: 'l1',
    description: 'UI/UX Architecture Sprint',
    qty: 1,
    unitPrice: 45000,
    taxRatePct: 18,
    isInclusive: false,
  },
  {
    id: 'l2',
    description: 'Technical Handbook Print Pack',
    qty: 5,
    unitPrice: 1120,
    taxRatePct: 12,
    isInclusive: true,
  },
]

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
]
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']

function wordsBelow1000(n: number): string {
  const parts: string[] = []
  const h = Math.floor(n / 100)
  const rem = n % 100
  if (h > 0) parts.push(`${ONES[h]} Hundred`)
  if (rem > 0) {
    if (rem < 20) parts.push(ONES[rem])
    else parts.push(`${TENS[Math.floor(rem / 10)]}${rem % 10 ? ` ${ONES[rem % 10]}` : ''}`)
  }
  return parts.join(' ').trim()
}

export function numberToWordsIndian(amount: number, currencyLabel = 'Rupees'): string {
  const whole = Math.floor(Math.max(0, amount))
  if (whole === 0) return `Zero ${currencyLabel} Only`
  const crore = Math.floor(whole / 10000000)
  const lakh = Math.floor((whole % 10000000) / 100000)
  const thousand = Math.floor((whole % 100000) / 1000)
  const rest = whole % 1000
  const chunks: string[] = []
  if (crore > 0) chunks.push(`${wordsBelow1000(crore)} Crore`)
  if (lakh > 0) chunks.push(`${wordsBelow1000(lakh)} Lakh`)
  if (thousand > 0) chunks.push(`${wordsBelow1000(thousand)} Thousand`)
  if (rest > 0) chunks.push(wordsBelow1000(rest))
  return `${chunks.join(' ')} ${currencyLabel} Only`
}

export function calculateMixedSlabTaxes(
  items: TaxLineItem[],
  mode: TaxMode,
  tdsRatePct: number,
  currencyLabel = 'Rupees',
): InvoiceTaxSummary {
  const isZeroRated = mode === 'gst_export_lut' || mode === 'vat_reverse_charge'
  const lines: ComputedTaxLine[] = items.map((item) => {
    const qty = Math.max(0, item.qty)
    const unit = Math.max(0, item.unitPrice)
    const rawTotal = qty * unit
    const effectiveRatePct = isZeroRated ? 0 : Math.max(0, item.taxRatePct)
    const rate = effectiveRatePct / 100

    let taxableBase = rawTotal
    let taxAmount = rawTotal * rate
    if (item.isInclusive && rate > 0) {
      taxableBase = rawTotal / (1 + rate)
      taxAmount = rawTotal - taxableBase
    } else if (item.isInclusive && rate === 0) {
      taxableBase = rawTotal
      taxAmount = 0
    }

    const cgstAmount = mode === 'gst_intrastate' ? taxAmount / 2 : 0
    const sgstAmount = mode === 'gst_intrastate' ? taxAmount / 2 : 0
    const igstAmount = mode === 'gst_interstate' ? taxAmount : 0

    return {
      id: item.id,
      description: item.description,
      taxableBase,
      taxAmount,
      cgstAmount,
      sgstAmount,
      igstAmount,
      lineTotal: taxableBase + taxAmount,
      effectiveRatePct,
    }
  })

  const taxableSubtotal = lines.reduce((s, l) => s + l.taxableBase, 0)
  const totalTax = lines.reduce((s, l) => s + l.taxAmount, 0)
  const cgstTotal = lines.reduce((s, l) => s + l.cgstAmount, 0)
  const sgstTotal = lines.reduce((s, l) => s + l.sgstAmount, 0)
  const igstTotal = lines.reduce((s, l) => s + l.igstAmount, 0)
  const grossInvoiceTotal = taxableSubtotal + totalTax

  // Important statutory rule: TDS applies to taxable base, never on GST portion
  const tdsFraction = Math.max(0, Math.min(30, tdsRatePct)) / 100
  const tdsAmount = taxableSubtotal * tdsFraction
  const netBankReceivable = Math.max(0, grossInvoiceTotal - tdsAmount)

  return {
    lines,
    taxableSubtotal,
    totalTax,
    cgstTotal,
    sgstTotal,
    igstTotal,
    grossInvoiceTotal,
    tdsAmount,
    netBankReceivable,
    amountInWords: numberToWordsIndian(Math.round(grossInvoiceTotal), currencyLabel),
  }
}
