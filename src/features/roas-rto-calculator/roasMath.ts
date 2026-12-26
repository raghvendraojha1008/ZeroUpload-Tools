/**
 * E-Commerce Break-Even ROAS & COD RTO (Return-to-Origin) Contribution Margin Engine.
 * Accounts for prepaid vs COD share, RTO shrinkage, reverse logistics penalties,
 * payment gateway MDR, and GST on ad spend with optional Input Tax Credit (ITC).
 */

export interface RoasRtoInput {
  sellingPrice: number
  taxInclusiveInPricePct: number // e.g. 12 or 18
  cogs: number
  packaging: number
  forwardShipping: number
  reverseShippingPenalty: number
  codSharePct: number // 0..100
  codRtoPct: number // 0..100 (orders undelivered / returned by courier)
  prepaidRtoPct: number // 0..100
  customerReturnPct: number // 0..100 of delivered orders later returned
  gatewayFeePct: number // e.g. 2%
  adSpendTaxPct: number // e.g. 18% GST on Meta/Google ads
  claimAdTaxItc: boolean
}

export interface RoasSensitivityRow {
  rtoRatePct: number
  deliveredRatio: number
  maxAllowableCpa: number
  platformBreakEvenRoas: number
}

export interface RoasRtoResult {
  preTaxRevenuePerDelivered: number
  weightedDeliveryRatio: number
  rtoFailureRate: number
  netContributionBeforeAdsPerAttemptedOrder: number
  adTaxMultiplier: number
  maxAllowablePlatformCpa: number
  deliveredBreakEvenMer: number
  platformBreakEvenRoas: number
  sensitivityRows: RoasSensitivityRow[]
}

export const SAMPLE_ROAS_INPUT: RoasRtoInput = {
  sellingPrice: 1499,
  taxInclusiveInPricePct: 12,
  cogs: 420,
  packaging: 35,
  forwardShipping: 75,
  reverseShippingPenalty: 65,
  codSharePct: 65,
  codRtoPct: 24,
  prepaidRtoPct: 4,
  customerReturnPct: 5,
  gatewayFeePct: 2.2,
  adSpendTaxPct: 18,
  claimAdTaxItc: true,
}

function solveAtRto(input: RoasRtoInput, overrideCodRtoPct?: number): {
  deliveredRatio: number
  rtoRate: number
  preTaxRev: number
  netMarginPerAttempt: number
  adTaxMultiplier: number
  maxCpa: number
  deliveredMer: number
  platformRoas: number
} {
  const codShare = Math.max(0, Math.min(1, input.codSharePct / 100))
  const prepaidShare = 1 - codShare
  const codRto = Math.max(0, Math.min(0.95, (overrideCodRtoPct ?? input.codRtoPct) / 100))
  const preRto = Math.max(0, Math.min(0.95, input.prepaidRtoPct / 100))
  const custReturn = Math.max(0, Math.min(0.9, input.customerReturnPct / 100))

  const rtoRate = codShare * codRto + prepaidShare * preRto
  const nonRtoRate = 1 - rtoRate
  const deliveredRatio = Math.max(0.01, nonRtoRate * (1 - custReturn))

  const taxDiv = 1 + Math.max(0, input.taxInclusiveInPricePct) / 100
  const preTaxRev = input.sellingPrice / taxDiv
  const gatewayFee = input.sellingPrice * (Math.max(0, input.gatewayFeePct) / 100)

  // Every attempted order pays packaging + forward shipping; unsuccessful orders ALSO pay reverse penalty
  const failedRate = 1 - deliveredRatio
  const variableCostPerAttemptedOrder =
    input.packaging +
    input.forwardShipping +
    failedRate * input.reverseShippingPenalty +
    deliveredRatio * (input.cogs + gatewayFee)

  const netRevenuePerAttemptedOrder = deliveredRatio * preTaxRev
  const netMarginPerAttempt = netRevenuePerAttemptedOrder - variableCostPerAttemptedOrder

  const adTaxMultiplier = input.claimAdTaxItc ? 1 : 1 + Math.max(0, input.adSpendTaxPct) / 100
  const maxCpa = netMarginPerAttempt / adTaxMultiplier
  const platformRoas = maxCpa > 0 ? input.sellingPrice / maxCpa : Infinity
  const deliveredMer = maxCpa > 0 ? (deliveredRatio * input.sellingPrice) / maxCpa : Infinity

  return {
    deliveredRatio,
    rtoRate,
    preTaxRev,
    netMarginPerAttempt,
    adTaxMultiplier,
    maxCpa,
    deliveredMer,
    platformRoas,
  }
}

export function calculateRoasAndRto(input: RoasRtoInput): RoasRtoResult {
  const base = solveAtRto(input)
  const sensitivityRates = [0, 10, 20, 30, 40]
  const sensitivityRows: RoasSensitivityRow[] = sensitivityRates.map((rtoRatePct) => {
    const row = solveAtRto(input, rtoRatePct)
    return {
      rtoRatePct,
      deliveredRatio: row.deliveredRatio,
      maxAllowableCpa: row.maxCpa,
      platformBreakEvenRoas: row.platformRoas,
    }
  })

  return {
    preTaxRevenuePerDelivered: base.preTaxRev,
    weightedDeliveryRatio: base.deliveredRatio,
    rtoFailureRate: base.rtoRate,
    netContributionBeforeAdsPerAttemptedOrder: base.netMarginPerAttempt,
    adTaxMultiplier: base.adTaxMultiplier,
    maxAllowablePlatformCpa: base.maxCpa,
    deliveredBreakEvenMer: base.deliveredMer,
    platformBreakEvenRoas: base.platformRoas,
    sensitivityRows,
  }
}
