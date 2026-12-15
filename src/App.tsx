import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from './supabase';
import {
  AppTab,
  AuthMode,
  AuthSession,
  DashboardFilter,
  FIELD_LIMITS,
  PantryItem,
  PantryItemStatus,
  PantryLocation,
  ShoppingItem,
  UndoRecord,
  UserStats,
} from './types';
import {
  addShoppingListItem,
  clearExpiredPantryItems,
  createPantryItem,
  deleteShoppingListItem,
  fetchUserPantryItems,
  fetchUserShoppingList,
  resetAllUserData,
  toggleShoppingListItem,
  updatePantryItemStatus,
} from './services/pantryStore';
import {
  formatLocationLabel,
  getSavedPercentage,
  getTodayIso,
  normalizeLocation,
} from './utils/dateUtils';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthView } from './components/AuthView';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { ShoppingListView } from './components/ShoppingListView';
import { SettingsView } from './components/SettingsView';
import { AddItemModal } from './components/AddItemModal';

interface ToastState {
  message: string;
  canUndo: boolean;
}

function toAuthSession(user: User): AuthSession {
  const metaName =
    typeof user.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name.trim()
      : '';
  const email = user.email ?? 'user@example.com';
  const fallbackName =
    email
      .split('@')[0]
      ?.replace(/[._-]/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase()) || 'PantryGuard User';
  return {
    uid: user.id,
    displayName: metaName || fallbackName,
    email,
  };
}

function formatAuthErrorMessage(rawMessage: string): string {
  const lower = rawMessage.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Wrong email or password.';
  }
  if (lower.includes('already registered')) {
    return 'An account with this email already exists.';
  }
  if (lower.includes('password should be at least')) {
    return 'Password must be at least 6 characters.';
  }
  if (lower.includes('unable to validate email')) {
    return 'Please enter a valid email address.';
  }
  return rawMessage || 'Authentication failed. Please try again.';
}

