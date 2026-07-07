/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SimulationInput, CalculationResult, LeasingParameter, UserRole } from './types';
import { VehicleModel, GLOBAL_FINANCIAL_RULES } from './config';

/**
 * Calculates all financial and profitability components of a vehicle credit transaction.
 * 
 * @param input The inputs provided by the user/sales
 * @param leasing Selected leasing criteria and rates
 * @param vehicle Selected vehicle model configuration
 * @returns Comprehensive calculation results
 */
export function calculateSimulation(
  input: SimulationInput,
  leasing: LeasingParameter,
  vehicle: VehicleModel
): CalculationResult {
  const { otr, discount, dpPercentage, tenor, insuranceType, additionalAdmin } = input;

  // 1. Harga Setelah Discount
  const hargaSetelahDiscount = Math.max(0, otr - discount);

  // 2. DP Nominal (calculated from OTR as standard)
  const dpNominal = Math.round(otr * (dpPercentage / 100));

  // 3. Pokok Hutang (Financed principal)
  // In Indonesian leasing, Pokok Hutang is the vehicle net price minus the nominal DP.
  // The customer's actual paid DP (DP Bayar) is: DP Nominal + Upfront Fees - Discount.
  const pokokHutang = Math.max(0, hargaSetelahDiscount - (dpNominal - discount));

  // 4. Rate Flat p.a. from selected tenor
  const rateFlat = leasing.rates[tenor as 12 | 24 | 36 | 48 | 60] || 0.05;

  // 5. Total Bunga (Pokok Hutang * Rate Flat * Tenor in Years)
  const tenorYears = tenor / 12;
  const bungaNominalTotal = Math.round(pokokHutang * rateFlat * tenorYears);

  // 6. Administrasi
  const adminFee = leasing.adminFeeBase + additionalAdmin;

  // 7. Provisi (Typically % of Pokok Hutang)
  const provisiNominal = Math.round(pokokHutang * leasing.provisionRate);

  // 8. Asuransi (Multi-year coverage on OTR)
  let insuranceRate = leasing.insuranceRateAllRisk;
  if (insuranceType === 'TLO') {
    insuranceRate = leasing.insuranceRateTLO;
  } else if (insuranceType === 'Kombinasi') {
    insuranceRate = leasing.insuranceRateKombinasi;
  }
  const asuransiNominal = Math.round(otr * insuranceRate * tenorYears);

  // 9. Total Fees (Leasing charges)
  const totalBiayaLeasing = adminFee + provisiNominal + asuransiNominal;

  // 10. Total Pembiayaan & Cicilan Bulanan
  // Cicilan = (Pokok Hutang + Bunga) / Tenor
  const cicilanBulanan = tenor > 0 ? Math.round((pokokHutang + bungaNominalTotal) / tenor) : 0;
  
  // Total Pembiayaan represents the entire liability (Principal + Interest + Fees)
  const totalPembiayaan = pokokHutang + bungaNominalTotal + totalBiayaLeasing;

  // ==========================================
  // PROFITABILITY CALCULATIONS
  // ==========================================

  // 11. Margin Dealer Base (from vehicle configuration)
  const marginDealerBase = Math.round(otr * vehicle.baseMarginRate);

  // 12. Bonus Leasing (Kickback/refund to dealer = % of Pokok Hutang + flat cashback)
  const bonusLeasing = Math.round(pokokHutang * leasing.bonusRateLeasing) + leasing.cashbackFlat;

  // 13. Bonus Dealer (Special manufacturer subsidy/cashback)
  const bonusDealer = vehicle.specialSubsidy;

  // 14. Total Gross Profit Dealer (Dealer margin + refund leasing + subsidy - discount)
  const totalGrossProfitDealer = marginDealerBase + bonusLeasing + bonusDealer - discount;

  // 15. Profit Sales (Sales Commission)
  // Typically 10% of Gross Dealer Profit (or Net Profit), zeroed if gross is negative.
  const salesCommissionRate = GLOBAL_FINANCIAL_RULES.salesCommissionRateOfNetProfit;
  const salesCommission = totalGrossProfitDealer > 0 
    ? Math.round(totalGrossProfitDealer * salesCommissionRate) 
    : 0;

  // 16. Profit Bersih (Net Dealer Profit)
  const netDealerProfit = totalGrossProfitDealer - salesCommission;

  // ==========================================
  // SMART PROFIT ENGINE METRICS
  // ==========================================

  // Break Even Point (BEP) Discount: The exact discount amount where Gross Profit = 0
  const breakEvenPointDiscount = marginDealerBase + bonusLeasing + bonusDealer;

  // Max Recommended Discount: The discount where Net Dealer Profit equals the low profit threshold (e.g. 1.5% of OTR)
  const lowProfitThreshold = otr * GLOBAL_FINANCIAL_RULES.warningProfitThresholdPercentOfOtr;
  const maxDiscountRecommended = Math.max(0, breakEvenPointDiscount - (lowProfitThreshold / (1 - salesCommissionRate)));

  // Warnings & Flags
  const profitMarginPercentage = otr > 0 ? (netDealerProfit / otr) : 0;
  const isLoss = netDealerProfit < 0;
  const isLowProfit = !isLoss && profitMarginPercentage < GLOBAL_FINANCIAL_RULES.warningProfitThresholdPercentOfOtr;

  return {
    otr,
    discount,
    hargaSetelahDiscount,
    dpNominal,
    pokokHutang,
    rateFlat,
    bungaNominalTotal,
    adminFee,
    provisiNominal,
    asuransiNominal,
    totalBiayaLeasing,
    totalPembiayaan,
    cicilanBulanan,
    marginDealerBase,
    bonusLeasing,
    bonusDealer,
    totalGrossProfitDealer,
    salesCommission,
    netDealerProfit,
    maxDiscountRecommended,
    isLoss,
    isLowProfit,
    profitMarginPercentage,
    breakEvenPointDiscount
  };
}

/**
 * Returns a detailed message recommending a Down Payment.
 */
export function getDPRecommendation(otr: number, selectedDpPercent: number): {
  recommendedPercent: number;
  reason: string;
  isCompliant: boolean;
} {
  const minDp = GLOBAL_FINANCIAL_RULES.minimumDownPaymentPercent;
  const isCompliant = selectedDpPercent >= minDp;
  
  if (otr > 500000000) {
    return {
      recommendedPercent: 25,
      reason: 'Untuk unit SUV Premium di atas Rp 500 Juta, DP 25% direkomendasikan guna menekan pokok hutang dan memperoleh persetujuan kredit instan (instant approval) dari komite leasing.',
      isCompliant
    };
  } else if (otr < 200000000) {
    return {
      recommendedPercent: 15,
      reason: 'Untuk segmen LCGC/Entry Level, DP minimal 15% sangat cocok untuk meningkatkan daya beli konsumen, namun pastikan skor BI Checking konsumen dalam kategori aman.',
      isCompliant
    };
  } else {
    return {
      recommendedPercent: 20,
      reason: 'DP 20% merupakan golden-ratio yang menyeimbangkan antara nilai angsuran bulanan yang ringan dan nominal uang muka yang kompetitif.',
      isCompliant
    };
  }
}
