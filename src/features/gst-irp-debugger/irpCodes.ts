export interface IrpErrorEntry {
  code: string
  title: string
  category: 'Duplicate / IRN' | 'Tax Split' | 'GSTIN & State' | 'Totals & HSN' | 'Schema v1.2'
  cause: string
  jsonFields: string[]
  fixSteps: string[]
}

export const IRP_ERROR_CATALOG: IrpErrorEntry[] = [
  {
    code: '2150',
    title: 'Duplicate IRN',
    category: 'Duplicate / IRN',
    cause: 'An IRN already exists for this exact supplier GSTIN, document type, financial year, and invoice number.',
    jsonFields: ['DocDtls.Typ', 'DocDtls.No', 'DocDtls.Dt', 'SellerDtls.Gstin'],
    fixSteps: [
      'Do not alter the invoice number if the invoice is genuine — fetch the existing IRN via the "Get IRN by Doc Details" API.',
      'If this is a distinct document, ensure DocDtls.No is unique within the financial year.',
    ],
  },
  {
    code: '2172',
    title: 'IGST charged on Intra-State Supply',
    category: 'Tax Split',
    cause: 'Supplier state matches Place of Supply (POS), yet IGST was levied without an eligible IgstOnIntra override.',
    jsonFields: ['SellerDtls.Stcd', 'BuyerDtls.Pos', 'ItemList[].IgstAmt', 'TranDtls.IgstOnIntra'],
    fixSteps: [
      'Move tax from IgstAmt into equal CgstAmt and SgstAmt amounts.',
      'Only set IgstOnIntra = "Y" for notified intra-state SEZ / reverse scenarios.',
    ],
  },
  {
    code: '2174',
    title: 'CGST/SGST charged on Inter-State Supply',
    category: 'Tax Split',
    cause: 'Supplier state differs from Place of Supply (POS), so IGST must apply instead of CGST + SGST.',
    jsonFields: ['SellerDtls.Stcd', 'BuyerDtls.Pos', 'ItemList[].CgstAmt', 'ItemList[].SgstAmt'],
    fixSteps: [
      'Combine CGST and SGST into ItemList[].IgstAmt and ValDtls.IgstVal.',
      'Set CgstAmt, SgstAmt, CgstVal, and SgstVal to 0.',
    ],
  },
  {
    code: '2211',
    title: 'Supplier and Recipient GSTIN Cannot Be Identical',
    category: 'GSTIN & State',
    cause: 'SellerDtls.Gstin matches BuyerDtls.Gstin. IRP rejects self-to-self B2B payloads unless using Schema v1.2 RCM self-invoice rules.',
    jsonFields: ['SellerDtls.Gstin', 'BuyerDtls.Gstin', 'TranDtls.SupTyp'],
    fixSteps: [
      'For stock transfers between distinct state GSTINs, verify each branch GSTIN.',
      'For RCM self-invoices (Jan 2027+ Schema v1.2), set Version="1.2", SupTyp="RCMDOM"|"RCMIMP", RegRev="Y", and SellerDtls.Gstin="URP".',
    ],
  },
  {
    code: '2240',
    title: 'Invalid GST Rate for HSN / SAC',
    category: 'Totals & HSN',
    cause: 'ItemList[].GstRt does not belong to notified GST slab rates (e.g. 0, 0.1, 0.25, 1, 1.5, 3, 5, 6, 12, 18, 28) or mismatches HSN category.',
    jsonFields: ['ItemList[].HsnCd', 'ItemList[].GstRt'],
    fixSteps: [
      'Verify the 4/6/8-digit HSN or 99xx SAC code in your item master.',
      'Use only notified GST slab rates in ItemList[].GstRt.',
    ],
  },
  {
    code: '2265',
    title: 'Recipient State Code Mismatches GSTIN Prefix',
    category: 'GSTIN & State',
    cause: 'BuyerDtls.Stcd does not match the first two state digits of BuyerDtls.Gstin.',
    jsonFields: ['BuyerDtls.Gstin', 'BuyerDtls.Stcd'],
    fixSteps: [
      'Sync BuyerDtls.Stcd to match BuyerDtls.Gstin.slice(0, 2).',
      'Check BuyerDtls.Pos separately (Place of Supply can differ from Buyer Stcd only where applicable).',
    ],
  },
  {
    code: '3028',
    title: 'Recipient GSTIN Not Found / Active in e-Invoice System',
    category: 'GSTIN & State',
    cause: 'Buyer GSTIN has a typo, cancelled status, or is newly registered and not yet synced to the NIC IRP master.',
    jsonFields: ['BuyerDtls.Gstin'],
    fixSteps: [
      'Verify active GSTIN status on the official GST taxpayer search.',
      'Trigger "Sync GSTIN" on the NIC IRP portal if registration was approved recently.',
    ],
  },
  {
    code: '2189',
    title: 'Invalid HSN Code',
    category: 'Totals & HSN',
    cause: 'HSN/SAC code is shorter than the turnover-mandated digit length or absent from the NIC HSN directory.',
    jsonFields: ['ItemList[].HsnCd', 'ItemList[].IsSrvc'],
    fixSteps: [
      'Ensure 6-digit HSN (or 6-digit 99xx SAC for services when >= ₹5 Cr turnover).',
      'Confirm IsSrvc="Y" for SAC 99* service codes and "N" for goods.',
    ],
  },
  {
    code: '2195',
    title: 'Supplier State Code Mismatches GSTIN Prefix',
    category: 'GSTIN & State',
    cause: 'SellerDtls.Stcd does not equal the first two digits of SellerDtls.Gstin.',
    jsonFields: ['SellerDtls.Gstin', 'SellerDtls.Stcd'],
    fixSteps: [
      'Match SellerDtls.Stcd with SellerDtls.Gstin.slice(0, 2) (except URP under RCMDOM/RCMIMP).',
    ],
  },
  {
    code: '2228',
    title: 'Requested Invoice Tax / Item Total Calculation Mismatch',
    category: 'Totals & HSN',
    cause: 'AssAmt + IGST + CGST + SGST + Cess differs beyond tolerance from ItemList[].TotItemVal or ValDtls.TotInvVal.',
    jsonFields: ['ItemList[].AssAmt', 'ItemList[].TotItemVal', 'ValDtls.TotInvVal'],
    fixSteps: [
      'Verify TotAmt = Qty * UnitPrice and AssAmt = TotAmt - Discount.',
      'Recompute TotItemVal = AssAmt + CgstAmt + SgstAmt + IgstAmt + CesAmt.',
    ],
  },
  {
    code: '2243',
    title: 'Taxable Value Exceeds Allowed Tolerance Across Line Items',
    category: 'Totals & HSN',
    cause: 'Sum of ItemList[].AssAmt does not equal ValDtls.AssVal.',
    jsonFields: ['ItemList[].AssAmt', 'ValDtls.AssVal'],
    fixSteps: ['Sum every item AssAmt cleanly and update ValDtls.AssVal (using RndOffAmt if needed).'],
  },
  {
    code: '3043',
    title: 'Supplier Not Eligible / Missing Schema v1.2 RCM Flags',
    category: 'Schema v1.2',
    cause: 'Self-invoice payload uses URP seller without Version "1.2", SupTyp RCMDOM/RCMIMP, or RegRev="Y".',
    jsonFields: ['Version', 'TranDtls.SupTyp', 'TranDtls.RegRev', 'SellerDtls.Gstin'],
    fixSteps: [
      'Use Version "1.2" when sending RCMDOM or RCMIMP self-invoice requests.',
      'Confirm both RegRev="Y" and SellerDtls.Gstin="URP".',
    ],
  },
]

