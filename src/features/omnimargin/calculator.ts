/**
 * OmniMargin Precision Calculation Engine (OMNIMARGIN-V1)
 * 
 * Client-side, sub-10ms reactive calculation engine modeling fees for:
 * - Amazon FBA (2024-2026 tiered referral, FBA weight/dimensions, inbound placement, monthly storage, PPC ACoS, return processing)
 * - TikTok Shop (6% commission, payment processing, creator affiliate slider, FBT/shipping)
 * - Shopify D2C (Shopify Payments gateway, 3PL pick/pack/ship tiers, target ROAS CAC, app overhead)
 * - Etsy (listing fee, 6.5% transaction fee, payment processing, offsite ads)
 * - Walmart Marketplace (referral fee by category, WFS fulfillment & storage, PPC ads)
 * 
 * Also includes the analytic and iterative Reverse Target Price Solver.
 */

export type ProductCategory = 'apparel' | 'electronics' | 'beauty' | 'home' | 'general';

export interface ProductInput {
  retailPrice: number;
  manufacturingCost: number;
  inboundShipping: number;
  packagingCost: number;
  weightLbs: number;
  lengthIn: number;
  widthIn: number;
  heightIn: number;
  category: ProductCategory;
  returnRatePercent: number;
  targetRoas: number;          // Shopify target ROAS (e.g. 2.5)
  amazonAcosPercent: number;    // Amazon target ACoS % (e.g. 15%)
  tiktokAffiliatePercent: number; // TikTok creator affiliate % (e.g. 10%)
  etsyOffsiteAds: boolean;     // 12% Etsy offsite ads if applicable
  walmartAcosPercent: number;   // Walmart PPC ad spend % (e.g. 10%)
  monthlyUnitsSold: number;    // Volume for amortized overhead
  isPeakSeason: boolean;       // Q4 holiday storage rates vs Q1-Q3
}

export interface FeeItem {
  name: string;
  amount: number;
  description: string;
  isPercentage?: boolean;
  rate?: number;
}

export interface ChannelResult {
  channelId: 'amazon' | 'tiktok' | 'shopify' | 'etsy' | 'walmart';
  channelName: string;
  retailPrice: number;
  landedCost: number;
  grossRevenue: number;
  totalFees: number;
  netProfit: number;
  marginPercent: number;
  roiPercent: number;
  breakEvenPrice: number;
  breakEvenRoas?: number;
  effectiveTakeRatePercent: number; // Total fees as % of retail price
  isWinner?: boolean;
  fees: {
    cogs: FeeItem;
    platformCommission: FeeItem;
    fulfillment: FeeItem;
    marketingAds: FeeItem;
    paymentProcessing: FeeItem;
    storageOverhead: FeeItem;
    returnsImpact: FeeItem;
  };
  waterfallSteps: {
    label: string;
    value: number;
    delta: number; // Negative for deductions
    type: 'positive' | 'negative' | 'subtotal' | 'profit';
  }[];
}

export interface OmnichannelComparison {
  input: ProductInput;
  landedCost: number;
  cubicFeet: number;
  dimensionalWeightLbs: number;
  effectiveBillingWeightLbs: number;
  results: Record<'amazon' | 'tiktok' | 'shopify' | 'etsy' | 'walmart', ChannelResult>;
  winningChannel: 'amazon' | 'tiktok' | 'shopify' | 'etsy' | 'walmart';
  maxProfit: number;
  maxMargin: number;
}

export interface CategoryPreset {
  id: ProductCategory;
  name: string;
  icon: string;
  description: string;
  defaults: ProductInput;
}

