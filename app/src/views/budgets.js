// Budgets — one row per category: what was planned, what was spent, and a
// form to change the plan. Edits apply to the selected month and persist.

import { categoryById, expenseCategories } from '../data.js';
import { esc, fmtMoney, setBudget, spendByCategory, state, totalsFor } from '../store.js';

export function budgetsView() {
  const month = state.month;
  const rows = expenseCategories().map((cat) => {
    const found = spendByCategory(month).find((r) => r.category === cat.id);
    return { cat, spent: found?.spent ?? 0, budget: found?.budget ?? 0 };
  }).sort((a, b) => b.budget - a.budget);
  const totalBudget = rows.reduce((s, r) => s + r.budget, 0);
  const t = totalsFor(month);

  return `
  <section class="card">
    <header class="card-head"><h2>Monthly budgets</h2>
      <p class="muted">Planned <strong>${fmtMoney(totalBudget)}</strong> · spent <strong>${fmtMoney(t.spent)}</strong> · income <strong>${fmtMoney(t.income)}</strong></p></header>
    <div class="budget-edit-rows">
      ${rows.map(({ cat, spent, budget }) => {
        const pct = budget > 0 ? (spent / budget) * 100 : 0;
        const over = spent > budget;
        return `<div class="budget-edit-row ${over ? 'is-over' : ''}">
          <span class="chip" style="--chip:${cat.color}">${cat.mark}</span>
          <div class="be-main">
            <p class="be-name">${esc(cat.name)} ${over ? `<span class="tag tag-over">Over by ${fmtMoney(spent - budget)}</span>` : pct >= 85 ? '<span class="tag tag-warn">Close to limit</span>' : ''}</p>
            <span class="bar"><span class="bar-fill ${over ? 'is-over' : ''}" style="width:${Math.min(100, pct)}%;--bar:${cat.color}"></span></span>
            <p class="be-sub">${fmtMoney(spent)} spent of ${fmtMoney(budget)} · ${pct.toFixed(0)}%</p>
          </div>
          <form class="be-form" data-budget-form="${cat.id}">
            <label class="sr-only" for="b-${cat.id}">Budget for ${esc(cat.name)}</label>
            <span class="money-input">$<input id="b-${cat.id}" type="number" min="0" step="1" value="${budget}"></span>
            <button class="btn small" type="submit">Set</button>
          </form>
        </div>`;
      }).join('')}
    </div>
    <p class="hint">Changing a budget updates the dashboard, the warnings and the insights for this month. Last month’s plan is never rewritten.</p>
  </section>`;
}

export function bindBudgets(root, rerender) {
  root.querySelectorAll('[data-budget-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input');
      setBudget(state.month, form.dataset.budgetForm, Number(input.value));
      rerender(false);
    });
  });
}
