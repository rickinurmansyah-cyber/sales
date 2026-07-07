import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../supabase';
import { Branch, LeasingParameter, SimulationHistory, AppointmentDP } from '../types';
import { VehicleModel, DEFAULT_BRANCHES, DEFAULT_LEASING_PARAMETERS, DEFAULT_VEHICLE_MODELS } from '../config';

// ===================================================
// Types for DB rows (snake_case from Supabase)
// ===================================================
interface DbLeasing {
  id: string;
  name: string;
  code: string;
  admin_fee_base: number;
  provision_rate: number;
  insurance_rate_all_risk: number;
  insurance_rate_tlo: number;
  insurance_rate_kombinasi: number;
  rates: Record<string, number>;
  bonus_rate_leasing: number;
  cashback_flat: number;
}

interface DbVehicle {
  id: string;
  name: string;
  category: string;
  otr_price: number;
  base_margin_rate: number;
  max_standard_discount_rate: number;
  special_subsidy: number;
}

interface DbBranch {
  id: string;
  name: string;
  code: string;
  city: string;
}

interface DbSimulation {
  id: string;
  date: string;
  customer_name: string;
  vehicle_model: string;
  branch_id: string;
  leasing_id: string;
  sales_name: string;
  input: any;
  result: any;
  status: string;
  approval_request_id?: string;
}

interface DbAppointment {
  id: string;
  date: string;
  customer_name: string;
  stnk_name: string;
  address: string;
  email: string;
  phone: string;
  vehicle_model: string;
  total_price: number;
  dp_amount: number;
  notes?: string;
  status: string;
}

// ===================================================
// Mappers: DB → App types
// ===================================================
const mapLeasing = (d: DbLeasing): LeasingParameter => ({
  id: d.id,
  name: d.name,
  code: d.code,
  adminFeeBase: d.admin_fee_base,
  provisionRate: d.provision_rate,
  insuranceRateAllRisk: d.insurance_rate_all_risk,
  insuranceRateTLO: d.insurance_rate_tlo,
  insuranceRateKombinasi: d.insurance_rate_kombinasi,
  rates: {
    12: d.rates['12'] ?? 0.045,
    24: d.rates['24'] ?? 0.05,
    36: d.rates['36'] ?? 0.055,
    48: d.rates['48'] ?? 0.06,
    60: d.rates['60'] ?? 0.065,
  },
  bonusRateLeasing: d.bonus_rate_leasing,
  cashbackFlat: d.cashback_flat,
});

const mapVehicle = (d: DbVehicle): VehicleModel => ({
  id: d.id,
  name: d.name,
  category: d.category,
  otrPrice: d.otr_price,
  baseMarginRate: d.base_margin_rate,
  maxStandardDiscountRate: d.max_standard_discount_rate,
  specialSubsidy: d.special_subsidy,
});

const mapSimulation = (d: DbSimulation): SimulationHistory => ({
  id: d.id,
  date: d.date,
  customerName: d.customer_name,
  vehicleModel: d.vehicle_model,
  branchId: d.branch_id,
  leasingId: d.leasing_id,
  salesName: d.sales_name,
  input: d.input,
  result: d.result,
  status: d.status as SimulationHistory['status'],
  approvalRequestId: d.approval_request_id,
});

const mapAppointment = (d: DbAppointment): AppointmentDP => ({
  id: d.id,
  date: d.date,
  customerName: d.customer_name,
  stnkName: d.stnk_name,
  address: d.address,
  email: d.email,
  phone: d.phone,
  vehicleModel: d.vehicle_model,
  totalPrice: d.total_price,
  dpAmount: d.dp_amount,
  notes: d.notes,
  status: d.status as AppointmentDP['status'],
});

// ===================================================
// Reverse Mappers: App → DB types
// ===================================================
const toDbLeasing = (l: LeasingParameter): DbLeasing => ({
  id: l.id,
  name: l.name,
  code: l.code,
  admin_fee_base: l.adminFeeBase,
  provision_rate: l.provisionRate,
  insurance_rate_all_risk: l.insuranceRateAllRisk,
  insurance_rate_tlo: l.insuranceRateTLO,
  insurance_rate_kombinasi: l.insuranceRateKombinasi,
  rates: {
    '12': l.rates[12],
    '24': l.rates[24],
    '36': l.rates[36],
    '48': l.rates[48],
    '60': l.rates[60],
  },
  bonus_rate_leasing: l.bonusRateLeasing,
  cashback_flat: l.cashbackFlat,
});

