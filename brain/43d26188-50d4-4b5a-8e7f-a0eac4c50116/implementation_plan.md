# Rencana Implementasi - Pembaruan Tren Lembur, Kontrol Budget & IT Asset, dan Split-Screen Login PGE

Rencana ini menjelaskan penyesuaian grafik tren biaya lembur agar mencakup 16 bulan (Jan 2025 s.d Apr 2026), penambahan kontrol admin (Tambah Manual, Kosongkan, dan Reset Default) pada modul Anggaran & IT Asset dengan sinkronisasi database MySQL, serta redesain halaman login menjadi split-screen dengan visual pembangkit listrik PGE Lahendong.

## Review Pengguna Diperlukan

> [!IMPORTANT]
> Kontrol admin baru untuk **Anggaran** dan **IT Asset** akan melakukan modifikasi langsung pada database MySQL (Hostinger) serta penyimpanan lokal browser. Akun dengan peran `Admin` dapat melakukan manipulasi data secara penuh, sedangkan akun dengan peran `Viewer` hanya dapat melihat (Read-only).

---

## Perubahan yang Diusulkan

### 1. Grafik Tren Biaya Lembur (16 Bulan)
Kita akan memperbarui data default `lemburData` di [src/App.jsx](file:///c:/Users/ADVAN/.gemini/antigravity-ide/scratch/pertamina-dashboard/src/App.jsx) untuk merefleksikan tren 16 bulan berdasarkan data dari Excel MOM:
- Periode: Januari 2025 hingga April 2026.
- Menambahkan garis referensi vertikal (`ReferenceLine`) di bulan Desember 25 untuk memisahkan visual tahun 2025 dan 2026 secara jelas dan premium.
- Menyesuaikan pengurutan dinamis (`dynamicLemburData`) agar otomatis mengurutkan bulan secara kronologis berdasarkan bulan dan tahun.

### 2. Modul Anggaran (ABI/ABO)
- Mengubah tombol "Kosongkan Rincian" dan "Reset Default" agar memanggil fungsi pembungkus `updateBudgetDetailsList` untuk menjamin sinkronisasi langsung ke database MySQL.
- Menambahkan tombol "Input Anggaran Manual" yang membuka dialog modal formulir penambahan data Cost Center baru.
- Memperbarui fungsi hapus baris anggaran agar menggunakan `updateBudgetDetailsList`.

### 3. Modul IT Asset
- Menambahkan tombol kontrol "Kosongkan Aset IT", "Reset Default", dan "Input Aset IT Manual" khusus untuk Administrator di tab IT Asset.
- Menambahkan kolom "Aksi" pada tabel aset IT (khusus Admin) dengan tombol hapus (Trash) untuk menghapus aset tertentu.
- Membuat modal dialog "Input Aset IT Manual" untuk memudahkan pengisian data aset baru ke database.

### 4. Redesain Halaman Login (Split-Screen PGE)
Mengubah layout login satu-kolom saat ini menjadi split-screen dua-kolom (`grid grid-cols-1 lg:grid-cols-12`):
- **Kolom Kiri (Khusus Desktop - 7/8 Span):** Menampilkan visual pembangkit listrik geothermal PGE Lahendong dengan latar belakang gelap, logo resmi PGE, slogan perusahaan, serta indikator produksi energi bersih (120 MW).
- **Kolom Kanan (Full Screen Mobile / 4/5 Span Desktop):** Formulir login berpenampilan premium, berlatar belakang gelap (`bg-slate-950/backdrop-blur`), dengan field input modern, pesan error valid, serta info akun demo IT.

---

## Rincian Perubahan Kode

### [MODIFY] [App.jsx](file:///c:/Users/ADVAN/.gemini/antigravity-ide/scratch/pertamina-dashboard/src/App.jsx)

- **State Baru:**
  ```javascript
  // Budget Manual Addition States
  const [showAddBudgetModal, setShowAddBudgetModal] = useState(false);
  const [newBudgetFundCent, setNewBudgetFundCent] = useState('');
  const [newBudgetName, setNewBudgetName] = useState('');
  const [newBudgetCommitItem, setNewBudgetCommitItem] = useState('');
  const [newBudgetText, setNewBudgetText] = useState('');
  const [newBudgetVal, setNewBudgetVal] = useState('');
  const [newBudgetConsumed, setNewBudgetConsumed] = useState('');
  const [newBudgetActual, setNewBudgetActual] = useState('');

  // IT Asset Manual Addition States
  const [showAddAssetModal, setShowAddAssetModal] = useState(false);
  const [newAssetName, setNewAssetName] = useState('');
  const [newAssetKategori, setNewAssetKategori] = useState('Server & Rack');
  const [newAssetBrand, setNewAssetBrand] = useState('');
  const [newAssetSerial, setNewAssetSerial] = useState('');
  const [newAssetLokasi, setNewAssetLokasi] = useState('');
  const [newAssetStatus, setNewAssetStatus] = useState('Optimal');
  ```

- **Fungsi Handler Baru:**
  `handleAddBudget(e)` dan `handleAddAsset(e)` untuk validasi form, pengemasan objek baru, pemanggilan fungsi `updateBudgetDetailsList`/`updateAssetList`, dan reset form.

- **Integrasi Recharts:**
  Mengimpor `ReferenceLine` dari `'recharts'` dan menambahkannya ke komponen `<LineChart>` di baris 1740.

- **Login Split-Screen JSX:**
  Mengganti block conditional `if (!currentUser)` dengan struktur grid split-screen yang memuat `/pge_lahendong.png`.

---

## Rencana Verifikasi

### Pengujian Mandiri
1. Jalankan `npm run dev` untuk memverifikasi perubahan secara visual.
2. Uji alur login, pastikan background gambar PGE Lahendong termuat dan form responsif.
3. Buka tab Executive Dashboard, verifikasi grafik tren lembur menampilkan 16 bulan dengan garis pemisah tahun yang rapi.
4. Buka tab Budget dan IT Asset, uji tombol "Kosongkan Data" dan "Reset Default". Pastikan data terhapus dan tersinkronisasi di konsol log.
5. Uji tombol "Input Manual" untuk Anggaran dan IT Asset. Isi form dan pastikan item baru langsung muncul di tabel utama dan tersimpan di database.
6. Jalankan `npm run build` untuk memvalidasi keberhasilan kompilasi tanpa kesalahan linter/tipe.