export const CATEGORY_PRESETS: Record<ProductCategory, CategoryPreset> = {
  apparel: {
    id: 'apparel',
    name: 'Apparel & Fashion',
    icon: 'Shirt',
    description: 'T-shirts, hoodies, activewear with high return rates and tiered referral fees',
    defaults: {
      retailPrice: 38.0,
      manufacturingCost: 8.5,
      inboundShipping: 1.4,
      packagingCost: 0.8,
      weightLbs: 0.85,
      lengthIn: 12.0,
      widthIn: 10.0,
      heightIn: 1.5,
      category: 'apparel',
      returnRatePercent: 12.0,
      targetRoas: 2.2,
      amazonAcosPercent: 16.0,
      tiktokAffiliatePercent: 12.0,
      etsyOffsiteAds: false,
      walmartAcosPercent: 12.0,
      monthlyUnitsSold: 800,
      isPeakSeason: false,
    },
  },
  electronics: {
    id: 'electronics',
    name: 'Consumer Electronics',
    icon: 'Headphones',
    description: 'Audio, gadgets, accessories with 8% referral rate & strict weight tiers',
    defaults: {
      retailPrice: 54.99,
      manufacturingCost: 15.5,
      inboundShipping: 2.2,
      packagingCost: 1.5,
      weightLbs: 0.65,
      lengthIn: 6.5,
      widthIn: 4.5,
      heightIn: 2.2,
      category: 'electronics',
      returnRatePercent: 4.5,
      targetRoas: 2.8,
      amazonAcosPercent: 13.0,
      tiktokAffiliatePercent: 8.0,
      etsyOffsiteAds: false,
      walmartAcosPercent: 10.0,
      monthlyUnitsSold: 650,
      isPeakSeason: false,
    },
  },
  beauty: {
    id: 'beauty',
    name: 'Beauty & Skincare',
    icon: 'Sparkles',
    description: 'Serums, cosmetics, creams with high viral TikTok margins & low dimensional weight',
    defaults: {
      retailPrice: 29.5,
      manufacturingCost: 4.2,
      inboundShipping: 0.85,
      packagingCost: 1.35,
      weightLbs: 0.38,
      lengthIn: 4.2,
      widthIn: 3.0,
      heightIn: 3.0,
      category: 'beauty',
      returnRatePercent: 3.0,
      targetRoas: 3.1,
      amazonAcosPercent: 14.0,
      tiktokAffiliatePercent: 15.0,
      etsyOffsiteAds: false,
      walmartAcosPercent: 10.0,
      monthlyUnitsSold: 1200,
      isPeakSeason: false,
    },
  },
  home: {
    id: 'home',
    name: 'Home Goods & Kitchen',
    icon: 'Home',
    description: 'Cookware, organizers, decorative items with higher cubic volume & shipping weights',
    defaults: {
      retailPrice: 42.0,
      manufacturingCost: 10.5,
      inboundShipping: 3.0,
      packagingCost: 1.2,
      weightLbs: 2.4,
      lengthIn: 13.5,
      widthIn: 9.0,
      heightIn: 5.5,
      category: 'home',
      returnRatePercent: 6.0,
      targetRoas: 2.4,
      amazonAcosPercent: 16.0,
      tiktokAffiliatePercent: 10.0,
      etsyOffsiteAds: false,
      walmartAcosPercent: 12.0,
      monthlyUnitsSold: 450,
      isPeakSeason: false,
    },
  },
  general: {
    id: 'general',
    name: 'General Merchandise',
    icon: 'Package',
    description: 'Standard 15% marketplace category baseline for toys, gifts, and supplies',
    defaults: {
      retailPrice: 35.0,
      manufacturingCost: 7.0,
      inboundShipping: 1.8,
      packagingCost: 0.9,
      weightLbs: 1.2,
      lengthIn: 10.0,
      widthIn: 7.0,
      heightIn: 3.0,
      category: 'general',
      returnRatePercent: 5.0,
      targetRoas: 2.5,
      amazonAcosPercent: 15.0,
      tiktokAffiliatePercent: 10.0,
      etsyOffsiteAds: false,
      walmartAcosPercent: 12.0,
      monthlyUnitsSold: 500,
      isPeakSeason: false,
    },
  },
};

/**
 * Calculates Landed Cost = Manufacturing + Inbound Freight + Packaging
 */
export function calculateLandedCost(input: ProductInput): number {
  return Number((input.manufacturingCost + input.inboundShipping + input.packagingCost).toFixed(2));
}

/**
 * Computes package cubic feet = (L * W * H) / 1728
 */
export function calculateCubicFeet(lengthIn: number, widthIn: number, heightIn: number): number {
  return Number(((lengthIn * widthIn * heightIn) / 1728).toFixed(4));
}

/**
 * Amazon Dimensional Weight = (L * W * H) / 139
 */
export function calculateAmazonDimWeight(lengthIn: number, widthIn: number, heightIn: number): number {
  return Number(((lengthIn * widthIn * heightIn) / 139).toFixed(2));
}

/**
 * Amazon Referral Fee Schedule (2024-2026 rates)
 */
export function calculateAmazonReferralFee(price: number, category: ProductCategory): { fee: number; rate: number } {
  if (price <= 0) return { fee: 0, rate: 0 };
  let fee = 0;
  let effectiveRate = 0.15;

  switch (category) {
    case 'apparel':
      // 2024 Amazon reduction: Items < $15 fee is 5%, $15-$20 is 10%, >$20 is 17%
      if (price < 15.0) {
        effectiveRate = 0.05;
        fee = price * 0.05;
      } else if (price <= 20.0) {
        effectiveRate = 0.10;
        fee = price * 0.10;
      } else {
        effectiveRate = 0.17;
        fee = price * 0.17;
      }
      break;

    case 'electronics':
      // 8% for consumer electronics, minimum $0.30
      effectiveRate = 0.08;
      fee = Math.max(0.30, price * 0.08);
      break;

    case 'beauty':
      // 8% on portion <= $10, 15% on portion > $10, min $0.30
      if (price <= 10.0) {
        effectiveRate = 0.08;
        fee = Math.max(0.30, price * 0.08);
      } else {
        fee = 10.0 * 0.08 + (price - 10.0) * 0.15;
        effectiveRate = fee / price;
      }
      break;

    case 'home':
    case 'general':
    default:
      // 15% standard, min $0.30
      effectiveRate = 0.15;
      fee = Math.max(0.30, price * 0.15);
      break;
  }

  return {
    fee: Number(fee.toFixed(2)),
    rate: Number((effectiveRate * 100).toFixed(1)),
  };
}

/**
 * Amazon 2024-2026 FBA Fulfillment Fee Schedule
 * Determined by size tier, weight, and dimensional weight.
 */
