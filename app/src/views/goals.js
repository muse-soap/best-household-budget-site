// Goals — the savings targets, each with its ring, its monthly contribution
// and a one-click way to add this month's amount (or any amount).

import { progressRing } from '../charts.js';
import { contributeToGoal, esc, fmtMoney, goalSaved, goals } from '../store.js';

export function goalsView() {
  const totalSaved = goals.reduce((s, g) => s + goalSaved(g), 0);
  const totalTarget = goals.reduce((s, g) => s + g.target, 0);
  const monthlyTotal = goals.reduce((s, g) => s + g.monthly, 0);

  return `
  <div class="stat-grid three">
    <article class="stat"><p class="stat-label">Saved so far</p><p class="stat-value">${fmtMoney(totalSaved)}</p><p class="stat-sub">Across ${goals.length} goals</p></article>
    <article class="stat"><p class="stat-label">Combined target</p><p class="stat-value">${fmtMoney(totalTarget)}</p><p class="stat-sub">${((totalSaved / totalTarget) * 100).toFixed(0)}% of the way there</p></article>
    <article class="stat"><p class="stat-label">Monthly contributions</p><p class="stat-value">${fmtMoney(monthlyTotal)}</p><p class="stat-sub">Moved on payday, before spending starts</p></article>
  </div>
  <div class="goal-grid">
    ${goals.map((g) => {
      const saved = goalSaved(g);
      const pct = (saved / g.target) * 100;
      const monthsLeft = Math.max(0, Math.ceil((g.target - saved) / g.monthly));
      return `<article class="card goal-card">
        <div class="goal-top">${progressRing(pct, g.color)}
          <div><h2>${esc(g.name)}</h2><p class="muted">${esc(g.note)}</p></div>
        </div>
        <dl class="goal-figs">
          <div><dt>Saved</dt><dd>${fmtMoney(saved)}</dd></div>
          <div><dt>Target</dt><dd>${fmtMoney(g.target)}</dd></div>
          <div><dt>Per month</dt><dd>${fmtMoney(g.monthly)}</dd></div>
          <div><dt>On track for</dt><dd>${monthsLeft === 0 ? 'Funded 🎉' : `${esc(g.due)} (${monthsLeft} mo)`}</dd></div>
        </dl>
        <form class="goal-form" data-goal-form="${g.id}">
          <span class="money-input">$<input type="number" min="1" step="1" value="${g.monthly}" aria-label="Contribution to ${esc(g.name)}"></span>
          <button class="btn primary small" type="submit">Add contribution</button>
        </form>
      </article>`;
    }).join('')}
  </div>`;
}

export function bindGoals(root, rerender) {
  root.querySelectorAll('[data-goal-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = Number(form.querySelector('input').value);
      if (amount > 0) { contributeToGoal(form.dataset.goalForm, amount); rerender(false); }
    });
  });
}