const toDbVehicle = (v: VehicleModel): DbVehicle => ({
  id: v.id,
  name: v.name,
  category: v.category,
  otr_price: v.otrPrice,
  base_margin_rate: v.baseMarginRate,
  max_standard_discount_rate: v.maxStandardDiscountRate,
  special_subsidy: v.specialSubsidy,
});

const toDbSimulation = (s: SimulationHistory): DbSimulation => ({
  id: s.id,
  date: s.date,
  customer_name: s.customerName,
  vehicle_model: s.vehicleModel,
  branch_id: s.branchId,
  leasing_id: s.leasingId,
  sales_name: s.salesName,
  input: s.input,
  result: s.result,
  status: s.status,
  approval_request_id: s.approvalRequestId,
});

const toDbAppointment = (a: AppointmentDP): DbAppointment => ({
  id: a.id,
  date: a.date,
  customer_name: a.customerName,
  stnk_name: a.stnkName,
  address: a.address,
  email: a.email,
  phone: a.phone,
  vehicle_model: a.vehicleModel,
  total_price: a.totalPrice,
  dp_amount: a.dpAmount,
  notes: a.notes,
  status: a.status,
});

// ===================================================
// Seed default data to Supabase if tables are empty
// ===================================================
const seedDefaultData = async () => {
  // Seed branches
  const { data: branchData } = await supabase.from('branches').select('id').limit(1);
  if (!branchData || branchData.length === 0) {
    await supabase.from('branches').insert(DEFAULT_BRANCHES);
  }

  // Seed leasing params
  const { data: leasingData } = await supabase.from('leasing_params').select('id').limit(1);
  if (!leasingData || leasingData.length === 0) {
    await supabase.from('leasing_params').insert(DEFAULT_LEASING_PARAMETERS.map(toDbLeasing));
  }

  // Seed vehicle models
  const { data: vehicleData } = await supabase.from('vehicle_models').select('id').limit(1);
  if (!vehicleData || vehicleData.length === 0) {
    await supabase.from('vehicle_models').insert(DEFAULT_VEHICLE_MODELS.map(toDbVehicle));
  }
};

// ===================================================
// Main Hook
// ===================================================
export interface SupabaseHook {
  // State
  branches: Branch[];
  leasingParams: LeasingParameter[];
  vehicleModels: VehicleModel[];
  simulations: SimulationHistory[];
  appointments: AppointmentDP[];
  isLoading: boolean;
  isConnected: boolean;
  error: string | null;

  // Simulation CRUD
  saveSimulation: (sim: SimulationHistory) => Promise<void>;
  deleteSimulation: (id: string) => Promise<void>;

  // Appointment CRUD
  saveAppointment: (apt: AppointmentDP) => Promise<void>;
  deleteAppointment: (id: string) => Promise<void>;
  updateAppointmentStatus: (id: string, status: AppointmentDP['status']) => Promise<void>;

  // Config CRUD
  updateLeasing: (leasing: LeasingParameter[]) => Promise<void>;
  updateVehicles: (vehicles: VehicleModel[]) => Promise<void>;
  updateBranches: (branches: Branch[]) => Promise<void>;
  resetToDefault: () => Promise<void>;
}

