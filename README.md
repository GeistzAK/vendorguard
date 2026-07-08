# VendorGuard

## Overview
VendorGuard is a **demo procurement risk intelligence portal** that showcases real‑time risk scoring, invoice triage, and role‑based access control (RBAC). It demonstrates how a modern web application can combine data visualisation, AI‑driven static analysis, and a premium UI design (glassmorphism, dynamic gradients, scroll‑driven 3‑D effects).

---

## Features
- **Dynamic risk scoring** for invoices with visual gauge and colour‑coded risk categories (Red/Amber/Green).
- **Roles & permissions** – CFO, Auditor, and Clerk demo profiles with distinct UI elements.
- **Modal overflow fix** – responsive modal that scrolls on short viewports.
- **Vendor profile navigation** – back‑button correctly returns to the portal dashboard.
- **Real‑time status badges** – `ESCALATED` / `REVIEWED` tags appear instantly in the triage table.
- **Premium UI** – dark mode, neon accents, glass‑like panels, and scroll‑driven 3‑D mockup on the landing page.
- **Password‑protected demo login** (see **Demo Login** below).

---

## Demo Login (Password‑Protected Access)
| Role | Email (pre‑filled) | Password |
|------|-------------------|----------|
| **CFO** | `iy.jasni@vendorguard.com` | `cfo` |
| **Auditor** | `b.akbar@vendorguard.com` | `auditor` |
| **Clerk** | `staff@nusantara.com` | `clerk` |

1. Click a role card on the **Login** page – the email field will be populated automatically.
2. Enter the matching password and click **Verify Credentials & Decrypt**.
3. On success you are redirected to the **/portal** dashboard.

---

## Getting Started
### Prerequisites
- **Node.js** (v18 or later)
- **npm** (comes with Node)

### Installation
```bash
# Clone the repo (if you haven't already)
git clone https://github.com/Geistz/vendorguard.git
cd vendorguard

# Install dependencies
npm install
```

### Development Server
```bash
npm run dev
```
Open `http://localhost:5173` in your browser. The login page will be the entry point.

### Build for Production
```bash
npm run build
# The output will be in the `dist/` folder.
```

---

## Project Structure (high‑level)
```
src/
│   App.jsx                # Application router & layout
│   index.jsx              # React entry point
│
├─ components/
│   CaseFileModal.jsx      # Invoice details drawer modal
│   TriageTable.jsx        # Main triage queue table
│   Logo.jsx               # Brand logo component
│   ...
│
├─ pages/
│   LandingPage.jsx        # Home/landing page with 3‑D scroll demo
│   VendorProfile.jsx      # Vendor detail view with back navigation
│   LoginPage.jsx          # New password‑gated login page
│   ...
│
└─ data/
    vendors.json           # Mock vendor & invoice data
```

---

## Contributing
Feel free to open issues or submit pull requests. Please keep the premium UI standards (neon palette, glass‑like panels, smooth micro‑animations) when adding new components.

---

## License
This project is for demonstration purposes only and is released under the **MIT License**.
