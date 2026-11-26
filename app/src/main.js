// Hearthside Budget — the shell: sidebar, month switcher, hash routing.
// Every view renders from the store; changing the month or editing data
// re-renders the current view, so no figure on screen is ever stale.

import { HOUSEHOLD, monthLabel } from './data.js';
import { MONTHS, esc, navigate, setMonth, shiftMonth, state, subscribe, totalsFor, fmtMoney } from './store.js';
import { dashboardView } from './views/dashboard.js';
import { transactionsView, bindTransactions, openTxnModal, resetTxnFilters } from './views/transactions.js';
import { budgetsView, bindBudgets } from './views/budgets.js';
import { billsView, bindBills } from './views/bills.js';
import { goalsView, bindGoals } from './views/goals.js';
import { insightsView } from './views/insights.js';

const NAV = [
  { route: 'dashboard', label: 'Dashboard', glyph: '▦' },
  { route: 'transactions', label: 'Transactions', glyph: '☰' },
  { route: 'budgets', label: 'Budgets', glyph: '◔' },
  { route: 'bills', label: 'Bills & plans', glyph: '▤' },
  { route: 'goals', label: 'Goals', glyph: '◎' },
  { route: 'insights', label: 'Insights', glyph: '↗' },
];
const TITLES = {
  dashboard: 'Dashboard', transactions: 'Transactions', budgets: 'Budgets',
  bills: 'Bills & subscriptions', goals: 'Savings goals', insights: 'Insights & reports',
};
const VIEWS = { dashboard: dashboardView, transactions: transactionsView, budgets: budgetsView, bills: billsView, goals: goalsView, insights: insightsView };
const BINDS = { transactions: bindTransactions, budgets: bindBudgets, bills: bindBills, goals: bindGoals };

function renderShell() {
  const t = totalsFor(state.month);
  document.querySelector('#sidebar').innerHTML = `
    <p class="brand"><span class="brand-mark">H</span> Hearthside</p>
    <p class="brand-sub">Household budget</p>
    <nav class="side-nav">
      ${NAV.map((n) => `<a href="#/${n.route}" class="${state.route === n.route ? 'is-active' : ''}"><span class="nav-glyph">${n.glyph}</span>${n.label}</a>`).join('')}
    </nav>
    <div class="side-card">
      <p class="side-card-name">${esc(HOUSEHOLD.name)}</p>
      <p class="side-card-sub">${esc(HOUSEHOLD.members)}<br>${esc(HOUSEHOLD.home)}</p>
      <p class="side-card-fig">${fmtMoney(t.balance)}<span> left in ${monthLabel(state.month).split(' ')[0]}</span></p>
    </div>`;
  document.querySelector('#bottomnav').innerHTML = NAV.map((n) =>
    `<a href="#/${n.route}" class="${state.route === n.route ? 'is-active' : ''}"><span class="nav-glyph">${n.glyph}</span>${n.label.split(' ')[0]}</a>`).join('');
  document.querySelector('#view-title').textContent = TITLES[state.route];
  document.querySelector('#month-name').textContent = monthLabel(state.month);
  const prev = document.querySelector('#month-prev');
  const next = document.querySelector('#month-next');
  prev.disabled = state.month <= MONTHS[0];
  next.disabled = state.month >= MONTHS[MONTHS.length - 1];
  prev.title = prev.disabled ? 'The ledger starts here' : 'Previous month';
  next.title = next.disabled ? 'This is the current month' : 'Next month';
}

function renderView() {
  const view = document.querySelector('#view');
  view.innerHTML = VIEWS[state.route]();
  BINDS[state.route]?.(view, () => { renderShell(); renderView(); });
}

function renderAll() { renderShell(); renderView(); }

document.querySelector('#month-prev').addEventListener('click', () => setMonth(shiftMonth(state.month, -1)));
document.querySelector('#month-next').addEventListener('click', () => setMonth(shiftMonth(state.month, 1)));
document.querySelector('#add-txn').addEventListener('click', () => openTxnModal(null, renderAll));

function syncRoute() {
  const route = location.hash.replace('#/', '') || 'dashboard';
  if (VIEWS[route] && route !== state.route) navigate(route);
  if (VIEWS[route]) { state.route = route; renderAll(); }
}
window.addEventListener('hashchange', syncRoute);
subscribe(renderAll);
resetTxnFilters();
syncRoute();
renderAll();
