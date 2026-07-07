/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  SimulationInput, 
  CalculationResult, 
  LeasingParameter, 
  SimulationHistory, 
  UserRole 
} from '../types';
import { 
  DEFAULT_VEHICLE_MODELS, 
  DEFAULT_LEASING_PARAMETERS, 
  GLOBAL_FINANCIAL_RULES,
  VehicleModel
} from '../config';
import { LeasingParameter as LeasingParamType } from '../types';
import { calculateSimulation, getDPRecommendation } from '../engine';
import { 
  HelpCircle, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  Save, 
  Printer, 
  Share2, 
  RefreshCw,
  Calculator,
  ChevronDown,
  Info,
  Calendar
} from 'lucide-react';

interface SimulatorViewProps {
  currentBranchId: string;
  onSaveDraft: (sim: Partial<SimulationHistory>) => void;
  initialInput?: SimulationInput;
  onNavigateToAppointment?: (simData: any) => void;
  vehicleModels?: VehicleModel[];
  leasingParams?: LeasingParamType[];
}

export default function SimulatorView({
  currentBranchId,
  onSaveDraft,
  initialInput,
  onNavigateToAppointment,
  vehicleModels: vehicleModelsProp,
  leasingParams: leasingParamsProp,
}: SimulatorViewProps) {

  // Use props if available, fallback to defaults
  const availableVehicles = (vehicleModelsProp && vehicleModelsProp.length > 0) ? vehicleModelsProp : DEFAULT_VEHICLE_MODELS;
  const availableLeasings = (leasingParamsProp && leasingParamsProp.length > 0) ? leasingParamsProp : DEFAULT_LEASING_PARAMETERS;

  // 1. Core Input States
  const [customerName, setCustomerName] = useState(initialInput?.customerName || '');
  const [selectedModelId, setSelectedModelId] = useState(initialInput?.vehicleModel
    ? (availableVehicles.find(v => v.name === initialInput.vehicleModel)?.id || availableVehicles[0]?.id || DEFAULT_VEHICLE_MODELS[0].id)
    : (availableVehicles[0]?.id || DEFAULT_VEHICLE_MODELS[0].id));
  const [customOtr, setCustomOtr] = useState<number | null>(null);
  const [discount, setDiscount] = useState(initialInput?.discount > 55000000 ? 55000000 : (initialInput?.discount || 0));
  const [dpPercentage, setDpPercentage] = useState(initialInput?.dpPercentage || 20);
  const [tenor, setTenor] = useState(initialInput?.tenor || 36);
  const [selectedLeasingId, setSelectedLeasingId] = useState(initialInput?.leasingId || availableLeasings[0]?.id || DEFAULT_LEASING_PARAMETERS[0].id);
  const [insuranceType, setInsuranceType] = useState<'AllRisk' | 'TLO' | 'Kombinasi'>(initialInput?.insuranceType || 'AllRisk');
  const additionalAdmin = 0;

  // States for Modals / Outputs
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [alertMessage, setAlertMessage] = useState<{ type: 'success' | 'info'; text: string } | null>(null);

  // Find active vehicle & leasing parameter
  const activeVehicle = useMemo(() => {
    return availableVehicles.find((v) => v.id === selectedModelId) || availableVehicles[0] || DEFAULT_VEHICLE_MODELS[0];
  }, [selectedModelId, availableVehicles]);

  const activeLeasing = useMemo(() => {
    return availableLeasings.find((l) => l.id === selectedLeasingId) || availableLeasings[0] || DEFAULT_LEASING_PARAMETERS[0];
  }, [selectedLeasingId, availableLeasings]);

  // Set OTR when model changes
  const currentOtr = useMemo(() => {
    return customOtr !== null ? customOtr : activeVehicle.otrPrice;
  }, [customOtr, activeVehicle]);

  // Reset custom OTR when vehicle changes
  useEffect(() => {
    setCustomOtr(null);
  }, [selectedModelId]);

  // Load preset inputs if editing from history
  useEffect(() => {
    if (initialInput) {
      setCustomerName(initialInput.customerName);
      setDiscount(initialInput.discount > 55000000 ? 55000000 : initialInput.discount);
      setDpPercentage(initialInput.dpPercentage);
      setTenor(initialInput.tenor);
      setSelectedLeasingId(initialInput.leasingId);
      setInsuranceType(initialInput.insuranceType);
    }
  }, [initialInput]);

  // Run calculation engine
  const calculation: CalculationResult = useMemo(() => {
    const simulationInput: SimulationInput = {
      otr: currentOtr,
      discount,
      dpPercentage,
      tenor,
      leasingId: selectedLeasingId,
      branchId: currentBranchId,
      insuranceType,
      additionalAdmin,
      vehicleModel: activeVehicle.name,
      customerName: customerName || 'Calon Konsumen'
    };
    return calculateSimulation(simulationInput, activeLeasing, activeVehicle);
  }, [currentOtr, discount, dpPercentage, tenor, selectedLeasingId, currentBranchId, insuranceType, additionalAdmin, activeLeasing, activeVehicle, customerName]);

  // DP Recommendation text
  const dpRecommendation = useMemo(() => {
    return getDPRecommendation(currentOtr, dpPercentage);
  }, [currentOtr, dpPercentage]);

  // Side-by-Side Leasing Comparison data
  const leasingComparison = useMemo(() => {
    return availableLeasings.map((l) => {
      const simInput: SimulationInput = {
        otr: currentOtr,
        discount,
        dpPercentage,
        tenor,
        leasingId: l.id,
        branchId: currentBranchId,
        insuranceType,
        additionalAdmin,
        vehicleModel: activeVehicle.name,
        customerName: customerName || 'Konsumen'
      };
      const result = calculateSimulation(simInput, l, activeVehicle);
      return {
        leasingName: l.name,
        rateFlat: result.rateFlat,
        cicilanBulanan: result.cicilanBulanan,
        netDealerProfit: result.netDealerProfit,
        totalFees: result.totalBiayaLeasing
      };
    });
  }, [currentOtr, discount, dpPercentage, tenor, currentBranchId, insuranceType, additionalAdmin, activeVehicle, customerName]);

  // Alternative Tenor rates
  const tenorOptions = [12, 24, 36, 48, 60];
  const tenorComparison = useMemo(() => {
    return tenorOptions.map((t) => {
      const simInput: SimulationInput = {
        otr: currentOtr,
        discount,
        dpPercentage,
        tenor: t,
        leasingId: selectedLeasingId,
        branchId: currentBranchId,
        insuranceType,
        additionalAdmin,
        vehicleModel: activeVehicle.name,
        customerName: customerName || 'Konsumen'
      };
      const result = calculateSimulation(simInput, activeLeasing, activeVehicle);
      return {
        tenor: t,
        rateFlat: result.rateFlat,
        cicilanBulanan: result.cicilanBulanan,
        netDealerProfit: result.netDealerProfit
      };
    });
  }, [currentOtr, discount, dpPercentage, selectedLeasingId, currentBranchId, insuranceType, additionalAdmin, activeLeasing, activeVehicle, customerName]);

  // Format Helper
  const formatIDR = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(val);
  };

  const handleActionSaveDraft = () => {
    onSaveDraft({
      customerName: customerName || 'Calon Konsumen',
      vehicleModel: activeVehicle.name,
      branchId: currentBranchId,
      leasingId: selectedLeasingId,
      salesName: GLOBAL_FINANCIAL_RULES.defaultSalesName,
      input: {
        otr: currentOtr,
        discount,
        dpPercentage,
        tenor,
        leasingId: selectedLeasingId,
        branchId: currentBranchId,
        insuranceType,
        additionalAdmin,
        vehicleModel: activeVehicle.name,
        customerName: customerName || 'Calon Konsumen'
      },
      result: calculation,
      status: 'Draft'
    });

    setAlertMessage({
      type: 'success',
      text: `Draft simulasi untuk ${customerName || 'Calon Konsumen'} berhasil disimpan ke dalam riwayat lokal!`
    });
    setTimeout(() => setAlertMessage(null), 4000);
  };

  const whatsAppTemplateText = useMemo(() => {
    return `*HALO, ${customerName.toUpperCase() || 'BAPAK/IBU'}*\n` +
           `Berikut kami kirimkan rincian kalkulasi kredit resmi untuk rencana pembelian kendaraan Anda:\n\n` +
           `🚗 *Unit:* ${activeVehicle.name}\n` +
           `💰 *Harga OTR:* ${formatIDR(currentOtr)}\n` +
           `🎁 *Discount Spesial:* ${formatIDR(discount)}\n` +
           `💵 *DP Nominal (${dpPercentage}%):* ${formatIDR(calculation.dpNominal)}\n` +
           `🤝 *Pokok Hutang:* ${formatIDR(calculation.pokokHutang)}\n` +
           `🏦 *Mitra Pembiayaan:* ${activeLeasing.name}\n` +
           `🛡️ *Perlindungan Asuransi:* ${insuranceType} (${tenor/12} Tahun)\n\n` +
           `*SKEMA CICILAN ANGSURAN*\n` +
           `⏱️ *Tenor:* ${tenor} Bulan\n` +
           `📈 *Suku Bunga Flat:* ${(calculation.rateFlat * 100).toFixed(2)}% p.a.\n` +
           `💵 *Angsuran Bulanan:* *${formatIDR(calculation.cicilanBulanan)}* per bulan\n\n` +
           `*Simulasi ini bersifat penawaran resmi dari ${GLOBAL_FINANCIAL_RULES.defaultSalesName} (Senior Sales Advisor)*. Apakah ada pertanyaan lebih lanjut?`;
  }, [customerName, activeVehicle, currentOtr, discount, dpPercentage, calculation, activeLeasing, insuranceType, tenor]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      
      {/* LEFT COLUMN & MIDDLE COLUMN: Control Cockpit Inputs and Calculation Outputs */}
      <div className="xl:col-span-2 space-y-6">

        {/* Alert Container */}
        {alertMessage && (
          <div className={`p-4 rounded-xl flex items-center gap-3 text-xs font-bold border ${
            alertMessage.type === 'success' 
              ? 'bg-green-50 border-green-200 text-green-700' 
              : 'bg-indigo-50 border-indigo-200 text-indigo-700'
          } animate-fade-in`}>
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>{alertMessage.text}</span>
          </div>
        )}

        {/* 1. INPUT PANELS */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden text-[#1e293b]">
          <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Calculator className="h-4 w-4 text-indigo-600" />
              Kalkulator & Simulator Kredit Otomotif
            </h2>
            <span className="text-[9px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded font-bold">
              Configurable Engine
            </span>
          </div>

          <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            
            {/* Customer Details */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Nama Customer</label>
              <input
                type="text"
                placeholder="Masukkan nama calon pembeli..."
                className="w-full px-3 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium text-slate-800 text-xs"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>

            {/* Model Kendaraan */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Model Kendaraan (Parameter Dealer)</label>
              <div className="relative">
                <select
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium text-slate-800 text-xs appearance-none cursor-pointer"
                  value={selectedModelId}
                  onChange={(e) => setSelectedModelId(e.target.value)}
                >
                  {availableVehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.category}) - {formatIDR(v.otrPrice)}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-2.5 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
              </div>
            </div>

            {/* Custom OTR Override */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                OTR Price Override (IDR)
                <Info className="h-3 w-3 text-slate-400 cursor-help" title="Overwrite OTR standard jika terdapat penyesuaian khusus cabang" />
              </label>
              <input
                type="number"
                placeholder={formatIDR(activeVehicle.otrPrice)}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium text-slate-800 text-xs"
                value={customOtr !== null ? customOtr : ''}
                onChange={(e) => setCustomOtr(e.target.value !== '' ? Number(e.target.value) : null)}
              />
            </div>

            {/* DP Percentage Preset & Slider */}
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">DP Rencana ({dpPercentage}%)</label>
                <span className="font-mono font-bold text-slate-900">{formatIDR(calculation.dpNominal)}</span>
              </div>
              <div className="flex gap-1">
                {[15, 20, 25, 30].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setDpPercentage(p)}
                    className={`flex-1 py-1 border rounded text-[10px] font-bold cursor-pointer transition-all ${
                      dpPercentage === p 
                        ? 'bg-slate-900 border-slate-900 text-white shadow-sm' 
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {p}% {p === 15 ? '(Min)' : ''}
                  </button>
                ))}
              </div>
              <input
                type="range"
                min="15"
                max="90"
                className="w-full h-1 bg-slate-100 rounded appearance-none cursor-pointer accent-indigo-600 mt-1.5"
                value={dpPercentage}
                onChange={(e) => setDpPercentage(Number(e.target.value))}
              />
            </div>

            {/* Discount Amount Slider & Input */}
            <div className="space-y-1 md:col-span-2 bg-slate-50 p-3 rounded-lg border border-slate-200 mt-1">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-1">
                <div>
                  <label className="text-[10px] font-bold text-slate-800 uppercase tracking-wider block">Nominal Diskon (Discount)</label>
                  <span className="text-[9px] text-slate-400 font-bold block">
                    Maksimal diskon yang diizinkan sistem: <span className="text-indigo-600">{formatIDR(55000000)}</span>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    max={55000000}
                    className="px-2 py-0.5 bg-white border border-slate-200 rounded text-xs font-mono font-bold text-right text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 w-40"
                    value={discount}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setDiscount(val > 55000000 ? 55000000 : val);
                    }}
                  />
                </div>
              </div>

              <input
                type="range"
                min="0"
                max={55000000}
                step="500000"
                className="w-full h-1 bg-slate-200 rounded appearance-none cursor-pointer accent-indigo-600"
                value={discount}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setDiscount(val > 55000000 ? 55000000 : val);
                }}
              />

              <div className="flex justify-between items-center mt-1">
                <span className="text-[9px] text-slate-400 font-bold">Rp 0</span>
                <span className="text-[9px] text-indigo-600 font-bold">
                  ✓ Sesuai Kebijakan Dealer
                </span>
                <span className="text-[9px] text-slate-400 font-bold">{formatIDR(55000000)}</span>
              </div>
            </div>

            {/* Tenor & Leasing */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Tenor Kredit</label>
              <div className="grid grid-cols-5 gap-1">
                {[12, 24, 36, 48, 60].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTenor(t)}
                    className={`py-1 border rounded text-[10px] font-bold cursor-pointer transition-all ${
                      tenor === t 
                        ? 'bg-slate-900 border-slate-900 text-white shadow-sm' 
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {t} <span className="block text-[8px] font-medium text-slate-400">Bln</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Pilihan Leasing Partner */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Leasing Partner (Konfigurasi Sistem)</label>
              <div className="relative">
                <select
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium text-slate-800 text-xs appearance-none cursor-pointer"
                  value={selectedLeasingId}
                  onChange={(e) => setSelectedLeasingId(e.target.value)}
                >
                  {availableLeasings.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} ({l.code}) - Admin: {formatIDR(l.adminFeeBase)}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-2.5 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
              </div>
            </div>

            {/* Asuransi */}
            <div className="space-y-1 md:col-span-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Tipe Asuransi Kendaraan</label>
              <div className="grid grid-cols-3 gap-1">
                {['AllRisk', 'TLO', 'Kombinasi'].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setInsuranceType(type as any)}
                    className={`py-1.5 border rounded text-[10px] font-bold cursor-pointer transition-all ${
                      insuranceType === type 
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' 
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* 2. REALTIME CALCULATION BREAKDOWN PANELS */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 text-xs">
          
          {/* Panel A: Credit Math */}
          <div className="p-4 space-y-3">
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-1.5 flex items-center gap-1">
              <span className="w-1.5 h-3.5 bg-indigo-600 rounded-sm inline-block"></span>
              A. Pembiayaan Kredit
            </h3>
            
            <div className="space-y-1.5 font-medium text-slate-600">
              <div className="flex justify-between">
                <span>Harga Setelah Disc:</span>
                <span className="font-bold text-slate-800 font-mono">{formatIDR(calculation.hargaSetelahDiscount)}</span>
              </div>
              <div className="flex justify-between">
                <span>DP Nominal:</span>
                <span className="font-bold text-slate-800 font-mono">{formatIDR(calculation.dpNominal)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-1.5">
                <span className="font-bold text-slate-800">Pokok Hutang:</span>
                <span className="font-extrabold text-indigo-600 font-mono">{formatIDR(calculation.pokokHutang)}</span>
              </div>
              <div className="flex justify-between">
                <span>Bunga Flat p.a:</span>
                <span className="font-bold text-slate-800 font-mono">{(calculation.rateFlat * 100).toFixed(2)}%</span>
              </div>
              <div className="flex justify-between">
                <span>Total Bunga:</span>
                <span className="font-bold text-slate-800 font-mono">{formatIDR(calculation.bungaNominalTotal)}</span>
              </div>
              
              <div className="bg-indigo-50/60 p-2.5 rounded-lg border border-indigo-100 mt-3 space-y-1">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Cicilan Bulanan ({tenor}x)</span>
                <span className="text-lg font-mono font-black text-indigo-700 block">{formatIDR(calculation.cicilanBulanan)} <span className="text-xs text-indigo-500 font-bold">/Bln</span></span>
              </div>
            </div>
          </div>

          {/* Panel B: Fees Math */}
          <div className="p-4 space-y-3">
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-1.5 flex items-center gap-1">
              <span className="w-1.5 h-3.5 bg-amber-500 rounded-sm inline-block"></span>
              B. Rincian Biaya Leasing
            </h3>
            
            <div className="space-y-1.5 font-medium text-slate-600">
              <div className="flex justify-between">
                <span>Admin Fee Base:</span>
                <span className="font-bold text-slate-800 font-mono">{formatIDR(activeLeasing.adminFeeBase)}</span>
              </div>
              <div className="flex justify-between">
                <span>Provisi ({activeLeasing.provisionRate * 100}%):</span>
                <span className="font-bold text-slate-800 font-mono">{formatIDR(calculation.provisiNominal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Asuransi ({insuranceType}):</span>
                <span className="font-bold text-slate-800 font-mono">{formatIDR(calculation.asuransiNominal)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-1.5 font-bold text-slate-800">
                <span>Total Biaya Leasing:</span>
                <span className="font-black text-amber-600 font-mono">{formatIDR(calculation.totalBiayaLeasing)}</span>
              </div>

              {/* Formula Accordion Explainer */}
              <div className="bg-slate-50 p-2 rounded-lg border border-slate-200 mt-3 space-y-1">
                <span className="text-[8px] font-bold text-slate-500 uppercase flex items-center gap-1">
                  <Info className="h-3 w-3 shrink-0 text-slate-400" /> Formula Transparansi
                </span>
                <p className="text-[8px] text-slate-400 font-medium leading-normal">
                  Asuransi = OTR × Rate Per Tahun ({insuranceType}) × {tenor/12} Tahun tenor.
                  Provisi = Pokok Hutang × {activeLeasing.provisionRate * 100}%.
                </p>
              </div>
            </div>
          </div>

          {/* Panel C: Profit Math */}
          <div className="p-4 space-y-3">
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-1.5 flex items-center gap-1">
              <span className="w-1.5 h-3.5 bg-emerald-600 rounded-sm inline-block"></span>
              C. Profitability Cockpit
            </h3>
            
            <div className="space-y-1.5 font-medium text-slate-600">
              <div className="flex justify-between">
                <span>Margin Base ({activeVehicle.baseMarginRate * 100}%):</span>
                <span className="font-bold text-slate-800 font-mono">{formatIDR(calculation.marginDealerBase)}</span>
              </div>
              <div className="flex justify-between">
                <span>Kickback Leasing:</span>
                <span className="font-bold text-slate-800 font-mono">{formatIDR(calculation.bonusLeasing)}</span>
              </div>
              <div className="flex justify-between">
                <span>Subsidi Pabrikan:</span>
                <span className="font-bold text-slate-800 font-mono">{formatIDR(calculation.bonusDealer)}</span>
              </div>
              <div className="flex justify-between text-rose-600">
                <span>Reduksi Diskon Given:</span>
                <span className="font-bold font-mono">-{formatIDR(discount)}</span>
              </div>
              
              <div className="flex justify-between border-t border-slate-100 pt-1.5 text-slate-700">
                <span>Komisi Sales (10%):</span>
                <span className="font-bold text-slate-800 font-mono">-{formatIDR(calculation.salesCommission)}</span>
              </div>

              <div className="bg-emerald-50 p-2.5 rounded-lg border border-emerald-100 mt-3 space-y-1">
                <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-wider block">Profit Bersih Dealer</span>
                <span className="text-lg font-mono font-black text-emerald-700 block">{formatIDR(calculation.netDealerProfit)}</span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* RIGHT COLUMN: Smart Profit Engine, Recommendations, Actions */}
      <div className="space-y-4">

        {/* 1. SMART PROFIT ENGINE DASHBOARD PANEL */}
        <div className="bg-[#0f172a] text-white rounded-lg p-4 shadow-sm space-y-4 border border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-indigo-600 text-white rounded">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider">Smart Profit Engine</h3>
              <p className="text-[9px] text-slate-400 font-medium">Rekomendasi real-time berbasis parameter sistem</p>
            </div>
          </div>

          {/* Dynamic Profit Meter Gauge */}
          <div className="space-y-2 bg-slate-900/80 p-3 rounded-lg border border-slate-800">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Profit Meter</span>
              <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                calculation.isLoss 
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse' 
                  : calculation.isLowProfit 
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' 
                    : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              }`}>
                {calculation.isLoss 
                  ? 'TRANSAKSI RUGI' 
                  : calculation.isLowProfit 
                    ? 'PROFIT SANGAT KECIL' 
                    : 'PROFIT SEHAT'}
              </span>
            </div>

            {/* Custom SVG/Tailwind Progress Bar Shifting Color */}
            <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden relative mt-1">
              <div 
                style={{ width: `${Math.min(100, Math.max(5, (calculation.netDealerProfit / (calculation.marginDealerBase || 1)) * 100))}%` }}
                className={`h-full rounded-full transition-all duration-300 ${
                  calculation.isLoss 
                    ? 'bg-rose-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' 
                    : calculation.isLowProfit 
                      ? 'bg-amber-500' 
                      : 'bg-emerald-500'
                }`}
              ></div>
            </div>

            <div className="flex justify-between text-[8px] text-slate-500 font-bold pt-0.5">
              <span>Rugi (-Rp 5Jt)</span>
              <span>BEP (Rp 0)</span>
              <span>Sehat (Rp 15Jt+)</span>
            </div>
          </div>

          {/* AI recommendations */}
          <div className="space-y-2.5 text-xs">
            {/* Break Even Point analysis */}
            <div className="bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/60 flex flex-col gap-0.5">
              <span className="text-[9px] text-slate-400 font-bold uppercase">Evaluasi Break Even Point (BEP)</span>
              <p className="text-slate-200 text-[10px] leading-relaxed">
                Dealer akan mengalami kerugian jika diskon yang diberikan melebihi limit BEP sebesar <span className="text-amber-400 font-mono font-bold">{formatIDR(calculation.breakEvenPointDiscount)}</span>.
              </p>
            </div>

            {/* Max Discount recommended */}
            <div className="bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/60 flex flex-col gap-0.5">
              <span className="text-[9px] text-slate-400 font-bold uppercase">Rekomendasi Diskon Maksimal</span>
              <p className="text-slate-200 text-[10px] leading-relaxed">
                Guna mengamankan target margin bersih cabang 1.5% OTR, diskon ideal yang disarankan maksimal <span className="text-emerald-400 font-mono font-bold">{formatIDR(calculation.maxDiscountRecommended)}</span>.
              </p>
            </div>

            {/* DP Recommendation */}
            <div className="bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/60 flex flex-col gap-0.5">
              <span className="text-[9px] text-slate-400 font-bold uppercase">Anjuran DP (Rasio Emas)</span>
              <p className="text-slate-200 text-[10px] leading-relaxed">
                {dpRecommendation.reason}
              </p>
            </div>
          </div>
        </div>

        {/* 2. ACTIONS COCKPIT */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-4 space-y-3">
          <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Aksi Simulasi Penawaran</h3>
          
          <button
            onClick={handleActionSaveDraft}
            className="w-full flex items-center justify-center gap-2 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-xs transition-all cursor-pointer"
          >
            <Save className="h-4 w-4" />
            Simpan Draf Riwayat
          </button>

          {onNavigateToAppointment && (
            <button
              onClick={() => {
                onNavigateToAppointment({
                  customerName: customerName || 'Calon Konsumen',
                  vehicleModel: activeVehicle.name,
                  otr: currentOtr,
                  dpPercentage,
                  dpNominal: calculation.dpNominal
                });
              }}
              className="w-full flex items-center justify-center gap-2 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-lg text-xs transition-all cursor-pointer shadow-sm"
            >
              <Calendar className="h-4 w-4" />
              Buat Janji Temu & DP (Appointment)
            </button>
          )}

          <div className="flex gap-2">
            <button
              onClick={() => setShowPdfModal(true)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-bold rounded-lg text-xs transition-all cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              Cetak PDF
            </button>
            <button
              onClick={() => setShowShareModal(true)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold rounded-lg text-xs transition-all cursor-pointer"
            >
              <Share2 className="h-4 w-4" />
              WhatsApp Share
            </button>
          </div>
        </div>

        {/* 3. MULTI-LEASING COMPARISON */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-4 space-y-3">
          <div>
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Bandingkan Leasing (Multi-Leasing)</h3>
            <span className="text-[9px] text-slate-400 font-bold block">Komparasi suku bunga & profitabilitas untuk deals ini</span>
          </div>

          <div className="space-y-1.5 text-xs">
            {leasingComparison.map((comp, idx) => (
              <div 
                key={idx} 
                onClick={() => {
                  const matched = availableLeasings.find((l) => l.name === comp.leasingName);
                  if (matched) setSelectedLeasingId(matched.id);
                }}
                className={`p-2.5 border rounded-lg flex items-center justify-between cursor-pointer transition-all ${
                  comp.leasingName === activeLeasing.name 
                    ? 'bg-indigo-50 border-indigo-300 ring-1 ring-indigo-300' 
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div>
                  <span className="font-extrabold text-slate-800 block">{comp.leasingName}</span>
                  <span className="text-[9px] text-slate-400 font-bold">Rate: {(comp.rateFlat * 100).toFixed(2)}% p.a.</span>
                </div>
                <div className="text-right">
                  <span className="font-extrabold text-indigo-600 block">{formatIDR(comp.cicilanBulanan)} <span className="text-[9px] text-slate-400">/Bln</span></span>
                  <span className="text-[9px] text-emerald-600 font-bold">Dealer Profit: {formatIDR(comp.netDealerProfit)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. ALTERNATIVE TENORS TABLE */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-4 space-y-3">
          <div>
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Simulasi Perbandingan Tenor</h3>
            <span className="text-[9px] text-slate-400 font-bold block">Angsuran & profitabilitas per variasi jangka waktu kredit</span>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-[11px] font-bold text-slate-600">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="pb-1 text-left uppercase text-[9px] text-slate-400 tracking-wider">Tenor</th>
                  <th className="pb-1 text-left uppercase text-[9px] text-slate-400 tracking-wider">Rate</th>
                  <th className="pb-1 text-right uppercase text-[9px] text-slate-400 tracking-wider">Angsuran</th>
                  <th className="pb-1 text-right uppercase text-[9px] text-slate-400 tracking-wider">Net Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {tenorComparison.map((t) => (
                  <tr 
                    key={t.tenor} 
                    onClick={() => setTenor(t.tenor)}
                    className={`hover:bg-slate-50 transition-colors cursor-pointer ${
                      t.tenor === tenor ? 'bg-indigo-50/50 font-bold text-indigo-700' : ''
                    }`}
                  >
                    <td className="py-1.5">{t.tenor} Bln</td>
                    <td className="py-1.5">{(t.rateFlat * 100).toFixed(2)}%</td>
                    <td className="py-1.5 text-right font-mono font-bold text-slate-950">{formatIDR(t.cicilanBulanan)}</td>
                    <td className="py-1.5 text-right text-emerald-600 font-mono font-bold">{formatIDR(t.netDealerProfit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* =======================================================
          A. PDF PROPOSAL PREVIEW MODAL
          ======================================================= */}
      {showPdfModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-2xl w-full p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            
            {/* Print Header */}
            <div className="border-b border-slate-200 pb-5 flex justify-between items-start text-xs">
              <div>
                <span className="inline-block px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-extrabold text-[9px] mb-2 uppercase tracking-wide">
                  Surat Penawaran Resmi
                </span>
                <h3 className="text-base font-black text-slate-900">TUNAS JAYA TOYOTA GRUP</h3>
                <p className="text-slate-400 text-[10px] font-bold">Cabang Jakarta Barat · Telp: (021) 5678-xxxx</p>
              </div>
              <div className="text-right">
                <span className="font-extrabold text-slate-800 block">SIMULASI KREDIT</span>
                <span className="text-slate-400 block font-bold">Ref: SIM-{(Math.random()*1000).toFixed(0)}-2026</span>
                <span className="text-slate-400 block font-bold">Tanggal: {new Date().toLocaleDateString('id-ID')}</span>
              </div>
            </div>

            {/* Proposal Content */}
            <div className="space-y-4 text-xs font-medium text-slate-600">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <h4 className="font-bold text-slate-800 border-b border-slate-200 pb-1.5 mb-2 uppercase tracking-wider text-[10px]">Identitas Calon Pembeli</h4>
                <div className="grid grid-cols-2 gap-2 text-slate-600 font-semibold">
                  <div>Nama Customer: <span className="text-slate-900">{customerName || 'Calon Konsumen'}</span></div>
                  <div>Sales Advisor: <span className="text-slate-900">{GLOBAL_FINANCIAL_RULES.defaultSalesName}</span></div>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-slate-800 border-b border-slate-200 pb-1.5 uppercase tracking-wider text-[10px]">Rincian Unit & Pembiayaan Kredit</h4>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Model Kendaraan:</span>
                    <span className="font-extrabold text-slate-900">{activeVehicle.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Harga On the Road (OTR):</span>
                    <span className="font-bold text-slate-950">{formatIDR(currentOtr)}</span>
                  </div>
                  <div className="flex justify-between text-indigo-600">
                    <span>Special Discount Cash/Credit:</span>
                    <span className="font-extrabold">-{formatIDR(discount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Uang Muka Murni (DP {dpPercentage}%):</span>
                    <span className="font-bold text-slate-900">{formatIDR(calculation.dpNominal)}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-100 pt-1.5 font-bold">
                    <span>Pokok Hutang Yang Dibiayai:</span>
                    <span className="font-black text-indigo-700">{formatIDR(calculation.pokokHutang)}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-slate-800 border-b border-slate-200 pb-1.5 uppercase tracking-wider text-[10px]">Paket Angsuran & Mitra Pembiayaan</h4>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Mitra Pembiayaan (Leasing):</span>
                    <span className="font-bold text-slate-900">{activeLeasing.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tipe Proteksi Asuransi:</span>
                    <span className="font-bold text-slate-900">{insuranceType} ({tenor} Bulan)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Suku Bunga Kredit Flat:</span>
                    <span className="font-bold text-slate-900">{(calculation.rateFlat * 100).toFixed(2)}% p.a.</span>
                  </div>
                  
                  <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100 flex justify-between items-center mt-3">
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase block">Cicilan Bulanan</span>
                      <span className="text-[9px] font-medium text-slate-400 block">*Nilai ini sudah termasuk asuransi dan admin fee.</span>
                    </div>
                    <span className="text-xl font-black text-indigo-700">{formatIDR(calculation.cicilanBulanan)} <span className="text-xs font-bold text-indigo-500">/Bln</span></span>
                  </div>
                </div>
              </div>
            </div>

            {/* Print Footer / Terms */}
            <div className="border-t border-slate-100 pt-4 text-[9px] text-slate-400 leading-normal space-y-1">
              <p>* Perhitungan di atas bersifat estimasi penawaran sementara sesuai parameter dealer resmi.</p>
              <p>* Suku bunga dan rate asuransi dapat berubah sewaktu-waktu tanpa pemberitahuan tertulis sebelumnya.</p>
              <p>* Kelayakan kredit sepenuhnya merupakan wewenang absolut dari komite analis leasing partner terkait.</p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowPdfModal(false)}
                className="flex-1 py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 text-xs font-bold rounded-xl cursor-pointer"
              >
                Tutup Preview
              </button>
              <button
                onClick={() => {
                  window.print();
                }}
                className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                Cetak Cetakan Printer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================
          C. WHATSAPP SHARE TEMPLATE MODAL
          ======================================================= */}
      {showShareModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <Share2 className="h-5 w-5 text-emerald-600 animate-pulse" />
              WhatsApp Share Template
            </h3>
            <p className="text-xs text-slate-500">
              Berikut draf pesan penawaran kustom yang rapi dan siap dikirimkan kepada calon nasabah Anda:
            </p>

            <pre className="p-3 bg-slate-950 text-slate-100 rounded-lg text-[10px] font-mono overflow-x-auto whitespace-pre-wrap h-52 shadow-inner border border-slate-800">
              <code>{whatsAppTemplateText}</code>
            </pre>

            <div className="flex gap-2">
              <button
                onClick={() => setShowShareModal(false)}
                className="flex-1 py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 text-xs font-bold rounded-xl cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(whatsAppTemplateText);
                  alert('Teks penawaran berhasil disalin ke clipboard! Silakan paste di WhatsApp.');
                  setShowShareModal(false);
                }}
                className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
              >
                Copy Text Penawaran
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
