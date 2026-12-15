import React, { useMemo, useState } from 'react';
import { FIELD_LIMITS, ShoppingItem } from '../types';
import { formatAddedAt } from '../utils/dateUtils';

interface ShoppingListViewProps {
  items: ShoppingItem[];
  onAddItem: (itemName: string) => Promise<void>;
  onToggleItem: (item: ShoppingItem) => Promise<void>;
  onDeleteItem: (item: ShoppingItem) => Promise<void>;
}

export const ShoppingListView: React.FC<ShoppingListViewProps> = ({
  items,
  onAddItem,
  onToggleItem,
  onDeleteItem,
}) => {
  const [inputText, setInputText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const leftToBuyCount = useMemo(
    () => items.filter((item) => !item.is_bought).length,
    [items]
  );

  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => {
      if (a.is_bought !== b.is_bought) return a.is_bought ? 1 : -1;
      return new Date(b.added_at).getTime() - new Date(a.added_at).getTime();
    });
  }, [items]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const cleanName = inputText.trim().slice(0, FIELD_LIMITS.NAME_MAX);
    if (!cleanName) return;

    setSubmitting(true);
    try {
      await onAddItem(cleanName);
      setInputText('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 w-full max-w-md md:max-w-4xl mx-auto md:mx-0 px-gutter-lg md:p-section pt-gutter-lg pb-28 md:pb-16 flex flex-col gap-gutter-lg md:gap-gutter-xl">
      {/* Desktop Header */}
      <header className="hidden md:flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg text-light-on-surface">
          Shopping List
        </h1>
        <p className="font-body text-body-lg text-light-on-surface-variant tabular-nums">
          {leftToBuyCount} {leftToBuyCount === 1 ? 'item' : 'items'} left to buy.
        </p>
      </header>

      {/* Add Item Form */}
      <form
        className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md md:p-gutter-lg shadow-sm flex items-center gap-gutter-sm md:gap-gutter-md"
        onSubmit={(e) => void handleSubmit(e)}
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          maxLength={FIELD_LIMITS.NAME_MAX}
          placeholder="Add item to shopping list..."
          aria-label="Add item to shopping list"
          className="flex-1 min-w-0 px-gutter-md md:px-gutter-lg py-gutter-sm md:py-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none"
        />
        <button
          type="submit"
          disabled={submitting || !inputText.trim()}
          className="shrink-0 inline-flex items-center justify-center gap-gutter-xs md:gap-gutter-sm px-gutter-lg md:px-gutter-xl py-gutter-sm md:py-gutter-md rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 transition-colors duration-state-change cursor-pointer min-h-[42px]"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            add
          </span>
          <span className="font-body text-label-lg whitespace-nowrap md:hidden">Add</span>
          <span className="font-body text-label-lg whitespace-nowrap hidden md:inline">
            Add Item
          </span>
        </button>
      </form>

      {/* Checklist */}
      {sortedItems.length === 0 ? (
        <section
          aria-label="Empty shopping list"
          className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-section text-center flex flex-col items-center gap-gutter-sm"
        >
          <span
            className="material-symbols-outlined text-headline-lg text-light-on-surface-variant"
            aria-hidden="true"
          >
            shopping_cart
          </span>
          <h2 className="font-headline text-title-lg text-light-on-surface">
            Your shopping list is empty
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Type an item above or tap Add to Restock on any pantry card.
          </p>
        </section>
      ) : (
        <section
          aria-label="Checklist"
          className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm md:gap-gutter-md items-stretch"
        >
          {sortedItems.map((item) => (
            <div
              key={item.id}
              className={`rounded-lg border border-light-outline-variant p-gutter-lg flex items-center justify-between gap-gutter-md transition-colors duration-state-change ${
                item.is_bought
                  ? 'bg-light-surface-container'
                  : 'bg-light-surface-container-lowest shadow-sm'
              }`}
            >
              <label className="flex items-center gap-gutter-md flex-1 min-w-0 cursor-pointer">
                <input
                  type="checkbox"
                  checked={item.is_bought}
                  onChange={() => void onToggleItem(item)}
                  className="w-6 h-6 rounded-sm border-light-outline text-light-primary focus:ring-light-primary shrink-0 cursor-pointer"
                />
                <div className="flex flex-col min-w-0">
                  <span
                    className={`font-headline text-title-md md:text-title-lg text-light-on-surface truncate ${
                      item.is_bought ? 'line-through opacity-75' : ''
                    }`}
                  >
                    {item.item_name}
                  </span>
                  <span className="font-body text-body-md text-light-on-surface-variant truncate">
                    {formatAddedAt(item.added_at)}
                  </span>
                </div>
              </label>

              <button
                type="button"
                onClick={() => void onDeleteItem(item)}
                aria-label={`Remove ${item.item_name}`}
                className="w-9 h-9 rounded-full text-light-on-surface-variant hover:text-status-red hover:bg-status-red-container flex items-center justify-center transition-colors duration-state-change cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
          ))}
        </section>
      )}
    </main>
  );
};
