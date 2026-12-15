import React from 'react';
import { AppTab, AuthSession } from '../types';

interface AppShellProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenAddModal: () => void;
  session: AuthSession;
  trackedCount: number;
  savedPct: number;
  shoppingLeftCount: number;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onSelectTab,
  onOpenAddModal,
  session,
  trackedCount,
  savedPct,
  shoppingLeftCount,
  children,
}) => {
  const mobileHeader = () => {
    if (activeTab === 'shopping') {
      return (
        <header className="md:hidden sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-10 h-10 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                shopping_cart
              </span>
            </div>
            <div className="flex flex-col">
              <h1 className="font-headline text-title-lg text-light-on-surface">Shopping List</h1>
              <p className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
                {shoppingLeftCount} {shoppingLeftCount === 1 ? 'item' : 'items'} to buy
              </p>
            </div>
          </div>
        </header>
      );
    }

    if (activeTab === 'settings') {
      return (
        <header className="md:hidden sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-lg py-gutter-md flex items-center gap-gutter-sm">
          <div className="w-10 h-10 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shadow-sm">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              settings
            </span>
          </div>
          <h1 className="font-headline text-title-lg text-light-on-surface">Settings</h1>
        </header>
      );
    }

    return (
      <header className="md:hidden sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <div className="w-10 h-10 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shadow-sm">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              eco
            </span>
          </div>
          <div className="flex flex-col">
            <h1 className="font-headline text-title-lg text-light-on-surface">PantryGuard</h1>
            <p className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
              {trackedCount} {trackedCount === 1 ? 'item' : 'items'} tracked
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-status-green-container text-on-status-green-container">
          <span className="font-body text-label-sm tabular-nums">{savedPct}% Used</span>
        </span>
      </header>
    );
  };

  return (
    <div className="min-h-screen w-full bg-light-surface-container-low flex flex-col md:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 min-h-screen bg-light-surface-container-lowest border-r border-light-outline-variant p-gutter-xl flex-col justify-between sticky top-0 h-screen">
        <div className="flex flex-col gap-gutter-xl">
          {/* Brand */}
          <div className="flex items-center gap-gutter-md">
            <div className="w-11 h-11 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                eco
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-light-on-surface">
                PantryGuard
              </span>
              <span className="font-body text-label-sm text-light-on-surface-variant">
                Expiry Tracker
              </span>
            </div>
          </div>

          {/* Primary Add CTA */}
          <button
            type="button"
            onClick={onOpenAddModal}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              add
            </span>
            <span className="font-body text-label-lg whitespace-nowrap">Add Item</span>
          </button>

          {/* Sidebar Links */}
          <nav aria-label="Main navigation" className="flex flex-col gap-gutter-xs">
            <button
              type="button"
              onClick={() => onSelectTab('home')}
              aria-current={activeTab === 'home' ? 'page' : undefined}
              className={`w-full flex items-center gap-gutter-md px-gutter-lg py-gutter-md rounded-md transition-colors duration-state-change cursor-pointer text-left ${
                activeTab === 'home'
                  ? 'bg-status-green-container text-on-status-green-container'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
              }`}
            >
              <span
                className={`material-symbols-outlined text-title-lg ${
                  activeTab === 'home' ? 'material-symbols-filled' : ''
                }`}
                aria-hidden="true"
              >
                home
              </span>
              <span className="font-body text-label-lg whitespace-nowrap">Home</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('shopping')}
              aria-current={activeTab === 'shopping' ? 'page' : undefined}
              className={`w-full flex items-center gap-gutter-md px-gutter-lg py-gutter-md rounded-md transition-colors duration-state-change cursor-pointer text-left ${
                activeTab === 'shopping'
                  ? 'bg-status-green-container text-on-status-green-container'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
              }`}
            >
              <span
                className={`material-symbols-outlined text-title-lg ${
                  activeTab === 'shopping' ? 'material-symbols-filled' : ''
                }`}
                aria-hidden="true"
              >
                shopping_cart
              </span>
              <span className="font-body text-label-lg whitespace-nowrap">Shopping List</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('settings')}
              aria-current={activeTab === 'settings' ? 'page' : undefined}
              className={`w-full flex items-center gap-gutter-md px-gutter-lg py-gutter-md rounded-md transition-colors duration-state-change cursor-pointer text-left ${
                activeTab === 'settings'
                  ? 'bg-status-green-container text-on-status-green-container'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
              }`}
            >
              <span
                className={`material-symbols-outlined text-title-lg ${
                  activeTab === 'settings' ? 'material-symbols-filled' : ''
                }`}
                aria-hidden="true"
              >
                settings
              </span>
              <span className="font-body text-label-lg whitespace-nowrap">Settings</span>
            </button>
          </nav>
        </div>

        {/* User Footer */}
        <div className="pt-gutter-lg border-t border-light-outline-variant flex items-center gap-gutter-sm">
          <div className="w-9 h-9 rounded-full bg-status-green-container text-on-status-green-container flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              person
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-body text-label-md text-light-on-surface truncate">
              {session.displayName}
            </span>
            <span className="font-body text-label-sm text-light-on-surface-variant truncate">
              {session.email}
            </span>
          </div>
        </div>
      </aside>

      {/* Mobile Top App Bar */}
      {mobileHeader()}

      {/* Main Content Viewport */}
      <div className="flex-1 min-w-0">{children}</div>

      {/* Mobile Floating + Add Button on Home */}
      {activeTab === 'home' && (
        <button
          type="button"
          onClick={onOpenAddModal}
          className="md:hidden fixed bottom-24 right-4 z-40 inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary shadow-lg hover:bg-light-primary-container active:scale-95 transition-colors duration-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            add
          </span>
          <span className="font-body text-label-lg">Add</span>
        </button>
      )}

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Primary navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-gutter-lg py-gutter-sm"
      >
        <div className="max-w-md mx-auto grid grid-cols-3 gap-gutter-sm">
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            aria-current={activeTab === 'home' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs rounded-md cursor-pointer ${
              activeTab === 'home'
                ? 'text-light-primary bg-light-surface-container-low'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <span
              className={`material-symbols-outlined text-title-lg ${
                activeTab === 'home' ? 'material-symbols-filled' : ''
              }`}
              aria-hidden="true"
            >
              home
            </span>
            <span className="font-body text-label-sm">Home</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('shopping')}
            aria-current={activeTab === 'shopping' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs rounded-md cursor-pointer ${
              activeTab === 'shopping'
                ? 'text-light-primary bg-light-surface-container-low'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <span
              className={`material-symbols-outlined text-title-lg ${
                activeTab === 'shopping' ? 'material-symbols-filled' : ''
              }`}
              aria-hidden="true"
            >
              shopping_cart
            </span>
            <span className="font-body text-label-sm">Shopping</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('settings')}
            aria-current={activeTab === 'settings' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs rounded-md cursor-pointer ${
              activeTab === 'settings'
                ? 'text-light-primary bg-light-surface-container-low'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <span
              className={`material-symbols-outlined text-title-lg ${
                activeTab === 'settings' ? 'material-symbols-filled' : ''
              }`}
              aria-hidden="true"
            >
              settings
            </span>
            <span className="font-body text-label-sm">Settings</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
