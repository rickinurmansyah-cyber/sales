/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { LeasingParameter, Branch } from '../types';
import { VehicleModel } from '../config';
import { Settings, Plus, Save, RotateCcw, AlertCircle, Building, Car, CreditCard, Trash2, X } from 'lucide-react';

interface ConfigViewProps {
  branches: Branch[];
  leasingParams: LeasingParameter[];
  vehicleModels: VehicleModel[];
  onUpdateLeasing: (leasing: LeasingParameter[]) => void | Promise<void>;
  onUpdateVehicles: (vehicles: VehicleModel[]) => void | Promise<void>;
  onUpdateBranches: (branches: Branch[]) => void | Promise<void>;
  onResetToDefault: () => void | Promise<void>;
}

export default function ConfigView({
  branches,
  leasingParams,
  vehicleModels,
  onUpdateLeasing,
  onUpdateVehicles,
  onUpdateBranches,
  onResetToDefault
}: ConfigViewProps) {

  const [activeSubTab, setActiveSubTab] = useState<'leasing' | 'vehicles' | 'branches'>('leasing');
  const [successMsg, setSuccessMsg] = useState('');

  const formatIDR = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(val);
  };

  // 1. Handlers for Inline Modifications
  const handleLeasingChange = (id: string, field: keyof LeasingParameter, value: any) => {
    const updated = leasingParams.map((l) => {
      if (l.id === id) {
        return { ...l, [field]: value };
      }
      return l;
    });
    onUpdateLeasing(updated);
    triggerSuccess();
  };

  const handleLeasingRateChange = (id: string, tenor: 12 | 24 | 36 | 48 | 60, ratePercent: number) => {
    const updated = leasingParams.map((l) => {
      if (l.id === id) {
        return {
          ...l,
          rates: {
            ...l.rates,
            [tenor]: ratePercent / 100 // convert back to decimal
          }
        };
      }
      return l;
    });
    onUpdateLeasing(updated);
    triggerSuccess();
  };

  const handleVehicleChange = (id: string, field: keyof VehicleModel, value: any) => {
    const updated = vehicleModels.map((v) => {
      if (v.id === id) {
        return { ...v, [field]: value };
      }
      return v;
    });
    onUpdateVehicles(updated);
    triggerSuccess();
  };

  const triggerSuccess = () => {
    setSuccessMsg('Parameter diperbarui secara realtime!');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  // ==========================================
  // CRUD Local States
  // ==========================================
  const [showAddLeasingForm, setShowAddLeasingForm] = useState(false);
  const [newLeasingName, setNewLeasingName] = useState('');
  const [newLeasingCode, setNewLeasingCode] = useState('');
  const [newLeasingAdmin, setNewLeasingAdmin] = useState(2500000);
  const [newLeasingProvision, setNewLeasingProvision] = useState(1.5);
  const [newLeasingRefund, setNewLeasingRefund] = useState(1.0);
  const [newLeasingAllRisk, setNewLeasingAllRisk] = useState(2.5);
  const [newLeasingTLO, setNewLeasingTLO] = useState(1.0);
  const [newLeasingKombinasi, setNewLeasingKombinasi] = useState(1.8);
  const [newLeasingRates, setNewLeasingRates] = useState({
    12: 5.0,
    24: 5.5,
    36: 6.0,
    48: 6.5,
    60: 7.0
  });

  const [showAddVehicleForm, setShowAddVehicleForm] = useState(false);
  const [newVehicleName, setNewVehicleName] = useState('');
  const [newVehicleCategory, setNewVehicleCategory] = useState('MPV');
  const [newVehicleOtr, setNewVehicleOtr] = useState(250000000);
  const [newVehicleMargin, setNewVehicleMargin] = useState(8);
  const [newVehicleDiscount, setNewVehicleDiscount] = useState(5);
  const [newVehicleSubsidy, setNewVehicleSubsidy] = useState(2000000);

  const [showAddBranchForm, setShowAddBranchForm] = useState(false);
  const [newBranchName, setNewBranchName] = useState('');
  const [newBranchCode, setNewBranchCode] = useState('');
  const [newBranchCity, setNewBranchCity] = useState('');

  // ==========================================
  // CRUD Handlers
  // ==========================================
  const handleAddLeasing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeasingName || !newLeasingCode) {
      alert('Nama dan Kode leasing harus diisi!');
      return;
    }
    const newId = `L-${Date.now()}`;
    const newL: LeasingParameter = {
      id: newId,
      name: newLeasingName,
      code: newLeasingCode.toUpperCase(),
      adminFeeBase: newLeasingAdmin,
      provisionRate: newLeasingProvision / 100,
      insuranceRateAllRisk: newLeasingAllRisk / 100,
      insuranceRateTLO: newLeasingTLO / 100,
      insuranceRateKombinasi: newLeasingKombinasi / 100,
      rates: {
        12: newLeasingRates[12] / 100,
        24: newLeasingRates[24] / 100,
        36: newLeasingRates[36] / 100,
        48: newLeasingRates[48] / 100,
        60: newLeasingRates[60] / 100
      },
      bonusRateLeasing: newLeasingRefund / 100,
      cashbackFlat: 0
    };

    onUpdateLeasing([...leasingParams, newL]);
    setShowAddLeasingForm(false);
    // Reset form
    setNewLeasingName('');
    setNewLeasingCode('');
    setNewLeasingAdmin(2500000);
    setNewLeasingProvision(1.5);
    setNewLeasingRefund(1.0);
    setNewLeasingAllRisk(2.5);
    setNewLeasingTLO(1.0);
    setNewLeasingKombinasi(1.8);
    setNewLeasingRates({ 12: 5.0, 24: 5.5, 36: 6.0, 48: 6.5, 60: 7.0 });
    setSuccessMsg('Partner leasing berhasil ditambahkan!');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleDeleteLeasing = (id: string) => {
    if (leasingParams.length <= 1) {
      alert('Minimal harus ada 1 partner leasing di dalam sistem!');
      return;
    }
    if (window.confirm('Apakah Anda yakin ingin menghapus partner leasing ini?')) {
      const filtered = leasingParams.filter(l => l.id !== id);
      onUpdateLeasing(filtered);
      setSuccessMsg('Partner leasing berhasil dihapus!');
      setTimeout(() => setSuccessMsg(''), 3000);
    }
  };

  const handleAddVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVehicleName) {
      alert('Nama kendaraan harus diisi!');
      return;
    }
    const newId = `VM-${Date.now()}`;
    const newV: VehicleModel = {
      id: newId,
      name: newVehicleName,
      category: newVehicleCategory,
      otrPrice: newVehicleOtr,
      baseMarginRate: newVehicleMargin / 100,
      maxStandardDiscountRate: newVehicleDiscount / 100,
      specialSubsidy: newVehicleSubsidy
    };

    onUpdateVehicles([...vehicleModels, newV]);
    setShowAddVehicleForm(false);
    setNewVehicleName('');
    setNewVehicleCategory('MPV');
    setNewVehicleOtr(250000000);
    setNewVehicleMargin(8);
    setNewVehicleDiscount(5);
    setNewVehicleSubsidy(2000000);
    setSuccessMsg('Model kendaraan berhasil ditambahkan!');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleDeleteVehicle = (id: string) => {
    if (vehicleModels.length <= 1) {
      alert('Minimal harus ada 1 model kendaraan di katalog!');
      return;
    }
    if (window.confirm('Apakah Anda yakin ingin menghapus model kendaraan ini dari katalog?')) {
      const filtered = vehicleModels.filter(v => v.id !== id);
      onUpdateVehicles(filtered);
      setSuccessMsg('Model kendaraan berhasil dihapus!');
      setTimeout(() => setSuccessMsg(''), 3000);
    }
  };

  const handleAddBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBranchName || !newBranchCode || !newBranchCity) {
      alert('Semua field harus diisi!');
      return;
    }
    const newId = `BR-${Date.now()}`;
    const newB: Branch = {
      id: newId,
      name: newBranchName,
      code: newBranchCode.toUpperCase(),
      city: newBranchCity
    };

    onUpdateBranches([...branches, newB]);
    setShowAddBranchForm(false);
    setNewBranchName('');
    setNewBranchCode('');
    setNewBranchCity('');
    setSuccessMsg('Cabang baru berhasil ditambahkan!');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleDeleteBranch = (id: string) => {
    if (branches.length <= 1) {
      alert('Minimal harus ada 1 cabang resmi!');
      return;
    }
    if (window.confirm('Apakah Anda yakin ingin menghapus cabang ini?')) {
      const filtered = branches.filter(b => b.id !== id);
      onUpdateBranches(filtered);
      setSuccessMsg('Cabang berhasil dihapus!');
      setTimeout(() => setSuccessMsg(''), 3000);
    }
  };

  return (
    <div className="space-y-4 text-[#1e293b]">
      
      {/* 1. Header */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-base font-black tracking-tight uppercase text-slate-900 flex items-center gap-2">
            <Settings className="h-4.5 w-4.5 text-indigo-600" />
            Konfigurasi & Parameterisasi Sistem
          </h2>
          <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">
            Daftar parameter dealer dan rate leasing resmi. Perubahan di panel ini akan langsung memengaruhi perhitungan simulasi kredit.
          </p>
        </div>
        
        <div className="flex gap-2">
          {successMsg && (
            <span className="text-[9px] bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg border border-emerald-200 font-extrabold flex items-center gap-1 animate-bounce self-center">
              ✓ {successMsg}
            </span>
          )}
          <button
            onClick={() => {
              onResetToDefault();
              setSuccessMsg('Berhasil mengembalikan ke parameter standar pabrikan!');
              setTimeout(() => setSuccessMsg(''), 3000);
            }}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-lg text-[10px] font-bold cursor-pointer transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Default
          </button>
        </div>
      </div>

      {/* 2. Sub-tab Selection */}
      <div className="flex border-b border-slate-200 text-[10px] font-bold bg-white p-1 rounded-lg gap-1">
        <button
          onClick={() => setActiveSubTab('leasing')}
          className={`flex-1 py-1.5 rounded flex items-center justify-center gap-1 cursor-pointer transition-colors ${
            activeSubTab === 'leasing' 
              ? 'bg-indigo-50 text-indigo-700' 
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <CreditCard className="h-3.5 w-3.5" />
          Mitra Leasing Partner
        </button>
        <button
          onClick={() => setActiveSubTab('vehicles')}
          className={`flex-1 py-1.5 rounded flex items-center justify-center gap-1 cursor-pointer transition-colors ${
            activeSubTab === 'vehicles' 
              ? 'bg-indigo-50 text-indigo-700' 
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Car className="h-3.5 w-3.5" />
          Katalog Model & OTR
        </button>
        <button
          onClick={() => setActiveSubTab('branches')}
          className={`flex-1 py-1.5 rounded flex items-center justify-center gap-1 cursor-pointer transition-colors ${
            activeSubTab === 'branches' 
              ? 'bg-indigo-50 text-indigo-700' 
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building className="h-3.5 w-3.5" />
          Daftar Cabang Resmi
        </button>
      </div>

      {/* 3. Tab Contents */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm overflow-x-auto text-[11px] font-medium text-slate-600">
        
        {/* LEASING VIEW */}
        {activeSubTab === 'leasing' && (
          <div className="space-y-4">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-800 block">Informasi Suku Bunga & Biaya (Konfigurasi Sistem)</span>
                <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
                  Rate card leasing berikut dikonfigurasi p.a. flat. Biaya provisi dan pengali asuransi didasarkan pada OJK rate bandings resmi.
                </p>
              </div>
            </div>

            {/* Toggle Add Button */}
            <div className="flex justify-between items-center bg-slate-50 p-2 rounded-lg border border-slate-200">
              <span className="text-[10px] font-extrabold text-slate-700 uppercase tracking-wider">Kelola Partner Leasing</span>
              <button
                onClick={() => setShowAddLeasingForm(!showAddLeasingForm)}
                className="flex items-center gap-1 px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[10px] font-bold cursor-pointer transition-colors shadow-sm"
              >
                {showAddLeasingForm ? <X className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                {showAddLeasingForm ? 'Batal' : 'Tambah Partner Leasing'}
              </button>
            </div>

            {/* Expandable Form */}
            {showAddLeasingForm && (
              <form onSubmit={handleAddLeasing} className="p-4 bg-slate-50 rounded-lg border border-indigo-200 space-y-3 shadow-inner">
                <h4 className="font-bold text-xs text-indigo-950 border-b border-indigo-150 pb-1.5 flex items-center gap-1.5">
                  <CreditCard className="h-3.5 w-3.5 text-indigo-600" />
                  Tambah Partner Leasing Baru
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-500 text-[10px]">Nama Leasing</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Mandiri Utama Finance"
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      value={newLeasingName}
                      onChange={(e) => setNewLeasingName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-500 text-[10px]">Kode Leasing (Singkatan)</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. MUF"
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      value={newLeasingCode}
                      onChange={(e) => setNewLeasingCode(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-500 text-[10px]">Admin Fee Base (IDR)</label>
                    <input
                      type="number"
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs font-bold font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      value={newLeasingAdmin}
                      onChange={(e) => setNewLeasingAdmin(Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-500 text-[10px]">Provisi Rate (%)</label>
                    <input
                      type="number"
                      step="0.01"
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs font-bold font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      value={newLeasingProvision}
                      onChange={(e) => setNewLeasingProvision(Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-500 text-[10px]">Refund Rate / Kickback (%)</label>
                    <input
                      type="number"
                      step="0.01"
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs font-bold font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      value={newLeasingRefund}
                      onChange={(e) => setNewLeasingRefund(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="bg-white p-2.5 rounded-lg border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-500 text-[10px]">Asuransi AllRisk Rate (%)</label>
                    <input
                      type="number"
                      step="0.01"
                      className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs font-bold font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      value={newLeasingAllRisk}
                      onChange={(e) => setNewLeasingAllRisk(Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-500 text-[10px]">Asuransi TLO Rate (%)</label>
                    <input
                      type="number"
                      step="0.01"
                      className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs font-bold font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      value={newLeasingTLO}
                      onChange={(e) => setNewLeasingTLO(Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-500 text-[10px]">Asuransi Kombinasi Rate (%)</label>
                    <input
                      type="number"
                      step="0.01"
                      className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs font-bold font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      value={newLeasingKombinasi}
                      onChange={(e) => setNewLeasingKombinasi(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="bg-indigo-50/50 p-2.5 rounded-lg border border-indigo-100">
                  <label className="font-bold text-indigo-900 text-[10px] block mb-1">Suku Bunga Flat per Tenor (%)</label>
                  <div className="grid grid-cols-5 gap-2">
                    {[12, 24, 36, 48, 60].map((t) => (
                      <div key={t} className="space-y-1">
                        <span className="text-[9px] text-indigo-700 font-bold block text-center">{t} Bln</span>
                        <input
                          type="number"
                          step="0.01"
                          className="w-full px-1 py-0.5 bg-white border border-indigo-200 rounded text-center text-xs font-bold font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          value={newLeasingRates[t as 12 | 24 | 36 | 48 | 60]}
                          onChange={(e) => setNewLeasingRates({ ...newLeasingRates, [t]: Number(e.target.value) })}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-extrabold cursor-pointer transition-colors shadow-sm"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Simpan Partner Baru
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-4 divide-y divide-slate-150">
              {leasingParams.map((l, index) => (
                <div key={l.id} className={`${index > 0 ? 'pt-4' : ''} space-y-3`}>
                  <div className="flex justify-between items-center">
                    <span className="font-black text-slate-800 text-xs uppercase tracking-wider">{l.name} ({l.code})</span>
                    <div className="flex gap-2 items-center">
                      <span className="text-[8px] bg-slate-100 px-1.5 py-0.5 rounded font-bold text-slate-500">System Parameter</span>
                      <button
                        onClick={() => handleDeleteLeasing(l.id)}
                        className="text-[9px] text-rose-600 hover:text-rose-800 hover:bg-rose-50 px-2 py-0.5 rounded font-bold transition-colors cursor-pointer flex items-center gap-0.5 border border-rose-200 bg-white"
                        title="Hapus Partner"
                      >
                        <Trash2 className="h-3 w-3" />
                        Hapus
                      </button>
                    </div>
                  </div>

                  {/* Pricing Inputs */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-500 text-[10px]">Admin Fee Base (IDR)</label>
                      <input
                        type="number"
                        className="w-full px-2 py-1 border border-slate-200 rounded text-xs font-bold font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        value={l.adminFeeBase}
                        onChange={(e) => handleLeasingChange(l.id, 'adminFeeBase', Number(e.target.value))}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-500 text-[10px]">Provisi Rate (%)</label>
                      <input
                        type="number"
                        step="0.05"
                        className="w-full px-2 py-1 border border-slate-200 rounded text-xs font-bold font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        value={(l.provisionRate * 100).toFixed(2)}
                        onChange={(e) => handleLeasingChange(l.id, 'provisionRate', Number(e.target.value) / 100)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-500 text-[10px]">Refund Rate / Kickback (%)</label>
                      <input
                        type="number"
                        step="0.05"
                        className="w-full px-2 py-1 border border-slate-200 rounded text-xs font-bold font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        value={(l.bonusRateLeasing * 100).toFixed(2)}
                        onChange={(e) => handleLeasingChange(l.id, 'bonusRateLeasing', Number(e.target.value) / 100)}
                      />
                    </div>
                  </div>

                  {/* Insurance Rates Row */}
                  <div className="bg-slate-50/50 p-2.5 rounded-lg border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-500 text-[10px]">Asuransi AllRisk Rate (%)</label>
                      <input
                        type="number"
                        step="0.01"
                        className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs font-bold font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        value={(l.insuranceRateAllRisk * 100).toFixed(2)}
                        onChange={(e) => handleLeasingChange(l.id, 'insuranceRateAllRisk', Number(e.target.value) / 100)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-500 text-[10px]">Asuransi TLO Rate (%)</label>
                      <input
                        type="number"
                        step="0.01"
                        className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs font-bold font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        value={(l.insuranceRateTLO * 100).toFixed(2)}
                        onChange={(e) => handleLeasingChange(l.id, 'insuranceRateTLO', Number(e.target.value) / 100)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-500 text-[10px]">Asuransi Kombinasi Rate (%)</label>
                      <input
                        type="number"
                        step="0.01"
                        className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs font-bold font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        value={(l.insuranceRateKombinasi * 100).toFixed(2)}
                        onChange={(e) => handleLeasingChange(l.id, 'insuranceRateKombinasi', Number(e.target.value) / 100)}
                      />
                    </div>
                  </div>

                  {/* Interest Rates per Tenor */}
                  <div className="space-y-1 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <label className="font-bold text-slate-500 text-[10px] block mb-1">Rate Card Suku Bunga Flat per Tenor (%)</label>
                    <div className="grid grid-cols-5 gap-2">
                      {[12, 24, 36, 48, 60].map((t) => (
                        <div key={t} className="space-y-1">
                          <span className="text-[9px] text-slate-400 font-bold block text-center">{t} Bln</span>
                          <input
                            type="number"
                            step="0.01"
                            className="w-full px-1 py-0.5 bg-white border border-slate-200 rounded text-center text-xs font-bold font-mono text-slate-850 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            value={(l.rates[t as 12 | 24 | 36 | 48 | 60] * 100).toFixed(2)}
                            onChange={(e) => handleLeasingRateChange(l.id, t as any, Number(e.target.value))}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VEHICLES VIEW */}
        {activeSubTab === 'vehicles' && (
          <div className="space-y-4">
            {/* Header and Toggle Button */}
            <div className="flex justify-between items-center bg-slate-50 p-2 rounded-lg border border-slate-200">
              <span className="text-[10px] font-extrabold text-slate-700 uppercase tracking-wider">Katalog & Parameter Keuangan Model Mobil</span>
              <button
                onClick={() => setShowAddVehicleForm(!showAddVehicleForm)}
                className="flex items-center gap-1 px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[10px] font-bold cursor-pointer transition-colors shadow-sm"
              >
                {showAddVehicleForm ? <X className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                {showAddVehicleForm ? 'Batal' : 'Tambah Model Baru'}
              </button>
            </div>

            {/* Expandable Form */}
            {showAddVehicleForm && (
              <form onSubmit={handleAddVehicle} className="p-4 bg-slate-50 rounded-lg border border-indigo-200 space-y-3 shadow-inner">
                <h4 className="font-bold text-xs text-indigo-950 border-b border-indigo-150 pb-1.5 flex items-center gap-1.5">
                  <Car className="h-3.5 w-3.5 text-indigo-600" />
                  Tambah Model Mobil Baru
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-500 text-[10px]">Nama Model & Varian</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Terios 1.5 R CVT"
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      value={newVehicleName}
                      onChange={(e) => setNewVehicleName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-500 text-[10px]">Kategori</label>
                    <select
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      value={newVehicleCategory}
                      onChange={(e) => setNewVehicleCategory(e.target.value)}
                    >
                      <option value="MPV">MPV</option>
                      <option value="MPV Premium">MPV Premium</option>
                      <option value="SUV">SUV</option>
                      <option value="LCGC">LCGC</option>
                      <option value="Hatchback">Hatchback</option>
                      <option value="Sedan">Sedan</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-500 text-[10px]">Harga OTR Standard (IDR)</label>
                    <input
                      type="number"
                      required
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs font-bold font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      value={newVehicleOtr}
                      onChange={(e) => setNewVehicleOtr(Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-500 text-[10px]">Dealer Margin Base (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs font-bold font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      value={newVehicleMargin}
                      onChange={(e) => setNewVehicleMargin(Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-500 text-[10px]">Max Sales Discount Limit (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs font-bold font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      value={newVehicleDiscount}
                      onChange={(e) => setNewVehicleDiscount(Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-500 text-[10px]">Subsidi Pabrikan (IDR)</label>
                    <input
                      type="number"
                      required
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs font-bold font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      value={newVehicleSubsidy}
                      onChange={(e) => setNewVehicleSubsidy(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-extrabold cursor-pointer transition-colors shadow-sm"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Simpan Model Baru
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="min-w-full divide-y divide-slate-200 text-xs">
                <thead className="bg-slate-50 font-bold text-slate-400 text-[9px] uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-2 text-left">Nama Kendaraan</th>
                    <th className="px-3 py-2 text-left">Kategori</th>
                    <th className="px-3 py-2 text-right w-40">Harga OTR Standard</th>
                    <th className="px-3 py-2 text-right w-24">Dealer Margin Base</th>
                    <th className="px-3 py-2 text-right w-24">Max Sales Disc Limit</th>
                    <th className="px-3 py-2 text-right w-32">Subsidi Pabrikan</th>
                    <th className="px-3 py-2 text-center w-20">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  {vehicleModels.map((v) => (
                    <tr key={v.id} className="hover:bg-slate-50/50">
                      <td className="px-3 py-2 font-bold text-slate-800">{v.name}</td>
                      <td className="px-3 py-2 text-[10px] text-slate-400 font-bold uppercase">{v.category}</td>
                      
                      {/* OTR Input */}
                      <td className="px-3 py-2 text-right">
                        <input
                          type="number"
                          className="px-2 py-1 border border-slate-200 rounded font-bold font-mono text-right text-slate-800 w-32 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          value={v.otrPrice}
                          onChange={(e) => handleVehicleChange(v.id, 'otrPrice', Number(e.target.value))}
                        />
                      </td>

                      {/* Margin Base rate */}
                      <td className="px-3 py-2 text-right">
                        <div className="flex items-center justify-end gap-1 font-mono">
                          <input
                            type="number"
                            step="0.1"
                            className="px-2 py-1 border border-slate-200 rounded font-bold text-right text-slate-800 w-14 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            value={(v.baseMarginRate * 100).toFixed(1)}
                            onChange={(e) => handleVehicleChange(v.id, 'baseMarginRate', Number(e.target.value) / 100)}
                          />
                          <span className="text-[10px] text-slate-400">%</span>
                        </div>
                      </td>

                      {/* Max Sales Disc Rate */}
                      <td className="px-3 py-2 text-right">
                        <div className="flex items-center justify-end gap-1 font-mono">
                          <input
                            type="number"
                            step="0.1"
                            className="px-2 py-1 border border-slate-200 rounded font-bold text-right text-slate-800 w-14 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            value={(v.maxStandardDiscountRate * 100).toFixed(1)}
                            onChange={(e) => handleVehicleChange(v.id, 'maxStandardDiscountRate', Number(e.target.value) / 100)}
                          />
                          <span className="text-[10px] text-slate-400">%</span>
                        </div>
                      </td>

                      {/* Special Subsidy price */}
                      <td className="px-3 py-2 text-right">
                        <input
                          type="number"
                          className="px-2 py-1 border border-slate-200 rounded font-bold font-mono text-right text-slate-800 w-28 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          value={v.specialSubsidy}
                          onChange={(e) => handleVehicleChange(v.id, 'specialSubsidy', Number(e.target.value))}
                        />
                      </td>

                      {/* Actions Column */}
                      <td className="px-3 py-2 text-center">
                        <button
                          onClick={() => handleDeleteVehicle(v.id)}
                          className="text-rose-600 hover:text-rose-800 p-1 hover:bg-rose-50 rounded transition-colors cursor-pointer inline-flex items-center border border-slate-200 bg-white shadow-sm"
                          title="Hapus Model"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* BRANCHES VIEW */}
        {activeSubTab === 'branches' && (
          <div className="space-y-3">
            {/* Header and Toggle Button */}
            <div className="flex justify-between items-center bg-slate-50 p-2 rounded-lg border border-slate-200">
              <span className="text-[10px] font-extrabold text-slate-700 uppercase tracking-wider">Daftar Cabang Resmi Dealer</span>
              <button
                onClick={() => setShowAddBranchForm(!showAddBranchForm)}
                className="flex items-center gap-1 px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[10px] font-bold cursor-pointer transition-colors shadow-sm"
              >
                {showAddBranchForm ? <X className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                {showAddBranchForm ? 'Batal' : 'Tambah Cabang Baru'}
              </button>
            </div>

            {/* Expandable Form */}
            {showAddBranchForm && (
              <form onSubmit={handleAddBranch} className="p-4 bg-slate-50 rounded-lg border border-indigo-200 space-y-3 shadow-inner">
                <h4 className="font-bold text-xs text-indigo-950 border-b border-indigo-150 pb-1.5 flex items-center gap-1.5">
                  <Building className="h-3.5 w-3.5 text-indigo-600" />
                  Tambah Cabang Resmi Baru
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-500 text-[10px]">Nama Cabang</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Astra Toyota Bandung"
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      value={newBranchName}
                      onChange={(e) => setNewBranchName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-500 text-[10px]">Kode Cabang</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. AT-BDG"
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      value={newBranchCode}
                      onChange={(e) => setNewBranchCode(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-500 text-[10px]">Kota</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Bandung"
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      value={newBranchCity}
                      onChange={(e) => setNewBranchCity(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-extrabold cursor-pointer transition-colors shadow-sm"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Simpan Cabang Baru
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {branches.map((b) => (
                <div key={b.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-0.5 shadow-sm relative group hover:border-slate-350 transition-all">
                  <div className="flex justify-between items-start">
                    <span className="text-[8px] bg-slate-200 font-bold px-1.5 py-0.5 rounded text-slate-500 uppercase tracking-wider">{b.code}</span>
                    <button
                      onClick={() => handleDeleteBranch(b.id)}
                      className="text-rose-600 hover:text-rose-800 p-1 hover:bg-rose-50 rounded transition-colors cursor-pointer border border-transparent hover:border-rose-100 bg-white shadow-sm"
                      title="Hapus Cabang"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                  <span className="block font-bold text-slate-800 text-xs pt-1">{b.name}</span>
                  <span className="block text-slate-400 font-semibold text-[9px]">Kota: {b.city}</span>
                </div>
              ))}
              
              {/* Simulated branch add panel */}
              <div 
                className="p-3 border border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center text-slate-400 text-center hover:bg-slate-50 cursor-pointer transition-colors min-h-[90px]"
                onClick={() => setShowAddBranchForm(true)}
              >
                <Plus className="h-4.5 w-4.5 mb-1 text-slate-500" />
                <span className="font-bold text-[10px] text-slate-600">Tambah Cabang Kustom</span>
                <span className="text-[8px] text-slate-400">Klik untuk membuka formulir</span>
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
