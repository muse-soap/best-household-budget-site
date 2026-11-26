// Dashboard — the month at a glance: headline figures, the budget table,
// the six-month chart, what's coming up and how the goals are doing.

import { BILLS, categoryById } from '../data.js';
import { monthlyBars } from '../charts.js';
import {
  esc, fmtDate, fmtMoney, goalSaved, goals, isBillPaid, monthlySeries,
  spendByCategory, state, totalsFor, txnsInMonth,
} from '../store.js';

export function dashboardView() {
  const month = state.month;
  const t = totalsFor(month);
  const cats = spendByCategory(month);
  const recent = [...txnsInMonth(month)].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);
  const upcoming = BILLS.filter((b) => !isBillPaid(month, b.id))
    .sort((a, b) => a.dueDay - b.dueDay).slice(0, 4);
  const over = cats.filter((c) => c.spent > c.budget);

  const stat = (label, value, sub, cls = '') => `
    <article class="stat ${cls}">
      <p class="stat-label">${label}</p>
      <p class="stat-value">${value}</p>
      <p class="stat-sub">${sub}</p>
    </article>`;

  return `
  <div class="stat-grid">
    ${stat('Income', fmtMoney(t.income), 'Two salaries + side work')}
    ${stat('Spent', fmtMoney(t.spent), `${txnsInMonth(month).length} transactions recorded`)}
    ${stat('Left over', fmtMoney(t.balance), 'Kept from this month’s income', 'stat-good')}
    ${stat('Savings rate', `${t.savingsRate.toFixed(1)}%`, 'Goal: 20% of income', t.savingsRate >= 20 ? 'stat-good' : '')}
  </div>

  ${over.length ? `<p class="alert">Over budget: ${over.map((c) => `${esc(categoryById(c.category).name)} by ${fmtMoney(c.spent - c.budget)}`).join(' · ')}</p>` : ''}

  <div class="cols">
    <section class="card grow">
      <header class="card-head"><h2>Budget vs actual</h2><a class="text-link" href="#/budgets">Edit budgets →</a></header>
      <div class="budget-rows">
        ${cats.slice(0, 8).map((c) => {
          const cat = categoryById(c.category);
          const pct = c.budget > 0 ? Math.min(100, (c.spent / c.budget) * 100) : 0;
          return `<div class="budget-row">
            <span class="chip" style="--chip:${cat.color}">${cat.mark}</span>
            <span class="budget-name">${esc(cat.name)}</span>
            <span class="bar"><span class="bar-fill ${c.spent > c.budget ? 'is-over' : ''}" style="width:${pct}%;--bar:${cat.color}"></span></span>
            <span class="budget-fig">${fmtMoney(c.spent)} <em>/ ${fmtMoney(c.budget)}</em></span>
          </div>`;
        }).join('')}
      </div>
    </section>

    <section class="card">
      <header class="card-head"><h2>Coming up</h2><a class="text-link" href="#/bills">All bills →</a></header>
      ${upcoming.length ? `<ul class="bill-mini">
        ${upcoming.map((b) => `<li><span class="bill-day">${b.dueDay}</span><span class="bill-name">${esc(b.name)}</span><strong>${fmtMoney(b.amount)}</strong></li>`).join('')}
      </ul>` : '<p class="muted">Every bill this month is marked paid. Nicely done.</p>'}
      <header class="card-head spaced"><h2>Goals</h2><a class="text-link" href="#/goals">All goals →</a></header>
      <ul class="goal-mini">
        ${goals.slice(0, 3).map((g) => {
          const pct = (goalSaved(g) / g.target) * 100;
          return `<li><span class="goal-dot" style="--chip:${g.color}"></span><span class="bill-name">${esc(g.name)}</span><span class="mini-bar"><span style="width:${pct}%;--bar:${g.color}"></span></span><strong>${pct.toFixed(0)}%</strong></li>`;
        }).join('')}
      </ul>
    </section>
  </div>

  <section class="card">
    <header class="card-head"><h2>Income vs spending</h2>
      <p class="legend"><span class="swatch sw-in"></span>Income <span class="swatch sw-out"></span>Spending</p></header>
    ${monthlyBars(monthlySeries(), month)}
  </section>

  <section class="card">
    <header class="card-head"><h2>Recent transactions</h2><a class="text-link" href="#/transactions">See all →</a></header>
    <table class="tx-table">
      <tbody>
      ${recent.map((t2) => `
        <tr>
          <td class="tx-date">${fmtDate(t2.date)}</td>
          <td><span class="chip" style="--chip:${categoryById(t2.category).color}">${categoryById(t2.category).mark}</span></td>
          <td class="tx-name">${esc(t2.merchant)}${t2.note ? `<span class="tx-note">${esc(t2.note)}</span>` : ''}</td>
          <td class="tx-cat">${esc(categoryById(t2.category).name)}</td>
          <td class="tx-amt ${t2.kind === 'income' ? 'is-in' : ''}">${t2.kind === 'income' ? '+' : '−'}${fmtMoney(t2.amount)}</td>
        </tr>`).join('')}
      </tbody>
    </table>
  </section>`;
}
