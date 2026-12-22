# MedQueue Express — Pharmacy QR Pickup & Token Display

> **Active Pitch Demo:** *Maa Sharada Medical Store, Kanpur* (Flat **15% OFF** on all medicines)

A production-grade, white-label-ready **Domino's-style QR Express Pickup & Token Display System** designed to eliminate evening rush congestion at high-volume Indian pharmacies — **zero typing, 2-click order fulfillment, privacy-first TV display, and auto-generated bills**.

Easily customizable for **any medical store** by updating `DEFAULT_STORE_CONFIG` and `INITIAL_MEDICINES` (or connecting a live database).

---

## Live Routes

| Route | Purpose | Best Viewed On |
| :--- | :--- | :--- |
| `/` | Customer Express Booking (Search Medicines by Brand/Salt + Upload Parcha + Checkout Drawer) | Mobile / Phone |
| `/order/[token]` | Live Customer Order Tracker, Same-Salt Approval & Printable Auto-Bill (e.g. `/order/MS-103`) | Mobile / Phone |
| `/staff` | Staff Admin Dashboard (Auto-Accepted Queue, 2-Click Ready/Delivered, Inline Parcha Billing, Print Slips) | Desktop / Tablet |
| `/staff/inventory` | Simple Inventory Quick-Toggle (`In Stock` / `Out of Stock`) + Marg ERP CSV Import Preview | Desktop / Tablet |
| `/display` | 43-inch Landscape TV Token Display (Privacy-first Alerts, Web Audio Chime, Dynamic QR Code) | Fullscreen TV |

---

## Key Features Built for the Client Pitch

1. **Auto-Accept Queue (150+ Daily Orders):** No manual accept bottleneck. When `Store Orders: ON`, orders receive sequential tokens (`#MS-101`, `#MS-102`...) and enter `PREPARING` + TV immediately.
2. **Offline Payment First:** Defaults to **Pay at Counter (Cash / UPI at Shop)**. Includes a disabled `Online UPI Express — Coming Soon` card to showcase Phase 2 readiness.
3. **Privacy-First Public TV Display:** Strictly hides medicine names, salt compositions, and phone numbers. Alerts show only `#MS-103 — Phone Check Karein`.
4. **Same-Salt Smart Matcher:** 39 pre-seeded Indian pharmacy SKUs with exact `saltComposition` groups (`Paracetamol 650mg`, `Amoxycillin + Clavulanic Acid`, `Pantoprazole + Domperidone`, `Telmisartan 40mg`, `Glimepiride + Metformin`, etc.). `Dolo 650` and `Augmentin 625 Duo` start Out of Stock for effortless live demos.
5. **Auto-Bill & Helper Picking Slip:** Instant itemized calculation (MRP, Flat 15% OFF, Net Payable, Paid stamp) with print-ready `@media print` A5/thermal receipt styling.
6. **Mistake-Proof Delivery Confirmation & Auto-Cleanup:** Clicking `Mark Paid & Delivered` opens a confirmation popup (Cash / Shop UPI check), instantly clears the token from `Ready for Pickup` & the TV Display, offers a 6.5s **Undo** toast, and auto-returns the customer phone screen to `/` after 10s (with a `Keep Bill Open` option).
7. **Real-Time Multi-Tab Sync (Zero Backend):** Uses `localStorage` + `BroadcastChannel` so opening `/`, `/staff`, and `/display` side-by-side syncs instantly.
8. **Collapsible Demo Controls:** Bottom-right floating pill with quick tab links, **Seed 5 Realistic Rush Orders**, and **Reset Demo**.

---

## Quick Local Run

```bash
npm install
npm run dev
```

Open:
- Customer App: `http://localhost:3000/`
- Staff Admin: `http://localhost:3000/staff`
- TV Display: `http://localhost:3000/display`

---

## 1-Click Vercel Deployment

1. Push this folder to a GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Leave build settings as default (`npm run build`, Next.js auto-detected).
4. Click **Deploy**. The TV Display QR code dynamically points to the live deployed `window.location.origin` URL automatically!

---

## Upgrading from Local Demo → Multi-Device Cloud (`FirebaseRepository`)

The codebase follows a strict Repository Pattern in `src/repositories/`:
- `IOrderRepository`, `IInventoryRepository`, `IStoreConfigRepository`
- `localOrderRepository.ts` — Default adapter (`localStorage` + `BroadcastChannel`)
- `firebaseOrderRepository.ts` — Production adapter scaffold (auto-selected when env var is set)

