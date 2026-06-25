# Project Walkthrough - Pertamina Lahendong Dashboard

We have successfully implemented the login portal, role-based views, the hidden IT user management portal, and configured everything to build flawlessly into a production-ready package.

## Features Implemented

### 1. Branded Corporate Login Portal
- When loading the application, if no user session exists, the portal displays a stunning dark-mode log-in card using Pertamina colors.
- Interactive form fields for Username (email) and Password with visibility toggle and validation feedback.
- Includes a collapsible **Quick Sign-in Help** listing the default demo accounts.

### 2. Role-Based Access Control
- **Admin Role** (`admin@lahendong.local` / `adminLHD2026!`):
  - Can view all six dashboards.
  - Sees the **"Upload MOM LHD (.csv)"** button in the header.
  - Can upload a CSV file to append new rows dynamically to the MOM table.
- **Viewer Role** (`viewer@lahendong.local` / `viewerLHD2026!`):
  - Read-only access.
  - Sees a **"View Only Mode"** indicator instead of the upload button.
  - Cannot perform modification actions.

### 3. Hidden IT User Management Tool
- **Activation**: Double-click the **Pertamina Logo ("P" badge)** in the upper-left of the sidebar.
- **Passcode Protection**: Requires the IT PIN `IT2026` to unlock, preventing unauthorized viewers from stumbling upon the panel.
- **Functions**:
  - **Register New User**: Add custom users with a Name, Username (Email), Password, and specific Role (Admin or Viewer).
  - **Daftar User Aktif**: List all registered accounts.
  - **Delete User**: IT admins can delete any custom user from the database (default admin/viewer are protected from deletion).
  - All accounts persist locally inside `localStorage` across sessions.

### 4. Interactive CSV Uploader (Admin Only)
- Admins can upload any `.csv` file.
- The uploader automatically detects status keywords (e.g., "Selesai", "Pending", "On Progress") and formats their colors appropriately.
- Merges the uploaded records with the current table and stores them in `localStorage`.

---

## Default Login Credentials

| Account Role | Username / Email | Password |
| :--- | :--- | :--- |
| **Admin** (Can Upload) | `admin@lahendong.local` | `adminLHD2026!` |
| **Viewer** (Read-Only) | `viewer@lahendong.local` | `viewerLHD2026!` |

- **IT Portal PIN**: `IT2026` (Double-click the sidebar "P" logo)

---

## How to Run Locally

To test the application locally on your computer:
1. Open your terminal in the directory [pertamina-dashboard](file:///C:/Users/ADVAN/.gemini/antigravity-ide/scratch/pertamina-dashboard).
2. Install any added files (already completed by the agent):
   ```bash
   npm install
   ```
3. Start the dev server:
   ```bash
   npm run dev
   ```
4. Click the link shown in the terminal (usually `http://localhost:5173`) to open the app in your browser.

---

## Hostinger Deployment Guide

Hostinger makes it extremely easy to host React Vite SPAs. Since we are using client-side routing and state (with `localStorage`), there are no database servers or special rewrites required!

### Step 1: Get the Build Folder
Run the build script to compile all code, styles, and assets:
```bash
npm run build
```
This generates a folder named `dist` inside your project directory: [pertamina-dashboard/dist](file:///C:/Users/ADVAN/.gemini/antigravity-ide/scratch/pertamina-dashboard/dist).

### Step 2: Upload to Hostinger hPanel
1. Log in to your **Hostinger hPanel**.
2. Go to **Websites** and click **Manage** next to your domain.
3. Open the **File Manager** (under the Files section).
4. Navigate into the **`public_html`** folder of your domain.
5. Delete any existing default files (like `default.php` or `index.shtml`) inside `public_html`.
6. Open your local [pertamina-dashboard/dist](file:///C:/Users/ADVAN/.gemini/antigravity-ide/scratch/pertamina-dashboard/dist) folder, and upload **all contents** of the `dist` folder (including `index.html` and the `assets` folder) directly into `public_html`.
7. Once uploaded, your dashboard will be live on your domain!