function PantryGuardApp() {
  const [authReady, setAuthReady] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [filter, setFilter] = useState<DashboardFilter>('all');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addModalLocation, setAddModalLocation] = useState<PantryLocation>('fridge');

  const [allPantryItems, setAllPantryItems] = useState<PantryItem[]>([]);
  const [shoppingItems, setShoppingItems] = useState<ShoppingItem[]>([]);
  const [dataLoading, setDataLoading] = useState(false);

  const [lastUndo, setLastUndo] = useState<UndoRecord | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, canUndo = false) => {
    setToast({ message, canUndo });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 4500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Supabase Auth session bootstrap + listener
  useEffect(() => {
    let mounted = true;

    void supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session?.user ? toAuthSession(data.session.user) : null);
      setAuthReady(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession?.user ? toAuthSession(nextSession.user) : null);
      setAuthReady(true);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const refreshData = useCallback(
    async (uid: string, showLoader = false) => {
      if (showLoader) setDataLoading(true);
      try {
        const [pantry, shopping] = await Promise.all([
          fetchUserPantryItems(uid),
          fetchUserShoppingList(uid),
        ]);
        setAllPantryItems(pantry);
        setShoppingItems(shopping);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to load pantry data.';
        showToast(msg);
      } finally {
        setDataLoading(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    if (!authReady || !session) {
      setAllPantryItems([]);
      setShoppingItems([]);
      return;
    }
    void refreshData(session.uid, true);
  }, [authReady, session?.uid, refreshData]);

  const activeItems = useMemo(
    () => allPantryItems.filter((item) => item.status === 'active'),
    [allPantryItems]
  );

  const stats: UserStats = useMemo(() => {
    let consumed = 0;
    let wasted = 0;
    for (const item of allPantryItems) {
      if (item.status === 'consumed') consumed += 1;
      else if (item.status === 'wasted') wasted += 1;
    }
    return { consumed, wasted };
  }, [allPantryItems]);

  const handleEmailAuth = async ({
    mode,
    name,
    email,
    password,
  }: {
    mode: AuthMode;
    name: string;
    email: string;
    password: string;
  }) => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name },
          },
        });
        if (error) {
          setAuthError(formatAuthErrorMessage(error.message));
          return;
        }
        if (data.session?.user) {
          setSession(toAuthSession(data.session.user));
          setActiveTab('home');
        } else if (data.user) {
          const signInRes = await supabase.auth.signInWithPassword({ email, password });
          if (signInRes.error) {
            setAuthError(formatAuthErrorMessage(signInRes.error.message));
            return;
          }
          if (signInRes.data.user) {
            setSession(toAuthSession(signInRes.data.user));
            setActiveTab('home');
          }
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) {
          setAuthError(formatAuthErrorMessage(error.message));
          return;
        }
        if (data.user) {
          setSession(toAuthSession(data.user));
          setActiveTab('home');
        }
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setAllPantryItems([]);
    setShoppingItems([]);
    setLastUndo(null);
    setAuthMode('login');
    setAuthError(null);
  };

  const handleOpenAddModal = (preferredLocation?: PantryLocation) => {
    setAddModalLocation(
      preferredLocation ?? (filter === 'all' ? 'fridge' : filter)
    );
    setAddModalOpen(true);
  };

  const handleAddPantryItem = async (input: {
    name: string;
    location: PantryLocation;
    expiry_date: string;
    quantity_text: string;
  }) => {
    if (!session) return;
    try {
      const created = await createPantryItem(session.uid, input);
      setAllPantryItems((prev) => [...prev, created]);
      showToast(`Added ${created.name} to ${formatLocationLabel(created.location)}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not add item.');
      throw err;
    }
  };

  const handleMarkItem = useCallback(
    async (item: PantryItem, status: 'consumed' | 'wasted') => {
      if (!session) return;
      try {
        const updated = await updatePantryItemStatus(session.uid, item.id, status);
        setAllPantryItems((prev) =>
          prev.map((row) => (row.id === item.id ? updated : row))
        );
        setLastUndo({ item, action: status });
        const label = status === 'consumed' ? 'Consumed' : 'Wasted';
        showToast(`Marked ${item.name} as ${label}`, true);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Could not update item.');
      }
    },
    [session, showToast]
  );

  const handleUndo = useCallback(async (): Promise<boolean> => {
    if (!session || !lastUndo) return false;
    const record = lastUndo;
    setLastUndo(null);
    setToast(null);
    try {
      const restored = await updatePantryItemStatus(
        session.uid,
        record.item.id,
        'active'
      );
      setAllPantryItems((prev) =>
        prev.map((row) => (row.id === restored.id ? restored : row))
      );
      showToast(`Restored ${record.item.name}`);
      return true;
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not undo action.');
      return false;
    }
  }, [session, lastUndo, showToast]);

  const handleClearAllExpired = async (expiredIds: string[]) => {
    if (!session || expiredIds.length === 0) return;
    try {
      await clearExpiredPantryItems(session.uid, expiredIds);
      const idSet = new Set(expiredIds);
      setAllPantryItems((prev) =>
        prev.map((row) => (idSet.has(row.id) ? { ...row, status: 'wasted' } : row))
      );
      showToast(
        `Cleared ${expiredIds.length} expired ${expiredIds.length === 1 ? 'item' : 'items'}`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not clear expired items.');
    }
  };

  const handleAddToRestock = async (item: PantryItem) => {
    if (!session) return;
    try {
      const created = await addShoppingListItem(session.uid, item.name);
      setShoppingItems((prev) => [created, ...prev]);
      showToast(`Added ${item.name} to Restock`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not add to shopping list.');
    }
  };

  const handleAddManualShoppingItem = async (itemName: string) => {
    if (!session) return;
    try {
      const created = await addShoppingListItem(session.uid, itemName);
      setShoppingItems((prev) => [created, ...prev]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not add shopping item.');
      throw err;
    }
  };

  const handleToggleShoppingItem = async (item: ShoppingItem) => {
    if (!session) return;
    const nextBought = !item.is_bought;
    setShoppingItems((prev) =>
      prev.map((row) => (row.id === item.id ? { ...row, is_bought: nextBought } : row))
    );
    try {
      await toggleShoppingListItem(session.uid, item.id, nextBought);
    } catch (err) {
      setShoppingItems((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, is_bought: item.is_bought } : row))
      );
      showToast(err instanceof Error ? err.message : 'Could not update shopping item.');
    }
  };

  const handleDeleteShoppingItem = async (item: ShoppingItem) => {
    if (!session) return;
    setShoppingItems((prev) => prev.filter((row) => row.id !== item.id));
    try {
      await deleteShoppingListItem(session.uid, item.id);
    } catch (err) {
      setShoppingItems((prev) => [item, ...prev]);
      showToast(err instanceof Error ? err.message : 'Could not delete shopping item.');
    }
  };

  const handleExportExcel = () => {
    const escapeCsv = (value: string) => {
      const str = String(value ?? '');
      if (/[",\r\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const header = ['Name', 'Location', 'Quantity', 'Expiry Date'].join(',');
    const rows = allPantryItems.map((item) =>
      [
        escapeCsv(item.name),
        escapeCsv(formatLocationLabel(item.location)),
        escapeCsv(item.quantity_text),
        escapeCsv(item.expiry_date),
      ].join(',')
    );

    const csvContent = '\uFEFF' + [header, ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'pantryguard-items.csv';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    showToast('Exported pantryguard-items.csv');
  };

  const handleImportExcel = async (file: File) => {
    if (!session) return;
    try {
      const rawText = (await file.text()).replace(/^\uFEFF/, '');
      const parseCsvRows = (text: string): string[][] => {
        const result: string[][] = [];
        let row: string[] = [];
        let cell = '';
        let inQuotes = false;
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          if (inQuotes) {
            if (ch === '"' && text[i + 1] === '"') {
              cell += '"';
              i++;
            } else if (ch === '"') {
              inQuotes = false;
            } else {
              cell += ch;
            }
          } else if (ch === '"') {
            inQuotes = true;
          } else if (ch === ',') {
            row.push(cell.trim());
            cell = '';
          } else if (ch === '\r' || ch === '\n') {
            if (ch === '\r' && text[i + 1] === '\n') i++;
            row.push(cell.trim());
            if (row.some((c) => c !== '')) result.push(row);
            row = [];
            cell = '';
          } else {
            cell += ch;
          }
        }
        row.push(cell.trim());
        if (row.some((c) => c !== '')) result.push(row);
        return result;
      };

      const parseExpiryDate = (raw: string): string | null => {
        const v = raw.trim();
        if (FIELD_LIMITS.EXPIRY_DATE_PATTERN.test(v)) return v;
        const dmy = v.match(/^(\d{2})-(\d{2})-(\d{4})$/);
        if (dmy) {
          const iso = `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
          if (FIELD_LIMITS.EXPIRY_DATE_PATTERN.test(iso)) return iso;
        }
        return null;
      };

      const rows = parseCsvRows(rawText);
      if (rows.length < 2) {
        showToast('CSV file has no data rows.');
        return;
      }

      const headers = rows[0].map((h) => h.toLowerCase().trim());
      const nameIdx = headers.findIndex((h) => h === 'name' || h === 'item');
      const locIdx = headers.findIndex((h) => h === 'location' || h === 'category');
      const qtyIdx = headers.findIndex((h) => h === 'quantity' || h === 'qty');
      const expIdx = headers.findIndex((h) => h === 'expiry date' || h === 'expiry');

      if (nameIdx === -1 || expIdx === -1) {
        showToast('CSV must include Name and Expiry Date columns.');
        return;
      }

      let imported = 0;
      let skipped = 0;

      for (const r of rows.slice(1)) {
        const name = (r[nameIdx] ?? '').trim().slice(0, FIELD_LIMITS.NAME_MAX);
        const expiryDate = parseExpiryDate(r[expIdx] ?? '');
        if (!name || !expiryDate) {
          skipped++;
          continue;
        }
        const rawLoc = (locIdx >= 0 ? r[locIdx] ?? '' : '').trim().toLowerCase();
        const location = ['pantry', 'fridge', 'freezer', 'medicine'].includes(rawLoc)
          ? (rawLoc as 'pantry' | 'fridge' | 'freezer' | 'medicine')
          : 'pantry';
        const quantityText =
          (qtyIdx >= 0 ? r[qtyIdx] ?? '' : '').trim().slice(0, FIELD_LIMITS.QUANTITY_MAX) || '1';

        const created = await createPantryItem(session.uid, {
          name,
          location,
          quantity_text: quantityText,
          expiry_date: expiryDate,
        });
        setAllPantryItems((prev) => [created, ...prev]);
        imported++;
      }

      showToast(`Imported ${imported} items, skipped ${skipped} rows`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not import Excel CSV.');
    }
  };

  const handleResetAllData = async () => {
    if (!session) return;
    setLastUndo(null);
    await resetAllUserData(session.uid);
    setAllPantryItems([]);
    setShoppingItems([]);
    showToast('All pantry data has been reset');
  };

  const handleMarkItemByName = async (
    nameQuery: string,
    status: 'consumed' | 'wasted'
  ): Promise<PantryItem | null> => {
    const q = nameQuery.toLowerCase();
    const match =
      activeItems.find((item) => item.name.toLowerCase() === q) ||
      activeItems.find((item) => item.name.toLowerCase().includes(q));
    if (!match) return null;
    await handleMarkItem(match, status);
    return match;
  };

  if (!authReady) {
    return (
      <div className="min-h-screen w-full bg-light-surface-container-low flex items-center justify-center">
        <div className="w-12 h-12 rounded-xl bg-light-primary text-light-on-primary flex items-center justify-center shadow-sm animate-pulse">
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            eco
          </span>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <AuthView
        mode={authMode}
        onSwitchMode={(nextMode) => {
          setAuthMode(nextMode);
          setAuthError(null);
        }}
        onEmailAuth={handleEmailAuth}
        busy={authBusy}
        errorMessage={authError}
      />
    );
  }

  const usedBeforeExpiryPct = getSavedPercentage(stats.consumed, stats.wasted);
  const shoppingLeftCount = shoppingItems.filter((item) => !item.is_bought).length;

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onOpenAddModal={() => handleOpenAddModal()}
      session={session}
      trackedCount={activeItems.length}
      savedPct={usedBeforeExpiryPct}
      shoppingLeftCount={shoppingLeftCount}
    >
      {activeTab === 'home' && (
        <DashboardView
          items={activeItems}
          stats={stats}
          filter={filter}
          onChangeFilter={setFilter}
          onMarkItem={handleMarkItem}
          onAddToRestock={handleAddToRestock}
          onClearAllExpired={handleClearAllExpired}
          onOpenAddModal={handleOpenAddModal}
          loading={dataLoading}
        />
      )}

      {activeTab === 'shopping' && (
        <ShoppingListView
          items={shoppingItems}
          onAddItem={handleAddManualShoppingItem}
          onToggleItem={handleToggleShoppingItem}
          onDeleteItem={handleDeleteShoppingItem}
        />
      )}

      {activeTab === 'settings' && (
        <SettingsView
          session={session}
          onLogout={handleLogout}
          onExportExcel={handleExportExcel}
          onImportExcel={handleImportExcel}
          onResetAllData={handleResetAllData}
        />
      )}

      <AddItemModal
        open={addModalOpen}
        defaultLocation={addModalLocation}
        onClose={() => setAddModalOpen(false)}
        onSave={handleAddPantryItem}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-40 md:bottom-6 left-4 right-4 md:left-auto md:right-6 z-50 max-w-sm mx-auto md:mx-0 rounded-lg bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg md:px-gutter-xl py-gutter-md shadow-lg flex items-center justify-between gap-gutter-md md:gap-gutter-lg"
        >
          <span className="font-body text-body-md">{toast.message}</span>
          {toast.canUndo ? (
            <button
              type="button"
              onClick={() => void handleUndo()}
              className="font-body text-label-md text-light-inverse-primary hover:underline cursor-pointer shrink-0"
            >
              Undo
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="font-body text-label-md text-light-inverse-primary hover:underline cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          )}
        </div>
      )}
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PantryGuardApp />
    </ErrorBoundary>
  );
}
