/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  SimulationHistory, 
  UserRole, 
  SimulationInput, 
  CalculationResult, 
} from './types';
import { GLOBAL_FINANCIAL_RULES } from './config';
import { calculateSimulation } from './engine';
import { useSupabase } from './hooks/useSupabase';

// Component Imports
import DashboardView from './components/DashboardView';
import SimulatorView from './components/SimulatorView';
import HistoryView from './components/HistoryView';
import ConfigView from './components/ConfigView';
import PrdViewer from './components/PrdViewer';
import AppointmentView from './components/AppointmentView';

// Icons
import { 
  LayoutDashboard, 
  Calculator, 
  History as HistoryIcon, 
  Settings, 
  BookOpen, 
  Menu, 
  X, 
  User,
  Calendar,
  Wifi,
  WifiOff,
  Loader2
} from 'lucide-react';

export default function App() {
  // 1. App State Controllers
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [currentBranchId] = useState<string>('BR-001');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const currentRole: UserRole = 'Sales';

  // Editing state to preload simulations from history
  const [activeEditingInput, setActiveEditingInput] = useState<SimulationInput | undefined>(undefined);

  // Preloaded simulation for Appointment DP
  const [activeSimForAppointment, setActiveSimForAppointment] = useState<any | undefined>(undefined);

  // ─── Supabase Hook ──────────────────────────────────────────────────────────
  const {
    branches,
    leasingParams,
    vehicleModels,
    simulations: history,
    appointments,
    isLoading,
    isConnected,
    error: dbError,
    saveSimulation,
    deleteSimulation,
    saveAppointment,
    deleteAppointment,
    updateAppointmentStatus,
    updateLeasing,
    updateVehicles,
    updateBranches,
    resetToDefault,
  } = useSupabase();

  // 3. Workflow actions
  const handleSaveDraft = async (simDraft: Partial<SimulationHistory>) => {
    const newId = simDraft.id || `SIM-2026-${(Math.random() * 9000 + 1000).toFixed(0)}`;
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    
    const finalizedSim: SimulationHistory = {
      id: newId,
      date: timestamp,
      customerName: simDraft.customerName || 'Calon Konsumen',
      vehicleModel: simDraft.vehicleModel || 'Model Mobil',
      branchId: simDraft.branchId || currentBranchId,
      leasingId: simDraft.leasingId || 'L-001',
      salesName: simDraft.salesName || GLOBAL_FINANCIAL_RULES.defaultSalesName,
      input: simDraft.input as SimulationInput,
      result: simDraft.result as CalculationResult,
      status: simDraft.status || 'Draft'
    };

    await saveSimulation(finalizedSim);
    setActiveEditingInput(undefined);
  };

  const handleLoadSimulationIntoSimulator = (sim: SimulationHistory) => {
    setActiveEditingInput(sim.input);
    setActiveTab('simulator');
  };

  const handleCloneSimulation = async (sim: SimulationHistory) => {
    const newId = `SIM-2026-${(Math.random() * 9000 + 1000).toFixed(0)}`;
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    
    const cloned: SimulationHistory = {
      ...sim,
      id: newId,
      date: timestamp,
      customerName: `${sim.customerName} (Copy)`,
      status: 'Draft',
      approvalRequestId: undefined
    };

    await saveSimulation(cloned);
  };

  const handleDeleteSimulation = async (id: string) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus data simulasi ini secara permanen?')) {
      await deleteSimulation(id);
    }
  };

  const handleResetToDefault = async () => {
    if (window.confirm('Kembalikan seluruh rate card dan katalog ke konfigurasi standar pabrikan?')) {
      await resetToDefault();
    }
  };

  // Loading Screen
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen w-screen bg-[#0f172a] text-white">
        <div className="bg-indigo-600 p-3 rounded-lg mb-4">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <Loader2 className="w-6 h-6 text-indigo-400 animate-spin mb-3" />
        <p className="text-sm font-bold text-slate-300">Menghubungkan ke database...</p>
        <p className="text-[10px] text-slate-500 mt-1">Smart Sales Profit Simulator v1.2</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen w-screen bg-[#f1f5f9] font-sans overflow-hidden text-[#1e293b]">
      
      {/* HEADER SECTION */}
      <header className="h-14 bg-[#0f172a] text-white flex items-center justify-between px-6 border-b border-slate-700 shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-1.5 rounded">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h1 className="text-sm lg:text-base font-black tracking-tight uppercase flex items-center gap-2">
            Smart Sales Profit Simulator
            <span className="text-slate-400 font-normal text-[10px] lg:text-xs">v1.2 Enterprise</span>
          </h1>
        </div>

        <div className="flex items-center gap-3 lg:gap-6">
          <div className="hidden md:block text-right">
            <div className="text-[10px] text-slate-400 uppercase tracking-widest leading-none">Active Role</div>
            <div className="text-xs font-semibold text-slate-200">{currentRole}</div>
          </div>
          <div className="hidden md:block h-8 w-[1px] bg-slate-700"></div>

          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 bg-slate-800 border border-slate-700 rounded text-[10px] font-bold text-slate-300">
              Branch: <span className="text-indigo-400">{currentBranchId}</span>
            </span>
            <button
              onClick={() => {
                setActiveTab('simulator');
                setActiveEditingInput(undefined);
              }}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-550 rounded text-[11px] font-bold transition-colors cursor-pointer text-white"
            >
              SIMULASI BARU
            </button>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-1.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 rounded text-white cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* LOWER AREA: SIDEBAR + WORKSPACE */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* 1. SIDEBAR NAVIGATION - DESKTOP */}
        <aside className="hidden lg:flex flex-col w-56 bg-slate-900 text-white p-4 border-r border-slate-800 justify-between shrink-0">
          <div className="space-y-4">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block px-2">Navigation Menu</span>
            <nav className="space-y-1">
              {[
                { id: 'dashboard', label: 'Dashboard Cockpit', icon: LayoutDashboard },
                { id: 'simulator', label: 'Profit Simulator', icon: Calculator },
                { id: 'appointment', label: 'Appointment DP', icon: Calendar },
                { id: 'history', label: 'Riwayat & Drafts', icon: HistoryIcon },
                { id: 'config', label: 'System Parameters', icon: Settings },
                { id: 'prd', label: 'Interactive PRD', icon: BookOpen },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      if (tab.id !== 'simulator') setActiveEditingInput(undefined);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/10'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* User profile section */}
          <div className="border-t border-slate-800 pt-3">
            <div className="bg-slate-800/60 border border-slate-800 rounded-lg p-2.5 flex items-center gap-2">
              <User className="h-4.5 w-4.5 text-indigo-400 shrink-0" />
              <div className="text-[10px] font-bold leading-none min-w-0">
                <span className="text-indigo-300 block mb-1 truncate">{GLOBAL_FINANCIAL_RULES.defaultSalesName}</span>
                <span className="text-slate-400 font-medium block">Role: {currentRole}</span>
              </div>
            </div>
          </div>
        </aside>

        {/* 2. MOBILE DRAWER OVERLAY */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40" onClick={() => setMobileMenuOpen(false)}>
            <div className="absolute right-0 top-0 bottom-0 w-64 bg-slate-900 text-white p-5 flex flex-col justify-between" onClick={(e) => e.stopPropagation()}>
              <div className="space-y-6">
                <span className="text-xs font-black text-slate-400 uppercase tracking-wider block border-b border-slate-800 pb-2">Menu Navigasi</span>
                <nav className="space-y-1">
                  {[
                    { id: 'dashboard', label: 'Dashboard Cockpit', icon: LayoutDashboard },
                    { id: 'simulator', label: 'Profit Simulator', icon: Calculator },
                    { id: 'appointment', label: 'Appointment DP', icon: Calendar },
                    { id: 'history', label: 'Riwayat & Drafts', icon: HistoryIcon },
                    { id: 'config', label: 'System Parameters', icon: Settings },
                    { id: 'prd', label: 'Interactive PRD', icon: BookOpen },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => {
                          setActiveTab(tab.id);
                          setMobileMenuOpen(false);
                          if (tab.id !== 'simulator') setActiveEditingInput(undefined);
                        }}
                        className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
                          activeTab === tab.id
                            ? 'bg-indigo-600 text-white'
                            : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
                        }`}
                      >
                        <Icon className="h-4.5 w-4.5 shrink-0" />
                        {tab.label}
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="bg-slate-800/60 p-3 rounded-lg border border-slate-800 flex items-center gap-2">
                <div className="text-[10px] font-bold">
                  <span className="text-indigo-400 block uppercase mb-0.5">Role: {currentRole}</span>
                  <span className="text-slate-300 block">{GLOBAL_FINANCIAL_RULES.defaultSalesName}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. MAIN WORKSPACE CONTENT */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <main className="flex-1 overflow-y-auto bg-[#f1f5f9] p-4 lg:p-6">
            
            {/* DB Error Banner */}
            {dbError && (
              <div className="mb-4 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 flex items-center gap-3">
                <WifiOff className="h-4 w-4 text-amber-600 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-amber-800">Mode Offline — Data Lokal</p>
                  <p className="text-[10px] text-amber-600">{dbError}</p>
                </div>
              </div>
            )}

            {/* Dashboard Tab */}
            {activeTab === 'dashboard' && (
              <DashboardView
                history={history}
                currentBranchId={currentBranchId}
                onNavigateToTab={(tab) => setActiveTab(tab)}
              />
            )}

            {/* Simulator Tab */}
            {activeTab === 'simulator' && (
              <SimulatorView
                currentBranchId={currentBranchId}
                onSaveDraft={handleSaveDraft}
                initialInput={activeEditingInput}
                vehicleModels={vehicleModels}
                leasingParams={leasingParams}
                onNavigateToAppointment={(simData) => {
                  setActiveSimForAppointment(simData);
                  setActiveTab('appointment');
                }}
              />
            )}

            {/* Appointment Tab */}
            {activeTab === 'appointment' && (
              <AppointmentView
                activeSimForAppointment={activeSimForAppointment}
                onClearActiveSim={() => setActiveSimForAppointment(undefined)}
                appointments={appointments}
                vehicleModels={vehicleModels}
                onSaveAppointment={saveAppointment}
                onDeleteAppointment={deleteAppointment}
                onUpdateStatus={updateAppointmentStatus}
              />
            )}

            {/* History Tab */}
            {activeTab === 'history' && (
              <HistoryView
                history={history}
                onLoadSimulation={handleLoadSimulationIntoSimulator}
                onCloneSimulation={handleCloneSimulation}
                onDeleteSimulation={handleDeleteSimulation}
              />
            )}

            {/* Config Parameters Tab */}
            {activeTab === 'config' && (
              <ConfigView
                branches={branches}
                leasingParams={leasingParams}
                vehicleModels={vehicleModels}
                onUpdateLeasing={updateLeasing}
                onUpdateVehicles={updateVehicles}
                onUpdateBranches={updateBranches}
                onResetToDefault={handleResetToDefault}
              />
            )}

            {/* PRD Tab */}
            {activeTab === 'prd' && (
              <PrdViewer />
            )}

          </main>

          {/* Footer/Status Bar */}
          <footer className="h-8 bg-slate-200 border-t border-slate-300 flex items-center justify-between px-6 shrink-0 text-slate-500">
            <div className="flex gap-4">
              <div className="flex items-center gap-1.5">
                {isConnected ? (
                  <Wifi className="w-3 h-3 text-green-500" />
                ) : (
                  <WifiOff className="w-3 h-3 text-amber-500" />
                )}
                <div className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-green-500' : 'bg-amber-500'}`}></div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  {isConnected ? 'Supabase Connected' : 'Offline Mode'}
                </span>
              </div>
              <div className="h-4 w-[1px] bg-slate-300"></div>
              <div className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">
                {isConnected ? 'Realtime Active' : 'Data Lokal'}
              </div>
            </div>
            <div className="text-[10px] text-slate-400 font-mono tracking-tighter hidden sm:block">DEALER_ID: JKT_C_001 | SESSION_ID: 982-AX-882</div>
          </footer>
        </div>

      </div>
    </div>
  );
}
