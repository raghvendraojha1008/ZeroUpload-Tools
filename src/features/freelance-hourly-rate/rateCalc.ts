/**
 * Realistic Freelance Hourly Rate, Day Rate, Retainer & Take-Home Calculator.
 * Accounts for unpaid PTO, non-billable admin/sales time, business overhead, and taxes.
 */

export interface RateCalcInput {
  desiredNetAnnual: number
  taxReservePct: number // e.g. 25
  monthlyOverhead: number // software, hardware, health, accounting
  ptoWeeks: number // paid time off + holidays + sick days
  hoursPerWeek: number // total working hours per week (e.g. 40)
  billableUtilizationPct: number // % of hours actually billed (e.g. 60%)
  contingencyBufferPct: number // safety margin % for scope surprises (e.g. 15%)
}

export interface RateCalcResult {
  grossIncomeNeeded: number
  annualOverhead: number
  totalAnnualRevenueTarget: number
  workingWeeks: number
  annualBillableHours: number
  naiveHourlyRate: number
  minViableHourlyRate: number
  recommendedHourlyRate: number
  dayRate8h: number
  retainer40hMonth: number
  retainer80hMonth: number
}

export const SAMPLE_RATE_INPUT: RateCalcInput = {
  desiredNetAnnual: 90000,
  taxReservePct: 26,
  monthlyOverhead: 650,
  ptoWeeks: 4,
  hoursPerWeek: 40,
  billableUtilizationPct: 60,
  contingencyBufferPct: 15,
}

export function calculateTrueFreelanceRate(input: RateCalcInput): RateCalcResult {
  const net = Math.max(0, input.desiredNetAnnual)
  const taxFraction = Math.max(0, Math.min(0.65, input.taxReservePct / 100))
  const annualOverhead = Math.max(0, input.monthlyOverhead) * 12

  // Gross income needed before tax so post-tax net remains intact
  const grossIncomeNeeded = net / Math.max(0.1, 1 - taxFraction)
  const totalAnnualRevenueTarget = grossIncomeNeeded + annualOverhead

  const workingWeeks = Math.max(1, 52 - Math.max(0, Math.min(40, input.ptoWeeks)))
  const utilization = Math.max(0.2, Math.min(1, input.billableUtilizationPct / 100))
  const annualBillableHours = Math.max(1, workingWeeks * Math.max(1, input.hoursPerWeek) * utilization)

  const naiveHourlyRate = net / 2080
  const minViableHourlyRate = totalAnnualRevenueTarget / annualBillableHours
  const recommendedHourlyRate = minViableHourlyRate * (1 + Math.max(0, input.contingencyBufferPct) / 100)

  return {
    grossIncomeNeeded,
    annualOverhead,
    totalAnnualRevenueTarget,
    workingWeeks,
    annualBillableHours,
    naiveHourlyRate,
    minViableHourlyRate,
    recommendedHourlyRate,
    dayRate8h: recommendedHourlyRate * 8,
    retainer40hMonth: recommendedHourlyRate * 40,
    retainer80hMonth: recommendedHourlyRate * 80,
  }
}