export function calculateAmazonFbaFee(
  weightLbs: number,
  lengthIn: number,
  widthIn: number,
  heightIn: number
): { fee: number; tier: string; billingWeightLbs: number } {
  const dimWeight = calculateAmazonDimWeight(lengthIn, widthIn, heightIn);
  // Sort dimensions descending: longest, median, shortest
  const dims = [lengthIn, widthIn, heightIn].sort((a, b) => b - a);
  const longest = dims[0];
  const median = dims[1];
  const shortest = dims[2];

  const weightOz = weightLbs * 16;
  const girth = (median + shortest) * 2;
  const lengthGirth = longest + girth;

  // Tier 1: Small Standard (<= 15" x 12" x 0.75", <= 16 oz)
  const isSmallStandard = longest <= 15 && median <= 12 && shortest <= 0.75 && weightOz <= 16;

  // Tier 2: Large Standard (<= 18" x 14" x 8", <= 20 lb, length+girth <= 130")
  const isLargeStandard = longest <= 18 && median <= 14 && shortest <= 8 && weightLbs <= 20 && lengthGirth <= 130;

  if (isSmallStandard) {
    let fee = 3.25;
    if (weightOz <= 2) fee = 3.06;
    else if (weightOz <= 4) fee = 3.15;
    else if (weightOz <= 8) fee = 3.25;
    else if (weightOz <= 12) fee = 3.47;
    else fee = 3.65;
    return { fee: Number(fee.toFixed(2)), tier: 'Small Standard', billingWeightLbs: weightLbs };
  }

  if (isLargeStandard) {
    // For large standard, billing weight is greater of actual weight or dim weight for items > 0.75 lb (12 oz)
    const billingWeight = weightLbs > 0.75 ? Math.max(weightLbs, dimWeight) : weightLbs;
    const billOz = billingWeight * 16;
    let fee = 4.99;

    if (billOz <= 4) fee = 3.68;
    else if (billOz <= 8) fee = 3.90;
    else if (billOz <= 12) fee = 4.15;
    else if (billOz <= 16) fee = 4.55;
    else if (billingWeight <= 1.5) fee = 4.99;
    else if (billingWeight <= 2.0) fee = 5.35;
    else if (billingWeight <= 3.0) fee = 5.95;
    else {
      // Base $5.95 + $0.38 per 0.5 lb over 3 lb
      const overageUnits = Math.ceil((billingWeight - 3.0) / 0.5);
      fee = 5.95 + overageUnits * 0.38;
    }
    return { fee: Number(fee.toFixed(2)), tier: 'Large Standard', billingWeightLbs: Number(billingWeight.toFixed(2)) };
  }

  // Large Bulky / Oversize (> 18" or > 14" or > 8" or > 20 lb)
  const billingWeight = Math.max(weightLbs, dimWeight);
  let fee = 9.73;
  if (billingWeight > 1.0) {
    fee = 9.73 + (billingWeight - 1.0) * 0.42;
  }
  return { fee: Number(fee.toFixed(2)), tier: 'Large Bulky / Oversize', billingWeightLbs: Number(billingWeight.toFixed(2)) };
}

/**
 * Amazon Inbound Placement Fee (introduced in 2024)
 * Estimated at standard $0.27/unit for standard items, $1.30 for oversize
 */
export function calculateAmazonInboundPlacementFee(lengthIn: number, widthIn: number, heightIn: number): number {
  const dims = [lengthIn, widthIn, heightIn].sort((a, b) => b - a);
  const isOversize = dims[0] > 18 || dims[1] > 14 || dims[2] > 8;
  return isOversize ? 1.30 : 0.27;
}

/**
 * Amazon Monthly Storage Fee (30-day single unit)
 * Non-peak: $0.78 / cu ft. Peak (Oct-Dec): $2.40 / cu ft.
 */
export function calculateAmazonStorageFee(cubicFeet: number, isPeak: boolean): number {
  const rate = isPeak ? 2.40 : 0.78;
  return Number((cubicFeet * rate).toFixed(2));
}

/**
 * 3PL Carrier Pick, Pack & Shipping Fee Estimator (Shopify D2C baseline)
 */
export function calculate3PlShippingFee(weightLbs: number): number {
  if (weightLbs <= 0.5) return 4.20; // 8 oz
  if (weightLbs <= 1.0) return 4.95; // 1 lb
  if (weightLbs <= 2.0) return 6.25; // 2 lb
  if (weightLbs <= 3.0) return 7.50; // 3 lb
  if (weightLbs <= 5.0) return 9.20; // 5 lb
  return Number((9.20 + (weightLbs - 5.0) * 0.85).toFixed(2));
}

/**
 * TikTok Shop Shipping / FBT (Fulfillment by TikTok)
 */
export function calculateTikTokShippingFee(weightLbs: number): number {
  if (weightLbs <= 1.0) return 3.99;
  if (weightLbs <= 2.0) return 5.49;
  if (weightLbs <= 4.0) return 6.99;
  return Number((6.99 + (weightLbs - 4.0) * 0.75).toFixed(2));
}

/**
 * Walmart WFS (Walmart Fulfillment Services) Fee
 */
export function calculateWalmartWfsFee(weightLbs: number, cubicFeet: number, isPeak: boolean): { fulfillment: number; storage: number } {
  let fulfillment = 3.45;
  if (weightLbs <= 0.5) fulfillment = 3.45;
  else if (weightLbs <= 1.0) fulfillment = 3.95;
  else if (weightLbs <= 2.0) fulfillment = 4.95;
  else if (weightLbs <= 3.0) fulfillment = 5.95;
  else if (weightLbs <= 5.0) fulfillment = 7.15;
  else fulfillment = 7.15 + (weightLbs - 5.0) * 0.65;

  const storageRate = isPeak ? 2.25 : 0.75;
  const storage = Number((cubicFeet * storageRate).toFixed(2));

  return {
    fulfillment: Number(fulfillment.toFixed(2)),
    storage,
  };
}

/**
 * Walmart Marketplace Referral Fee Schedule
 */
export function calculateWalmartReferralFee(price: number, category: ProductCategory): { fee: number; rate: number } {
  let rate = 0.15;
  if (category === 'electronics') {
    rate = 0.08;
  } else if (category === 'beauty' && price <= 10.0) {
    rate = 0.08;
  } else if (category === 'beauty' && price > 10.0) {
    const fee = 10.0 * 0.08 + (price - 10.0) * 0.15;
    return { fee: Number(fee.toFixed(2)), rate: Number(((fee / price) * 100).toFixed(1)) };
  }
  const fee = Number((price * rate).toFixed(2));
  return { fee, rate: Number((rate * 100).toFixed(1)) };
}

