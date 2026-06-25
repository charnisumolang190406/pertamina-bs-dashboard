import React, { useState, useEffect, useRef } from 'react';
import * as XLSX from 'xlsx';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, ReferenceLine
} from 'recharts';
import { 
  LayoutDashboard, Calculator, Users, Package, FileSignature, 
  FolderOpen, Bell, UploadCloud, PieChart as PieIcon, TrendingUp, 
  Clock, AlertCircle, FileText, Target, Folder, Laptop, CheckCircle,
  Lock, Mail, LogOut, Plus, Trash2, Key, UserCheck, Eye, EyeOff,
  Calendar, Database, Search, Filter, Shield, Info, Edit, Download, FileCheck, Check, FolderHeart, FileSpreadsheet,
  ChevronLeft, ChevronRight, X
} from 'lucide-react';

// GLOBAL LOCALSTORAGE SETITEM INTERCEPTOR FOR MYSQL SYNC
const originalSetItem = localStorage.setItem;
localStorage.setItem = function(key, value) {
  originalSetItem.apply(this, arguments);
  if (key.startsWith('lhd_')) {
    const dbKey = key.replace('lhd_', '');
    let dbKeyMapped = dbKey;
    if (dbKey === 'scm_list') dbKeyMapped = 'scm';
    else if (dbKey === 'mom_list') dbKeyMapped = 'mom';
    else if (dbKey === 'hc_mutations') dbKeyMapped = 'hc_mutations';
    else if (dbKey === 'hc_tad') dbKeyMapped = 'hc_tad';
    else if (dbKey === 'hc_retired') dbKeyMapped = 'hc_retired';
    else if (dbKey === 'alat_berat_list') dbKeyMapped = 'alat_berat';
    else if (dbKey === 'perbaikan_list') dbKeyMapped = 'perbaikan';
    else if (dbKey === 'lembur_tad_list') dbKeyMapped = 'lembur_tad';
    else if (dbKey === 'budget_details_list') dbKeyMapped = 'budget_details';
    else if (dbKey === 'stok_list') dbKeyMapped = 'stok';
    else if (dbKey === 'arsip_list') dbKeyMapped = 'arsip';
    else if (dbKey === 'asset_list') dbKeyMapped = 'assets';
    else if (dbKey === 'upload_archive') dbKeyMapped = 'upload_archive';
    else if (dbKey === 'users') dbKeyMapped = 'users';
    else if (dbKey === 'calendar_events') dbKeyMapped = 'calendar_events';
    else if (dbKey === 'karyawan_list') dbKeyMapped = 'karyawan';
    else return; // Ignore other keys like lhd_current_user

    const apiPath = window.location.origin + '/api.php';
    try {
      const parsedData = JSON.parse(value);
      fetch(apiPath, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: dbKeyMapped, data: parsedData })
      })
      .then(res => res.json())
      .then(resData => console.log("MySQL sync success:", dbKeyMapped, resData))
      .catch(err => console.warn("MySQL sync failed (offline/local mode):", dbKeyMapped, err));
    } catch (e) {
      console.warn("MySQL sync payload parsing error:", e);
    }
  }
};

// STANDARISASI WARNA PERTAMINA
const PERTAMINA_BLUE = '#00529C';
const PERTAMINA_GREEN = '#8DC63F';
const PERTAMINA_RED = '#E52B2D';
const YELLOW_WARNING = '#F59E0B';

// Default IT Admin, Manager, and Section Admin accounts
const DEFAULT_USERS = [
  {
    username: 'admin@lahendong.local',
    password: 'adminLHD2026!',
    role: 'Admin',
    fullName: 'System Developer Admin (Global)',
    initials: 'SA'
  },
  {
    username: 'rinson@lahendong.local',
    password: 'rinsonLHD2026!',
    role: 'Manager Business Support',
    fullName: 'Pak Rinson G.',
    initials: 'RG'
  },
  {
    username: 'viewer@lahendong.local',
    password: 'viewerLHD2026!',
    role: 'Manager Business Support',
    fullName: 'Pak Rinson G. (Legacy)',
    initials: 'RG'
  },
  {
    username: 'budget@lahendong.local',
    password: 'budgetLHD2026!',
    role: 'Admin Bisnis Planning and Budgeting',
    fullName: 'Admin Budgeting',
    initials: 'AB'
  },
  {
    username: 'hc@lahendong.local',
    password: 'hcLHD2026!',
    role: 'Admin HC',
    fullName: 'Admin Human Capital',
    initials: 'AH'
  },
  {
    username: 'scm@lahendong.local',
    password: 'scmLHD2026!',
    role: 'Admin SCM',
    fullName: 'Admin SCM & Kontrak',
    initials: 'AS'
  },
  {
    username: 'logistik@lahendong.local',
    password: 'logistikLHD2026!',
    role: 'Admin Logistik',
    fullName: 'Admin Logistik & Material',
    initials: 'AL'
  },
  {
    username: 'it@lahendong.local',
    password: 'itLHD2026!',
    role: 'Admin IT Asset',
    fullName: 'Admin IT Asset',
    initials: 'AI'
  }
];

// MENU SIDEBAR
const navItems = [
  { id: 'view-main', title: 'Main Dashboard Executive', label: 'Main Dashboard', icon: LayoutDashboard },
  { id: 'view-budget', title: 'Budgeting & RJPP (ABI/ABO)', label: 'Budget (ABI/ABO)', icon: Calculator },
  { id: 'view-hc', title: 'Human Capital & Demografi', label: 'Human Capital', icon: Users },
  { id: 'view-logistik', title: 'Logistik & Valuasi Material', label: 'Logistik & Material', icon: Package },
  { id: 'view-scm', title: 'SCM & Kontrak Vendor', label: 'SCM & Kontrak', icon: FileSignature },
  { id: 'view-arsip', title: 'Arsip Dokumen Kantor', label: 'Arsip Dokumen', icon: FolderOpen },
  { id: 'view-it-asset', title: 'IT Asset PGE Lahendong', label: 'IT Asset', icon: Laptop }
];

// MOCK DATA GRAFIK
const lemburData = [
  { name: 'Jan 25', value: 544 },
  { name: 'Feb 25', value: 408 },
  { name: 'Mar 25', value: 482 },
  { name: 'Apr 25', value: 405 },
  { name: 'Mei 25', value: 339 },
  { name: 'Jun 25', value: 491 },
  { name: 'Jul 25', value: 442 },
  { name: 'Agst 25', value: 408 },
  { name: 'Sep 25', value: 515 },
  { name: 'Okt 25', value: 524 },
  { name: 'Nov 25', value: 414 },
  { name: 'Des 25', value: 465 },
  { name: 'Jan 26', value: 350 },
  { name: 'Feb 26', value: 332 },
  { name: 'Mar 26', value: 268 },
  { name: 'Apr 26', value: 288 }
];

const donutData = [
  { name: 'Maintenance', value: 45, color: PERTAMINA_BLUE },
  { name: 'Operation', value: 30, color: PERTAMINA_GREEN },
  { name: 'HSSE', value: 15, color: PERTAMINA_RED },
  { name: 'Bus. Support', value: 10, color: YELLOW_WARNING },
];

// INITIAL CALENDAR EVENTS DATA
const initialCalendarEvents = [
  { id: 1, title: 'Rapat RKAP & ABI 2027', date: '2026-06-28', category: 'BS', description: 'Pembahasan rencana anggaran ABI 2027 bersama divisi MTC.' },
  { id: 2, title: 'Review Kontrak Driver Operasional', date: '2026-06-30', category: 'SCM', description: 'Review progress kontrak PT Kawanua Multi Mandiri.' },
  { id: 3, title: 'Mutasi & Promosi Tahap I', date: '2026-07-02', category: 'HC', description: 'Ploting karyawan mutasi di Area Lahendong.' },
  { id: 4, title: 'Stock Opname Semesteran', date: '2026-07-05', category: 'LOG', description: 'Pengecekan fisik material di gudang utama.' },
  { id: 5, title: 'Server Maintenance & Update', date: '2026-07-10', category: 'IT', description: 'Rutinitas backup database dan update patches server lokal.' }
];

// MOCK DATA MOM AWAL
const initialMomData = [
  { id: 1, fungsi: 'MTC', isu: 'Turn Around Unit 5&6', tindak_lanjut: 'KOM di W2 Juli (Logistik Support)', status: 'On Progress', statusColor: 'bg-yellow-100 text-yellow-800' },
  { id: 2, fungsi: 'BS', isu: 'Pengajuan ABI 2027', tindak_lanjut: 'Menunggu input MTC & HSSE', status: 'Pending Input', statusColor: 'bg-red-100 text-red-800' },
  { id: 3, fungsi: 'SCM', isu: 'Fitting Drip Pot', tindak_lanjut: 'Nego vendor selesai, deltime 8 week', status: 'Selesai', statusColor: 'bg-green-100 text-green-800' },
];

// MOCK DATA SCM & KONTRAK AWAL
const initialScmData = [
  {
    id: 1,
    nomor: '012/PGE-LHD/BS/2025',
    nama: 'Penyediaan Jasa Pengemudi Operasional Area Lahendong',
    vendor: 'PT Kawanua Multi Mandiri',
    nilai: 1200000000,
    mulai: '2025-01-01',
    selesai: '2026-12-31',
    progres: 75,
    status: 'Aktif',
    fungsi: 'BS'
  },
  {
    id: 2,
    nomor: '034/PGE-LHD/SCM/2026',
    nama: 'Pengadaan Carbon Steel Pipe 6 Inch Sch 80',
    vendor: 'PT Pertamina Drilling Services Indonesia',
    nilai: 850000000,
    mulai: '2026-02-15',
    selesai: '2026-08-15',
    progres: 40,
    status: 'Aktif',
    fungsi: 'SCM'
  },
  {
    id: 3,
    nomor: '056/PGE-LHD/MTC/2025',
    nama: 'Jasa Pemeliharaan Rutin Turbine & Generator Unit 5 & 6',
    vendor: 'PT Fuji Electric Indonesia',
    nilai: 4500000000,
    mulai: '2025-03-01',
    selesai: '2026-03-01',
    progres: 100,
    status: 'Selesai',
    fungsi: 'MTC'
  },
  {
    id: 4,
    nomor: '078/PGE-LHD/HSSE/2026',
    nama: 'Pekerjaan Pemasangan Fire Hydrant System Gedung Kantor',
    vendor: 'PT Mitra Proteksi Manado',
    nilai: 600000000,
    mulai: '2026-04-01',
    selesai: '2026-10-01',
    progres: 20,
    status: 'Kritis',
    fungsi: 'HSSE'
  },
  {
    id: 5,
    nomor: '089/PGE-LHD/BS/2026',
    nama: 'Sewa Kendaraan Penunjang Operasional PGE Lahendong',
    vendor: 'PT Trans Kawanua Rentcar',
    nilai: 1450000000,
    mulai: '2026-01-01',
    selesai: '2026-12-31',
    progres: 50,
    status: 'Amandemen',
    fungsi: 'BS'
  }
];

// MOCK DATA ARSIP DOKUMEN AWAL
const initialArsipData = [
  {
    id: 1,
    nama: 'Laporan_Bulanan_Fungsi_BS_Mei_2026.pdf',
    kategori: 'Laporan Bulanan',
    fungsi: 'BS',
    tanggal: '2026-06-01',
    keterangan: 'Laporan berkala operasional BS Lahendong',
    ukuran: '4.2 MB'
  },
  {
    id: 2,
    nama: 'Kontrak_Jasa_Driver_Multi_Mandiri_Signed.pdf',
    kategori: 'Kontrak & SCM',
    fungsi: 'BS',
    tanggal: '2025-01-05',
    keterangan: 'Salinan kontrak bertanda tangan digital',
    ukuran: '12.8 MB'
  },
  {
    id: 3,
    nama: 'MOM_KOM_Turn_Around_Unit_5_6.docx',
    kategori: 'MOM Rapat',
    fungsi: 'MTC',
    tanggal: '2026-06-15',
    keterangan: 'Notulen Kick-off Meeting Pekerjaan TA',
    ukuran: '820 KB'
  },
  {
    id: 4,
    nama: 'SOP_HSSE_Evakuasi_Darurat_PGE_LHD_2026.pdf',
    kategori: 'SOP & Regulasi',
    fungsi: 'HSSE',
    tanggal: '2026-01-10',
    keterangan: 'Prosedur keselamatan kerja area Lahendong',
    ukuran: '3.1 MB'
  }
];

// MOCK DATA IT ASSETS AWAL
const initialAssetData = [
  { id: 1, nama: 'Server Utama Cluster 4', kategori: 'Server & Rack', brand: 'HPE ProLiant DL380 Gen10', serial: 'SGH9456XYZ', status: 'Optimal', lokasi: 'Ruang Server Kantor Area' },
  { id: 2, nama: 'PC Operator Control Room Unit 5', kategori: 'Workstation', brand: 'Dell Precision 3660 Tower', serial: 'CN08X23-019', status: 'Optimal', lokasi: 'Control Room PLTP Unit 5' },
  { id: 3, nama: 'Laptop Manager Area', kategori: 'Laptop', brand: 'Lenovo ThinkPad L14 Gen 4', serial: 'PF45A6B7', status: 'Optimal', lokasi: 'Kantor Manager' },
  { id: 4, nama: 'Printer SCM & Kontrak', kategori: 'Printer / MFP', brand: 'Epson L6270 MFP', serial: 'X7Y6001234', status: 'Maintenance', lokasi: 'Ruang Kerja SCM & BS' },
  { id: 5, nama: 'Network Switch Cisco 48-Port', kategori: 'Network Device', brand: 'Cisco Catalyst 9300', serial: 'FOX2520S12T', status: 'Optimal', lokasi: 'Main Rack Room' }
];

// MOCK DATA HUMAN CAPITAL AWAL
const initialHcMutations = [
  { id: 1, bulan: 'Mei 2026', nama: 'Andi Wijaya', jenis: 'Masuk', fungsi: 'MTC / Engineer Area', keterangan: 'Mutasi dari Area Kamojang' },
  { id: 2, bulan: 'Mei 2026', nama: 'Rudi Hermawan', jenis: 'Keluar', fungsi: 'OP / Operator Control Room', keterangan: 'Pensiun Normal' },
  { id: 3, bulan: 'April 2026', nama: 'Siti Rahma', jenis: 'Masuk', fungsi: 'BS / Finance Analyst', keterangan: 'Karyawan Baru Rekrutmen' },
  { id: 4, bulan: 'Maret 2026', nama: 'Ferry K.', jenis: 'Keluar', fungsi: 'SCM / Buyer', keterangan: 'Mutasi ke Kantor Pusat' }
];

const initialTadWorkers = [
  { id: 1, nama: 'Joko Susilo', peran: 'Driver Operasional', vendor: 'PT Kawanua Multi Mandiri', kontrak: '012/PGE-LHD/BS/2025', status: 'Aktif' },
  { id: 2, nama: 'Nancy Pangemanan', peran: 'Admin Support BS', vendor: 'PT Trans Kawanua Rentcar', kontrak: '089/PGE-LHD/BS/2026', status: 'Aktif' },
  { id: 3, nama: 'Tono Sumarjo', peran: 'Security Guard Cluster 4', vendor: 'PT Garda Utama Manado', kontrak: '066/PGE-LHD/HSSE/2025', status: 'Aktif' },
  { id: 4, nama: 'Meike Tumewu', peran: 'Catering Service BS', vendor: 'PT Minahasa Boga Rasa', kontrak: '095/PGE-LHD/BS/2026', status: 'Aktif' }
];

const initialRetiredWorkers = [
  { id: 1, nama: 'Rinson Gultom', jabatan: 'Manager Area Lahendong', tahun: '2026', tanggal: '2026-05-01', keterangan: 'Pensiun Normal' },
  { id: 2, nama: 'Bambang Sudarsono', jabatan: 'Supervisor Maintenance Unit 5', tahun: '2025', tanggal: '2025-11-15', keterangan: 'Pensiun Normal' },
  { id: 3, nama: 'Hanny Lumentut', jabatan: 'Senior Staff SCM & Procurement', tahun: '2024', tanggal: '2024-08-01', keterangan: 'Pensiun Dini' },
  { id: 4, nama: 'Wayan Sastrawan', jabatan: 'Operator Utama Sumur Kluster', tahun: '2024', tanggal: '2024-03-10', keterangan: 'Pensiun Normal' }
];

const initialKaryawanData = [
  { id: 1, npk: '503192', nama: 'Rinson Gultom', gender: 'Pria', jabatan: 'Manager Area Lahendong', fungsi: 'BS', pendidikan: 'S2', tgl_lahir: '1970-05-01', status: 'PWTT', tgl_masuk: '1998-04-01' },
  { id: 2, npk: '504283', nama: 'Bambang Sudarsono', gender: 'Pria', jabatan: 'Supervisor Maintenance Unit 5', fungsi: 'MTC', pendidikan: 'D3', tgl_lahir: '1969-11-15', status: 'PWTT', tgl_masuk: '1995-10-01' },
  { id: 3, npk: '505112', nama: 'Hanny Lumentut', gender: 'Wanita', jabatan: 'Senior Staff SCM & Procurement', fungsi: 'SCM', pendidikan: 'S1', tgl_lahir: '1970-08-01', status: 'Pensiun', tgl_masuk: '1999-06-01' },
  { id: 4, npk: '506004', nama: 'Wayan Sastrawan', gender: 'Pria', jabatan: 'Operator Utama Sumur Kluster', fungsi: 'OP', pendidikan: 'SMA', tgl_lahir: '1968-03-10', status: 'PWTT', tgl_masuk: '1994-02-01' },
  { id: 5, npk: '511002', nama: 'Richard Palilingan', gender: 'Pria', jabatan: 'Sr. Supervisor Operation LHD', fungsi: 'OP', pendidikan: 'S1', tgl_lahir: '1982-03-15', status: 'PWTT', tgl_masuk: '2008-05-01' },
  { id: 6, npk: '512015', nama: 'Theresia Wongkar', gender: 'Wanita', jabatan: 'Supervisor HSSE & Safety Patrol', fungsi: 'HSSE', pendidikan: 'S1', tgl_lahir: '1988-07-22', status: 'PWTT', tgl_masuk: '2012-09-01' },
  { id: 7, npk: '513082', nama: 'Joudy Kumentas', gender: 'Pria', jabatan: 'Senior Engineer Maintenance Steam', fungsi: 'MTC', pendidikan: 'S1', tgl_lahir: '1980-12-01', status: 'PWTT', tgl_masuk: '2009-02-01' },
  { id: 8, npk: '514022', nama: 'Meydi Londa', gender: 'Pria', jabatan: 'Buyer SCM & Logistics Specialist', fungsi: 'SCM', pendidikan: 'S1', tgl_lahir: '1985-05-18', status: 'PWTT', tgl_masuk: '2011-06-01' },
  { id: 9, npk: '515099', nama: 'Christian Rompas', gender: 'Pria', jabatan: 'IT Asset Admin & Developer', fungsi: 'IT', pendidikan: 'S1', tgl_lahir: '1992-09-05', status: 'PWTT', tgl_masuk: '2017-08-01' },
  { id: 10, npk: '516104', nama: 'Ferry Wokas', gender: 'Pria', jabatan: 'Supervisor Finance & Budgeting', fungsi: 'BS', pendidikan: 'S1', tgl_lahir: '1984-11-30', status: 'PWTT', tgl_masuk: '2010-01-01' },
  { id: 11, npk: '517202', nama: 'Angelique Supit', gender: 'Wanita', jabatan: 'HR Specialist & Personnel Clerk', fungsi: 'HC', pendidikan: 'S1', tgl_lahir: '1995-02-28', status: 'PWTT', tgl_masuk: '2019-10-01' },
  { id: 12, npk: '518045', nama: 'Hendra Mambu', gender: 'Pria', jabatan: 'Operator Lapangan Kluster 4', fungsi: 'OP', pendidikan: 'SMA', tgl_lahir: '1990-06-12', status: 'PWTT', tgl_masuk: '2016-03-01' },
  { id: 13, npk: '519118', nama: 'Vanda Lalamentik', gender: 'Wanita', jabatan: 'General Affairs Clerk', fungsi: 'BS', pendidikan: 'D3', tgl_lahir: '1993-04-14', status: 'PWTT', tgl_masuk: '2018-11-01' },
  { id: 14, npk: '520031', nama: 'Geraldy Wowor', gender: 'Pria', jabatan: 'HSSE Officer Safety Patrol', fungsi: 'HSSE', pendidikan: 'S1', tgl_lahir: '1997-10-08', status: 'PWTT', tgl_masuk: '2021-03-01' },
  { id: 15, npk: '521094', nama: 'Priscilia Sumendap', gender: 'Wanita', jabatan: 'Community Development Officer', fungsi: 'BS', pendidikan: 'S1', tgl_lahir: '1999-01-20', status: 'CDO', tgl_masuk: '2022-07-01' },
  { id: 16, npk: '522047', nama: 'Kevin Mandey', gender: 'Pria', jabatan: 'Junior Mechanical Engineer', fungsi: 'MTC', pendidikan: 'S1', tgl_lahir: '2001-08-11', status: 'PWT', tgl_masuk: '2024-02-01' }
];


const initialStokData = [
  { id: 1, nama: 'Pipa Besi Carbon 6 Inch Sch 80', fungsi: 'Maintenance (MTC)', masuk: '+50 Pcs', keluar: '-20 Pcs', saldo: '130 Pcs', status: 'Aman' },
  { id: 2, nama: 'Kabel Power NYY 4x10mm', fungsi: 'IT / Operations (OP)', masuk: '+1,000 m', keluar: '-300 m', saldo: '1,200 m', status: 'Aman' },
  { id: 3, nama: 'Valve Gate 4 Inch ANSI 300', fungsi: 'Maintenance (MTC)', masuk: '+2 Pcs', keluar: '-6 Pcs', saldo: '3 Pcs', status: 'Minimum Stock' },
  { id: 4, nama: 'O-Ring Gasket Kit 2 Inch', fungsi: 'Maintenance (MTC)', masuk: '+15 Set', keluar: '-12 Set', saldo: '18 Set', status: 'Aman' }
];

const initialAlatBeratData = [
  { id: 1, nopol: '-', tahun: '-', jenis: 'CRANE 30T', alokasi: 'LHD-3', merk: 'TADANO', model: 'GR300E-3', stnk: '2027-08-30', pajak: '2026-08-30', kir: '2026-08-13', status: 'AMAN', kondisi: 'Under Maintenance: Sparepart dari UT (piping brake) estimasi ready akhir agustus 2026' },
  { id: 2, nopol: '-', tahun: '-', jenis: 'TMC 10T', alokasi: 'LHD-3', merk: 'TADANO', model: 'TM-ZT1000', stnk: '2027-08-30', pajak: '2026-08-30', kir: '2026-08-13', status: 'AMAN', kondisi: 'Baik' },
  { id: 3, nopol: 'DB 8273 GY', tahun: '-', jenis: 'TMC 3.5T', alokasi: 'LHD-3', merk: 'TADANO', model: 'TM-ZT630', stnk: '2027-08-30', pajak: '2026-08-30', kir: '2026-08-13', status: 'AMAN', kondisi: 'Under Maintenance' },
  { id: 4, nopol: '-', tahun: '-', jenis: 'FORKLIFT 7T', alokasi: 'LHD-2', merk: 'CATERPILLAR', model: 'DP70', stnk: '-', pajak: '-', kir: '-', status: 'AMAN', kondisi: 'Baik' },
  { id: 5, nopol: '-', tahun: '-', jenis: 'FORKLIFT 5T', alokasi: 'LHD-3', merk: 'CATERPILLAR', model: 'DP50', stnk: '-', pajak: '-', kir: '-', status: 'AMAN', kondisi: 'Baik' },
  { id: 6, nopol: '-', tahun: '-', jenis: 'FORKLIFT 4T', alokasi: 'LHD-3', merk: 'CATERPILLAR', model: 'DP40', stnk: '-', pajak: '-', kir: '-', status: 'AMAN', kondisi: 'Baik' },
  { id: 7, nopol: '-', tahun: '-', jenis: 'FORKLIFT 3.5T', alokasi: 'LHD-4', merk: 'CATERPILLAR', model: 'DP35', stnk: '-', pajak: '-', kir: '-', status: 'AMAN', kondisi: 'Baik' },
  { id: 8, nopol: '-', tahun: '-', jenis: 'FORKLIFT 2.5T', alokasi: 'LHD-3', merk: 'CATERPILLAR', model: 'DP25', stnk: '-', pajak: '-', kir: '-', status: 'AMAN', kondisi: 'Baik' }
];

const initialPerbaikanData = [
  { id: 1, lokasi: 'Rumah Dinas No. 12', pekerjaan: 'Perbaikan Atap dan Plafon Bocor', estimasi: 25000000, realisasi: 24500000, status: 'Selesai', keterangan: 'Pekerjaan selesai 100% menggunakan dana rutin LOG' },
  { id: 2, lokasi: 'Gedung Kantor Utama', pekerjaan: 'Pengecatan dan Perbaikan Fasad Depan', estimasi: 45000000, realisasi: 38000000, status: 'On Progress', keterangan: 'Progres fisik 75%, estimasi selesai Juli 2026' },
  { id: 3, lokasi: 'Rumah Dinas No. 5', pekerjaan: 'Renovasi Pagar Keliling', estimasi: 15000000, realisasi: 15000000, status: 'Selesai', keterangan: 'Selesai tepat waktu' },
  { id: 4, lokasi: 'Gedung Kantor SCM', pekerjaan: 'Instalasi AC Cassette 3 PK', estimasi: 18000000, realisasi: 18000000, status: 'Selesai', keterangan: 'AC Ruang Buyer SCM baru' }
];

const initialLemburTadData = [
  { id: 1, nopok: 'M343-250714', nama: 'Abdulrahman Masriento', jabatan: 'Pembantu Wisma/Kantor', fungsi: 'BUSINESS SUPPORT', upah: 4248000, jamLembur: 2.0, lemburVal: 90516, periode: 'Mei 2026' },
  { id: 2, nopok: 'M343-250715', nama: 'Amelia Ibrahim', jabatan: 'Pemuka Wisma/Kantor', fungsi: 'BUSINESS SUPPORT', upah: 4478000, jamLembur: 38.0, lemburVal: 1164996, periode: 'Mei 2026' },
  { id: 3, nopok: 'M343-250700', nama: 'Asep Fudy Juliansyah', jabatan: 'Pembantu Wisma/Kantor', fungsi: 'BUSINESS SUPPORT', upah: 4248000, jamLembur: 58.0, lemburVal: 2624999, periode: 'Mei 2026' },
  { id: 4, nopok: 'M343-250710', nama: 'Erian Dyon Orah', jabatan: 'Pembantu Wisma/Kantor', fungsi: 'BUSINESS SUPPORT', upah: 4320000, jamLembur: 18.0, lemburVal: 762205, periode: 'Mei 2026' },
  { id: 5, nopok: 'M343-250704', nama: 'Grasela Anggreini Rumengan', jabatan: 'Pembantu Wisma/Kantor', fungsi: 'BUSINESS SUPPORT', upah: 4410000, jamLembur: 2.0, lemburVal: 88220, periode: 'Mei 2026' }
];

const initialBudgetDetailsData = [
  { id: 1, fundCent: 'C0211001', name: 'Ops. LHD Overhead', commitItem: '6001006120', text: 'EMPLOYEE TRAVEL EXPE', budget: 780000000, consumed: 214818997, actual: 214818997, available: 565181003, kategori: 'ABO' },
  { id: 2, fundCent: 'C0211002', name: 'Ops. LHD Joint Cost', commitItem: '6000003100', text: 'G&G REGIONAL SURVEY', budget: 39277323, consumed: 29260000, actual: 29260000, available: 10017323, kategori: 'ABO' },
  { id: 3, fundCent: 'C0211002', name: 'Ops. LHD Joint Cost', commitItem: '6001008100', text: 'EMPLOYEE TRAVEL EXPE', budget: 350000000, consumed: 211338746, actual: 188350941, available: 138661254, kategori: 'ABO' },
  { id: 4, fundCent: 'C0211002', name: 'Ops. LHD Joint Cost', commitItem: '6001013210', text: 'PAINTS, OILS, & LABS', budget: 440000000, consumed: 32397000, actual: 32397000, available: 407603000, kategori: 'ABO' },
  { id: 5, fundCent: 'C0211003', name: 'Ops. LHD Steam', commitItem: '6001008100', text: 'EMPLOYEE TRAVEL EXPE', budget: 360000000, consumed: 107004470, actual: 95910727, available: 252995530, kategori: 'ABO' },
  { id: 6, fundCent: 'C0211004', name: 'Ops. LHD Steam Maint', commitItem: '6001009000', text: 'TURBINE OVERHAUL OUTSOURCING', budget: 50000000000, consumed: 44639262335, actual: 44639262335, available: 5360737665, kategori: 'ABO' },
  { id: 7, fundCent: 'C0211005', name: 'Ops. LHD Overhead Res', commitItem: '6001009999', text: 'OPERATIONAL RESERVE FUNDS', budget: 68030722677, consumed: 0, actual: 0, available: 68030722677, kategori: 'ABO' },
  { id: 8, fundCent: 'I0211001', name: 'Investasi Drill LHD-5', commitItem: '7001002000', text: 'DRILLING WELL PROJECT Q2', budget: 12500000000, consumed: 12500000000, actual: 12500000000, available: 0, kategori: 'ABI' },
  { id: 9, fundCent: 'I0211002', name: 'Investasi Pipe Clust 4', commitItem: '7001003000', text: 'CAPITAL PIPING SYSTEM', budget: 37500000000, consumed: 0, actual: 0, available: 37500000000, kategori: 'ABI' }
];

// Helper to find true header row index from spreadsheet rows (ignores titles/banners)
const findHeaderRowIndex = (rows) => {
  const searchLimit = Math.min(rows.length, 15);
  let bestRowIdx = 0;
  let maxMatchCount = 0;

  const headerKeywords = new Set([
    'nopek', 'nopok', 'nomor', 'no', 'nama', 'jabatan', 'fungsi', 'upah', 'tarif', 
    'jamlembur', 'jamkonversi', 'justifikasi', 'lembur', 'bataslembur', 'periode', 
    'bulan', 'vendor', 'nilai', 'mulai', 'selesai', 'progres', 'status', 'keterangan',
    'kategori', 'dokumen', 'arsip', 'nopol', 'tahun', 'jenis', 'alokasi', 'merk',
    'stnk', 'pajak', 'kir', 'kondisi', 'lokasi', 'pekerjaan', 'estimasi', 'realisasi',
    'fundcent', 'commititem', 'budget', 'consumed', 'actual', 'available'
  ]);

  for (let i = 0; i < searchLimit; i++) {
    const row = rows[i];
    if (!Array.isArray(row)) continue;
    
    let matchCount = 0;
    row.forEach(cell => {
      const val = String(cell || '').toLowerCase().trim().replace(/[.\s()]/g, '');
      if (headerKeywords.has(val) || val === 'no' || val === 'no.') {
        matchCount++;
      }
    });

    if (matchCount > maxMatchCount && matchCount >= 2) {
      maxMatchCount = matchCount;
      bestRowIdx = i;
    }
  }
  return bestRowIdx;
};

