export type PantryLocation = 'fridge' | 'freezer' | 'pantry' | 'medicine';

export type PantryItemStatus = 'active' | 'consumed' | 'wasted';

export type DashboardFilter = 'all' | PantryLocation;

export type AppTab = 'home' | 'shopping' | 'settings';

export type AuthMode = 'login' | 'signup';

export interface PantryItem {
  id: string;
  user_id: string;
  name: string;
  location: PantryLocation;
  quantity_text: string;
  expiry_date: string; // YYYY-MM-DD
  status: PantryItemStatus;
  created_at: string;
}

export interface ShoppingItem {
  id: string;
  user_id: string;
  item_name: string;
  is_bought: boolean;
  added_at: string;
}

export interface UserStats {
  consumed: number;
  wasted: number;
}

export interface UndoRecord {
  item: PantryItem;
  action: 'consumed' | 'wasted';
}

export interface AuthSession {
  uid: string;
  displayName: string;
  email: string;
}

export interface AiActionChip {
  label: string;
  prompt: string;
  variant?: 'green' | 'neutral';
}

export interface AiMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  chips?: AiActionChip[];
}

export const LOCATION_OPTIONS: Array<{
  id: PantryLocation;
  label: string;
  icon: string;
}> = [
  { id: 'fridge', label: 'Fridge', icon: 'kitchen' },
  { id: 'freezer', label: 'Freezer', icon: 'ac_unit' },
  { id: 'pantry', label: 'Pantry', icon: 'inventory_2' },
  { id: 'medicine', label: 'Medicine', icon: 'medication' },
];

export const FIELD_LIMITS = {
  NAME_MIN: 1,
  NAME_MAX: 80,
  QUANTITY_MIN: 1,
  QUANTITY_MAX: 60,
  EXPIRY_DATE_PATTERN: /^\d{4}-\d{2}-\d{2}$/,
} as const;
