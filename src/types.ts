/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface LeasingParameter {
  id: string;
  name: string;
  code: string;
  adminFeeBase: number;
  provisionRate: number; // e.g. 0.015 (1.5%)
  insuranceRateAllRisk: number; // e.g. 0.025 (2.5% per year)
  insuranceRateTLO: number; // e.g. 0.01 (1.0% per year)
  insuranceRateKombinasi: number; // e.g. 0.018 (1.8% per year)
  rates: {
    12: number; // e.g. 0.05 (5% flat p.a.)
    24: number; // e.g. 0.055 (5.5% flat p.a.)
    36: number; // e.g. 0.06 (6% flat p.a.)
    48: number; // e.g. 0.065 (6.5% flat p.a.)
    60: number; // e.g. 0.07 (7% flat p.a.)
  };
  bonusRateLeasing: number; // e.g. 0.005 (0.5% of Pokok Hutang as dealer kickback)
  cashbackFlat: number; // e.g. Rp 2,000,000
}

export interface Branch {
  id: string;
  name: string;
  code: string;
  city: string;
}

export interface SimulationInput {
  otr: number;
  discount: number;
  dpPercentage: number; // e.g. 20 (20%)
  tenor: number; // 12, 24, 36, 48, 60 months
  leasingId: string;
  branchId: string;
  insuranceType: 'AllRisk' | 'TLO' | 'Kombinasi';
  additionalAdmin: number;
  vehicleModel: string;
  customerName: string;
}

export interface CalculationResult {
  otr: number;
  discount: number;
  hargaSetelahDiscount: number;
  
  // DP & Pokok Hutang
  dpNominal: number;
  pokokHutang: number;
  
  // Rate & Interest
  rateFlat: number; // annual flat rate
  bungaNominalTotal: number;
  
  // Fees
  adminFee: number;
  provisiNominal: number;
  asuransiNominal: number;
  totalBiayaLeasing: number;
  
  // Grand Total & Monthly Installment
  totalPembiayaan: number; // Pokok Hutang + Total Fees + Bunga (depending on leasing scheme)
  cicilanBulanan: number;
  
  // Profitability
  marginDealerBase: number; // Dealer base gross profit (e.g. 8% of OTR)
  bonusLeasing: number; // Refund / bonus from leasing
  bonusDealer: number; // Special manufacturer bonus/subsidy
  
  totalGrossProfitDealer: number; // Margin + Bonus Leasing + Bonus Dealer - Discount Given
  salesCommission: number; // Sales direct share (e.g. 10% of total profit, or flat parameter)
  netDealerProfit: number; // Net retained by dealer
  
  // Smart Indicators
  maxDiscountRecommended: number;
  isLoss: boolean;
  isLowProfit: boolean;
  profitMarginPercentage: number; // relative to OTR
  breakEvenPointDiscount: number; // Max discount before Net Dealer Profit = 0
}

export interface SimulationHistory {
  id: string;
  date: string;
  customerName: string;
  vehicleModel: string;
  branchId: string;
  leasingId: string;
  salesName: string;
  input: SimulationInput;
  result: CalculationResult;
  status: 'Draft' | 'Pending Approval' | 'Approved' | 'Rejected' | 'Closed';
  approvalRequestId?: string;
}

export interface ApprovalRequest {
  id: string;
  simulationId: string;
  customerName: string;
  vehicleModel: string;
  salesName: string;
  otr: number;
  discountRequested: number;
  maxStandardDiscount: number;
  excessAmount: number;
  status: 'Pending' | 'Approved' | 'Rejected';
  requestDate: string;
  actionDate?: string;
  approverName?: string;
  comments?: string;
}

export type UserRole = 'Sales';
export interface AppointmentDP {
  id: string;
  date: string;
  customerName: string; // Nama Pemesan
  stnkName: string; // Nama STNK
  address: string; // Alamat
  email: string; // Email
  phone: string; // No Telepon
  vehicleModel: string; // Model Mobil
  totalPrice: number; // Total Harga Produk Mobil
  dpAmount: number; // Nominal Downpayment
  notes?: string;
  status: 'Pending' | 'Invoice Sent' | 'Paid';
}

export interface UserSession {
  name: string;
  role: UserRole;
  branchId: string;
}
