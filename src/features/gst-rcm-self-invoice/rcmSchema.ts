export type RcmSupplyType = 'RCMDOM' | 'RCMIMP'
export type RcmDocType = 'INV' | 'CRN' | 'DBN'
export type RcmTaxSplit = 'igst' | 'cgst_sgst'

export interface RcmSelfInvoiceInput {
  supTyp: RcmSupplyType
  docTyp: RcmDocType
  docNo: string
  docDt: string // DD/MM/YYYY
  sellerName: string
  sellerAddr: string
  sellerLoc: string
  sellerPin: string
  sellerStcd: string // 2-digit Indian state code or '99' for foreign RCMIMP
  buyerGstin: string
  buyerName: string
  buyerAddr: string
  buyerLoc: string
  buyerPin: string
  buyerStcd: string
  pos: string
  taxSplit: RcmTaxSplit
  itemDesc: string
  isService: boolean
  hsnCode: string
  qty: number
  unit: string
  unitPrice: number
  discount: number
  gstRate: number
}

export interface RcmValidationIssue {
  severity: 'error' | 'warning'
  field: string
  message: string
  fix: string
}

const GSTIN_RX = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/

export function todayDdmmyyyy(): string {
  const d = new Date()
  const dd = String(d.getUTCDate()).padStart(2, '0')
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0')
  const yyyy = d.getUTCFullYear()
  return `${dd}/${mm}/${yyyy}`
}

export function getSampleRcmInput(mode: RcmSupplyType = 'RCMDOM'): RcmSelfInvoiceInput {
  if (mode === 'RCMIMP') {
    return {
      supTyp: 'RCMIMP',
      docTyp: 'INV',
      docNo: 'RCM/IMP/001',
      docDt: todayDdmmyyyy(),
      sellerName: 'Acme Cloud Software Inc.',
      sellerAddr: '548 Market St, San Francisco, CA',
      sellerLoc: 'San Francisco',
      sellerPin: '999999',
      sellerStcd: '99',
      buyerGstin: '27ABCDE1234F1Z5',
      buyerName: 'Northstar Tech Pvt Ltd',
      buyerAddr: 'Bandra Kurla Complex, Mumbai',
      buyerLoc: 'Mumbai',
      buyerPin: '400051',
      buyerStcd: '27',
      pos: '27',
      taxSplit: 'igst',
      itemDesc: 'Cloud SaaS Infrastructure & API Subscription (Import of Services)',
      isService: true,
      hsnCode: '998315',
      qty: 1,
      unit: 'OTH',
      unitPrice: 50000,
      discount: 0,
      gstRate: 18,
    }
  }
  return {
    supTyp: 'RCMDOM',
    docTyp: 'INV',
    docNo: 'RCM/DOM/001',
    docDt: todayDdmmyyyy(),
    sellerName: 'Verma Legal & Advisory Associates (URP)',
    sellerAddr: '14 Connaught Place',
    sellerLoc: 'New Delhi',
    sellerPin: '110001',
    sellerStcd: '07',
    buyerGstin: '27ABCDE1234F1Z5',
    buyerName: 'Northstar Tech Pvt Ltd',
    buyerAddr: 'Bandra Kurla Complex, Mumbai',
    buyerLoc: 'Mumbai',
    buyerPin: '400051',
    buyerStcd: '27',
    pos: '27',
    taxSplit: 'igst',
    itemDesc: 'Legal Representation & Retainership Services u/s 9(3)',
    isService: true,
    hsnCode: '998211',
    qty: 1,
    unit: 'OTH',
    unitPrice: 25000,
    discount: 0,
    gstRate: 18,
  }
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100
}

