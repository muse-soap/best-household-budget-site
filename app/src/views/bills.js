// Bills & subscriptions — every recurring payment, its due day and whether
// this month's is settled. Marking one paid persists per month.

import { BILLS, categoryById } from '../data.js';
import { esc, fmtMoney, isBillPaid, state, toggleBillPaid } from '../store.js';

export function billsView() {
  const month = state.month;
  const total = BILLS.reduce((s, b) => s + b.amount, 0);
  const paidTotal = BILLS.filter((b) => isBillPaid(month, b.id)).reduce((s, b) => s + b.amount, 0);
  const sorted = [...BILLS].sort((a, b) => a.dueDay - b.dueDay);

  return `
  <div class="stat-grid three">
    <article class="stat"><p class="stat-label">Recurring total</p><p class="stat-value">${fmtMoney(total)}</p><p class="stat-sub">${BILLS.length} bills & subscriptions</p></article>
    <article class="stat"><p class="stat-label">Settled this month</p><p class="stat-value">${fmtMoney(paidTotal)}</p><p class="stat-sub">${BILLS.filter((b) => isBillPaid(month, b.id)).length} of ${BILLS.length} marked paid</p></article>
    <article class="stat"><p class="stat-label">Still to go</p><p class="stat-value">${fmtMoney(total - paidTotal)}</p><p class="stat-sub">Autopay covers ${fmtMoney(BILLS.filter((b) => b.autopay).reduce((s, b) => s + b.amount, 0))} of the total</p></article>
  </div>
  <section class="card">
    <header class="card-head"><h2>Due dates</h2><p class="muted">Tap “Mark paid” as each one lands — the dashboard’s “Coming up” list follows this page.</p></header>
    <table class="tx-table full">
      <thead><tr><th>Due</th><th></th><th>Bill</th><th>Category</th><th class="num">Amount</th><th>Autopay</th><th>Status</th></tr></thead>
      <tbody>
      ${sorted.map((b) => {
        const paid = isBillPaid(month, b.id);
        const cat = categoryById(b.category);
        return `<tr class="${paid ? 'is-paid' : ''}">
          <td class="tx-date">${b.dueDay}${['st', 'nd', 'rd'][((b.dueDay + 90) % 100 - 10) % 10 - 1] ?? 'th'}</td>
          <td><span class="chip" style="--chip:${cat.color}">${cat.mark}</span></td>
          <td class="tx-name">${esc(b.name)}</td>
          <td class="tx-cat">${esc(cat.name)}</td>
          <td class="tx-amt">${fmtMoney(b.amount)}</td>
          <td>${b.autopay ? '<span class="tag tag-auto">Autopay</span>' : '<span class="tag">Manual</span>'}</td>
          <td><button class="btn small ${paid ? '' : 'primary'}" data-pay="${b.id}" type="button">${paid ? 'Paid ✓ — undo' : 'Mark paid'}</button></td>
        </tr>`;
      }).join('')}
      </tbody>
    </table>
  </section>`;
}

export function bindBills(root, rerender) {
  root.querySelectorAll('[data-pay]').forEach((b) => b.addEventListener('click', () => {
    toggleBillPaid(state.month, b.dataset.pay);
    rerender(false);
  }));
}
