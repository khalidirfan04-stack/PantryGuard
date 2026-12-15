import { PantryLocation } from '../types';

export function getTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToIso(baseIso: string, days: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addMonthsToIso(baseIso: string, months: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  const targetDay = date.getDate();
  date.setMonth(date.getMonth() + months);
  if (date.getDate() < targetDay) {
    date.setDate(0);
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDaysLeft(expiryDate: string): number {
  const todayIso = getTodayIso();
  const [ty, tm, td] = todayIso.split('-').map(Number);
  const [ey, em, ed] = expiryDate.split('-').map(Number);
  const todayUtc = Date.UTC(ty, (tm || 1) - 1, td || 1);
  const expiryUtc = Date.UTC(ey, (em || 1) - 1, ed || 1);
  return Math.round((expiryUtc - todayUtc) / 86_400_000);
}

export function formatExpiryDate(expiryDate: string): string {
  const [y, m, d] = expiryDate.split('-').map(Number);
  if (!y || !m || !d) return expiryDate;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatAddedAt(isoDateTime: string): string {
  const date = new Date(isoDateTime);
  if (Number.isNaN(date.getTime())) return 'Recently added';
  return `Added ${date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })}`;
}

export type ExpiryTier = 'red' | 'amber' | 'green';

// Red = expired (before today), Amber = expires today or within 5 days, Green = more than 5 days left
export function getExpiryTier(daysLeft: number): ExpiryTier {
  if (daysLeft < 0) return 'red';
  if (daysLeft <= 5) return 'amber';
  return 'green';
}

export function formatDaysLeftLabel(daysLeft: number): string {
  if (daysLeft < 0) {
    const abs = Math.abs(daysLeft);
    return abs === 1 ? 'Expired 1 day ago' : `Expired ${abs} days ago`;
  }
  if (daysLeft === 0) return 'Expires today';
  if (daysLeft === 1) return '1 day left';
  return `${daysLeft} days left`;
}

export function getSavedPercentage(consumed: number, wasted: number): number {
  const total = consumed + wasted;
  if (total <= 0) return 0;
  return Math.round((consumed / total) * 100);
}

export function formatLocationLabel(location: PantryLocation | string): string {
  switch (location.toLowerCase()) {
    case 'fridge':
      return 'Fridge';
    case 'freezer':
      return 'Freezer';
    case 'pantry':
      return 'Pantry';
    case 'medicine':
      return 'Medicine';
    default:
      return 'Pantry';
  }
}

export function normalizeLocation(location: string): PantryLocation {
  const lower = location.trim().toLowerCase();
  if (lower === 'fridge' || lower === 'freezer' || lower === 'pantry' || lower === 'medicine') {
    return lower;
  }
  return 'pantry';
}
