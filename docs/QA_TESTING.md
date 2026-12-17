# PantryGuard — QA Testing Document

- **Live App**: https://pantry-guard.vercel.app
- **GitHub Repository**: https://github.com/khalidirfan04-stack/PantryGuard
- **Evidence Folder**: `docs/screenshots/`

> [!WARNING]
> **Protect Real Account Data**
> - Use a **separate clean demo account** for all remaining tests.
> - **NEVER** click **Reset All Data** on the real account.
> - **NEVER** re-import the exported `pantryguard-items.csv` into the real account.

---

## QA Test Matrix

| Test | Steps | Expected Result | Actual Result | Status | Screenshot File |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Urgency Sort** | Add 1 expired item (yesterday), 1 expiring item (+2 days), and 1 fresh item (+10 days). | Items appear sorted soonest expiry first: Red (expired), Amber (≤ 5 days), Green (> 5 days). | — | **Pending Manual Test** | `docs/screenshots/08-urgency-sort.png` |
| **2. +7d Preset** | Open Quick-Add and tap the `+7d` preset chip. | Expiry date field fills with today's date + 7 days (`YYYY-MM-DD`). | — | **Pending Manual Test** | `docs/screenshots/03-quick-add.png` |
| **3. Restock Flow** | Tap **Add to Restock** on an active pantry item. | Item immediately appears in **Shopping List**. | — | **Pending Manual Test** | `docs/screenshots/04-shopping-list.png` |
| **4. Stats Math** | Mark 3 items **Consumed** and 1 item **Wasted**. | **Used Before Expiry %** displays `75%` (`3 / (3 + 1)`). | Verified on real account: `3 Consumed + 1 Wasted = 75%`. | **Passed** | `docs/screenshots/05-stats.png` |
| **5. Empty State** | Open a location tab with 0 items (e.g., **Medicine**). | Helpful empty state message with a **+ Add Item** button. | — | **Pending Manual Test** | `docs/screenshots/07-empty-state.png` |
| **6. Export Excel** | Open **Settings** and tap **Export Excel**. | Downloads `pantryguard-items.csv` with UTF-8 BOM and columns `Name, Location, Quantity, Expiry Date`. | 5 items downloaded cleanly in `pantryguard-items.csv`. | **Passed** | `docs/screenshots/06-settings-excel.png` |
| **7. Import Excel** | Open **Settings**, tap **Import Excel**, and select a test `.csv` file. | Adds valid rows without deleting existing items/stats and shows `Imported X items, skipped Y rows`. | — | **Pending Manual Test** | `docs/screenshots/06-settings-excel.png` |

---

## Step-by-Step Demo Account Instructions

1. **Create / Sign In to a Clean Demo Account**:
   - Open https://pantry-guard.vercel.app and sign up with a separate demo email.
2. **Test +7d Preset (`03-quick-add.png`)**:
   - Tap **+ Add Item**, enter `Milk`, select `Fridge`, tap `+7d`, verify the date is `today + 7 days`, and save.
3. **Test Urgency Sort (`08-urgency-sort.png`)**:
   - Add 1 item with yesterday's date (Red), 1 item with `+2 days` (Amber), and 1 item with `+10 days` (Green).
   - Confirm they render in order: **Red → Amber → Green**.
4. **Test Restock Flow (`04-shopping-list.png`)**:
   - Tap **Add to Restock** on `Milk`, then open **Shopping List** and confirm `Milk` is listed.
5. **Test Empty State (`07-empty-state.png`)**:
   - Tap the **Medicine** tab (when empty) and confirm the empty message + **+ Add Item** button appear.
6. **Test Import Excel (`06-settings-excel.png`)**:
   - Create a small `.csv` with headers `Name,Location,Quantity,Expiry Date` and 1 valid row (e.g., `Oats,Pantry,2,2026-12-30`).
   - In **Settings**, tap **Import Excel**, select the `.csv`, and confirm the toast reports `Imported 1 items, skipped 0 rows`.

---

## Screenshot Evidence Checklist

- [x] `docs/screenshots/01-login.png` — Public login screen on `https://pantry-guard.vercel.app`
- [ ] `docs/screenshots/02-dashboard.png` — Main dashboard showing active items, search bar, and location tabs (`All`, `Fridge`, `Freezer`, `Pantry`, `Medicine`)
- [ ] `docs/screenshots/03-quick-add.png` — Quick-Add modal with `+3d`, `+7d`, `+14d`, `+30d`, `+6m` preset chips and `+7d` selected
- [ ] `docs/screenshots/04-shopping-list.png` — Shopping List showing an item added via **Add to Restock**
- [ ] `docs/screenshots/05-stats.png` — Dashboard stats cards showing **Consumed**, **Wasted**, and **Used Before Expiry %** (`75%`)
- [ ] `docs/screenshots/06-settings-excel.png` — Settings page showing **Export Excel** and **Import Excel** buttons with the column format hint
- [ ] `docs/screenshots/07-empty-state.png` — Empty **Medicine** tab showing the empty state message and **+ Add Item** button
- [ ] `docs/screenshots/08-urgency-sort.png` — Active feed sorted soonest-first with Red (expired), Amber (≤ 5 days), and Green (> 5 days) items