export interface IrpDiagnosticFinding {
  code: string
  severity: 'error' | 'warning'
  field: string
  summary: string
  fix: string
}

const GSTIN_RX = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/
const STANDARD_SLABS = new Set([0, 0.1, 0.25, 1, 1.5, 3, 5, 6, 12, 18, 28])

export const SAMPLE_BROKEN_IRP_JSON = JSON.stringify(
  {
    Version: '1.1',
    TranDtls: { TaxSch: 'GST', SupTyp: 'B2B', RegRev: 'N', IgstOnIntra: 'N' },
    DocDtls: { Typ: 'INV', No: 'INV/2027/042', Dt: '01/01/2027' },
    SellerDtls: {
      Gstin: '27ABCDE1234F1Z5',
      LglNm: 'Apex Suppliers Pvt Ltd',
      Addr1: 'Mumbai',
      Loc: 'Mumbai',
      Pin: 400001,
      Stcd: '29',
    },
    BuyerDtls: {
      Gstin: '27ABCDE1234F1Z5',
      LglNm: 'Apex Suppliers Pvt Ltd',
      Pos: '29',
      Addr1: 'Mumbai',
      Loc: 'Mumbai',
      Pin: 400001,
      Stcd: '29',
    },
    ItemList: [
      {
        SlNo: '1',
        PrdDesc: 'Consulting',
        IsSrvc: 'Y',
        HsnCd: '998311',
        Qty: 1,
        Unit: 'OTH',
        UnitPrice: 10000,
        TotAmt: 10000,
        Discount: 0,
        AssAmt: 10000,
        GstRt: 14,
        IgstAmt: 1400,
        CgstAmt: 0,
        SgstAmt: 0,
        TotItemVal: 12000,
      },
    ],
    ValDtls: { AssVal: 10000, IgstVal: 1400, CgstVal: 0, SgstVal: 0, TotInvVal: 12000 },
  },
  null,
  2,
)

