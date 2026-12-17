# PantryGuard — Project Documentation

## 1. Project Overview & Problem Solved
**PantryGuard** (Project 16: Fridge, Pantry & Medicine Expiry Alert App) helps households track food and medicine expiry dates across storage locations so items are used before they spoil. It replaces manual guesswork with a color-coded, soonest-first expiry feed, one-tap restock lists, and real-time waste-reduction stats.

![PantryGuard public login screen](screenshots/01-login.png)
*Figure 1: Public login screen at https://pantry-guard.vercel.app (`docs/screenshots/01-login.png`).*

---

## 2. Main Features
- **Email Authentication**: Sign up, log in, and log out via Supabase Auth. Each user only sees their own data.
- **Quick-Add Modal**: Add items with Name, Location (`Fridge`, `Freezer`, `Pantry`, `Medicine`), Quantity, and Expiry Date with preset chips (`+3d`, `+7d`, `+14d`, `+30d`, `+6m`).
- **Urgency-Sorted Feed**: Active items sorted soonest-first with color-coded badges:
  - **Red**: Expired (date before today)
  - **Amber**: Expiring today or within 5 days
  - **Green**: Fresh (more than 5 days remaining)
- **Item Actions**: **Consumed**, **Wasted** (updates status without deleting the row), and **Add to Restock** (adds to Shopping List).
- **Location Tabs & Search**: Filter by `All`, `Fridge`, `Freezer`, `Pantry`, or `Medicine`, plus live search by name.
- **Clear All Expired**: Bulk-mark all expired active items as `wasted` after confirmation.
- **Real-Time Stats**: Displays `Consumed`, `Wasted`, and `Used Before Expiry %`.
- **Excel CSV Export & Import**: Download `pantryguard-items.csv` (UTF-8 BOM) or import `.csv` rows (`Name, Location, Quantity, Expiry Date`).

---

## 3. Architecture & Data Flow

### Frontend (React + Vite)
- `src/App.tsx`: Root state, Supabase data loading, CSV export/import, and tab routing.
- `src/components/AuthView.tsx`: Email/password login and sign-up screen.
- `src/components/DashboardView.tsx`: Stats cards, location tabs, search, **Clear All Expired**, and urgency-sorted item cards.
- `src/components/AddItemModal.tsx`: Quick-Add form with date preset chips.
- `src/components/ShoppingListView.tsx`: Restock checklist synced with Supabase.
- `src/components/SettingsView.tsx`: Account info, **Export Excel** / **Import Excel** (`.csv`), and **Reset All Data**.
- `src/services/pantryStore.ts` & `src/utils/dateUtils.ts`: Supabase CRUD helpers and date/urgency calculations.

### Backend (Supabase + Row Level Security)
- **Supabase Auth**: Email/password authentication; session required to access app data.
- **`pantry_items` table**: `id`, `user_id`, `name`, `location` (`fridge`/`freezer`/`pantry`/`medicine`), `quantity_text`, `expiry_date`, `status` (`active`/`consumed`/`wasted`), `created_at`.
- **`shopping_list` table**: `id`, `user_id`, `item_name`, `is_bought`, `added_at`.
- **Row Level Security (RLS)**: Enforces per-user isolation so each authenticated user can only read and write their own rows.

### App Flow
1. User signs in via `AuthView` → `App` fetches `pantry_items` and `shopping_list` for `session.uid`.
2. User adds items via **Quick-Add** (`AddItemModal`) → `createPantryItem` inserts into `pantry_items`.
3. Dashboard sorts active items soonest-first and applies **Red / Amber / Green** urgency styling.
4. User taps **Consumed** or **Wasted** → `updatePantryItemStatus` updates `status` in Supabase and recalculates **Used Before Expiry %**.
5. User taps **Add to Restock** → `addShoppingListItem` inserts into `shopping_list` and updates **Shopping List**.

---

## 4. Deployment
- **GitHub Repository**: https://github.com/khalidirfan04-stack/PantryGuard
- **Live Vercel App**: https://pantry-guard.vercel.app

---

## 5. Team Roles
| Name | Role |
| :--- | :--- |
| **Arshad Minhaj** | Project Lead |
| **M. Hamza Nauman** | Frontend Dev |
| **Khalid** | Backend Dev + GitHub/Vercel Deployment |
| **Abubakar** | UI/UX Designer |
| **Abdual islam** | QA / Documentation |
| **Fazeel Chudary** | Presentation |

---

## 6. Current Status & Remaining Work
- **Completed**: Core app, Supabase Auth + RLS, GitHub push, Vercel deployment, **Stats Math** (`75%`), and **Export Excel** (`pantryguard-items.csv`).
- **Remaining**: Run **Urgency Sort**, **+7d Preset**, **Restock Flow**, **Empty State**, and **Import Excel** on a clean demo account, and capture the remaining screenshots below.

---

## 7. Screenshot Placeholders (Demo Account)
> Add the following screenshots from a clean demo account into `docs/screenshots/`:

- `docs/screenshots/02-dashboard.png` — Main dashboard showing active items, search bar, and location tabs (`All`, `Fridge`, `Freezer`, `Pantry`, `Medicine`).
- `docs/screenshots/03-quick-add.png` — Quick-Add modal with `+3d`, `+7d`, `+14d`, `+30d`, `+6m` preset chips and `+7d` selected.
- `docs/screenshots/04-shopping-list.png` — Shopping List showing an item added via **Add to Restock**.
- `docs/screenshots/05-stats.png` — Dashboard stats cards showing **Consumed**, **Wasted**, and **Used Before Expiry %** (`75%`).
- `docs/screenshots/06-settings-excel.png` — Settings page showing **Export Excel** and **Import Excel** buttons with the column format hint.
- `docs/screenshots/07-empty-state.png` — Empty **Medicine** tab showing the empty state message and **+ Add Item** button.
- `docs/screenshots/08-urgency-sort.png` — Active feed sorted soonest-first with Red (expired), Amber (≤ 5 days), and Green (> 5 days) items.

---

## 8. Important Notes
- The app is online and requires an active internet connection for Supabase Auth and database sync.
- The extra AI assistant was removed because it was not part of the project specification.
- **Reset All Data** must **not** be clicked on the real account.
