# Implementation Plan - Dynamic Human Capital Demographics & Retirement Projection

This plan implements dynamic calculations for Human Capital (HC) organic employee records, demographics, and retirement lists based on a retirement age limit of 56 years. The changes will allow the dashboard metrics and pension projections to update instantly when data is cleared, reset, or updated via spreadsheet imports.

## Proposed Changes

### App.jsx

#### [MODIFY] [App.jsx](file:///c:/Users/ADVAN/.gemini/antigravity-ide/scratch/pertamina-dashboard/src/App.jsx)

1. **State Declaration**:
   - Add a search query state for Karyawan Organik table:
     ```javascript
     const [hcSearch, setHcSearch] = useState('');
     ```

2. **Core Dynamic Helpers**:
   - Implement age calculations based on a system reference date of `2026-06-25`.
   - Implement `getGender(emp)` and `getPendidikan(emp)` to extract gender and education with name-based and role-based fallbacks for TAD workers who lack these attributes.
   - Implement `normalizeFungsi(f)` to map departments into standard functions (`BS`, `SCM`, `MTC`, `HSSE`, `OP`).
   - Implement `getRetirementDetails(emp)` to compute retirement year (`birthYear + 56`), retirement date, and category (e.g. `Pensiun Normal` or `Pensiun Dini`).

3. **Dynamic Demographic Variables**:
   - Filter `activeOrganik` (organic workers where calculated age is < 56 and status is not "Pensiun" or "Pensiun Dini").
   - Compute totals and averages:
     - `activeOrganikCount` and `tadCount`
     - `totalHeadcount` = `activeOrganikCount + tadCount`
     - `avgAge` = average age of active organic employees
   - Construct gender ratio chart data (`genderData`).
   - Construct department bar chart data (`chartData`).
   - Group data dynamically for the four MOM-standard demographic tables:
     - **Table 1 (Status Kepegawaian & Gender)**: Grouped by status (`PWT`, `PWTT`, `TAD`, `CDO`) and gender.
     - **Table 2 (Tingkat Pendidikan)**: Grouped by SMP, SMA, D3, S1, S2 for both Organik and TAD.
     - **Table 3 (Rentang Usia)**: Distributed into ranges (`21-25` s.d `>55`) using calculated ages for organic workers and hash-based deterministic ages for TADs.
     - **Table 4 (Status Formasi Fungsi & Vacant)**: Calculated by comparing active organic counts per function with standard formasi targets.

4. **Dynamic Retirement Projection**:
   - Dynamically compute the retired list `computedRetiredWorkers` from `karyawanList` where the calculated retirement year is in `2024`, `2025`, or `2026`, or the employee's status is `Pensiun` / `Pensiun Dini`.

5. **Main Dashboard Updates**:
   - Replace hardcoded headcount numbers in the `Man Power Total` card to dynamically render `{activeOrganikCount + tadWorkers.length}` total and `{activeOrganikCount} Organik / {tadWorkers.length} TAD` caption details.

6. **HC Tab Rendering Updates**:
   - Update `activeHcSubTab === 'demografi'` dashboard metrics and charts to use the new dynamic variables.
   - Update `activeHcSubTab === 'tad_pensiun'` table rows to map from `computedRetiredWorkers` dynamically.
   - Implement `'karyawan'` (Karyawan Organik) sub-tab layout:
     - Add search text input bound to `hcSearch`.
     - Render filterable table showcasing NPK, Nama, Gender, Jabatan, Fungsi, Pendidikan, Usia, Status, Tanggal Masuk, and Tanggal Pensiun.
     - Include row deletion action button for SCM/HC admin (`isAdminFor('hc')`).

---

## Verification Plan

### Automated Tests
- Build and compile the Vite project to ensure no syntax/type errors:
  ```bash
  npm run build
  ```

### Manual Verification
1. Log in as `hc@lahendong.local` or `admin@lahendong.local`.
2. Navigate to **Human Capital** tab.
3. Open **Karyawan Organik** subtab.
4. Click **Kosongkan Data** and verify that:
   - The employee table is cleared.
   - The **Demografi & Staffing** KPI cards and tables reflect 0 organic workers (showing only the 4 default active TADs).
   - The **TAD & Histori Pensiun** pension list drops to 0 retired employees.
   - The **Main Dashboard** card updates to `4` (0 Organik / 4 TAD).
5. Click **Reset Default** and confirm that all metrics, tables, and the pension history return to their target state.
6. Try searching for a specific employee name (e.g. "Rinson") in the search input and verify results filter instantly.