/**
 * Solves the Break-Even Price for any channel where Net Profit = 0
 */
export function calculateBreakEvenPrice(
  landedCost: number,
  fixedCosts: number,
  percentageRateSum: number
): number {
  const marginDenominator = 1 - percentageRateSum;
  if (marginDenominator <= 0.01) return 0;
  return Number(((landedCost + fixedCosts) / marginDenominator).toFixed(2));
}

/**
 * Evaluates full financials for Amazon FBA
 */
export function evaluateAmazonFba(input: ProductInput): ChannelResult {
  const landedCost = calculateLandedCost(input);
  const cubicFeet = calculateCubicFeet(input.lengthIn, input.widthIn, input.heightIn);
  const fba = calculateAmazonFbaFee(input.weightLbs, input.lengthIn, input.widthIn, input.heightIn);
  const referral = calculateAmazonReferralFee(input.retailPrice, input.category);
  const inboundPlacement = calculateAmazonInboundPlacementFee(input.lengthIn, input.widthIn, input.heightIn);
  const storage = calculateAmazonStorageFee(cubicFeet, input.isPeakSeason);

  // PPC Advertising per unit = Retail Price * (ACOS% / 100)
  const adCost = Number((input.retailPrice * (input.amazonAcosPercent / 100)).toFixed(2));

  // Return Processing & Loss:
  // Amazon keeps 20% of the referral fee on returns, plus inventory inspection loss & return processing for apparel
  const returnRate = input.returnRatePercent / 100;
  const apparelReturnFee = input.category === 'apparel' ? 1.85 : 0.0;
  const returnCostPerUnit = Number(
    (returnRate * (referral.fee * 0.20 + apparelReturnFee + input.manufacturingCost * 0.10)).toFixed(2)
  );

  const totalFulfillment = Number((fba.fee + inboundPlacement).toFixed(2));
  const totalFees = Number(
    (referral.fee + totalFulfillment + storage + adCost + returnCostPerUnit).toFixed(2)
  );

  const netProfit = Number((input.retailPrice - landedCost - totalFees).toFixed(2));
  const marginPercent = input.retailPrice > 0 ? Number(((netProfit / input.retailPrice) * 100).toFixed(1)) : 0;
  const roiPercent = landedCost > 0 ? Number(((netProfit / landedCost) * 100).toFixed(1)) : 0;

  // Break-even price
  const percentSum = (referral.rate / 100) + (input.amazonAcosPercent / 100);
  const fixedSum = fba.fee + inboundPlacement + storage + returnCostPerUnit;
  const breakEvenPrice = calculateBreakEvenPrice(landedCost, fixedSum, percentSum);

  const effectiveTakeRate = input.retailPrice > 0 ? Number(((totalFees / input.retailPrice) * 100).toFixed(1)) : 0;

  return {
    channelId: 'amazon',
    channelName: 'Amazon FBA',
    retailPrice: input.retailPrice,
    landedCost,
    grossRevenue: input.retailPrice,
    totalFees,
    netProfit,
    marginPercent,
    roiPercent,
    breakEvenPrice,
    effectiveTakeRatePercent: effectiveTakeRate,
    fees: {
      cogs: { name: 'Landed Unit Cost (COGS)', amount: landedCost, description: 'Mfg ($' + input.manufacturingCost + ') + Freight ($' + input.inboundShipping + ') + Packaging ($' + input.packagingCost + ')' },
      platformCommission: { name: 'Amazon Referral Fee', amount: referral.fee, description: `${referral.rate}% category rate (min $0.30)`, isPercentage: true, rate: referral.rate },
      fulfillment: { name: 'FBA Fulfillment + Inbound', amount: totalFulfillment, description: `${fba.tier} ($${fba.fee}) + Inbound Placement ($${inboundPlacement})` },
      marketingAds: { name: 'Amazon Sponsored Ads (PPC)', amount: adCost, description: `${input.amazonAcosPercent}% Target ACoS allocation`, isPercentage: true, rate: input.amazonAcosPercent },
      paymentProcessing: { name: 'Payment Processing', amount: 0, description: 'Included in Amazon referral fee schedule' },
      storageOverhead: { name: 'Monthly FBA Storage', amount: storage, description: `${cubicFeet.toFixed(3)} cu ft @ $${input.isPeakSeason ? '2.40' : '0.78'}/cu ft` },
      returnsImpact: { name: 'Returns & Restock Reserve', amount: returnCostPerUnit, description: `${input.returnRatePercent}% projected return rate impact` },
    },
    waterfallSteps: [
      { label: 'Retail Price', value: input.retailPrice, delta: input.retailPrice, type: 'positive' },
      { label: 'COGS', value: input.retailPrice - landedCost, delta: -landedCost, type: 'negative' },
      { label: 'Referral Fee', value: input.retailPrice - landedCost - referral.fee, delta: -referral.fee, type: 'negative' },
      { label: 'FBA & Inbound', value: input.retailPrice - landedCost - referral.fee - totalFulfillment, delta: -totalFulfillment, type: 'negative' },
      { label: 'PPC Ad Spend', value: input.retailPrice - landedCost - referral.fee - totalFulfillment - adCost, delta: -adCost, type: 'negative' },
      { label: 'Storage & Returns', value: netProfit, delta: -(storage + returnCostPerUnit), type: 'negative' },
      { label: 'Net Profit', value: netProfit, delta: netProfit, type: 'profit' },
    ],
  };
}