/** Builds NIC e-Invoice Schema v1.2 JSON object for RCMDOM or RCMIMP self-invoices. */
export function buildRcmSelfInvoicePayload(input: RcmSelfInvoiceInput): Record<string, unknown> {
  const qty = Math.max(0, Number(input.qty) || 0)
  const unitPrice = Math.max(0, Number(input.unitPrice) || 0)
  const totAmt = round2(qty * unitPrice)
  const discount = Math.min(totAmt, Math.max(0, Number(input.discount) || 0))
  const assAmt = round2(totAmt - discount)
  const gstRate = Math.max(0, Number(input.gstRate) || 0)

  const useIgst = input.supTyp === 'RCMIMP' || input.taxSplit === 'igst'
  const totalTax = round2((assAmt * gstRate) / 100)
  const igstAmt = useIgst ? totalTax : 0
  const cgstAmt = useIgst ? 0 : round2(totalTax / 2)
  const sgstAmt = useIgst ? 0 : round2(totalTax - cgstAmt)
  const totInvVal = round2(assAmt + igstAmt + cgstAmt + sgstAmt)

  const sellerPinNum = Number(String(input.sellerPin).replace(/\D/g, '')) || 999999
  const buyerPinNum = Number(String(input.buyerPin).replace(/\D/g, '')) || 400001
  const buyerGstin = input.buyerGstin.trim().toUpperCase()
  const sellerStcd = input.supTyp === 'RCMIMP' ? '99' : input.sellerStcd.trim() || '07'
  const buyerStcd = input.buyerStcd.trim() || (GSTIN_RX.test(buyerGstin) ? buyerGstin.slice(0, 2) : '27')
  const pos = input.pos.trim() || buyerStcd

  return {
    Version: '1.2',
    TranDtls: {
      TaxSch: 'GST',
      SupTyp: input.supTyp,
      RegRev: 'Y',
      EcmGstin: null,
      IgstOnIntra: 'N',
    },
    DocDtls: {
      Typ: input.docTyp,
      No: input.docNo.trim() || 'RCM/2027/001',
      Dt: input.docDt.trim() || todayDdmmyyyy(),
    },
    SellerDtls: {
      Gstin: 'URP',
      LglNm: input.sellerName.trim() || 'Unregistered Supplier',
      Addr1: input.sellerAddr.trim() || 'Address Line 1',
      Loc: input.sellerLoc.trim() || 'City',
      Pin: sellerPinNum,
      Stcd: sellerStcd,
    },
    BuyerDtls: {
      Gstin: buyerGstin,
      LglNm: input.buyerName.trim() || 'Registered Recipient Pvt Ltd',
      Pos: pos,
      Addr1: input.buyerAddr.trim() || 'Address Line 1',
      Loc: input.buyerLoc.trim() || 'City',
      Pin: buyerPinNum,
      Stcd: buyerStcd,
    },
    ItemList: [
      {
        SlNo: '1',
        PrdDesc: input.itemDesc.trim() || 'Reverse charge supply',
        IsSrvc: input.supTyp === 'RCMIMP' || input.isService ? 'Y' : 'N',
        HsnCd: input.hsnCode.trim() || '998211',
        Qty: qty,
        Unit: input.unit.trim().toUpperCase() || 'OTH',
        UnitPrice: round2(unitPrice),
        TotAmt: totAmt,
        Discount: discount,
        AssAmt: assAmt,
        GstRt: gstRate,
        IgstAmt: igstAmt,
        CgstAmt: cgstAmt,
        SgstAmt: sgstAmt,
        TotItemVal: totInvVal,
      },
    ],
    ValDtls: {
      AssVal: assAmt,
      CgstVal: cgstAmt,
      SgstVal: sgstAmt,
      IgstVal: igstAmt,
      CesVal: 0,
      StCesVal: 0,
      Discount: 0,
      OthChrg: 0,
      RndOffAmt: 0,
      TotInvVal: totInvVal,
    },
  }
}

