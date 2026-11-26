// Insights — the half-year story: how much was saved each month, where this
// month's money went, and who the household pays most. All computed live
// from the same ledger the other pages edit.

import { categoryById } from '../data.js';
import { donutChart, savingsArea } from '../charts.js';
import { esc, fmtMoney, monthlySeries, spendByCategory, state, topMerchants, totalsFor } from '../store.js';

export function insightsView() {
  const month = state.month;
  const series = monthlySeries();
  const cats = spendByCategory(month);
  const t = totalsFor(month);
  const slices = cats.slice(0, 7).map((c) => ({ ...c, name: categoryById(c.category).name, color: categoryById(c.category).color }));
  const rest = cats.slice(7).reduce((s, c) => s + c.spent, 0);
  if (rest > 0) slices.push({ category: 'other', spent: rest, budget: 0, name: 'Everything else', color: '#a8a29e' });
  const avgSaved = series.reduce((s, m) => s + m.balance, 0) / series.length;
  const best = [...series].sort((a, b) => b.savingsRate - a.savingsRate)[0];
  const merchants = topMerchants(month);

  return `
  <div class="cols">
    <section class="card grow">
      <header class="card-head"><h2>Saved each month</h2><p class="muted">Average ${fmtMoney(avgSaved)} a month since June</p></header>
      ${savingsArea(series)}
      <p class="hint">Best month: <strong>${new Date(`${best.month}-15T12:00:00`).toLocaleDateString('en-US', { month: 'long' })}</strong>, when the household kept ${best.savingsRate.toFixed(1)}% of its income (${fmtMoney(best.balance)}).</p>
    </section>
    <section class="card">
      <header class="card-head"><h2>Where it went</h2></header>
      <div class="donut-wrap">${donutChart(slices, t.spent)}
        <ul class="donut-legend">
          ${slices.map((s) => `<li><span class="goal-dot" style="--chip:${s.color}"></span><span class="bill-name">${esc(s.name)}</span><strong>${fmtMoney(s.spent)}</strong><em>${t.spent ? ((s.spent / t.spent) * 100).toFixed(0) : 0}%</em></li>`).join('')}
        </ul>
      </div>
    </section>
  </div>
  <div class="cols">
    <section class="card grow">
      <header class="card-head"><h2>Top payees this month</h2></header>
      <table class="tx-table">
        <tbody>
        ${merchants.map((m, i) => `<tr>
          <td class="tx-date">#${i + 1}</td>
          <td><span class="chip" style="--chip:${categoryById(m.category).color}">${categoryById(m.category).mark}</span></td>
          <td class="tx-name">${esc(m.merchant)}<span class="tx-note">${m.count} payment${m.count > 1 ? 's' : ''} · ${esc(categoryById(m.category).name)}</span></td>
          <td class="tx-amt">${fmtMoney(m.total, { cents: true })}</td>
        </tr>`).join('')}
        </tbody>
      </table>
    </section>
    <section class="card">
      <header class="card-head"><h2>Budget health</h2></header>
      <ul class="health-list">
        ${cats.map((c) => {
          const cat = categoryById(c.category);
          const pct = c.budget > 0 ? (c.spent / c.budget) * 100 : 0;
          const label = c.spent > c.budget ? 'Over' : pct >= 85 ? 'Tight' : 'On plan';
          const cls = c.spent > c.budget ? 'h-over' : pct >= 85 ? 'h-warn' : 'h-ok';
          return `<li><span class="bill-name">${esc(cat.name)}</span><span class="tag ${cls}">${label}</span><strong>${pct.toFixed(0)}%</strong></li>`;
        }).join('')}
      </ul>
    </section>
  </div>`;
}
