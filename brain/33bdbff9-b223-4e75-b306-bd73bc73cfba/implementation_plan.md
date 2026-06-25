# Rencana Implementasi - Pemindahan Kalender Kegiatan ke Tab Khusus

Memindahkan widget Kalender Kegiatan dari bagian bawah berbagai dashboard fungsional ke tab khusus bernama **Kalender Kegiatan** di panel navigasi samping. Hal ini bertujuan untuk menghemat ruang vertikal (mencegah scroll berlebihan) dan memberikan visualisasi agenda terpadu yang dapat difilter.

## User Review Required

> [!IMPORTANT]
> - Kalender tidak lagi berada di bagian bawah setiap tab fungsional (Main Dashboard, Budget, HC, Logistik, SCM, Arsip, IT Asset).
> - Seluruh agenda kini diakses terpusat melalui tab menu baru **Kalender Kegiatan** di sidebar navigasi samping.
> - Admin sektoral (seperti Admin HC, Admin SCM, dll.) tetap hanya memiliki hak akses untuk menambah/mengedit/menghapus agenda pada kategori fungsinya masing-masing, namun dapat membaca seluruh agenda fungsi lainnya di dalam tab terpusat ini.

## Proposed Changes

### Pertamina Dashboard Frontend

---

#### [MODIFY] [App.jsx](file:///C:/Users/ADVAN/.gemini/antigravity-ide/scratch/pertamina-dashboard/src/App.jsx)

- **Sidebar Menu Items**:
  Menambahkan tab `view-calendar` di array `navItems` setelah `view-main`.
  ```javascript
  const navItems = [
    { id: 'view-main', title: 'Main Dashboard Executive', label: 'Main Dashboard', icon: LayoutDashboard },
    { id: 'view-calendar', title: 'Kalender Kegiatan PGE Lahendong', label: 'Kalender Kegiatan', icon: Calendar },
    ...
  ];
  ```

- **Otorisasi Tab (Permissions)**:
  Memperbarui fungsi `isTabAllowed` agar memperbolehkan tab `view-calendar` diakses oleh semua pengguna (role apa pun).
  ```javascript
  const isTabAllowed = (tabId, role) => {
    if (role === 'Admin' || role === 'Manager Business Support' || role === 'Viewer') return true;
    if (tabId === 'view-calendar') return true;
    ...
  };
  ```

- **State Baru**:
  Menambahkan state `calendarFilterCategory` untuk melacak filter kategori agenda yang aktif pada tab kalender terpusat (default: `'All'`).
  ```javascript
  const [calendarFilterCategory, setCalendarFilterCategory] = useState('All');
  ```

- **Tab Content untuk 'view-calendar'**:
  Menyediakan layout tab baru yang menampilkan filter interaktif (Semua, Budget, HC, Logistik, SCM, IT) serta komponen `<CalendarWidget />`.

- **Pembersihan Widget Kalender**:
  Menghapus render `<CalendarWidget />` dari bagian bawah tab-tab berikut:
  - `view-main`
  - `view-budget`
  - `view-hc`
  - `view-logistik`
  - `view-scm`
  - `view-arsip`
  - `view-it-asset`

## Verification Plan

### Manual Verification
- Menjalankan dashboard dan login (misalnya dengan admin@lahendong.local).
- Memverifikasi bahwa tidak ada lagi widget Kalender di bagian bawah halaman Main Dashboard, Budget, HC, SCM, dll.
- Mengklik tab baru **Kalender Kegiatan** di sidebar.
- Mencoba memfilter agenda berdasarkan kategori (Budget, HC, SCM, dll.) dan memverifikasi perubahan daftar agenda.
- Mencoba menambah/mengedit agenda untuk memverifikasi fungsionalitas CRUD kalender terpusat berjalan normal.
