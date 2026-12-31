export type EwbStatus =
  | 'valid_ewb_14'
  | 'legacy_ewb_12'
  | 'valid_cewb_11'
  | 'legacy_cewb_10'
  | 'excel_scientific'
  | 'invalid'

export interface EwbCheckRow {
  raw: string
  normalized: string
  status: EwbStatus
  label: string
  note: string
}

export const SAMPLE_EWB_BATCH = [
  '14100987654321',
  '181234567890',
  '90123456789',
  '9012345678',
  '1.4101E+13',
  '1410-0987-6543-22',
  '99123',
].join('\n')

/** Classifies a batch of E-Way Bill / cEWB IDs including 14-digit EWB, 11-digit cEWB & Excel E+ drift. */
export function auditEwayBillBatch(rawInput: string): {
  rows: EwbCheckRow[]
  counts: {
    ewb14: number
    ewb12: number
    cewb11: number
    cewb10: number
    excelDamaged: number
    invalid: number
  }
} {
  const tokens = rawInput
    .split(/[\r\n,;|\t]+/)
    .map((s) => s.trim())
    .filter(Boolean)

  const counts = {
    ewb14: 0,
    ewb12: 0,
    cewb11: 0,
    cewb10: 0,
    excelDamaged: 0,
    invalid: 0,
  }

  const rows: EwbCheckRow[] = tokens.map((raw) => {
    // Strip leading Excel text-quote wrapper if user copied ="..."
    const unwrapped = raw.replace(/^="?|"?$/g, '').trim()

    if (/^\d+(?:\.\d+)?[eE]\+?\d+$/.test(unwrapped)) {
      counts.excelDamaged++
      return {
        raw,
        normalized: '',
        status: 'excel_scientific',
        label: 'Excel Scientific Notation',
        note: 'Precision corrupted by spreadsheet numeric import (E+). Re-export raw text / use ="..." CSV protection.',
      }
    }

    const digits = unwrapped.replace(/[\s-]+/g, '')
    if (!/^\d+$/.test(digits)) {
      counts.invalid++
      return {
        raw,
        normalized: digits,
        status: 'invalid',
        label: 'Non-Numeric / Malformed',
        note: 'EWB and cEWB numbers must contain digits only.',
      }
    }

    if (digits.length === 14) {
      counts.ewb14++
      return {
        raw,
        normalized: digits,
        status: 'valid_ewb_14',
        label: '14-Digit EWB (2026+ Format)',
        note: 'Compliant with expanded 14-digit E-Way Bill series.',
      }
    }
    if (digits.length === 12) {
      counts.ewb12++
      return {
        raw,
        normalized: digits,
        status: 'legacy_ewb_12',
        label: '12-Digit Legacy EWB',
        note: 'Valid legacy 12-digit EWB; ensure ERP accepts both 12 and 14 digits during transition.',
      }
    }
    if (digits.length === 11) {
      counts.cewb11++
      return {
        raw,
        normalized: digits,
        status: 'valid_cewb_11',
        label: '11-Digit cEWB (2026+ Format)',
        note: 'Compliant with expanded 11-digit Consolidated E-Way Bill series.',
      }
    }
    if (digits.length === 10) {
      counts.cewb10++
      return {
        raw,
        normalized: digits,
        status: 'legacy_cewb_10',
        label: '10-Digit Legacy cEWB',
        note: 'Valid legacy 10-digit Consolidated E-Way Bill; update schema to accept 10–11 digits.',
      }
    }

    counts.invalid++
    return {
      raw,
      normalized: digits,
      status: 'invalid',
      label: `Invalid Length (${digits.length} digits)`,
      note: 'Expected 14 or 12 digits (EWB) or 11 or 10 digits (cEWB).',
    }
  })

  return { rows, counts }
}

/** Formats validated EWB numbers into Excel-safe UTF-8 CSV preventing E+13 numeric truncation. */
export function exportSafeEwbCsv(rows: EwbCheckRow[]): string {
  const header = ['RawInput', 'NormalizedID', 'ExcelSafeID', 'Classification', 'Note']
  const lines = rows.map((r) => {
    const safeCell = (v: string) => `"${v.replace(/"/g, '""')}"`
    const excelSafe = r.normalized ? `="${r.normalized}"` : ''
    return [r.raw, r.normalized, excelSafe, r.label, r.note].map(safeCell).join(',')
  })
  return '\uFEFF' + [header.join(','), ...lines].join('\r\n')
}