// Helper to convert Excel date serials to YYYY-MM-DD
const parseExcelDate = (val) => {
  if (!val) return '';
  const num = Number(val);
  if (!isNaN(num) && num > 20000 && num < 100000) {
    const utc_days = Math.floor(num - 25569);
    const date = new Date(utc_days * 86400 * 1000);
    const y = date.getUTCFullYear();
    const m = String(date.getUTCMonth() + 1).padStart(2, '0');
    const d = String(date.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  
  const trimmed = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const dmy = trimmed.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmy) {
    return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  }
  return trimmed;
};

// Helper to dynamically find correct column indexes while ignoring serial 'no'
const getBestIndices = (headers, specs, defaults) => {
  if (!headers || headers.length === 0) return defaults;
  const cleanHeaders = headers.map(h => String(h || '').toLowerCase().trim().replace(/[.\s()]/g, ''));
  const indices = {};
  Object.keys(specs).forEach(key => {
    const keywords = specs[key];
    
    // 1. First priority: Exact match
    let foundIdx = cleanHeaders.findIndex(h => h && keywords.some(k => h === k));
    
    // 2. Second priority: Starts with keyword
    if (foundIdx === -1) {
      foundIdx = cleanHeaders.findIndex(h => h && keywords.some(k => h.startsWith(k)));
    }
    
    // 3. Third priority: Partial includes
    if (foundIdx === -1) {
      foundIdx = cleanHeaders.findIndex(h => h && keywords.some(k => h.includes(k)));
    }
    
    indices[key] = foundIdx !== -1 ? foundIdx : -1;
  });
  return indices;
};

// Shareable Mapping Specs
const MAPPING_SPECS = {
  scm: {
    nomor: ['nomorkontrak', 'nokontrak', 'contractno', 'nomor', 'noktr'],
    nama: ['namakontrak', 'namapekerjaan', 'pekerjaan', 'nama'],
    vendor: ['vendor', 'pt', 'perusahaan', 'mitra', 'penyedia'],
    nilai: ['nilai', 'harga', 'rupiah', 'amount', 'nilaikontrak'],
    mulai: ['mulai', 'start', 'tglmulai', 'tanggalmulai'],
    selesai: ['selesai', 'end', 'tglselesai', 'tanggalselesai', 'akhir'],
    progres: ['progres', 'progress', '%', 'persen'],
    status: ['status', 'keadaan', 'aktif'],
    fungsi: ['fungsi', 'divisi', 'dept', 'user']
  },
  mom: {
    fungsi: ['fungsi', 'divisi', 'dept', 'user'],
    isu: ['isuterkini', 'isu', 'agenda', 'masalah', 'topik', 'pembahasan', 'agenda/isu'],
    tindak: ['tindaklanjut', 'tindak', 'solusi', 'action', 'followup'],
    status: ['status', 'keadaan']
  },
  hc: {
    bulan: ['bulan', 'tanggal', 'waktu', 'periode'],
    nama: ['namapekerja', 'nama', 'pekerja', 'karyawan', 'pegawai'],
    jenis: ['jenismutasi', 'jenis', 'tipe', 'mutasi'],
    fungsi: ['fungsi', 'jabatan', 'divisi', 'posisi'],
    keterangan: ['keterangan', 'deskripsi', 'detail', 'note']
  },
  lembur_tad: {
    nopok: ['nopok', 'id', 'nik', 'nopeg', 'no.'],
    nama: ['namapekerja', 'nama', 'pekerja', 'karyawan', 'pegawai'],
    jabatan: ['jabatan', 'posisi', 'role'],
    fungsi: ['fungsi', 'divisi', 'dept'],
    upah: ['upah', 'gaji', 'pokok'],
    jamLembur: ['jamlembur', 'jam', 'lembur'],
    lemburVal: ['lemburval', 'val', 'rupiah', 'nilai', 'bayar', 'upahlembur'],
    periode: ['periode', 'bulan', 'waktu']
  },
  logistik: {
    nama: ['namaitem', 'nama', 'item', 'barang', 'material'],
    fungsi: ['fungsi', 'divisi', 'dept', 'user'],
    masuk: ['masuk', 'in', 'tambah'],
    keluar: ['keluar', 'out', 'kurang'],
    saldo: ['saldo', 'akhir', 'stok', 'stock', 'saldoakhir'],
    status: ['status', 'keadaan']
  },
  alat_berat: {
    nopol: ['nomorpolisi', 'nopol', 'plat', 'polisi'],
    tahun: ['tahun', 'tahunkendaraan'],
    jenis: ['jeniskendaraan', 'jenis', 'tipe', 'model', 'kategori'],
    alokasi: ['alokasipemakai', 'alokasi', 'pemakai', 'user'],
    merk: ['merk', 'brand'],
    model: ['typemodel', 'type', 'model'],
    stnk: ['stnk', 'stnk5thn'],
    pajak: ['pajak', 'pajakstnk', 'pajak1thn'],
    kir: ['kir', 'kir2x'],
    status: ['status', 'surat'],
    kondisi: ['kondisiaset', 'kondisi', 'keterangan']
  },
  perbaikan_rumdin: {
    lokasi: ['lokasi', 'rumahdinas', 'rumdin', 'kantor'],
    pekerjaan: ['pekerjaan', 'uraian', 'deskripsi', 'perbaikan'],
    estimasi: ['estimasi', 'biaya', 'est'],
    realisasi: ['realisasi', 'bayar', 'actual'],
    status: ['status', 'progres'],
    keterangan: ['keterangan', 'note', 'keterangan/deskripsi']
  },
  budget_detail: {
    fundCent: ['fundcent', 'costcenter', 'cc'],
    name: ['name', 'nama', 'fungsi'],
    commitItem: ['commitmentitem', 'item', 'code'],
    text: ['text', 'keterangan', 'pos', 'deskripsi'],
    budget: ['consumablebudget', 'budget', 'anggaran'],
    consumed: ['consumedbudget', 'consumed'],
    actual: ['actual', 'realisasi'],
    available: ['available', 'sisa'],
    kategori: ['kategori', 'type', 'tipe', 'abiobo', 'abi/abo']
  },
  karyawan: {
    npk: ['npk', 'nopek', 'nopok', 'id', 'nip', 'nopeg'],
    nama: ['nama', 'namakaryawan', 'pekerja', 'namapekerja'],
    gender: ['gender', 'jeniskelamin', 'jk', 'sex'],
    jabatan: ['jabatan', 'posisi', 'role'],
    fungsi: ['fungsi', 'departemen', 'fungsi/bagian', 'bagian'],
    pendidikan: ['pendidikan', 'tingkatpendidikan', 'sekolah'],
    tgl_lahir: ['tanggallahir', 'tgllahir', 'lahir', 'birthdate'],
    status: ['status', 'statuskepegawaian', 'kepegawaian'],
    tgl_masuk: ['tanggalmasuk', 'tglmasuk', 'masuk', 'hiredate']
  }
};

const MAPPING_DEFAULTS = {
  scm: { nomor: 0, nama: 1, vendor: 2, nilai: 3, mulai: 4, selesai: 5, progres: 6, status: 7, fungsi: 8 },
  mom: { fungsi: 0, isu: 1, tindak: 2, status: 3 },
  hc: { bulan: 0, nama: 1, jenis: 2, fungsi: 3, keterangan: 4 },
  lembur_tad: { nopok: 0, nama: 1, jabatan: 2, fungsi: 3, upah: 4, jamLembur: 5, lemburVal: 6, periode: 7 },
  logistik: { nama: 0, fungsi: 1, masuk: 2, keluar: 3, saldo: 4, status: 5 },
  alat_berat: { nopol: 0, tahun: 1, jenis: 2, alokasi: 3, merk: 4, model: 5, stnk: 6, pajak: 7, kir: 8, status: 9, kondisi: 10 },
  perbaikan_rumdin: { lokasi: 0, pekerjaan: 1, estimasi: 2, realisasi: 3, status: 4, keterangan: 5 },
  budget_detail: { fundCent: 0, name: 1, commitItem: 2, text: 3, budget: 4, consumed: 5, actual: 6, available: 7, kategori: -1 },
  karyawan: { npk: 0, nama: 1, gender: 2, jabatan: 3, fungsi: 4, pendidikan: 5, tgl_lahir: 6, status: 7, tgl_masuk: 8 }
};


// CALENDAR WIDGET COMPONENT
function CalendarWidget({ 
  events, 
  currentUser, 
  onAddEvent, 
  onEditEvent, 
  onDeleteEvent, 
  filterCategory = 'All' 
}) {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 5, 25)); // June 25, 2026
  const [selectedDateStr, setSelectedDateStr] = useState('2026-06-25');
  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  
  // Form states
  const [eventTitle, setEventTitle] = useState('');
  const [eventDesc, setEventDesc] = useState('');
  const [eventCategory, setEventCategory] = useState('BS');
  const [eventDate, setEventDate] = useState('2026-06-25');

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  const monthsList = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const categoryLabels = {
    BS: 'Budget (BS)',
    HC: 'Human Capital (HC)',
    LOG: 'Logistik (LOG)',
    SCM: 'SCM & Kontrak',
    IT: 'IT Asset'
  };

  const categoryColors = {
    BS: { bg: 'bg-blue-100 text-blue-800 border-blue-200', dot: 'bg-blue-500' },
    HC: { bg: 'bg-green-100 text-green-800 border-green-200', dot: 'bg-green-500' },
    LOG: { bg: 'bg-amber-100 text-amber-800 border-amber-200', dot: 'bg-amber-500' },
    SCM: { bg: 'bg-red-100 text-red-800 border-red-200', dot: 'bg-red-500' },
    IT: { bg: 'bg-indigo-100 text-indigo-800 border-indigo-200', dot: 'bg-indigo-500' }
  };

  // Helper to check edit/manage permission
  const canManage = (category) => {
    if (!currentUser) return false;
    if (currentUser.role === 'Admin') return true;
    if (currentUser.role === 'Manager Business Support') return true;
    if (currentUser.role === 'Admin Bisnis Planning and Budgeting' && category === 'BS') return true;
    if (currentUser.role === 'Admin HC' && category === 'HC') return true;
    if (currentUser.role === 'Admin Logistik' && category === 'LOG') return true;
    if (currentUser.role === 'Admin SCM' && category === 'SCM') return true;
    if (currentUser.role === 'Admin IT Asset' && category === 'IT') return true;
    return false;
  };

  // Filter events by selected category tab if not 'All'
  const filteredEvents = events.filter(e => {
    if (filterCategory === 'All') return true;
    return e.category === filterCategory;
  });

  const nextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const prevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  // Days in month calculations
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay(); // Sun = 0
  const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();

  const daysArray = [];
  // Fill leading empty cells
  for (let i = 0; i < firstDayIndex; i++) {
    daysArray.push(null);
  }
  // Fill days
  for (let i = 1; i <= totalDays; i++) {
    daysArray.push(i);
  }

  // Get events on a specific day
  const getEventsForDay = (day) => {
    if (!day) return [];
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return filteredEvents.filter(e => e.date === dateStr);
  };

  const selectedDateEvents = filteredEvents.filter(e => e.date === selectedDateStr);

  // List upcoming events in current month
  const upcomingEventsInMonth = filteredEvents.filter(e => {
    if (!e.date) return false;
    const [y, m, d] = e.date.split('-');
    return parseInt(y) === currentYear && parseInt(m) === (currentMonth + 1);
  }).sort((a, b) => a.date.localeCompare(b.date));

  const handleDayClick = (day) => {
    if (!day) return;
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setSelectedDateStr(dateStr);
  };

  const openAddModal = () => {
    setEditingEvent(null);
    setEventTitle('');
    setEventDesc('');
    setEventCategory(filterCategory !== 'All' ? filterCategory : 'BS');
    setEventDate(selectedDateStr);
    setShowEventModal(true);
  };

  const openEditModal = (evt) => {
    setEditingEvent(evt);
    setEventTitle(evt.title);
    setEventDesc(evt.description || '');
    setEventCategory(evt.category);
    setEventDate(evt.date);
    setShowEventModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!eventTitle.trim()) return;

    const payload = {
      title: eventTitle,
      description: eventDesc,
      category: eventCategory,
      date: eventDate
    };

    if (editingEvent) {
      onEditEvent({ ...payload, id: editingEvent.id });
    } else {
      onAddEvent(payload);
    }
    setShowEventModal(false);
  };

  const handleDelete = (id) => {
    if (confirm('Apakah Anda yakin ingin menghapus agenda kegiatan ini?')) {
      onDeleteEvent(id);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 text-left">
      {/* LEFT COLUMN: Calendar Grid */}
      <div className="lg:col-span-7 p-6 border-r border-slate-200">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-600" />
            <span>Kalender Kegiatan PGE Lahendong</span>
          </h3>
          <div className="flex items-center gap-1">
            <button 
              type="button"
              onClick={prevMonth}
              className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-bold text-slate-800 text-sm px-2">
              {monthsList[currentMonth]} {currentYear}
            </span>
            <button 
              type="button"
              onClick={nextMonth}
              className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Days of week */}
        <div className="grid grid-cols-7 gap-1 text-center font-bold text-slate-400 text-xs mb-2">
          {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((d, i) => (
            <div key={i} className="py-1">{d}</div>
          ))}
        </div>

        {/* Grid Cells */}
        <div className="grid grid-cols-7 gap-1">
          {daysArray.map((day, idx) => {
            if (!day) {
              return <div key={idx} className="aspect-square bg-slate-50/50 rounded-lg border border-slate-50"></div>;
            }

            const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const isSelected = dateStr === selectedDateStr;
            const isToday = dateStr === '2026-06-25'; // June 25, 2026
            
            const dayEvents = getEventsForDay(day);

            return (
              <button
                type="button"
                key={idx}
                onClick={() => handleDayClick(day)}
                className={`aspect-square rounded-lg border p-1 text-left flex flex-col justify-between transition-all relative cursor-pointer group ${
                  isSelected 
                    ? 'border-blue-600 bg-blue-50/40 text-blue-900 font-bold' 
                    : isToday
                      ? 'border-emerald-500 bg-emerald-50/10 text-emerald-800'
                      : 'border-slate-100 bg-white hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex justify-between items-center w-full">
                  <span className={`text-xs ${isToday ? 'w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-[10px]' : ''}`}>
                    {day}
                  </span>
                  {dayEvents.length > 0 && (
                    <span className="text-[9px] bg-slate-100 text-slate-500 font-mono font-bold px-1 rounded">
                      {dayEvents.length}
                    </span>
                  )}
                </div>

                {/* Event Dots */}
                <div className="flex flex-wrap gap-1 mt-1">
                  {dayEvents.slice(0, 3).map((e, eIdx) => {
                    const colors = categoryColors[e.category] || { dot: 'bg-slate-400' };
                    return (
                      <span 
                        key={eIdx} 
                        className={`w-1.5 h-1.5 rounded-full ${colors.dot}`}
                        title={`${e.title} (${categoryLabels[e.category]})`}
                      />
                    );
                  })}
                  {dayEvents.length > 3 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 flex items-center justify-center text-[6px] font-black text-white">+</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* RIGHT COLUMN: Details & Selected Day Panel */}
      <div className="lg:col-span-5 bg-slate-50/60 p-6 flex flex-col justify-between min-h-[350px] text-left">
        <div className="space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-200">
            <div>
              <h4 className="font-bold text-slate-800 text-sm">Detail Agenda Kegiatan</h4>
              <p className="text-[11px] text-slate-500 font-medium">Tanggal: {selectedDateStr}</p>
            </div>
            {canManage(filterCategory !== 'All' ? filterCategory : 'BS') && (
              <button
                type="button"
                onClick={openAddModal}
                className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold shadow-sm transition-all active:scale-95 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah Agenda
              </button>
            )}
          </div>

          {/* Events list for selected date */}
          <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
            {selectedDateEvents.map(evt => {
              const colors = categoryColors[evt.category] || { bg: 'bg-slate-100 text-slate-800' };
              const userPerm = canManage(evt.category);
              
              return (
                <div key={evt.id} className="bg-white p-3 rounded-lg border border-slate-200/80 shadow-xs space-y-1.5 relative group text-left">
                  <div className="flex justify-between items-start gap-2">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${colors.bg}`}>
                      {categoryLabels[evt.category]}
                    </span>
                    {userPerm && (
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => openEditModal(evt)}
                          className="p-0.5 hover:bg-slate-100 text-blue-600 rounded cursor-pointer"
                          title="Edit"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(evt.id)}
                          className="p-0.5 hover:bg-slate-100 text-red-500 rounded cursor-pointer"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                  <h5 className="font-bold text-slate-800 text-xs leading-snug">{evt.title}</h5>
                  {evt.description && <p className="text-[11px] text-slate-500 leading-relaxed">{evt.description}</p>}
                </div>
              );
            })}
            
            {selectedDateEvents.length === 0 && (
              <div className="text-center py-8 text-slate-400 bg-white border border-slate-200/50 rounded-lg shadow-2xs">
                <Info className="w-5 h-5 mx-auto text-slate-300 mb-1" />
                <p className="text-[11px] font-medium">Tidak ada kegiatan di tanggal ini.</p>
              </div>
            )}
          </div>
        </div>

        {/* Upcoming events list */}
        <div className="mt-6 border-t border-slate-200 pt-4 text-left">
          <h4 className="font-bold text-slate-800 text-xs mb-3 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-500" /> Agenda Mendatang ({monthsList[currentMonth]})
          </h4>
          <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
            {upcomingEventsInMonth.slice(0, 4).map(evt => {
              const colors = categoryColors[evt.category] || { bg: 'bg-slate-100' };
              const [, , day] = evt.date.split('-');
              return (
                <div 
                  key={evt.id} 
                  onClick={() => setSelectedDateStr(evt.date)}
                  className="flex items-center justify-between p-2 hover:bg-white rounded-lg border border-transparent hover:border-slate-200/50 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-blue-50 text-blue-700 font-bold font-mono text-xs flex items-center justify-center border border-blue-100 shrink-0">
                      {parseInt(day)}
                    </span>
                    <div className="text-left">
                      <h5 className="font-bold text-slate-700 text-xs truncate max-w-[160px]">{evt.title}</h5>
                      <p className="text-[9px] text-slate-400 font-bold">{categoryLabels[evt.category]}</p>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono font-medium">{evt.date}</span>
                </div>
              );
            })}
            {upcomingEventsInMonth.length === 0 && (
              <p className="text-[10px] text-slate-400 text-center py-2">Belum ada agenda bulan ini.</p>
            )}
          </div>
        </div>
      </div>

      {/* EVENT FORM MODAL */}
      {showEventModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-[60] p-4">
          <form onSubmit={handleSubmit} className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-[fadeIn_0.2s_ease-out]">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center text-slate-800">
              <h4 className="font-bold text-sm">{editingEvent ? 'Ubah Kegiatan Agenda' : 'Tambah Kegiatan Agenda'}</h4>
              <button 
                type="button"
                onClick={() => setShowEventModal(false)}
                className="text-slate-400 hover:text-slate-600 bg-slate-100 p-1 rounded-md text-xs cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            
            <div className="p-5 space-y-3.5 text-slate-700 text-xs text-left">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Judul Agenda / Kegiatan *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Rapat Rencana RKAP"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Kategori Kegiatan *</label>
                  {filterCategory !== 'All' ? (
                    <input
                      type="text"
                      readOnly
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-100 text-slate-500 focus:outline-none font-semibold"
                      value={categoryLabels[eventCategory]}
                    />
                  ) : (
                    <select
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                      value={eventCategory}
                      onChange={(e) => setEventCategory(e.target.value)}
                    >
                      <option value="BS">Budget (BS)</option>
                      <option value="HC">Human Capital (HC)</option>
                      <option value="LOG">Logistik (LOG)</option>
                      <option value="SCM">SCM & Kontrak</option>
                      <option value="IT">IT Asset</option>
                    </select>
                  )}
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Tanggal Kegiatan *</label>
                  <input
                    type="date"
                    required
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800 font-mono"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">Keterangan / Deskripsi</label>
                <textarea
                  rows="3"
                  placeholder="Detail agenda kegiatan..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                  value={eventDesc}
                  onChange={(e) => setEventDesc(e.target.value)}
                />
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowEventModal(false)}
                className="px-3 py-1.5 border border-slate-200 hover:bg-slate-100 rounded-lg text-slate-600 font-semibold cursor-pointer text-xs"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-sm cursor-pointer text-xs"
                style={{ backgroundColor: '#00529C' }}
              >
                Simpan Agenda
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}