/**
 * Evaluates full financials for TikTok Shop
 */
export function evaluateTikTokShop(input: ProductInput): ChannelResult {
  const landedCost = calculateLandedCost(input);
  // TikTok platform commission: 6% standard
  const commissionRate = 0.06;
  const commissionFee = Number((input.retailPrice * commissionRate).toFixed(2));

  // Payment processing: 1.9% + $0.30
  const processingFee = Number((input.retailPrice * 0.019 + 0.30).toFixed(2));

  // Creator Affiliate Commission
  const affiliateRate = input.tiktokAffiliatePercent / 100;
  const affiliateFee = Number((input.retailPrice * affiliateRate).toFixed(2));

  // Shipping / FBT
  const shippingFee = calculateTikTokShippingFee(input.weightLbs);

  // Return reserve
  const returnRate = input.returnRatePercent / 100;
  const returnImpact = Number((returnRate * (shippingFee + 1.20)).toFixed(2));

  const totalFees = Number((commissionFee + processingFee + affiliateFee + shippingFee + returnImpact).toFixed(2));
  const netProfit = Number((input.retailPrice - landedCost - totalFees).toFixed(2));
  const marginPercent = input.retailPrice > 0 ? Number(((netProfit / input.retailPrice) * 100).toFixed(1)) : 0;
  const roiPercent = landedCost > 0 ? Number(((netProfit / landedCost) * 100).toFixed(1)) : 0;

  const percentSum = commissionRate + 0.019 + affiliateRate;
  const fixedSum = 0.30 + shippingFee + returnImpact;
  const breakEvenPrice = calculateBreakEvenPrice(landedCost, fixedSum, percentSum);

  const effectiveTakeRate = input.retailPrice > 0 ? Number(((totalFees / input.retailPrice) * 100).toFixed(1)) : 0;

  return {
    channelId: 'tiktok',
    channelName: 'TikTok Shop',
    retailPrice: input.retailPrice,
    landedCost,
    grossRevenue: input.retailPrice,
    totalFees,
    netProfit,
    marginPercent,
    roiPercent,
    breakEvenPrice,
    effectiveTakeRatePercent: effectiveTakeRate,
    fees: {
      cogs: { name: 'Landed Unit Cost (COGS)', amount: landedCost, description: 'Mfg + Inbound Freight + Packaging' },
      platformCommission: { name: 'TikTok Shop Commission', amount: commissionFee, description: '6.0% official 2024-2026 fee bracket', isPercentage: true, rate: 6.0 },
      fulfillment: { name: 'Shipping / FBT Outbound', amount: shippingFee, description: `Tiered shipping for ${input.weightLbs} lb unit` },
      marketingAds: { name: 'Creator Affiliate Commission', amount: affiliateFee, description: `${input.tiktokAffiliatePercent}% Creator Affiliate split`, isPercentage: true, rate: input.tiktokAffiliatePercent },
      paymentProcessing: { name: 'Payment Processing', amount: processingFee, description: '1.9% + $0.30 transaction charge', isPercentage: true, rate: 1.9 },
      storageOverhead: { name: 'Platform Overhead', amount: 0, description: 'No monthly store fees' },
      returnsImpact: { name: 'Return & Damage Reserve', amount: returnImpact, description: `${input.returnRatePercent}% return rate impact` },
    },
    waterfallSteps: [
      { label: 'Retail Price', value: input.retailPrice, delta: input.retailPrice, type: 'positive' },
      { label: 'COGS', value: input.retailPrice - landedCost, delta: -landedCost, type: 'negative' },
      { label: 'Commission (6%)', value: input.retailPrice - landedCost - commissionFee, delta: -commissionFee, type: 'negative' },
      { label: 'Creator Affiliate', value: input.retailPrice - landedCost - commissionFee - affiliateFee, delta: -affiliateFee, type: 'negative' },
      { label: 'Shipping & Pack', value: input.retailPrice - landedCost - commissionFee - affiliateFee - shippingFee, delta: -shippingFee, type: 'negative' },
      { label: 'Processing & Returns', value: netProfit, delta: -(processingFee + returnImpact), type: 'negative' },
      { label: 'Net Profit', value: netProfit, delta: netProfit, type: 'profit' },
    ],
  };
}

/**
 * Evaluates full financials for Shopify D2C
 */
