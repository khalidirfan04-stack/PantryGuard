import React, { useMemo, useState } from 'react';
import { DashboardFilter, PantryItem, PantryLocation, UserStats } from '../types';
import {
  formatDaysLeftLabel,
  formatExpiryDate,
  formatLocationLabel,
  getDaysLeft,
  getExpiryTier,
  getSavedPercentage,
} from '../utils/dateUtils';

interface DashboardViewProps {
  items: PantryItem[];
  stats: UserStats;
  filter: DashboardFilter;
  onChangeFilter: (filter: DashboardFilter) => void;
  onMarkItem: (item: PantryItem, status: 'consumed' | 'wasted') => Promise<void>;
  onAddToRestock: (item: PantryItem) => Promise<void>;
  onClearAllExpired: (expiredIds: string[]) => Promise<void>;
  onOpenAddModal: (defaultLocation?: PantryLocation) => void;
  loading: boolean;
}

const FILTERS: Array<{ id: DashboardFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'fridge', label: 'Fridge' },
  { id: 'freezer', label: 'Freezer' },
  { id: 'pantry', label: 'Pantry' },
  { id: 'medicine', label: 'Medicine' },
];

const EMPTY_TAB_MESSAGES: Record<DashboardFilter, { title: string; subtitle: string }> = {
  all: {
    title: 'No pantry items yet',
    subtitle: 'Add your first fridge, freezer, pantry, or medicine item to start tracking expiry dates.',
  },
  fridge: {
    title: 'No fridge items yet',
    subtitle: 'Add milk, dairy, produce, or leftovers stored in your fridge.',
  },
  freezer: {
    title: 'No freezer items yet',
    subtitle: 'Add frozen meals, meats, or vegetables stored in your freezer.',
  },
  pantry: {
    title: 'No pantry items yet',
    subtitle: 'Add dry goods, sauces, grains, or canned items from your pantry.',
  },
  medicine: {
    title: 'No medicine items yet',
    subtitle: 'Add prescriptions, vitamins, or first-aid supplies to track expiry dates.',
  },
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  items,
  stats,
  filter,
  onChangeFilter,
  onMarkItem,
  onAddToRestock,
  onClearAllExpired,
  onOpenAddModal,
  loading,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [clearingExpired, setClearingExpired] = useState(false);

  const usedBeforeExpiryPct = getSavedPercentage(stats.consumed, stats.wasted);

  const sortedItems = useMemo(() => {
    return [...items]
      .map((item) => ({ item, daysLeft: getDaysLeft(item.expiry_date) }))
      .sort((a, b) => a.daysLeft - b.daysLeft || a.item.name.localeCompare(b.item.name));
  }, [items]);

  const expiredItems = useMemo(
    () => sortedItems.filter((entry) => entry.daysLeft < 0),
    [sortedItems]
  );

  const urgentOrExpiringSoon = useMemo(
    () => sortedItems.filter((entry) => entry.daysLeft <= 5),
    [sortedItems]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedItems.filter(({ item }) => {
      const matchesLocation = filter === 'all' || item.location === filter;
      const matchesSearch = !q || item.name.toLowerCase().includes(q);
      return matchesLocation && matchesSearch;
    });
  }, [sortedItems, filter, searchQuery]);

  const alertSummary = useMemo(() => {
    if (urgentOrExpiringSoon.length === 0) {
      return {
        urgent: false,
        title: 'All items look fresh',
        subtitle: 'No tracked items are expired or expiring within the next 5 days.',
      };
    }
    const topTwo = urgentOrExpiringSoon.slice(0, 2).map(({ item, daysLeft }) => {
      const tier = getExpiryTier(daysLeft);
      const tierText = tier === 'red' ? 'Red' : 'Amber';
      const whenText =
        daysLeft < 0
          ? `expired ${Math.abs(daysLeft)}d ago`
          : daysLeft === 0
          ? 'expires today'
          : `expires in ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'}`;
      return `${item.name} ${whenText} (${tierText})`;
    });
    const extraCount = urgentOrExpiringSoon.length - topTwo.length;
    const suffix = extraCount > 0 ? `, plus ${extraCount} more.` : '.';
    return {
      urgent: true,
      title: `${urgentOrExpiringSoon.length} ${
        urgentOrExpiringSoon.length === 1 ? 'item needs' : 'items need'
      } attention`,
      subtitle: `${topTwo.join(' and ')}${suffix}`,
    };
  }, [urgentOrExpiringSoon]);

  const handleConfirmClearExpired = async () => {
    setClearingExpired(true);
    try {
      await onClearAllExpired(expiredItems.map((entry) => entry.item.id));
      setConfirmClearOpen(false);
    } finally {
      setClearingExpired(false);
    }
  };

  const emptyMeta = EMPTY_TAB_MESSAGES[filter];
  const defaultAddLocation: PantryLocation = filter === 'all' ? 'fridge' : filter;

  return (
    <main className="flex-1 w-full max-w-md md:max-w-6xl mx-auto md:mx-0 px-gutter-lg md:p-section pt-gutter-lg pb-32 md:pb-24 flex flex-col gap-gutter-lg md:gap-gutter-xl">
      {/* Desktop Header */}
      <header className="hidden md:flex items-center justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Home / Dashboard
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant">
            Items sorted by expiring soonest.
          </p>
        </div>
      </header>

      {/* Expiry Alert Banner */}
      <section
        aria-label="Expiry alert"
        className={`rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md md:gap-gutter-lg ${
          alertSummary.urgent
            ? 'bg-status-red-container text-on-status-red-container'
            : 'bg-status-green-container text-on-status-green-container'
        }`}
      >
        <div className="flex items-center gap-gutter-md">
          <div
            className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center shrink-0 ${
              alertSummary.urgent
                ? 'bg-status-red text-on-status-red'
                : 'bg-status-green text-on-status-green'
            }`}
          >
            <span
              className="material-symbols-outlined text-title-lg md:text-headline-md"
              aria-hidden="true"
            >
              {alertSummary.urgent ? 'notifications_active' : 'verified'}
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-title-md md:text-title-lg">
              {alertSummary.title}
            </h2>
            <p className="font-body text-body-md">{alertSummary.subtitle}</p>
          </div>
        </div>

        {expiredItems.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="shrink-0 inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-md bg-status-red text-on-status-red shadow-sm hover:opacity-90 transition-opacity duration-state-change cursor-pointer min-h-[40px]"
          >
            <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
              delete_sweep
            </span>
            <span className="font-body text-label-md whitespace-nowrap">
              Clear All Expired ({expiredItems.length})
            </span>
          </button>
        )}
      </section>

      {/* Top Stats Cards */}
      <section
        aria-label="Usage stats"
        className="grid grid-cols-3 gap-gutter-sm md:gap-gutter-lg items-stretch"
      >
        <article className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md md:p-gutter-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-gutter-xs md:gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-body text-label-sm md:text-label-md text-light-on-surface-variant">
              Consumed
            </span>
            <p className="font-headline text-headline-md md:text-display-lg text-light-primary tabular-nums">
              {stats.consumed}
            </p>
          </div>
          <div className="hidden md:flex w-12 h-12 rounded-full bg-status-green-container text-on-status-green-container items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              check_circle
            </span>
          </div>
        </article>

        <article className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md md:p-gutter-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-gutter-xs md:gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-body text-label-sm md:text-label-md text-light-on-surface-variant">
              Wasted
            </span>
            <p className="font-headline text-headline-md md:text-display-lg text-status-red tabular-nums">
              {stats.wasted}
            </p>
          </div>
          <div className="hidden md:flex w-12 h-12 rounded-full bg-status-red-container text-on-status-red-container items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              delete
            </span>
          </div>
        </article>

        <article className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md md:p-gutter-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-gutter-xs md:gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-body text-label-sm md:text-label-md text-light-on-surface-variant">
              Used Before Expiry %
            </span>
            <p className="font-headline text-headline-md md:text-display-lg text-light-primary tabular-nums">
              {usedBeforeExpiryPct}%
            </p>
          </div>
          <div className="hidden md:flex w-12 h-12 rounded-full bg-status-green-container text-on-status-green-container items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              eco
            </span>
          </div>
        </article>
      </section>

      {/* Filter Tabs + Search Bar */}
      <section aria-label="Filter and search items" className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div
          role="tablist"
          aria-label="Location filters"
          className="flex items-center md:flex-wrap gap-gutter-sm overflow-x-auto pb-gutter-xs md:pb-0"
        >
          {FILTERS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeFilter(tab.id)}
                className={`shrink-0 px-gutter-lg md:px-gutter-xl py-gutter-sm rounded-full transition-colors duration-state-change cursor-pointer ${
                  active
                    ? 'bg-light-primary text-light-on-primary shadow-sm'
                    : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container'
                }`}
              >
                <span className="font-body text-label-md md:text-label-lg whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative flex items-center w-full md:w-72 shrink-0">
          <span
            className="material-symbols-outlined absolute left-gutter-md text-light-on-surface-variant text-title-lg pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search items..."
            aria-label="Search pantry items"
            className="w-full pl-11 pr-gutter-lg py-gutter-sm rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none"
          />
        </div>
      </section>

      {/* Mobile Section Title */}
      <div className="flex md:hidden items-center justify-between">
        <h2 className="font-headline text-title-lg text-light-on-surface">Expiring Soonest</h2>
        <span className="font-body text-label-sm text-light-on-surface-variant">
          Sorted by date
        </span>
      </div>

      {/* Item Cards Grid */}
      {loading ? (
        <section
          aria-label="Loading pantry items"
          className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md md:gap-gutter-lg"
        >
          {[1, 2, 3, 4].map((skeleton) => (
            <div
              key={skeleton}
              className="h-44 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg md:p-gutter-xl animate-pulse"
            />
          ))}
        </section>
      ) : filteredItems.length === 0 ? (
        <section
          aria-label="Empty pantry"
          className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-section text-center flex flex-col items-center gap-gutter-md"
        >
          <div className="w-12 h-12 rounded-full bg-light-surface-container text-light-on-surface-variant flex items-center justify-center">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              inventory_2
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs max-w-md">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              {searchQuery.trim()
                ? `No items match "${searchQuery.trim()}"`
                : emptyMeta.title}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {searchQuery.trim()
                ? 'Try a different search term or switch location tabs.'
                : emptyMeta.subtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
            {searchQuery.trim() && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="inline-flex items-center gap-gutter-xs px-gutter-xl py-gutter-md rounded-md bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container cursor-pointer"
              >
                <span className="font-body text-label-lg">Clear Search</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenAddModal(defaultAddLocation)}
              className="inline-flex items-center gap-gutter-xs px-gutter-xl py-gutter-md rounded-md bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
              <span className="font-body text-label-lg">Add Item</span>
            </button>
          </div>
        </section>
      ) : (
        <section
          aria-label="Pantry items"
          className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md md:gap-gutter-lg items-stretch"
        >
          {filteredItems.map(({ item, daysLeft }) => {
            const tier = getExpiryTier(daysLeft);
            const badgeClass =
              tier === 'red'
                ? 'bg-status-red-container text-on-status-red-container'
                : tier === 'amber'
                ? 'bg-status-amber-container text-on-status-amber-container'
                : 'bg-status-green-container text-on-status-green-container';
            const badgeIcon =
              tier === 'red' ? 'error' : tier === 'amber' ? 'schedule' : 'check_circle';

            return (
              <article
                key={item.id}
                className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg md:p-gutter-xl shadow-sm flex flex-col justify-between gap-gutter-md"
              >
                <div className="flex flex-col gap-gutter-md">
                  <header className="flex items-start justify-between gap-gutter-md">
                    <div className="flex flex-col gap-gutter-xs min-w-0">
                      <h3 className="font-headline text-title-lg md:text-headline-md text-light-on-surface truncate">
                        {item.name}
                      </h3>
                      <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant">
                        {formatLocationLabel(item.location)} · {item.quantity_text}
                      </p>
                    </div>
                    <span
                      role="status"
                      className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full shrink-0 ${badgeClass}`}
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        {badgeIcon}
                      </span>
                      <span className="font-body text-label-sm md:text-label-md tabular-nums whitespace-nowrap">
                        {formatDaysLeftLabel(daysLeft)}
                      </span>
                    </span>
                  </header>

                  <div className="flex items-center gap-gutter-xs text-light-on-surface-variant">
                    <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                      event
                    </span>
                    <p className="font-body text-body-md tabular-nums">
                      Expires {formatExpiryDate(item.expiry_date)}
                    </p>
                  </div>
                </div>

                <footer className="flex flex-wrap items-center gap-3 pt-gutter-sm md:pt-gutter-md border-t border-light-outline-variant">
                  <button
                    type="button"
                    onClick={() => void onMarkItem(item, 'consumed')}
                    className="inline-flex items-center justify-center gap-gutter-xs px-gutter-sm md:px-gutter-md py-gutter-sm rounded-md bg-status-green-container text-on-status-green-container hover:opacity-90 transition-opacity duration-state-change cursor-pointer min-h-[40px]"
                  >
                    <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                      check_circle
                    </span>
                    <span className="font-body text-label-sm md:text-label-md whitespace-nowrap">
                      Consumed
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void onMarkItem(item, 'wasted')}
                    className="inline-flex items-center justify-center gap-gutter-xs px-gutter-sm md:px-gutter-md py-gutter-sm rounded-md bg-status-red-container text-on-status-red-container hover:opacity-90 transition-opacity duration-state-change cursor-pointer min-h-[40px]"
                  >
                    <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                      delete
                    </span>
                    <span className="font-body text-label-sm md:text-label-md whitespace-nowrap">
                      Wasted
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void onAddToRestock(item)}
                    className="inline-flex items-center justify-center gap-gutter-xs px-gutter-sm md:px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container transition-colors duration-state-change cursor-pointer min-h-[40px]"
                  >
                    <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                      add_shopping_cart
                    </span>
                    <span className="font-body text-label-sm md:text-label-md whitespace-nowrap">
                      Add to Restock
                    </span>
                  </button>
                </footer>
              </article>
            );
          })}
        </section>
      )}

      {/* Clear All Expired Confirmation Dialog */}
      {confirmClearOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/50 flex items-center justify-center p-gutter-lg"
          onClick={(e) => {
            if (e.target === e.currentTarget && !clearingExpired) setConfirmClearOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="clear-expired-title"
            className="w-full max-w-md rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl shadow-xl flex flex-col gap-gutter-lg"
          >
            <div className="flex items-start gap-gutter-md">
              <div className="w-11 h-11 rounded-full bg-status-red-container text-on-status-red-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  delete_sweep
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <h3
                  id="clear-expired-title"
                  className="font-headline text-title-lg text-light-on-surface"
                >
                  Clear {expiredItems.length} expired {expiredItems.length === 1 ? 'item' : 'items'}?
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  This will mark all expired active items as wasted and remove them from your active dashboard.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-gutter-sm">
              <button
                type="button"
                disabled={clearingExpired}
                onClick={() => setConfirmClearOpen(false)}
                className="px-gutter-lg py-gutter-sm rounded-md bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container cursor-pointer"
              >
                <span className="font-body text-label-lg">Cancel</span>
              </button>
              <button
                type="button"
                disabled={clearingExpired}
                onClick={() => void handleConfirmClearExpired()}
                className="px-gutter-lg py-gutter-sm rounded-md bg-status-red text-on-status-red hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                <span className="font-body text-label-lg">
                  {clearingExpired ? 'Clearing...' : 'Clear All Expired'}
                </span>
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
};
