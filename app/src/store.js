// Hearthside Budget — state, persistence and every derived figure the views
// show. One store, saved to localStorage on each change; the seed ledger is
// used until the household edits something.

import { BUDGET_PLAN, DEFAULT_MONTH, GOALS, SEED_MONTHS, categoryById, seedTransactions } from './data.js';

const STORAGE_KEY = 'hearthside-budget-v1';

const listeners = new Set();
export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
function emit() { for (const fn of listeners) fn(state); }

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (Array.isArray(saved.txns) && saved.txns.length) return saved;
    }
  } catch { /* a fresh start is fine */ }
  return null;
}

const saved = load();
export const state = saved ?? {
  txns: seedTransactions(),
  budgetOverrides: {},   // "month:category" -> amount
  goalBoosts: {},        // goalId -> extra saved
  paidBills: {},         // "month:billId" -> true
  month: DEFAULT_MONTH,
  route: 'dashboard',
  routeArg: null,
};

export function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* private mode */ }
  emit();
}

export function setMonth(key) { state.month = key; persist(); }
export function navigate(route, arg = null) { state.route = route; state.routeArg = arg; emit(); }

// --- transactions -------------------------------------------------------------

let idCounter = Date.now();
export function addTransaction(txn) {
  state.txns.push({ ...txn, id: `txn-${idCounter++}`, month: txn.date.slice(0, 7), kind: categoryById(txn.category).kind });
  state.txns.sort((a, b) => (a.date < b.date ? -1 : 1));
  persist();
}
export function updateTransaction(id, patch) {
  const txn = state.txns.find((t) => t.id === id);
  if (!txn) return;
  Object.assign(txn, patch, { month: (patch.date ?? txn.date).slice(0, 7), kind: categoryById(patch.category ?? txn.category).kind });
  state.txns.sort((a, b) => (a.date < b.date ? -1 : 1));
  persist();
}
export function deleteTransaction(id) {
  state.txns = state.txns.filter((t) => t.id !== id);
  persist();
}
export function getTransaction(id) { return state.txns.find((t) => t.id === id); }

// --- budgets ------------------------------------------------------------------

export function budgetFor(month, category) {
  return state.budgetOverrides[`${month}:${category}`] ?? BUDGET_PLAN[category] ?? 0;
}
export function setBudget(month, category, amount) {
  state.budgetOverrides[`${month}:${category}`] = Math.max(0, Math.round(amount));
  persist();
}

// --- bills --------------------------------------------------------------------

export function isBillPaid(month, billId) { return !!state.paidBills[`${month}:${billId}`]; }
export function toggleBillPaid(month, billId) {
  const key = `${month}:${billId}`;
  state.paidBills[key] = !state.paidBills[key];
  persist();
}

// --- goals --------------------------------------------------------------------

export function goalSaved(goal) { return goal.saved + (state.goalBoosts[goal.id] ?? 0); }
export function contributeToGoal(goalId, amount) {
  state.goalBoosts[goalId] = (state.goalBoosts[goalId] ?? 0) + amount;
  persist();
}
export const goals = GOALS;

// --- derived figures ----------------------------------------------------------

export function txnsInMonth(month) { return state.txns.filter((t) => t.month === month); }

export function totalsFor(month) {
  let income = 0, spent = 0;
  for (const t of txnsInMonth(month)) {
    if (t.kind === 'income') income += t.amount; else spent += t.amount;
  }
  const balance = income - spent;
  return { income, spent, balance, savingsRate: income > 0 ? (balance / income) * 100 : 0 };
}

export function spendByCategory(month) {
  const map = new Map();
  for (const t of txnsInMonth(month)) {
    if (t.kind !== 'expense') continue;
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
  }
  return [...map.entries()]
    .map(([category, spent]) => ({ category, spent, budget: budgetFor(month, category) }))
    .sort((a, b) => b.spent - a.spent);
}

export function topMerchants(month, limit = 6) {
  const map = new Map();
  for (const t of txnsInMonth(month)) {
    if (t.kind !== 'expense') continue;
    const row = map.get(t.merchant) ?? { merchant: t.merchant, total: 0, count: 0, category: t.category };
    row.total += t.amount; row.count += 1;
    map.set(t.merchant, row);
  }
  return [...map.values()].sort((a, b) => b.total - a.total).slice(0, limit);
}

export function monthlySeries() {
  return SEED_MONTHS.map((key) => ({ month: key, ...totalsFor(key) }));
}

export function shiftMonth(key, delta) {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
export const MONTHS = SEED_MONTHS;

// --- formatting ---------------------------------------------------------------

export const fmtMoney = (n, { cents = false } = {}) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });
export const fmtSigned = (n) => `${n < 0 ? '−' : '+'}${fmtMoney(Math.abs(n))}`;
export const fmtDate = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
