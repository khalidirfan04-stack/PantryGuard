import React, { useEffect, useState } from 'react';
import { FIELD_LIMITS, LOCATION_OPTIONS, PantryLocation } from '../types';
import { addDaysToIso, addMonthsToIso, getTodayIso } from '../utils/dateUtils';

interface AddItemModalProps {
  open: boolean;
  defaultLocation?: PantryLocation;
  onClose: () => void;
  onSave: (input: {
    name: string;
    location: PantryLocation;
    expiry_date: string;
    quantity_text: string;
  }) => Promise<void>;
}

interface DatePreset {
  id: string;
  label: string;
  computeIso: (todayIso: string) => string;
}

const DATE_PRESETS: DatePreset[] = [
  { id: '+3d', label: '+3d', computeIso: (t) => addDaysToIso(t, 3) },
  { id: '+7d', label: '+7d', computeIso: (t) => addDaysToIso(t, 7) },
  { id: '+14d', label: '+14d', computeIso: (t) => addDaysToIso(t, 14) },
  { id: '+30d', label: '+30d', computeIso: (t) => addDaysToIso(t, 30) },
  { id: '+6m', label: '+6m', computeIso: (t) => addMonthsToIso(t, 6) },
];

export const AddItemModal: React.FC<AddItemModalProps> = ({
  open,
  defaultLocation = 'fridge',
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [location, setLocation] = useState<PantryLocation>(defaultLocation);
  const [expiryDate, setExpiryDate] = useState(() => addDaysToIso(getTodayIso(), 7));
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>('+7d');
  const [quantity, setQuantity] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName('');
      setLocation(defaultLocation);
      setExpiryDate(addDaysToIso(getTodayIso(), 7));
      setSelectedPresetId('+7d');
      setQuantity('');
      setSaving(false);
    }
  }, [open, defaultLocation]);

  if (!open) return null;

  const handlePresetClick = (preset: DatePreset) => {
    setExpiryDate(preset.computeIso(getTodayIso()));
    setSelectedPresetId(preset.id);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const cleanName = name.trim().slice(0, FIELD_LIMITS.NAME_MAX);
    if (!cleanName) return;
    const cleanQty = (quantity.trim() || '1 pc').slice(0, FIELD_LIMITS.QUANTITY_MAX);

    setSaving(true);
    try {
      await onSave({
        name: cleanName,
        location,
        expiry_date: expiryDate,
        quantity_text: cleanQty,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-light-scrim/50 flex items-end md:items-center justify-center p-gutter-md md:p-gutter-xl"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-item-modal-title"
        className="w-full max-w-md md:max-w-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl md:p-section shadow-xl flex flex-col gap-gutter-lg"
      >
        <header className="flex items-center justify-between gap-gutter-md">
          <h2
            id="add-item-modal-title"
            className="font-headline text-headline-md md:text-headline-lg text-light-on-surface"
          >
            Add Item
          </h2>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close popup"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <form className="flex flex-col gap-gutter-lg" onSubmit={(e) => void handleSubmit(e)}>
          {/* Item Name */}
          <label className="flex flex-col gap-gutter-xs w-full">
            <span className="font-body text-label-md text-light-on-surface">
              Item Name
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Fresh Spinach, Milk, Dahi"
              maxLength={FIELD_LIMITS.NAME_MAX}
              required
              autoFocus
              className="w-full px-gutter-lg py-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none"
            />
          </label>

          {/* Location */}
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-body text-label-md text-light-on-surface">
              Location
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
              {LOCATION_OPTIONS.map((loc) => {
                const active = location === loc.id;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => setLocation(loc.id)}
                    className={`flex items-center justify-center gap-gutter-xs py-gutter-md px-gutter-sm rounded-md transition-colors duration-state-change cursor-pointer ${
                      active
                        ? 'bg-light-primary text-light-on-primary shadow-sm'
                        : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                      {loc.icon}
                    </span>
                    <span className="font-body text-label-md whitespace-nowrap">{loc.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Presets + Expiry Date */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-body text-label-md text-light-on-surface">
              Expiry Date
            </span>
            <div className="grid grid-cols-5 gap-gutter-xs sm:gap-gutter-sm">
              {DATE_PRESETS.map((preset) => {
                const active = selectedPresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetClick(preset)}
                    className={`py-gutter-sm rounded-full transition-colors duration-state-change cursor-pointer ${
                      active
                        ? 'bg-status-green-container text-on-status-green-container border border-light-primary'
                        : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container'
                    }`}
                  >
                    <span className="font-body text-label-md tabular-nums">
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <input
              type="date"
              aria-label="Expiry Date"
              value={expiryDate}
              onChange={(e) => {
                setExpiryDate(e.target.value);
                setSelectedPresetId(null);
              }}
              required
              className="w-full px-gutter-lg py-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-lg text-light-on-surface tabular-nums focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none"
            />
          </div>

          {/* Quantity */}
          <label className="flex flex-col gap-gutter-xs w-full">
            <span className="font-body text-label-md text-light-on-surface">
              Quantity
            </span>
            <input
              type="text"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="e.g., 1 carton, 2 jars, 250 g"
              maxLength={FIELD_LIMITS.QUANTITY_MAX}
              className="w-full px-gutter-lg py-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none"
            />
          </label>

          {/* Save Button */}
          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-lg rounded-md bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container disabled:opacity-60 active:scale-95 transition-colors duration-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              check
            </span>
            <span className="font-body text-title-md">
              {saving ? 'Saving...' : 'Save Item'}
            </span>
          </button>
        </form>
      </section>
    </div>
  );
};