export default function App() {
  // Authentication & Users State
  const [users, setUsers] = useState(() => {
    const savedUsers = localStorage.getItem('lhd_users');
    if (savedUsers) {
      try {
        const parsed = JSON.parse(savedUsers);
        let changed = false;
        const updated = [...parsed];
        DEFAULT_USERS.forEach(defUser => {
          const idx = updated.findIndex(u => u.username.toLowerCase() === defUser.username.toLowerCase());
          if (idx === -1) {
            updated.push(defUser);
            changed = true;
          } else {
            // Update details if they differ to keep database/localStorage in sync with DEFAULT_USERS
            if (updated[idx].role !== defUser.role || updated[idx].password !== defUser.password || updated[idx].fullName !== defUser.fullName) {
              updated[idx] = { ...updated[idx], ...defUser };
              changed = true;
            }
          }
        });
        if (changed) {
          localStorage.setItem('lhd_users', JSON.stringify(updated));
          return updated;
        }
        return parsed;
      } catch (e) {
        console.warn("Failed to parse saved users, using defaults:", e);
      }
    }
    localStorage.setItem('lhd_users', JSON.stringify(DEFAULT_USERS));
    return DEFAULT_USERS;
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const loggedIn = localStorage.getItem('lhd_current_user');
    return loggedIn ? JSON.parse(loggedIn) : null;
  });

  const isAdminFor = (section) => {
    if (!currentUser) return false;
    if (currentUser.role === 'Admin') return true;
    if (currentUser.role === 'Admin Bisnis Planning and Budgeting' && section === 'budget') return true;
    if (currentUser.role === 'Admin HC' && section === 'hc') return true;
    if (currentUser.role === 'Admin Logistik' && section === 'logistik') return true;
    if (currentUser.role === 'Admin SCM' && section === 'scm') return true;
    if (currentUser.role === 'Admin IT Asset' && section === 'it-asset') return true;
    return false;
  };

  // Login Form States
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Hidden IT Management Modal States
  const [showITModal, setShowITModal] = useState(false);
  const [itPinInput, setItPinInput] = useState('');
  const [isPinVerified, setIsPinVerified] = useState(false);
  const [pinError, setPinError] = useState('');
  
  // New User Form States
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newRole, setNewRole] = useState('Viewer');
  const [userCreatedMessage, setUserCreatedMessage] = useState('');

  // Dashboard Tabs & Data States
  const [activeTab, setActiveTab] = useState('view-main');
  const [pageTitle, setPageTitle] = useState('Main Dashboard Executive');

  // MOM CRUD states
  const [showMomModal, setShowMomModal] = useState(false);
  const [momEditingId, setMomEditingId] = useState(null);
  const [momFungsi, setMomFungsi] = useState('BS');
  const [momIsu, setMomIsu] = useState('');
  const [momTindakLanjut, setMomTindakLanjut] = useState('');
  const [momStatus, setMomStatus] = useState('On Progress');

  // Feedback states
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackMomId, setFeedbackMomId] = useState(null);
  const [feedbackText, setFeedbackText] = useState('');

  // Calendar states
  const [calendarEvents, setCalendarEvents] = useState(() => {
    const savedEvents = localStorage.getItem('lhd_calendar_events');
    if (savedEvents) return JSON.parse(savedEvents);
    localStorage.setItem('lhd_calendar_events', JSON.stringify(initialCalendarEvents));
    return initialCalendarEvents;
  });
  
  const [momList, setMomList] = useState(() => {
    const savedMom = localStorage.getItem('lhd_mom_list');
    if (savedMom) return JSON.parse(savedMom);
    localStorage.setItem('lhd_mom_list', JSON.stringify(initialMomData));
    return initialMomData;
  });

  const [scmList, setScmList] = useState(() => {
    const savedScm = localStorage.getItem('lhd_scm_list');
    if (savedScm) return JSON.parse(savedScm);
    localStorage.setItem('lhd_scm_list', JSON.stringify(initialScmData));
    return initialScmData;
  });

  const [arsipList, setArsipList] = useState(() => {
    const savedArsip = localStorage.getItem('lhd_arsip_list');
    if (savedArsip) return JSON.parse(savedArsip);
    localStorage.setItem('lhd_arsip_list', JSON.stringify(initialArsipData));
    return initialArsipData;
  });

  const [assetList, setAssetList] = useState(() => {
    const savedAssets = localStorage.getItem('lhd_asset_list');
    if (savedAssets) return JSON.parse(savedAssets);
    localStorage.setItem('lhd_asset_list', JSON.stringify(initialAssetData));
    return initialAssetData;
  });

  const [stokList, setStokList] = useState(() => {
    const saved = localStorage.getItem('lhd_stok_list');
    if (saved) return JSON.parse(saved);
    localStorage.setItem('lhd_stok_list', JSON.stringify(initialStokData));
    return initialStokData;
  });

  const [uploadArchive, setUploadArchive] = useState(() => {
    const savedArchive = localStorage.getItem('lhd_upload_archive');
    return savedArchive ? JSON.parse(savedArchive) : [];
  });

  // State to manage the CSV Upload Wizard Modal
  const [showUploadWizard, setShowUploadWizard] = useState(false);
  const [wizardFile, setWizardFile] = useState(null);
  const [wizardRows, setWizardRows] = useState([]);
  const [wizardHeaders, setWizardHeaders] = useState([]);
  const [wizardDataType, setWizardDataType] = useState('scm'); // 'mom', 'scm', 'arsip'
  const [excelSheets, setExcelSheets] = useState([]);
  const [selectedSheet, setSelectedSheet] = useState('');
  const [workbookRef, setWorkbookRef] = useState(null);
  
  // State for manual contract addition (Admin)
  const [showAddContractModal, setShowAddContractModal] = useState(false);
  const [newContractNum, setNewContractNum] = useState('');
  const [newContractName, setNewContractName] = useState('');
  const [newContractVendor, setNewContractVendor] = useState('');
  const [newContractValue, setNewContractValue] = useState('');
  const [newContractStart, setNewContractStart] = useState('');
  const [newContractEnd, setNewContractEnd] = useState('');
  const [newContractProgress, setNewContractProgress] = useState(0);
  const [newContractStatus, setNewContractStatus] = useState('Aktif');
  const [newContractFungsi, setNewContractFungsi] = useState('BS');

  // State for manual budget addition (Admin)
  const [showAddBudgetModal, setShowAddBudgetModal] = useState(false);
  const [newBudgetFundCent, setNewBudgetFundCent] = useState('');
  const [newBudgetName, setNewBudgetName] = useState('');
  const [newBudgetCommitItem, setNewBudgetCommitItem] = useState('');
  const [newBudgetText, setNewBudgetText] = useState('');
  const [newBudgetVal, setNewBudgetVal] = useState('');
  const [newBudgetConsumed, setNewBudgetConsumed] = useState('');
  const [newBudgetActual, setNewBudgetActual] = useState('');
  const [newBudgetKategori, setNewBudgetKategori] = useState('ABO');

  // State for manual asset addition (Admin)
  const [showAddAssetModal, setShowAddAssetModal] = useState(false);
  const [newAssetName, setNewAssetName] = useState('');
  const [newAssetKategori, setNewAssetKategori] = useState('Server & Rack');
  const [newAssetBrand, setNewAssetBrand] = useState('');
  const [newAssetSerial, setNewAssetSerial] = useState('');
  const [newAssetLokasi, setNewAssetLokasi] = useState('');
  const [newAssetStatus, setNewAssetStatus] = useState('Optimal');

  // Search & Filter States
  const [scmSearch, setScmSearch] = useState('');
  const [scmFilterStatus, setScmFilterStatus] = useState('Semua');
  const [scmFilterFungsi, setScmFilterFungsi] = useState('Semua');
  
  const [arsipSearch, setArsipSearch] = useState('');
  const [arsipFilterCategory, setArsipFilterCategory] = useState('Semua');
  const [budgetSearch, setBudgetSearch] = useState('');
  const [hcSearch, setHcSearch] = useState('');
  // Human Capital specific states
  const [hcMutations, setHcMutations] = useState(() => {
    const saved = localStorage.getItem('lhd_hc_mutations');
    if (saved) return JSON.parse(saved);
    localStorage.setItem('lhd_hc_mutations', JSON.stringify(initialHcMutations));
    return initialHcMutations;
  });

  const [tadWorkers, setTadWorkers] = useState(() => {
    const saved = localStorage.getItem('lhd_hc_tad');
    if (saved) return JSON.parse(saved);
    localStorage.setItem('lhd_hc_tad', JSON.stringify(initialTadWorkers));
    return initialTadWorkers;
  });

  const [retiredWorkers, setRetiredWorkers] = useState(() => {
    const saved = localStorage.getItem('lhd_hc_retired');
    if (saved) return JSON.parse(saved);
    localStorage.setItem('lhd_hc_retired', JSON.stringify(initialRetiredWorkers));
    return initialRetiredWorkers;
  });

  // NEW DATA MODULES STATES
  const [alatBeratList, setAlatBeratList] = useState(() => {
    const saved = localStorage.getItem('lhd_alat_berat_list');
    if (saved) return JSON.parse(saved);
    localStorage.setItem('lhd_alat_berat_list', JSON.stringify(initialAlatBeratData));
    return initialAlatBeratData;
  });

  const [perbaikanList, setPerbaikanList] = useState(() => {
    const saved = localStorage.getItem('lhd_perbaikan_list');
    if (saved) return JSON.parse(saved);
    localStorage.setItem('lhd_perbaikan_list', JSON.stringify(initialPerbaikanData));
    return initialPerbaikanData;
  });

  const [lemburTadList, setLemburTadList] = useState(() => {
    const saved = localStorage.getItem('lhd_lembur_tad_list');
    if (saved) return JSON.parse(saved);
    localStorage.setItem('lhd_lembur_tad_list', JSON.stringify(initialLemburTadData));
    return initialLemburTadData;
  });

  const [budgetDetailsList, setBudgetDetailsList] = useState(() => {
    const saved = localStorage.getItem('lhd_budget_details_list');
    if (saved) return JSON.parse(saved);
    localStorage.setItem('lhd_budget_details_list', JSON.stringify(initialBudgetDetailsData));
    return initialBudgetDetailsData;
  });

  const [karyawanList, setKaryawanList] = useState(() => {
    const saved = localStorage.getItem('lhd_karyawan_list');
    if (saved) return JSON.parse(saved);
    localStorage.setItem('lhd_karyawan_list', JSON.stringify(initialKaryawanData));
    return initialKaryawanData;
  });

  const [activeHcSubTab, setActiveHcSubTab] = useState('demografi'); // 'demografi', 'mutasi', 'tad_pensiun', 'lembur'
  const [activeLogistikSubTab, setActiveLogistikSubTab] = useState('stok'); // 'stok', 'alat_berat', 'perbaikan'
  const [activeBudgetSubTab, setActiveBudgetSubTab] = useState('ringkasan'); // 'ringkasan', 'rincian'
  
  const [customMappings, setCustomMappings] = useState({});
  const [importMode, setImportMode] = useState('append'); // 'append', 'overwrite'

  const [activeArsipSubTab, setActiveArsipSubTab] = useState('dokumen'); // 'dokumen', 'assets', 'history'
  const [isImporting, setIsImporting] = useState(false);

  const fileInputRef = useRef(null);

  // Helper to save to Hostinger PHP/MySQL database
  const saveToDb = (key, data) => {
    const apiPath = window.location.origin + '/api.php';
    fetch(apiPath, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ key, data })
    })
    .then(res => res.json())
    .then(resData => {
      console.log("Database MySQL saved success:", resData);
    })
    .catch(err => {
      console.warn("Database MySQL save failed (offline/local mode):", err);
    });
  };

  // State update wrapper functions for database synchronization
  const updateScmList = (data) => { setScmList(data); localStorage.setItem('lhd_scm_list', JSON.stringify(data)); saveToDb('scm', data); };
  const updateMomList = (data) => { setMomList(data); localStorage.setItem('lhd_mom_list', JSON.stringify(data)); saveToDb('mom', data); };
  const updateHcMutations = (data) => { setHcMutations(data); localStorage.setItem('lhd_hc_mutations', JSON.stringify(data)); saveToDb('hc_mutations', data); };
  const updateTadWorkers = (data) => { setTadWorkers(data); localStorage.setItem('lhd_hc_tad', JSON.stringify(data)); saveToDb('hc_tad', data); };
  const updateRetiredWorkers = (data) => { setRetiredWorkers(data); localStorage.setItem('lhd_hc_retired', JSON.stringify(data)); saveToDb('hc_retired', data); };
  const updateAlatBeratList = (data) => { setAlatBeratList(data); localStorage.setItem('lhd_alat_berat_list', JSON.stringify(data)); saveToDb('alat_berat', data); };
  const updatePerbaikanList = (data) => { setPerbaikanList(data); localStorage.setItem('lhd_perbaikan_list', JSON.stringify(data)); saveToDb('perbaikan', data); };
  const updateLemburTadList = (data) => { setLemburTadList(data); localStorage.setItem('lhd_lembur_tad_list', JSON.stringify(data)); saveToDb('lembur_tad', data); };
  const updateBudgetDetailsList = (data) => { setBudgetDetailsList(data); localStorage.setItem('lhd_budget_details_list', JSON.stringify(data)); saveToDb('budget_details', data); };
  const updateStokList = (data) => { setStokList(data); localStorage.setItem('lhd_stok_list', JSON.stringify(data)); saveToDb('stok', data); };
  const updateArsipList = (data) => { setArsipList(data); localStorage.setItem('lhd_arsip_list', JSON.stringify(data)); saveToDb('arsip', data); };
  const updateAssetList = (data) => { setAssetList(data); localStorage.setItem('lhd_asset_list', JSON.stringify(data)); saveToDb('assets', data); };
  const updateUploadArchive = (data) => { setUploadArchive(data); localStorage.setItem('lhd_upload_archive', JSON.stringify(data)); saveToDb('upload_archive', data); };
  const updateUsersList = (data) => { setUsers(data); localStorage.setItem('lhd_users', JSON.stringify(data)); saveToDb('users', data); };
  const updateCalendarEvents = (data) => { setCalendarEvents(data); localStorage.setItem('lhd_calendar_events', JSON.stringify(data)); saveToDb('calendar_events', data); };
  const updateKaryawanList = (data) => { setKaryawanList(data); localStorage.setItem('lhd_karyawan_list', JSON.stringify(data)); saveToDb('karyawan', data); };

  // Effect to load all data from database on mount
  useEffect(() => {
    const apiPath = window.location.origin + '/api.php';
    fetch(apiPath)
      .then(res => res.json())
      .then(data => {
        if (data && !data.status) {
          console.log("Database MySQL loaded successfully:", data);
          if (data.scm && data.scm.length > 0) { setScmList(data.scm); localStorage.setItem('lhd_scm_list', JSON.stringify(data.scm)); }
          if (data.mom && data.mom.length > 0) { setMomList(data.mom); localStorage.setItem('lhd_mom_list', JSON.stringify(data.mom)); }
          if (data.hc_mutations && data.hc_mutations.length > 0) { setHcMutations(data.hc_mutations); localStorage.setItem('lhd_hc_mutations', JSON.stringify(data.hc_mutations)); }
          if (data.hc_tad && data.hc_tad.length > 0) { setTadWorkers(data.hc_tad); localStorage.setItem('lhd_hc_tad', JSON.stringify(data.hc_tad)); }
          if (data.hc_retired && data.hc_retired.length > 0) { setRetiredWorkers(data.hc_retired); localStorage.setItem('lhd_hc_retired', JSON.stringify(data.hc_retired)); }
          if (data.alat_berat && data.alat_berat.length > 0) { setAlatBeratList(data.alat_berat); localStorage.setItem('lhd_alat_berat_list', JSON.stringify(data.alat_berat)); }
          if (data.perbaikan && data.perbaikan.length > 0) { setPerbaikanList(data.perbaikan); localStorage.setItem('lhd_perbaikan_list', JSON.stringify(data.perbaikan)); }
          if (data.lembur_tad && data.lembur_tad.length > 0) { setLemburTadList(data.lembur_tad); localStorage.setItem('lhd_lembur_tad_list', JSON.stringify(data.lembur_tad)); }
          if (data.budget_details && data.budget_details.length > 0) { setBudgetDetailsList(data.budget_details); localStorage.setItem('lhd_budget_details_list', JSON.stringify(data.budget_details)); }
          if (data.stok && data.stok.length > 0) { setStokList(data.stok); localStorage.setItem('lhd_stok_list', JSON.stringify(data.stok)); }
          if (data.arsip && data.arsip.length > 0) { setArsipList(data.arsip); localStorage.setItem('lhd_arsip_list', JSON.stringify(data.arsip)); }
          if (data.assets && data.assets.length > 0) { setAssetList(data.assets); localStorage.setItem('lhd_asset_list', JSON.stringify(data.assets)); }
          if (data.upload_archive && data.upload_archive.length > 0) { setUploadArchive(data.upload_archive); localStorage.setItem('lhd_upload_archive', JSON.stringify(data.upload_archive)); }
          if (data.karyawan && data.karyawan.length > 0) { setKaryawanList(data.karyawan); localStorage.setItem('lhd_karyawan_list', JSON.stringify(data.karyawan)); }
          if (data.users && data.users.length > 0) {
            const mergedUsers = [...data.users];
            let changed = false;
            DEFAULT_USERS.forEach(defUser => {
              const idx = mergedUsers.findIndex(u => u.username.toLowerCase() === defUser.username.toLowerCase());
              if (idx === -1) {
                mergedUsers.push(defUser);
                changed = true;
              } else {
                if (mergedUsers[idx].role !== defUser.role || mergedUsers[idx].password !== defUser.password || mergedUsers[idx].fullName !== defUser.fullName) {
                  mergedUsers[idx] = { ...mergedUsers[idx], ...defUser };
                  changed = true;
                }
              }
            });
            setUsers(mergedUsers);
            localStorage.setItem('lhd_users', JSON.stringify(mergedUsers));
            if (changed) {
              saveToDb('users', mergedUsers);
            }
          }
          if (data.calendar_events && data.calendar_events.length > 0) { setCalendarEvents(data.calendar_events); localStorage.setItem('lhd_calendar_events', JSON.stringify(data.calendar_events)); }
        }
      })
      .catch(err => {
        console.warn("MySQL DB not initialized or local development server. Using local storage:", err);
      });
  }, []);

  const isTabAllowed = (tabId, role) => {
    if (role === 'Admin' || role === 'Manager Business Support' || role === 'Viewer') return true;
    if (role === 'Admin Bisnis Planning and Budgeting' && tabId === 'view-budget') return true;
    if (role === 'Admin HC' && tabId === 'view-hc') return true;
    if (role === 'Admin Logistik' && tabId === 'view-logistik') return true;
    if (role === 'Admin SCM' && tabId === 'view-scm') return true;
    if (role === 'Admin IT Asset' && tabId === 'view-it-asset') return true;
    return false;
  };

  useEffect(() => {
    if (currentUser) {
      if (!isTabAllowed(activeTab, currentUser.role)) {
        if (currentUser.role === 'Admin Bisnis Planning and Budgeting') {
          handleTabChange('view-budget', 'Budgeting & RJPP (ABI/ABO)');
        } else if (currentUser.role === 'Admin HC') {
          handleTabChange('view-hc', 'Human Capital & Demografi');
        } else if (currentUser.role === 'Admin Logistik') {
          handleTabChange('view-logistik', 'Logistik & Valuasi Material');
        } else if (currentUser.role === 'Admin SCM') {
          handleTabChange('view-scm', 'SCM & Kontrak Vendor');
        } else if (currentUser.role === 'Admin IT Asset') {
          handleTabChange('view-it-asset', 'IT Asset PGE Lahendong');
        } else {
          handleTabChange('view-main', 'Main Dashboard Executive');
        }
      }
    }
  }, [currentUser]);

  const canManageMom = (mom) => {
    if (!currentUser) return false;
    if (currentUser.role === 'Admin') return true;
    if (currentUser.role === 'Admin Bisnis Planning and Budgeting' && mom.fungsi === 'BS') return true;
    if (currentUser.role === 'Admin HC' && mom.fungsi === 'HC') return true;
    if (currentUser.role === 'Admin Logistik' && mom.fungsi === 'LOG') return true;
    if (currentUser.role === 'Admin SCM' && mom.fungsi === 'SCM') return true;
    if (currentUser.role === 'Admin IT Asset' && mom.fungsi === 'IT') return true;
    return false;
  };

  const canAddMomFor = (fungsi) => {
    if (!currentUser) return false;
    if (currentUser.role === 'Admin') return true;
    if (currentUser.role === 'Admin Bisnis Planning and Budgeting' && fungsi === 'BS') return true;
    if (currentUser.role === 'Admin HC' && fungsi === 'HC') return true;
    if (currentUser.role === 'Admin Logistik' && fungsi === 'LOG') return true;
    if (currentUser.role === 'Admin SCM' && fungsi === 'SCM') return true;
    if (currentUser.role === 'Admin IT Asset' && fungsi === 'IT') return true;
    return false;
  };

  const handleSaveMom = (e) => {
    e.preventDefault();
    if (!momFungsi || !momIsu || !momTindakLanjut) {
      alert('Semua field harus diisi!');
      return;
    }

    let statusColor = 'bg-yellow-100 text-yellow-800';
    if (momStatus.toLowerCase().includes('selesai') || momStatus.toLowerCase().includes('done') || momStatus.toLowerCase().includes('sukses')) {
      statusColor = 'bg-green-100 text-green-800';
    } else if (momStatus.toLowerCase().includes('pending') || momStatus.toLowerCase().includes('tunda') || momStatus.toLowerCase().includes('red') || momStatus.toLowerCase().includes('input')) {
      statusColor = 'bg-red-100 text-red-800';
    }

    if (momEditingId) {
      const updated = momList.map(item => {
        if (item.id === momEditingId) {
          return { ...item, fungsi: momFungsi, isu: momIsu, tindak_lanjut: momTindakLanjut, status: momStatus, statusColor };
        }
        return item;
      });
      updateMomList(updated);
    } else {
      const newItem = {
        id: Date.now(),
        fungsi: momFungsi,
        isu: momIsu,
        tindak_lanjut: momTindakLanjut,
        status: momStatus,
        statusColor,
        feedback: ''
      };
      updateMomList([newItem, ...momList]);
    }

    setShowMomModal(false);
    setMomEditingId(null);
  };

  const handleDeleteMom = (id) => {
    if (confirm('Apakah Anda yakin ingin menghapus isu MOM ini?')) {
      const updated = momList.filter(item => item.id !== id);
      updateMomList(updated);
    }
  };

  const handleSaveFeedback = (e) => {
    e.preventDefault();
    const updated = momList.map(item => {
      if (item.id === feedbackMomId) {
        return { ...item, feedback: feedbackText };
      }
      return item;
    });
    updateMomList(updated);
    setShowFeedbackModal(false);
    setFeedbackMomId(null);
    setFeedbackText('');
  };

  const handleCalendarAdd = (evt) => {
    const newEvt = {
      id: Date.now(),
      title: evt.title,
      description: evt.description,
      category: evt.category,
      date: evt.date
    };
    updateCalendarEvents([...calendarEvents, newEvt]);
  };

  const handleCalendarEdit = (evt) => {
    const updated = calendarEvents.map(item => {
      if (item.id === evt.id) {
        return { ...item, title: evt.title, description: evt.description, category: evt.category, date: evt.date };
      }
      return item;
    });
    updateCalendarEvents(updated);
  };

  const handleCalendarDelete = (id) => {
    const updated = calendarEvents.filter(item => item.id !== id);
    updateCalendarEvents(updated);
  };

  // Handle User Login
  const handleLogin = (e) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);

    // Simulate network delay for premium feel
    setTimeout(() => {
      const foundUser = users.find(
        (u) => u.username.toLowerCase() === username.toLowerCase().trim() && u.password === password
      );

      if (foundUser) {
        setCurrentUser(foundUser);
        localStorage.setItem('lhd_current_user', JSON.stringify(foundUser));
        
        // Dynamic Redirect based on role
        if (foundUser.role === 'Admin Bisnis Planning and Budgeting') {
          setActiveTab('view-budget');
          setPageTitle('Budgeting & RJPP (ABI/ABO)');
        } else if (foundUser.role === 'Admin HC') {
          setActiveTab('view-hc');
          setPageTitle('Human Capital & Demografi');
        } else if (foundUser.role === 'Admin Logistik') {
          setActiveTab('view-logistik');
          setPageTitle('Logistik & Valuasi Material');
        } else if (foundUser.role === 'Admin SCM') {
          setActiveTab('view-scm');
          setPageTitle('SCM & Kontrak Vendor');
        } else if (foundUser.role === 'Admin IT Asset') {
          setActiveTab('view-it-asset');
          setPageTitle('IT Asset PGE Lahendong');
        } else {
          setActiveTab('view-main');
          setPageTitle('Main Dashboard Executive');
        }

        setUsername('');
        setPassword('');
      } else {
        setLoginError('Username atau password salah.');
      }
      setIsLoggingIn(false);
    }, 800);
  };

  // Handle Logout
  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('lhd_current_user');
  };

  // Handle Hidden IT Tool Activation (Double click)
  const handleLogoDoubleClick = () => {
    setShowITModal(true);
    setItPinInput('');
    setIsPinVerified(false);
    setPinError('');
  };

  // Verify IT Override Code
  const handleVerifyPin = (e) => {
    e.preventDefault();
    if (itPinInput === 'IT2026') {
      setIsPinVerified(true);
      setPinError('');
    } else {
      setPinError('PIN salah! Khusus tim IT Area Lahendong.');
    }
  };

  // Register New User (IT Tool)
  const handleAddUser = (e) => {
    e.preventDefault();
    if (!newUsername.trim() || !newPassword.trim() || !newFullName.trim()) {
      alert('Semua field harus diisi!');
      return;
    }

    if (users.some((u) => u.username.toLowerCase() === newUsername.toLowerCase().trim())) {
      alert('Username sudah terdaftar.');
      return;
    }

    const newUser = {
      username: newUsername.toLowerCase().trim(),
      password: newPassword,
      role: newRole,
      fullName: newFullName,
      initials: newFullName.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase(),
    };

    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    localStorage.setItem('lhd_users', JSON.stringify(updatedUsers));

    // Clear form
    setNewUsername('');
    setNewPassword('');
    setNewFullName('');
    setNewRole('Viewer');
    
    setUserCreatedMessage(`User ${newUser.username} berhasil didaftarkan!`);
    setTimeout(() => setUserCreatedMessage(''), 3000);
  };

  // Delete User (IT Tool)
  const handleDeleteUser = (usernameToDelete) => {
    if (usernameToDelete === 'admin@lahendong.local' || usernameToDelete === 'viewer@lahendong.local') {
      alert('User bawaan (default) tidak dapat dihapus.');
      return;
    }

    if (confirm(`Apakah Anda yakin ingin menghapus user ${usernameToDelete}?`)) {
      const updatedUsers = users.filter((u) => u.username !== usernameToDelete);
      setUsers(updatedUsers);
      localStorage.setItem('lhd_users', JSON.stringify(updatedUsers));
    }
  };

  // Parse CSV/Documents and trigger Import Wizard Modal
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const extension = file.name.split('.').pop().toLowerCase();
    const sizeFormatted = (file.size / 1024).toFixed(1) + ' KB';

    if (extension === 'csv') {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target.result;
        const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
        if (lines.length === 0) {
          alert('File CSV kosong.');
          return;
        }

        const separator = text.includes(';') ? ';' : ',';
        
        const parseCSVLine = (line, sep) => {
          const result = [];
          let current = '';
          let inQuotes = false;
          for (let idx = 0; idx < line.length; idx++) {
            const char = line[idx];
            if (char === '"') {
              inQuotes = !inQuotes;
            } else if (char === sep && !inQuotes) {
              result.push(current.trim().replace(/^["']|["']$/g, ''));
              current = '';
            } else {
              current += char;
            }
          }
          result.push(current.trim().replace(/^["']|["']$/g, ''));
          return result;
        };

        const parsedAllRows = lines.map(line => parseCSVLine(line, separator));
        const headerIdx = findHeaderRowIndex(parsedAllRows);
        const headers = Array.from(parsedAllRows[headerIdx] || []).map(h => String(h || '').trim());
        const parsedRows = parsedAllRows.slice(headerIdx + 1).filter(row => row.length > 0 && row.some(c => c.length > 0));

        // Auto-detect based on headers and filename
        const headersJoined = headers.join(' ').toLowerCase();
        const fileLower = file.name.toLowerCase();
        
        let detectedType = 'arsip';
        if (headersJoined.includes('tindak') || headersJoined.includes('isu') || headersJoined.includes('agenda') || fileLower.includes('mom')) {
          detectedType = 'mom';
        } else if (headersJoined.includes('nopok') || headersJoined.includes('jamlembur') || headersJoined.includes('lemburval') || fileLower.includes('lembur')) {
          detectedType = 'lembur_tad';
        } else if (headersJoined.includes('nopol') || headersJoined.includes('kir') || headersJoined.includes('stnk') || fileLower.includes('alat') || fileLower.includes('berat') || fileLower.includes('kendaraan') || fileLower.includes('aset')) {
          detectedType = 'alat_berat';
        } else if (headersJoined.includes('perbaikan') || headersJoined.includes('estimasi') || headersJoined.includes('realisasi') || fileLower.includes('perbaikan') || fileLower.includes('rumah')) {
          detectedType = 'perbaikan_rumdin';
        } else if (headersJoined.includes('fundcent') || headersJoined.includes('commititem') || headersJoined.includes('consumable') || fileLower.includes('budget') || fileLower.includes('anggaran') || fileLower.includes('abi') || fileLower.includes('abo')) {
          detectedType = 'budget_detail';
        } else if (headersJoined.includes('kontrak') || headersJoined.includes('vendor') || headersJoined.includes('nilai') || fileLower.includes('kontrak')) {
          detectedType = 'scm';
        } else if (headersJoined.includes('kategori') || headersJoined.includes('dokumen') || headersJoined.includes('arsip')) {
          detectedType = 'arsip';
        } else if (headersJoined.includes('item') || headersJoined.includes('material') || fileLower.includes('material') || fileLower.includes('stok')) {
          detectedType = 'logistik';
        } else if (fileLower.includes('mutasi')) {
          detectedType = 'hc';
        } else if (fileLower.includes('karyawan') || fileLower.includes('pekerja') || fileLower.includes('demografi') || fileLower.includes('profil') || fileLower.includes('profile') || fileLower.includes('hc') || fileLower.includes('hr') || headersJoined.includes('npk') || headersJoined.includes('nopek') || headersJoined.includes('nopeg') || headersJoined.includes('tgl_lahir') || headersJoined.includes('tgl_masuk')) {
          detectedType = 'karyawan';
        } else {
          detectedType = wizardDataType || 'arsip';
        }

        const initialIdxs = getBestIndices(headers, MAPPING_SPECS[detectedType] || {}, MAPPING_DEFAULTS[detectedType] || {});
        setCustomMappings(initialIdxs);

        setWizardFile({
          name: file.name,
          size: sizeFormatted,
          extension: 'csv'
        });
        setWizardHeaders(headers);
        setWizardRows(parsedRows);
        setWizardDataType(detectedType);
        setImportMode('append');
        setShowUploadWizard(true);
      };
      reader.readAsText(file);
    } else if (extension === 'xlsx' || extension === 'xls') {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = new Uint8Array(event.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const json = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
          
          if (json.length === 0) {
            alert('File Excel kosong atau tidak terbaca.');
            return;
          }

          const headerIdx = findHeaderRowIndex(json);
          const headers = Array.from(json[headerIdx] || []).map(h => String(h || '').trim());
          const parsedRows = json.slice(headerIdx + 1).map(row => (Array.isArray(row) ? row.map(cell => cell === null || cell === undefined ? '' : String(cell).trim()) : [])).filter(row => row.length > 0 && row.some(c => c.length > 0));

          // Auto-detect based on headers and filename
          const headersJoined = headers.join(' ').toLowerCase();
          const fileLower = file.name.toLowerCase();
          
          let detectedType = 'arsip';
          if (headersJoined.includes('tindak') || headersJoined.includes('isu') || headersJoined.includes('agenda') || fileLower.includes('mom')) {
            detectedType = 'mom';
          } else if (headersJoined.includes('nopok') || headersJoined.includes('jamlembur') || headersJoined.includes('lemburval') || fileLower.includes('lembur')) {
            detectedType = 'lembur_tad';
          } else if (headersJoined.includes('nopol') || headersJoined.includes('kir') || headersJoined.includes('stnk') || fileLower.includes('alat') || fileLower.includes('berat') || fileLower.includes('kendaraan') || fileLower.includes('aset')) {
            detectedType = 'alat_berat';
          } else if (headersJoined.includes('perbaikan') || headersJoined.includes('estimasi') || headersJoined.includes('realisasi') || fileLower.includes('perbaikan') || fileLower.includes('rumah')) {
            detectedType = 'perbaikan_rumdin';
          } else if (headersJoined.includes('fundcent') || headersJoined.includes('commititem') || headersJoined.includes('consumable') || fileLower.includes('budget') || fileLower.includes('anggaran') || fileLower.includes('abi') || fileLower.includes('abo')) {
            detectedType = 'budget_detail';
          } else if (headersJoined.includes('kontrak') || headersJoined.includes('vendor') || headersJoined.includes('nilai') || fileLower.includes('kontrak')) {
            detectedType = 'scm';
          } else if (headersJoined.includes('kategori') || headersJoined.includes('dokumen') || headersJoined.includes('arsip')) {
            detectedType = 'arsip';
          } else if (headersJoined.includes('item') || headersJoined.includes('material') || fileLower.includes('material') || fileLower.includes('stok')) {
            detectedType = 'logistik';
          } else if (fileLower.includes('mutasi')) {
            detectedType = 'hc';
          } else if (fileLower.includes('karyawan') || fileLower.includes('pekerja') || fileLower.includes('demografi') || fileLower.includes('profil') || fileLower.includes('profile') || fileLower.includes('hc') || fileLower.includes('hr') || headersJoined.includes('npk') || headersJoined.includes('nopek') || headersJoined.includes('nopeg') || headersJoined.includes('tgl_lahir') || headersJoined.includes('tgl_masuk')) {
            detectedType = 'karyawan';
          } else {
            detectedType = wizardDataType || 'arsip';
          }

          const initialIdxs = getBestIndices(headers, MAPPING_SPECS[detectedType] || {}, MAPPING_DEFAULTS[detectedType] || {});
          setCustomMappings(initialIdxs);

          setWorkbookRef(workbook);
          setExcelSheets(workbook.SheetNames);
          setSelectedSheet(firstSheetName);

          setWizardFile({
            name: file.name,
            size: sizeFormatted,
            extension: extension
          });
          setWizardHeaders(headers);
          setWizardRows(parsedRows);
          setWizardDataType(detectedType);
          setImportMode('append');
          setShowUploadWizard(true);
        } catch (err) {
          console.error("Excel parse error:", err);
          alert("Gagal membaca berkas Excel: " + err.message);
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      // Non-CSV files (.xlsx, .pdf, .docx, etc.)
      const simulatedHeaders = ['Properti Berkas', 'Keterangan Sistem'];
      const simulatedRows = [
        ['Nama File', file.name],
        ['Ukuran Berkas', sizeFormatted],
        ['Format Ekstensi', extension.toUpperCase()],
        ['MIME Type', file.type || 'application/octet-stream'],
        ['Status Enkripsi', 'Aman (Lulus Sensor HSSE PGE)']
      ];

      // Auto-detect category
      let detectedType = 'arsip';
      const nameLower = file.name.toLowerCase();
      if (nameLower.includes('mutasi')) {
        detectedType = 'hc';
      } else if (nameLower.includes('lembur')) {
        detectedType = 'lembur_tad';
      } else if (nameLower.includes('hc') || nameLower.includes('karyawan') || nameLower.includes('pekerja') || nameLower.includes('demografi') || nameLower.includes('profil') || nameLower.includes('profile') || nameLower.includes('hr')) {
        detectedType = 'karyawan';
      } else if (nameLower.includes('mom') || nameLower.includes('notulen') || nameLower.includes('rapat')) {
        detectedType = 'mom';
      } else if (nameLower.includes('alat') || nameLower.includes('berat') || nameLower.includes('kendaraan') || nameLower.includes('perbaikan') || nameLower.includes('rumah') || nameLower.includes('logistik') || nameLower.includes('material') || nameLower.includes('gudang')) {
        if (nameLower.includes('alat') || nameLower.includes('berat') || nameLower.includes('kendaraan')) detectedType = 'alat_berat';
        else if (nameLower.includes('perbaikan') || nameLower.includes('rumah')) detectedType = 'perbaikan_rumdin';
        else detectedType = 'logistik';
      } else if (nameLower.includes('budget') || nameLower.includes('anggaran') || nameLower.includes('abi') || nameLower.includes('abo')) {
        detectedType = 'budget_detail';
      }

      setCustomMappings({});
      setWizardFile({
        name: file.name,
        size: sizeFormatted,
        extension: extension
      });
      setWizardHeaders(simulatedHeaders);
      setWizardRows(simulatedRows);
      setWizardDataType(detectedType);
      setImportMode('append');
      setShowUploadWizard(true);
    }

    e.target.value = ''; // Reset input element
  };

  // Handle Worksheet Sheet change for Excel
  const handleSheetChange = (sheetName) => {
    if (!workbookRef) return;
    try {
      const worksheet = workbookRef.Sheets[sheetName];
      const json = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
      if (json.length === 0) {
        alert('Lembar kerja kosong.');
        return;
      }
      setSelectedSheet(sheetName);
      const headerIdx = findHeaderRowIndex(json);
      const headers = json[headerIdx].map(h => String(h || '').trim());
      const parsedRows = json.slice(headerIdx + 1).map(row => row.map(cell => cell === null || cell === undefined ? '' : String(cell).trim())).filter(row => row.length > 0 && row.some(c => c.length > 0));

      // Auto-detect category based on headers
      const headersJoined = headers.join(' ').toLowerCase();
      let detectedType = 'arsip';
      if (headersJoined.includes('tindak') || headersJoined.includes('isu') || headersJoined.includes('agenda')) {
        detectedType = 'mom';
      } else if (headersJoined.includes('nopok') || headersJoined.includes('jamlembur') || headersJoined.includes('lemburval')) {
        detectedType = 'lembur_tad';
      } else if (headersJoined.includes('nopol') || headersJoined.includes('kir') || headersJoined.includes('stnk') || headersJoined.includes('alat') || headersJoined.includes('berat') || headersJoined.includes('kendaraan')) {
        detectedType = 'alat_berat';
      } else if (headersJoined.includes('perbaikan') || headersJoined.includes('estimasi') || headersJoined.includes('realisasi')) {
        detectedType = 'perbaikan_rumdin';
      } else if (headersJoined.includes('fundcent') || headersJoined.includes('commititem') || headersJoined.includes('consumable')) {
        detectedType = 'budget_detail';
      } else if (headersJoined.includes('kontrak') || headersJoined.includes('vendor') || headersJoined.includes('nilai')) {
        detectedType = 'scm';
      } else if (headersJoined.includes('kategori') || headersJoined.includes('dokumen') || headersJoined.includes('arsip')) {
        detectedType = 'arsip';
      } else if (headersJoined.includes('item') || headersJoined.includes('material') || headersJoined.includes('stok')) {
        detectedType = 'logistik';
      }

      const initialIdxs = getBestIndices(headers, MAPPING_SPECS[detectedType] || {}, MAPPING_DEFAULTS[detectedType] || {});
      setCustomMappings(initialIdxs);
      setWizardHeaders(headers);
      setWizardRows(parsedRows);
      setWizardDataType(detectedType);
    } catch (err) {
      console.error("Error changing worksheet:", err);
      alert("Gagal memuat lembar kerja: " + err.message);
    }
  };

  // Confirm Import from Wizard
  const handleImportConfirm = () => {
    if (!wizardFile) return;
    setIsImporting(true);

    try {
      setTimeout(() => {
        try {
          const timestamp = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Makassar' });
          const isSpreadsheet = ['csv', 'xlsx', 'xls'].includes(wizardFile.extension);
          let importedCount = isSpreadsheet ? wizardRows.length : 1;

          const cleanInt = (v) => {
            if (v === undefined || v === -1 || v === null) return 0;
            return parseInt(String(v).replace(/[^0-9-]/g, '')) || 0;
          };
          const cleanFloat = (v) => {
            if (v === undefined || v === -1 || v === null) return 0;
            return parseFloat(String(v).replace(/[^0-9.-]/g, '')) || 0;
          };
          const cleanString = (v) => {
            if (v === undefined || v === -1 || v === null) return '';
            return String(v).trim();
          };
          const getVal = (row, fieldKey, fallback = '') => {
            const idx = customMappings[fieldKey];
            if (idx === undefined || idx === -1 || !row) return fallback;
            return row[idx] !== undefined ? row[idx] : fallback;
          };

          if (isSpreadsheet) {
            if (wizardDataType === 'mom') {
              const newMomItems = wizardRows.map((row, idx) => {
                const fungsi = cleanString(getVal(row, 'fungsi', 'IT'));
                const isu = cleanString(getVal(row, 'isu', 'Isu Baru'));
                const tindak_lanjut = cleanString(getVal(row, 'tindak', 'Tindak Lanjut'));
                const status = cleanString(getVal(row, 'status', 'On Progress'));

                let statusColor = 'bg-yellow-100 text-yellow-800';
                if (status.toLowerCase().includes('selesai') || status.toLowerCase().includes('done') || status.toLowerCase().includes('sukses')) {
                  statusColor = 'bg-green-100 text-green-800';
                } else if (status.toLowerCase().includes('pending') || status.toLowerCase().includes('tunda') || status.toLowerCase().includes('red')) {
                  statusColor = 'bg-red-100 text-red-800';
                }
                return { id: Date.now() + idx, fungsi, isu, tindak_lanjut, status, statusColor };
              });
              const updatedMom = importMode === 'overwrite' ? newMomItems : [...newMomItems, ...momList];
              updateMomList(updatedMom);

            } else if (wizardDataType === 'scm') {
              const newScmItems = wizardRows.map((row, idx) => {
                const nomor = cleanString(getVal(row, 'nomor', `KTR-${Date.now()}-${idx}`));
                const nama = cleanString(getVal(row, 'nama', 'Kontrak Tanpa Nama'));
                const vendor = cleanString(getVal(row, 'vendor', 'PT Vendor'));
                const nilai = cleanInt(getVal(row, 'nilai', '0'));
                const mulai = parseExcelDate(getVal(row, 'mulai', '')) || new Date().toISOString().split('T')[0];
                const selesai = parseExcelDate(getVal(row, 'selesai', '')) || new Date().toISOString().split('T')[0];
                let progres = cleanInt(getVal(row, 'progres', '0'));
                if (progres > 100) progres = 100;
                const status = cleanString(getVal(row, 'status', 'Aktif'));
                const fungsi = cleanString(getVal(row, 'fungsi', 'BS'));
                return { id: Date.now() + idx, nomor, nama, vendor, nilai, mulai, selesai, progres, status, fungsi };
              });
              const updatedScm = importMode === 'overwrite' ? newScmItems : [...newScmItems, ...scmList];
              updateScmList(updatedScm);
            } else if (wizardDataType === 'karyawan') {
              const newKaryawan = wizardRows.map((row, idx) => {
                const npk = cleanString(getVal(row, 'npk', ''));
                const nama = cleanString(getVal(row, 'nama', 'Nama Karyawan'));
                const gender = cleanString(getVal(row, 'gender', 'Pria'));
                const jabatan = cleanString(getVal(row, 'jabatan', 'Staff'));
                const fungsi = cleanString(getVal(row, 'fungsi', 'BS')).toUpperCase();
                const pendidikan = cleanString(getVal(row, 'pendidikan', 'S1'));
                const tgl_lahir = parseExcelDate(getVal(row, 'tgl_lahir', '1990-01-01'));
                const status = cleanString(getVal(row, 'status', 'PWTT'));
                const tgl_masuk = parseExcelDate(getVal(row, 'tgl_masuk', '2015-01-01'));
                return { id: Date.now() + idx, npk, nama, gender, jabatan, fungsi, pendidikan, tgl_lahir, status, tgl_masuk };
              });
              const updated = importMode === 'overwrite' ? newKaryawan : [...newKaryawan, ...karyawanList];
              updateKaryawanList(updated);

            } else if (wizardDataType === 'hc') {
              const newMutations = wizardRows.map((row, idx) => {
                let bulanVal = getVal(row, 'bulan', '');
                const numBulan = Number(bulanVal);
                if (!isNaN(numBulan) && numBulan > 20000 && numBulan < 100000) {
                  const formattedDate = parseExcelDate(bulanVal);
                  const [y, mStr] = formattedDate.split('-');
                  const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
                  const mIdx = parseInt(mStr, 10) - 1;
                  if (mIdx >= 0 && mIdx < 12) {
                    bulanVal = `${months[mIdx]} ${y}`;
                  }
                }
                const bulan = cleanString(bulanVal);
                const nama = cleanString(getVal(row, 'nama', 'Nama Pegawai Baru'));
                const jenis = cleanString(getVal(row, 'jenis', 'Masuk'));
                const fungsi = cleanString(getVal(row, 'fungsi', 'BS'));
                const keterangan = cleanString(getVal(row, 'keterangan', 'Diimpor via CSV'));
                return { id: Date.now() + idx, bulan, nama, jenis, fungsi, keterangan };
              });
              const updatedMutations = importMode === 'overwrite' ? newMutations : [...newMutations, ...hcMutations];
              updateHcMutations(updatedMutations);

            } else if (wizardDataType === 'lembur_tad') {
              const newLemburItems = wizardRows.map((row, idx) => {
                const nopok = cleanString(getVal(row, 'nopok', '-'));
                const nama = cleanString(getVal(row, 'nama', 'Pekerja TAD'));
                const jabatan = cleanString(getVal(row, 'jabatan', 'Staff'));
                const fungsi = cleanString(getVal(row, 'fungsi', 'BUSINESS SUPPORT'));
                const upah = cleanInt(getVal(row, 'upah', '0'));
                const jamLembur = cleanFloat(getVal(row, 'jamLembur', '0'));
                const lemburVal = cleanInt(getVal(row, 'lemburVal', '0'));
                let periodeVal = getVal(row, 'periode', 'Mei 2026');
                const numPeriode = Number(periodeVal);
                if (!isNaN(numPeriode) && numPeriode > 20000 && numPeriode < 100000) {
                  const formattedDate = parseExcelDate(periodeVal);
                  const [y, mStr] = formattedDate.split('-');
                  const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
                  const mIdx = parseInt(mStr, 10) - 1;
                  if (mIdx >= 0 && mIdx < 12) {
                    periodeVal = `${months[mIdx]} ${y}`;
                  }
                }
                const periode = cleanString(periodeVal);
                return { id: Date.now() + idx, nopok, nama, jabatan, fungsi, upah, jamLembur, lemburVal, periode };
              });
              const updatedLembur = importMode === 'overwrite' ? newLemburItems : [...newLemburItems, ...lemburTadList];
              updateLemburTadList(updatedLembur);

            } else if (wizardDataType === 'logistik') {
              const newLogistikItems = wizardRows.map((row, idx) => {
                const nama = cleanString(getVal(row, 'nama', 'Item Material'));
                const fungsi = cleanString(getVal(row, 'fungsi', 'MTC'));
                const masuk = cleanString(getVal(row, 'masuk', '0'));
                const keluar = cleanString(getVal(row, 'keluar', '0'));
                const saldo = cleanString(getVal(row, 'saldo', '0'));
                const status = cleanString(getVal(row, 'status', 'Aman'));
                return { id: Date.now() + idx, nama, fungsi, masuk, keluar, saldo, status };
              });
              const updatedLogistik = importMode === 'overwrite' ? newLogistikItems : [...newLogistikItems, ...stokList];
              updateStokList(updatedLogistik);

            } else if (wizardDataType === 'alat_berat') {
              const newAlatBerat = wizardRows.map((row, idx) => {
                const nopol = cleanString(getVal(row, 'nopol', '-'));
                const tahun = cleanString(getVal(row, 'tahun', '-'));
                const jenis = cleanString(getVal(row, 'jenis', 'TMC'));
                const alokasi = cleanString(getVal(row, 'alokasi', 'LHD-3'));
                const merk = cleanString(getVal(row, 'merk', 'TADANO'));
                const model = cleanString(getVal(row, 'model', '-'));
                const stnk = cleanString(getVal(row, 'stnk', '-'));
                const pajak = cleanString(getVal(row, 'pajak', '-'));
                const kir = cleanString(getVal(row, 'kir', '-'));
                const status = cleanString(getVal(row, 'status', 'AMAN'));
                const kondisi = cleanString(getVal(row, 'kondisi', 'Baik'));
                return { id: Date.now() + idx, nopol, tahun, jenis, alokasi, merk, model, stnk, pajak, kir, status, kondisi };
              });
              const updatedAlatBerat = importMode === 'overwrite' ? newAlatBerat : [...newAlatBerat, ...alatBeratList];
              updateAlatBeratList(updatedAlatBerat);

            } else if (wizardDataType === 'perbaikan_rumdin') {
              const newPerbaikan = wizardRows.map((row, idx) => {
                const lokasi = cleanString(getVal(row, 'lokasi', 'Rumah Dinas'));
                const pekerjaan = cleanString(getVal(row, 'pekerjaan', 'Perbaikan Rutin'));
                const estimasi = cleanInt(getVal(row, 'estimasi', '0'));
                const realisasi = cleanInt(getVal(row, 'realisasi', '0'));
                const status = cleanString(getVal(row, 'status', 'Selesai'));
                const keterangan = cleanString(getVal(row, 'keterangan', '-'));
                return { id: Date.now() + idx, lokasi, pekerjaan, estimasi, realisasi, status, keterangan };
              });
              const updatedPerbaikan = importMode === 'overwrite' ? newPerbaikan : [...newPerbaikan, ...perbaikanList];
              updatePerbaikanList(updatedPerbaikan);

            } else if (wizardDataType === 'budget_detail') {
              const newBudgetDetails = wizardRows.map((row, idx) => {
                const fundCent = cleanString(getVal(row, 'fundCent', 'C0211001'));
                const name = cleanString(getVal(row, 'name', 'Ops. LHD'));
                const commitItem = cleanString(getVal(row, 'commitItem', '6001006120'));
                const text = cleanString(getVal(row, 'text', 'EMPLOYEE TRAVEL'));
                const budget = cleanInt(getVal(row, 'budget', '0'));
                const consumed = cleanInt(getVal(row, 'consumed', '0'));
                const actual = cleanInt(getVal(row, 'actual', '0'));
                const available = cleanInt(getVal(row, 'available', '0'));
                
                let kategori = cleanString(getVal(row, 'kategori', '')).toUpperCase();
                if (kategori !== 'ABI' && kategori !== 'ABO') {
                  if (fundCent.toUpperCase().startsWith('I') || text.toLowerCase().includes('investasi') || name.toLowerCase().includes('investasi') || text.toLowerCase().includes('drill') || name.toLowerCase().includes('drill')) {
                    kategori = 'ABI';
                  } else {
                    kategori = 'ABO';
                  }
                }
                return { id: Date.now() + idx, fundCent, name, commitItem, text, budget, consumed, actual, available, kategori };
              });
              const updatedBudgetDetails = importMode === 'overwrite' ? newBudgetDetails : [...newBudgetDetails, ...budgetDetailsList];
              updateBudgetDetailsList(updatedBudgetDetails);

            } else if (wizardDataType === 'arsip') {
              const newDocs = wizardRows.map((row, idx) => {
                const nama = cleanString(getVal(row, 'nama', wizardFile.name));
                const kategori = cleanString(getVal(row, 'kategori', 'Umum'));
                const fungsi = cleanString(getVal(row, 'fungsi', 'IT'));
                const tanggal = parseExcelDate(getVal(row, 'tanggal', '')) || new Date().toISOString().split('T')[0];
                const keterangan = cleanString(getVal(row, 'keterangan', 'Dokumen diimpor'));
                const ukuran = cleanString(getVal(row, 'ukuran', wizardFile.size));
                return { id: Date.now() + idx, nama, kategori, fungsi, tanggal, keterangan, ukuran };
              });
              const updatedArsip = importMode === 'overwrite' ? newDocs : [...newDocs, ...arsipList];
              updateArsipList(updatedArsip);
            }
          } else {
            // Document upload: Add document reference
            let docCategory = 'Umum';
            let docFungsi = 'IT';
            if (wizardDataType === 'scm') { docCategory = 'Kontrak & SCM'; docFungsi = 'SCM'; }
            else if (wizardDataType === 'hc') { docCategory = 'Laporan Bulanan'; docFungsi = 'HC'; }
            else if (wizardDataType === 'karyawan') { docCategory = 'Profil Karyawan'; docFungsi = 'HC'; }
            else if (wizardDataType === 'lembur_tad') { docCategory = 'Laporan Bulanan'; docFungsi = 'HC'; }
            else if (wizardDataType === 'logistik') { docCategory = 'Laporan Bulanan'; docFungsi = 'LOG'; }
            else if (wizardDataType === 'alat_berat') { docCategory = 'Laporan Bulanan'; docFungsi = 'LOG'; }
            else if (wizardDataType === 'perbaikan_rumdin') { docCategory = 'Laporan Bulanan'; docFungsi = 'LOG'; }
            else if (wizardDataType === 'budget_detail') { docCategory = 'Laporan Bulanan'; docFungsi = 'BS'; }
            else if (wizardDataType === 'mom') { docCategory = 'MOM Rapat'; docFungsi = 'BS'; }

            const newDoc = {
              id: Date.now(),
              nama: wizardFile.name,
              kategori: docCategory,
              fungsi: docFungsi,
              tanggal: new Date().toISOString().split('T')[0],
              keterangan: `Unggahan berkas ${wizardFile.extension.toUpperCase()} untuk kategori ${wizardDataType}`,
              ukuran: wizardFile.size
            };
            const updatedArsip = [newDoc, ...arsipList];
            updateArsipList(updatedArsip);
          }

          const categoryLabel = 
            wizardDataType === 'karyawan' ? 'Data Karyawan Organik' :
            wizardDataType === 'hc' ? 'Human Capital (HC)' :
            wizardDataType === 'mom' ? 'Minutes of Meeting (MOM)' :
            wizardDataType === 'logistik' ? 'Logistik & Material' :
            wizardDataType === 'scm' ? 'SCM & Kontrak' :
            wizardDataType === 'lembur_tad' ? 'HC Lembur TAD' :
            wizardDataType === 'alat_berat' ? 'Logistik Alat Berat' :
            wizardDataType === 'perbaikan_rumdin' ? 'Logistik Perbaikan Rumdin' :
            wizardDataType === 'budget_detail' ? 'Budget Cost Center' :
            'IT Asset & Arsip Dokumen';

          const archiveEntry = {
            id: Date.now(),
            filename: wizardFile.name,
            fileSize: wizardFile.size,
            type: `${categoryLabel} (${wizardFile.extension.toUpperCase()})`,
            timestamp,
            rowCount: importedCount,
            uploadedBy: currentUser ? currentUser.fullName : 'Admin IT'
          };

          const updatedArchive = [archiveEntry, ...uploadArchive];
          updateUploadArchive(updatedArchive);

          setIsImporting(false);
          setShowUploadWizard(false);
          setWizardFile(null);
          setWizardRows([]);
          setWizardHeaders([]);
          setExcelSheets([]);
          setSelectedSheet('');
          setWorkbookRef(null);

          alert(`Berhasil mengurai dan mengimpor berkas ${archiveEntry.filename} ke kategori ${categoryLabel}.`);
        } catch (innerError) {
          console.error("Inner import error:", innerError);
          alert("Gagal mengimpor berkas: " + innerError.message);
          setIsImporting(false);
        }
      }, 1200);
    } catch (outerError) {
      console.error("Outer import error:", outerError);
      alert("Gagal memproses berkas: " + outerError.message);
      setIsImporting(false);
    }
  };

  // Add contract manually (Admin)
  const handleAddContract = (e) => {
    e.preventDefault();
    if (!newContractNum.trim() || !newContractName.trim() || !newContractVendor.trim() || !newContractValue) {
      alert('Mohon lengkapi data wajib kontrak!');
      return;
    }

    const valueNum = parseInt(newContractValue) || 0;
    const progressNum = parseInt(newContractProgress) || 0;

    const newContract = {
      id: Date.now(),
      nomor: newContractNum,
      nama: newContractName,
      vendor: newContractVendor,
      nilai: valueNum,
      mulai: newContractStart || new Date().toISOString().split('T')[0],
      selesai: newContractEnd || new Date().toISOString().split('T')[0],
      progres: progressNum > 100 ? 100 : progressNum,
      status: newContractStatus,
      fungsi: newContractFungsi
    };

    const updatedScm = [newContract, ...scmList];
    setScmList(updatedScm);
    localStorage.setItem('lhd_scm_list', JSON.stringify(updatedScm));

    // Clear form
    setNewContractNum('');
    setNewContractName('');
    setNewContractVendor('');
    setNewContractValue('');
    setNewContractStart('');
    setNewContractEnd('');
    setNewContractProgress(0);
    setNewContractStatus('Aktif');
    setNewContractFungsi('BS');
    setShowAddContractModal(false);

    // Save to upload history as manual activity
    const timestamp = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Makassar' });
    const archiveEntry = {
      id: Date.now(),
      filename: `Manual Entry: ${newContract.nomor}`,
      fileSize: '-',
      type: 'Monitoring Kontrak (SCM)',
      timestamp,
      rowCount: 1,
      uploadedBy: currentUser ? currentUser.fullName : 'Admin IT'
    };
    const updatedArchive = [archiveEntry, ...uploadArchive];
    setUploadArchive(updatedArchive);
    localStorage.setItem('lhd_upload_archive', JSON.stringify(updatedArchive));
  };

  // Delete SCM Contract
  const handleDeleteScm = (id) => {
    if (confirm('Apakah Anda yakin ingin menghapus data monitoring kontrak ini?')) {
      const updatedScm = scmList.filter(c => c.id !== id);
      setScmList(updatedScm);
      localStorage.setItem('lhd_scm_list', JSON.stringify(updatedScm));
    }
  };

  // Add budget manually (Admin)
  const handleAddBudget = (e) => {
    e.preventDefault();
    if (!newBudgetFundCent.trim() || !newBudgetName.trim() || !newBudgetCommitItem.trim() || !newBudgetText.trim() || !newBudgetVal) {
      alert('Mohon lengkapi semua data wajib!');
      return;
    }

    const bVal = parseInt(newBudgetVal) || 0;
    const cVal = parseInt(newBudgetConsumed) || 0;
    const aVal = parseInt(newBudgetActual) || 0;
    const avVal = bVal - cVal;

    const newItem = {
      id: Date.now(),
      fundCent: newBudgetFundCent,
      name: newBudgetName,
      commitItem: newBudgetCommitItem,
      text: newBudgetText,
      budget: bVal,
      consumed: cVal,
      actual: aVal,
      available: avVal,
      kategori: newBudgetKategori
    };

    const updated = [newItem, ...budgetDetailsList];
    updateBudgetDetailsList(updated);

    // Reset Form
    setNewBudgetFundCent('');
    setNewBudgetName('');
    setNewBudgetCommitItem('');
    setNewBudgetText('');
    setNewBudgetVal('');
    setNewBudgetConsumed('');
    setNewBudgetActual('');
    setNewBudgetKategori('ABO');
    setShowAddBudgetModal(false);

    // Add archive entry
    const timestamp = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Makassar' });
    const archiveEntry = {
      id: Date.now(),
      filename: `Manual Entry: Budget ${newItem.fundCent}`,
      fileSize: '-',
      type: 'Rincian Budgeting (ABI/ABO)',
      timestamp,
      rowCount: 1,
      uploadedBy: currentUser ? currentUser.fullName : 'Admin IT'
    };
    updateUploadArchive([archiveEntry, ...uploadArchive]);
  };

  // Add IT Asset manually (Admin)
  const handleAddAsset = (e) => {
    e.preventDefault();
    if (!newAssetName.trim() || !newAssetBrand.trim() || !newAssetSerial.trim() || !newAssetLokasi.trim()) {
      alert('Mohon lengkapi semua data wajib!');
      return;
    }

    const newItem = {
      id: Date.now(),
      nama: newAssetName,
      kategori: newAssetKategori,
      brand: newAssetBrand,
      serial: newAssetSerial,
      lokasi: newAssetLokasi,
      status: newAssetStatus
    };

    const updated = [newItem, ...assetList];
    updateAssetList(updated);

    // Reset Form
    setNewAssetName('');
    setNewAssetKategori('Server & Rack');
    setNewAssetBrand('');
    setNewAssetSerial('');
    setNewAssetLokasi('');
    setNewAssetStatus('Optimal');
    setShowAddAssetModal(false);

    // Add archive entry
    const timestamp = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Makassar' });
    const archiveEntry = {
      id: Date.now(),
      filename: `Manual Entry: Asset ${newItem.nama}`,
      fileSize: '-',
      type: 'IT Asset PGE Lahendong',
      timestamp,
      rowCount: 1,
      uploadedBy: currentUser ? currentUser.fullName : 'Admin IT'
    };
    updateUploadArchive([archiveEntry, ...uploadArchive]);
  };

  // Reset IT Asset Data (Self-service for testing uploads)
  const handleResetAssetData = (mode) => {
    if (mode === 'clear') {
      if (confirm('Apakah Anda yakin ingin menghapus SEMUA data IT Asset?')) {
        updateAssetList([]);
        alert('Semua data IT Asset berhasil dikosongkan!');
      }
    } else if (mode === 'default') {
      if (confirm('Apakah Anda yakin ingin mengembalikan data IT Asset ke default awal?')) {
        updateAssetList(initialAssetData);
        alert('Data IT Asset berhasil dikembalikan ke default awal!');
      }
    }
  };

  // Reset SCM Contract Data (Self-service for testing uploads)
  const handleResetScmData = (mode) => {
    if (mode === 'clear') {
      if (confirm('Apakah Anda yakin ingin menghapus SEMUA data kontrak monitoring?')) {
        setScmList([]);
        localStorage.setItem('lhd_scm_list', JSON.stringify([]));
        alert('Semua data kontrak berhasil dikosongkan!');
      }
    } else if (mode === 'default') {
      if (confirm('Apakah Anda yakin ingin mengembalikan data kontrak ke data default awal?')) {
        setScmList(initialScmData);
        localStorage.setItem('lhd_scm_list', JSON.stringify(initialScmData));
        alert('Data kontrak berhasil dikembalikan ke default awal!');
      }
    }
  };

  // Delete Document
  const handleDeleteArsip = (id) => {
    if (confirm('Apakah Anda yakin ingin menghapus arsip dokumen ini?')) {
      const updatedArsip = arsipList.filter(d => d.id !== id);
      setArsipList(updatedArsip);
      localStorage.setItem('lhd_arsip_list', JSON.stringify(updatedArsip));
    }
  };

  // Delete Upload Log
  const handleDeleteUploadLog = (id) => {
    if (confirm('Apakah Anda yakin ingin menghapus log riwayat unggahan ini? (Ini tidak akan menghapus data yang diimpor)')) {
      const updatedArchive = uploadArchive.filter(log => log.id !== id);
      setUploadArchive(updatedArchive);
      localStorage.setItem('lhd_upload_archive', JSON.stringify(updatedArchive));
    }
  };

  const triggerFileSelect = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleTabChange = (id, title) => {
    setActiveTab(id);
    setPageTitle(title);
  };

  // LOGIN SCREEN RENDER
  if (!currentUser) {
    return (
      <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-slate-950 font-sans">
        {/* Left pane: Pertamina PGE Lahendong Plant Visual (Hidden on mobile/tablet, showing on large screens) */}
        <div className="hidden lg:flex lg:col-span-7 xl:col-span-8 relative flex-col justify-between p-12 bg-slate-900 overflow-hidden">
          {/* Background image of PGE Lahendong */}
          <div 
            className="absolute inset-0 bg-cover bg-center transition-transform duration-[10000ms] hover:scale-105" 
            style={{ 
              backgroundImage: "url('/pge_lahendong.png')",
              filter: "brightness(0.55)"
            }}
          />
          {/* Color overlays to add corporate touch */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/30 to-slate-950/80" />

          {/* Logo and corporate text top */}
          <div className="relative z-10 flex items-center gap-3">
            <svg viewBox="0 0 120 90" className="w-16 h-12 shrink-0 drop-shadow-md" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M55 33 L90 33 L108 10 L73 10 Z" fill="#E52B2D" />
              <path d="M40 60 L73 60 L88 37 L55 37 Z" fill="#8DC63F" />
              <path d="M10 73 L38 73 L56 20 L28 20 Z" fill="#00529C" />
            </svg>
            <div className="flex flex-col text-left text-white drop-shadow">
              <span className="font-extrabold text-2xl leading-none uppercase tracking-tight">Pertamina</span>
              <span className="font-extrabold text-xs leading-none text-red-500 uppercase tracking-wider mt-1">Geothermal Energy</span>
            </div>
          </div>

          {/* Slogan and details bottom */}
          <div className="relative z-10 text-white max-w-2xl drop-shadow-lg">
            <span className="inline-block px-3 py-1 rounded-full text-[10px] font-bold tracking-widest bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 mb-4 uppercase">
              PLTP Area Lahendong
            </span>
            <h1 className="text-4xl xl:text-5xl font-black tracking-tight leading-tight">
              Sistem Informasi Executive & <br/>Management Dashboard
            </h1>
            <p className="text-slate-300 text-sm mt-4 leading-relaxed max-w-lg">
              Mengintegrasikan data operasional, anggaran, demografi SDM, serta logistik secara real-time guna mendukung pengambilan keputusan yang presisi dan strategis di Area Lahendong.
            </p>
            <div className="mt-8 flex items-center gap-6 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Production: 120 MW</span>
              </div>
              <div className="w-px h-4 bg-slate-800"></div>
              <div>
                <span>Standardisasi: ISO 50001 / ISO 14001</span>
              </div>
            </div>
          </div>
          
          {/* Footer inside left pane */}
          <div className="relative z-10 text-slate-500 text-[10px] flex justify-between items-center">
            <span>© {new Date().getFullYear()} PT Pertamina Geothermal Energy Tbk. All rights reserved.</span>
            <span className="font-semibold text-slate-400">Green Energy for the Nation</span>
          </div>
        </div>

        {/* Right pane: Login form (Full screen on mobile, 5 cols on lg screen) */}
        <div className="lg:col-span-5 xl:col-span-4 flex flex-col justify-center items-center p-6 md:p-12 bg-slate-950 relative overflow-hidden">
          {/* Background decorative glows */}
          <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full opacity-10 blur-[80px]" style={{ backgroundColor: PERTAMINA_BLUE }}></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full opacity-10 blur-[80px]" style={{ backgroundColor: PERTAMINA_GREEN }}></div>
          
          <div className="w-full max-w-md space-y-8 z-10 animate-[fadeIn_0.5s_ease-out]">
            {/* Header for mobile (PGE Logo shows up here only on mobile) */}
            <div className="flex flex-col items-center text-center lg:hidden mb-2">
              <div className="flex items-center gap-3 mb-3">
                <svg viewBox="0 0 120 90" className="w-12 h-9 shrink-0" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M55 33 L90 33 L108 10 L73 10 Z" fill="#E52B2D" />
                  <path d="M40 60 L73 60 L88 37 L55 37 Z" fill="#8DC63F" />
                  <path d="M10 73 L38 73 L56 20 L28 20 Z" fill="#00529C" />
                </svg>
                <div className="flex flex-col text-left text-white">
                  <span className="font-extrabold text-xl leading-none uppercase tracking-tight">Pertamina</span>
                  <span className="font-extrabold text-[10px] leading-none text-red-500 uppercase tracking-wider mt-0.5">Geothermal Energy</span>
                </div>
              </div>
              <h2 className="text-md font-extrabold text-white tracking-tight">AREA LAHENDONG PORTAL</h2>
              <p className="text-slate-400 text-[10px] mt-0.5">Executive & Management Dashboard</p>
            </div>

            {/* Title on large screen */}
            <div className="hidden lg:block text-left">
              <h2 className="text-2xl font-black text-white tracking-tight uppercase">Login Portal</h2>
              <p className="text-slate-400 text-xs mt-1">Silakan masuk menggunakan kredensial IT Anda.</p>
            </div>

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-5 bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 backdrop-blur-xl">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2" htmlFor="username">
                  Username / Email IT
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    id="username"
                    type="text"
                    required
                    placeholder="name@lahendong.local"
                    className="w-full pl-10 pr-4 py-3 bg-slate-800/50 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent transition-all text-xs focus:text-white"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2" htmlFor="password">
                  Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-10 py-3 bg-slate-800/50 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent transition-all text-xs focus:text-white"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {loginError && (
                <div className="bg-red-950/40 border border-red-900/60 text-red-300 px-4 py-2.5 rounded-xl text-xs flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95 disabled:opacity-50 text-xs uppercase tracking-wider cursor-pointer"
                style={{ backgroundColor: PERTAMINA_BLUE }}
              >
                {isLoggingIn ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Memverifikasi...</span>
                  </>
                ) : (
                  <span>Masuk Dashboard</span>
                )}
              </button>
            </form>

            {/* Branded Quick Sign-in Help Panel */}
            <div className="pt-4 border-t border-slate-800/80 text-[11px] bg-slate-900/20 p-4 rounded-2xl border border-slate-800/50 w-full">
              <p className="text-slate-400 font-bold mb-3 flex items-center gap-1.5 uppercase tracking-wide">
                <Key className="w-3.5 h-3.5 text-blue-400" /> Demo Akses / Kredensial Login:
              </p>
              <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1 text-left">
                <div className="p-2 bg-slate-950/40 rounded border border-slate-800/60 text-slate-400">
                  <p className="font-bold text-slate-300 text-[10px] mb-1">1. Global Admin (Akses Penuh + Upload)</p>
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span>admin@lahendong.local</span>
                    <span className="text-slate-300 select-all bg-slate-900 px-1 py-0.5 rounded border border-slate-800">adminLHD2026!</span>
                  </div>
                </div>

                <div className="p-2 bg-slate-950/40 rounded border border-slate-800/60 text-slate-400">
                  <p className="font-bold text-slate-300 text-[10px] mb-1">2. Manager BS (Akses Visual Penuh + Feedback)</p>
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span>rinson@lahendong.local</span>
                    <span className="text-slate-300 select-all bg-slate-900 px-1 py-0.5 rounded border border-slate-800">rinsonLHD2026!</span>
                  </div>
                </div>

                <div className="p-2 bg-slate-950/40 rounded border border-slate-800/60 text-slate-400">
                  <p className="font-bold text-slate-300 text-[10px] mb-1">3. Admin IT Asset (Hanya Tab IT Asset)</p>
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span>it@lahendong.local</span>
                    <span className="text-slate-300 select-all bg-slate-900 px-1 py-0.5 rounded border border-slate-800">itLHD2026!</span>
                  </div>
                </div>

                <div className="p-2 bg-slate-950/40 rounded border border-slate-800/60 text-slate-400">
                  <p className="font-bold text-slate-300 text-[10px] mb-1">4. Admin Budgeting (Hanya Tab Budget)</p>
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span>budget@lahendong.local</span>
                    <span className="text-slate-300 select-all bg-slate-900 px-1 py-0.5 rounded border border-slate-800">budgetLHD2026!</span>
                  </div>
                </div>

                <div className="p-2 bg-slate-950/40 rounded border border-slate-800/60 text-slate-400">
                  <p className="font-bold text-slate-300 text-[10px] mb-1">5. Admin Human Capital (Hanya Tab HC)</p>
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span>hc@lahendong.local</span>
                    <span className="text-slate-300 select-all bg-slate-900 px-1 py-0.5 rounded border border-slate-800">hcLHD2026!</span>
                  </div>
                </div>

                <div className="p-2 bg-slate-950/40 rounded border border-slate-800/60 text-slate-400">
                  <p className="font-bold text-slate-300 text-[10px] mb-1">6. Admin SCM & Kontrak (Hanya Tab SCM)</p>
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span>scm@lahendong.local</span>
                    <span className="text-slate-300 select-all bg-slate-900 px-1 py-0.5 rounded border border-slate-800">scmLHD2026!</span>
                  </div>
                </div>

                <div className="p-2 bg-slate-950/40 rounded border border-slate-800/60 text-slate-400">
                  <p className="font-bold text-slate-300 text-[10px] mb-1">7. Admin Logistik & Mat. (Hanya Tab Logistik)</p>
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span>logistik@lahendong.local</span>
                    <span className="text-slate-300 select-all bg-slate-900 px-1 py-0.5 rounded border border-slate-800">logistikLHD2026!</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Mobile-only footer */}
            <div className="text-center lg:hidden text-slate-600 text-[10px] pt-4">
              © {new Date().getFullYear()} PT Pertamina Geothermal Energy Tbk.
            </div>
          </div>
        </div>
      </div>
    );
  }

  // MAIN DASHBOARD VIEW
  const isSpreadsheet = !!wizardFile && ['csv', 'xlsx', 'xls'].includes(wizardFile.extension);

  // 1. Calculate Dynamic Lembur Data (Tren Biaya Lembur)
  const dynamicLemburData = lemburTadList.length > 0 ? (() => {
    const grouped = lemburTadList.reduce((acc, curr) => {
      const p = curr.periode ? curr.periode.split(' ')[0] : 'Mei';
      const valMillions = (Number(curr.lemburVal) || 0) / 1000000;
      acc[p] = (acc[p] || 0) + valMillions;
      return acc;
    }, {});
    
    const monthOrder = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    return Object.entries(grouped)
      .map(([name, value]) => ({ name, value: parseFloat(value.toFixed(1)) }))
      .sort((a, b) => monthOrder.indexOf(a.name) - monthOrder.indexOf(b.name));
  })() : lemburData;

  // 2. Calculate Dynamic Donut Data (Sebaran Lembur per Fungsi)
  const dynamicDonutData = lemburTadList.length > 0 ? (() => {
    const totalHours = lemburTadList.reduce((acc, curr) => acc + (Number(curr.jamLembur) || 0), 0);
    const grouped = lemburTadList.reduce((acc, curr) => {
      const f = curr.fungsi ? curr.fungsi.trim().toUpperCase() : 'LAINNYA';
      acc[f] = (acc[f] || 0) + (Number(curr.jamLembur) || 0);
      return acc;
    }, {});
    
    const colors = {
      'BUSINESS SUPPORT': '#00529C',
      'BS': '#00529C',
      'MAINTENANCE': '#8DC63F',
      'MTC': '#8DC63F',
      'HSSE': '#E52B2D',
      'SUPPLY CHAIN': '#F59E0B',
      'SCM': '#F59E0B',
      'OPERATIONAL': '#8884d8',
      'OP': '#8884d8',
      'LOGISTIK': '#9333ea',
      'LOG': '#9333ea'
    };

    return Object.entries(grouped).map(([name, val]) => {
      const pct = totalHours > 0 ? Math.round((val / totalHours) * 100) : 0;
      const displayName = name.split(' ').map(w => w.charAt(0) + w.slice(1).toLowerCase()).join(' ');
      return {
        name: displayName,
        value: pct,
        color: colors[name] || colors[name.toUpperCase()] || '#6b7280'
      };
    }).filter(d => d.value > 0);
  })() : donutData;

  // 3. Calculate Total Lembur Value for Summary Card
  const totalLemburVal = lemburTadList.reduce((acc, curr) => acc + (Number(curr.lemburVal) || 0), 0);
  const formattedTotalLembur = totalLemburVal > 0 
    ? (totalLemburVal >= 1000000 
        ? `Rp ${(totalLemburVal / 1000000).toFixed(1)} Jt` 
        : `Rp ${(totalLemburVal / 1000).toFixed(0)} Rb`)
    : 'Rp 842 Jt';

  // 4. Calculate Dynamic ABO/ABI totals
  const aboBudgetTotal = budgetDetailsList
    .filter(item => item.kategori === 'ABO')
    .reduce((acc, curr) => acc + (Number(curr.budget) || 0), 0);
  const aboActualTotal = budgetDetailsList
    .filter(item => item.kategori === 'ABO')
    .reduce((acc, curr) => acc + (Number(curr.actual) || 0), 0);
  
  const abiBudgetTotal = budgetDetailsList
    .filter(item => item.kategori === 'ABI')
    .reduce((acc, curr) => acc + (Number(curr.budget) || 0), 0);
  const abiActualTotal = budgetDetailsList
    .filter(item => item.kategori === 'ABI')
    .reduce((acc, curr) => acc + (Number(curr.actual) || 0), 0);

  const aboPercentage = aboBudgetTotal > 0 ? Math.round((aboActualTotal / aboBudgetTotal) * 100) : 0;
  const abiPercentage = abiBudgetTotal > 0 ? Math.round((abiActualTotal / abiBudgetTotal) * 100) : 0;

  const formatMiliar = (val) => {
    if (!val || val === 0) return 'Rp 0 M';
    const valM = val / 1000000000;
    const formatted = valM.toFixed(1);
    if (formatted.endsWith('.0')) {
      return `Rp ${formatted.slice(0, -2)} M`;
    }
    return `Rp ${formatted} M`;
  };

  // 5. Dynamic HC & Karyawan Calculations
  const calculateAge = (birthDateStr) => {
    if (!birthDateStr) return 0;
    const birthDate = new Date(birthDateStr);
    if (isNaN(birthDate.getTime())) return 0;
    const today = new Date('2026-06-25');
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const getGender = (emp) => {
    if (emp.gender) {
      const g = emp.gender.toLowerCase();
      if (g.startsWith('p') || g.includes('laki') || g.includes('male') || g === 'pria' || g === 'l') return 'Pria';
      if (g.startsWith('w') || g.includes('perempuan') || g.includes('female') || g === 'wanita' || g === 'p') return 'Wanita';
    }
    const name = (emp.nama || '').toLowerCase();
    if (
      name.includes('amelia') || name.includes('siti') || name.includes('grasela') || 
      name.includes('nancy') || name.includes('meike') || name.includes('theresia') || 
      name.includes('vanda') || name.includes('angelique') || name.includes('priscilia') ||
      name.includes('rahma') || name.includes('putri') || name.includes('sri') || name.includes('dewi')
    ) {
      return 'Wanita';
    }
    return 'Pria';
  };

  const getPendidikan = (emp) => {
    if (emp.pendidikan) {
      const p = emp.pendidikan.toUpperCase().trim();
      if (p.includes('SMP')) return 'SMP';
      if (p.includes('SMA') || p.includes('SMK') || p.includes('SLTA')) return 'SMA';
      if (p.includes('D3') || p.includes('D-III') || p.includes('DIPLOMA')) return 'D3';
      if (p.includes('S1') || p.includes('SARJANA')) return 'S1';
      if (p.includes('S2') || p.includes('MAGISTER')) return 'S2';
      return p;
    }
    const role = (emp.peran || '').toLowerCase();
    if (role.includes('admin') || role.includes('analyst') || role.includes('support')) return 'S1';
    if (role.includes('pemuka') || role.includes('leader')) return 'D3';
    return 'SMA';
  };

  const getTadAge = (tad) => {
    const hash = (tad.nama || '').length + (tad.id || 0);
    return 22 + (hash % 30);
  };

  const normalizeFungsi = (f) => {
    if (!f) return 'Lainnya';
    const val = f.toUpperCase().trim();
    if (val.includes('BS') || val.includes('BUSINESS') || val.includes('SUPPORT') || val.includes('FINANCE') || val.includes('HR') || val.includes('HC') || val.includes('GA') || val.includes('GENERAL')) return 'BS';
    if (val.includes('SCM') || val.includes('LOGISTIC') || val.includes('PROCURE') || val.includes('BUYER')) return 'SCM';
    if (val.includes('MTC') || val.includes('MAINTENANCE') || val.includes('ENG')) return 'MTC';
    if (val.includes('HSSE') || val.includes('SAFETY')) return 'HSSE';
    if (val.includes('OP') || val.includes('OPERATION') || val.includes('PROD') || val.includes('SHIFT')) return 'OP';
    if (val.includes('QA') || val.includes('QC')) return 'QA/QC';
    if (val.includes('IT') || val.includes('DEV')) return 'IT';
    return val;
  };

  const getRetirementDetails = (emp) => {
    if (!emp.tgl_lahir) return null;
    const birthDate = new Date(emp.tgl_lahir);
    if (isNaN(birthDate.getTime())) return null;
    const birthYear = birthDate.getFullYear();
    
    let retirementYear = birthYear + 56;
    let retirementDateStr = `${retirementYear}-${String(birthDate.getMonth() + 1).padStart(2, '0')}-${String(birthDate.getDate()).padStart(2, '0')}`;
    let keterangan = 'Pensiun Normal';
    
    if (emp.status === 'Pensiun' || emp.status === 'Pensiun Dini') {
      keterangan = 'Pensiun Dini';
      if (emp.nama === 'Hanny Lumentut') {
        retirementYear = 2024;
        retirementDateStr = '2024-08-01';
      } else {
        retirementYear = birthYear + 54;
        retirementDateStr = `${retirementYear}-${String(birthDate.getMonth() + 1).padStart(2, '0')}-${String(birthDate.getDate()).padStart(2, '0')}`;
      }
    }
    
    return {
      tahun: String(retirementYear),
      tanggal: retirementDateStr,
      keterangan
    };
  };

  // Compute active organic (age < 56 AND status is not Pensiun)
  const activeOrganik = karyawanList.filter(emp => {
    const age = calculateAge(emp.tgl_lahir);
    return age < 56 && emp.status !== 'Pensiun' && emp.status !== 'Pensiun Dini';
  });
  
  const activeOrganikCount = activeOrganik.length;
  const tadCount = tadWorkers.length;
  const totalHeadcount = activeOrganikCount + tadCount;

  const avgAge = activeOrganik.length > 0
    ? (activeOrganik.reduce((sum, emp) => sum + calculateAge(emp.tgl_lahir), 0) / activeOrganik.length).toFixed(1)
    : '0';

  // Gender counts
  const activeOrganikPria = activeOrganik.filter(emp => getGender(emp) === 'Pria').length;
  const activeOrganikWanita = activeOrganik.filter(emp => getGender(emp) === 'Wanita').length;
  const tadPria = tadWorkers.filter(emp => getGender(emp) === 'Pria').length;
  const tadWanita = tadWorkers.filter(emp => getGender(emp) === 'Wanita').length;
  const totalPria = activeOrganikPria + tadPria;
  const totalWanita = activeOrganikWanita + tadWanita;
  const totalRasio = totalPria + totalWanita;

  const genderData = [
    { name: 'Pria', value: totalPria },
    { name: 'Wanita', value: totalWanita }
  ];

  // Department Allocation
  const functionCounts = { BS: 0, SCM: 0, MTC: 0, HSSE: 0, OP: 0 };
  activeOrganik.forEach(emp => {
    const f = normalizeFungsi(emp.fungsi);
    functionCounts[f] = (functionCounts[f] || 0) + 1;
  });
  tadWorkers.forEach(emp => {
    const f = normalizeFungsi(emp.fungsi || emp.peran || '');
    functionCounts[f] = (functionCounts[f] || 0) + 1;
  });

  const chartData = [
    { name: 'BS', count: functionCounts['BS'] || 0 },
    { name: 'SCM', count: functionCounts['SCM'] || 0 },
    { name: 'MTC', count: functionCounts['MTC'] || 0 },
    { name: 'HSSE', count: functionCounts['HSSE'] || 0 },
    { name: 'OP', count: functionCounts['OP'] || 0 }
  ];

  // Status groupings (Table 1)
  const statusGroups = {
    'PWT': { pria: 0, wanita: 0 },
    'PWTT': { pria: 0, wanita: 0 },
    'TAD': { pria: tadPria, wanita: tadWanita },
    'CDO': { pria: 0, wanita: 0 }
  };

  activeOrganik.forEach(emp => {
    const s = (emp.status || '').toUpperCase().trim();
    const gender = getGender(emp);
    let groupKey = 'CDO';
    if (s.includes('PWTT')) groupKey = 'PWTT';
    else if (s.includes('PWT')) groupKey = 'PWT';
    else if (s.includes('CDO')) groupKey = 'CDO';
    else if (s.includes('TAD')) groupKey = 'TAD';
    
    if (!statusGroups[groupKey]) {
      statusGroups[groupKey] = { pria: 0, wanita: 0 };
    }
    if (gender === 'Pria') statusGroups[groupKey].pria++;
    else statusGroups[groupKey].wanita++;
  });

  // Education groups (Table 2)
  const eduData = {
    SMP: { orgPria: 0, orgWanita: 0, tadPria: 0, tadWanita: 0 },
    SMA: { orgPria: 0, orgWanita: 0, tadPria: 0, tadWanita: 0 },
    D3: { orgPria: 0, orgWanita: 0, tadPria: 0, tadWanita: 0 },
    S1: { orgPria: 0, orgWanita: 0, tadPria: 0, tadWanita: 0 },
    S2: { orgPria: 0, orgWanita: 0, tadPria: 0, tadWanita: 0 }
  };

  activeOrganik.forEach(emp => {
    const edu = getPendidikan(emp);
    const gender = getGender(emp);
    if (eduData[edu]) {
      if (gender === 'Pria') eduData[edu].orgPria++;
      else eduData[edu].orgWanita++;
    }
  });

  tadWorkers.forEach(emp => {
    const edu = getPendidikan(emp);
    const gender = getGender(emp);
    if (eduData[edu]) {
      if (gender === 'Pria') eduData[edu].tadPria++;
      else eduData[edu].tadWanita++;
    }
  });

  // Age Ranges (Table 3)
  const ageRanges = [
    { range: '21-25', min: 21, max: 25, orgPria: 0, orgWanita: 0, tadPria: 0, tadWanita: 0 },
    { range: '26-30', min: 26, max: 30, orgPria: 0, orgWanita: 0, tadPria: 0, tadWanita: 0 },
    { range: '31-35', min: 31, max: 35, orgPria: 0, orgWanita: 0, tadPria: 0, tadWanita: 0 },
    { range: '36-40', min: 36, max: 40, orgPria: 0, orgWanita: 0, tadPria: 0, tadWanita: 0 },
    { range: '41-45', min: 41, max: 45, orgPria: 0, orgWanita: 0, tadPria: 0, tadWanita: 0 },
    { range: '46-50', min: 46, max: 50, orgPria: 0, orgWanita: 0, tadPria: 0, tadWanita: 0 },
    { range: '51-55', min: 51, max: 55, orgPria: 0, orgWanita: 0, tadPria: 0, tadWanita: 0 },
    { range: '>55', min: 56, max: 150, orgPria: 0, orgWanita: 0, tadPria: 0, tadWanita: 0 }
  ];

  activeOrganik.forEach(emp => {
    const age = calculateAge(emp.tgl_lahir);
    const gender = getGender(emp);
    const r = ageRanges.find(range => age >= range.min && age <= range.max);
    if (r) {
      if (gender === 'Pria') r.orgPria++;
      else r.orgWanita++;
    }
  });

  tadWorkers.forEach(emp => {
    const age = getTadAge(emp);
    const gender = getGender(emp);
    const r = ageRanges.find(range => age >= range.min && age <= range.max);
    if (r) {
      if (gender === 'Pria') r.tadPria++;
      else r.tadWanita++;
    }
  });

  // Vacant positions (Table 4)
  const targetFormasi = {
    'Operation': 80,
    'Maintenance': 18,
    'QA/QC': 4,
    'HSSE': 3,
    'Business Support': 15
  };
  
  const filledCounts = {
    'Operation': 0,
    'Maintenance': 0,
    'QA/QC': 0,
    'HSSE': 0,
    'Business Support': 0
  };

  activeOrganik.forEach(emp => {
    const f = normalizeFungsi(emp.fungsi);
    if (f === 'OP') filledCounts['Operation']++;
    else if (f === 'MTC') filledCounts['Maintenance']++;
    else if (f === 'HSSE') filledCounts['HSSE']++;
    else if (f === 'QA/QC') filledCounts['QA/QC']++;
    else filledCounts['Business Support']++;
  });

  // Pension History: employees who turned 56 in 2024, 2025, 2026, OR status 'Pensiun'
  const computedRetiredWorkers = karyawanList.filter(emp => {
    const details = getRetirementDetails(emp);
    if (!details) return false;
    const year = parseInt(details.tahun, 10);
    return (year >= 2024 && year <= 2026) || emp.status === 'Pensiun' || emp.status === 'Pensiun Dini';
  }).map(emp => {
    const details = getRetirementDetails(emp);
    return {
      id: emp.id,
      nama: emp.nama,
      jabatan: emp.jabatan,
      tahun: details.tahun,
      tanggal: details.tanggal,
      keterangan: details.keterangan
    };
  });

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-800 font-sans">
      {/* Hidden File Input for CSV/Document Uploader */}
      <input
        type="file"
        ref={fileInputRef}
        accept=".csv,.xlsx,.xls,.pdf,.docx,.doc"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* SIDEBAR */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col z-20">
        {/* Logo Section - Double Click to Trigger IT Tool */}
        <div className="h-16 flex items-center px-4 border-b border-slate-200">
          <div 
            className="flex items-center gap-2 cursor-pointer select-none group w-full"
            onDoubleClick={handleLogoDoubleClick}
            title="Double-click to open IT management portal"
          >
            <svg viewBox="0 0 120 90" className="w-10 h-7 transition-transform group-hover:scale-105 shrink-0" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M55 33 L90 33 L108 10 L73 10 Z" fill="#E52B2D" />
              <path d="M40 60 L73 60 L88 37 L55 37 Z" fill="#8DC63F" />
              <path d="M10 73 L38 73 L56 20 L28 20 Z" fill="#00529C" />
            </svg>
            <div className="flex flex-col min-w-0">
              <span className="font-extrabold text-[12px] leading-none tracking-tight uppercase text-slate-800">Pertamina</span>
              <span className="font-extrabold text-[10px] leading-none text-red-600 uppercase tracking-wide mt-0.5">Geothermal Energy</span>
            </div>
          </div>
        </div>

        {/* Sidebar Menu Items */}
        <nav className="flex-1 overflow-y-auto py-6">
          <p className="px-6 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Menu Utama (BS)</p>
          <ul className="space-y-1 px-3">
            {navItems
              .filter((item) => isTabAllowed(item.id, currentUser.role))
              .map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => handleTabChange(item.id, item.title)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors cursor-pointer ${
                        isActive ? 'bg-blue-50/80 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
                      }`}
                      style={{ color: isActive ? PERTAMINA_BLUE : '' }}
                    >
                      <Icon className="w-5 h-5" /> {item.label}
                    </button>
                  </li>
                );
              })}
          </ul>
        </nav>

        {/* Logged in User Section & Logout */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full text-white flex items-center justify-center font-bold text-sm shadow-sm" style={{ backgroundColor: PERTAMINA_BLUE }}>
              {currentUser.initials}
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800 truncate max-w-[120px]">{currentUser.fullName}</p>
              <p className="text-xs text-slate-500 truncate max-w-[120px]" title={currentUser.role}>{currentUser.role}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            title="Keluar dari akun"
            className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* HEADER */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-10 shrink-0">
          <div>
            <h1 className="text-xl font-bold text-slate-800">{pageTitle}</h1>
            <p className="text-xs text-slate-500">
              Data Terakhir: Bulan Ini (Sesi: <span className="font-semibold text-slate-700">{currentUser.role}</span>)
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 cursor-pointer">
              <Bell className="w-4 h-4" />
            </button>
            <div className="h-6 w-px bg-slate-300"></div>

            {/* Role-Based Rendering: Upload button is only visible to Admin role */}
            {currentUser.role === 'Admin' ? (
              <button 
                onClick={triggerFileSelect}
                className="flex items-center gap-2 hover:bg-blue-800 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-sm active:scale-95 cursor-pointer" 
                style={{ backgroundColor: PERTAMINA_BLUE }}
              >
                <UploadCloud className="w-4 h-4" /> Import Data & Berkas
              </button>
            ) : (
              <div className="text-xs font-semibold px-3.5 py-2 bg-slate-100 text-slate-500 border border-slate-200 rounded-lg flex items-center gap-1.5 select-none">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span> View Only Mode
              </div>
            )}
          </div>
        </header>

        {/* TAB CONTENTS */}
        <div className="flex-1 overflow-y-auto p-6">
          
          {/* TAB 1: MAIN DASHBOARD */}
          {activeTab === 'view-main' && (
            <div className="space-y-6 max-w-7xl mx-auto animate-[fadeIn_0.3s_ease-in-out]">
              {/* KPI Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
                  <div className="flex justify-between items-start mb-2">
                    <div><p className="text-xs font-semibold text-slate-500 uppercase">Realisasi ABI 2026</p><h3 className="text-2xl font-bold text-slate-800">{formatMiliar(abiActualTotal)}</h3></div>
                    <div className="p-2 bg-blue-50 rounded-lg" style={{ color: PERTAMINA_BLUE }}><PieIcon className="w-5 h-5"/></div>
                  </div>
                  <p className="text-sm font-medium flex items-center" style={{ color: PERTAMINA_GREEN }}><TrendingUp className="w-4 h-4 mr-1" /> Aman s.d Q2</p>
                </div>
                <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
                  <div className="flex justify-between items-start mb-2">
                    <div><p className="text-xs font-semibold text-slate-500 uppercase">Biaya Lembur</p><h3 className="text-2xl font-bold text-slate-800">{formattedTotalLembur}</h3></div>
                    <div className="p-2 bg-red-50 rounded-lg" style={{ color: PERTAMINA_RED }}><Clock className="w-5 h-5"/></div>
                  </div>
                  <p className="text-sm font-medium flex items-center" style={{ color: PERTAMINA_RED }}><AlertCircle className="w-4 h-4 mr-1" /> Backlog MTC</p>
                </div>
                <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
                  <div className="flex justify-between items-start mb-2">
                    <div><p className="text-xs font-semibold text-slate-500 uppercase">Man Power Total</p><h3 className="text-2xl font-bold text-slate-800">{activeOrganikCount + tadWorkers.length}</h3></div>
                    <div className="p-2 bg-green-50 rounded-lg" style={{ color: PERTAMINA_GREEN }}><Users className="w-5 h-5"/></div>
                  </div>
                  <p className="text-sm text-slate-500">{activeOrganikCount} Organik / {tadWorkers.length} TAD</p>
                </div>
                <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
                  <div className="flex justify-between items-start mb-2">
                    <div><p className="text-xs font-semibold text-slate-500 uppercase">Kontrak SCM Aktif</p><h3 className="text-2xl font-bold text-slate-800">{scmList.filter(c => c.status === 'Aktif' || c.status === 'Amandemen').length} Ktr</h3></div>
                    <div className="p-2 bg-purple-50 rounded-lg text-purple-600"><FileText className="w-5 h-5"/></div>
                  </div>
                  <p className="text-sm text-slate-500">{scmList.filter(c => c.status === 'Selesai').length} Kontrak Selesai</p>
                </div>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 lg:col-span-2">
                  <h2 className="text-lg font-bold text-slate-800 mb-4">Tren Biaya Lembur (Area Lahendong)</h2>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={dynamicLemburData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} />
                        <YAxis axisLine={false} tickLine={false} />
                        <RechartsTooltip />
                        <ReferenceLine x="Des 25" stroke="#E52B2D" strokeDasharray="3 3" label={{ value: '2025 | 2026', position: 'top', fill: '#94a3b8', fontSize: 10, fontWeight: 'bold' }} />
                        <Line type="monotone" dataKey="value" stroke={PERTAMINA_BLUE} strokeWidth={3} dot={{r: 4, fill: '#fff', stroke: PERTAMINA_BLUE, strokeWidth: 2}} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                  <h2 className="text-lg font-bold text-slate-800 mb-4">Sebaran Lembur per Fungsi</h2>
                  <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={dynamicDonutData} innerRadius={60} outerRadius={80} paddingAngle={2} dataKey="value">
                          {dynamicDonutData.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.color} />))}
                        </Pie>
                        <RechartsTooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                    {dynamicDonutData.map((d, i) => (
                      <div key={i} className="flex items-center"><span className="w-2 h-2 rounded-full mr-2" style={{backgroundColor: d.color}}></span>{d.name} ({d.value}%)</div>
                    ))}
                  </div>
                </div>
              </div>

              {/* MOM Table */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
                  <h2 className="font-bold text-slate-800">Isu Terkini & Tindak Lanjut (MOM)</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead className="bg-white border-b border-slate-200">
                      <tr>
                        <th className="p-3 text-slate-500 font-semibold">Fungsi</th>
                        <th className="p-3 text-slate-500 font-semibold text-wrap">Isu / Agenda</th>
                        <th className="p-3 text-slate-500 font-semibold text-wrap">Tindak Lanjut</th>
                        <th className="p-3 text-slate-500 font-semibold">Status</th>
                        {(currentUser.role === 'Admin' || currentUser.role === 'Manager Business Support' || currentUser.role.startsWith('Admin')) && (
                          <th className="p-3 text-slate-500 font-semibold text-center w-24">Aksi</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {momList.map((mom) => (
                        <tr key={mom.id} className="hover:bg-slate-50">
                          <td className="p-3 font-medium">{mom.fungsi}</td>
                          <td className="p-3 text-wrap">
                            <div className="font-semibold text-slate-800">{mom.isu}</div>
                            {mom.feedback && (
                              <div className="mt-1 text-[10px] bg-amber-50 text-amber-800 border border-amber-200 rounded-lg p-2 max-w-sm whitespace-normal shadow-xs">
                                <span className="font-bold block text-amber-900 mb-0.5">Feedback Manager:</span>
                                <span>{mom.feedback}</span>
                              </div>
                            )}
                          </td>
                          <td className="p-3 text-slate-600 text-wrap">{mom.tindak_lanjut}</td>
                          <td className="p-3">
                            <span className={`px-2.5 py-1 rounded text-xs font-semibold ${mom.statusColor}`}>
                              {mom.status}
                            </span>
                          </td>
                          {(currentUser.role === 'Admin' || currentUser.role === 'Manager Business Support' || currentUser.role.startsWith('Admin')) && (
                            <td className="p-3 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                {canManageMom(mom) && (
                                  <>
                                    <button
                                      onClick={() => {
                                        setMomEditingId(mom.id);
                                        setMomFungsi(mom.fungsi);
                                        setMomIsu(mom.isu);
                                        setMomTindakLanjut(mom.tindak_lanjut);
                                        setMomStatus(mom.status);
                                        setShowMomModal(true);
                                      }}
                                      className="p-1 text-blue-600 hover:bg-blue-50 rounded cursor-pointer"
                                      title="Edit Isu"
                                    >
                                      <Edit className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteMom(mom.id)}
                                      className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-red-50 cursor-pointer"
                                      title="Hapus Isu"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                )}
                                {currentUser.role === 'Manager Business Support' && (
                                  <button
                                    onClick={() => {
                                      setFeedbackMomId(mom.id);
                                      setFeedbackText(mom.feedback || '');
                                      setShowFeedbackModal(true);
                                    }}
                                    className="px-2 py-0.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded text-[10px] font-bold border border-blue-200 cursor-pointer transition-all active:scale-95 whitespace-nowrap"
                                    title="Beri/Edit Feedback"
                                  >
                                    Feedback
                                  </button>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              {/* Calendar Widget */}
              <div className="mt-6">
                <CalendarWidget 
                  events={calendarEvents}
                  currentUser={currentUser}
                  onAddEvent={handleCalendarAdd}
                  onEditEvent={handleCalendarEdit}
                  onDeleteEvent={handleCalendarDelete}
                  filterCategory="All"
                />
              </div>
            </div>
          )}

          {/* TAB 2: BUDGETING */}
          {activeTab === 'view-budget' && (() => {
            const filteredBudgetDetails = budgetDetailsList.filter(item => {
              const query = budgetSearch.toLowerCase().trim();
              return (
                (item.fundCent && item.fundCent.toLowerCase().includes(query)) ||
                (item.name && item.name.toLowerCase().includes(query)) ||
                (item.commitItem && item.commitItem.toLowerCase().includes(query)) ||
                (item.text && item.text.toLowerCase().includes(query))
              );
            });

            const totalBudget = filteredBudgetDetails.reduce((acc, curr) => acc + (Number(curr.budget) || 0), 0);
            const totalConsumed = filteredBudgetDetails.reduce((acc, curr) => acc + (Number(curr.consumed) || 0), 0);
            const totalActual = filteredBudgetDetails.reduce((acc, curr) => acc + (Number(curr.actual) || 0), 0);
            const totalAvailable = filteredBudgetDetails.reduce((acc, curr) => acc + (Number(curr.available) || 0), 0);

            return (
              <div className="space-y-6 max-w-7xl mx-auto animate-[fadeIn_0.3s_ease-in-out]">
                {/* Budget Sub Navigation Tabs */}
                <div className="flex border-b border-slate-200 bg-white p-2 rounded-xl border">
                  <button
                    onClick={() => setActiveBudgetSubTab('ringkasan')}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                      activeBudgetSubTab === 'ringkasan' ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:text-slate-700'
                    }`}
                    style={{ color: activeBudgetSubTab === 'ringkasan' ? PERTAMINA_BLUE : '' }}
                  >
                    <span className="flex items-center justify-center gap-1.5"><PieIcon className="w-4 h-4"/> Ringkasan Anggaran (ABO/ABI)</span>
                  </button>
                  <button
                    onClick={() => setActiveBudgetSubTab('rincian')}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                      activeBudgetSubTab === 'rincian' ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:text-slate-700'
                    }`}
                    style={{ color: activeBudgetSubTab === 'rincian' ? PERTAMINA_BLUE : '' }}
                  >
                    <span className="flex items-center justify-center gap-1.5"><FileSpreadsheet className="w-4 h-4"/> Rincian Cost Center ({budgetDetailsList.length})</span>
                  </button>
                </div>

                {/* Admin Database Control for Budget Details */}
                {isAdminFor('budget') && activeBudgetSubTab === 'rincian' && (
                  <div className="flex justify-end gap-2 bg-white p-3 rounded-xl border border-slate-200 shadow-sm animate-[fadeIn_0.3s_ease-in-out]">
                    <button
                      onClick={() => {
                        if (confirm('Apakah Anda yakin ingin MENGOSONGKAN seluruh data rincian anggaran cost center?')) {
                          updateBudgetDetailsList([]);
                          alert('Semua data rincian anggaran berhasil dikosongkan!');
                        }
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-600 hover:bg-red-100 transition-all active:scale-95 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Kosongkan Rincian
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('Apakah Anda yakin ingin me-RESET data rincian anggaran ke default bawaan awal?')) {
                          updateBudgetDetailsList(initialBudgetDetailsData);
                          alert('Data rincian anggaran berhasil dikembalikan ke default!');
                        }
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-600 hover:bg-blue-100 transition-all active:scale-95 cursor-pointer"
                    >
                      <Database className="w-3.5 h-3.5" /> Reset Default
                    </button>
                  </div>
                )}

                {/* Subtab 1: Ringkasan Anggaran (ABO/ABI) */}
                {activeBudgetSubTab === 'ringkasan' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-[fadeIn_0.3s_ease-in-out]">
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                      <h2 className="text-lg font-bold text-slate-800 mb-1">Anggaran ABO 2026</h2>
                      <p className="text-sm text-slate-500 mb-4">Anggaran Biaya Operasi</p>
                      <div className="flex justify-between items-end">
                        <div><p className="text-xs text-slate-400 mb-1">Realisasi s.d Juni</p><h3 className="text-3xl font-bold" style={{ color: PERTAMINA_BLUE }}>{formatMiliar(aboActualTotal)}</h3></div>
                        <div className="text-right"><p className="text-xs text-slate-400 mb-1">Target Tahunan</p><p className="text-lg font-semibold text-slate-700">{formatMiliar(aboBudgetTotal)}</p></div>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 mt-4">
                        <div className="h-2 rounded-full transition-all duration-500" style={{ width: `${aboPercentage}%`, backgroundColor: PERTAMINA_BLUE }}></div>
                      </div>
                    </div>
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                      <h2 className="text-lg font-bold text-slate-800 mb-1">Anggaran ABI 2026</h2>
                      <p className="text-sm text-slate-500 mb-4">Anggaran Biaya Investasi</p>
                      <div className="flex justify-between items-end">
                        <div><p className="text-xs text-slate-400 mb-1">Realisasi s.d Juni</p><h3 className="text-3xl font-bold" style={{ color: PERTAMINA_GREEN }}>{formatMiliar(abiActualTotal)}</h3></div>
                        <div className="text-right"><p className="text-xs text-slate-400 mb-1">Target Tahunan</p><p className="text-lg font-semibold text-slate-700">{formatMiliar(abiBudgetTotal)}</p></div>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 mt-4">
                        <div className="h-2 rounded-full transition-all duration-500" style={{ width: `${abiPercentage}%`, backgroundColor: PERTAMINA_GREEN }}></div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Subtab 2: Detail Rincian Anggaran (Cost Center) */}
                {activeBudgetSubTab === 'rincian' && (
                  <div className="space-y-6 animate-[fadeIn_0.3s_ease-in-out]">
                    {/* KPI Cards */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                        <p className="text-xs font-semibold text-slate-500 uppercase">Total Budget</p>
                        <h3 className="text-xl font-bold text-slate-800 mt-1">Rp {totalBudget.toLocaleString('id-ID')}</h3>
                        <p className="text-[10px] text-slate-400 mt-1">Batas alokasi anggaran</p>
                      </div>
                      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                        <p className="text-xs font-semibold text-slate-500 uppercase">Total Consumed</p>
                        <h3 className="text-xl font-bold text-orange-600 mt-1">Rp {totalConsumed.toLocaleString('id-ID')}</h3>
                        <p className="text-[10px] text-slate-400 mt-1">Pagu anggaran terpakai/kontrak</p>
                      </div>
                      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                        <p className="text-xs font-semibold text-slate-500 uppercase">Actual Realization</p>
                        <h3 className="text-xl font-bold text-blue-600 mt-1">Rp {totalActual.toLocaleString('id-ID')}</h3>
                        <p className="text-[10px] text-slate-400 mt-1">Realisasi pembayaran actual</p>
                      </div>
                      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                        <p className="text-xs font-semibold text-slate-500 uppercase">Available Budget</p>
                        <h3 className={`text-xl font-bold mt-1 ${totalAvailable >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          Rp {totalAvailable.toLocaleString('id-ID')}
                        </h3>
                        <p className="text-[10px] text-slate-400 mt-1">Sisa anggaran tersedia</p>
                      </div>
                    </div>

                    {/* Filter and Table Card */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                      {/* Table Controls */}
                      <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
                        <div className="relative flex-1 max-w-md">
                          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                          <input
                            type="text"
                            placeholder="Cari Fund Center, Commit Item, atau Deskripsi..."
                            value={budgetSearch}
                            onChange={(e) => setBudgetSearch(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-blue-500 text-slate-700"
                          />
                        </div>
                        <div className="text-xs text-slate-500 font-semibold self-center">
                          Menampilkan {filteredBudgetDetails.length} baris detail anggaran
                        </div>
                      </div>

                      {/* Detail Table */}
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs whitespace-nowrap">
                          <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                              <th className="p-3 text-slate-500 font-semibold w-10 text-center">No</th>
                              <th className="p-3 text-slate-500 font-semibold">Fund Center</th>
                              <th className="p-3 text-slate-500 font-semibold">Nama Cost Center</th>
                              <th className="p-3 text-slate-500 font-semibold">Commit. Item</th>
                              <th className="p-3 text-slate-500 font-semibold text-center">Kategori</th>
                              <th className="p-3 text-slate-500 font-semibold max-w-xs text-wrap">Deskripsi Item (Text)</th>
                              <th className="p-3 text-slate-500 font-semibold text-right">Consumable Budget</th>
                              <th className="p-3 text-slate-500 font-semibold text-right">Consumed</th>
                              <th className="p-3 text-slate-500 font-semibold text-right">Actual</th>
                              <th className="p-3 text-slate-500 font-semibold text-right">Available</th>
                              {isAdminFor('budget') && <th className="p-3 text-slate-500 font-semibold text-center">Aksi</th>}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {filteredBudgetDetails.map((item, idx) => (
                              <tr key={item.id || idx} className="hover:bg-slate-50">
                                <td className="p-3 text-slate-500 text-center">{idx + 1}</td>
                                <td className="p-3 font-mono text-xs font-bold text-slate-700">{item.fundCent}</td>
                                <td className="p-3 font-medium text-slate-700">{item.name}</td>
                                <td className="p-3 font-mono text-[11px] text-slate-600">{item.commitItem}</td>
                                <td className="p-3 text-center">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                    item.kategori === 'ABI' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                                  }`}>
                                    {item.kategori || 'ABO'}
                                  </span>
                                </td>
                                <td className="p-3 max-w-xs text-wrap font-semibold text-slate-800">{item.text}</td>
                                <td className="p-3 text-right font-mono text-slate-700 font-medium">Rp {item.budget ? item.budget.toLocaleString('id-ID') : '0'}</td>
                                <td className="p-3 text-right font-mono text-orange-600 font-medium">Rp {item.consumed ? item.consumed.toLocaleString('id-ID') : '0'}</td>
                                <td className="p-3 text-right font-mono text-blue-600 font-medium">Rp {item.actual ? item.actual.toLocaleString('id-ID') : '0'}</td>
                                <td className={`p-3 text-right font-mono font-semibold ${item.available >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                  Rp {item.available ? item.available.toLocaleString('id-ID') : '0'}
                                </td>
                                {isAdminFor('budget') && (
                                  <td className="p-3 text-center">
                                    <button
                                      onClick={() => {
                                        if (confirm('Apakah Anda yakin ingin menghapus baris anggaran ini?')) {
                                          const updated = budgetDetailsList.filter(s => s.id !== item.id);
                                          updateBudgetDetailsList(updated);
                                        }
                                      }}
                                      className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-red-50 cursor-pointer animate-all"
                                      title="Hapus Baris"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </td>
                                )}
                              </tr>
                            ))}
                            {filteredBudgetDetails.length === 0 && (
                              <tr>
                                <td colSpan={isAdminFor('budget') ? 11 : 10} className="p-8 text-center text-slate-400">
                                  Tidak ada detail rincian anggaran yang cocok dengan filter pencarian.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* MOM section for Budgeting */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mt-6">
                  <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                      <h3 className="font-bold text-slate-800 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-blue-600" /> Isu Terkini & Tindak Lanjut (MOM) - Fungsi Budgeting & Keuangan (BS)
                      </h3>
                      <p className="text-xs text-slate-500">Log tindak lanjut meeting koordinasi and status pekerjaan.</p>
                    </div>
                    <div className="flex gap-2">
                      {canAddMomFor('BS') && (
                        <button
                          onClick={() => {
                            setMomEditingId(null);
                            setMomFungsi('BS');
                            setMomIsu('');
                            setMomTindakLanjut('');
                            setMomStatus('On Progress');
                            setShowMomModal(true);
                          }}
                          className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all active:scale-95 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" /> Tambah Isu
                        </button>
                      )}
                      {isAdminFor('budget') && (
                        <button 
                          onClick={() => {
                            setWizardDataType('mom');
                            triggerFileSelect();
                          }}
                          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all active:scale-95 cursor-pointer"
                          style={{ backgroundColor: PERTAMINA_BLUE }}
                        >
                          <UploadCloud className="w-3.5 h-3.5" /> Upload Laporan Bulanan
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs whitespace-nowrap">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="p-3 text-slate-500 font-semibold w-24">Fungsi</th>
                          <th className="p-3 text-slate-500 font-semibold max-w-xs text-wrap">Isu / Agenda Utama</th>
                          <th className="p-3 text-slate-500 font-semibold max-w-xs text-wrap">Tindak Lanjut Pekerjaan</th>
                          <th className="p-3 text-slate-500 font-semibold w-32">Status</th>
                          {(currentUser.role === 'Admin' || currentUser.role === 'Manager Business Support' || currentUser.role.startsWith('Admin')) && (
                            <th className="p-3 text-slate-500 font-semibold text-center w-24">Aksi</th>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {momList
                          .filter(m => m.fungsi === 'BS')
                          .map(mom => (
                            <tr key={mom.id} className="hover:bg-slate-50">
                              <td className="p-3 font-bold text-slate-700">{mom.fungsi}</td>
                              <td className="p-3 max-w-xs text-wrap">
                                <div className="font-semibold text-slate-800">{mom.isu}</div>
                                {mom.feedback && (
                                  <div className="mt-1 text-[10px] bg-amber-50 text-amber-800 border border-amber-200 rounded-lg p-2 max-w-xs whitespace-normal shadow-xs">
                                    <span className="font-bold block text-amber-900 mb-0.5">Feedback Manager:</span>
                                    <span>{mom.feedback}</span>
                                  </div>
                                )}
                              </td>
                              <td className="p-3 max-w-xs text-wrap text-slate-600">{mom.tindak_lanjut}</td>
                              <td className="p-3">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${mom.statusColor}`}>
                                  {mom.status}
                                </span>
                              </td>
                              {(currentUser.role === 'Admin' || currentUser.role === 'Manager Business Support' || currentUser.role.startsWith('Admin')) && (
                                <td className="p-3 text-center">
                                  <div className="flex items-center justify-center gap-1.5">
                                    {canManageMom(mom) && (
                                      <>
                                        <button
                                          onClick={() => {
                                            setMomEditingId(mom.id);
                                            setMomFungsi(mom.fungsi);
                                            setMomIsu(mom.isu);
                                            setMomTindakLanjut(mom.tindak_lanjut);
                                            setMomStatus(mom.status);
                                            setShowMomModal(true);
                                          }}
                                          className="p-1 text-blue-600 hover:bg-blue-50 rounded cursor-pointer"
                                          title="Edit Isu"
                                        >
                                          <Edit className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                          onClick={() => handleDeleteMom(mom.id)}
                                          className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-red-50 cursor-pointer"
                                          title="Hapus Isu"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </>
                                    )}
                                    {currentUser.role === 'Manager Business Support' && (
                                      <button
                                        onClick={() => {
                                          setFeedbackMomId(mom.id);
                                          setFeedbackText(mom.feedback || '');
                                          setShowFeedbackModal(true);
                                        }}
                                        className="px-2 py-0.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded text-[10px] font-bold border border-blue-200 cursor-pointer transition-all active:scale-95 whitespace-nowrap"
                                        title="Beri/Edit Feedback"
                                      >
                                        Feedback
                                      </button>
                                    )}
                                  </div>
                                </td>
                              )}
                            </tr>
                          ))}
                        {momList.filter(m => m.fungsi === 'BS').length === 0 && (
                          <tr>
                            <td colSpan={4} className="p-4 text-center text-slate-400">Tidak ada isu MOM untuk fungsi Budgeting.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
                {/* Calendar Widget */}
                <div className="mt-6">
                  <CalendarWidget 
                    events={calendarEvents}
                    currentUser={currentUser}
                    onAddEvent={handleCalendarAdd}
                    onEditEvent={handleCalendarEdit}
                    onDeleteEvent={handleCalendarDelete}
                    filterCategory="BS"
                  />
                </div>
              </div>
            );
          })()}

          {/* TAB 3: HUMAN CAPITAL */}
          {activeTab === 'view-hc' && (
            <div className="space-y-6 max-w-7xl mx-auto animate-[fadeIn_0.3s_ease-in-out]">
              {/* HC Sub Navigation Tabs */}
              <div className="flex border-b border-slate-200 bg-white p-2 rounded-xl border">
                <button
                  onClick={() => setActiveHcSubTab('demografi')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    activeHcSubTab === 'demografi' ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:text-slate-700'
                  }`}
                  style={{ color: activeHcSubTab === 'demografi' ? PERTAMINA_BLUE : '' }}
                >
                  <span className="flex items-center justify-center gap-1.5"><Users className="w-4 h-4"/> Demografi & Staffing</span>
                </button>
                <button
                  onClick={() => setActiveHcSubTab('karyawan')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    activeHcSubTab === 'karyawan' ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:text-slate-700'
                  }`}
                  style={{ color: activeHcSubTab === 'karyawan' ? PERTAMINA_BLUE : '' }}
                >
                  <span className="flex items-center justify-center gap-1.5"><Users className="w-4 h-4"/> Karyawan Organik ({karyawanList.length})</span>
                </button>
                <button
                  onClick={() => setActiveHcSubTab('mutasi')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    activeHcSubTab === 'mutasi' ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:text-slate-700'
                  }`}
                  style={{ color: activeHcSubTab === 'mutasi' ? PERTAMINA_BLUE : '' }}
                >
                  <span className="flex items-center justify-center gap-1.5"><TrendingUp className="w-4 h-4"/> Mutasi Bulanan</span>
                </button>
                <button
                  onClick={() => setActiveHcSubTab('tad_pensiun')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    activeHcSubTab === 'tad_pensiun' ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:text-slate-700'
                  }`}
                  style={{ color: activeHcSubTab === 'tad_pensiun' ? PERTAMINA_BLUE : '' }}
                >
                  <span className="flex items-center justify-center gap-1.5"><Clock className="w-4 h-4"/> TAD & Histori Pensiun</span>
                </button>
                <button
                  onClick={() => setActiveHcSubTab('lembur')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    activeHcSubTab === 'lembur' ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:text-slate-700'
                  }`}
                  style={{ color: activeHcSubTab === 'lembur' ? PERTAMINA_BLUE : '' }}
                >
                  <span className="flex items-center justify-center gap-1.5"><Clock className="w-4 h-4"/> Rekap Lembur TAD ({lemburTadList.length})</span>
                </button>
              </div>

              {/* Database reset and clear buttons for Admin (HC context) */}
              {isAdminFor('hc') && (activeHcSubTab === 'lembur' || activeHcSubTab === 'mutasi' || activeHcSubTab === 'karyawan') && (
                <div className="flex justify-end gap-2 text-xs">
                  {activeHcSubTab === 'karyawan' && (
                    <button
                      onClick={() => {
                        setWizardDataType('karyawan');
                        triggerFileSelect();
                      }}
                      className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg border border-blue-700 font-bold transition-all active:scale-95 cursor-pointer"
                      style={{ backgroundColor: PERTAMINA_BLUE }}
                    >
                      <UploadCloud className="w-3.5 h-3.5" /> Import Spreadsheet
                    </button>
                  )}
                  <button
                    onClick={() => {
                      const label = activeHcSubTab === 'lembur' ? 'Lembur TAD' : (activeHcSubTab === 'mutasi' ? 'Mutasi' : 'Karyawan Organik');
                      if (confirm(`Apakah Anda yakin ingin MENGOSONGKAN seluruh data di sub-tab ${label}?`)) {
                        if (activeHcSubTab === 'lembur') { updateLemburTadList([]); }
                        else if (activeHcSubTab === 'mutasi') { updateHcMutations([]); }
                        else if (activeHcSubTab === 'karyawan') { updateKaryawanList([]); }
                        alert('Data berhasil dikosongkan.');
                      }
                    }}
                    className="flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-700 px-3 py-1.5 rounded-lg border border-red-200 font-bold transition-all active:scale-95 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Kosongkan Data
                  </button>
                  <button
                    onClick={() => {
                      const label = activeHcSubTab === 'lembur' ? 'Lembur TAD' : (activeHcSubTab === 'mutasi' ? 'Mutasi' : 'Karyawan Organik');
                      if (confirm(`Apakah Anda yakin ingin me-RESET data sub-tab ${label} ke default bawaan?`)) {
                        if (activeHcSubTab === 'lembur') { updateLemburTadList(initialLemburTadData); }
                        else if (activeHcSubTab === 'mutasi') { updateHcMutations(initialHcMutations); }
                        else if (activeHcSubTab === 'karyawan') { updateKaryawanList(initialKaryawanData); }
                        alert('Data berhasil direset.');
                      }
                    }}
                    className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 font-bold transition-all active:scale-95 cursor-pointer"
                  >
                    <Database className="w-3.5 h-3.5" /> Reset Default
                  </button>
                </div>
              )}

              {/* Sub-Tab 1: Demografi & Staffing */}
              {activeHcSubTab === 'demografi' && (
                <div className="space-y-6">
                  {/* Demographics KPI Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                      <p className="text-xs font-semibold text-slate-500 uppercase">Total Headcount</p>
                      <h3 className="text-2xl font-bold text-slate-800 mt-1">{totalHeadcount} Pekerja</h3>
                      <p className="text-xs text-slate-400 mt-1">Organik + TAD</p>
                    </div>
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                      <p className="text-xs font-semibold text-slate-500 uppercase">Komposisi Organik</p>
                      <h3 className="text-2xl font-bold text-blue-600 mt-1">{activeOrganikCount} Orang</h3>
                      <p className="text-xs text-slate-400 mt-1">Pekerja Pertamina Tetap</p>
                    </div>
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                      <p className="text-xs font-semibold text-slate-500 uppercase">Tenaga Alih Daya (TAD)</p>
                      <h3 className="text-2xl font-bold text-purple-600 mt-1">{tadCount} Orang</h3>
                      <p className="text-xs text-slate-400 mt-1">Kontrak Jasa & Driver</p>
                    </div>
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                      <p className="text-xs font-semibold text-slate-500 uppercase">Rata-Rata Usia</p>
                      <h3 className="text-2xl font-bold text-green-600 mt-1">{avgAge} Tahun</h3>
                      <p className="text-xs text-slate-400 mt-1">Demografi Usia Produktif</p>
                    </div>
                  </div>

                  {/* Demographic Charts */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Gender Ratio Pie Chart */}
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                      <h3 className="font-bold text-slate-800 mb-4 text-sm flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-blue-600" /> Rasio Gender Pekerja
                      </h3>
                      <div className="h-44 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie 
                              data={genderData} 
                              innerRadius={50} 
                              outerRadius={70} 
                              paddingAngle={2} 
                              dataKey="value"
                            >
                              <Cell fill={PERTAMINA_BLUE} />
                              <Cell fill="#ec4899" />
                            </Pie>
                            <RechartsTooltip formatter={(val) => [`${val} Orang`, 'Jumlah']} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="mt-2 flex justify-center gap-6 text-xs font-medium">
                        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#00529C]"></span> Pria: {totalPria} ({totalRasio > 0 ? Math.round(totalPria/totalRasio*100) : 0}%)</span>
                        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#ec4899]"></span> Wanita: {totalWanita} ({totalRasio > 0 ? Math.round(totalWanita/totalRasio*100) : 0}%)</span>
                      </div>
                    </div>

                    {/* Department Allocation Bar Chart */}
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm lg:col-span-2">
                      <h3 className="font-bold text-slate-800 mb-4 text-sm flex items-center gap-1.5">
                        <Database className="w-4 h-4 text-blue-600" /> Distribusi Pekerja per Departemen / Fungsi
                      </h3>
                      <div className="h-44 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} />
                            <YAxis axisLine={false} tickLine={false} />
                            <RechartsTooltip formatter={(val) => [`${val} Pekerja`, 'Jumlah']} />
                            <Bar dataKey="count" fill={PERTAMINA_GREEN} radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>

                  {/* Manpower Profile PGE Lahendong Tables (MOM Standard) */}
                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
                    <div className="border-b border-slate-200 pb-3">
                      <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                        <FileText className="w-5 h-5 text-red-600" /> Profil Manpower PGE Area Lahendong (Standar LHD-MOM)
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">Data demografi, pendidikan, usia, dan formasi jabatan sesuai dengan laporan rapat antar-fungsi.</p>
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                      {/* Table 1: Status Kepegawaian */}
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-blue-600"></span> Status Kepegawaian & Gender
                        </h4>
                        <div className="overflow-x-auto rounded-lg border border-slate-150">
                          <table className="w-full text-left text-xs whitespace-nowrap">
                            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                              <tr className="bg-slate-50">
                                <th className="p-2.5">Status</th>
                                <th className="p-2.5 text-center">Pria</th>
                                <th className="p-2.5 text-center">Wanita</th>
                                <th className="p-2.5 text-center">Total</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-slate-600">
                              <tr>
                                <td className="p-2.5 font-medium">Pekerja Waktu Tertentu (PWT)</td>
                                <td className="p-2.5 text-center">{statusGroups['PWT'].pria || '-'}</td>
                                <td className="p-2.5 text-center">{statusGroups['PWT'].wanita || '-'}</td>
                                <td className="p-2.5 text-center font-bold">{statusGroups['PWT'].pria + statusGroups['PWT'].wanita || '-'}</td>
                              </tr>
                              <tr>
                                <td className="p-2.5 font-medium">Pekerja Waktu Tidak Tertentu (PWTT)</td>
                                <td className="p-2.5 text-center">{statusGroups['PWTT'].pria || '-'}</td>
                                <td className="p-2.5 text-center">{statusGroups['PWTT'].wanita || '-'}</td>
                                <td className="p-2.5 text-center font-bold">{statusGroups['PWTT'].pria + statusGroups['PWTT'].wanita || '-'}</td>
                              </tr>
                              <tr>
                                <td className="p-2.5 font-medium">Tenaga Alih Daya (TAD)</td>
                                <td className="p-2.5 text-center">{statusGroups['TAD'].pria || '-'}</td>
                                <td className="p-2.5 text-center">{statusGroups['TAD'].wanita || '-'}</td>
                                <td className="p-2.5 text-center font-bold">{statusGroups['TAD'].pria + statusGroups['TAD'].wanita || '-'}</td>
                              </tr>
                              <tr>
                                <td className="p-2.5 font-medium">Community Development Officer (CDO)</td>
                                <td className="p-2.5 text-center">{statusGroups['CDO'].pria || '-'}</td>
                                <td className="p-2.5 text-center">{statusGroups['CDO'].wanita || '-'}</td>
                                <td className="p-2.5 text-center font-bold">{statusGroups['CDO'].pria + statusGroups['CDO'].wanita || '-'}</td>
                              </tr>
                              <tr className="bg-slate-50 font-bold text-slate-800 border-t border-slate-200">
                                <td className="p-2.5">Jumlah Total</td>
                                <td className="p-2.5 text-center">{totalPria}</td>
                                <td className="p-2.5 text-center">{totalWanita}</td>
                                <td className="p-2.5 text-center">{totalHeadcount}</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Table 2: Tingkat Pendidikan */}
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-green-600"></span> Tingkat Pendidikan (Pekerja vs TAD)
                        </h4>
                        <div className="overflow-x-auto rounded-lg border border-slate-150">
                          <table className="w-full text-left text-xs whitespace-nowrap">
                            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                              <tr>
                                <th className="p-2.5" rowSpan={2}>Pendidikan</th>
                                <th className="p-2 text-center border-b border-slate-200" colSpan={3}>Pekerja Organik</th>
                                <th className="p-2 text-center border-b border-slate-200" colSpan={3}>TAD</th>
                              </tr>
                              <tr className="bg-slate-50/50">
                                <th className="p-1.5 text-center text-[10px]">Pria</th>
                                <th className="p-1.5 text-center text-[10px]">Wanita</th>
                                <th className="p-1.5 text-center text-[10px]">Total</th>
                                <th className="p-1.5 text-center text-[10px]">Pria</th>
                                <th className="p-1.5 text-center text-[10px]">Wanita</th>
                                <th className="p-1.5 text-center text-[10px]">Total</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-slate-600">
                              {['SMP', 'SMA', 'D3', 'S1', 'S2'].map(edu => {
                                const orgTotal = eduData[edu].orgPria + eduData[edu].orgWanita;
                                const tadTotal = eduData[edu].tadPria + eduData[edu].tadWanita;
                                return (
                                  <tr key={edu}>
                                    <td className="p-2.5 font-medium">{edu}</td>
                                    <td className="p-2.5 text-center">{eduData[edu].orgPria || '-'}</td>
                                    <td className="p-2.5 text-center">{eduData[edu].orgWanita || '-'}</td>
                                    <td className="p-2.5 text-center font-bold">{orgTotal || '-'}</td>
                                    <td className="p-2.5 text-center">{eduData[edu].tadPria || '-'}</td>
                                    <td className="p-2.5 text-center">{eduData[edu].tadWanita || '-'}</td>
                                    <td className="p-2.5 text-center font-bold">{tadTotal || '-'}</td>
                                  </tr>
                                );
                              })}
                              <tr className="bg-slate-50 font-bold text-slate-800 border-t border-slate-200">
                                <td className="p-2.5">Jumlah</td>
                                <td className="p-2.5 text-center">{activeOrganikPria || '-'}</td>
                                <td className="p-2.5 text-center">{activeOrganikWanita || '-'}</td>
                                <td className="p-2.5 text-center">{activeOrganikCount || '-'}</td>
                                <td className="p-2.5 text-center">{tadPria || '-'}</td>
                                <td className="p-2.5 text-center">{tadWanita || '-'}</td>
                                <td className="p-2.5 text-center">{tadCount || '-'}</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Table 3: Rentang Usia */}
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-orange-500"></span> Komposisi Rentang Usia Pekerja & TAD
                        </h4>
                        <div className="overflow-x-auto rounded-lg border border-slate-150">
                          <table className="w-full text-left text-xs whitespace-nowrap">
                            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                              <tr>
                                <th className="p-2.5" rowSpan={2}>Rentang Usia</th>
                                <th className="p-2 text-center border-b border-slate-200" colSpan={3}>Pekerja Organik</th>
                                <th className="p-2 text-center border-b border-slate-200" colSpan={3}>TAD</th>
                              </tr>
                              <tr className="bg-slate-50/50">
                                <th className="p-1.5 text-center text-[10px]">Pria</th>
                                <th className="p-1.5 text-center text-[10px]">Wanita</th>
                                <th className="p-1.5 text-center text-[10px]">Total</th>
                                <th className="p-1.5 text-center text-[10px]">Pria</th>
                                <th className="p-1.5 text-center text-[10px]">Wanita</th>
                                <th className="p-1.5 text-center text-[10px]">Total</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-slate-600">
                              {ageRanges.map((row, idx) => (
                                <tr key={idx}>
                                  <td className="p-2.5 font-medium">{row.range}</td>
                                  <td className="p-2.5 text-center">{row.orgPria || '-'}</td>
                                  <td className="p-2.5 text-center">{row.orgWanita || '-'}</td>
                                  <td className="p-2.5 text-center font-bold">{row.orgPria + row.orgWanita || '-'}</td>
                                  <td className="p-2.5 text-center">{row.tadPria || '-'}</td>
                                  <td className="p-2.5 text-center">{row.tadWanita || '-'}</td>
                                  <td className="p-2.5 text-center font-bold">{row.tadPria + row.tadWanita || '-'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Table 4: Status Formasi Fungsi & Vacant */}
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-red-500"></span> Status Formasi Fungsi & Vacant Position
                        </h4>
                        <div className="overflow-x-auto rounded-lg border border-slate-150">
                          <table className="w-full text-left text-xs whitespace-nowrap">
                            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                              <tr className="bg-slate-50">
                                <th className="p-2.5">Fungsi</th>
                                <th className="p-2.5 text-center">Filled</th>
                                <th className="p-2.5 text-center">Vacant</th>
                                <th className="p-2.5">Keterangan / Posisi Kosong</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-slate-600">
                              {[
                                { name: 'Operation', key: 'Operation', desc: '2 Supervisor Shift Prod (Tompaso/LHD), 2 Jr. Operator OR, 2 Operator Tompaso.' },
                                { name: 'Maintenance', key: 'Maintenance', desc: '1 Jr. Engineer C&I, 1 Jr. Eng. Cost & Schedule Control, 1 Jr. Eng. Inst & Control.' },
                                { name: 'QA / QC', key: 'QA/QC', desc: '1 Jr. Engineer QA/QC.' },
                                { name: 'HSSE', key: 'HSSE', desc: 'Terpenuhi' },
                                { name: 'Business Support', key: 'Business Support', desc: 'Analyst II HSSE Performance & Audit Management System.' }
                              ].map(f => {
                                const filled = filledCounts[f.key] || 0;
                                const target = targetFormasi[f.key] || 0;
                                const vacant = Math.max(0, target - filled);
                                return (
                                  <tr key={f.key}>
                                    <td className="p-2.5 font-bold">{f.name}</td>
                                    <td className="p-2.5 text-center text-green-600 font-semibold">{filled}</td>
                                    <td className="p-2.5 text-center text-red-600 font-semibold">{vacant}</td>
                                    <td className="p-2.5 text-[10px] whitespace-normal max-w-xs text-slate-500">
                                      {vacant > 0 ? f.desc : 'Terpenuhi'}
                                    </td>
                                  </tr>
                                );
                              })}
                              <tr className="bg-slate-50 font-bold text-slate-800 border-t border-slate-200">
                                <td className="p-2.5">Total Area LHD</td>
                                <td className="p-2.5 text-center">{Object.values(filledCounts).reduce((a, b) => a + b, 0)}</td>
                                <td className="p-2.5 text-center">{Math.max(0, Object.values(targetFormasi).reduce((a, b) => a + b, 0) - Object.values(filledCounts).reduce((a, b) => a + b, 0))}</td>
                                <td className="p-2.5 text-[10px] font-normal text-slate-500">
                                  {Math.max(0, Object.values(targetFormasi).reduce((a, b) => a + b, 0) - Object.values(filledCounts).reduce((a, b) => a + b, 0))} Posisi Vacant Teridentifikasi
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Sub-Tab 2: Mutasi Bulanan */}
              {activeHcSubTab === 'mutasi' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-[fadeIn_0.3s_ease-in-out]">
                  <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
                    <h3 className="font-bold text-slate-800 flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-blue-600"/> Catatan Mutasi Bulanan Pegawai (Masuk & Keluar)
                    </h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="p-4 text-slate-500 font-semibold w-10">No</th>
                          <th className="p-4 text-slate-500 font-semibold">Bulan</th>
                          <th className="p-4 text-slate-500 font-semibold">Nama Pegawai</th>
                          <th className="p-4 text-slate-500 font-semibold">Jenis Mutasi</th>
                          <th className="p-4 text-slate-500 font-semibold">Fungsi / Jabatan</th>
                          <th className="p-4 text-slate-500 font-semibold">Keterangan</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {hcMutations.map((mut, idx) => (
                          <tr key={mut.id} className="hover:bg-slate-50">
                            <td className="p-4 text-slate-500 text-center">{idx + 1}</td>
                            <td className="p-4 font-semibold text-slate-700">{mut.bulan}</td>
                            <td className="p-4 font-bold text-slate-900">{mut.nama}</td>
                            <td className="p-4">
                              <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                                mut.jenis === 'Masuk' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                              }`}>
                                {mut.jenis}
                              </span>
                            </td>
                            <td className="p-4 font-medium text-slate-700">{mut.fungsi}</td>
                            <td className="p-4 text-slate-600 text-xs">{mut.keterangan}</td>
                          </tr>
                        ))}
                        {hcMutations.length === 0 && (
                          <tr>
                            <td colSpan={6} className="p-8 text-center text-slate-400">
                              Tidak ada data catatan mutasi pegawai. Silakan gunakan Admin HC untuk Reset Default atau Import Laporan.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Sub-Tab 3: TAD & Pensiun */}
              {activeHcSubTab === 'tad_pensiun' && (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 animate-[fadeIn_0.3s_ease-in-out]">
                  {/* TAD List */}
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-slate-200 bg-slate-50">
                      <h3 className="font-bold text-slate-800 flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-purple-600"/> Daftar Tenaga Alih Daya (TAD) Aktif
                      </h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs whitespace-nowrap">
                        <thead className="bg-slate-50 border-b border-slate-200">
                          <tr>
                            <th className="p-3 text-slate-500 font-semibold">Nama Pekerja</th>
                            <th className="p-3 text-slate-500 font-semibold">Peran Kerja</th>
                            <th className="p-3 text-slate-500 font-semibold">Penyedia (Vendor)</th>
                            <th className="p-3 text-slate-500 font-semibold">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {tadWorkers.map(tad => (
                            <tr key={tad.id} className="hover:bg-slate-50">
                              <td className="p-3 font-bold text-slate-800">{tad.nama}</td>
                              <td className="p-3 font-medium text-slate-700">{tad.peran}</td>
                              <td className="p-3 text-slate-600">{tad.vendor}</td>
                              <td className="p-3"><span className="px-2 py-0.5 rounded text-[10px] font-bold bg-green-50 text-green-700">{tad.status}</span></td>
                            </tr>
                          ))}
                          {tadWorkers.length === 0 && (
                            <tr>
                              <td colSpan={4} className="p-8 text-center text-slate-400">
                                Tidak ada data Tenaga Alih Daya (TAD) aktif.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Pension History */}
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-slate-200 bg-slate-50">
                      <h3 className="font-bold text-slate-800 flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-red-500"/> Histori Pensiun Karyawan (3 Tahun Terakhir)
                      </h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs whitespace-nowrap">
                        <thead className="bg-slate-50 border-b border-slate-200">
                          <tr>
                            <th className="p-3 text-slate-500 font-semibold">Nama Pekerja</th>
                            <th className="p-3 text-slate-500 font-semibold">Jabatan Terakhir</th>
                            <th className="p-3 text-slate-500 font-semibold text-center">Tahun</th>
                            <th className="p-3 text-slate-500 font-semibold">Tgl Pensiun</th>
                            <th className="p-3 text-slate-500 font-semibold">Keterangan</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-600">
                          {computedRetiredWorkers.map(ret => (
                            <tr key={ret.id} className="hover:bg-slate-50">
                              <td className="p-3 font-bold text-slate-800">{ret.nama}</td>
                              <td className="p-3 font-semibold text-slate-600">{ret.jabatan}</td>
                              <td className="p-3 text-center text-slate-500 font-bold">{ret.tahun}</td>
                              <td className="p-3 text-slate-500 font-mono">{ret.tanggal}</td>
                              <td className="p-3 text-slate-600 text-[11px]">{ret.keterangan}</td>
                            </tr>
                          ))}
                          {computedRetiredWorkers.length === 0 && (
                            <tr>
                              <td colSpan={5} className="p-8 text-center text-slate-400">
                                Tidak ada data histori pensiun karyawan (3 tahun terakhir).
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Sub-Tab 4: Rekap Lembur TAD */}
              {activeHcSubTab === 'lembur' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-[fadeIn_0.3s_ease-in-out]">
                  <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                      <h3 className="font-bold text-slate-800 flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-orange-500"/> Rekapitulasi Lembur Tenaga Alih Daya (TAD)
                      </h3>
                      <p className="text-xs text-slate-500">Data jam kerja lembur dan kompensasi lembur bulanan TAD PGE Area Lahendong.</p>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="p-4 text-slate-500 font-semibold w-10 text-center">No</th>
                          <th className="p-4 text-slate-500 font-semibold">No. Pekerja (Nopok)</th>
                          <th className="p-4 text-slate-500 font-semibold">Nama Pekerja</th>
                          <th className="p-4 text-slate-500 font-semibold">Jabatan</th>
                          <th className="p-4 text-slate-500 font-semibold">Fungsi</th>
                          <th className="p-4 text-slate-500 font-semibold text-right">Upah Pokok</th>
                          <th className="p-4 text-slate-500 font-semibold text-center">Jam Lembur</th>
                          <th className="p-4 text-slate-500 font-semibold text-right">Nilai Lembur</th>
                          <th className="p-4 text-slate-500 font-semibold text-center">Periode</th>
                          {isAdminFor('hc') && <th className="p-4 text-slate-500 font-semibold text-center">Aksi</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {lemburTadList.map((item, idx) => (
                          <tr key={item.id || idx} className="hover:bg-slate-50">
                            <td className="p-4 text-slate-500 text-center">{idx + 1}</td>
                            <td className="p-4 font-mono text-xs text-slate-600 font-bold">{item.nopok || '-'}</td>
                            <td className="p-4 font-bold text-slate-800">{item.nama}</td>
                            <td className="p-4 font-medium text-slate-600">{item.jabatan}</td>
                            <td className="p-4 text-xs font-semibold text-slate-500"><span className="px-2 py-0.5 rounded bg-slate-100">{item.fungsi}</span></td>
                            <td className="p-4 text-right font-mono text-slate-700">Rp {item.upah ? item.upah.toLocaleString('id-ID') : '0'}</td>
                            <td className="p-4 text-center font-bold text-slate-700">{item.jamLembur || 0} Jam</td>
                            <td className="p-4 text-right font-bold font-mono text-green-600">Rp {item.lemburVal ? item.lemburVal.toLocaleString('id-ID') : '0'}</td>
                            <td className="p-4 text-center text-slate-500 text-xs font-semibold">{item.periode}</td>
                            {isAdminFor('hc') && (
                              <td className="p-4 text-center">
                                <button
                                  onClick={() => {
                                    const updated = lemburTadList.filter(s => s.id !== item.id);
                                    setLemburTadList(updated);
                                    localStorage.setItem('lhd_lembur_tad_list', JSON.stringify(updated));
                                  }}
                                  className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-red-50 cursor-pointer"
                                  title="Hapus Data"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            )}
                          </tr>
                        ))}
                        {lemburTadList.length === 0 && (
                          <tr>
                            <td colSpan={isAdminFor('hc') ? 10 : 9} className="p-8 text-center text-slate-400">
                              Tidak ada data rekap lembur TAD. Silakan upload berkas xlsx/csv.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Sub-Tab 5: Karyawan Organik */}
              {activeHcSubTab === 'karyawan' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-[fadeIn_0.3s_ease-in-out]">
                  <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                      <h3 className="font-bold text-slate-800 flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-blue-600"/> Daftar Pekerja Organik (PGE Area Lahendong)
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">Manajemen profil data karyawan organik aktif beserta proyeksi pensiun.</p>
                    </div>
                  </div>
                  
                  {/* Table Controls */}
                  <div className="p-4 border-b border-slate-200 bg-white flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
                    <div className="relative flex-1 max-w-md">
                      <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Cari NPK, nama karyawan, jabatan, atau fungsi..."
                        value={hcSearch}
                        onChange={(e) => setHcSearch(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-blue-500 text-slate-700"
                      />
                    </div>
                    <div className="text-xs text-slate-500 font-semibold self-center">
                      Menampilkan {
                        karyawanList.filter(emp => {
                          const query = hcSearch.toLowerCase().trim();
                          if (!query) return true;
                          return (emp.npk || '').toLowerCase().includes(query) ||
                                 (emp.nama || '').toLowerCase().includes(query) ||
                                 (emp.jabatan || '').toLowerCase().includes(query) ||
                                 (emp.fungsi || '').toLowerCase().includes(query);
                        }).length
                      } dari {karyawanList.length} karyawan
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs whitespace-nowrap">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="p-3 text-slate-500 font-semibold w-10 text-center">No</th>
                          <th className="p-3 text-slate-500 font-semibold">NPK</th>
                          <th className="p-3 text-slate-500 font-semibold">Nama Karyawan</th>
                          <th className="p-3 text-slate-500 font-semibold">Gender</th>
                          <th className="p-3 text-slate-500 font-semibold">Jabatan</th>
                          <th className="p-3 text-slate-500 font-semibold">Fungsi</th>
                          <th className="p-3 text-slate-500 font-semibold">Pendidikan</th>
                          <th className="p-3 text-slate-500 font-semibold text-center">Usia</th>
                          <th className="p-3 text-slate-500 font-semibold">Status</th>
                          <th className="p-3 text-slate-500 font-semibold">Tgl Masuk</th>
                          <th className="p-3 text-slate-500 font-semibold">Tgl Pensiun</th>
                          {isAdminFor('hc') && <th className="p-3 text-slate-500 font-semibold text-center">Aksi</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {karyawanList
                          .filter(emp => {
                            const query = hcSearch.toLowerCase().trim();
                            if (!query) return true;
                            return (emp.npk || '').toLowerCase().includes(query) ||
                                   (emp.nama || '').toLowerCase().includes(query) ||
                                   (emp.jabatan || '').toLowerCase().includes(query) ||
                                   (emp.fungsi || '').toLowerCase().includes(query);
                          })
                          .map((emp, idx) => {
                            const age = calculateAge(emp.tgl_lahir);
                            const retDetails = getRetirementDetails(emp);
                            return (
                              <tr key={emp.id || idx} className="hover:bg-slate-50">
                                <td className="p-3 text-slate-500 text-center">{idx + 1}</td>
                                <td className="p-3 font-mono font-bold text-slate-600">{emp.npk || '-'}</td>
                                <td className="p-3 font-bold text-slate-800">{emp.nama}</td>
                                <td className="p-3 text-slate-600">{getGender(emp)}</td>
                                <td className="p-3 font-semibold text-slate-700">{emp.jabatan}</td>
                                <td className="p-3"><span className="px-2 py-0.5 rounded bg-slate-100 font-bold text-slate-600">{normalizeFungsi(emp.fungsi)}</span></td>
                                <td className="p-3 text-slate-600">{getPendidikan(emp)}</td>
                                <td className="p-3 text-center font-bold text-slate-700">{age > 0 ? `${age} Thn` : '-'}</td>
                                <td className="p-3">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                    emp.status === 'PWTT' ? 'bg-blue-50 text-blue-700' :
                                    emp.status === 'PWT' ? 'bg-amber-50 text-amber-700' :
                                    emp.status === 'Pensiun' || emp.status === 'Pensiun Dini' ? 'bg-red-50 text-red-700' :
                                    'bg-slate-50 text-slate-700'
                                  }`}>
                                    {emp.status}
                                  </span>
                                </td>
                                <td className="p-3 text-slate-500 font-mono">{emp.tgl_masuk || '-'}</td>
                                <td className="p-3 text-slate-500 font-mono">{retDetails ? retDetails.tanggal : '-'}</td>
                                {isAdminFor('hc') && (
                                  <td className="p-3 text-center">
                                    <button
                                      onClick={() => {
                                        const updated = karyawanList.filter(s => s.id !== emp.id);
                                        updateKaryawanList(updated);
                                      }}
                                      className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-red-50 cursor-pointer"
                                      title="Hapus Data"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </td>
                                )}
                              </tr>
                            );
                          })}
                        {karyawanList.length === 0 && (
                          <tr>
                            <td colSpan={isAdminFor('hc') ? 12 : 11} className="p-8 text-center text-slate-400">
                              Tidak ada data karyawan organik. Silakan gunakan Admin HC untuk Reset Default atau Import Spreadsheet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* MOM section for Human Capital */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mt-6">
                <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-blue-600" /> Isu Terkini & Tindak Lanjut (MOM) - Fungsi Human Capital
                    </h3>
                    <p className="text-xs text-slate-500">Log tindak lanjut meeting koordinasi dan status pekerjaan.</p>
                  </div>
                  <div className="flex gap-2">
                    {canAddMomFor('HC') && (
                      <button
                        onClick={() => {
                          setMomEditingId(null);
                          setMomFungsi('HC');
                          setMomIsu('');
                          setMomTindakLanjut('');
                          setMomStatus('On Progress');
                          setShowMomModal(true);
                        }}
                        className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all active:scale-95 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Tambah Isu
                      </button>
                    )}
                    {isAdminFor('hc') && (
                      <button 
                        onClick={() => {
                          setWizardDataType('hc');
                          triggerFileSelect();
                        }}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all active:scale-95 cursor-pointer"
                        style={{ backgroundColor: PERTAMINA_BLUE }}
                      >
                        <UploadCloud className="w-3.5 h-3.5" /> Upload Laporan Bulanan
                      </button>
                    )}
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs whitespace-nowrap">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="p-3 text-slate-500 font-semibold w-24">Fungsi</th>
                        <th className="p-3 text-slate-500 font-semibold max-w-xs text-wrap">Isu / Agenda Utama</th>
                        <th className="p-3 text-slate-500 font-semibold max-w-xs text-wrap">Tindak Lanjut Pekerjaan</th>
                        <th className="p-3 text-slate-500 font-semibold w-32">Status</th>
                        {(currentUser.role === 'Admin' || currentUser.role === 'Manager Business Support' || currentUser.role.startsWith('Admin')) && (
                          <th className="p-3 text-slate-500 font-semibold text-center w-24">Aksi</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {momList
                        .filter(m => m.fungsi === 'HC' || m.fungsi === 'BS')
                        .map(mom => (
                          <tr key={mom.id} className="hover:bg-slate-50">
                            <td className="p-3 font-bold text-slate-700">{mom.fungsi}</td>
                            <td className="p-3 max-w-xs text-wrap">
                              <div className="font-semibold text-slate-800">{mom.isu}</div>
                              {mom.feedback && (
                                <div className="mt-1 text-[10px] bg-amber-50 text-amber-800 border border-amber-200 rounded-lg p-2 max-w-xs whitespace-normal shadow-xs">
                                  <span className="font-bold block text-amber-900 mb-0.5">Feedback Manager:</span>
                                  <span>{mom.feedback}</span>
                                </div>
                              )}
                            </td>
                            <td className="p-3 max-w-xs text-wrap text-slate-600">{mom.tindak_lanjut}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${mom.statusColor}`}>
                                {mom.status}
                              </span>
                            </td>
                            {(currentUser.role === 'Admin' || currentUser.role === 'Manager Business Support' || currentUser.role.startsWith('Admin')) && (
                              <td className="p-3 text-center">
                                <div className="flex items-center justify-center gap-1.5">
                                  {canManageMom(mom) && (
                                    <>
                                      <button
                                        onClick={() => {
                                          setMomEditingId(mom.id);
                                          setMomFungsi(mom.fungsi);
                                          setMomIsu(mom.isu);
                                          setMomTindakLanjut(mom.tindak_lanjut);
                                          setMomStatus(mom.status);
                                          setShowMomModal(true);
                                        }}
                                        className="p-1 text-blue-600 hover:bg-blue-50 rounded cursor-pointer"
                                        title="Edit Isu"
                                      >
                                        <Edit className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        onClick={() => handleDeleteMom(mom.id)}
                                        className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-red-50 cursor-pointer"
                                        title="Hapus Isu"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </>
                                  )}
                                  {currentUser.role === 'Manager Business Support' && (
                                    <button
                                      onClick={() => {
                                        setFeedbackMomId(mom.id);
                                        setFeedbackText(mom.feedback || '');
                                        setShowFeedbackModal(true);
                                      }}
                                      className="px-2 py-0.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded text-[10px] font-bold border border-blue-200 cursor-pointer transition-all active:scale-95 whitespace-nowrap"
                                      title="Beri/Edit Feedback"
                                    >
                                      Feedback
                                    </button>
                                  )}
                                </div>
                              </td>
                            )}
                          </tr>
                        ))}
                      {momList.filter(m => m.fungsi === 'HC' || m.fungsi === 'BS').length === 0 && (
                        <tr>
                          <td colSpan={(currentUser.role === 'Admin' || currentUser.role === 'Manager Business Support' || currentUser.role.startsWith('Admin')) ? 5 : 4} className="p-4 text-center text-slate-400 font-medium">Tidak ada isu MOM khusus untuk fungsi HC.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              {/* Calendar Widget */}
              <div className="mt-6">
                <CalendarWidget 
                  events={calendarEvents}
                  currentUser={currentUser}
                  onAddEvent={handleCalendarAdd}
                  onEditEvent={handleCalendarEdit}
                  onDeleteEvent={handleCalendarDelete}
                  filterCategory="HC"
                />
              </div>
            </div>
          )}

          {/* TAB 4: LOGISTIK */}
          {activeTab === 'view-logistik' && (
            <div className="space-y-6 max-w-7xl mx-auto animate-[fadeIn_0.3s_ease-in-out]">
              {/* Logistik KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500 uppercase">Total Item Material</p>
                  <h3 className="text-2xl font-bold text-slate-800 mt-1">{stokList.length} Item</h3>
                  <p className="text-xs text-slate-400 mt-1">Gudang Utama & Transit</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500 uppercase">Aset Alat Berat</p>
                  <h3 className="text-2xl font-bold text-green-600 mt-1">{alatBeratList.length} Unit</h3>
                  <p className="text-xs text-slate-400 mt-1">Crane & Forklift Aktif</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500 uppercase">Total Perbaikan Aset</p>
                  <h3 className="text-2xl font-bold text-blue-600 mt-1">{perbaikanList.length} Lokasi</h3>
                  <p className="text-xs text-slate-400 mt-1">Tahun Anggaran 2026</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500 uppercase">Realisasi Perbaikan</p>
                  <h3 className="text-2xl font-bold text-purple-600 mt-1">
                    Rp {(perbaikanList.reduce((acc, curr) => acc + curr.realisasi, 0) / 1000000).toFixed(1)} Jt
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Kantor & Rumah Dinas</p>
                </div>
              </div>

              {/* Logistik Sub Navigation Tabs */}
              <div className="flex border-b border-slate-200 bg-white p-2 rounded-xl border">
                <button
                  onClick={() => setActiveLogistikSubTab('stok')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    activeLogistikSubTab === 'stok' ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:text-slate-700'
                  }`}
                  style={{ color: activeLogistikSubTab === 'stok' ? PERTAMINA_BLUE : '' }}
                >
                  <span className="flex items-center justify-center gap-1.5"><Package className="w-4 h-4"/> Recast & Stok Gudang ({stokList.length})</span>
                </button>
                <button
                  onClick={() => setActiveLogistikSubTab('alat_berat')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    activeLogistikSubTab === 'alat_berat' ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:text-slate-700'
                  }`}
                  style={{ color: activeLogistikSubTab === 'alat_berat' ? PERTAMINA_BLUE : '' }}
                >
                  <span className="flex items-center justify-center gap-1.5"><Laptop className="w-4 h-4"/> Alat Berat & Aset LHD ({alatBeratList.length})</span>
                </button>
                <button
                  onClick={() => setActiveLogistikSubTab('perbaikan')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    activeLogistikSubTab === 'perbaikan' ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:text-slate-700'
                  }`}
                  style={{ color: activeLogistikSubTab === 'perbaikan' ? PERTAMINA_BLUE : '' }}
                >
                  <span className="flex items-center justify-center gap-1.5"><Folder className="w-4 h-4"/> Perbaikan Rumah Dinas & Kantor ({perbaikanList.length})</span>
                </button>
              </div>

              {/* Database reset and clear buttons for Admin */}
              {isAdminFor('logistik') && (
                <div className="flex justify-end gap-2 text-xs">
                  <button
                    onClick={() => {
                      if (confirm(`Apakah Anda yakin ingin MENGOSONGKAN seluruh data di sub-tab ${activeLogistikSubTab}?`)) {
                        if (activeLogistikSubTab === 'stok') { setStokList([]); localStorage.setItem('lhd_stok_list', '[]'); }
                        else if (activeLogistikSubTab === 'alat_berat') { setAlatBeratList([]); localStorage.setItem('lhd_alat_berat_list', '[]'); }
                        else if (activeLogistikSubTab === 'perbaikan') { setPerbaikanList([]); localStorage.setItem('lhd_perbaikan_list', '[]'); }
                        alert('Data berhasil dikosongkan.');
                      }
                    }}
                    className="flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-700 px-3 py-1.5 rounded-lg border border-red-200 font-bold transition-all active:scale-95 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Kosongkan Data {activeLogistikSubTab.replace('_', ' ')}
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Apakah Anda yakin ingin me-RESET data sub-tab ${activeLogistikSubTab} ke default bawaan?`)) {
                        if (activeLogistikSubTab === 'stok') { setStokList(initialStokData); localStorage.setItem('lhd_stok_list', JSON.stringify(initialStokData)); }
                        else if (activeLogistikSubTab === 'alat_berat') { setAlatBeratList(initialAlatBeratData); localStorage.setItem('lhd_alat_berat_list', JSON.stringify(initialAlatBeratData)); }
                        else if (activeLogistikSubTab === 'perbaikan') { setPerbaikanList(initialPerbaikanData); localStorage.setItem('lhd_perbaikan_list', JSON.stringify(initialPerbaikanData)); }
                        alert('Data berhasil direset ke default awal.');
                      }
                    }}
                    className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 font-bold transition-all active:scale-95 cursor-pointer"
                  >
                    <Database className="w-3.5 h-3.5" /> Reset Default {activeLogistikSubTab.replace('_', ' ')}
                  </button>
                </div>
              )}

              {/* Sub-Tab 1: Stok Material Gudang */}
              {activeLogistikSubTab === 'stok' && (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="p-4 border-b border-slate-200 bg-slate-50">
                    <h2 className="font-bold text-slate-800 text-sm">Recast & Stok Material (Gudang Lahendong)</h2>
                    <p className="text-xs text-slate-500 mt-0.5">Monitoring kuantitas dan saldo akhir material operasional.</p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs whitespace-nowrap">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="p-3 text-slate-500 font-semibold w-10 text-center">No</th>
                          <th className="p-3 text-slate-500 font-semibold">Nama Item Material</th>
                          <th className="p-3 text-slate-500 font-semibold">Fungsi Pengguna</th>
                          <th className="p-3 text-slate-500 font-semibold text-center">Masuk (In)</th>
                          <th className="p-3 text-slate-500 font-semibold text-center">Keluar (Out)</th>
                          <th className="p-3 text-slate-500 font-semibold text-center">Saldo Akhir</th>
                          <th className="p-3 text-slate-500 font-semibold">Status Stok</th>
                          {isAdminFor('logistik') && <th className="p-3 text-slate-500 font-semibold text-center w-20">Aksi</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {stokList.map((item, idx) => (
                          <tr key={item.id} className="hover:bg-slate-50">
                            <td className="p-3 text-slate-500 text-center font-medium">{idx + 1}</td>
                            <td className="p-3 font-bold text-slate-800">{item.nama}</td>
                            <td className="p-3 text-[11px] font-semibold text-slate-600">{item.fungsi}</td>
                            <td className="p-3 text-center text-green-600 font-semibold">{item.masuk}</td>
                            <td className="p-3 text-center text-red-600 font-semibold">{item.keluar}</td>
                            <td className="p-3 text-center font-bold text-slate-900">{item.saldo}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                item.status.toLowerCase().includes('aman') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                              }`}>
                                {item.status}
                              </span>
                            </td>
                            {isAdminFor('logistik') && (
                              <td className="p-3 text-center">
                                <button
                                  onClick={() => {
                                    if (confirm(`Hapus item stok: ${item.nama}?`)) {
                                      const updated = stokList.filter(s => s.id !== item.id);
                                      setStokList(updated);
                                      localStorage.setItem('lhd_stok_list', JSON.stringify(updated));
                                    }
                                  }}
                                  className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-red-50 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            )}
                          </tr>
                        ))}
                        {stokList.length === 0 && (
                          <tr>
                            <td colSpan={isAdminFor('logistik') ? 8 : 7} className="p-8 text-center text-slate-400">
                              Tidak ada data stok material. Silakan upload berkas CSV stok Anda.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Sub-Tab 2: Alat Berat & Aset LHD */}
              {activeLogistikSubTab === 'alat_berat' && (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-[fadeIn_0.2s_ease-out]">
                  <div className="p-4 border-b border-slate-200 bg-slate-50">
                    <h2 className="font-bold text-slate-800 text-sm">Daftar Alat Berat & Alokasi Pengguna (ASET-PGE LHD)</h2>
                    <p className="text-xs text-slate-500 mt-0.5">Monitoring masa berlaku STNK, Pajak, dan kelayakan KIR alat berat.</p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs whitespace-nowrap">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="p-3 text-slate-500 font-semibold w-10 text-center">No</th>
                          <th className="p-3 text-slate-500 font-semibold">Jenis Kendaraan</th>
                          <th className="p-3 text-slate-500 font-semibold text-center">Nomor Polisi</th>
                          <th className="p-3 text-slate-500 font-semibold text-center">Tahun</th>
                          <th className="p-3 text-slate-500 font-semibold">Alokasi Pemakai</th>
                          <th className="p-3 text-slate-500 font-semibold">Merk</th>
                          <th className="p-3 text-slate-500 font-semibold">Type / Model</th>
                          <th className="p-3 text-slate-500 font-semibold text-center">STNK (5 thn)</th>
                          <th className="p-3 text-slate-500 font-semibold text-center">Pajak STNK (1 thn)</th>
                          <th className="p-3 text-slate-500 font-semibold text-center">KIR (2x/thn)</th>
                          <th className="p-3 text-slate-500 font-semibold">Status Surat</th>
                          <th className="p-3 text-slate-500 font-semibold max-w-xs text-wrap">Kondisi Aset</th>
                          {isAdminFor('logistik') && <th className="p-3 text-slate-500 font-semibold text-center w-16">Aksi</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {alatBeratList.map((item, idx) => (
                          <tr key={item.id} className="hover:bg-slate-50">
                            <td className="p-3 text-slate-500 text-center font-medium">{idx + 1}</td>
                            <td className="p-3 font-bold text-slate-800">{item.jenis}</td>
                            <td className="p-3 text-center font-mono font-semibold text-slate-700 bg-slate-50">{item.nopol}</td>
                            <td className="p-3 text-center text-slate-600 font-medium">{item.tahun}</td>
                            <td className="p-3 font-semibold text-slate-700">{item.alokasi}</td>
                            <td className="p-3 font-medium text-slate-600">{item.merk}</td>
                            <td className="p-3 text-slate-500 font-mono">{item.model}</td>
                            <td className="p-3 text-center font-mono text-slate-500">{item.stnk}</td>
                            <td className="p-3 text-center font-mono text-slate-500">{item.pajak}</td>
                            <td className="p-3 text-center font-mono text-slate-500">{item.kir}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                item.status.toLowerCase().includes('aman') ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
                              }`}>
                                {item.status}
                              </span>
                            </td>
                            <td className="p-3 max-w-xs text-wrap text-slate-600 font-medium">
                              {item.kondisi.toLowerCase().includes('maintenance') ? (
                                <span className="text-red-600 font-bold flex items-center gap-1">
                                  <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {item.kondisi}
                                </span>
                              ) : item.kondisi}
                            </td>
                            {isAdminFor('logistik') && (
                              <td className="p-3 text-center">
                                <button
                                  onClick={() => {
                                    if (confirm(`Hapus aset alat berat: ${item.jenis}?`)) {
                                      const updated = alatBeratList.filter(s => s.id !== item.id);
                                      setAlatBeratList(updated);
                                      localStorage.setItem('lhd_alat_berat_list', JSON.stringify(updated));
                                    }
                                  }}
                                  className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-red-50 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            )}
                          </tr>
                        ))}
                        {alatBeratList.length === 0 && (
                          <tr>
                            <td colSpan={isAdminFor('logistik') ? 13 : 12} className="p-8 text-center text-slate-400">
                              Tidak ada data aset alat berat. Silakan upload berkas CSV alat berat.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Sub-Tab 3: Perbaikan Rumah Dinas & Kantor */}
              {activeLogistikSubTab === 'perbaikan' && (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-[fadeIn_0.2s_ease-out]">
                  <div className="p-4 border-b border-slate-200 bg-slate-50">
                    <h2 className="font-bold text-slate-800 text-sm">Daftar Perbaikan Rumah Dinas & Kantor - Logistic & FM Area</h2>
                    <p className="text-xs text-slate-500 mt-0.5">Monitoring pemeliharaan infrastruktur sipil dan gedung operasional.</p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs whitespace-nowrap">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="p-3 text-slate-500 font-semibold w-10 text-center">No</th>
                          <th className="p-3 text-slate-500 font-semibold">Lokasi Aset</th>
                          <th className="p-3 text-slate-500 font-semibold max-w-xs text-wrap">Uraian Pekerjaan Perbaikan</th>
                          <th className="p-3 text-slate-500 font-semibold text-right">Estimasi Biaya</th>
                          <th className="p-3 text-slate-500 font-semibold text-right">Realisasi Biaya</th>
                          <th className="p-3 text-slate-500 font-semibold">Status Pekerjaan</th>
                          <th className="p-3 text-slate-500 font-semibold max-w-xs text-wrap">Keterangan</th>
                          {isAdminFor('logistik') && <th className="p-3 text-slate-500 font-semibold text-center w-16">Aksi</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {perbaikanList.map((item, idx) => (
                          <tr key={item.id} className="hover:bg-slate-50">
                            <td className="p-3 text-slate-500 text-center font-medium">{idx + 1}</td>
                            <td className="p-3 font-bold text-slate-800">{item.lokasi}</td>
                            <td className="p-3 max-w-xs text-wrap font-semibold text-slate-700">{item.pekerjaan}</td>
                            <td className="p-3 text-right font-mono font-bold text-slate-800">
                              {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(item.estimasi)}
                            </td>
                            <td className="p-3 text-right font-mono font-bold text-blue-700 bg-blue-50/20">
                              {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(item.realisasi)}
                            </td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                item.status.toLowerCase().includes('selesai') ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                              }`}>
                                {item.status}
                              </span>
                            </td>
                            <td className="p-3 max-w-xs text-wrap text-slate-600 text-[11px]">{item.keterangan}</td>
                            {isAdminFor('logistik') && (
                              <td className="p-3 text-center">
                                <button
                                  onClick={() => {
                                    if (confirm(`Hapus perbaikan di: ${item.lokasi}?`)) {
                                      const updated = perbaikanList.filter(s => s.id !== item.id);
                                      setPerbaikanList(updated);
                                      localStorage.setItem('lhd_perbaikan_list', JSON.stringify(updated));
                                    }
                                  }}
                                  className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-red-50 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            )}
                          </tr>
                        ))}
                        {perbaikanList.length === 0 && (
                          <tr>
                            <td colSpan={isAdminFor('logistik') ? 8 : 7} className="p-8 text-center text-slate-400">
                              Tidak ada data pekerjaan perbaikan aset. Silakan upload berkas CSV perbaikan.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* MOM section for Logistik */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mt-6">
                <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-blue-600" /> Isu Terkini & Tindak Lanjut (MOM) - Fungsi Logistik & Material
                    </h3>
                    <p className="text-xs text-slate-500">Log tindak lanjut meeting koordinasi dan status pekerjaan.</p>
                  </div>
                  <div className="flex gap-2">
                    {canAddMomFor('LOG') && (
                      <button
                        onClick={() => {
                          setMomEditingId(null);
                          setMomFungsi('LOG');
                          setMomIsu('');
                          setMomTindakLanjut('');
                          setMomStatus('On Progress');
                          setShowMomModal(true);
                        }}
                        className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all active:scale-95 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Tambah Isu
                      </button>
                    )}
                    {isAdminFor('logistik') && (
                      <button 
                        onClick={() => {
                          setWizardDataType('logistik');
                          triggerFileSelect();
                        }}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all active:scale-95 cursor-pointer"
                        style={{ backgroundColor: PERTAMINA_BLUE }}
                      >
                        <UploadCloud className="w-3.5 h-3.5" /> Upload Laporan Bulanan
                      </button>
                    )}
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs whitespace-nowrap">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="p-3 text-slate-500 font-semibold w-24">Fungsi</th>
                        <th className="p-3 text-slate-500 font-semibold max-w-xs text-wrap">Isu / Agenda Utama</th>
                        <th className="p-3 text-slate-500 font-semibold max-w-xs text-wrap">Tindak Lanjut Pekerjaan</th>
                        <th className="p-3 text-slate-500 font-semibold w-32">Status</th>
                        {(currentUser.role === 'Admin' || currentUser.role === 'Manager Business Support' || currentUser.role.startsWith('Admin')) && (
                          <th className="p-3 text-slate-500 font-semibold text-center w-24">Aksi</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {momList
                        .filter(m => m.fungsi === 'LOG' || m.fungsi === 'BS')
                        .map(mom => (
                          <tr key={mom.id} className="hover:bg-slate-50">
                            <td className="p-3 font-bold text-slate-700">{mom.fungsi}</td>
                            <td className="p-3 max-w-xs text-wrap">
                              <div className="font-semibold text-slate-800">{mom.isu}</div>
                              {mom.feedback && (
                                <div className="mt-1 text-[10px] bg-amber-50 text-amber-800 border border-amber-200 rounded-lg p-2 max-w-xs whitespace-normal shadow-xs">
                                  <span className="font-bold block text-amber-900 mb-0.5">Feedback Manager:</span>
                                  <span>{mom.feedback}</span>
                                </div>
                              )}
                            </td>
                            <td className="p-3 max-w-xs text-wrap text-slate-600">{mom.tindak_lanjut}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${mom.statusColor}`}>
                                {mom.status}
                              </span>
                            </td>
                            {(currentUser.role === 'Admin' || currentUser.role === 'Manager Business Support' || currentUser.role.startsWith('Admin')) && (
                              <td className="p-3 text-center">
                                <div className="flex items-center justify-center gap-1.5">
                                  {canManageMom(mom) && (
                                    <>
                                      <button
                                        onClick={() => {
                                          setMomEditingId(mom.id);
                                          setMomFungsi(mom.fungsi);
                                          setMomIsu(mom.isu);
                                          setMomTindakLanjut(mom.tindak_lanjut);
                                          setMomStatus(mom.status);
                                          setShowMomModal(true);
                                        }}
                                        className="p-1 text-blue-600 hover:bg-blue-50 rounded cursor-pointer"
                                        title="Edit Isu"
                                      >
                                        <Edit className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        onClick={() => handleDeleteMom(mom.id)}
                                        className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-red-50 cursor-pointer"
                                        title="Hapus Isu"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </>
                                  )}
                                  {currentUser.role === 'Manager Business Support' && (
                                    <button
                                      onClick={() => {
                                        setFeedbackMomId(mom.id);
                                        setFeedbackText(mom.feedback || '');
                                        setShowFeedbackModal(true);
                                      }}
                                      className="px-2 py-0.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded text-[10px] font-bold border border-blue-200 cursor-pointer transition-all active:scale-95 whitespace-nowrap"
                                      title="Beri/Edit Feedback"
                                    >
                                      Feedback
                                    </button>
                                  )}
                                </div>
                              </td>
                            )}
                          </tr>
                        ))}
                      {momList.filter(m => m.fungsi === 'LOG').length === 0 && (
                        <tr>
                          <td colSpan={(currentUser.role === 'Admin' || currentUser.role === 'Manager Business Support' || currentUser.role.startsWith('Admin')) ? 5 : 4} className="p-4 text-center text-slate-400 font-medium">Tidak ada isu MOM khusus untuk fungsi Logistik.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              {/* Calendar Widget */}
              <div className="mt-6">
                <CalendarWidget 
                  events={calendarEvents}
                  currentUser={currentUser}
                  onAddEvent={handleCalendarAdd}
                  onEditEvent={handleCalendarEdit}
                  onDeleteEvent={handleCalendarDelete}
                  filterCategory="LOG"
                />
              </div>
            </div>
          )}

          {/* TAB 5: SCM & KONTRAK VENDOR */}
          {activeTab === 'view-scm' && (
            <div className="space-y-6 max-w-7xl mx-auto animate-[fadeIn_0.3s_ease-in-out]">
              {/* SCM KPI Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase">Total Kontrak</p>
                      <h3 className="text-2xl font-bold text-slate-800">{scmList.length} Kontrak</h3>
                    </div>
                    <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                      <FileSignature className="w-5 h-5"/>
                    </div>
                  </div>
                  <p className="text-sm text-slate-500">Mencakup semua fungsi</p>
                </div>
                <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase">Nilai Total Kontrak</p>
                      <h3 className="text-2xl font-bold text-slate-800">
                        Rp {(scmList.reduce((acc, curr) => acc + curr.nilai, 0) / 1000000000).toFixed(2)} M
                      </h3>
                    </div>
                    <div className="p-2 bg-green-50 rounded-lg text-green-600">
                      <Calculator className="w-5 h-5"/>
                    </div>
                  </div>
                  <p className="text-sm text-slate-500 font-medium text-green-600">PGE Area Lahendong</p>
                </div>
                <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase">Kontrak Aktif</p>
                      <h3 className="text-2xl font-bold text-slate-800">
                        {scmList.filter(c => c.status === 'Aktif' || c.status === 'Amandemen').length} Ktr
                      </h3>
                    </div>
                    <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                      <CheckCircle className="w-5 h-5"/>
                    </div>
                  </div>
                  <p className="text-sm text-slate-500">Sedang berjalan</p>
                </div>
                <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase">Status Kritis</p>
                      <h3 className="text-2xl font-bold text-red-600">
                        {scmList.filter(c => c.status === 'Kritis').length} Kontrak
                      </h3>
                    </div>
                    <div className="p-2 bg-red-50 rounded-lg text-red-600">
                      <AlertCircle className="w-5 h-5"/>
                    </div>
                  </div>
                  <p className="text-sm font-medium text-red-500">Butuh perhatian</p>
                </div>
              </div>

              {/* SCM Visual Analysis Chart */}
              <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                <h2 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <PieIcon className="w-4 h-4 text-blue-600" /> Distribusi Nilai Kontrak PGE Lahendong per Fungsi
                </h2>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={
                      ['BS', 'SCM', 'MTC', 'HSSE', 'OP'].map(f => {
                        const totalNilai = scmList.filter(c => c.fungsi === f).reduce((acc, curr) => acc + curr.nilai, 0);
                        return { name: f, 'Nilai (M)': (totalNilai / 1000000000) };
                      })
                    }>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} unit="M" />
                      <RechartsTooltip formatter={(value) => [`Rp ${parseFloat(value).toFixed(2)} Miliar`, 'Total Nilai']} />
                      <Bar dataKey="Nilai (M)" fill={PERTAMINA_BLUE} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Search, Filters, and Manual Actions */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="flex flex-1 flex-col sm:flex-row gap-3 w-full">
                  {/* Search */}
                  <div className="relative flex-1">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                      <Search className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      placeholder="Cari nomor, nama kontrak, atau vendor..."
                      className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                      value={scmSearch}
                      onChange={(e) => setScmSearch(e.target.value)}
                    />
                  </div>
                  {/* Filter Status */}
                  <div className="flex items-center gap-2 text-sm text-slate-600 shrink-0">
                    <Filter className="w-4 h-4 text-slate-400" />
                    <select
                      className="border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white focus:outline-none text-sm"
                      value={scmFilterStatus}
                      onChange={(e) => setScmFilterStatus(e.target.value)}
                    >
                      <option value="Semua">Semua Status</option>
                      <option value="Aktif">Aktif</option>
                      <option value="Selesai">Selesai</option>
                      <option value="Amandemen">Amandemen</option>
                      <option value="Kritis">Kritis</option>
                    </select>
                  </div>
                  {/* Filter Fungsi */}
                  <select
                    className="border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white focus:outline-none text-sm shrink-0"
                    value={scmFilterFungsi}
                    onChange={(e) => setScmFilterFungsi(e.target.value)}
                  >
                    <option value="Semua">Semua Fungsi</option>
                    <option value="BS">Fungsi BS (Business Support)</option>
                    <option value="SCM">Fungsi SCM (Supply Chain)</option>
                    <option value="MTC">Fungsi MTC (Maintenance)</option>
                    <option value="HSSE">Fungsi HSSE</option>
                    <option value="OP">Fungsi OP (Operation)</option>
                  </select>
                </div>

                 {isAdminFor('scm') && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleResetScmData('clear')}
                      className="flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-700 px-3 py-2 rounded-lg text-xs font-bold border border-red-200 transition-all active:scale-95 whitespace-nowrap cursor-pointer"
                      title="Hapus semua data kontrak dari tabel untuk pengujian"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Kosongkan Kontrak
                    </button>
                    <button
                      onClick={() => handleResetScmData('default')}
                      className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-lg text-xs font-bold border border-slate-200 transition-all active:scale-95 whitespace-nowrap cursor-pointer"
                      title="Kembalikan ke data kontrak bawaan awal"
                    >
                      <Database className="w-3.5 h-3.5" /> Reset Default
                    </button>
                    <button
                      onClick={() => setShowAddContractModal(true)}
                      className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow active:scale-95 whitespace-nowrap cursor-pointer"
                    >
                      <Plus className="w-4 h-4" /> Input Kontrak Manual
                    </button>
                  </div>
                )}
              </div>

              {/* SCM Monitoring Table */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="p-4 text-slate-500 font-semibold w-10">No</th>
                        <th className="p-4 text-slate-500 font-semibold">Nomor Kontrak</th>
                        <th className="p-4 text-slate-500 font-semibold max-w-xs text-wrap">Nama Kontrak / Pekerjaan</th>
                        <th className="p-4 text-slate-500 font-semibold">Fungsi</th>
                        <th className="p-4 text-slate-500 font-semibold">Penyedia Jasa (Vendor)</th>
                        <th className="p-4 text-slate-500 font-semibold text-right">Nilai Kontrak</th>
                        <th className="p-4 text-slate-500 font-semibold text-center">Durasi Kerja</th>
                        <th className="p-4 text-slate-500 font-semibold">Progres</th>
                        <th className="p-4 text-slate-500 font-semibold">Status</th>
                        {isAdminFor('scm') && <th className="p-4 text-slate-500 font-semibold text-center">Aksi</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {scmList
                        .filter(item => {
                          const matchesSearch = 
                            item.nomor.toLowerCase().includes(scmSearch.toLowerCase()) ||
                            item.nama.toLowerCase().includes(scmSearch.toLowerCase()) ||
                            item.vendor.toLowerCase().includes(scmSearch.toLowerCase());
                          const matchesStatus = scmFilterStatus === 'Semua' || item.status === scmFilterStatus;
                          const matchesFungsi = scmFilterFungsi === 'Semua' || item.fungsi === scmFilterFungsi;
                          return matchesSearch && matchesStatus && matchesFungsi;
                        })
                        .map((item, idx) => {
                          // Currency formatting
                          const formattedValue = new Intl.NumberFormat('id-ID', {
                            style: 'currency',
                            currency: 'IDR',
                            maximumFractionDigits: 0
                          }).format(item.nilai);

                          let statusBadge = '';
                          if (item.status === 'Aktif') statusBadge = 'bg-blue-100 text-blue-800';
                          else if (item.status === 'Selesai') statusBadge = 'bg-green-100 text-green-800';
                          else if (item.status === 'Kritis') statusBadge = 'bg-red-100 text-red-800 animate-pulse';
                          else if (item.status === 'Amandemen') statusBadge = 'bg-orange-100 text-orange-800';
                          else statusBadge = 'bg-yellow-100 text-yellow-800';

                          return (
                            <tr key={item.id} className="hover:bg-slate-50">
                              <td className="p-4 text-slate-500 text-center">{idx + 1}</td>
                              <td className="p-4 font-mono text-xs font-bold text-slate-700">{item.nomor}</td>
                              <td className="p-4 max-w-xs text-wrap">
                                <p className="font-bold text-slate-800">{item.nama}</p>
                              </td>
                              <td className="p-4"><span className="px-2 py-0.5 rounded text-xs font-bold bg-slate-100 text-slate-600">{item.fungsi}</span></td>
                              <td className="p-4 font-semibold text-slate-700">{item.vendor}</td>
                              <td className="p-4 text-right font-mono font-bold text-slate-900">{formattedValue}</td>
                              <td className="p-4 text-center text-xs text-slate-500">
                                <div>{item.mulai} s.d</div>
                                <div className="font-semibold text-slate-700">{item.selesai}</div>
                              </td>
                              <td className="p-4 w-44">
                                <div className="flex items-center gap-2">
                                  <div className="w-full bg-slate-100 rounded-full h-1.5">
                                    <div 
                                      className="h-1.5 rounded-full" 
                                      style={{ 
                                        width: `${item.progres}%`, 
                                        backgroundColor: item.progres === 100 ? PERTAMINA_GREEN : item.status === 'Kritis' ? PERTAMINA_RED : PERTAMINA_BLUE 
                                      }}
                                    ></div>
                                  </div>
                                  <span className="text-xs font-bold text-slate-600 shrink-0">{item.progres}%</span>
                                </div>
                              </td>
                              <td className="p-4">
                                <span className={`px-2.5 py-1 rounded text-xs font-semibold ${statusBadge}`}>
                                  {item.status}
                                </span>
                              </td>
                              {isAdminFor('scm') && (
                                <td className="p-4 text-center">
                                  <button
                                    onClick={() => handleDeleteScm(item.id)}
                                    className="p-1.5 text-slate-400 hover:text-red-500 rounded hover:bg-red-50 cursor-pointer"
                                    title="Hapus Kontrak"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      {scmList.filter(item => {
                        const matchesSearch = 
                          item.nomor.toLowerCase().includes(scmSearch.toLowerCase()) ||
                          item.nama.toLowerCase().includes(scmSearch.toLowerCase()) ||
                          item.vendor.toLowerCase().includes(scmSearch.toLowerCase());
                        const matchesStatus = scmFilterStatus === 'Semua' || item.status === scmFilterStatus;
                        const matchesFungsi = scmFilterFungsi === 'Semua' || item.fungsi === scmFilterFungsi;
                        return matchesSearch && matchesStatus && matchesFungsi;
                      }).length === 0 && (
                        <tr>
                          <td colSpan={10} className="p-8 text-center text-slate-400">
                            Tidak ada data kontrak monitoring yang sesuai filter pencarian.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* MOM section for SCM */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mt-6">
                <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-blue-600" /> Isu Terkini & Tindak Lanjut (MOM) - Fungsi SCM & Kontrak
                    </h3>
                    <p className="text-xs text-slate-500">Log tindak lanjut meeting koordinasi dan status pekerjaan.</p>
                  </div>
                  <div className="flex gap-2">
                    {canAddMomFor('SCM') && (
                      <button
                        onClick={() => {
                          setMomEditingId(null);
                          setMomFungsi('SCM');
                          setMomIsu('');
                          setMomTindakLanjut('');
                          setMomStatus('On Progress');
                          setShowMomModal(true);
                        }}
                        className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all active:scale-95 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Tambah Isu
                      </button>
                    )}
                    {isAdminFor('scm') && (
                      <button 
                        onClick={() => {
                          setWizardDataType('scm');
                          triggerFileSelect();
                        }}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all active:scale-95 cursor-pointer"
                        style={{ backgroundColor: PERTAMINA_BLUE }}
                      >
                        <UploadCloud className="w-3.5 h-3.5" /> Upload Laporan Bulanan
                      </button>
                    )}
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs whitespace-nowrap">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="p-3 text-slate-500 font-semibold w-24">Fungsi</th>
                        <th className="p-3 text-slate-500 font-semibold max-w-xs text-wrap">Isu / Agenda Utama</th>
                        <th className="p-3 text-slate-500 font-semibold max-w-xs text-wrap">Tindak Lanjut Pekerjaan</th>
                        <th className="p-3 text-slate-500 font-semibold w-32">Status</th>
                        {(currentUser.role === 'Admin' || currentUser.role === 'Manager Business Support' || currentUser.role.startsWith('Admin')) && (
                          <th className="p-3 text-slate-500 font-semibold text-center w-24">Aksi</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {momList
                        .filter(m => m.fungsi === 'SCM')
                        .map(mom => (
                          <tr key={mom.id} className="hover:bg-slate-50">
                            <td className="p-3 font-bold text-slate-700">{mom.fungsi}</td>
                            <td className="p-3 max-w-xs text-wrap">
                              <div className="font-semibold text-slate-800">{mom.isu}</div>
                              {mom.feedback && (
                                <div className="mt-1 text-[10px] bg-amber-50 text-amber-800 border border-amber-200 rounded-lg p-2 max-w-xs whitespace-normal shadow-xs">
                                  <span className="font-bold block text-amber-900 mb-0.5">Feedback Manager:</span>
                                  <span>{mom.feedback}</span>
                                </div>
                              )}
                            </td>
                            <td className="p-3 max-w-xs text-wrap text-slate-600">{mom.tindak_lanjut}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${mom.statusColor}`}>
                                {mom.status}
                              </span>
                            </td>
                            {(currentUser.role === 'Admin' || currentUser.role === 'Manager Business Support' || currentUser.role.startsWith('Admin')) && (
                              <td className="p-3 text-center">
                                <div className="flex items-center justify-center gap-1.5">
                                  {canManageMom(mom) && (
                                    <>
                                      <button
                                        onClick={() => {
                                          setMomEditingId(mom.id);
                                          setMomFungsi(mom.fungsi);
                                          setMomIsu(mom.isu);
                                          setMomTindakLanjut(mom.tindak_lanjut);
                                          setMomStatus(mom.status);
                                          setShowMomModal(true);
                                        }}
                                        className="p-1 text-blue-600 hover:bg-blue-50 rounded cursor-pointer"
                                        title="Edit Isu"
                                      >
                                        <Edit className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        onClick={() => handleDeleteMom(mom.id)}
                                        className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-red-50 cursor-pointer"
                                        title="Hapus Isu"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </>
                                  )}
                                  {currentUser.role === 'Manager Business Support' && (
                                    <button
                                      onClick={() => {
                                        setFeedbackMomId(mom.id);
                                        setFeedbackText(mom.feedback || '');
                                        setShowFeedbackModal(true);
                                      }}
                                      className="px-2 py-0.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded text-[10px] font-bold border border-blue-200 cursor-pointer transition-all active:scale-95 whitespace-nowrap"
                                      title="Beri/Edit Feedback"
                                    >
                                      Feedback
                                    </button>
                                  )}
                                </div>
                              </td>
                            )}
                          </tr>
                        ))}
                      {momList.filter(m => m.fungsi === 'SCM').length === 0 && (
                        <tr>
                          <td colSpan={(currentUser.role === 'Admin' || currentUser.role === 'Manager Business Support' || currentUser.role.startsWith('Admin')) ? 5 : 4} className="p-4 text-center text-slate-400 font-medium">Tidak ada isu MOM khusus untuk fungsi SCM.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              {/* Calendar Widget */}
              <div className="mt-6">
                <CalendarWidget 
                  events={calendarEvents}
                  currentUser={currentUser}
                  onAddEvent={handleCalendarAdd}
                  onEditEvent={handleCalendarEdit}
                  onDeleteEvent={handleCalendarDelete}
                  filterCategory="SCM"
                />
              </div>
            </div>
          )}
          {/* TAB 6: ARSIP DOKUMEN */}
          {activeTab === 'view-arsip' && (
            <div className="space-y-6 max-w-7xl mx-auto animate-[fadeIn_0.3s_ease-in-out]">
              {/* Sub Navigation Bar */}
              <div className="flex border-b border-slate-200">
                <button
                  onClick={() => setActiveArsipSubTab('dokumen')}
                  className={`px-4 py-2 text-sm font-bold border-b-2 -mb-px transition-colors cursor-pointer ${
                    activeArsipSubTab === 'dokumen' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                  style={{ borderColor: activeArsipSubTab === 'dokumen' ? PERTAMINA_BLUE : '', color: activeArsipSubTab === 'dokumen' ? PERTAMINA_BLUE : '' }}
                >
                  <span className="flex items-center gap-2"><Folder className="w-4 h-4"/> Digital Document Library</span>
                </button>
                <button
                  onClick={() => setActiveArsipSubTab('history')}
                  className={`px-4 py-2 text-sm font-bold border-b-2 -mb-px transition-colors cursor-pointer ${
                    activeArsipSubTab === 'history' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                  style={{ borderColor: activeArsipSubTab === 'history' ? PERTAMINA_BLUE : '', color: activeArsipSubTab === 'history' ? PERTAMINA_BLUE : '' }}
                >
                  <span className="flex items-center gap-2"><Database className="w-4 h-4"/> Riwayat Unggahan Berkas ({uploadArchive.length})</span>
                </button>
              </div>

              {/* Sub-Tab 1: Digital Document Library */}
              {activeArsipSubTab === 'dokumen' && (
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                  {/* Category Filter list on Left */}
                  <div className="lg:col-span-1 bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2.5">
                    <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-2">Folder / Kategori</h3>
                    <div className="space-y-1">
                      {['Semua', 'Laporan Bulanan', 'Kontrak & SCM', 'MOM Rapat', 'SOP & Regulasi', 'Umum'].map(cat => {
                        const count = cat === 'Semua' ? arsipList.length : arsipList.filter(d => d.kategori === cat).length;
                        return (
                          <button
                            key={cat}
                            onClick={() => setArsipFilterCategory(cat)}
                            className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg font-medium transition-colors cursor-pointer ${
                              arsipFilterCategory === cat ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <Folder className={`w-4 h-4 ${arsipFilterCategory === cat ? 'text-blue-600 fill-blue-100' : 'text-slate-400'}`} /> {cat}
                            </span>
                            <span className="bg-slate-100 text-slate-500 font-mono text-[10px] px-1.5 py-0.5 rounded-full">{count}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Documents List on Right */}
                  <div className="lg:col-span-3 space-y-4">
                    {/* Search and stats bar */}
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
                      <div className="relative flex-1 w-full">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                          <Search className="w-4 h-4" />
                        </span>
                        <input
                          type="text"
                          placeholder="Cari nama dokumen atau keterangan..."
                          className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                          value={arsipSearch}
                          onChange={(e) => setArsipSearch(e.target.value)}
                        />
                      </div>
                      <p className="text-xs text-slate-500 font-medium">Menampilkan {arsipList.filter(d => (arsipFilterCategory === 'Semua' || d.kategori === arsipFilterCategory) && (d.nama.toLowerCase().includes(arsipSearch.toLowerCase()) || d.keterangan.toLowerCase().includes(arsipSearch.toLowerCase()))).length} file</p>
                    </div>

                    {/* Table of Documents */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm whitespace-nowrap">
                          <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                              <th className="p-4 text-slate-500 font-semibold">Nama Dokumen</th>
                              <th className="p-4 text-slate-500 font-semibold">Kategori</th>
                              <th className="p-4 text-slate-500 font-semibold">Fungsi</th>
                              <th className="p-4 text-slate-500 font-semibold">Tanggal Upload</th>
                              <th className="p-4 text-slate-500 font-semibold max-w-xs text-wrap">Keterangan</th>
                              <th className="p-4 text-slate-500 font-semibold text-right">Ukuran</th>
                              <th className="p-4 text-slate-500 font-semibold text-center">Aksi</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {arsipList
                              .filter(item => {
                                const matchesCategory = arsipFilterCategory === 'Semua' || item.kategori === arsipFilterCategory;
                                const matchesSearch = 
                                  item.nama.toLowerCase().includes(arsipSearch.toLowerCase()) ||
                                  item.keterangan.toLowerCase().includes(arsipSearch.toLowerCase());
                                return matchesCategory && matchesSearch;
                              })
                              .map(item => (
                                <tr key={item.id} className="hover:bg-slate-50">
                                  <td className="p-4">
                                    <div className="flex items-center gap-2">
                                      <FileText className="w-4.5 h-4.5 text-blue-500 shrink-0" />
                                      <span className="font-bold text-slate-700 max-w-[200px] truncate block" title={item.nama}>{item.nama}</span>
                                    </div>
                                  </td>
                                  <td className="p-4">
                                    <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">{item.kategori}</span>
                                  </td>
                                  <td className="p-4">
                                    <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-50 text-blue-700">{item.fungsi}</span>
                                  </td>
                                  <td className="p-4 text-slate-500 text-xs">{item.tanggal}</td>
                                  <td className="p-4 text-slate-600 max-w-xs text-wrap" title={item.keterangan}>{item.keterangan}</td>
                                  <td className="p-4 text-right text-slate-500 font-mono text-xs">{item.ukuran || '1.2 MB'}</td>
                                  <td className="p-4 text-center">
                                    <div className="flex items-center justify-center gap-1.5">
                                      <button 
                                        onClick={() => alert(`Mengunduh dokumen: ${item.nama}`)}
                                        className="p-1 text-blue-600 hover:bg-blue-50 rounded cursor-pointer" 
                                        title="Download Dokumen"
                                      >
                                        <Download className="w-4 h-4" />
                                      </button>
                                      {currentUser.role === 'Admin' && (
                                        <button 
                                          onClick={() => handleDeleteArsip(item.id)}
                                          className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-red-50 cursor-pointer" 
                                          title="Hapus"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            {arsipList.filter(item => {
                              const matchesCategory = arsipFilterCategory === 'Semua' || item.kategori === arsipFilterCategory;
                              const matchesSearch = 
                                item.nama.toLowerCase().includes(arsipSearch.toLowerCase()) ||
                                item.keterangan.toLowerCase().includes(arsipSearch.toLowerCase());
                              return matchesCategory && matchesSearch;
                            }).length === 0 && (
                              <tr>
                                <td colSpan={7} className="p-8 text-center text-slate-400">
                                  Tidak ada file dokumen dalam kategori ini.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Sub-Tab 2: CSV Upload History (Arsip File) */}
              {activeArsipSubTab === 'history' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-4 border-b border-slate-200 bg-slate-50">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <Database className="w-4 h-4 text-blue-600" /> Riwayat Arsip & Unggahan Berkas
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Daftar berkas (CSV/XLSX/PDF/DOCX) yang telah berhasil diimpor oleh tim IT Admin.
                    </p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="p-4 text-slate-500 font-semibold">Nama Berkas</th>
                          <th className="p-4 text-slate-500 font-semibold">Kategori Data</th>
                          <th className="p-4 text-slate-500 font-semibold">Diunggah Oleh</th>
                          <th className="p-4 text-slate-500 font-semibold">Waktu Unggah</th>
                          <th className="p-4 text-slate-500 font-semibold text-center">Jumlah Baris</th>
                          <th className="p-4 text-slate-500 font-semibold text-right">Ukuran File</th>
                          {isAdminFor('scm') && <th className="p-4 text-slate-500 font-semibold text-center">Aksi</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {uploadArchive.map(log => (
                          <tr key={log.id} className="hover:bg-slate-50">
                            <td className="p-4">
                              <div className="flex items-center gap-2">
                                <FileSpreadsheet className="w-4.5 h-4.5 text-green-600" />
                                <span className="font-bold text-slate-700">{log.filename}</span>
                              </div>
                            </td>
                            <td className="p-4 font-semibold text-slate-600 text-xs">{log.type}</td>
                            <td className="p-4 text-slate-600">{log.uploadedBy}</td>
                            <td className="p-4 text-slate-500 text-xs">{log.timestamp}</td>
                            <td className="p-4 text-center font-bold text-slate-700">{log.rowCount} Baris</td>
                            <td className="p-4 text-right text-slate-500 font-mono text-xs">{log.fileSize}</td>
                            {currentUser.role === 'Admin' && (
                              <td className="p-4 text-center">
                                <button
                                  onClick={() => handleDeleteUploadLog(log.id)}
                                  className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-red-50 cursor-pointer"
                                  title="Hapus Log Riwayat"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            )}
                          </tr>
                        ))}
                        {uploadArchive.length === 0 && (
                          <tr>
                            <td colSpan={7} className="p-8 text-center text-slate-400">
                              Belum ada berkas data yang diunggah ke portal ini.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* MOM section for Arsip Dokumen */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mt-6">
                <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-blue-600" /> Isu Terkini & Tindak Lanjut (MOM) - Fungsi Arsip & Administrasi Kantor
                    </h3>
                    <p className="text-xs text-slate-500">Log tindak lanjut meeting koordinasi dan status pekerjaan.</p>
                  </div>
                  {currentUser.role === 'Admin' && (
                    <button 
                      onClick={() => {
                        setWizardDataType('arsip');
                        triggerFileSelect();
                      }}
                      className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all active:scale-95 cursor-pointer"
                      style={{ backgroundColor: PERTAMINA_BLUE }}
                    >
                      <UploadCloud className="w-3.5 h-3.5" /> Upload Laporan Bulanan
                    </button>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs whitespace-nowrap">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="p-3 text-slate-500 font-semibold w-24">Fungsi</th>
                        <th className="p-3 text-slate-500 font-semibold max-w-xs text-wrap">Isu / Agenda Utama</th>
                        <th className="p-3 text-slate-500 font-semibold max-w-xs text-wrap">Tindak Lanjut Pekerjaan</th>
                        <th className="p-3 text-slate-500 font-semibold w-32">Status</th>
                        {(currentUser.role === 'Admin' || currentUser.role === 'Manager Business Support' || currentUser.role.startsWith('Admin')) && (
                          <th className="p-3 text-slate-500 font-semibold text-center w-24">Aksi</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {momList
                        .filter(m => m.fungsi === 'IT' || m.fungsi === 'BS')
                        .map(mom => (
                          <tr key={mom.id} className="hover:bg-slate-50">
                            <td className="p-3 font-bold text-slate-700">{mom.fungsi}</td>
                            <td className="p-3 max-w-xs text-wrap">
                              <div className="font-semibold text-slate-800">{mom.isu}</div>
                              {mom.feedback && (
                                <div className="mt-1 text-[10px] bg-amber-50 text-amber-800 border border-amber-200 rounded-lg p-2 max-w-xs whitespace-normal shadow-xs text-left">
                                  <span className="font-bold block text-amber-900 mb-0.5">Feedback Manager:</span>
                                  <span>{mom.feedback}</span>
                                </div>
                              )}
                            </td>
                            <td className="p-3 max-w-xs text-wrap text-slate-600">{mom.tindak_lanjut}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${mom.statusColor}`}>
                                {mom.status}
                              </span>
                            </td>
                            {(currentUser.role === 'Admin' || currentUser.role === 'Manager Business Support' || currentUser.role.startsWith('Admin')) && (
                              <td className="p-3 text-center">
                                <div className="flex items-center justify-center gap-1.5">
                                  {canManageMom(mom) && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setMomEditingId(mom.id);
                                          setMomFungsi(mom.fungsi);
                                          setMomIsu(mom.isu);
                                          setMomTindakLanjut(mom.tindak_lanjut);
                                          setMomStatus(mom.status);
                                          setShowMomModal(true);
                                        }}
                                        className="p-1 text-blue-600 hover:bg-blue-50 rounded cursor-pointer"
                                        title="Edit Isu"
                                      >
                                        <Edit className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteMom(mom.id)}
                                        className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-red-50 cursor-pointer"
                                        title="Hapus Isu"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </>
                                  )}
                                  {currentUser.role === 'Manager Business Support' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setFeedbackMomId(mom.id);
                                        setFeedbackText(mom.feedback || '');
                                        setShowFeedbackModal(true);
                                      }}
                                      className="px-2 py-0.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded text-[10px] font-bold border border-blue-200 cursor-pointer transition-all active:scale-95 whitespace-nowrap"
                                      title="Beri/Edit Feedback"
                                    >
                                      Feedback
                                    </button>
                                  )}
                                </div>
                              </td>
                            )}
                          </tr>
                        ))}
                      {momList.filter(m => m.fungsi === 'IT' || m.fungsi === 'BS').length === 0 && (
                        <tr>
                          <td colSpan={(currentUser.role === 'Admin' || currentUser.role === 'Manager Business Support' || currentUser.role.startsWith('Admin')) ? 5 : 4} className="p-4 text-center text-slate-400">Tidak ada isu MOM untuk fungsi Arsip & Administrasi.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              {/* Calendar Widget */}
              <div className="mt-6">
                <CalendarWidget 
                  events={calendarEvents}
                  currentUser={currentUser}
                  onAddEvent={handleCalendarAdd}
                  onEditEvent={handleCalendarEdit}
                  onDeleteEvent={handleCalendarDelete}
                  filterCategory="BS"
                />
              </div>
            </div>
          )}

          {/* TAB 7: IT ASSET */}
          {activeTab === 'view-it-asset' && (
            <div className="space-y-6 max-w-7xl mx-auto animate-[fadeIn_0.3s_ease-in-out]">
              {/* IT Asset Inventory Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500 uppercase">Total Aset IT</p>
                  <h3 className="text-2xl font-bold text-slate-800 mt-1">{assetList.length} Unit</h3>
                  <p className="text-xs text-slate-400 mt-1">Server & Workstation</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500 uppercase">Kondisi Optimal</p>
                  <h3 className="text-2xl font-bold text-green-600 mt-1">
                    {assetList.filter(a => a.status === 'Optimal').length} Aset
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Beroperasi normal</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500 uppercase">Butuh Pemeliharaan</p>
                  <h3 className="text-2xl font-bold text-yellow-600 mt-1">
                    {assetList.filter(a => a.status !== 'Optimal').length} Aset
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">MTC & Upgrade</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500 uppercase">Lokasi Server Room</p>
                  <h3 className="text-2xl font-bold text-blue-600 mt-1">4 Unit</h3>
                  <p className="text-xs text-slate-400 mt-1">Infrastruktur utama</p>
                </div>
              </div>

              {/* IT Asset Inventory Table */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <Laptop className="w-4 h-4 text-blue-600" /> Inventaris IT Aset Area Lahendong (Server, Control Room, PC Pekerja)
                  </h3>
                  {isAdminFor('it-asset') && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleResetAssetData('clear')}
                        className="flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-700 px-3 py-1.5 rounded-lg text-xs font-bold border border-red-200 transition-all active:scale-95 whitespace-nowrap cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Kosongkan Aset IT
                      </button>
                      <button
                        onClick={() => handleResetAssetData('default')}
                        className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 transition-all active:scale-95 whitespace-nowrap cursor-pointer"
                      >
                        <Database className="w-3.5 h-3.5" /> Reset Default
                      </button>
                      <button
                        onClick={() => setShowAddAssetModal(true)}
                        className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow active:scale-95 whitespace-nowrap cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Input Aset IT Manual
                      </button>
                    </div>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="p-4 text-slate-500 font-semibold w-10">No</th>
                        <th className="p-4 text-slate-500 font-semibold">Nama Aset</th>
                        <th className="p-4 text-slate-500 font-semibold">Kategori</th>
                        <th className="p-4 text-slate-500 font-semibold">Merk & Spesifikasi</th>
                        <th className="p-4 text-slate-500 font-semibold">Nomor Serial</th>
                        <th className="p-4 text-slate-500 font-semibold">Lokasi Penempatan</th>
                        <th className="p-4 text-slate-500 font-semibold">Status Aset</th>
                        {isAdminFor('it-asset') && <th className="p-4 text-slate-500 font-semibold text-center">Aksi</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {assetList.map((asset, idx) => (
                        <tr key={asset.id} className="hover:bg-slate-50">
                          <td className="p-4 text-slate-500 text-center">{idx + 1}</td>
                          <td className="p-4 font-bold text-slate-800">{asset.nama}</td>
                          <td className="p-4"><span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-800">{asset.kategori}</span></td>
                          <td className="p-4 font-semibold text-slate-600">{asset.brand}</td>
                          <td className="p-4 font-mono text-xs text-slate-500">{asset.serial}</td>
                          <td className="p-4 text-slate-600">{asset.lokasi}</td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                              asset.status === 'Optimal' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {asset.status}
                            </span>
                          </td>
                          {isAdminFor('it-asset') && (
                            <td className="p-4 text-center">
                              <button
                                onClick={() => {
                                  if (confirm('Apakah Anda yakin ingin menghapus aset IT ini?')) {
                                    const updated = assetList.filter(a => a.id !== asset.id);
                                    updateAssetList(updated);
                                  }
                                }}
                                className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-red-50 cursor-pointer animate-all"
                                title="Hapus Aset"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                      {assetList.length === 0 && (
                        <tr>
                          <td colSpan={isAdminFor('it-asset') ? 8 : 7} className="p-8 text-center text-slate-500">
                            Tidak ada data aset IT. Silakan gunakan tombol di atas untuk menambah atau mereset data.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* MOM section for IT Asset */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mt-6">
                <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-blue-600" /> Isu Terkini & Tindak Lanjut (MOM) - Fungsi IT Asset
                    </h3>
                    <p className="text-xs text-slate-500">Log tindak lanjut meeting koordinasi dan status pekerjaan.</p>
                  </div>
                  <div className="flex gap-2">
                    {canAddMomFor('IT') && (
                      <button
                        onClick={() => {
                          setMomEditingId(null);
                          setMomFungsi('IT');
                          setMomIsu('');
                          setMomTindakLanjut('');
                          setMomStatus('On Progress');
                          setShowMomModal(true);
                        }}
                        className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all active:scale-95 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Tambah Isu
                      </button>
                    )}
                    {isAdminFor('it-asset') && (
                      <button 
                        onClick={() => {
                          setWizardDataType('arsip');
                          triggerFileSelect();
                        }}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all active:scale-95 cursor-pointer"
                        style={{ backgroundColor: PERTAMINA_BLUE }}
                      >
                        <UploadCloud className="w-3.5 h-3.5" /> Upload Laporan Bulanan
                      </button>
                    )}
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs whitespace-nowrap">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="p-3 text-slate-500 font-semibold w-24">Fungsi</th>
                        <th className="p-3 text-slate-500 font-semibold max-w-xs text-wrap">Isu / Agenda Utama</th>
                        <th className="p-3 text-slate-500 font-semibold max-w-xs text-wrap">Tindak Lanjut Pekerjaan</th>
                        <th className="p-3 text-slate-500 font-semibold w-32">Status</th>
                        {(currentUser.role === 'Admin' || currentUser.role === 'Manager Business Support' || currentUser.role.startsWith('Admin')) && (
                          <th className="p-3 text-slate-500 font-semibold text-center w-24">Aksi</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {momList
                        .filter(m => m.fungsi === 'IT')
                        .map(mom => (
                          <tr key={mom.id} className="hover:bg-slate-50">
                            <td className="p-3 font-bold text-slate-700">{mom.fungsi}</td>
                            <td className="p-3 max-w-xs text-wrap">
                              <div className="font-semibold text-slate-800">{mom.isu}</div>
                              {mom.feedback && (
                                <div className="mt-1 text-[10px] bg-amber-50 text-amber-800 border border-amber-200 rounded-lg p-2 max-w-xs whitespace-normal shadow-xs text-left">
                                  <span className="font-bold block text-amber-900 mb-0.5">Feedback Manager:</span>
                                  <span>{mom.feedback}</span>
                                </div>
                              )}
                            </td>
                            <td className="p-3 max-w-xs text-wrap text-slate-600">{mom.tindak_lanjut}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${mom.statusColor}`}>
                                {mom.status}
                              </span>
                            </td>
                            {(currentUser.role === 'Admin' || currentUser.role === 'Manager Business Support' || currentUser.role.startsWith('Admin')) && (
                              <td className="p-3 text-center">
                                <div className="flex items-center justify-center gap-1.5">
                                  {canManageMom(mom) && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setMomEditingId(mom.id);
                                          setMomFungsi(mom.fungsi);
                                          setMomIsu(mom.isu);
                                          setMomTindakLanjut(mom.tindak_lanjut);
                                          setMomStatus(mom.status);
                                          setShowMomModal(true);
                                        }}
                                        className="p-1 text-blue-600 hover:bg-blue-50 rounded cursor-pointer"
                                        title="Edit Isu"
                                      >
                                        <Edit className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteMom(mom.id)}
                                        className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-red-50 cursor-pointer"
                                        title="Hapus Isu"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </>
                                  )}
                                  {currentUser.role === 'Manager Business Support' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setFeedbackMomId(mom.id);
                                        setFeedbackText(mom.feedback || '');
                                        setShowFeedbackModal(true);
                                      }}
                                      className="px-2 py-0.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded text-[10px] font-bold border border-blue-200 cursor-pointer transition-all active:scale-95 whitespace-nowrap"
                                      title="Beri/Edit Feedback"
                                    >
                                      Feedback
                                    </button>
                                  )}
                                </div>
                              </td>
                            )}
                          </tr>
                        ))}
                      {momList.filter(m => m.fungsi === 'IT').length === 0 && (
                        <tr>
                          <td colSpan={(currentUser.role === 'Admin' || currentUser.role === 'Manager Business Support' || currentUser.role.startsWith('Admin')) ? 5 : 4} className="p-4 text-center text-slate-400 font-medium">Tidak ada isu MOM untuk fungsi IT Asset.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              {/* Calendar Widget */}
              <div className="mt-6">
                <CalendarWidget 
                  events={calendarEvents}
                  currentUser={currentUser}
                  onAddEvent={handleCalendarAdd}
                  onEditEvent={handleCalendarEdit}
                  onDeleteEvent={handleCalendarDelete}
                  filterCategory="IT"
                />
              </div>
            </div>
          )}

        </div>
      </main>

      {/* IT MANAGEMENT MODAL (HIDDEN OVERLAY) */}
      {showITModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-[fadeIn_0.2s_ease-out] max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-800 bg-slate-950 flex justify-between items-center">
              <div className="flex items-center gap-2 text-white">
                <Laptop className="w-5 h-5 text-blue-500" />
                <h3 className="text-lg font-bold">Portal Pengelola User IT (Confidential)</h3>
              </div>
              <button 
                onClick={() => setShowITModal(false)}
                className="text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 p-1.5 rounded-lg text-sm cursor-pointer"
              >
                Tutup
              </button>
            </div>

            {/* IT Pin Verification Screen */}
            {!isPinVerified ? (
              <form onSubmit={handleVerifyPin} className="p-8 text-center space-y-5">
                <div className="w-12 h-12 rounded-full bg-blue-950 border border-blue-800 flex items-center justify-center mx-auto text-blue-400">
                  <Lock className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-lg">Masukkan Otoritas IT PIN</h4>
                  <p className="text-xs text-slate-400 mt-1">Masukkan PIN keamanan IT untuk mengakses halaman registrasi user.</p>
                </div>
                <div className="max-w-xs mx-auto">
                  <input
                    type="password"
                    required
                    placeholder="Masukkan PIN (Default: IT2026)"
                    className="w-full text-center px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={itPinInput}
                    onChange={(e) => setItPinInput(e.target.value)}
                  />
                  {pinError && <p className="text-red-400 text-xs mt-2">{pinError}</p>}
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-md transition-all active:scale-95 cursor-pointer"
                >
                  Verifikasi PIN
                </button>
              </form>
            ) : (
              // IT Management Console
              <div className="p-6 overflow-y-auto space-y-6 flex-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Create New User Form */}
                  <div className="bg-slate-950/50 border border-slate-800/80 p-5 rounded-xl space-y-4">
                    <h4 className="font-bold text-white text-sm border-b border-slate-800 pb-2 flex items-center gap-1.5">
                      <Plus className="w-4 h-4 text-green-500" /> Tambah User Baru
                    </h4>
                    
                    <form onSubmit={handleAddUser} className="space-y-3.5">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                          Nama Lengkap
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Contoh: Budi Santoso"
                          className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                          value={newFullName}
                          onChange={(e) => setNewFullName(e.target.value)}
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                          Username (Email IT)
                        </label>
                        <input
                          type="email"
                          required
                          placeholder="budi@lahendong.local"
                          className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                          value={newUsername}
                          onChange={(e) => setNewUsername(e.target.value)}
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                          Password Baru
                        </label>
                        <input
                          type="password"
                          required
                          placeholder="Min 6 Karakter"
                          className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                          Role Akses
                        </label>
                        <select
                          className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                          value={newRole}
                          onChange={(e) => setNewRole(e.target.value)}
                        >
                          <option value="Manager Business Support">Manager Bisnis Support (Pak Rinson)</option>
                          <option value="Admin Bisnis Planning and Budgeting">Admin Bisnis Planning & Budgeting</option>
                          <option value="Admin HC">Admin Human Capital (HC)</option>
                          <option value="Admin SCM">Admin SCM & Kontrak</option>
                          <option value="Admin Logistik">Admin Logistik & Material</option>
                          <option value="Admin IT Asset">Admin IT Asset</option>
                          <option value="Admin">Administrator IT (Global)</option>
                          <option value="Viewer">Viewer (Hanya Melihat)</option>
                        </select>
                      </div>

                      {userCreatedMessage && (
                        <div className="bg-green-950/60 border border-green-800 text-green-300 px-3 py-2 rounded-lg text-xs flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-400 shrink-0" />
                          <span>{userCreatedMessage}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        className="w-full py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-bold transition-all shadow active:scale-95 cursor-pointer"
                      >
                        Daftarkan User
                      </button>
                    </form>
                  </div>

                  {/* Registered Users List */}
                  <div className="bg-slate-950/50 border border-slate-800/80 p-5 rounded-xl space-y-3 flex flex-col max-h-[350px]">
                    <h4 className="font-bold text-white text-sm border-b border-slate-800 pb-2 flex items-center gap-1.5 shrink-0">
                      <UserCheck className="w-4 h-4 text-blue-500" /> Daftar User Aktif
                    </h4>
                    <div className="overflow-y-auto space-y-2 flex-1 pr-1">
                      {users.map((u) => (
                        <div 
                          key={u.username} 
                          className="flex items-center justify-between p-2.5 bg-slate-900 border border-slate-800/60 rounded-lg hover:border-slate-700 transition-colors"
                        >
                          <div className="truncate max-w-[170px]">
                            <p className="text-xs font-bold text-white truncate">{u.fullName}</p>
                            <p className="text-[10px] text-slate-500 truncate">{u.username}</p>
                            <p className="text-[9px] font-semibold text-slate-400 mt-0.5">
                              Role: <span className={u.role === 'Admin' ? 'text-blue-400' : 'text-slate-400'}>{u.role}</span>
                            </p>
                          </div>
                          <button
                            onClick={() => handleDeleteUser(u.username)}
                            disabled={u.username === 'admin@lahendong.local' || u.username === 'viewer@lahendong.local'}
                            className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-950/30 rounded disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                            title={u.username === 'admin@lahendong.local' || u.username === 'viewer@lahendong.local' ? "User default" : "Hapus User"}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MULTI-FORMAT UPLOAD WIZARD MODAL */}
      {showUploadWizard && wizardFile && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-4xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-[fadeIn_0.2s_ease-out] max-h-[90vh]">
            {/* Header */}
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <UploadCloud className="w-5 h-5 text-blue-600 animate-bounce" />
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Import Wizard Berkas & Data</h3>
                  <p className="text-xs text-slate-500">Berkas: <span className="font-semibold">{wizardFile.name}</span> ({wizardFile.size})</p>
                </div>
              </div>
              <button 
                onClick={() => { setShowUploadWizard(false); setWizardFile(null); setExcelSheets([]); setSelectedSheet(''); setWorkbookRef(null); }}
                className="text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 p-1.5 rounded-lg text-sm cursor-pointer"
              >
                Batal
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-700">
              
              {/* Select Destination Category */}
              <div className="bg-blue-50/60 border border-blue-100 p-4 rounded-xl space-y-3">
                <label className="block text-xs font-bold text-blue-800 uppercase tracking-wider">
                  1. Pilih Kategori Tujuan Impor
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                  {[
                    { id: 'scm', label: 'SCM & Kontrak', icon: FileSignature, desc: 'Kontrak Vendor' },
                    { id: 'hc', label: 'HC Mutasi', icon: Users, desc: 'Mutasi Pegawai' },
                    { id: 'lembur_tad', label: 'Lembur TAD', icon: Clock, desc: 'Lembur HC' },
                    { id: 'logistik', label: 'Stok Material', icon: Package, desc: 'Material Gudang' },
                    { id: 'alat_berat', label: 'Alat Berat', icon: Laptop, desc: 'Aset & Kir LHD' },
                    { id: 'perbaikan_rumdin', label: 'Perbaikan Aset', icon: Folder, desc: 'Rumdin & Kantor' },
                    { id: 'budget_detail', label: 'Rincian Budget', icon: Calculator, desc: 'Cost Center Detail' },
                    { id: 'arsip', label: 'Arsip Dokumen', icon: FolderOpen, desc: 'Library Digital' }
                  ].map(cat => {
                    const Icon = cat.icon;
                    const isSelected = wizardDataType === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setWizardDataType(cat.id);
                          const specs = MAPPING_SPECS[cat.id] || {};
                          const defaults = MAPPING_DEFAULTS[cat.id] || {};
                          const idxs = getBestIndices(wizardHeaders, specs, defaults);
                          setCustomMappings(idxs);
                        }}
                        className={`flex flex-col items-center justify-center p-2 rounded-xl border text-center transition-all cursor-pointer ${
                          isSelected 
                            ? 'border-blue-600 bg-blue-50/50 text-blue-700 shadow-sm ring-2 ring-blue-500/20 font-bold' 
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <Icon className={`w-4 h-4 mb-1 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`} />
                        <p className="font-bold text-[10px] whitespace-nowrap overflow-hidden text-ellipsis w-full">{cat.label}</p>
                        <p className="text-[8px] text-slate-400 truncate w-full">{cat.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Worksheet Selection (for multi-sheet Excel files) */}
              {excelSheets.length > 1 && (
                <div className="bg-emerald-50/60 border border-emerald-100 p-4 rounded-xl space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="block text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5 font-bold">
                      <FileSpreadsheet className="w-4 h-4 text-emerald-600 animate-pulse" />
                      Pilih Lembar Kerja (Worksheet Sheet) Excel
                    </label>
                    <span className="text-[10px] text-emerald-600 bg-emerald-100/60 px-2 py-0.5 rounded-full font-bold">
                      {excelSheets.length} Lembar Ditemukan
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {excelSheets.map(sheetName => (
                      <button
                        key={sheetName}
                        type="button"
                        onClick={() => handleSheetChange(sheetName)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                          selectedSheet === sheetName
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-700 shadow-sm ring-2 ring-emerald-500/20'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {sheetName}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 2: Import Mode */}
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  2. Mode Impor Data
                </label>
                <div className="flex flex-col sm:flex-row gap-4 sm:gap-8 text-xs font-medium">
                  <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                    <input 
                      type="radio" 
                      name="importMode" 
                      value="append" 
                      checked={importMode === 'append'} 
                      onChange={() => setImportMode('append')}
                      className="text-blue-600 focus:ring-blue-500 w-4 h-4"
                    />
                    <span>Tambah Data Baru (Append / Tambah)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                    <input 
                      type="radio" 
                      name="importMode" 
                      value="overwrite" 
                      checked={importMode === 'overwrite'} 
                      onChange={() => setImportMode('overwrite')}
                      className="text-blue-600 focus:ring-blue-500 w-4 h-4"
                    />
                    <span className="text-red-600 font-semibold">Timpa Seluruh Data Saat Ini (Overwrite / Ganti)</span>
                  </label>
                </div>
              </div>

              {/* Step 3: Column Mapping Selection (Only for CSV files) */}
              {isSpreadsheet && MAPPING_SPECS[wizardDataType] && (
                <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                      3. Pemetaan Kolom Spreadsheet ke Field Aplikasi
                    </label>
                    <span className="text-[10px] text-slate-400 font-medium">Tentukan kolom mana dari file Anda yang memuat masing-masing data berikut</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {Object.keys(MAPPING_SPECS[wizardDataType]).map(fieldKey => {
                      const currentVal = customMappings[fieldKey] !== undefined ? customMappings[fieldKey] : -1;
                      return (
                        <div key={fieldKey} className="flex flex-col gap-1 bg-white p-2.5 rounded-lg border border-slate-100 shadow-sm">
                          <span className="text-xs font-bold text-slate-800 capitalize flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span> {fieldKey.replace(/([A-Z])/g, ' $1')}
                          </span>
                          <select
                            value={currentVal}
                            onChange={(e) => {
                              const val = parseInt(e.target.value);
                              setCustomMappings(prev => ({
                                ...prev,
                                [fieldKey]: val
                              }));
                            }}
                            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-md p-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium text-slate-700 mt-1"
                          >
                            <option value={-1}>-- Lewati / Skip (Gunakan Default) --</option>
                            {wizardHeaders.map((h, i) => (
                              <option key={i} value={i}>Kolom {i+1}: {h}</option>
                            ))}
                          </select>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Columns / Metadata Preview */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    {isSpreadsheet ? '4. Pratinjau Hasil Pemetaan Data (Akan Diimpor)' : '3. Pratinjau Metadata Berkas'}
                  </h4>
                  <span className="bg-slate-100 text-slate-600 font-mono text-[10px] px-2 py-0.5 rounded">
                    {isSpreadsheet ? `${wizardRows.length} baris terdeteksi` : 'Metadata berkas berhasil dibaca'}
                  </span>
                </div>
                <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                  <div className="overflow-x-auto max-h-[250px]">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          {isSpreadsheet ? (
                            <>
                              <th className="p-3 text-slate-600 font-bold border-r border-slate-200 w-10 text-center">No</th>
                              {Object.keys(MAPPING_SPECS[wizardDataType] || {}).map((fieldKey) => (
                                <th key={fieldKey} className="p-3 text-slate-600 font-bold border-r border-slate-200 last:border-r-0">
                                  {fieldKey.replace(/([A-Z])/g, ' $1').toUpperCase()}
                                </th>
                              ))}
                            </>
                          ) : (
                            wizardHeaders.map((h, i) => (
                              <th key={i} className="p-3 text-slate-600 font-bold border-r border-slate-200 last:border-r-0">
                                {h}
                              </th>
                            ))
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {isSpreadsheet ? (
                          wizardRows.slice(0, 5).map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-slate-50">
                              <td className="p-3 text-slate-500 border-r border-slate-200 text-center">{rIdx + 1}</td>
                              {Object.keys(MAPPING_SPECS[wizardDataType] || {}).map((fieldKey) => {
                                const idx = customMappings[fieldKey];
                                let val = (idx !== undefined && idx !== -1 && row[idx] !== undefined) ? row[idx] : '-';
                                
                                // Format logic for preview table
                                const currencyKeys = ['nilai', 'upah', 'lemburVal', 'estimasi', 'realisasi', 'budget', 'consumed', 'actual', 'available'];
                                if (currencyKeys.includes(fieldKey) && val !== '-') {
                                  const num = parseInt(String(val).replace(/[^0-9-]/g, '')) || 0;
                                  val = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);
                                } else if (fieldKey === 'progres' && val !== '-') {
                                  const num = parseInt(String(val).replace(/[^0-9]/g, '')) || 0;
                                  val = num + '%';
                                }

                                return (
                                  <td key={fieldKey} className="p-3 text-slate-700 border-r border-slate-200 last:border-r-0 max-w-[200px] truncate font-semibold">
                                    {val}
                                  </td>
                                );
                              })}
                            </tr>
                          ))
                        ) : (
                          wizardRows.slice(0, 5).map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-slate-50">
                              {wizardHeaders.map((_, cIdx) => (
                                <td key={cIdx} className="p-3 text-slate-600 border-r border-slate-200 last:border-r-0 max-w-[200px] truncate">
                                  {row[cIdx] || <span className="text-slate-300 italic">-</span>}
                                </td>
                              ))}
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Schema mapping guide */}
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-start gap-2.5">
                <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-600 leading-relaxed">
                  <p className="font-bold text-slate-700 mb-1">Skema data tujuan yang diharapkan:</p>
                  {wizardDataType === 'scm' && (
                    <p>Kolom yang dipetakan: <strong>Nomor Kontrak</strong>, <strong>Nama Kontrak</strong>, <strong>Vendor (Pihak Ketiga)</strong>, <strong>Nilai Kontrak (Rupiah)</strong>, <strong>Tgl Mulai</strong>, <strong>Tgl Selesai</strong>, <strong>Progres (%)</strong>, <strong>Status</strong>, <strong>Fungsi</strong>.</p>
                  )}
                  {wizardDataType === 'hc' && (
                    <p>Kolom yang dipetakan: <strong>Bulan</strong>, <strong>Nama Pegawai</strong>, <strong>Jenis Mutasi (Masuk/Keluar)</strong>, <strong>Fungsi</strong>, <strong>Keterangan</strong>.</p>
                  )}
                  {wizardDataType === 'lembur_tad' && (
                    <p>Kolom yang dipetakan: <strong>Nopok</strong>, <strong>Nama</strong>, <strong>Jabatan</strong>, <strong>Fungsi</strong>, <strong>Upah Pokok</strong>, <strong>Jam Lembur</strong>, <strong>Lembur Val (Rp)</strong>, <strong>Periode/Bulan</strong>.</p>
                  )}
                  {wizardDataType === 'logistik' && (
                    <p>Kolom yang dipetakan: <strong>Nama Item</strong>, <strong>Fungsi</strong>, <strong>Masuk (In)</strong>, <strong>Keluar (Out)</strong>, <strong>Saldo Akhir</strong>, <strong>Status</strong>.</p>
                  )}
                  {wizardDataType === 'alat_berat' && (
                    <p>Kolom yang dipetakan: <strong>Nomor Polisi</strong>, <strong>Tahun</strong>, <strong>Jenis Kendaraan</strong>, <strong>Alokasi Pemakai</strong>, <strong>Merk</strong>, <strong>Type/Model</strong>, <strong>STNK</strong>, <strong>Pajak STNK</strong>, <strong>KIR</strong>, <strong>Status Surat</strong>, <strong>Kondisi Aset</strong>.</p>
                  )}
                  {wizardDataType === 'perbaikan_rumdin' && (
                    <p>Kolom yang dipetakan: <strong>Lokasi Aset</strong>, <strong>Uraian Pekerjaan</strong>, <strong>Estimasi Biaya</strong>, <strong>Realisasi Biaya</strong>, <strong>Status Pekerjaan</strong>, <strong>Keterangan</strong>.</p>
                  )}
                  {wizardDataType === 'budget_detail' && (
                    <p>Kolom yang dipetakan: <strong>Fund Center</strong>, <strong>Nama CC</strong>, <strong>Commit Item</strong>, <strong>Keterangan/Text</strong>, <strong>Consumable Budget</strong>, <strong>Consumed Budget</strong>, <strong>Actual</strong>, <strong>Available Budget</strong>.</p>
                  )}
                  {wizardDataType === 'arsip' && (
                    <p>Kolom yang dipetakan: <strong>Nama Dokumen</strong>, <strong>Kategori</strong>, <strong>Fungsi</strong>, <strong>Tanggal</strong>, <strong>Keterangan / Deskripsi</strong>, <strong>Ukuran File</strong>.</p>
                  )}
                  <p className="mt-1 text-[10px] text-slate-400">Pemberitahuan: Silakan sesuaikan kolom di Step 3 jika aplikasi salah mendeteksi nama kolom Anda secara otomatis.</p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => { setShowUploadWizard(false); setWizardFile(null); setExcelSheets([]); setSelectedSheet(''); setWorkbookRef(null); }}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-100 rounded-xl text-slate-600 text-sm font-semibold transition-all active:scale-95 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleImportConfirm}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-md transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
                style={{ backgroundColor: PERTAMINA_BLUE }}
              >
                <Check className="w-4 h-4" /> Konfirmasi & Impor ({isSpreadsheet ? `${wizardRows.length} Baris` : '1 Berkas'}) - Mode {importMode === 'overwrite' ? 'TIMPA' : 'TAMBAH'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MANUAL CONTRACT ADD MODAL (ADMIN ONLY) */}
      {showAddContractModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <form onSubmit={handleAddContract} className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-[fadeIn_0.2s_ease-out] max-h-[90vh]">
            {/* Header */}
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex justify-between items-center text-slate-800">
              <div className="flex items-center gap-2">
                <FileSignature className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-bold">Input Data Kontrak Manual (Fungsi BS)</h3>
              </div>
              <button 
                type="button"
                onClick={() => setShowAddContractModal(false)}
                className="text-slate-400 hover:text-slate-600 bg-slate-100 p-1.5 rounded-lg text-sm cursor-pointer"
              >
                Tutup
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1 text-slate-700">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Nomor Kontrak *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: 015/PGE-LHD/BS/2026"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                  value={newContractNum}
                  onChange={(e) => setNewContractNum(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Nama Pekerjaan / Kontrak *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Penyediaan Jasa Driver Operasional"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                  value={newContractName}
                  onChange={(e) => setNewContractName(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Fungsi / Divisi PGE *</label>
                  <select
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                    value={newContractFungsi}
                    onChange={(e) => setNewContractFungsi(e.target.value)}
                  >
                    <option value="BS">BS (Business Support)</option>
                    <option value="SCM">SCM (Supply Chain)</option>
                    <option value="MTC">MTC (Maintenance)</option>
                    <option value="HSSE">HSSE</option>
                    <option value="OP">OP (Operation)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Penyedia Jasa (Vendor) *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: PT Kawanua Mandiri"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                    value={newContractVendor}
                    onChange={(e) => setNewContractVendor(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Nilai Kontrak (Rupiah) *</label>
                  <input
                    type="number"
                    required
                    placeholder="Contoh: 1200000000"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                    value={newContractValue}
                    onChange={(e) => setNewContractValue(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Progres Kerja (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    placeholder="0"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                    value={newContractProgress}
                    onChange={(e) => setNewContractProgress(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Tanggal Mulai Kontrak</label>
                  <input
                    type="date"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                    value={newContractStart}
                    onChange={(e) => setNewContractStart(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Tanggal Akhir Kontrak</label>
                  <input
                    type="date"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                    value={newContractEnd}
                    onChange={(e) => setNewContractEnd(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Status Kontrak</label>
                <select
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                  value={newContractStatus}
                  onChange={(e) => setNewContractStatus(e.target.value)}
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Selesai">Selesai</option>
                  <option value="Amandemen">Amandemen</option>
                  <option value="Kritis">Kritis (Lagging)</option>
                  <option value="Masa Sanggah">Masa Sanggah</option>
                </select>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setShowAddContractModal(false)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-100 rounded-xl text-slate-600 text-sm font-semibold transition-all active:scale-95 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-bold shadow-md transition-all active:scale-95 cursor-pointer"
              >
                Simpan Kontrak
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Input Anggaran Manual */}
      {showAddBudgetModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <form onSubmit={handleAddBudget} className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-[fadeIn_0.2s_ease-out] max-h-[90vh]">
            {/* Header */}
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex justify-between items-center text-slate-800">
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-bold">Input Rincian Anggaran Manual</h3>
              </div>
              <button 
                type="button"
                onClick={() => setShowAddBudgetModal(false)}
                className="text-slate-400 hover:text-slate-600 bg-slate-100 p-1.5 rounded-lg text-sm cursor-pointer"
              >
                Tutup
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1 text-slate-700">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Fund Center *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: C0211001"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                    value={newBudgetFundCent}
                    onChange={(e) => setNewBudgetFundCent(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Nama Cost Center *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Ops. LHD Overhead"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                    value={newBudgetName}
                    onChange={(e) => setNewBudgetName(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Commit Item *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: 6001006120"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                    value={newBudgetCommitItem}
                    onChange={(e) => setNewBudgetCommitItem(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Deskripsi Item (Text) *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: EMPLOYEE TRAVEL EXPE"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                    value={newBudgetText}
                    onChange={(e) => setNewBudgetText(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Budget *</label>
                  <input
                    type="number"
                    required
                    placeholder="Rp"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                    value={newBudgetVal}
                    onChange={(e) => setNewBudgetVal(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Consumed</label>
                  <input
                    type="number"
                    placeholder="Rp"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                    value={newBudgetConsumed}
                    onChange={(e) => setNewBudgetConsumed(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Actual</label>
                  <input
                    type="number"
                    placeholder="Rp"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                    value={newBudgetActual}
                    onChange={(e) => setNewBudgetActual(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Kategori *</label>
                  <select
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800 font-semibold"
                    value={newBudgetKategori}
                    onChange={(e) => setNewBudgetKategori(e.target.value)}
                  >
                    <option value="ABO">ABO (Operational)</option>
                    <option value="ABI">ABI (Investasi)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setShowAddBudgetModal(false)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-100 rounded-xl text-slate-600 text-sm font-semibold transition-all active:scale-95 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-bold shadow-md transition-all active:scale-95 cursor-pointer"
              >
                Simpan Anggaran
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Input IT Asset Manual */}
      {showAddAssetModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <form onSubmit={handleAddAsset} className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-[fadeIn_0.2s_ease-out] max-h-[90vh]">
            {/* Header */}
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex justify-between items-center text-slate-800">
              <div className="flex items-center gap-2">
                <Laptop className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-bold">Input Aset IT Manual</h3>
              </div>
              <button 
                type="button"
                onClick={() => setShowAddAssetModal(false)}
                className="text-slate-400 hover:text-slate-600 bg-slate-100 p-1.5 rounded-lg text-sm cursor-pointer"
              >
                Tutup
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1 text-slate-700">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Nama Aset *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: PC Operator Control Room Unit 5"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                  value={newAssetName}
                  onChange={(e) => setNewAssetName(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Kategori Aset *</label>
                  <select
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                    value={newAssetKategori}
                    onChange={(e) => setNewAssetKategori(e.target.value)}
                  >
                    <option value="Server & Rack">Server & Rack</option>
                    <option value="Workstation">Workstation</option>
                    <option value="Laptop">Laptop</option>
                    <option value="Printer / MFP">Printer / MFP</option>
                    <option value="Network Device">Network Device</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Nomor Serial *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: CN08X23-019"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                    value={newAssetSerial}
                    onChange={(e) => setNewAssetSerial(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Merk & Spesifikasi *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Dell Precision 3660 Tower"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                    value={newAssetBrand}
                    onChange={(e) => setNewAssetBrand(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Status Aset *</label>
                  <select
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                    value={newAssetStatus}
                    onChange={(e) => setNewAssetStatus(e.target.value)}
                  >
                    <option value="Optimal">Optimal</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Lokasi Penempatan *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Control Room PLTP Unit 5"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                  value={newAssetLokasi}
                  onChange={(e) => setNewAssetLokasi(e.target.value)}
                />
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setShowAddAssetModal(false)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-100 rounded-xl text-slate-600 text-sm font-semibold transition-all active:scale-95 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-bold shadow-md transition-all active:scale-95 cursor-pointer"
              >
                Simpan Aset IT
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL INPUT/EDIT MOM (ADMINS ONLY) */}
      {showMomModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4 font-sans">
          <form onSubmit={handleSaveMom} className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-[fadeIn_0.2s_ease-out] max-h-[90vh]">
            {/* Header */}
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex justify-between items-center text-slate-800">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-bold">{momEditingId ? 'Edit Isu / MOM' : 'Tambah Isu Baru / MOM'}</h3>
              </div>
              <button 
                type="button"
                onClick={() => { setShowMomModal(false); setMomEditingId(null); }}
                className="text-slate-400 hover:text-slate-600 bg-slate-100 p-1.5 rounded-lg text-sm cursor-pointer"
              >
                Tutup
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1 text-slate-700 text-left text-xs">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Fungsi / Pilar *</label>
                {currentUser.role === 'Admin' ? (
                  <select
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                    value={momFungsi}
                    onChange={(e) => setMomFungsi(e.target.value)}
                  >
                    <option value="BS">Bisnis Planning & Budgeting (BS)</option>
                    <option value="HC">Human Capital (HC)</option>
                    <option value="LOG">Logistik (LOG)</option>
                    <option value="SCM">SCM & Kontrak (SCM)</option>
                    <option value="IT">IT Asset (IT)</option>
                  </select>
                ) : (
                  <input
                    type="text"
                    readOnly
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-100 text-slate-500 focus:outline-none"
                    value={momFungsi}
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Isu / Agenda Utama *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Turn Around Unit 5&6"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                  value={momIsu}
                  onChange={(e) => setMomIsu(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Tindak Lanjut Pekerjaan *</label>
                <textarea
                  required
                  rows="3"
                  placeholder="Deskripsikan rencana aksi atau tindak lanjut..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                  value={momTindakLanjut}
                  onChange={(e) => setMomTindakLanjut(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Status Pekerjaan *</label>
                <select
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                  value={momStatus}
                  onChange={(e) => setMomStatus(e.target.value)}
                >
                  <option value="On Progress">On Progress</option>
                  <option value="Pending Input">Pending Input</option>
                  <option value="Selesai">Selesai</option>
                </select>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => { setShowMomModal(false); setMomEditingId(null); }}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-100 rounded-xl text-slate-600 text-sm font-semibold transition-all active:scale-95 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-md transition-all active:scale-95 cursor-pointer"
                style={{ backgroundColor: PERTAMINA_BLUE }}
              >
                Simpan Isu
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL INPUT/EDIT MANAGER FEEDBACK (MANAGER ONLY) */}
      {showFeedbackModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4 font-sans">
          <form onSubmit={handleSaveFeedback} className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-[fadeIn_0.2s_ease-out] max-h-[90vh]">
            {/* Header */}
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex justify-between items-center text-slate-800">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-bold">Feedback Manajer</h3>
              </div>
              <button 
                type="button"
                onClick={() => { setShowFeedbackModal(false); setFeedbackMomId(null); setFeedbackText(''); }}
                className="text-slate-400 hover:text-slate-600 bg-slate-100 p-1.5 rounded-lg text-sm cursor-pointer"
              >
                Tutup
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1 text-slate-700 text-left text-xs">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Feedback / Rekomendasi Manajer *</label>
                <textarea
                  required
                  rows="4"
                  placeholder="Masukkan feedback, arahan, atau catatan khusus untuk isu ini..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-slate-800"
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                />
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => { setShowFeedbackModal(false); setFeedbackMomId(null); setFeedbackText(''); }}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-100 rounded-xl text-slate-600 text-sm font-semibold transition-all active:scale-95 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-md transition-all active:scale-95 cursor-pointer"
                style={{ backgroundColor: PERTAMINA_BLUE }}
              >
                Simpan Feedback
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
