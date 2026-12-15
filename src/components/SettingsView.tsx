import React, { useRef, useState } from 'react';
import { AuthSession } from '../types';

interface SettingsViewProps {
  session: AuthSession;
  onLogout: () => Promise<void>;
  onExportExcel: () => void;
  onImportExcel: (file: File) => Promise<void>;
  onResetAllData: () => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  session,
  onLogout,
  onExportExcel,
  onImportExcel,
  onResetAllData,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await onImportExcel(file);
  };

  const handleConfirmReset = async () => {
    setResetBusy(true);
    try {
      await onResetAllData();
      setConfirmResetOpen(false);
    } finally {
      setResetBusy(false);
    }
  };

  return (
    <main className="flex-1 w-full max-w-md md:max-w-4xl mx-auto md:mx-0 px-gutter-lg md:p-section pt-gutter-lg pb-28 md:pb-16 flex flex-col gap-gutter-xl">
      {/* Desktop Header */}
      <header className="hidden md:flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg text-light-on-surface">Settings</h1>
        <p className="font-body text-body-lg text-light-on-surface-variant">
          Manage your account and data backups.
        </p>
      </header>

      {/* Account Card */}
      <section
        aria-label="Account"
        className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg md:p-gutter-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-gutter-md md:gap-gutter-lg"
      >
        <div className="flex items-center gap-gutter-md min-w-0">
          <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-status-green-container text-on-status-green-container flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              person
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <span className="font-body text-label-sm md:text-label-md text-light-on-surface-variant">
              Signed in as
            </span>
            <p className="font-headline text-title-md md:text-title-lg text-light-on-surface break-all">
              {session.email}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void onLogout()}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-md bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            logout
          </span>
          <span className="font-body text-label-lg">Logout</span>
        </button>
      </section>

      {/* Backup & Data */}
      <section aria-label="Backup and Data" className="flex flex-col gap-gutter-sm md:gap-gutter-md">
        <h2 className="font-headline text-title-md md:text-title-lg text-light-on-surface px-gutter-xs md:px-0">
          Backup &amp; Data
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm md:gap-gutter-lg items-stretch">
          <button
            type="button"
            onClick={onExportExcel}
            className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg md:p-gutter-xl shadow-sm hover:border-light-primary flex items-center justify-between gap-gutter-md text-left cursor-pointer transition-colors duration-state-change"
          >
            <div className="flex items-center gap-gutter-md">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-md bg-status-green-container text-on-status-green-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-lg md:text-headline-md" aria-hidden="true">
                  download
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-title-md md:text-title-lg text-light-on-surface">
                  Export Excel
                </span>
                <span className="font-body text-body-md text-light-on-surface-variant">
                  Download pantryguard-items.csv
                </span>
              </div>
            </div>
            <span className="material-symbols-outlined text-light-on-surface-variant" aria-hidden="true">
              chevron_right
            </span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg md:p-gutter-xl shadow-sm hover:border-light-primary flex items-center justify-between gap-gutter-md text-left cursor-pointer transition-colors duration-state-change"
          >
            <div className="flex items-center gap-gutter-md">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-md bg-light-surface-container text-light-on-surface flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-lg md:text-headline-md" aria-hidden="true">
                  upload
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-title-md md:text-title-lg text-light-on-surface">
                  Import Excel
                </span>
                <span className="font-body text-body-md text-light-on-surface-variant">
                  Add items from a .csv file
                </span>
              </div>
            </div>
            <span className="material-symbols-outlined text-light-on-surface-variant" aria-hidden="true">
              chevron_right
            </span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => void handleFileChange(e)}
          />
        </div>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          Columns: Name, Location, Quantity, Expiry Date (YYYY-MM-DD or DD-MM-YYYY)
        </p>
      </section>

      {/* Danger Zone */}
      <section
        aria-label="Danger Zone"
        className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col md:flex-row md:items-center justify-between gap-gutter-md md:gap-gutter-lg"
      >
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-title-md md:text-title-lg text-status-red">
            Reset All Data
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Permanently clear your pantry items, stats, and shopping list.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmResetOpen(true)}
          className="w-full md:w-auto shrink-0 inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-md bg-light-error text-light-on-error shadow-sm hover:opacity-90 active:scale-95 transition-colors duration-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            delete_forever
          </span>
          <span className="font-body text-label-lg whitespace-nowrap">Reset All Data</span>
        </button>
      </section>

      {/* Reset Confirmation Dialog */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/50 flex items-center justify-center p-gutter-lg"
          onClick={(e) => {
            if (e.target === e.currentTarget && !resetBusy) setConfirmResetOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-confirm-title"
            className="w-full max-w-md rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl shadow-xl flex flex-col gap-gutter-lg"
          >
            <div className="flex items-start gap-gutter-md">
              <div className="w-11 h-11 rounded-full bg-status-red-container text-on-status-red-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  warning
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <h3
                  id="reset-confirm-title"
                  className="font-headline text-title-lg text-light-on-surface"
                >
                  Reset all pantry data?
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  This will remove every tracked item, clear your shopping list, and reset Consumed and Wasted counters to zero.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-gutter-sm">
              <button
                type="button"
                disabled={resetBusy}
                onClick={() => setConfirmResetOpen(false)}
                className="px-gutter-lg py-gutter-sm rounded-md bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container cursor-pointer"
              >
                <span className="font-body text-label-lg">Cancel</span>
              </button>
              <button
                type="button"
                disabled={resetBusy}
                onClick={() => void handleConfirmReset()}
                className="px-gutter-lg py-gutter-sm rounded-md bg-light-error text-light-on-error hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                <span className="font-body text-label-lg">
                  {resetBusy ? 'Resetting...' : 'Reset Data'}
                </span>
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
};