export function evaluateShopifyD2c(input: ProductInput): ChannelResult {
  const landedCost = calculateLandedCost(input);

  // Shopify Payments standard: 2.9% + $0.30
  const gatewayFee = Number((input.retailPrice * 0.029 + 0.30).toFixed(2));

  // 3PL Fulfillment (Pick & Pack + Carrier postage)
  const fulfillmentFee = calculate3PlShippingFee(input.weightLbs);

  // Customer Acquisition Cost (CAC) derived from Target ROAS: Ad spend = Price / Target ROAS
  const safeRoas = Math.max(0.5, input.targetRoas);
  const adCac = Number((input.retailPrice / safeRoas).toFixed(2));
  const effectiveAdRate = Number(((1 / safeRoas) * 100).toFixed(1));

  // Shopify Plan & App Stack Overhead (amortized $0.45/order)
  const appOverhead = 0.45;

  // Return reserve
  const returnRate = input.returnRatePercent / 100;
  const returnCost = Number((returnRate * (fulfillmentFee * 0.5 + 2.0)).toFixed(2));

  const totalFees = Number((gatewayFee + fulfillmentFee + adCac + appOverhead + returnCost).toFixed(2));
  const netProfit = Number((input.retailPrice - landedCost - totalFees).toFixed(2));
  const marginPercent = input.retailPrice > 0 ? Number(((netProfit / input.retailPrice) * 100).toFixed(1)) : 0;
  const roiPercent = landedCost > 0 ? Number(((netProfit / landedCost) * 100).toFixed(1)) : 0;

  // Break-even ROAS: ROAS needed so Ad CAC = Price - LandedCost - Gateway - Fulfillment - App - Return
  const netAvailableForAds = input.retailPrice - landedCost - gatewayFee - fulfillmentFee - appOverhead - returnCost;
  const breakEvenRoas = netAvailableForAds > 0 ? Number((input.retailPrice / (input.retailPrice - netProfit)).toFixed(2)) : 99.9;

  // Break-even Price:
  const percentSum = 0.029 + (1 / safeRoas);
  const fixedSum = 0.30 + fulfillmentFee + appOverhead + returnCost;
  const breakEvenPrice = calculateBreakEvenPrice(landedCost, fixedSum, percentSum);

  const effectiveTakeRate = input.retailPrice > 0 ? Number(((totalFees / input.retailPrice) * 100).toFixed(1)) : 0;

  return {
    channelId: 'shopify',
    channelName: 'Shopify (D2C)',
    retailPrice: input.retailPrice,
    landedCost,
    grossRevenue: input.retailPrice,
    totalFees,
    netProfit,
    marginPercent,
    roiPercent,
    breakEvenPrice,
    breakEvenRoas,
    effectiveTakeRatePercent: effectiveTakeRate,
    fees: {
      cogs: { name: 'Landed Unit Cost (COGS)', amount: landedCost, description: 'Mfg + Inbound Freight + Packaging' },
      platformCommission: { name: 'Shopify App/Subscription Burden', amount: appOverhead, description: 'Amortized Shopify apps + plan overhead ($0.45/order)' },
      fulfillment: { name: '3PL Pick, Pack & Shipping', amount: fulfillmentFee, description: `Tiered 3PL carrier postage for ${input.weightLbs} lb` },
      marketingAds: { name: 'Meta/Google CAC (Ad Spend)', amount: adCac, description: `Target ROAS ${input.targetRoas}x (${effectiveAdRate}% of price)`, isPercentage: true, rate: effectiveAdRate },
      paymentProcessing: { name: 'Shopify Payments Gateway', amount: gatewayFee, description: '2.9% + $0.30 transaction rate', isPercentage: true, rate: 2.9 },
      storageOverhead: { name: 'Warehouse Storage', amount: 0.15, description: '3PL pallet space allocation ($0.15/unit)' },
      returnsImpact: { name: 'Customer Return Handling', amount: returnCost, description: `${input.returnRatePercent}% return reserve & processing` },
    },
    waterfallSteps: [
      { label: 'Retail Price', value: input.retailPrice, delta: input.retailPrice, type: 'positive' },
      { label: 'COGS', value: input.retailPrice - landedCost, delta: -landedCost, type: 'negative' },
      { label: 'Ad CAC (Paid)', value: input.retailPrice - landedCost - adCac, delta: -adCac, type: 'negative' },
      { label: '3PL Fulfillment', value: input.retailPrice - landedCost - adCac - fulfillmentFee, delta: -fulfillmentFee, type: 'negative' },
      { label: 'Gateway (2.9%+$0.30)', value: input.retailPrice - landedCost - adCac - fulfillmentFee - gatewayFee, delta: -gatewayFee, type: 'negative' },
      { label: 'Apps & Returns', value: netProfit, delta: -(appOverhead + 0.15 + returnCost), type: 'negative' },
      { label: 'Net Profit', value: netProfit, delta: netProfit, type: 'profit' },
    ],
  };
}

/**
 * Evaluates full financials for Etsy
 */
