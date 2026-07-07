import React, { useState, useEffect, useMemo } from 'react';
import { AppointmentDP, SimulationInput } from '../types';
import { DEFAULT_VEHICLE_MODELS, GLOBAL_FINANCIAL_RULES, VehicleModel } from '../config';
import { 
  Mail, 
  Send, 
  MessageSquare, 
  CheckCircle, 
  Clock, 
  User, 
  FileText, 
  MapPin, 
  Phone, 
  Plus, 
  Trash2, 
  Search, 
  ExternalLink, 
  Sparkles, 
  Check, 
  Copy, 
  Download,
  AlertCircle,
  Printer
} from 'lucide-react';

interface AppointmentViewProps {
  activeSimForAppointment?: Partial<SimulationInput> & { dpNominal?: number };
  onClearActiveSim?: () => void;
  appointments: AppointmentDP[];
  vehicleModels?: VehicleModel[];
  onSaveAppointment: (apt: AppointmentDP) => Promise<void>;
  onDeleteAppointment: (id: string) => Promise<void>;
  onUpdateStatus: (id: string, status: AppointmentDP['status']) => Promise<void>;
}

export default function AppointmentView({
  activeSimForAppointment,
  onClearActiveSim,
  appointments,
  vehicleModels: vehicleModelsProp,
  onSaveAppointment,
  onDeleteAppointment,
  onUpdateStatus,
}: AppointmentViewProps) {
  // Use props vehicles or fallback to defaults
  const availableVehicles = (vehicleModelsProp && vehicleModelsProp.length > 0) ? vehicleModelsProp : DEFAULT_VEHICLE_MODELS;

  // Form Fields
  const [customerName, setCustomerName] = useState('');
  const [stnkName, setSTNKName] = useState('');
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedVehicleName, setSelectedVehicleName] = useState(availableVehicles[0]?.name || DEFAULT_VEHICLE_MODELS[0].name);
  const [totalPrice, setTotalPrice] = useState<number>(availableVehicles[0]?.otrPrice || DEFAULT_VEHICLE_MODELS[0].otrPrice);
  const [dpAmount, setDpAmount] = useState<number>(Math.round((availableVehicles[0]?.otrPrice || DEFAULT_VEHICLE_MODELS[0].otrPrice) * 0.2));
  const [notes, setNotes] = useState('');

  // Search/Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Invoice Sent' | 'Paid'>('All');

  // Interactive Sending Email Simulation States
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [sendingStep, setSendingStep] = useState(0);
  const [showMailPreview, setShowMailPreview] = useState<AppointmentDP | null>(null);
  const [showWhatsAppModal, setShowWhatsAppModal] = useState<AppointmentDP | null>(null);
  const [copiedText, setCopiedText] = useState(false);
  const [isCopiedId, setIsCopiedId] = useState<string | null>(null);

  // Load from simulation trigger if available
  useEffect(() => {
    if (activeSimForAppointment) {
      setCustomerName(activeSimForAppointment.customerName || '');
      setSTNKName(activeSimForAppointment.customerName || '');
      setSelectedVehicleName(activeSimForAppointment.vehicleModel || availableVehicles[0]?.name || DEFAULT_VEHICLE_MODELS[0].name);
      
      const matchedVehicle = availableVehicles.find(v => v.name === activeSimForAppointment.vehicleModel);
      const price = activeSimForAppointment.otr || matchedVehicle?.otrPrice || availableVehicles[0]?.otrPrice || DEFAULT_VEHICLE_MODELS[0].otrPrice;
      setTotalPrice(price);

      const calculatedDp = activeSimForAppointment.dpNominal || Math.round(price * ((activeSimForAppointment.dpPercentage || 20) / 100));
      setDpAmount(calculatedDp);
      
      if (onClearActiveSim) {
        onClearActiveSim();
      }
    }
  }, [activeSimForAppointment]);

  // Sync price and default DP when changing vehicle select
  const handleVehicleSelect = (name: string) => {
    setSelectedVehicleName(name);
    const matched = availableVehicles.find(v => v.name === name);
    if (matched) {
      setTotalPrice(matched.otrPrice);
      setDpAmount(Math.round(matched.otrPrice * 0.2));
    }
  };

  const formatIDR = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(val);
  };

  const handleCreateAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !stnkName || !address || !email || !phone) {
      alert('Mohon isi seluruh field bertanda bintang (*)!');
      return;
    }

    // Clean phone number format for WhatsApp (must start with country code e.g. 62)
    let formattedPhone = phone.trim().replace(/[^0-9]/g, '');
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '62' + formattedPhone.slice(1);
    } else if (formattedPhone.startsWith('8')) {
      formattedPhone = '62' + formattedPhone;
    }

    const newAppointment: AppointmentDP = {
      id: `APT-2026-${Math.floor(Math.random() * 9000 + 1000)}`,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      customerName,
      stnkName,
      address,
      email,
      phone: formattedPhone,
      vehicleModel: selectedVehicleName,
      totalPrice,
      dpAmount,
      notes,
      status: 'Pending'
    };

    await onSaveAppointment(newAppointment);
    
    // Reset form fields
    setCustomerName('');
    setSTNKName('');
    setAddress('');
    setEmail('');
    setPhone('');
    setNotes('');
    
    // Automatically trigger WhatsApp share prompt for the new appointment
    setShowWhatsAppModal(newAppointment);
  };

  const handleDeleteAppointment = async (id: string) => {
    if (window.confirm('Hapus data appointment DP ini secara permanen?')) {
      await onDeleteAppointment(id);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: 'Pending' | 'Invoice Sent' | 'Paid') => {
    await onUpdateStatus(id, newStatus);
  };

  // Simulating professional automatic email sending with logs
  const simulateEmailSending = (apt: AppointmentDP) => {
    setIsSendingEmail(true);
    setSendingStep(1); // Connecting

    setTimeout(() => {
      setSendingStep(2); // Generating PDF & cryptoken
      setTimeout(() => {
        setSendingStep(3); // Delivering encrypted payload
        setTimeout(() => {
          setSendingStep(4); // Completed

          setTimeout(() => {
            setIsSendingEmail(false);
            onUpdateStatus(apt.id, 'Invoice Sent');
            // Immediately pop open the beautiful email client preview mockup!
            setShowMailPreview(apt);
          }, 1000);

        }, 1200);
      }, 1000);
    }, 1000);
  };

  // Preformatted WhatsApp Template Text
  const getWhatsAppMessage = (apt: AppointmentDP) => {
    return `*APPOINTMENT DOWNPAYMENT - ASTRA DAIHATSU MEDAN SM RAJA*\n\n` +
           `Halo Bapak/Ibu *${apt.customerName.toUpperCase()}*,\n\n` +
           `Terima kasih telah memesan unit Daihatsu impian Anda melalui dealer kami. Berikut adalah detail rencana janji temu & pembayaran Downpayment (Uang Muka) Anda:\n\n` +
           `📋 *DETAIL PEMESANAN KENDARAAN:*\n` +
           `• *No. Appointment:* #${apt.id}\n` +
           `• *Tanggal Booking:* ${apt.date}\n` +
           `• *Nama Pemesan:* ${apt.customerName}\n` +
           `• *Nama di STNK:* ${apt.stnkName}\n` +
           `• *Alamat Domisili STNK:* ${apt.address}\n` +
           `• *Model Mobil:* ${apt.vehicleModel}\n` +
           `• *Harga OTR Kendaraan:* ${formatIDR(apt.totalPrice)}\n` +
           `• *Nominal Downpayment (DP):* *${formatIDR(apt.dpAmount)}*\n` +
           `${apt.notes ? `• *Catatan Tambahan:* ${apt.notes}\n` : ''}\n` +
           `📧 Invoice resmi berformat PDF telah kami kirimkan ke email Anda: *${apt.email}*.\n\n` +
           `🏦 *INFORMASI REKENING RESMI DEPOSIT:* \n` +
           `Semua pembayaran DP wajib didepositokan melalui rekening resmi dealer:\n` +
           `• *Bank Mandiri Kantor Cabang Medan*\n` +
           `• *Atas Nama:* PT Astra International Tbk - Daihatsu\n` +
           `• *No. Rekening:* 111-00-2026-7788\n\n` +
           `Silakan lakukan transfer sesuai Nominal DP di atas dan kirimkan foto bukti transfer ke WhatsApp ini untuk validasi instan admin.\n\n` +
           `Salam hangat,\n` +
           `*${GLOBAL_FINANCIAL_RULES.defaultSalesName}* - Senior Sales Advisor\n` +
           `*Astra Daihatsu Medan SM Raja*`;
  };

  const handleLaunchWhatsApp = (apt: AppointmentDP) => {
    const text = encodeURIComponent(getWhatsAppMessage(apt));
    const url = `https://api.whatsapp.com/send?phone=${apt.phone}&text=${text}`;
    window.open(url, '_blank');
    setShowWhatsAppModal(null);
  };

  // Filter and search logic
  const filteredAppointments = useMemo(() => {
    return appointments.filter(apt => {
      const matchesSearch = 
        apt.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        apt.stnkName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        apt.vehicleModel.toLowerCase().includes(searchQuery.toLowerCase()) ||
        apt.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        apt.phone.includes(searchQuery);
      
      const matchesStatus = statusFilter === 'All' || apt.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [appointments, searchQuery, statusFilter]);

  return (
    <div className="space-y-6">
      
      {/* SECTION HEADER */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-600" />
            Sistem Janji Temu & Downpayment (Appointment DP)
          </h2>
          <p className="text-xs text-slate-500">
            Formulir resmi penjadwalan janji temu, penguncian OTR mobil Daihatsu, pembuatan draf transfer, dan pengiriman invoice.
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold rounded-lg">
          <Clock className="h-4 w-4" />
          <span>Kantor Cabang: Astra Daihatsu Medan SM Raja</span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* LEFT PANEL: INPUT FORM */}
        <div className="xl:col-span-1 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-indigo-600" />
              Buat Janji Temu DP Baru
            </h3>
            <span className="text-[10px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded-full">
              Form Entry
            </span>
          </div>

          <form onSubmit={handleCreateAppointment} className="space-y-3.5">
            {/* Nama Pemesan */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Nama Pemesan (Sesuai KTP) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="Contoh: Aditya Hermawan"
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-semibold text-slate-800"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>
            </div>

            {/* Nama STNK */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Nama Pada STNK (Jika Berbeda) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="Contoh: Aditya Hermawan"
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-semibold text-slate-800"
                  value={stnkName}
                  onChange={(e) => setSTNKName(e.target.value)}
                />
              </div>
            </div>

            {/* No Telepon / WA */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                No. HP / WhatsApp (Aktif) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="Contoh: 08123456789"
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-semibold text-slate-800"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            {/* Email Client */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Alamat Email (Kirim Invoice) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="Contoh: aditya.hermawan@gmail.com"
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-semibold text-slate-800"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            {/* Alamat STNK */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Alamat Pengiriman STNK <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="Contoh: Jl. Setia Budi No. 45, Kota Medan"
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-semibold text-slate-800"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
            </div>

            {/* Pilihan Model Mobil */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Model Mobil Daihatsu
              </label>
              <select
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-semibold text-slate-800 bg-white"
                value={selectedVehicleName}
                onChange={(e) => handleVehicleSelect(e.target.value)}
              >
                {availableVehicles.map(v => (
                  <option key={v.id} value={v.name}>{v.name}</option>
                ))}
              </select>
            </div>

            {/* Pricing block */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  Total Harga OTR (IDR)
                </label>
                <input
                  type="number"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-bold font-mono text-slate-800"
                  value={totalPrice}
                  onChange={(e) => setTotalPrice(Number(e.target.value))}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  Nominal DP (IDR)
                </label>
                <input
                  type="number"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-bold font-mono text-slate-800"
                  value={dpAmount}
                  onChange={(e) => setDpAmount(Number(e.target.value))}
                />
              </div>
            </div>

            {/* Catatan */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Catatan / Janji Temu (Opsional)
              </label>
              <textarea
                placeholder="Contoh: Janji temu hari Sabtu, warna hitam metalik."
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-semibold text-slate-800 h-16 resize-none"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs py-2.5 rounded-xl shadow-sm hover:shadow transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-4"
            >
              <Plus className="h-4.5 w-4.5" />
              BUAT JANJI TEMU & DP
            </button>
          </form>
        </div>

        {/* RIGHT PANEL: APPOINTMENT LIST & MANAGER */}
        <div className="xl:col-span-2 space-y-4">
          
          {/* List Toolbar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row justify-between items-center gap-3">
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Cari nama, STNK, mobil, atau ID..."
                className="w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <span className="text-[10px] font-bold text-slate-400 uppercase whitespace-nowrap">Filter Status:</span>
              <div className="flex gap-1 bg-slate-50 p-0.5 rounded-lg border border-slate-200 w-full md:w-auto overflow-x-auto">
                {(['All', 'Pending', 'Invoice Sent', 'Paid'] as const).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setStatusFilter(tab)}
                    className={`px-2.5 py-1 text-[10px] font-extrabold rounded-md transition-all cursor-pointer whitespace-nowrap ${
                      statusFilter === tab
                        ? 'bg-white text-indigo-700 shadow-sm'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {tab === 'All' ? 'Semua' : tab === 'Pending' ? 'Pending' : tab === 'Invoice Sent' ? 'Invoice Sent' : 'Lunas (Paid)'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Appointment list cards */}
          <div className="space-y-3">
            {filteredAppointments.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center flex flex-col items-center justify-center space-y-2">
                <AlertCircle className="h-8 w-8 text-slate-400" />
                <span className="text-xs font-bold text-slate-700">Tidak Ada Data Janji Temu</span>
                <p className="text-[11px] text-slate-400 max-w-sm">
                  Belum ada data janji temu / downpayment yang sesuai dengan pencarian Anda saat ini.
                </p>
              </div>
            ) : (
              filteredAppointments.map(apt => (
                <div key={apt.id} className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-5 shadow-sm space-y-4 transition-all">
                  
                  {/* Card Header */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-xl">
                        <FileText className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-slate-900 font-mono">#{apt.id}</span>
                          <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase ${
                            apt.status === 'Paid'
                              ? 'bg-green-100 text-green-700 border border-green-200'
                              : apt.status === 'Invoice Sent'
                                ? 'bg-indigo-100 text-indigo-700 border border-indigo-200'
                                : 'bg-amber-100 text-amber-700 border border-amber-200'
                          }`}>
                            {apt.status === 'Paid' ? 'LUNAS (PAID)' : apt.status === 'Invoice Sent' ? 'INVOICE SENT' : 'PENDING'}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-bold block">{apt.date}</span>
                      </div>
                    </div>

                    {/* Actions dropdown/buttons */}
                    <div className="flex items-center gap-1.5 self-end md:self-auto">
                      <select
                        className="px-2 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded text-[10px] font-extrabold text-slate-700 cursor-pointer focus:outline-none"
                        value={apt.status}
                        onChange={(e) => handleUpdateStatus(apt.id, e.target.value as any)}
                      >
                        <option value="Pending">Ubah Ke Pending</option>
                        <option value="Invoice Sent">Ubah Ke Invoice Sent</option>
                        <option value="Paid">Ubah Ke Lunas (Paid)</option>
                      </select>

                      <button
                        onClick={() => handleDeleteAppointment(apt.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded-lg transition-colors cursor-pointer"
                        title="Hapus"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Customer Information Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-medium text-slate-600">
                    <div className="space-y-1 border-r border-slate-100 pr-3">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">INFORMASI KLIEN</span>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                          <span className="font-bold text-slate-800">{apt.customerName}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span className="font-semibold text-slate-700">{apt.phone}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span className="font-semibold text-slate-600 truncate">{apt.email}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1 border-r border-slate-100 px-0 md:px-3">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">INFORMASI STNK & UNIT</span>
                      <div className="space-y-1">
                        <div className="font-bold text-slate-800">{apt.vehicleModel}</div>
                        <div className="text-[11px] text-slate-500">
                          <span className="font-bold">A.N. STNK:</span> {apt.stnkName}
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-start gap-1">
                          <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <span className="line-clamp-2">{apt.address}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1 pl-0 md:pl-3 flex flex-col justify-between">
                      <div>
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block font-sans">Kalkulasi Keuangan</span>
                        <div className="space-y-1 mt-1">
                          <div className="flex justify-between text-[11px]">
                            <span className="text-slate-400">Harga Mobil:</span>
                            <span className="font-bold text-slate-700 font-mono">{formatIDR(apt.totalPrice)}</span>
                          </div>
                          <div className="flex justify-between text-xs bg-indigo-50/50 p-1.5 rounded border border-indigo-100/50">
                            <span className="font-bold text-indigo-600">Nominal DP:</span>
                            <span className="font-extrabold text-indigo-700 font-mono">{formatIDR(apt.dpAmount)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Notes & Actions Block */}
                  {apt.notes && (
                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-600 flex items-start gap-1.5">
                      <AlertCircle className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                      <span>{apt.notes}</span>
                    </div>
                  )}

                  {/* Integration Action Cockpit */}
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 justify-end">
                    <button
                      onClick={() => simulateEmailSending(apt)}
                      className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-750 border border-indigo-200 hover:border-indigo-300 text-[10px] font-bold rounded-xl flex items-center gap-1.5 cursor-pointer transition-all"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Kirim Invoice ke Email
                    </button>
                    <button
                      onClick={() => setShowMailPreview(apt)}
                      className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-bold rounded-xl flex items-center gap-1.5 cursor-pointer transition-all"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Preview HTML Email
                    </button>
                    <button
                      onClick={() => setShowWhatsAppModal(apt)}
                      className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 hover:border-emerald-300 text-[10px] font-bold rounded-xl flex items-center gap-1.5 cursor-pointer transition-all"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      Hubungi WA Klien
                    </button>
                  </div>

                </div>
              ))
            )}
          </div>

        </div>

      </div>

      {/* =======================================================
          MODAL A: EMAIL SENDING PROGRESS LOADER
          ======================================================= */}
      {isSendingEmail && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-sm w-full p-6 text-center space-y-6">
            <div className="flex justify-center">
              <div className="relative flex items-center justify-center h-16 w-16 bg-indigo-50 rounded-full text-indigo-600">
                <div className="absolute inset-0 rounded-full border-4 border-indigo-600/20 border-t-indigo-600 animate-spin"></div>
                <Mail className="h-6 w-6 animate-pulse" />
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-black text-slate-800">Mengirim Invoice Otomatis</h4>
              <p className="text-xs text-slate-400 font-medium">Harap tunggu, server dealer sedang memproses data.</p>
            </div>

            {/* Steps logs */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-left space-y-2 font-mono text-[9px] text-slate-500 shadow-inner">
              <div className="flex items-center justify-between">
                <span>1. Hubungkan mail exchange server</span>
                {sendingStep >= 1 ? (
                  <span className="text-green-600 font-bold">DONE</span>
                ) : (
                  <span className="text-slate-400 animate-pulse">CONNECTING...</span>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span>2. Render invoice & lampiran PDF</span>
                {sendingStep >= 2 ? (
                  <span className="text-green-600 font-bold">DONE</span>
                ) : sendingStep === 1 ? (
                  <span className="text-indigo-600 animate-pulse">PROCESSING...</span>
                ) : (
                  <span className="text-slate-400">PENDING</span>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span>3. Kirim paket payload terenkripsi</span>
                {sendingStep >= 3 ? (
                  <span className="text-green-600 font-bold">DONE</span>
                ) : sendingStep === 2 ? (
                  <span className="text-indigo-600 animate-pulse">DELIVERING...</span>
                ) : (
                  <span className="text-slate-400">PENDING</span>
                )}
              </div>
              <div className="flex items-center justify-between font-bold text-slate-700">
                <span>4. Status Selesai</span>
                {sendingStep >= 4 ? (
                  <span className="text-green-600 font-black">SENT SUCCESSFULLY</span>
                ) : (
                  <span className="text-slate-400">WAITING</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================
          MODAL B: EMAIL CLIENT DESKTOP MOCKUP PREVIEW
          ======================================================= */}
      {showMailPreview && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-100 rounded-2xl border border-slate-200 shadow-2xl max-w-3xl w-full flex flex-col h-[85vh] overflow-hidden">
            
            {/* Desktop Mail Client Chrome Header */}
            <div className="bg-slate-800 text-slate-100 px-4 py-3 flex items-center justify-between border-b border-slate-700 shrink-0">
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 bg-rose-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                </div>
                <span className="text-[10px] font-bold text-slate-400 font-mono ml-4">Astra Secure Mail Client v4.21</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => window.print()}
                  className="px-2 py-1 bg-slate-700 hover:bg-slate-650 rounded text-[9px] font-bold flex items-center gap-1 transition-colors cursor-pointer text-white"
                >
                  <Printer className="h-3 w-3" /> Cetak
                </button>
                <button
                  onClick={() => setShowMailPreview(null)}
                  className="px-2 py-1 bg-rose-600 hover:bg-rose-700 rounded text-[9px] font-bold transition-colors cursor-pointer text-white"
                >
                  Tutup
                </button>
              </div>
            </div>

            {/* Email Metadata Headers */}
            <div className="bg-white p-4 border-b border-slate-200 space-y-2 shrink-0 text-xs">
              <div className="flex">
                <span className="w-16 font-bold text-slate-400">Dari:</span>
                <span className="font-semibold text-slate-800">Astra Daihatsu Medan SM Raja - Billing Department <span className="text-indigo-600 font-mono text-[10px]">&lt;billing@astradaidhatsumedan.co.id&gt;</span></span>
              </div>
              <div className="flex">
                <span className="w-16 font-bold text-slate-400">Kepada:</span>
                <span className="font-semibold text-slate-800">{showMailPreview.email}</span>
              </div>
              <div className="flex">
                <span className="w-16 font-bold text-slate-400">Subjek:</span>
                <span className="font-black text-slate-800">INVOICE APPOINTMENT DOWNPAYMENT #{showMailPreview.id} - {showMailPreview.customerName}</span>
              </div>
            </div>

            {/* Email Body Workspace (HTML MOCKUP) */}
            <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
              <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-sm p-8 space-y-6">
                
                {/* Astra Daihatsu Header */}
                <div className="border-b-2 border-indigo-600 pb-5 flex justify-between items-center">
                  <div>
                    <h1 className="text-base font-black text-slate-900 tracking-tight uppercase">ASTRA DAIHATSU</h1>
                    <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Astra Daihatsu Medan SM Raja</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-black uppercase">INVOICE DEPOSIT</span>
                    <span className="text-[10px] font-mono font-bold block text-slate-500 mt-1">#{showMailPreview.id}</span>
                  </div>
                </div>

                {/* Greeting */}
                <div className="space-y-2 text-xs text-slate-700 font-medium">
                  <p>Yth. <strong>{showMailPreview.customerName}</strong>,</p>
                  <p className="leading-relaxed">
                    Terima kasih telah mempercayakan rencana kepemilikan unit mobil impian Anda kepada dealer resmi kami. Berikut adalah tagihan resmi untuk penguncian unit kendaraan Anda yang dijadwalkan melalui <strong>Astra Daihatsu Medan SM Raja</strong>.
                  </p>
                </div>

                {/* Table of items */}
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-500 font-bold text-[9px] uppercase tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-2">Item Deskripsi Unit</th>
                        <th className="px-4 py-2 text-right">Harga OTR</th>
                        <th className="px-4 py-2 text-right">Nominal DP</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                      <tr>
                        <td className="px-4 py-3">
                          <div>{showMailPreview.vehicleModel}</div>
                          <span className="text-[9px] text-slate-400 font-bold block mt-0.5">Janji Temu Booking Fee / Downpayment</span>
                        </td>
                        <td className="px-4 py-3 text-right font-mono">{formatIDR(showMailPreview.totalPrice)}</td>
                        <td className="px-4 py-3 text-right font-mono text-indigo-600 font-bold">{formatIDR(showMailPreview.dpAmount)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Bill payment guide */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">INFORMASI PEMBAYARAN RESMI</span>
                  <div className="text-[11px] text-slate-600 space-y-1 font-semibold leading-relaxed">
                    <p>Pembayaran transfer hanya sah didepositokan melalui rekening PT Astra International Tbk:</p>
                    <div className="border-l-2 border-indigo-500 pl-3 space-y-0.5 py-1 text-slate-800">
                      <div>Bank Mandiri Kantor Cabang Medan</div>
                      <div>Atas Nama: <strong className="text-slate-900">PT Astra International Tbk - Daihatsu</strong></div>
                      <div>No. Rekening: <strong className="text-indigo-600 font-mono">111-00-2026-7788</strong></div>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-2">* Mohon cantumkan kode referensi <strong>{showMailPreview.id}</strong> di berita acara transfer Anda.</p>
                  </div>
                </div>

                {/* STNK info */}
                <div className="space-y-1.5 text-xs text-slate-600 border-t border-slate-100 pt-4 font-medium">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">DATA ADMINISTRASI STNK</span>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-400 block">Nama di STNK:</span>
                      <span className="font-bold text-slate-800">{showMailPreview.stnkName}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Alamat STNK:</span>
                      <span className="font-bold text-slate-800 leading-snug">{showMailPreview.address}</span>
                    </div>
                  </div>
                </div>

                {/* Footer Signature */}
                <div className="border-t border-slate-100 pt-5 flex justify-between items-center text-[10px] text-slate-400 font-semibold">
                  <div>
                    <p>Hormat Kami,</p>
                    <p className="text-slate-800 font-bold mt-4">{GLOBAL_FINANCIAL_RULES.defaultSalesName}</p>
                    <p className="text-[9px]">Senior Sales Advisor - ADM Medan</p>
                  </div>
                  <div className="text-right">
                    <p>Astra Daihatsu Customer Care</p>
                    <p className="text-[9px] font-mono mt-1">1-500-898</p>
                  </div>
                </div>

              </div>
            </div>

            {/* Bottom Actions */}
            <div className="bg-white p-4 border-t border-slate-200 flex justify-end gap-2 shrink-0">
              <button
                onClick={() => setShowMailPreview(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Selesai & Tutup Preview
              </button>
            </div>

          </div>
        </div>
      )}

      {/* =======================================================
          MODAL C: WHATSAPP DIRECT ACTION WITH PREVIEW
          ======================================================= */}
      {showWhatsAppModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <div className="p-1.5 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-lg">
                <MessageSquare className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wide">Template Hubungi WhatsApp Klien</h3>
                <span className="text-[9px] text-slate-400 font-bold">Appointment ID: #{showWhatsAppModal.id}</span>
              </div>
            </div>

            <p className="text-xs text-slate-500 font-medium">
              Berikut draf pesan pemberitahuan janji temu dan instruksi Downpayment yang akan langsung dikirimkan ke WhatsApp klien:
            </p>

            <pre className="p-3 bg-slate-950 text-slate-100 rounded-lg text-[10px] font-mono overflow-x-auto whitespace-pre-wrap h-56 border border-slate-800 shadow-inner">
              <code>{getWhatsAppMessage(showWhatsAppModal)}</code>
            </pre>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(getWhatsAppMessage(showWhatsAppModal));
                  setCopiedText(true);
                  setTimeout(() => setCopiedText(false), 2000);
                }}
                className="flex-1 py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 text-xs font-bold rounded-xl flex items-center justify-center gap-1 cursor-pointer"
              >
                {copiedText ? (
                  <>
                    <Check className="h-4 w-4 text-green-600" />
                    Tersalin!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Salin Teks WA
                  </>
                )}
              </button>

              <button
                onClick={() => handleLaunchWhatsApp(showWhatsAppModal)}
                className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MessageSquare className="h-4 w-4" />
                Kirim WA Sekarang
              </button>
            </div>

            <button
              onClick={() => setShowWhatsAppModal(null)}
              className="w-full py-1.5 text-center text-slate-400 hover:text-slate-600 text-[10px] font-bold"
            >
              Tutup & Hubungi Nanti
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
