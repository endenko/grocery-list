import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CATEGORIES, normalizeCategory, normalizeItem, normalizeState, validateState,
  itemCount, doneCount, pendingCount, progressPercent, toggleItem, addItem,
  updateItem, deleteItem, clearChecked, resetAll, categoriesInUse,
  itemsByCategory, categoryStats, genId,
} from '../js/utils.js';
import { SEED_ITEMS } from '../js/data.js';

test('genId produces unique ids', () => {
  const a = genId('x'), b = genId('x');
  assert.notEqual(a, b);
  assert.ok(a.startsWith('x-'));
});

test('normalizeCategory defaults to Khác', () => {
  assert.equal(normalizeCategory(''), 'Khác');
  assert.equal(normalizeCategory('Trái Cây'), 'Trái cây'); // case-insensitive match
});

test('normalizeItem requires name', () => {
  assert.equal(normalizeItem({}), null);
  assert.equal(normalizeItem(null), null);
  const i = normalizeItem({ name: '  Chuối  ', category: 'Trái cây', unit: 'kg', quantity: 2 });
  assert.equal(i.name, 'Chuối');
  assert.equal(i.quantity, 2);
  assert.equal(i.unit, 'kg');
});

test('normalizeState produces default state', () => {
  const s = normalizeState(null);
  assert.equal(s.version, 1);
  assert.deepEqual(s.items, []);
});

test('validateState sanitizes', () => {
  const s = validateState({ items: [{ name: 'A', category: 'Rau' }] });
  assert.equal(s.items.length, 1);
  assert.equal(s.items[0].category, 'Rau');
});

test('counts and progress', () => {
  const s = { version: 1, items: [{ name: 'A', done: true }, { name: 'B', done: false }, { name: 'C', done: true }] };
  assert.equal(itemCount(s), 3);
  assert.equal(doneCount(s), 2);
  assert.equal(pendingCount(s), 1);
  assert.equal(progressPercent(s), 67);
});

test('toggleItem flips done', () => {
  const s = { version: 1, items: [{ id: 'a', name: 'A', done: false }] };
  const after = toggleItem(s, 'a');
  assert.equal(after.items[0].done, true);
});

test('addItem appends after normalize', () => {
  const s = addItem({ version: 1, items: [] }, { name: 'X', category: 'Rau' });
  assert.equal(s.items.length, 1);
  assert.equal(s.items[0].name, 'X');
});

test('updateItem patches fields', () => {
  const s = { version: 1, items: [{ id: 'a', name: 'A', category: 'Rau', quantity: 1, unit: 'cái', done: false }] };
  const after = updateItem(s, 'a', { quantity: 5, done: true });
  assert.equal(after.items[0].quantity, 5);
  assert.equal(after.items[0].done, true);
});

test('deleteItem removes entry', () => {
  const s = { version: 1, items: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }] };
  const after = deleteItem(s, 'a');
  assert.equal(after.items.length, 1);
  assert.equal(after.items[0].id, 'b');
});

test('clearChecked keeps only pending', () => {
  const s = { version: 1, items: [{ done: true }, { done: false }] };
  const after = clearChecked(s);
  assert.equal(after.items.length, 1);
  assert.equal(after.items[0].done, false);
});

test('resetAll marks all items pending', () => {
  const s = { version: 1, items: [{ done: true }, { done: false }] };
  const after = resetAll(s);
  assert.equal(after.items.every(i => !i.done), true);
});

test('categoriesInUse lists categories of existing items', () => {
  const s = { items: [{ category: 'Rau' }, { category: 'Rau' }, { category: 'Thịt' }] };
  const cats = categoriesInUse(s);
  assert.ok(cats.includes('Rau') && cats.includes('Thịt'));
  assert.equal(cats.length, 2);
});

test('itemsByCategory filters', () => {
  const s = { items: [{ category: 'Rau' }, { category: 'Thịt' }, { category: 'Rau' }] };
  assert.equal(itemsByCategory(s, 'Rau').length, 2);
  assert.equal(itemsByCategory(s).length, 3);
});

test('categoryStats counts totals and done', () => {
  const s = { items: [{ category: 'Rau', done: true }, { category: 'Rau', done: false }, { category: 'Thịt', done: false }] };
  const stats = categoryStats(s);
  assert.equal(stats['Rau'].total, 2);
  assert.equal(stats['Rau'].done, 1);
  assert.equal(stats['Thịt'].total, 1);
});

test('seed data structure', () => {
  assert.ok(SEED_ITEMS.length >= 6);
  assert.ok(SEED_ITEMS.every(i => i.name));
});