export function evaluateEtsy(input: ProductInput): ChannelResult {
  const landedCost = calculateLandedCost(input);

  // Listing fee: $0.20 per transaction/renewal
  const listingFee = 0.20;

  // Transaction fee: 6.5% of item price
  const transactionRate = 0.065;
  const transactionFee = Number((input.retailPrice * transactionRate).toFixed(2));

  // Payment processing: 3.0% + $0.25
  const processingFee = Number((input.retailPrice * 0.03 + 0.25).toFixed(2));

  // Offsite ads: 12% if enabled
  const offsiteAdRate = input.etsyOffsiteAds ? 0.12 : 0.0;
  const offsiteAdFee = Number((input.retailPrice * offsiteAdRate).toFixed(2));

  // Fulfillment shipping (merchant self-fulfill or 3PL)
  const shippingFee = calculate3PlShippingFee(input.weightLbs);

  // Return reserve
  const returnRate = input.returnRatePercent / 100;
  const returnCost = Number((returnRate * (shippingFee * 0.5 + 1.5)).toFixed(2));

  const totalFees = Number((listingFee + transactionFee + processingFee + offsiteAdFee + shippingFee + returnCost).toFixed(2));
  const netProfit = Number((input.retailPrice - landedCost - totalFees).toFixed(2));
  const marginPercent = input.retailPrice > 0 ? Number(((netProfit / input.retailPrice) * 100).toFixed(1)) : 0;
  const roiPercent = landedCost > 0 ? Number(((netProfit / landedCost) * 100).toFixed(1)) : 0;

  const percentSum = transactionRate + 0.03 + offsiteAdRate;
  const fixedSum = listingFee + 0.25 + shippingFee + returnCost;
  const breakEvenPrice = calculateBreakEvenPrice(landedCost, fixedSum, percentSum);

  const effectiveTakeRate = input.retailPrice > 0 ? Number(((totalFees / input.retailPrice) * 100).toFixed(1)) : 0;

  return {
    channelId: 'etsy',
    channelName: 'Etsy Marketplace',
    retailPrice: input.retailPrice,
    landedCost,
    grossRevenue: input.retailPrice,
    totalFees,
    netProfit,
    marginPercent,
    roiPercent,
    breakEvenPrice,
    effectiveTakeRatePercent: effectiveTakeRate,
    fees: {
      cogs: { name: 'Landed Unit Cost (COGS)', amount: landedCost, description: 'Mfg + Inbound Freight + Packaging' },
      platformCommission: { name: 'Etsy Transaction Fee', amount: transactionFee, description: '6.5% of order value', isPercentage: true, rate: 6.5 },
      fulfillment: { name: 'Merchant Parcel Shipping', amount: shippingFee, description: `Postage rate for ${input.weightLbs} lb` },
      marketingAds: { name: 'Etsy Offsite Ads', amount: offsiteAdFee, description: input.etsyOffsiteAds ? '12.0% Offsite Ads enabled' : 'Disabled (0%)', isPercentage: true, rate: input.etsyOffsiteAds ? 12.0 : 0 },
      paymentProcessing: { name: 'Etsy Payments Processing', amount: processingFee, description: '3.0% + $0.25 payment fee', isPercentage: true, rate: 3.0 },
      storageOverhead: { name: 'Etsy Listing Renewal', amount: listingFee, description: '$0.20 per item listing/renewal' },
      returnsImpact: { name: 'Return & Exchange Reserve', amount: returnCost, description: `${input.returnRatePercent}% return reserve` },
    },
    waterfallSteps: [
      { label: 'Retail Price', value: input.retailPrice, delta: input.retailPrice, type: 'positive' },
      { label: 'COGS', value: input.retailPrice - landedCost, delta: -landedCost, type: 'negative' },
      { label: 'Transaction (6.5%)', value: input.retailPrice - landedCost - transactionFee, delta: -transactionFee, type: 'negative' },
      { label: 'Shipping & Pack', value: input.retailPrice - landedCost - transactionFee - shippingFee, delta: -shippingFee, type: 'negative' },
      { label: 'Processing & Listing', value: input.retailPrice - landedCost - transactionFee - shippingFee - processingFee - listingFee, delta: -(processingFee + listingFee), type: 'negative' },
      { label: 'Ads & Returns', value: netProfit, delta: -(offsiteAdFee + returnCost), type: 'negative' },
      { label: 'Net Profit', value: netProfit, delta: netProfit, type: 'profit' },
    ],
  };
}

/**
 * Evaluates full financials for Walmart Marketplace (WFS)
 */
export function evaluateWalmart(input: ProductInput): ChannelResult {
  const landedCost = calculateLandedCost(input);
  const cubicFeet = calculateCubicFeet(input.lengthIn, input.widthIn, input.heightIn);
  const referral = calculateWalmartReferralFee(input.retailPrice, input.category);
  const wfs = calculateWalmartWfsFee(input.weightLbs, cubicFeet, input.isPeakSeason);

  // Walmart Sponsored Products PPC
  const adRate = input.walmartAcosPercent / 100;
  const adCost = Number((input.retailPrice * adRate).toFixed(2));

  // Return reserve
  const returnRate = input.returnRatePercent / 100;
  const returnCost = Number((returnRate * (wfs.fulfillment * 0.5 + 1.5)).toFixed(2));

  const totalFees = Number((referral.fee + wfs.fulfillment + wfs.storage + adCost + returnCost).toFixed(2));
  const netProfit = Number((input.retailPrice - landedCost - totalFees).toFixed(2));
  const marginPercent = input.retailPrice > 0 ? Number(((netProfit / input.retailPrice) * 100).toFixed(1)) : 0;
  const roiPercent = landedCost > 0 ? Number(((netProfit / landedCost) * 100).toFixed(1)) : 0;

  const percentSum = (referral.rate / 100) + adRate;
  const fixedSum = wfs.fulfillment + wfs.storage + returnCost;
  const breakEvenPrice = calculateBreakEvenPrice(landedCost, fixedSum, percentSum);

  const effectiveTakeRate = input.retailPrice > 0 ? Number(((totalFees / input.retailPrice) * 100).toFixed(1)) : 0;

  return {
    channelId: 'walmart',
    channelName: 'Walmart Marketplace (WFS)',
    retailPrice: input.retailPrice,
    landedCost,
    grossRevenue: input.retailPrice,
    totalFees,
    netProfit,
    marginPercent,
    roiPercent,
    breakEvenPrice,
    effectiveTakeRatePercent: effectiveTakeRate,
    fees: {
      cogs: { name: 'Landed Unit Cost (COGS)', amount: landedCost, description: 'Mfg + Inbound Freight + Packaging' },
      platformCommission: { name: 'Walmart Referral Fee', amount: referral.fee, description: `${referral.rate}% category schedule`, isPercentage: true, rate: referral.rate },
      fulfillment: { name: 'Walmart WFS Fulfillment', amount: wfs.fulfillment, description: `WFS pick/pack/ship for ${input.weightLbs} lb` },
      marketingAds: { name: 'Walmart Sponsored Ads (PPC)', amount: adCost, description: `${input.walmartAcosPercent}% Target ACoS allocation`, isPercentage: true, rate: input.walmartAcosPercent },
      paymentProcessing: { name: 'Payment Processing', amount: 0, description: 'Zero payment gateway surcharge on Walmart' },
      storageOverhead: { name: 'Monthly WFS Storage', amount: wfs.storage, description: `${cubicFeet.toFixed(3)} cu ft @ $${input.isPeakSeason ? '2.25' : '0.75'}/cu ft` },
      returnsImpact: { name: 'Return & Inspection Reserve', amount: returnCost, description: `${input.returnRatePercent}% projected return rate impact` },
    },
    waterfallSteps: [
      { label: 'Retail Price', value: input.retailPrice, delta: input.retailPrice, type: 'positive' },
      { label: 'COGS', value: input.retailPrice - landedCost, delta: -landedCost, type: 'negative' },
      { label: 'Referral Fee', value: input.retailPrice - landedCost - referral.fee, delta: -referral.fee, type: 'negative' },
      { label: 'WFS Fulfillment', value: input.retailPrice - landedCost - referral.fee - wfs.fulfillment, delta: -wfs.fulfillment, type: 'negative' },
      { label: 'PPC Ad Spend', value: input.retailPrice - landedCost - referral.fee - wfs.fulfillment - adCost, delta: -adCost, type: 'negative' },
      { label: 'Storage & Returns', value: netProfit, delta: -(wfs.storage + returnCost), type: 'negative' },
      { label: 'Net Profit', value: netProfit, delta: netProfit, type: 'profit' },
    ],
  };
}

