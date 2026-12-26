// GroceryList — app logic
import {
  STORAGE_KEY, CATEGORIES, normalizeState, itemCount, doneCount, pendingCount,
  progressPercent, toggleItem, addItem, deleteItem, clearChecked, resetAll,
  itemsByCategory, genId,
} from './js/utils.js';
import { SEED_ITEMS } from './js/data.js';

const $ = id => document.getElementById(id);

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seed();
    const parsed = JSON.parse(raw);
    const normalized = normalizeState(parsed);
    if (!normalized.items.length) return seed();
    return normalized;
  } catch {
    return seed();
  }
}

function seed() {
  const s = normalizeState({ items: SEED_ITEMS.map(i => ({ ...i, id: i.id || genId('i') })) });
  save(s);
  return s;
}

function save(s = state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
}

function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 2200);
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function setView(name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.view === name));
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === `view-${name}`));
  if (name === 'list') renderList();
}

function renderStats() {
  $('topbarStats').innerHTML = `<span class="stat-pill">📋 <strong>${itemCount(state)}</strong> món</span><span class="stat-pill">✅ <strong>${doneCount(state)}</strong> đã mua</span><span class="stat-pill">⏳ <strong>${pendingCount(state)}</strong> còn lại</span>`;
  $('progressPercent').textContent = progressPercent(state) + '%';
  $('progressFill').style.width = progressPercent(state) + '%';
}

function renderList() {
  renderStats();
  const filter = $('filterCategory').value;
  const items = itemsByCategory(state, filter || null);
  const groups = {};
  for (const i of items) {
    groups[i.category] = groups[i.category] || [];
    groups[i.category].push(i);
  }

  const cats = Object.keys(groups);
  if (!items.length) {
    $('itemsList').innerHTML = '<div class="empty">Không có món nào. Thêm món mới nhé! 🛒</div>';
    return;
  }

  $('itemsList').innerHTML = cats.map(cat => `
    <div class="category-header">${escapeHtml(cat)} (${groups[cat].length})</div>
    ${groups[cat].map(i => `
      <div class="item-row" data-id="${i.id}">
        <div class="item-check ${i.done ? 'done' : ''}" data-action="toggle" data-id="${i.id}">${i.done ? '✓' : ''}</div>
        <div class="item-name ${i.done ? 'done' : ''}">${escapeHtml(i.name)}</div>
        <div class="item-meta">${i.quantity} ${escapeHtml(i.unit)}</div>
        <button class="item-del" data-action="delete" data-id="${i.id}">✕</button>
      </div>`).join('')}
  `).join('');

  $('itemsList').querySelectorAll('[data-action="toggle"]').forEach(el => {
    el.addEventListener('click', () => {
      state = toggleItem(state, el.dataset.id);
      save();
      renderList();
    });
  });
  $('itemsList').querySelectorAll('[data-action="delete"]').forEach(el => {
    el.addEventListener('click', () => {
      state = deleteItem(state, el.dataset.id);
      save();
      renderList();
      toast('Đã xóa món');
    });
  });
}

function populateCategoryFilter() {
  $('filterCategory').innerHTML = `<option value="">Tất cả danh mục</option>${CATEGORIES.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}`;
  $('fCategory').innerHTML = CATEGORIES.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
}

function submitAdd(e) {
  e.preventDefault();
  const name = $('fName').value.trim();
  if (!name) return;
  state = addItem(state, {
    name,
    quantity: Number($('fQty').value) || 1,
    unit: $('fUnit').value.trim() || 'cái',
    category: $('fCategory').value,
    done: false,
  });
  save();
  $('fName').value = '';
  $('fQty').value = 1;
  $('fUnit').value = '';
  toast('Đã thêm món vào danh sách 🛒');
  setView('list');
}

document.addEventListener('DOMContentLoaded', () => {
  populateCategoryFilter();
  document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => setView(t.dataset.view)));
  $('filterCategory').addEventListener('change', renderList);
  $('btnClearChecked').addEventListener('click', () => {
    state = clearChecked(state);
    save();
    renderList();
    toast('Đã xóa các món đã mua');
  });
  $('btnReset').addEventListener('click', () => {
    state = resetAll(state);
    save();
    renderList();
    toast('Đã reset danh sách');
  });
  $('addForm').addEventListener('submit', submitAdd);
  renderList();
});