export function useSupabase(): SupabaseHook {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [leasingParams, setLeasingParams] = useState<LeasingParameter[]>([]);
  const [vehicleModels, setVehicleModels] = useState<VehicleModel[]>([]);
  const [simulations, setSimulations] = useState<SimulationHistory[]>([]);
  const [appointments, setAppointments] = useState<AppointmentDP[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ─── Initial Load ───────────────────────────────────────────────────────────
  const loadAll = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await seedDefaultData();

      const [branchRes, leasingRes, vehicleRes, simRes, aptRes] = await Promise.all([
        supabase.from('branches').select('*').order('id'),
        supabase.from('leasing_params').select('*').order('id'),
        supabase.from('vehicle_models').select('*').order('id'),
        supabase.from('simulations').select('*').order('created_at', { ascending: false }),
        supabase.from('appointments').select('*').order('created_at', { ascending: false }),
      ]);

      if (branchRes.error) throw branchRes.error;
      if (leasingRes.error) throw leasingRes.error;
      if (vehicleRes.error) throw vehicleRes.error;
      if (simRes.error) throw simRes.error;
      if (aptRes.error) throw aptRes.error;

      setBranches((branchRes.data as DbBranch[]) || []);
      setLeasingParams(((leasingRes.data as DbLeasing[]) || []).map(mapLeasing));
      setVehicleModels(((vehicleRes.data as DbVehicle[]) || []).map(mapVehicle));
      setSimulations(((simRes.data as DbSimulation[]) || []).map(mapSimulation));
      setAppointments(((aptRes.data as DbAppointment[]) || []).map(mapAppointment));
      setIsConnected(true);
    } catch (err: any) {
      console.error('Supabase load error:', err);
      setError(err.message || 'Gagal terhubung ke database');
      setIsConnected(false);
      // Fallback to localStorage
      const savedBranches = localStorage.getItem('sps_branches');
      const savedLeasing = localStorage.getItem('sps_leasing_params');
      const savedVehicles = localStorage.getItem('sps_vehicle_models');
      const savedSims = localStorage.getItem('sps_simulations');
      const savedApts = localStorage.getItem('sps_appointments');
      if (savedBranches) setBranches(JSON.parse(savedBranches));
      else setBranches(DEFAULT_BRANCHES);
      if (savedLeasing) setLeasingParams(JSON.parse(savedLeasing));
      else setLeasingParams(DEFAULT_LEASING_PARAMETERS);
      if (savedVehicles) setVehicleModels(JSON.parse(savedVehicles));
      else setVehicleModels(DEFAULT_VEHICLE_MODELS);
      if (savedSims) setSimulations(JSON.parse(savedSims));
      if (savedApts) setAppointments(JSON.parse(savedApts));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // ─── Realtime Subscriptions ─────────────────────────────────────────────────
  useEffect(() => {
    const channel = supabase
      .channel('app-realtime')
      // Simulations
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'simulations' }, (payload) => {
        const newSim = mapSimulation(payload.new as DbSimulation);
        setSimulations((prev) => {
          if (prev.find((s) => s.id === newSim.id)) return prev;
          return [newSim, ...prev];
        });
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'simulations' }, (payload) => {
        const updated = mapSimulation(payload.new as DbSimulation);
        setSimulations((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'simulations' }, (payload) => {
        setSimulations((prev) => prev.filter((s) => s.id !== payload.old.id));
      })
      // Appointments
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'appointments' }, (payload) => {
        const newApt = mapAppointment(payload.new as DbAppointment);
        setAppointments((prev) => {
          if (prev.find((a) => a.id === newApt.id)) return prev;
          return [newApt, ...prev];
        });
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'appointments' }, (payload) => {
        const updated = mapAppointment(payload.new as DbAppointment);
        setAppointments((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'appointments' }, (payload) => {
        setAppointments((prev) => prev.filter((a) => a.id !== payload.old.id));
      })
      // Leasing Params
      .on('postgres_changes', { event: '*', schema: 'public', table: 'leasing_params' }, () => {
        supabase.from('leasing_params').select('*').order('id').then(({ data }) => {
          if (data) setLeasingParams((data as DbLeasing[]).map(mapLeasing));
        });
      })
      // Vehicle Models
      .on('postgres_changes', { event: '*', schema: 'public', table: 'vehicle_models' }, () => {
        supabase.from('vehicle_models').select('*').order('id').then(({ data }) => {
          if (data) setVehicleModels((data as DbVehicle[]).map(mapVehicle));
        });
      })
      // Branches
      .on('postgres_changes', { event: '*', schema: 'public', table: 'branches' }, () => {
        supabase.from('branches').select('*').order('id').then(({ data }) => {
          if (data) setBranches(data as DbBranch[]);
        });
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') setIsConnected(true);
        if (status === 'CHANNEL_ERROR') setIsConnected(false);
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // ─── Simulation CRUD ────────────────────────────────────────────────────────
  const saveSimulation = useCallback(async (sim: SimulationHistory) => {
    const dbSim = toDbSimulation(sim);
    const { error } = await supabase.from('simulations').upsert(dbSim, { onConflict: 'id' });
    if (error) {
      console.error('saveSimulation error:', error);
      throw error;
    }
    // Optimistic update
    setSimulations((prev) => {
      const idx = prev.findIndex((s) => s.id === sim.id);
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = sim;
        return updated;
      }
      return [sim, ...prev];
    });
  }, []);

  const deleteSimulation = useCallback(async (id: string) => {
    const { error } = await supabase.from('simulations').delete().eq('id', id);
    if (error) {
      console.error('deleteSimulation error:', error);
      throw error;
    }
    setSimulations((prev) => prev.filter((s) => s.id !== id));
  }, []);

  // ─── Appointment CRUD ───────────────────────────────────────────────────────
  const saveAppointment = useCallback(async (apt: AppointmentDP) => {
    const dbApt = toDbAppointment(apt);
    const { error } = await supabase.from('appointments').upsert(dbApt, { onConflict: 'id' });
    if (error) {
      console.error('saveAppointment error:', error);
      throw error;
    }
    setAppointments((prev) => {
      if (prev.find((a) => a.id === apt.id)) return prev;
      return [apt, ...prev];
    });
  }, []);

  const deleteAppointment = useCallback(async (id: string) => {
    const { error } = await supabase.from('appointments').delete().eq('id', id);
    if (error) {
      console.error('deleteAppointment error:', error);
      throw error;
    }
    setAppointments((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const updateAppointmentStatus = useCallback(async (id: string, status: AppointmentDP['status']) => {
    const { error } = await supabase.from('appointments').update({ status }).eq('id', id);
    if (error) {
      console.error('updateAppointmentStatus error:', error);
      throw error;
    }
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  }, []);

  // ─── Config CRUD ─────────────────────────────────────────────────────────────
  const updateLeasing = useCallback(async (params: LeasingParameter[]) => {
    setLeasingParams(params); // Optimistic update
    const dbParams = params.map(toDbLeasing);
    for (const p of dbParams) {
      const { error } = await supabase.from('leasing_params').upsert(p, { onConflict: 'id' });
      if (error) console.error('updateLeasing error:', error);
    }
  }, []);

  const updateVehicles = useCallback(async (vehicles: VehicleModel[]) => {
    setVehicleModels(vehicles); // Optimistic update
    const dbVehicles = vehicles.map(toDbVehicle);
    for (const v of dbVehicles) {
      const { error } = await supabase.from('vehicle_models').upsert(v, { onConflict: 'id' });
      if (error) console.error('updateVehicles error:', error);
    }
  }, []);

  const updateBranches = useCallback(async (branchesList: Branch[]) => {
    setBranches(branchesList); // Optimistic update
    for (const b of branchesList) {
      const { error } = await supabase.from('branches').upsert(b, { onConflict: 'id' });
      if (error) console.error('updateBranches error:', error);
    }
  }, []);

  const resetToDefault = useCallback(async () => {
    // Delete all and re-seed
    await Promise.all([
      supabase.from('leasing_params').delete().neq('id', ''),
      supabase.from('vehicle_models').delete().neq('id', ''),
      supabase.from('branches').delete().neq('id', ''),
    ]);
    await Promise.all([
      supabase.from('branches').insert(DEFAULT_BRANCHES),
      supabase.from('leasing_params').insert(DEFAULT_LEASING_PARAMETERS.map(toDbLeasing)),
      supabase.from('vehicle_models').insert(DEFAULT_VEHICLE_MODELS.map(toDbVehicle)),
    ]);
    setBranches(DEFAULT_BRANCHES);
    setLeasingParams(DEFAULT_LEASING_PARAMETERS);
    setVehicleModels(DEFAULT_VEHICLE_MODELS);
  }, []);

  return {
    branches,
    leasingParams,
    vehicleModels,
    simulations,
    appointments,
    isLoading,
    isConnected,
    error,
    saveSimulation,
    deleteSimulation,
    saveAppointment,
    deleteAppointment,
    updateAppointmentStatus,
    updateLeasing,
    updateVehicles,
    updateBranches,
    resetToDefault,
  };
}
