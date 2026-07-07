/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LeasingParameter, Branch } from './types';

// ==========================================
// PARAMETER DEALER: Daftar Cabang Resmi
// ==========================================
export const DEFAULT_BRANCHES: Branch[] = [
  { id: 'BR-001', name: 'Astra Daihatsu Medan SM Raja', code: 'ADM-MED-SMR', city: 'Medan' }
];

// ==========================================
// KONFIGURASI SISTEM: Leasing & Rate Card
// ==========================================
export const DEFAULT_LEASING_PARAMETERS: LeasingParameter[] = [
  {
    id: 'L-001',
    name: 'Astra Credit Companies (ACC)',
    code: 'ACC-FIN',
    adminFeeBase: 2500000,
    provisionRate: 0.015, // 1.5%
    insuranceRateAllRisk: 0.025, // 2.5% per year
    insuranceRateTLO: 0.010, // 1.0% per year
    insuranceRateKombinasi: 0.018, // 1.8% per year
    rates: {
      12: 0.0450, // 4.50% flat p.a.
      24: 0.0499, // 4.99% flat p.a.
      36: 0.0549, // 5.49% flat p.a.
      48: 0.0599, // 5.99% flat p.a.
      60: 0.0649  // 6.49% flat p.a.
    },
    bonusRateLeasing: 0.0075, // 0.75% of Pokok Hutang refunded to dealer
    cashbackFlat: 1500000 // Cashback Rp 1,500,000 to dealer
  },
  {
    id: 'L-003',
    name: 'Mandiri Utama Finance (MUF)',
    code: 'MUF-AUTO',
    adminFeeBase: 2800000,
    provisionRate: 0.0175, // 1.75%
    insuranceRateAllRisk: 0.026,
    insuranceRateTLO: 0.011,
    insuranceRateKombinasi: 0.019,
    rates: {
      12: 0.0425, // Highly competitive 1-yr rate
      24: 0.0485,
      36: 0.0535,
      48: 0.0585,
      60: 0.0635
    },
    bonusRateLeasing: 0.0100, // 1.0% of Pokok Hutang refunded to dealer
    cashbackFlat: 1000000
  }
];

// ==========================================
// PARAMETER DEALER: Daftar Model & Varian Mobil
// ==========================================
export interface VehicleModel {
  id: string;
  name: string;
  category: string;
  otrPrice: number;
  baseMarginRate: number; // e.g. 0.08 (8% base dealer profit margin from OTR)
  maxStandardDiscountRate: number; // e.g. 0.05 (5% standard sales discount limit without BM approval)
  specialSubsidy: number; // Special manufacturer cashback/subsidy flat
}

export const DEFAULT_VEHICLE_MODELS: VehicleModel[] = [
  {
    id: 'VM-001',
    name: 'Avanza 1.5 G CVT',
    category: 'MPV',
    otrPrice: 275000000,
    baseMarginRate: 0.08, // Rp 22,000,000
    maxStandardDiscountRate: 0.05, // Max Rp 13,750,000
    specialSubsidy: 3000000
  },
  {
    id: 'VM-002',
    name: 'Veloz 1.5 Q CVT TSS',
    category: 'MPV Premium',
    otrPrice: 338000000,
    baseMarginRate: 0.085, // Rp 28,730,000
    maxStandardDiscountRate: 0.045, // Max Rp 15,210,000
    specialSubsidy: 4000000
  },
  {
    id: 'VM-003',
    name: 'Innova Zenix 2.0 G Hybrid',
    category: 'SUV Hybrid',
    otrPrice: 475000000,
    baseMarginRate: 0.090, // Rp 42,750,000
    maxStandardDiscountRate: 0.035, // Max Rp 16,625,000
    specialSubsidy: 5000000
  },
  {
    id: 'VM-004',
    name: 'Fortuner 2.8 GR Sport 4x2',
    category: 'Big SUV',
    otrPrice: 620000000,
    baseMarginRate: 0.095, // Rp 58,900,000
    maxStandardDiscountRate: 0.040, // Max Rp 24,800,000
    specialSubsidy: 8000000
  },
  {
    id: 'VM-005',
    name: 'Yaris Cross 1.5 S Hybrid',
    category: 'Compact SUV Hybrid',
    otrPrice: 445000000,
    baseMarginRate: 0.08,
    maxStandardDiscountRate: 0.040,
    specialSubsidy: 4500000
  },
  {
    id: 'VM-006',
    name: 'Agya 1.2 G CVT',
    category: 'LCGC',
    otrPrice: 191000000,
    baseMarginRate: 0.07,
    maxStandardDiscountRate: 0.030,
    specialSubsidy: 1500000
  }
];

// ==========================================
// PARAMETER DEALER: Aturan Keuangan Global
// ==========================================
export const GLOBAL_FINANCIAL_RULES = {
  salesCommissionRateOfNetProfit: 0.10, // Sales gets 10% of Net Dealer Profit
  warningProfitThresholdPercentOfOtr: 0.015, // Warn if profit margin is below 1.5% of OTR
  criticalProfitThresholdPercentOfOtr: 0.005, // Warn if profit margin is below 0.5% of OTR
  minimumDownPaymentPercent: 15, // Standard BI/OJK minimum DP 15%
  defaultSalesName: 'Ricky Nurmansyah',
};
