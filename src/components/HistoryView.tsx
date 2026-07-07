/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { SimulationHistory } from '../types';
import { Search, History, Play, Copy, Trash2, Download, ExternalLink, Filter } from 'lucide-react';

interface HistoryViewProps {
  history: SimulationHistory[];
  onLoadSimulation: (sim: SimulationHistory) => void;
  onCloneSimulation: (sim: SimulationHistory) => void;
  onDeleteSimulation: (id: string) => void;
}

export default function HistoryView({
  history,
  onLoadSimulation,
  onCloneSimulation,
  onDeleteSimulation
}: HistoryViewProps) {

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  const filteredHistory = useMemo(() => {
    return history.filter((h) => {
      const matchesSearch = 
        h.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        h.vehicleModel.toLowerCase().includes(searchTerm.toLowerCase()) ||
        h.salesName.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'All' || h.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [history, searchTerm, statusFilter]);

  const formatIDR = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(val);
  };

  const handleDownloadCsv = () => {
    if (history.length === 0) return;
    
    // Create CSV header & content
    const headers = ['ID', 'Tanggal', 'Nama Customer', 'Model Mobil', 'Leasing', 'OTR', 'Discount', 'DP %', 'Tenor (Bln)', 'Cicilan', 'Net Profit Dealer', 'Status'];
    const rows = history.map((h) => [
      h.id,
      h.date,
      h.customerName,
      h.vehicleModel,
      h.leasingId === 'L-001' ? 'ACC' : h.leasingId === 'L-002' ? 'Adira' : h.leasingId === 'L-003' ? 'MUF' : 'BCA Fin',
      h.input.otr,
      h.input.discount,
      h.input.dpPercentage,
      h.input.tenor,
      h.result.cicilanBulanan,
      h.result.netDealerProfit,
      h.status
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'Simulation_Audit_Report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4 text-[#1e293b]">
      
      {/* 1. Header */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-base font-black tracking-tight uppercase text-slate-900 flex items-center gap-2">
            <History className="h-4.5 w-4.5 text-indigo-600" />
            Riwayat & Arsip Simulasi Penjualan
          </h2>
          <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">
            Daftar seluruh draf kalkulasi dan status approval yang tersimpan aman di peranti lokal Anda.
          </p>
        </div>
        <button
          onClick={handleDownloadCsv}
          disabled={history.length === 0}
          className={`flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-[10px] font-bold cursor-pointer transition-colors ${
            history.length === 0 ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          <Download className="h-3.5 w-3.5" />
          Ekspor CSV (Laporan Audit)
        </button>
      </div>

      {/* 2. Filters */}
      <div className="bg-white p-3 rounded-lg border border-slate-200 flex flex-col md:flex-row gap-3 items-center">
        
        {/* Search */}
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-3 top-2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari berdasarkan nama customer, model mobil, atau sales..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white text-slate-700"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Status Dropdown */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <select
            className="w-full md:w-40 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">Semua Status</option>
            <option value="Draft">Draft</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

      </div>

      {/* 3. History List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredHistory.length > 0 ? (
          filteredHistory.map((item) => (
            <div key={item.id} className="bg-white border border-slate-200 hover:border-indigo-400 rounded-lg p-4 shadow-sm space-y-3 transition-all flex flex-col justify-between">
              
              {/* Header block */}
              <div>
                <div className="flex justify-between items-start text-xs">
                  <div>
                    <span className="font-extrabold text-slate-800 text-sm block">{item.customerName}</span>
                    <span className="text-[10px] text-slate-400 font-bold block">{item.vehicleModel}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${
                    item.status === 'Draft' 
                      ? 'bg-slate-100 text-slate-600' 
                      : item.status === 'Pending Approval' 
                        ? 'bg-amber-50 text-amber-600 animate-pulse border border-amber-200'
                        : item.status === 'Approved' 
                          ? 'bg-emerald-50 text-emerald-600' 
                          : item.status === 'Rejected' 
                            ? 'bg-rose-50 text-rose-600' 
                            : 'bg-indigo-50 text-indigo-700'
                  }`}>
                    {item.status}
                  </span>
                </div>

                {/* Mathematical specifications summary */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-3 bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-[10px] font-bold text-slate-600">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Harga OTR:</span>
                    <span className="text-slate-800 font-mono">{formatIDR(item.input.otr)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Tenor / DP:</span>
                    <span className="text-slate-800">{item.input.tenor} Bln / {item.input.dpPercentage}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Diskon:</span>
                    <span className="text-red-500 font-mono">-{formatIDR(item.input.discount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Cicilan:</span>
                    <span className="text-indigo-600 font-mono">{formatIDR(item.result.cicilanBulanan)}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-1.5 col-span-2 font-bold text-slate-800">
                    <span>Estimasi Profit Bersih:</span>
                    <span className="text-emerald-600 font-extrabold font-mono">{formatIDR(item.result.netDealerProfit)}</span>
                  </div>
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="flex justify-between items-center border-t border-slate-100 pt-2.5 mt-1">
                <span className="text-[9px] text-slate-400 font-bold">Ref: {item.id}</span>
                <div className="flex gap-1">
                  <button
                    onClick={() => onLoadSimulation(item)}
                    title="Load back into calculator"
                    className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <Play className="h-3 w-3" />
                    Buka Kalkulator
                  </button>
                  <button
                    onClick={() => onCloneSimulation(item)}
                    title="Clone / Duplicate deal"
                    className="p-1 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded transition-all cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteSimulation(item.id)}
                    title="Delete record"
                    className="p-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded transition-all cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

            </div>
          ))
        ) : (
          <div className="bg-white rounded-lg border border-slate-200 p-8 text-center text-slate-400 md:col-span-2">
            <History className="h-10 w-10 text-slate-300 mx-auto mb-1.5 stroke-1" />
            <span className="text-xs font-bold block text-slate-700">Riwayat Bersih</span>
            <span className="text-[10px] text-slate-400 font-medium block">Belum ada simulasi yang disimpan di cabang ini.</span>
          </div>
        )}
      </div>

    </div>
  );
}