/**
 * Master calculation runner: evaluates all 5 channels simultaneously in <5ms
 */
export function calculateOmnichannel(input: ProductInput): OmnichannelComparison {
  const landedCost = calculateLandedCost(input);
  const cubicFeet = calculateCubicFeet(input.lengthIn, input.widthIn, input.heightIn);
  const dimWeight = calculateAmazonDimWeight(input.lengthIn, input.widthIn, input.heightIn);
  const effectiveBillingWeight = Math.max(input.weightLbs, dimWeight);

  const amazon = evaluateAmazonFba(input);
  const tiktok = evaluateTikTokShop(input);
  const shopify = evaluateShopifyD2c(input);
  const etsy = evaluateEtsy(input);
  const walmart = evaluateWalmart(input);

  const results = { amazon, tiktok, shopify, etsy, walmart };

  // Identify highest net profit channel
  let winningChannel: 'amazon' | 'tiktok' | 'shopify' | 'etsy' | 'walmart' = 'amazon';
  let maxProfit = -Infinity;
  let maxMargin = -Infinity;

  (Object.keys(results) as (keyof typeof results)[]).forEach((channel) => {
    if (results[channel].netProfit > maxProfit) {
      maxProfit = results[channel].netProfit;
      maxMargin = results[channel].marginPercent;
      winningChannel = channel;
    }
  });

  // Tag winner flag
  results[winningChannel].isWinner = true;

  return {
    input,
    landedCost,
    cubicFeet,
    dimensionalWeightLbs: dimWeight,
    effectiveBillingWeightLbs: effectiveBillingWeight,
    results,
    winningChannel,
    maxProfit,
    maxMargin,
  };
}

/**
 * Reverse Target Price Solver
 * 
 * Given desired target dollar profit (e.g. $12.00) or target margin percentage (e.g. 35%),
 * calculates the required listing price across each of the 5 channels.
 */
export interface ReverseSolverTarget {
  mode: 'profit' | 'margin';
  targetValue: number; // e.g. $15.00 net profit, or 30.0 for 30% margin
}

export interface ReverseChannelOutput {
  channelId: 'amazon' | 'tiktok' | 'shopify' | 'etsy' | 'walmart';
  channelName: string;
  requiredPrice: number;
  resultingProfit: number;
  resultingMargin: number;
  totalFeesAtPrice: number;
}

export function solveRequiredPrice(
  input: ProductInput,
  target: ReverseSolverTarget
): Record<'amazon' | 'tiktok' | 'shopify' | 'etsy' | 'walmart', ReverseChannelOutput> {
  const channels: ('amazon' | 'tiktok' | 'shopify' | 'etsy' | 'walmart')[] = [
    'amazon',
    'tiktok',
    'shopify',
    'etsy',
    'walmart',
  ];

  const evaluators = {
    amazon: evaluateAmazonFba,
    tiktok: evaluateTikTokShop,
    shopify: evaluateShopifyD2c,
    etsy: evaluateEtsy,
    walmart: evaluateWalmart,
  };

  const output: Partial<Record<'amazon' | 'tiktok' | 'shopify' | 'etsy' | 'walmart', ReverseChannelOutput>> = {};

  channels.forEach((channel) => {
    const evaluator = evaluators[channel];

    // Iterative binary search / Newton refinement for sub-cent accuracy
    let low = 1.0;
    let high = 5000.0;
    let bestPrice = input.retailPrice;

    for (let i = 0; i < 40; i++) {
      const mid = (low + high) / 2;
      const testInput = { ...input, retailPrice: mid };
      const res = evaluator(testInput);

      const metric = target.mode === 'profit' ? res.netProfit : res.marginPercent;

      if (metric < target.targetValue) {
        low = mid;
      } else {
        high = mid;
        bestPrice = mid;
      }
    }

    const finalPrice = Number(bestPrice.toFixed(2));
    const finalRes = evaluator({ ...input, retailPrice: finalPrice });

    output[channel] = {
      channelId: channel,
      channelName: finalRes.channelName,
      requiredPrice: finalPrice,
      resultingProfit: finalRes.netProfit,
      resultingMargin: finalRes.marginPercent,
      totalFeesAtPrice: finalRes.totalFees,
    };
  });

  return output as Record<'amazon' | 'tiktok' | 'shopify' | 'etsy' | 'walmart', ReverseChannelOutput>;
}