/** Audits an e-Invoice JSON string locally and maps structural flaws to NIC IRP error codes. */
export function diagnoseIrpJson(rawJson: string): {
  parsedOk: boolean
  parseError: string | null
  findings: IrpDiagnosticFinding[]
} {
  let obj: Record<string, unknown>
  try {
    obj = JSON.parse(rawJson) as Record<string, unknown>
  } catch (err) {
    return {
      parsedOk: false,
      parseError: err instanceof Error ? err.message : 'Invalid JSON',
      findings: [],
    }
  }

  const findings: IrpDiagnosticFinding[] = []
  const version = String(obj.Version ?? '')
  const tran = (obj.TranDtls ?? {}) as Record<string, unknown>
  const seller = (obj.SellerDtls ?? {}) as Record<string, unknown>
  const buyer = (obj.BuyerDtls ?? {}) as Record<string, unknown>
  const valDtls = (obj.ValDtls ?? {}) as Record<string, unknown>
  const items = Array.isArray(obj.ItemList) ? (obj.ItemList as Array<Record<string, unknown>>) : []

  const supTyp = String(tran.SupTyp ?? '').toUpperCase()
  const regRev = String(tran.RegRev ?? '').toUpperCase()
  const igstOnIntra = String(tran.IgstOnIntra ?? 'N').toUpperCase()
  const sellerGstin = String(seller.Gstin ?? '').toUpperCase()
  const buyerGstin = String(buyer.Gstin ?? '').toUpperCase()
  const sellerStcd = String(seller.Stcd ?? '')
  const buyerStcd = String(buyer.Stcd ?? '')
  const pos = String(buyer.Pos ?? '')

  if (sellerGstin !== 'URP' && sellerGstin === buyerGstin && sellerGstin.length > 0) {
    findings.push({
      code: '2211',
      severity: 'error',
      field: 'SellerDtls.Gstin / BuyerDtls.Gstin',
      summary: `Seller and Buyer GSTIN are both "${sellerGstin}".`,
      fix: 'Correct Seller/Buyer GSTIN — or for RCM self-invoices use Schema v1.2 with SellerDtls.Gstin="URP".',
    })
  }

  if (sellerGstin === 'URP' && (version !== '1.2' || (supTyp !== 'RCMDOM' && supTyp !== 'RCMIMP') || regRev !== 'Y')) {
    findings.push({
      code: '3043',
      severity: 'error',
      field: 'Version / TranDtls',
      summary: 'Seller GSTIN is "URP" without complete Schema v1.2 RCM self-invoice headers.',
      fix: 'Set Version="1.2", TranDtls.SupTyp="RCMDOM"|"RCMIMP", and TranDtls.RegRev="Y".',
    })
  }

  if (sellerGstin !== 'URP' && sellerGstin) {
    if (!GSTIN_RX.test(sellerGstin)) {
      findings.push({
        code: '3028',
        severity: 'error',
        field: 'SellerDtls.Gstin',
        summary: `Seller GSTIN "${sellerGstin}" fails standard 15-character structure.`,
        fix: 'Verify all 15 characters of the supplier GSTIN.',
      })
    } else if (sellerStcd && sellerStcd !== sellerGstin.slice(0, 2)) {
      findings.push({
        code: '2195',
        severity: 'error',
        field: 'SellerDtls.Stcd',
        summary: `SellerDtls.Stcd (${sellerStcd}) differs from Seller GSTIN prefix (${sellerGstin.slice(0, 2)}).`,
        fix: `Change SellerDtls.Stcd to "${sellerGstin.slice(0, 2)}".`,
      })
    }
  }

  if (buyerGstin && buyerGstin !== 'URP') {
    if (!GSTIN_RX.test(buyerGstin)) {
      findings.push({
        code: '3028',
        severity: 'error',
        field: 'BuyerDtls.Gstin',
        summary: `Buyer GSTIN "${buyerGstin}" fails 15-character format validation.`,
        fix: 'Verify BuyerDtls.Gstin and sync GSTIN on the IRP portal if newly allotted.',
      })
    } else if (buyerStcd && buyerStcd !== buyerGstin.slice(0, 2)) {
      findings.push({
        code: '2265',
        severity: 'error',
        field: 'BuyerDtls.Stcd',
        summary: `BuyerDtls.Stcd (${buyerStcd}) differs from Buyer GSTIN prefix (${buyerGstin.slice(0, 2)}).`,
        fix: `Set BuyerDtls.Stcd to "${buyerGstin.slice(0, 2)}".`,
      })
    }
  }

  let assSum = 0
  items.forEach((it, idx) => {
    const rate = Number(it.GstRt)
    const assAmt = Number(it.AssAmt) || 0
    const igst = Number(it.IgstAmt) || 0
    const cgst = Number(it.CgstAmt) || 0
    const sgst = Number(it.SgstAmt) || 0
    const ces = Number(it.CesAmt) || 0
    const totItemVal = Number(it.TotItemVal)
    assSum += assAmt

    if (!Number.isNaN(rate) && !STANDARD_SLABS.has(rate)) {
      findings.push({
        code: '2240',
        severity: 'warning',
        field: `ItemList[${idx}].GstRt`,
        summary: `Rate ${rate}% is not a standard GST slab (${Array.from(STANDARD_SLABS).join(', ')}).`,
        fix: 'Confirm GST slab matches official HSN rate notification.',
      })
    }

    if (sellerStcd && pos && supTyp !== 'RCMIMP' && igstOnIntra !== 'Y') {
      if (sellerStcd === pos && igst > 0) {
        findings.push({
          code: '2172',
          severity: 'error',
          field: `ItemList[${idx}].IgstAmt`,
          summary: `IGST (${igst}) levied on intra-state supply (${sellerStcd} == POS ${pos}).`,
          fix: 'Split into CgstAmt + SgstAmt and set IgstAmt to 0.',
        })
      } else if (sellerStcd !== pos && (cgst > 0 || sgst > 0)) {
        findings.push({
          code: '2174',
          severity: 'error',
          field: `ItemList[${idx}].CgstAmt`,
          summary: `CGST/SGST levied on inter-state supply (${sellerStcd} != POS ${pos}).`,
          fix: 'Move tax into IgstAmt and zero out CgstAmt/SgstAmt.',
        })
      }
    }

    const expectedTot = assAmt + igst + cgst + sgst + ces
    if (!Number.isNaN(totItemVal) && Math.abs(expectedTot - totItemVal) > 1) {
      findings.push({
        code: '2228',
        severity: 'error',
        field: `ItemList[${idx}].TotItemVal`,
        summary: `TotItemVal (${totItemVal}) differs from AssAmt + taxes (${expectedTot.toFixed(2)}).`,
        fix: `Update TotItemVal to ${expectedTot.toFixed(2)}.`,
      })
    }
  })

  const valAss = Number(valDtls.AssVal)
  if (items.length > 0 && !Number.isNaN(valAss) && Math.abs(valAss - assSum) > 1) {
    findings.push({
      code: '2243',
      severity: 'error',
      field: 'ValDtls.AssVal',
      summary: `ValDtls.AssVal (${valAss}) differs from sum of ItemList AssAmt (${assSum.toFixed(2)}).`,
      fix: `Set ValDtls.AssVal to ${assSum.toFixed(2)}.`,
    })
  }

  return { parsedOk: true, parseError: null, findings }
}
