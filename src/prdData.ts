/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface PrdSection {
  id: string;
  title: string;
  category: 'Business' | 'Functional & Tech' | 'Database & API' | 'Operations & Quality';
  content: string;
}

export const PRD_SECTIONS: PrdSection[] = [
  {
    id: 'executive-summary',
    title: '1. Executive Summary',
    category: 'Business',
    content: `### 1.1 Deskripsi Produk
**Smart Sales Profit Simulator** adalah aplikasi enterprise-grade yang dirancang khusus untuk memecahkan masalah asimetri informasi profitabilitas di tingkat sales dealer mobil dan lembaga pembiayaan (leasing). Aplikasi ini bertindak sebagai simulator kalkulasi kredit otomotif yang presisi, transparan, dan real-time.

### 1.2 Target Pengguna & Manfaat Utama
*   **Sales Executive:** Dapat menghitung cicilan, DP, dan secara instan melihat komisi bersih mereka sebelum mengajukan penawaran kepada nasabah.
*   **Manajemen (Branch Manager):** Melindungi margin keuntungan dealer dari pemberian diskon berlebih melalui sistem kendali approval diskon real-time dan dasbor pemantau performa cabang.

### 1.3 Keunikan Platform
Aplikasi ini menggabungkan mesin kalkulasi leasing (DP, tenor, bunga flat, asuransi, admin, dan provisi) dengan kalkulator keuntungan bersih dealer (margin, subsidi pabrikan, bonus leasing) secara mobile-first, responsif, dan siap diintegrasikan sebagai Progressive Web App (PWA).`
  },
  {
    id: 'business-problem',
    title: '2. Business Problem',
    category: 'Business',
    content: `### 2.1 Latar Belakang Masalah
Di industri retail otomotif, garda depan penjualan (Sales Executive) sering kali hanya berfokus pada tercapainya angka penjualan (volume target) demi mengejar insentif kuantitas. Dalam melakukan negosiasi dengan nasabah, sales kerap memberikan diskon maksimal tanpa mengetahui dampaknya terhadap profitabilitas bersih dealer.

### 2.2 Dampak Finansial
1.  **Kerugian Tidak Disadari:** Transaksi ditutup dengan diskon besar yang melebihi akumulasi keuntungan dari margin unit dan kickback leasing, menyebabkan transaksi tersebut merugi (Negative Profit).
2.  **Asimetri Biaya:** Perhitungan asuransi multi-tahun, biaya administrasi kustom, dan provisi leasing yang kompleks sering kali tidak dihitung secara presisi di lapangan, menyebabkan perbedaan angka saat proses penagihan (faktur leasing).
3.  **Proses Approval Lambat:** Pengajuan persetujuan diskon di luar wewenang sales masih dilakukan secara manual lewat WhatsApp, memperlambat proses closing dan meningkatkan risiko hilangnya nasabah potensial.`
  },
  {
    id: 'business-goal',
    title: '3. Business Goal',
    category: 'Business',
    content: `### 3.1 Sasaran Bisnis (Business Goals)
1.  **Melindungi Margin Dealer:** Menjamin setiap unit yang keluar memberikan margin keuntungan minimum **1.5% dari OTR** atau sesuai parameter manajemen.
2.  **Zero-Loss Transactions:** Mereduksi transaksi dengan profitabilitas negatif menjadi **0%** melalui pembatasan diskon otomatis (Smart Profit Engine) dan validasi approval bertingkat.
3.  **Meningkatkan Produktivitas Sales:** Mengurangi waktu tunggu perhitungan simulasi kredit dari rata-rata 30 menit (menunggu sales admin/leasing) menjadi **kurang dari 10 detik** secara mandiri di genggaman sales.
4.  **Transparansi Komisi:** Meningkatkan motivasi sales dengan menampilkan komisi bersih secara transparan per simulasi penjualan yang sukses.`
  },
  {
    id: 'user-persona',
    title: '4. User Persona',
    category: 'Business',
    content: `### 4.1 Profil Persona Pengguna

#### Persona 1: Ricky Nurmansyah (Sales Executive)
*   **Usia:** 27 tahun
*   **Karakteristik:** Sangat aktif di lapangan, berorientasi target, mobile-first (selalu menggunakan smartphone).
*   **Frustrasi:** Lambat mendapatkan rate card leasing terbaru dan sering disemprot Branch Manager karena memberikan diskon terlalu besar demi mengejar volume SPK.

#### Persona 2: Ibu Rini Susanti (Branch Manager)
*   **Usia:** 42 tahun
*   **Karakteristik:** Fokus pada pencapaian target profit bulanan cabang dan efisiensi biaya operasional.
*   **Frustrasi:** Kesulitan memantau riwayat simulasi diskon yang disetujui, minimnya audit trail transaksi, serta laporan akhir bulan yang sering tidak cocok dengan data riil.`
  },
  {
    id: 'functional-requirement',
    title: '5. Functional Requirement',
    category: 'Functional & Tech',
    content: `### 5.1 Modul Fungsional Utama (Functional Requirements)

| ID | Modul Fitur | Deskripsi Fungsional |
| :--- | :--- | :--- |
| **FR-01** | **Dashboard Cockpit** | Menampilkan summary KPI (Volume Penjualan, Total Margin, Rata-rata Profit, Jumlah Antrean Approval, dan Grafik Performa Cabang). |
| **FR-02** | **Simulasi Penjualan** | Input dinamis untuk OTR, Model Mobil, Nominal Diskon, Persentase DP, Tenor, Pilihan Leasing, dan Jenis Asuransi. |
| **FR-03** | **Kalkulator Kredit** | Mesin hitung otomatis yang memproses Pokok Hutang, Bunga Flat, Biaya Administrasi, Provisi, dan Biaya Asuransi. |
| **FR-04** | **Smart Profit Engine** | Memberikan rekomendasi DP ideal, batas diskon maksimal aman, BEP kalkulator, dan warning visual merah/kuning jika profit di bawah ambang batas aman. |
| **FR-05** | **Multi-Leasing Comparison** | Tabel komparasi instan antara BCA Finance, ACC, Adira, dan MUF untuk parameter input yang sama. |
| **FR-06** | **Approval Flow** | Fitur bagi sales untuk mengajukan diskon melebihi limit ke jajaran supervisor/manager, lengkap dengan in-app status tracking. |
| **FR-07** | **Riwayat Simulasi** | Folder penyimpanan simulasi dalam status Draft, Pending Approval, dan Approved untuk diedit kembali atau digunakan di masa depan. |
| **FR-08** | **Ekspor PDF & Excel** | Generate Surat Penawaran Simulasi Kredit resmi berformat PDF dan dokumen audit Excel untuk tim finansial. |
| **FR-09** | **Share WhatsApp** | Format template teks penawaran rapi yang dapat disalin langsung untuk dikirim ke WhatsApp nasabah. |
| **FR-10** | **Manajemen Cabang & Leasing** | Panel konfigurasi parameter cabang (Multi-Branch) dan rate leasing (Rate Card, Admin Fee, Cashback) oleh Admin/BM. |`
  },
  {
    id: 'non-functional-requirement',
    title: '6. Non Functional Requirement',
    category: 'Functional & Tech',
    content: `### 6.1 Spesifikasi Non-Fungsional (Non-Functional Requirements)

*   **NFR-01: Real-time & Fast Response:** Waktu kalkulasi simulasi kredit setelah input berubah harus berada di bawah **200ms** (sub-second response).
*   **NFR-02: Offline Resilience:** Menggunakan \`localStorage\` untuk mengamankan draf simulasi yang sedang diinput jika sales mendadak kehilangan sinyal internet di area pameran / basement.
*   **NFR-03: Security & Role Permission:** Data margin dealer dan bonus kickback leasing bersifat sangat rahasia. Sales **tidak boleh** mengakses menu konfigurasi internal atau melihat profit total cabang lain.
*   **NFR-04: Audit Trail:** Setiap transaksi approval diskon wajib mencatat nama pengaju, penyetuju, nominal, tanggal, dan alasan persetujuan tanpa toleransi manipulasi data.`
  },
  {
    id: 'workflow',
    title: '7. Workflow',
    category: 'Functional & Tech',
    content: `### 7.1 Alur Kerja Utama Sistem (Workflows)

#### 1. Alur Simulasi & Validasi Profit
1.  **Sales** memilih model kendaraan dan memasukkan nominal diskon serta DP yang diminta nasabah.
2.  **Kalkulator Engine** menghitung seluruh biaya leasing dan profitabilitas dealer secara simultan.
3.  **Smart Profit Engine** memvalidasi nominal diskon terhadap batas limit model kendaraan:
    *   *Jika Diskon <= Limit:* Simulasi berstatus **Draft/Ready**, sales bisa langsung ekspor penawaran ke nasabah.
    *   *Jika Diskon > Limit:* Tombol ekspor dikunci, sistem memunculkan indikator warna merah, dan sales wajib mengeklik **"Ajukan Approval Diskon"** ke Branch Manager.

#### 2. Alur Approval Diskon
1.  **Sales** memasukkan alasan pengajuan diskon di formulir approval.
2.  **Branch Manager** menerima notifikasi real-time di dasbor mereka.
3.  **Branch Manager** mengeklik aksi **Approve** (maka status simulasi berubah menjadi "Approved" dan sales bisa melakukan cetak penawaran) atau **Reject** (status ditolak, wajib revisi angka diskon).`
  },
  {
    id: 'user-journey',
    title: '8. User Journey',
    category: 'Functional & Tech',
    content: `### 8.1 Peta Perjalanan Pengguna (Sales Executive)

\`\`\`
[Mulai] 
   │
   ▼
[Login & Pilih Cabang] ──► Dashboard Ringkasan Penjualan
   │
   ▼
[Buat Simulasi Baru] 
   │
   ├─► Pilih Model Mobil (Mengambil OTR & Base Margin)
   ├─► Masukkan Uang Muka (DP %) & Pilih Tenor (12-60 Bulan)
   ├─► Pilih Leasing Partner & Paket Asuransi
   └─► Masukkan Nilai Diskon yang Ditawar Nasabah
   │
   ▼
[Real-time Evaluation] 
   ├─► Profit Meter Hijau (Aman) ──► [Simpan Draft & Cetak Penawaran PDF / WhatsApp]
   └─► Profit Meter Merah (Rugi)  ──► [Kunci Fitur Cetak] ──► [Ajukan Approval Diskon]
                                                                        │
                                                                        ▼
                                                       [Manager Approve / Reject]
\`\`\``
  },
  {
    id: 'business-flow',
    title: '9. Business Flow',
    category: 'Functional & Tech',
    content: `### 9.1 Alur Bisnis Pembiayaan & Distribusi Profit

Aplikasi harus memastikan aliran sirkulasi dana kredit dihitung secara transparan:
1.  **Harga OTR** dikurangi **Diskon** menghasilkan **Harga OTR Bersih** untuk konsumen.
2.  **Uang Muka (DP Nominal)** dibayar konsumen ke dealer.
3.  **Pokok Hutang (PH)** dibiayai oleh leasing ke dealer sebesar: \`Harga OTR Bersih - DP Bersih\`.
4.  Leasing mentransfer dana PH ke Dealer setelah dipotong biaya administrasi, provisi, dan asuransi (bila didepositokan), lalu ditambah **Bonus Leasing (Refund Rate)** sebagai insentif dealer.
5.  Dealer menerima dana tersebut, mengakumulasi dengan **Margin OTR Base** dan **Subsidi Pabrikan**, dikurangi **Diskon Konsumen**, menghasilkan **Gross Profit Cabang**.
6.  **Komisi Sales** dipotong otomatis sebesar 10% dari Gross Profit sebelum dicatat sebagai **Net Profit Dealer**.`
  },
  {
    id: 'use-case',
    title: '10. Use Case',
    category: 'Functional & Tech',
    content: `### 10.1 Spesifikasi Use Case Utama

#### Use Case UC-01: Melakukan Simulasi Profit Penjualan
*   **Aktor Utama:** Sales Executive
*   **Kondisi Awal (Pre-condition):** Sales telah login dan sistem memuat parameter rate leasing terupdate.
*   **Alur Utama:**
    1.  Sales memilih model kendaraan (Innova Hybrid, Avanza, dll).
    2.  Sales menginput nominal DP, diskon, asuransi, dan tenor.
    3.  Kalkulator memproses data dalam <200ms.
    4.  Sistem menyajikan rincian cicilan nasabah beserta estimasi Net Profit Dealer.
*   **Kondisi Akhir:** Draf simulasi tersimpan di database lokal.

#### Use Case UC-02: Memproses Approval Diskon Khusus
*   **Aktor Utama:** Branch Manager
*   **Kondisi Awal:** Simulasi sales berstatus "Pending Approval" karena diskon melebihi limit standar.
*   **Alur Utama:**
    1.  Manager membuka halaman dasbor approval.
    2.  Sistem menampilkan rincian kerugian / pengurangan profit jika diskon tersebut disetujui.
    3.  Manager memasukkan komentar evaluasi dan mengeklik tombol "Setujui".
    4.  Status simulasi berubah menjadi "Approved".
*   **Kondisi Akhir:** Riwayat persetujuan terekam permanen dalam audit log.`
  },
  {
    id: 'activity-diagram',
    title: '11. Activity Diagram',
    category: 'Functional & Tech',
    content: `### 11.1 Deskripsi Tekstual Alur Aktivitas Kalkulasi (Activity Diagram)

1.  **Sistem:** Memulai form input simulasi.
2.  **Sales:** Memasukkan OTR Mobil, DP %, Tenor, & Diskon.
3.  **Sistem:** Mendeteksi event perubahan input (on-change).
4.  **Sistem:** Mengambil parameter leasing (Admin, Provisi, Rate Tenor).
5.  **Sistem:** Menjalankan kalkulasi paralel:
    *   Menghitung Pokok Hutang & Bunga Leasing.
    *   Menghitung Biaya Administrasi, Provisi, & Asuransi.
    *   Menghitung Margin Base Dealer, Bonus Leasing, & Subsidi.
6.  **Sistem:** Mengurangi total pendapatan dealer dengan diskon sales untuk mencari Gross Profit.
7.  **Sistem:** Memotong Komisi Sales (10%) untuk menghasilkan Net Profit.
8.  **Sistem:** Menentukan warna Profit Meter (Hijau jika profit >= 1.5% OTR, Kuning jika 0.5% - 1.5%, Merah jika < 0.5% atau rugi).
9.  **Sistem:** Menyajikan output ke layar secara realtime.`
  },
  {
    id: 'sequence-diagram',
    title: '12. Sequence Diagram',
    category: 'Functional & Tech',
    content: `### 12.1 Diagram Urutan Pemanggilan Objek (Sequence Diagram)

\`\`\`
[Sales UI]           [Engine.ts]         [LocalStorage]         [Approval Service]
    │                     │                     │                        │
    │──1. Input data─────►│                     │                        │
    │   (OTR, Disc, DP)   │                     │                        │
    │                     │──2. Hitung Profit──►│                        │
    │                     │     & BEP           │                        │
    │◄─3. Kirim Hasil─────│                     │                        │
    │   & Meter State     │                     │                        │
    │                     │                     │                        │
    │──4. Simpan Draft─────────────────────────►│                        │
    │                                           │                        │
    │──5. Kirim Request Approval (Diskon > Limit)───────────────────────►│
    │                                                                    │──6. Alert BM
    │◄─7. Update Status "Pending" ───────────────────────────────────────│
\`\`\``
  },
  {
    id: 'erd',
    title: '13. ERD (Entity Relationship Diagram)',
    category: 'Database & API',
    content: `### 13.1 Skema Relasi Entitas Database (ERD)

Sistem terdiri dari 7 Entitas utama yang saling berelasi secara logis:

1.  **Branches (Cabang):** Menyimpan data fisik lokasi dealer.
    *   *Relation:* 1 Branch has many Users (1:N), 1 Branch has many Simulations (1:N).
2.  **Users (Pengguna):** Menyimpan profil staf dan hak akses peran (Role).
    *   *Relation:* 1 User belongs to 1 Branch (1:1), 1 User creates many Simulations (1:N).
3.  **VehicleModels (Parameter Model):** Parameter OTR, Base Margin, dan Limit Diskon unit kendaraan.
    *   *Relation:* 1 Model belongs to many Simulations (1:N).
4.  **LeasingParameters (Parameter Leasing):** Suku bunga, provisi, asuransi, dan fee per leasing.
    *   *Relation:* 1 Leasing belongs to many Simulations (1:N).
5.  **Simulations (Transaksi Simulasi):** Log transaksi input dan hasil perhitungan profit.
    *   *Relation:* 1 Simulation belongs to 1 Branch, 1 Model, 1 Leasing. 1 Simulation has 1 Approval Request (1:1).
6.  **ApprovalRequests (Pengajuan Diskon):** Manajemen alur izin diskon khusus di luar sistem.
    *   *Relation:* Belong to 1 Simulation, reviewed by 1 User (Manager).
7.  **AuditLogs (Log Audit):** Rekaman jejak sistem yang tidak dapat diubah (immutable).`
  },
  {
    id: 'database-schema',
    title: '14. Database Schema',
    category: 'Database & API',
    content: `### 14.1 Struktur Skema DDL Database (PostgreSQL)

\`\`\`sql
-- 1. Tabel Cabang
CREATE TABLE branches (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    city VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabel Pengguna
CREATE TABLE users (
    id VARCHAR(50) PRIMARY KEY,
    branch_id VARCHAR(50) REFERENCES branches(id),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    role VARCHAR(30) CHECK (role IN ('Branch Manager', 'Sales')),
    status VARCHAR(20) DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabel Model Kendaraan (Parameter Dealer)
CREATE TABLE vehicle_models (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    otr_price NUMERIC(15, 2) NOT NULL,
    base_margin_rate NUMERIC(5, 4) NOT NULL,
    max_standard_discount_rate NUMERIC(5, 4) NOT NULL,
    special_subsidy NUMERIC(15, 2) DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE
);

-- 4. Tabel Parameter Leasing (Konfigurasi Sistem)
CREATE TABLE leasing_parameters (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    admin_fee_base NUMERIC(15, 2) NOT NULL,
    provision_rate NUMERIC(5, 4) NOT NULL,
    insurance_all_risk_rate NUMERIC(5, 4) NOT NULL,
    insurance_tlo_rate NUMERIC(5, 4) NOT NULL,
    rates_json JSONB NOT NULL, -- Menyimpan suku bunga tenor 12, 24, 36, 48, 60
    bonus_rate NUMERIC(5, 4) NOT NULL,
    cashback_flat NUMERIC(15, 2) NOT NULL
);

-- 5. Tabel Simulasi Penjualan
CREATE TABLE simulations (
    id VARCHAR(50) PRIMARY KEY,
    branch_id VARCHAR(50) REFERENCES branches(id),
    vehicle_model_id VARCHAR(50) REFERENCES vehicle_models(id),
    leasing_id VARCHAR(50) REFERENCES leasing_parameters(id),
    sales_id VARCHAR(50) REFERENCES users(id),
    customer_name VARCHAR(100) NOT NULL,
    otr_input NUMERIC(15, 2) NOT NULL,
    discount_input NUMERIC(15, 2) NOT NULL,
    dp_percentage NUMERIC(5, 2) NOT NULL,
    tenor INT NOT NULL,
    insurance_type VARCHAR(20) CHECK (insurance_type IN ('AllRisk', 'TLO', 'Kombinasi')),
    net_dealer_profit NUMERIC(15, 2) NOT NULL,
    sales_commission NUMERIC(15, 2) NOT NULL,
    status VARCHAR(30) DEFAULT 'Draft',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\``
  },
  {
    id: 'api-list',
    title: '15. API List',
    category: 'Database & API',
    content: `### 15.1 Daftar Endpoint API Restful

| No | Method | Endpoint | Deskripsi | Autentikasi |
| :--- | :--- | :--- | :--- | :--- |
| 1 | \`POST\` | \`/api/v1/auth/login\` | Autentikasi pengguna berdasarkan email & pass | Public |
| 2 | \`GET\` | \`/api/v1/simulations\` | Mengambil seluruh riwayat simulasi sesuai hak cabang | JWT Token |
| 3 | \`POST\` | \`/api/v1/simulations\` | Membuat transaksi draf simulasi baru | JWT Token |
| 4 | \`GET\` | \`/api/v1/simulations/:id\` | Mengambil rincian perhitungan simulasi | JWT Token |
| 5 | \`POST\` | \`/api/v1/approvals/request\` | Mengirimkan draf simulasi untuk divalidasi manager | JWT Token |
| 6 | \`PUT\` | \`/api/v1/approvals/:id/action\` | Melakukan tindakan Approve atau Reject diskon | JWT (Manager/BM) |
| 7 | \`GET\` | \`/api/v1/parameters/leasing\` | Mengambil konfigurasi rate leasing terupdate | JWT Token |
| 8 | \`PUT\` | \`/api/v1/parameters/leasing/:id\` | Memperbarui nominal admin fee, asuransi, rate flat | JWT (Branch Manager) |`
  },
  {
    id: 'api-request-response',
    title: '16. API Request Response',
    category: 'Database & API',
    content: `### 16.1 Contoh Struktur JSON Payload

#### POST /api/v1/simulations (Request)
\`\`\`json
{
  "customerName": "Budi Santoso",
  "vehicleModelId": "VM-001",
  "branchId": "BR-001",
  "leasingId": "L-001",
  "otr": 275000000,
  "discount": 15000000,
  "dpPercentage": 20,
  "tenor": 36,
  "insuranceType": "AllRisk",
  "additionalAdmin": 0
}
\`\`\`

#### POST /api/v1/simulations (Response Sukses)
\`\`\`json
{
  "success": true,
  "data": {
    "simulationId": "SIM-2026-9901",
    "customerName": "Budi Santoso",
    "hargaSetelahDiscount": 260000000,
    "dpNominal": 55000000,
    "pokokHutang": 205000000,
    "cicilanBulanan": 6631800,
    "netDealerProfit": 12150000,
    "salesCommission": 1350000,
    "status": "Draft",
    "isLoss": false
  }
}
\`\`\``
  },
  {
    id: 'validation-rule',
    title: '17. Validation Rule',
    category: 'Database & API',
    content: `### 17.1 Aturan Validasi Ketat Formulir Input

1.  **Harga OTR (On the Road):**
    *   *Kriteria:* Wajib diisi, tipe angka positif. Tidak boleh kurang dari Rp 50.000.000.
2.  **Uang Muka (Down Payment):**
    *   *Kriteria:* Tipe angka persentase. Minimal **15%** (sesuai regulasi Bank Indonesia & OJK untuk pembiayaan kendaraan bermotor roda empat non-hijau), maksimal **90%**.
3.  **Nominal Diskon:**
    *   *Kriteria:* Tidak boleh negatif. Jika nominal melebihi batas limit \`maxStandardDiscountRate\` dari OTR model, form simulasi terkunci dari opsi ekspor dan berstatus *Pending Approval*.
4.  **Tenor (Durasi Cicilan):**
    *   *Kriteria:* Hanya menerima pilihan tetap: 12, 24, 36, 48, dan 60 bulan.`
  },
  {
    id: 'formula-perhitungan',
    title: '18. Formula Perhitungan',
    category: 'Database & API',
    content: `### 18.1 Daftar Rumus Matematika Keuangan Sistem

1.  **Harga Netto (Setelah Diskon):**
    $$OTR_{net} = OTR - Discount$$
2.  **DP Nominal Konsumen:**
    $$DP_{nominal} = OTR \\times \\frac{DP\\%}{100}$$
3.  **Pokok Hutang Pembiayaan (PH):**
    $$PH = OTR_{net} - (DP_{nominal} - Discount) = OTR - DP_{nominal}$$
4.  **Bunga Flat Per Tahun (p.a):**
    $$Bunga_{total} = PH \\times Rate_{flat} \\times \\frac{Tenor}{12}$$
5.  **Cicilan Bulanan (Bulanan):**
    $$Cicilan = \\frac{PH + Bunga_{total}}{Tenor}$$
6.  **Biaya Asuransi Otomotif:**
    $$Asuransi = OTR \\times Rate_{asuransi} \\times \\frac{Tenor}{12}$$
7.  **Biaya Provisi:**
    $$Provisi = PH \\times Rate_{provisi}$$
8.  **Bonus Refund Suku Bunga Leasing:**
    $$Bonus_{leasing} = (PH \\times Rate_{bonus\\_leasing}) + Cashback_{flat}$$
9.  **Gross Profit Dealer Per Unit:**
    $$Profit_{gross} = Margin_{base} + Subsidi_{pabrikan} + Bonus_{leasing} - Discount$$
10. **Komisi Sales Bersih:**
    $$Komisi = Profit_{gross} \\times 10\\% \\quad (\\text{Jika } Profit_{gross} > 0)$$
11. **Profit Bersih Dealer:**
    $$Profit_{net} = Profit_{gross} - Komisi$$`
  },
  {
    id: 'permission-matrix',
    title: '19. Permission Matrix',
    category: 'Database & API',
    content: `### 19.1 Matriks Otoritas Pengguna Terhadap Fitur

| Fitur / Menu | Sales | Branch Manager |
| :--- | :---: | :---: |
| Buat Simulasi & Draft | ✔ | ✔ |
| Lihat Komisi Pribadi | ✔ | ✔ |
| Ajukan Approval Diskon | ✔ | ✘ |
| Lihat Profit Total Cabang | ✘ | ✔ |
| Approve Diskon (BM Limit)| ✘ | ✔ |
| Edit Parameter Leasing | ✘ | ✔ |
| Tambah Model & Cabang | ✘ | ✔ |
| Lihat Laporan Lintas Cabang| ✘ | ✔ |`
  },
  {
    id: 'dashboard-design',
    title: '20. Dashboard Design',
    category: 'Database & API',
    content: `### 20.1 Konsep Dasbor Bisnis Enterprise

Dasbor didesain menggunakan skema grid modern dan intuitif yang terbagi menjadi 3 baris utama:

1.  **Baris 1: KPI Summary Cards (4 Kolom)**
    *   **Volume SPK:** Angka akumulasi draf simulasi yang ditutup (Closed) bulan ini.
    *   **Net Profit Cabang:** Total keuntungan kumulatif dealer (terpangkas diskon).
    *   **Rata-rata Profit Per Unit:** Indikator kesehatan penjualan (target > Rp 15 Juta/unit).
    *   **Antrean Approval:** Badge merah berisi angka pengajuan diskon aktif yang butuh tindak lanjut segera.
2.  **Baris 2: Data Visualizer (2 Kolom)**
    *   **Grafik Performa Bulanan:** Perbandingan target profit vs realisasi profit bersih dealer.
    *   **Leasing Share Pie-Chart:** Distribusi volume kredit berdasarkan mitra leasing (BCA Fin, ACC, Adira, MUF) untuk evaluasi kemitraan.
3.  **Baris 3: Aktivitas Terbaru & Antrean**
    *   Tabel interaktif pengajuan diskon khusus yang menampilkan nama sales, tipe unit, nilai discount, dan tombol aksi cepat.`
  },
  {
    id: 'ui-component',
    title: '21. UI Component',
    category: 'Database & API',
    content: `### 21.1 Komponen Antarmuka Reusable (UI Library)

*   **ProfitMeter (Dynamic Gauge):** Komponen visual setengah lingkaran (gauge) yang bergerak secara real-time dari warna merah (kerugian), kuning (profit tipis < 1.5% OTR), hingga hijau tua (profit tebal >= 1.5% OTR).
*   **ApprovalBadge:** Komponen status kecil dengan warna responsif:
    *   \`Draft\`: Abu-abu
    *   \`Pending Approval\`: Orange berkedip (pulsing animate)
    *   \`Approved\`: Hijau emerald
    *   \`Rejected\`: Merah rose
*   **FormulaExplainer Accordion:** Komponen bantuan yang ketika diklik menjelaskan asal-usul angka biaya provisi, admin, dan asuransi secara transparan agar sales dapat menjelaskan ulang ke konsumen dengan percaya diri.`
  },
  {
    id: 'edge-case',
    title: '22. Edge Case',
    category: 'Operations & Quality',
    content: `### 22.1 Skenario Kasus Batas (Edge Cases)

1.  **Diskon Melebihi DP Nominal Konsumen:**
    *   *Masalah:* Jika diskon Rp 20 Juta sedangkan DP Nominal 15% OTR hanya Rp 15 Juta.
    *   *Solusi Sistem:* DP Bayar konsumen menjadi negatif. Sistem wajib mengunci transaksi dan mengubah status menjadi "Eror: Diskon Melebihi DP Nominal, Harap Naikkan Persentase DP".
2.  **Tenor Di Luar Standar (Kustom):**
    *   *Masalah:* Konsumen meminta tenor ganjil seperti 15 bulan.
    *   *Solusi Sistem:* Aplikasi hanya mengizinkan kelipatan 12 bulan (1-5 tahun) sesuai standar kontrak leasing Indonesia. Input di luar itu ditolak otomatis di tingkat form validation.
3.  **Perubahan Harga OTR Mendadak Tengah Bulan:**
    *   *Masalah:* ATPM menaikkan OTR di tanggal 15, sementara sales sudah membuat draf penawaran di tanggal 10.
    *   *Solusi Sistem:* Draf lama dikunci dengan badge "Expired: OTR Updated". Sales wajib menekan tombol "Sinkronisasi Ulang OTR" untuk memperbarui kalkulasi.`
  },
  {
    id: 'error-handling',
    title: '23. Error Handling',
    category: 'Operations & Quality',
    content: `### 23.1 Strategi Penanganan Eror & Pemulihan Sistem

*   **Validasi Formulir Instan:** Tampilan error-message berwarna merah di bawah kolom input spesifik (misal: "Minimal uang muka pembiayaan adalah 15%").
*   **Koneksi Terputus (Offline Fallback):** Ketika mendeteksi kegagalan sinkronisasi dengan server database cloud, sistem beralih ke local mode secara senyap (silent transition) dan memicu toaster notifikasi: *"Anda bekerja dalam mode offline. Simulasi disimpan aman di memori lokal smartphone Anda."*
*   **Pencegahan Eror Pembagian Nol:** Memastikan variabel pembagi seperti tenor memiliki validasi \`if (tenor <= 0) return 0\` guna menghindari crash layar blank putih.`
  },
  {
    id: 'notification',
    title: '24. Notification',
    category: 'Operations & Quality',
    content: `### 24.1 Desain Notifikasi & Sistem Pengingat

*   **WhatsApp Share Template:** Teks penawaran yang di-generate otomatis terformat rapi menggunakan sintaks markdown tebal (\`*\`) agar saat ditempel ke WhatsApp terlihat profesional.
*   **In-App Approval Push:** Ketika sales menekan "Ajukan Approval", server mengirimkan sinyal notifikasi instan (menggunakan polling/SSE) ke akun manager yang aktif berupa badge berkedip dan suara lonceng halus.
*   **Daily Digest Email:** Mengirimkan ringkasan daftar simulasi berstatus pending yang belum ditindaklanjuti oleh manager setiap jam 17:00 sore.`
  },
  {
    id: 'audit-system',
    title: '25. Audit System',
    category: 'Operations & Quality',
    content: `### 25.1 Mekanisme Pelacakan Audit Mutlak

Setiap kali simulasi mengalami siklus hidup (perubahan status, persetujuan diskon, pembaruan parameter leasing oleh admin), sistem wajib menulis rekaman ke tabel \`audit_logs\`:

*   **Atribut Log:** \`log_id\`, \`timestamp\`, \`actor_name\`, \`actor_role\`, \`action_type\` (CREATE, UPDATE, APPROVE, REJECT), \`target_id\` (Simulation ID/Leasing ID), dan \`changes_payload\` (menyimpan data lama vs data baru dalam bentuk teks JSON).
*   **Sifat Log:** Bersifat *Append-Only* (hanya bisa ditambah, tidak ada fitur edit atau hapus untuk record ini demi keandalan audit di mata eksternal auditor keuangan).`
  },
  {
    id: 'logging',
    title: '26. Logging',
    category: 'Operations & Quality',
    content: `### 26.1 Standar Logger Terstruktur Aplikasi

Sistem menggunakan format logger JSON terstruktur (Winston/Pino standard) untuk memudahkan pembacaan log oleh tim DevOps melalui ElasticSearch/CloudWatch:

\`\`\`json
{
  "level": "INFO",
  "timestamp": "2026-07-06T19:22:00Z",
  "context": "SIMULATION_CALCULATED",
  "message": "Sales Ricky Nurmansyah calculated simulation for Avanza OTR 275,000,000 with discount 15,000,000",
  "meta": {
    "sales_id": "USR-401",
    "profit_net": 12150000,
    "leasing_partner": "ACC",
    "is_loss": false
  }
}
\`\`\``
  },
  {
    id: 'security',
    title: '27. Security',
    category: 'Operations & Quality',
    content: `### 27.1 Keamanan Informasi & Enkripsi Data

1.  **Enkripsi Data Sensitif:** Semua data keuangan, margin kotor cabang, dan skema cashback leasing wajib dienkripsi saat transit menggunakan protokol HTTPS TLS 1.3, dan data rahasia leasing dienkripsi saat disimpan menggunakan algoritma AES-256.
2.  **Proteksi Kebocoran Client-side:** Angka margin dealer dasar dan formula refund rate leasing **tidak boleh** dimuat sebagai teks mentah di source-code klien. Kalkulasi murni dilakukan di server-side, atau jika terpaksa di klien, harus disandikan dengan logika build tersembunyi.
3.  **Pencegahan OWASP Top 10:** Proteksi ketat terhadap SQL Injection dengan ORM prepared-statements (Drizzle), XSS protection di React templates, dan CSRF token validation.`
  },
  {
    id: 'future-development',
    title: '28. Future Development',
    category: 'Operations & Quality',
    content: `### 28.1 Rencana Pengembangan Rilis Berikutnya

*   **Fase 2 - AI Predictive Underwriting:** Menggunakan Gemini AI untuk menganalisis risiko kredit nasabah berdasarkan profil pekerjaan dan rasio hutang, lalu merekomendasikan probabilitas lolos analis leasing (Low/Medium/High Risk).
*   **Fase 3 - OCR STNK & KTP Scanner:** Sales cukup memfoto KTP nasabah untuk otomatis mengisi form nama, alamat, usia, guna mempercepat inisiasi draf SPK.
*   **Fase 4 - Direct DMS & Leasing Integration:** Integrasi langsung via API web-service ke sistem internal ATPM Toyota/Daihatsu (DMS) dan sistem pengajuan kredit online ACC/BCA Finance.`
  },
  {
    id: 'acceptance-criteria',
    title: '29. Acceptance Criteria',
    category: 'Operations & Quality',
    content: `### 29.1 Kriteria Keberterimaan Fungsional (BDD Format)

#### Skenario 1: Sales Menghitung Simulasi Normal dengan Diskon Aman
*   **GIVEN** Sales Executive berada di halaman simulasi dan memilih "Avanza OTR 275.000.000".
*   **WHEN** Sales menginput DP 20%, Tenor 36 bulan, asuransi "AllRisk", dan Diskon Rp 10.000.000 (di bawah batas limit Rp 13.750.000).
*   **THEN** Sistem menampilkan cicilan per bulan Rp 6.631.800 dan Profit Meter berwarna HIJAU.
*   **AND** Tombol "Simpan & Cetak Penawaran" AKTIF dan dapat diunduh langsung.

#### Skenario 2: Sales Memaksa Diskon Melebihi Limit
*   **GIVEN** Sales memasukkan "Avanza OTR 275.000.000".
*   **WHEN** Sales menginput Diskon Rp 20.000.000 (melebihi limit aman Rp 13.750.000).
*   **THEN** Sistem menampilkan Profit Meter berwarna MERAH (Rugi/Profit Terlalu Rendah).
*   **AND** Tombol "Simpan & Cetak Penawaran" DINONAKTIFKAN, digantikan tombol "Ajukan Approval Diskon ke Manager".`
  },
  {
    id: 'test-scenario',
    title: '30. Test Scenario',
    category: 'Operations & Quality',
    content: `### 30.1 Skenario Pengujian Mutu (QA Plan)

1.  **Uji Presisi Matematika (Mathematical Integrity Test):** Membandingkan manual excel milik tim finance senior dengan output coding kalkulator untuk 50 kombinasi tenor, leasing, asuransi, dan diskon. Hasil selisih pembulatan wajib Rp 0,- (Zero-tolerance difference).
2.  **Uji Stres Validasi DP (Down Payment Stress Test):** Mencoba menginput angka DP 5%, 10%, 14.9%, dan memverifikasi bahwa tombol hitung terblokir dengan pesan peringatan regulasi OJK minimal 15%.
3.  **Uji Pemulihan Offline (Offline Resiliency Test):** Mematikan koneksi wifi/data seluler di tengah-tengah pengisian form simulasi, menyimpan draf, lalu menyalakan wifi kembali untuk memverifikasi draf sukses disinkronkan ke cloud.`
  },
  {
    id: 'technical-recommendation',
    title: '31. Technical Recommendation',
    category: 'Operations & Quality',
    content: `### 31.1 Rekomendasi Tumpukan Teknologi (Tech Stack)

*   **Frontend SPA:** React 19 dengan TypeScript untuk menjamin kenyamanan developer dan tipe data yang aman (type-safe).
*   **CSS Utility:** Tailwind CSS v4 untuk performa rendering antarmuka yang ultra-cepat, responsif, dan layout modern yang bersih.
*   **Build Tool:** Vite untuk kecepatan bundling harian dan integrasi HMR yang efisien.
*   **Database Relasional:** PostgreSQL (di-hosting via Cloud SQL) dikombinasikan dengan Drizzle ORM untuk manajemen schema migrations yang andal.
*   **State Management:** React Context API + LocalStorage untuk penanganan draf simulasi offline.`
  },
  {
    id: 'folder-structure',
    title: '32. Folder Structure',
    category: 'Operations & Quality',
    content: `### 32.1 Struktur Folder Monolitik Bersih

\`\`\`
/smart-sales-profit-simulator
├── /src
│   ├── /components         # Komponen UI Reusable (ProfitMeter, Alert, Form)
│   ├── /config             # Parameter Dealer & Konfigurasi Leasing
│   ├── /engine             # Formula Matematika & Validasi Kredit (engine.ts)
│   ├── /db                 # Schema Database & Drizzle migrations
│   ├── App.tsx             # Main Layout & Router
│   ├── types.ts            # Type Definitions Global
│   ├── main.tsx            # Entry Point React
│   └── index.css           # Global Styling Tailwind CSS
├── package.json            # Daftar Dependensi
└── vite.config.ts          # Konfigurasi Vite
\`\`\``
  },
  {
    id: 'development-roadmap',
    title: '33. Development Roadmap',
    category: 'Operations & Quality',
    content: `### 33.1 Linimasa Implementasi (12 Minggu)

*   **Minggu 1 - 3: Inisiasi & Setup Database (Fase 1)**
    *   Setup repository, instalasi React/TypeScript, desain ERD, migrasi skema tabel DDL, penyusunan boilerplate API.
*   **Minggu 4 - 6: Mesin Kalkulasi & Simulasi Core (Fase 2)**
    *   Implementasi full engine perhitungan kredit di \`engine.ts\`, pembuatan UI input simulator kredit responsif, integrasi draf simpan lokal offline.
*   **Minggu 7 - 9: Sistem Approval & Dasbor BM (Fase 3)**
    *   Pembuatan modul dasbor ringkasan KPI eksekutif, pembuatan alur pengajuan diskon sales dan dasbor persetujuan real-time manager.
*   **Minggu 10 - 12: Cetak Dokumen, Pengujian, & Launch (Fase 4)**
    *   Integrasi ekspor penawaran PDF/Excel, uji coba matematis dengan tim finance, penetrasi uji keamanan OWASP, rilis resmi PWA.`
  }
];