To enable **live Phone ↔ Staff PC ↔ Store TV sync** across separate devices:
1. Create a Firebase project with **Firestore Database** enabled.
2. Copy `.env.example` to `.env.local` (or add these variables in Vercel Project Settings → Environment Variables):
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   ```
3. `src/repositories/index.ts` automatically detects `NEXT_PUBLIC_FIREBASE_API_KEY` and switches to `FirebaseRepository` with zero UI changes.
4. For real-time snapshot listeners across devices in full production, add `npm install firebase` and replace the REST PATCH call inside `firebaseOrderRepository.ts` with Firestore `onSnapshot` listeners.

---

## Future Use Cases & Product Roadmap

`MedQueue Express` is architected cleanly so it can be **pitched, white-labeled, and scaled to multiple medical stores (or small clinic pharmacies)** without rewriting the core UI:

1. **White-Label Multi-Store SaaS (`/[storeSlug]`):** Sell the same system to 10–100+ local pharmacies with per-store branding, discount slabs (10% / 15% / 20% OFF), custom token prefixes (`#MS-`, `#AP-`, `#RK-`), timings, Drug License & GST details, and isolated store queues.
2. **Real-Time Multi-Device Cloud Sync (Firebase / Supabase):** Enable `NEXT_PUBLIC_FIREBASE_*` environment variables (or swap in a Supabase adapter via `IOrderRepository`) for instant Phone ↔ Counter PC ↔ TV sync over mobile data/Wi-Fi.
3. **Online UPI Express Pre-Paid Lane:** Activate the pre-built `Pay Online via UPI` option (Razorpay / Cashfree / PhonePe PG) so prepaid customers skip the billing queue and grab packed bags directly.
4. **Marg ERP / Busy / RetailGraph Stock Sync:** Plug in nightly or 1-click `.xlsx` / `.csv` exports via `IInventoryRepository` so stock status, MRP, and rack numbers stay synced with existing pharmacy billing software.
5. **WhatsApp Business Automated Alerts:** Send instant WhatsApp messages for Token Confirmation, Same-Salt approval links, `"Ready for Pickup"`, and PDF digital bills — reducing phone-check friction even further.
6. **Repeat Monthly Refill Reminders:** For chronic BP, Diabetes, and Thyroid patients, offer a 1-tap **"Reorder Last Month's Medicines"** link and gentle 25-day refill reminders on WhatsApp.
7. **Voice Token Announcement (Hindi / English):** Add optional Web Speech API announcements on the TV display (e.g., *"Token MS-104, kripya Express Counter par aayein"*).
8. **Analytics & Peak-Hour Reports:** Track evening rush volume, average packing time per order, Cash vs. UPI split, top fast-moving SKUs, and out-of-stock demand trends for smarter purchasing.
9. **Home Delivery & Rider Assignment (Optional Add-On):** Extend `OrderType` with `HOME_DELIVERY` so nearby orders share the same staff console and auto-billing pipeline.

---

## Architecture Overview

```text
src/
├── types/pharmacy.ts              # Strict TypeScript domain models
├── data/medicines.ts              # 39 pre-seeded Indian medicines + sample SVG Parcha
├── utils/billing.ts               # Pure 15% discount, token, salt-match & chime helpers
├── repositories/
│   ├── types.ts                   # IOrderRepository, IInventoryRepository, IStoreConfigRepository
│   ├── localOrderRepository.ts    # localStorage + BroadcastChannel live sync adapter
│   ├── firebaseOrderRepository.ts # Cloud-ready Firestore adapter scaffold
│   └── index.ts                   # Auto-switching repository factory
├── hooks/usePharmacyStore.ts      # Reactive cross-tab store hook
├── components/                    # Modular UI, print receipts, modals & TV board
└── app/
    ├── page.tsx                   # /  Customer Express Booking
    ├── order/[token]/page.tsx     # /order/[token]  Live Tracker & Approval
    ├── staff/page.tsx             # /staff  Zero-Typing Staff Console
    ├── staff/inventory/page.tsx   # /staff/inventory  Stock Toggle & Marg ERP Preview
    └── display/page.tsx           # /display  43" Landscape TV Token Board
```
