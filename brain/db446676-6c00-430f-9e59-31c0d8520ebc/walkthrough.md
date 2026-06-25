# Walkthrough - PGE Lahendong Dashboard Human Capital Enhancements

This document details the enhancements made to the PGE Lahendong Dashboard application under the Human Capital (HC) tab.

## Key Changes Made

### 1. Dynamic HC Demographics & Analytics
- **Calculated State Values**: Removed all hardcoded demographic values, ratios, and tables on the **Demografi & Staffing** subtab. Everything is now calculated dynamically from `karyawanList` and `tadWorkers`:
  - **KPI Cards**: Headcount (`activeOrganikCount + tadCount`), Composition (`activeOrganikCount`), TAD Count (`tadCount`), and Average Age (`avgAge`).
  - **Gender Ratio Chart**: Calculated dynamically from active organic and TAD workers (using name-based heuristics to infer gender for TADs where unspecified).
  - **Fungsi Bar Chart**: Groups workers dynamically into normalized functions (`BS`, `SCM`, `MTC`, `HSSE`, `OP`).
- **MOM-Standard Demographics Tables**:
  - **Table 1 (Status Kepegawaian & Gender)**: Dynamically grouped by status (`PWT`, `PWTT`, `TAD`, `CDO`) and gender.
  - **Table 2 (Tingkat Pendidikan)**: Dynamically grouped by SMP, SMA, D3, S1, S2.
  - **Table 3 (Rentang Usia)**: Groups ages into production intervals (`21-25` s.d `>55`). Uses calculated ages for organic workers and deterministic ages for TADs.
  - **Table 4 (Status Formasi Fungsi & Vacant)**: Dynamically computes filled vs vacant slots based on function targets.

### 2. Dynamic Retirement Projection
- **Retirement Rule**: Dynamic calculation of normal retirement dates on workers' 56th birthdays (age limit: 56).
- **Pension History Table**: Dynamically filters and projects retirement dates for workers who turned 56 in `2024`, `2025`, or `2026`, or who have a status of `Pensiun` / `Pensiun Dini`. 

### 3. Integrated Karyawan Organik Subtab & Controls
- **Karyawan Organik Subtab**: Added a fully search-filterable table containing NPK, Nama, Gender, Jabatan, Fungsi, Pendidikan, Usia, Status, Tanggal Masuk, and Tanggal Pensiun.
- **Admin HC Actions**:
  - **Import Spreadsheet**: Triggers the spreadsheet parsing wizard pre-selected for the `karyawan` schema, allowing users to import entire employee lists.
  - **Kosongkan Data**: Clears the organic employee list database instantly.
  - **Reset Default**: Restores the mock employee records (16 default employees, with birth dates aligned to test retirement years).
- **Row Deletion**: Allows HC Admins (`hc@lahendong.local` or global admin) to delete specific employee rows. All changes sync automatically with the MySQL backend database (`karyawan` table).

---

## How to Verify Functionality

### 1. Production Build
Verify the changes build cleanly:
```bash
npm run build
```

### 2. Clear Data & Verify Demographics
1. Log in as `hc@lahendong.local` (password: `hcLHD2026!`) or `admin@lahendong.local` (password: `adminLHD2026!`).
2. Go to **Human Capital** tab -> **Karyawan Organik** subtab.
3. Click **Kosongkan Data** and approve the confirm dialog.
4. Verify that:
   - The organic employee list is completely empty.
   - Go to **Demografi & Staffing** and verify that only 4 TADs remain (0 Organik, 4 Total Headcount), all ratios and tables adjust dynamically, and Table 4 shows vacant slots.
   - Go to **TAD & Histori Pensiun** subtab and verify that the pension history table is empty.
   - Go to the **Main Dashboard** page and verify that the `Man Power Total` card displays `4` (0 Organik / 4 TAD).

### 3. Reset Default & Verify Projections
1. Under **Karyawan Organik** subtab, click **Reset Default** and approve the dialog.
2. Go to the **TAD & Histori Pensiun** subtab.
3. Verify that the pension history dynamically lists the 4 retired employees with their exact projected retirement years:
   - **Rinson Gultom**: turned 56 on `2026-05-01` (Tahun 2026, Pensiun Normal)
   - **Bambang Sudarsono**: turned 56 on `2025-11-15` (Tahun 2025, Pensiun Normal)
   - **Hanny Lumentut**: status `Pensiun` (Tahun 2024, Pensiun Dini)
   - **Wayan Sastrawan**: turned 56 on `2024-03-10` (Tahun 2024, Pensiun Normal)
4. Go to **Karyawan Organik** subtab and test the search box (e.g. typing "Rinson" or "511002") to confirm instant filtering.
