import { supabase } from '../supabase';
import {
  FIELD_LIMITS,
  PantryItem,
  PantryItemStatus,
  PantryLocation,
  ShoppingItem,
} from '../types';
import { getTodayIso, normalizeLocation } from '../utils/dateUtils';

export interface BackupPayload {
  version: 2;
  exportedAt: string;
  pantryItems: Array<{
    name: string;
    location: PantryLocation;
    quantity_text: string;
    expiry_date: string;
    status: PantryItemStatus;
  }>;
  shoppingItems: Array<{
    item_name: string;
    is_bought: boolean;
  }>;
}

function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export async function fetchUserPantryItems(userId: string): Promise<PantryItem[]> {
  const { data, error } = await supabase
    .from('pantry_items')
    .select('id, user_id, name, location, quantity_text, expiry_date, status, created_at')
    .eq('user_id', userId)
    .order('expiry_date', { ascending: true });

  if (error) {
    throw new Error(error.message || 'Failed to load pantry items.');
  }

  return (data ?? []).map((row) => ({
    id: String(row.id),
    user_id: String(row.user_id),
    name: String(row.name ?? ''),
    location: normalizeLocation(String(row.location ?? 'pantry')),
    quantity_text: String(row.quantity_text ?? '1 pc'),
    expiry_date: String(row.expiry_date ?? getTodayIso()).slice(0, 10),
    status: (['active', 'consumed', 'wasted'].includes(String(row.status))
      ? row.status
      : 'active') as PantryItemStatus,
    created_at: String(row.created_at ?? new Date().toISOString()),
  }));
}

export async function fetchUserShoppingList(userId: string): Promise<ShoppingItem[]> {
  const { data, error } = await supabase
    .from('shopping_list')
    .select('id, user_id, item_name, is_bought, added_at')
    .eq('user_id', userId)
    .order('added_at', { ascending: false });

  if (error) {
    throw new Error(error.message || 'Failed to load shopping list.');
  }

  return (data ?? []).map((row) => ({
    id: String(row.id),
    user_id: String(row.user_id),
    item_name: String(row.item_name ?? ''),
    is_bought: Boolean(row.is_bought),
    added_at: String(row.added_at ?? new Date().toISOString()),
  }));
}

export async function createPantryItem(
  userId: string,
  input: {
    name: string;
    location: PantryLocation;
    quantity_text: string;
    expiry_date: string;
  }
): Promise<PantryItem> {
  const name = sanitizeText(input.name, FIELD_LIMITS.NAME_MAX);
  const quantity_text =
    sanitizeText(input.quantity_text || '1 pc', FIELD_LIMITS.QUANTITY_MAX) || '1 pc';
  const expiry_date = FIELD_LIMITS.EXPIRY_DATE_PATTERN.test(input.expiry_date)
    ? input.expiry_date
    : getTodayIso();

  const { data, error } = await supabase
    .from('pantry_items')
    .insert({
      user_id: userId,
      name,
      location: normalizeLocation(input.location),
      quantity_text,
      expiry_date,
      status: 'active',
    })
    .select('id, user_id, name, location, quantity_text, expiry_date, status, created_at')
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Could not save pantry item.');
  }

  return {
    id: String(data.id),
    user_id: String(data.user_id),
    name: String(data.name),
    location: normalizeLocation(String(data.location)),
    quantity_text: String(data.quantity_text),
    expiry_date: String(data.expiry_date).slice(0, 10),
    status: data.status as PantryItemStatus,
    created_at: String(data.created_at),
  };
}

export async function updatePantryItemStatus(
  userId: string,
  itemId: string,
  status: PantryItemStatus
): Promise<PantryItem> {
  const { data, error } = await supabase
    .from('pantry_items')
    .update({ status })
    .eq('id', itemId)
    .eq('user_id', userId)
    .select('id, user_id, name, location, quantity_text, expiry_date, status, created_at')
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Could not update item status.');
  }

  return {
    id: String(data.id),
    user_id: String(data.user_id),
    name: String(data.name),
    location: normalizeLocation(String(data.location)),
    quantity_text: String(data.quantity_text),
    expiry_date: String(data.expiry_date).slice(0, 10),
    status: data.status as PantryItemStatus,
    created_at: String(data.created_at),
  };
}

