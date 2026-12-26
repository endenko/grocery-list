// GroceryList — pure helpers
export const STORAGE_KEY = 'grocery-list:state:v1';

export const CATEGORIES = ['Trái cây', 'Rau', 'Sữa/Trứng', 'Thịt', 'Đồ ăn vặt', 'Gia dụng', 'Khác'];

export function genId(prefix = 'g') {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36)}`;
}

export function normalizeCategory(raw) {
  const v = String(raw || '').trim();
  if (!v) return 'Khác';
  const low = v.toLowerCase();
  const match = CATEGORIES.find(c => c.toLowerCase() === low);
  return match || v.slice(0, 30);
}

export function normalizeItem(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const name = String(raw.name || '').trim().slice(0, 80);
  if (!name) return null;
  return {
    id: raw.id || genId('i'),
    name,
    category: normalizeCategory(raw.category),
    quantity: Math.max(1, Math.round(Number(raw.quantity) || 1)),
    unit: String(raw.unit || 'cái').trim().slice(0, 20) || 'cái',
    done: !!raw.done,
  };
}

export function normalizeState(raw) {
  const items = Array.isArray(raw?.items) ? raw.items.map(normalizeItem).filter(Boolean) : [];
  return { version: 1, items };
}

export function validateState(raw) {
  return normalizeState(raw);
}

export function itemCount(state) {
  return Array.isArray(state?.items) ? state.items.length : 0;
}

export function doneCount(state) {
  return (state?.items || []).filter(i => i.done).length;
}

export function pendingCount(state) {
  return itemCount(state) - doneCount(state);
}

export function progressPercent(state) {
  const total = itemCount(state);
  return total === 0 ? 0 : Math.round((doneCount(state) / total) * 100);
}

export function toggleItem(state, id) {
  const items = (state?.items || []).map(i => i.id === id ? { ...i, done: !i.done } : i);
  return { ...state, version: 1, items };
}

export function addItem(state, item) {
  const i = normalizeItem(item);
  if (!i) return state ?? { version: 1, items: [] };
  return { version: 1, items: [...(state.items || []), i] };
}

export function updateItem(state, id, patch) {
  const items = (state?.items || []).map(i => {
    if (i.id !== id) return i;
    const merged = normalizeItem({ ...i, ...patch });
    return merged;
  }).filter(Boolean);
  return { version: 1, items };
}

export function deleteItem(state, id) {
  const items = (state?.items || []).filter(i => i.id !== id);
  return { version: 1, items };
}

export function clearChecked(state) {
  const items = (state?.items || []).filter(i => !i.done);
  return { version: 1, items };
}

export function resetAll(state) {
  const items = (state?.items || []).map(i => ({ ...i, done: false }));
  return { version: 1, items };
}

export function categoriesInUse(state) {
  const used = new Set((state?.items || []).map(i => i.category));
  return CATEGORIES.filter(c => used.has(c));
}

export function itemsByCategory(state, category) {
  return (state?.items || []).filter(i => !category || i.category === category);
}

export function categoryStats(state) {
  const stats = {};
  for (const i of state?.items || []) {
    stats[i.category] = stats[i.category] || { total: 0, done: 0 };
    stats[i.category].total++;
    if (i.done) stats[i.category].done++;
  }
  return stats;
}
