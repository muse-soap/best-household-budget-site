// Transactions — the full ledger for the month: search, filter, add, edit,
// delete. Everything here writes through the store and persists.

import { CATEGORIES, categoryById } from '../data.js';
import {
  addTransaction, deleteTransaction, esc, fmtDate, fmtMoney, getTransaction,
  state, totalsFor, txnsInMonth, updateTransaction,
} from '../store.js';

let query = '';
let categoryFilter = 'all';
let kindFilter = 'all';

export function resetTxnFilters() { query = ''; categoryFilter = 'all'; kindFilter = 'all'; }

export function transactionsView() {
  const month = state.month;
  const all = [...txnsInMonth(month)].sort((a, b) => (a.date < b.date ? 1 : -1));
  const rows = all.filter((t) =>
    (categoryFilter === 'all' || t.category === categoryFilter) &&
    (kindFilter === 'all' || t.kind === kindFilter) &&
    (query === '' || `${t.merchant} ${t.note} ${categoryById(t.category).name}`.toLowerCase().includes(query)));
  const shownSpent = rows.filter((t) => t.kind === 'expense').reduce((s, t) => s + t.amount, 0);
  const shownIn = rows.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0);
  const t = totalsFor(month);

  return `
  <section class="card">
    <div class="toolbar">
      <label class="search"><span aria-hidden="true">⌕</span>
        <input id="txn-search" type="search" placeholder="Search merchant, note or category…" value="${esc(query)}">
      </label>
      <select id="txn-category" aria-label="Filter by category">
        <option value="all">All categories</option>
        ${CATEGORIES.map((c) => `<option value="${c.id}" ${categoryFilter === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
      </select>
      <select id="txn-kind" aria-label="Filter by type">
        <option value="all" ${kindFilter === 'all' ? 'selected' : ''}>Income & spending</option>
        <option value="expense" ${kindFilter === 'expense' ? 'selected' : ''}>Spending only</option>
        <option value="income" ${kindFilter === 'income' ? 'selected' : ''}>Income only</option>
      </select>
      <button class="btn primary" id="txn-add" type="button">+ Add transaction</button>
    </div>
    <p class="result-line">Showing <strong>${rows.length}</strong> of ${all.length} transactions · in ${fmtMoney(shownIn)} · out ${fmtMoney(shownSpent)} · month balance ${fmtMoney(t.balance)}</p>
    ${rows.length ? `<table class="tx-table full">
      <thead><tr><th>Date</th><th></th><th>Merchant</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>
      ${rows.map((t2) => `
        <tr>
          <td class="tx-date">${fmtDate(t2.date)}</td>
          <td><span class="chip" style="--chip:${categoryById(t2.category).color}">${categoryById(t2.category).mark}</span></td>
          <td class="tx-name">${esc(t2.merchant)}${t2.note ? `<span class="tx-note">${esc(t2.note)}</span>` : ''}</td>
          <td class="tx-cat">${esc(categoryById(t2.category).name)}</td>
          <td class="tx-amt ${t2.kind === 'income' ? 'is-in' : ''}">${t2.kind === 'income' ? '+' : '−'}${fmtMoney(t2.amount, { cents: true })}</td>
          <td class="tx-actions">
            <button class="icon-btn" data-edit="${t2.id}" type="button" title="Edit">Edit</button>
            <button class="icon-btn danger" data-del="${t2.id}" type="button" title="Delete">Delete</button>
          </td>
        </tr>`).join('')}
      </tbody>
    </table>` : '<p class="empty">No transactions match those filters. Try widening the search — or add the missing entry with the button above.</p>'}
  </section>`;
}

export function bindTransactions(root, rerender) {
  root.querySelector('#txn-search')?.addEventListener('input', (e) => {
    query = e.target.value.trim().toLowerCase();
    const pos = e.target.selectionStart;
    rerender(false);
    const input = root.querySelector('#txn-search');
    input?.focus(); input?.setSelectionRange(pos, pos);
  });
  root.querySelector('#txn-category')?.addEventListener('change', (e) => { categoryFilter = e.target.value; rerender(false); });
  root.querySelector('#txn-kind')?.addEventListener('change', (e) => { kindFilter = e.target.value; rerender(false); });
  root.querySelector('#txn-add')?.addEventListener('click', () => openTxnModal(null, rerender));
  root.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => openTxnModal(getTransaction(b.dataset.edit), rerender)));
  root.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
    const txn = getTransaction(b.dataset.del);
    if (txn && confirm(`Delete “${txn.merchant}” (${fmtMoney(txn.amount, { cents: true })})?`)) { deleteTransaction(txn.id); rerender(false); }
  }));
}

// The add/edit form, shared by the Transactions view and the top-bar button.
export function openTxnModal(txn, rerender) {
  const root = document.querySelector('#modal-root');
  const isEdit = !!txn;
  const today = `${state.month}-15`;
  root.innerHTML = `
  <div class="modal-backdrop">
    <form class="modal" id="txn-form">
      <header><h2>${isEdit ? 'Edit transaction' : 'Add transaction'}</h2>
      <button type="button" class="icon-btn" id="modal-close" aria-label="Close">✕</button></header>
      <label>Date <input type="date" name="date" required value="${txn?.date ?? today}"></label>
      <label>Merchant / source <input type="text" name="merchant" required placeholder="e.g. Fernwood Market" value="${esc(txn?.merchant ?? '')}"></label>
      <label>Category
        <select name="category">
          ${CATEGORIES.map((c) => `<option value="${c.id}" ${txn?.category === c.id ? 'selected' : ''}>${esc(c.name)} (${c.kind})</option>`).join('')}
        </select></label>
      <label>Amount ($) <input type="number" name="amount" required min="0.01" step="0.01" value="${txn?.amount ?? ''}"></label>
      <label>Note <input type="text" name="note" placeholder="Optional" value="${esc(txn?.note ?? '')}"></label>
      <footer>
        <button type="button" class="btn" id="modal-cancel">Cancel</button>
        <button type="submit" class="btn primary">${isEdit ? 'Save changes' : 'Add transaction'}</button>
      </footer>
    </form>
  </div>`;
  const close = () => { root.innerHTML = ''; };
  root.querySelector('#modal-close').addEventListener('click', close);
  root.querySelector('#modal-cancel').addEventListener('click', close);
  root.querySelector('.modal-backdrop').addEventListener('click', (e) => { if (e.target.classList.contains('modal-backdrop')) close(); });
  root.querySelector('#txn-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const patch = {
      date: fd.get('date'), merchant: String(fd.get('merchant')).trim(),
      category: fd.get('category'), amount: Number(fd.get('amount')), note: String(fd.get('note')).trim(),
    };
    if (isEdit) updateTransaction(txn.id, patch); else addTransaction(patch);
    close(); rerender(false);
  });
  root.querySelector('input[name="merchant"]').focus();
}
