# PantryGuard — QA Testing Document

- **Live App**: https://pantry-guard.vercel.app
- **GitHub Repository**: https://github.com/khalidirfan04-stack/PantryGuard
- **Test Date**: 2026-12-17
- **Evidence Folder**: `docs/screenshots/`

> [!WARNING]
> **Protect Real Account Data**
> - All remaining QA tests were executed on a **separate clean demo account**.
> - **NEVER** click **Reset All Data** on the real account.
> - **NEVER** re-import the exported `pantryguard-items.csv` into the real account.

---

## QA Test Matrix

| Test | Steps | Expected Result | Actual Result | Status | Date | Screenshot File |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Urgency Sort** | Add `QA Expired Bread` (yesterday), `QA Urgent Yogurt` (+2d), `QA Milk` (+7d), and `QA Fresh Rice` (+30d). | Items appear sorted soonest expiry first: Red (expired), Amber (≤ 5 days), Green (> 5 days). | Ordered `QA Expired Bread` (Red), `QA Urgent Yogurt` (Amber), `QA Milk` (Green), `QA Fresh Rice` (Green). | **Passed** | 2026-12-17 | `docs/screenshots/08-urgency-sort.png` |
| **2. +7d Preset** | Open Quick-Add, enter `QA Milk` (`Fridge`, `1`), and tap `+7d`. | Expiry date field fills with today's date + 7 days (`2026-12-24`). | Expiry date filled with `2026-12-24` and item saved to dashboard. | **Passed** | 2026-12-17 | `docs/screenshots/03-quick-add.png` |
| **3. Restock Flow** | Tap **Add to Restock** on `QA Milk` and open **Shopping List**. | `QA Milk` immediately appears in **Shopping List**. | `QA Milk` appeared in Shopping List (`1 item left to buy.`). | **Passed** | 2026-12-17 | `docs/screenshots/04-shopping-list.png` |
| **4. Stats Math** | Mark 3 items **Consumed** and 1 item **Wasted**. | **Used Before Expiry %** displays `75%` (`3 / (3 + 1)`). | `Consumed = 3`, `Wasted = 1`, `Used Before Expiry = 75%`. | **Passed** | 2026-12-17 | `docs/screenshots/05-stats.png` |
| **5. Empty State** | Open dashboard with 0 items on a clean demo account. | Helpful empty state message with a **+ Add Item** button. | Displayed `"No pantry items yet"` and **+ Add Item** button. | **Passed** | 2026-12-17 | `docs/screenshots/07-empty-state.png` |
| **6. Export Excel** | Open **Settings** and tap **Export Excel**. | Downloads `pantryguard-items.csv` with UTF-8 BOM and columns `Name, Location, Quantity, Expiry Date`. | 5 items downloaded cleanly in `pantryguard-items.csv`. | **Passed** | 2026-12-17 | `docs/screenshots/06-settings-excel.png` |
| **7. Import Excel** | Open **Settings**, tap **Import Excel**, and upload a 5-row `.csv` file. | Adds valid rows without deleting existing items/stats and shows `Imported 5 items, skipped 0 rows`. | Reported `Imported 5 items, skipped 0 rows`; `QA Imported Tea` appeared on dashboard. | **Passed** | 2026-12-17 | `docs/screenshots/02-dashboard.png` |

---

## Screenshot Evidence Checklist

- [x] `docs/screenshots/01-login.png` — Public login screen on `https://pantry-guard.vercel.app`
- [x] `docs/screenshots/02-dashboard.png` — Main dashboard showing imported items (`QA Imported Tea`, etc.), search bar, and location tabs
- [x] `docs/screenshots/03-quick-add.png` — Quick-Add modal with `+7d` preset selected (`2026-12-24`)
- [x] `docs/screenshots/04-shopping-list.png` — Shopping List showing `QA Milk` added via **Add to Restock**
- [x] `docs/screenshots/05-stats.png` — Dashboard stats cards showing `Consumed = 3`, `Wasted = 1`, `Used Before Expiry % = 75%`
- [x] `docs/screenshots/06-settings-excel.png` — Settings page showing **Export Excel** and **Import Excel** buttons with column format hint
- [x] `docs/screenshots/07-empty-state.png` — Empty dashboard state showing `"No pantry items yet"` and **+ Add Item** button
- [x] `docs/screenshots/08-urgency-sort.png` — Active feed sorted soonest-first: Red (`QA Expired Bread`), Amber (`QA Urgent Yogurt`), Green (`QA Milk`, `QA Fresh Rice`)