export async function clearExpiredPantryItems(
  userId: string,
  itemIds: string[]
): Promise<void> {
  if (itemIds.length === 0) return;

  const { error } = await supabase
    .from('pantry_items')
    .update({ status: 'wasted' })
    .eq('user_id', userId)
    .eq('status', 'active')
    .in('id', itemIds);

  if (error) {
    throw new Error(error.message || 'Could not clear expired items.');
  }
}

export async function addShoppingListItem(
  userId: string,
  itemName: string
): Promise<ShoppingItem> {
  const cleanName = sanitizeText(itemName, FIELD_LIMITS.NAME_MAX);
  const { data, error } = await supabase
    .from('shopping_list')
    .insert({
      user_id: userId,
      item_name: cleanName,
      is_bought: false,
    })
    .select('id, user_id, item_name, is_bought, added_at')
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Could not add item to shopping list.');
  }

  return {
    id: String(data.id),
    user_id: String(data.user_id),
    item_name: String(data.item_name),
    is_bought: Boolean(data.is_bought),
    added_at: String(data.added_at),
  };
}

export async function toggleShoppingListItem(
  userId: string,
  itemId: string,
  isBought: boolean
): Promise<void> {
  const { error } = await supabase
    .from('shopping_list')
    .update({ is_bought: isBought })
    .eq('id', itemId)
    .eq('user_id', userId);

  if (error) {
    throw new Error(error.message || 'Could not update shopping item.');
  }
}

export async function deleteShoppingListItem(
  userId: string,
  itemId: string
): Promise<void> {
  const { error } = await supabase
    .from('shopping_list')
    .delete()
    .eq('id', itemId)
    .eq('user_id', userId);

  if (error) {
    throw new Error(error.message || 'Could not delete shopping item.');
  }
}

export async function resetAllUserData(userId: string): Promise<void> {
  const [pantryRes, shopRes] = await Promise.all([
    supabase.from('pantry_items').delete().eq('user_id', userId),
    supabase.from('shopping_list').delete().eq('user_id', userId),
  ]);

  if (pantryRes.error) {
    throw new Error(pantryRes.error.message || 'Failed to clear pantry items.');
  }
  if (shopRes.error) {
    throw new Error(shopRes.error.message || 'Failed to clear shopping list.');
  }
}

export async function importBackupToSupabase(
  userId: string,
  payload: BackupPayload
): Promise<void> {
  await resetAllUserData(userId);

  if (payload.pantryItems.length > 0) {
    const pantryRows = payload.pantryItems.slice(0, 100).map((item) => ({
      user_id: userId,
      name: sanitizeText(item.name, FIELD_LIMITS.NAME_MAX) || 'Item',
      location: normalizeLocation(item.location),
      quantity_text:
        sanitizeText(item.quantity_text || '1 pc', FIELD_LIMITS.QUANTITY_MAX) || '1 pc',
      expiry_date: FIELD_LIMITS.EXPIRY_DATE_PATTERN.test(item.expiry_date)
        ? item.expiry_date
        : getTodayIso(),
      status: (['active', 'consumed', 'wasted'].includes(item.status)
        ? item.status
        : 'active') as PantryItemStatus,
    }));

    const { error } = await supabase.from('pantry_items').insert(pantryRows);
    if (error) {
      throw new Error(error.message || 'Failed to import pantry items.');
    }
  }

  if (payload.shoppingItems.length > 0) {
    const shopRows = payload.shoppingItems.slice(0, 100).map((item) => ({
      user_id: userId,
      item_name: sanitizeText(item.item_name, FIELD_LIMITS.NAME_MAX) || 'Item',
      is_bought: Boolean(item.is_bought),
    }));

    const { error } = await supabase.from('shopping_list').insert(shopRows);
    if (error) {
      throw new Error(error.message || 'Failed to import shopping list.');
    }
  }
}