/** Validates an arbitrary NIC e-Invoice JSON object against Schema v1.2 RCMDOM/RCMIMP rules. */
export function validateRcmSchemaV12(rawJson: string): {
  validSyntax: boolean
  parseError: string | null
  issues: RcmValidationIssue[]
  summary: {
    version: string
    supTyp: string
    regRev: string
    sellerGstin: string
    buyerGstin: string
    itemCount: number
    totInvVal: number | null
  }
} {
  let obj: Record<string, unknown>
  try {
    obj = JSON.parse(rawJson) as Record<string, unknown>
  } catch (err) {
    return {
      validSyntax: false,
      parseError: err instanceof Error ? err.message : 'Invalid JSON',
      issues: [],
      summary: {
        version: '—',
        supTyp: '—',
        regRev: '—',
        sellerGstin: '—',
        buyerGstin: '—',
        itemCount: 0,
        totInvVal: null,
      },
    }
  }

  const issues: RcmValidationIssue[] = []
  const version = String(obj.Version ?? '')
  const tran = (obj.TranDtls ?? {}) as Record<string, unknown>
  const doc = (obj.DocDtls ?? {}) as Record<string, unknown>
  const seller = (obj.SellerDtls ?? {}) as Record<string, unknown>
  const buyer = (obj.BuyerDtls ?? {}) as Record<string, unknown>
  const valDtls = (obj.ValDtls ?? {}) as Record<string, unknown>
  const items = Array.isArray(obj.ItemList) ? (obj.ItemList as Array<Record<string, unknown>>) : []

  const supTyp = String(tran.SupTyp ?? '').toUpperCase()
  const regRev = String(tran.RegRev ?? '').toUpperCase()
  const sellerGstin = String(seller.Gstin ?? '').toUpperCase()
  const buyerGstin = String(buyer.Gstin ?? '').toUpperCase()
  const sellerStcd = String(seller.Stcd ?? '')
  const buyerStcd = String(buyer.Stcd ?? '')
  const pos = String(buyer.Pos ?? '')

  if (version !== '1.2') {
    issues.push({
      severity: 'error',
      field: 'Version',
      message: `Schema Version is "${version || 'missing'}", must be "1.2" for RCMDOM/RCMIMP.`,
      fix: 'Set root "Version": "1.2".',
    })
  }

  if (supTyp !== 'RCMDOM' && supTyp !== 'RCMIMP') {
    issues.push({
      severity: 'error',
      field: 'TranDtls.SupTyp',
      message: `Supply type is "${supTyp || 'missing'}", expected "RCMDOM" or "RCMIMP".`,
      fix: 'Set "SupTyp": "RCMDOM" (domestic URP) or "RCMIMP" (import of services).',
    })
  }

  if (regRev !== 'Y') {
    issues.push({
      severity: 'error',
      field: 'TranDtls.RegRev',
      message: `Reverse charge flag RegRev is "${regRev || 'missing'}", must be "Y".`,
      fix: 'Set "RegRev": "Y" inside TranDtls.',
    })
  }

  if (sellerGstin !== 'URP') {
    issues.push({
      severity: 'error',
      field: 'SellerDtls.Gstin',
      message: `SellerDtls.Gstin is "${sellerGstin || 'missing'}", must strictly be "URP" for self-invoices.`,
      fix: 'Set "SellerDtls.Gstin": "URP".',
    })
  }

  if (!GSTIN_RX.test(buyerGstin)) {
    issues.push({
      severity: 'error',
      field: 'BuyerDtls.Gstin',
      message: `Recipient GSTIN "${buyerGstin || 'missing'}" is missing or fails 15-character GSTIN format.`,
      fix: 'Enter your registered business 15-character GSTIN in BuyerDtls.Gstin.',
    })
  } else if (buyerStcd && buyerStcd !== buyerGstin.slice(0, 2)) {
    issues.push({
      severity: 'error',
      field: 'BuyerDtls.Stcd',
      message: `BuyerDtls.Stcd "${buyerStcd}" mismatches BuyerDtls.Gstin prefix "${buyerGstin.slice(0, 2)}" (triggers IRP 2265).`,
      fix: `Update BuyerDtls.Stcd to "${buyerGstin.slice(0, 2)}".`,
    })
  }

  if (supTyp === 'RCMIMP') {
    if (sellerStcd !== '99') {
      issues.push({
        severity: 'error',
        field: 'SellerDtls.Stcd',
        message: `For RCMIMP (import of services), SellerDtls.Stcd should be "99" (found "${sellerStcd || 'missing'}").`,
        fix: 'Set SellerDtls.Stcd to "99".',
      })
    }
    items.forEach((it, idx) => {
      if (String(it.IsSrvc ?? '').toUpperCase() !== 'Y') {
        issues.push({
          severity: 'error',
          field: `ItemList[${idx}].IsSrvc`,
          message: `Item #${idx + 1} has IsSrvc="${String(it.IsSrvc ?? '')}". RCMIMP permits services (IsSrvc="Y") only.`,
          fix: 'Set IsSrvc to "Y" and provide a valid 99xx service SAC code.',
        })
      }
      if ((Number(it.CgstAmt) || 0) > 0 || (Number(it.SgstAmt) || 0) > 0) {
        issues.push({
          severity: 'error',
          field: `ItemList[${idx}].CgstAmt/SgstAmt`,
          message: `Item #${idx + 1} charges CGST/SGST on import of services (triggers IRP 2172/2174).`,
          fix: 'Levy IGST in IgstAmt and set CgstAmt/SgstAmt to 0.',
        })
      }
    })
  }

  if (supTyp === 'RCMDOM' && sellerStcd && pos) {
    const intra = sellerStcd === pos
    items.forEach((it, idx) => {
      const igst = Number(it.IgstAmt) || 0
      const cgst = Number(it.CgstAmt) || 0
      const sgst = Number(it.SgstAmt) || 0
      if (intra && igst > 0) {
        issues.push({
          severity: 'error',
          field: `ItemList[${idx}].IgstAmt`,
          message: `Item #${idx + 1} levies IGST when Seller state (${sellerStcd}) matches POS (${pos}) -> IRP 2172 risk.`,
          fix: 'Split tax into CgstAmt + SgstAmt and set IgstAmt to 0.',
        })
      } else if (!intra && (cgst > 0 || sgst > 0)) {
        issues.push({
          severity: 'error',
          field: `ItemList[${idx}].CgstAmt`,
          message: `Item #${idx + 1} levies CGST/SGST on inter-state supply (${sellerStcd} -> POS ${pos}) -> IRP 2174 risk.`,
          fix: 'Use IgstAmt and set CgstAmt/SgstAmt to 0.',
        })
      }
    })
  }

  if (!doc.Dt || !/^\d{2}\/\d{2}\/\d{4}$/.test(String(doc.Dt))) {
    issues.push({
      severity: 'warning',
      field: 'DocDtls.Dt',
      message: 'DocDtls.Dt should follow NIC DD/MM/YYYY format (e.g. 01/01/2027).',
      fix: 'Format DocDtls.Dt as DD/MM/YYYY.',
    })
  }

  if (items.length === 0) {
    issues.push({
      severity: 'error',
      field: 'ItemList',
      message: 'ItemList must contain at least one line item.',
      fix: 'Add at least one object inside ItemList.',
    })
  }

  return {
    validSyntax: true,
    parseError: null,
    issues,
    summary: {
      version: version || '—',
      supTyp: supTyp || '—',
      regRev: regRev || '—',
      sellerGstin: sellerGstin || '—',
      buyerGstin: buyerGstin || '—',
      itemCount: items.length,
      totInvVal: typeof valDtls.TotInvVal === 'number' ? valDtls.TotInvVal : null,
    },
  }
}
