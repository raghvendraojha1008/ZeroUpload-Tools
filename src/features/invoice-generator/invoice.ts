export interface InvoiceLineItem {
  id: string
  description: string
  quantity: number
  rate: number
}

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'INR' | 'CAD' | 'AUD'
export type FeePassThrough = 'none' | 'stripe' | 'paypal'

export interface InvoiceTotals {
  subtotal: number
  discountAmount: number
  taxAmount: number
  feePassThroughAmount: number
  total: number
}

export const CURRENCIES: Record<CurrencyCode, { symbol: string; label: string }> = {
  USD: { symbol: '$', label: 'USD ($)' },
  EUR: { symbol: '€', label: 'EUR (€)' },
  GBP: { symbol: '£', label: 'GBP (£)' },
  INR: { symbol: '₹', label: 'INR (₹)' },
  CAD: { symbol: 'CA$', label: 'CAD (CA$)' },
  AUD: { symbol: 'A$', label: 'AUD (A$)' },
}

export function calculateInvoiceTotals(
  items: InvoiceLineItem[],
  taxPercent: number,
  discountPercent: number,
  feeMode: FeePassThrough,
): InvoiceTotals {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.rate, 0)
  const discountAmount = subtotal * (Math.max(0, discountPercent) / 100)
  const discounted = Math.max(0, subtotal - discountAmount)
  const taxAmount = discounted * (Math.max(0, taxPercent) / 100)
  const baseTotal = discounted + taxAmount

  let feePassThroughAmount = 0
  if (feeMode === 'stripe' && baseTotal > 0) {
    // Gross up for 2.9% + $0.30
    const gross = (baseTotal + 0.3) / (1 - 0.029)
    feePassThroughAmount = gross - baseTotal
  } else if (feeMode === 'paypal' && baseTotal > 0) {
    // Gross up for 3.49% + $0.49
    const gross = (baseTotal + 0.49) / (1 - 0.0349)
    feePassThroughAmount = gross - baseTotal
  }

  return {
    subtotal,
    discountAmount,
    taxAmount,
    feePassThroughAmount,
    total: baseTotal + feePassThroughAmount,
  }
}

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const sym = CURRENCIES[currency].symbol
  return `${sym}${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}
