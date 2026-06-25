# Implementation Plan - Login & Role-Based Access for Pertamina Executive Dashboard

This implementation plan covers setting up Tailwind CSS v4, implementing a secure client-side login system with two default roles (Admin and Viewer), creating a hidden IT registration tool activated via a double-click on the Pertamina logo, and preparing the React application for deployment on Hostinger.

## User Review Required

> [!IMPORTANT]
> - **Security Notice**: This application implements a client-side authentication system with `localStorage` persistence. Since it is hosted as a static site on Hostinger, user data is secure from basic viewer exposure, but for a production-grade database, a server backend (like PHP/MySQL or Firebase) would be needed. This frontend-only approach fits standard Hostinger shared hosting without setting up separate database servers.
> - **Hidden Logo Double-click**: Double-clicking the Pertamina badge/logo in the sidebar will open a hidden modal to create custom users with either Admin or Viewer roles.

## Proposed Changes

---

### Project Configuration & Dependencies

#### [MODIFY] [package.json](file:///C:/Users/ADVAN/.gemini/antigravity-ide/scratch/pertamina-dashboard/package.json)
- Add required devDependencies: `tailwindcss`, `@tailwindcss/vite`.
- Add dependencies: `lucide-react`, `recharts` (with peer dependency handling).

#### [MODIFY] [vite.config.js](file:///C:/Users/ADVAN/.gemini/antigravity-ide/scratch/pertamina-dashboard/vite.config.js)
- Import `@tailwindcss/vite`.
- Add `tailwindcss()` to the plugins array.

#### [MODIFY] [index.html](file:///C:/Users/ADVAN/.gemini/antigravity-ide/scratch/pertamina-dashboard/index.html)
- Change title to `Pertamina Area Lahendong - Executive Dashboard`.
- Link custom fonts (e.g. Inter/Outfit) to give it a premium executive aesthetic.

---

### CSS & Design System

#### [MODIFY] [index.css](file:///C:/Users/ADVAN/.gemini/antigravity-ide/scratch/pertamina-dashboard/src/index.css)
- Import Tailwind CSS v4 via `@import "tailwindcss";`.
- Add keyframe animations for clean transitions (such as dashboard fadeIn).
- Define custom scrollbars and default background styles.

---

### Application Logic & UI Components

#### [NEW] [App.jsx](file:///C:/Users/ADVAN/.gemini/antigravity-ide/scratch/pertamina-dashboard/src/App.jsx)
- **Authentication Wrapper**: Check if a user is logged in. If not, render a premium Pertamina-branded Login screen.
- **Default Users Initialization**: Initialize `localStorage` with:
  - Admin: `admin@lahendong.local` / `adminLHD2026!`
  - Viewer: `viewer@lahendong.local` / `viewerLHD2026!`
- **Role-Based Rendering**:
  - If role is *Viewer*, hide the "Upload MOM LHD (.csv)" header button and restrict other write operations.
  - If role is *Admin*, show the upload button.
- **Hidden IT Tool (Double-click listener)**:
  - Add `onDoubleClick` handler to the first logo/badge ("P") in the sidebar.
  - Trigger a hidden modal prompting for a secret IT override PIN (e.g. `IT2026`) or directly opening the user registration form.
  - Provide a list of registered users and the option to add a new user (Username, Password, Role) and save to `localStorage`.
- **Log Out Action**: Add a logout button in the user profile area at the bottom of the sidebar.

## Verification Plan

### Automated Tests
- Run `npm run build` to verify that the project compiles cleanly into a static folder structure without any syntax or import errors.

### Manual Verification
1. **Login Test**: Test logging in with the Viewer account and verify the "Upload" button is hidden. Log out, then log in with the Admin account and verify the "Upload" button is visible.
2. **Hidden IT Register Tool**: Double-click the Pertamina logo, enter the IT modal, create a new user (e.g., `testuser` / `testpass`), log out, and verify that the new user can log in successfully.
3. **Responsive Check**: Ensure the layout displays beautifully on both desktop and smaller devices.
