// Hearthside Budget — hand-drawn SVG charts. No library: each function takes
// plain data and returns an SVG string the views drop into the page.

import { fmtMoney } from './store.js';

const shortMonth = (key) => new Date(`${key}-15T12:00:00`).toLocaleDateString('en-US', { month: 'short' });

// Grouped bars: income vs spending for each month, with the selected month lit.
export function monthlyBars(series, selectedMonth) {
  const w = 640, h = 240, base = 198, top = 14;
  const max = Math.max(...series.flatMap((s) => [s.income, s.spent])) * 1.12;
  const slot = w / series.length;
  const barW = Math.min(26, slot / 3.4);
  let out = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Income and spending by month">`;
  for (const frac of [0.25, 0.5, 0.75, 1]) {
    const y = base - (base - top) * frac;
    out += `<line x1="0" y1="${y}" x2="${w}" y2="${y}" class="grid"/>`;
  }
  series.forEach((s, i) => {
    const cx = slot * i + slot / 2;
    const ih = ((base - top) * s.income) / max;
    const sh = ((base - top) * s.spent) / max;
    const active = s.month === selectedMonth;
    out += `<rect x="${cx - barW - 3}" y="${base - ih}" width="${barW}" height="${ih}" rx="4" class="bar-income ${active ? 'is-active' : ''}"><title>${shortMonth(s.month)} income ${fmtMoney(s.income)}</title></rect>`;
    out += `<rect x="${cx + 3}" y="${base - sh}" width="${barW}" height="${sh}" rx="4" class="bar-spent ${active ? 'is-active' : ''}"><title>${shortMonth(s.month)} spending ${fmtMoney(s.spent)}</title></rect>`;
    out += `<text x="${cx}" y="${base + 22}" class="axis ${active ? 'is-active' : ''}" text-anchor="middle">${shortMonth(s.month)}</text>`;
    if (active) out += `<text x="${cx}" y="${base - Math.max(ih, sh) - 8}" class="axis-value" text-anchor="middle">${fmtMoney(s.balance)} saved</text>`;
  });
  out += `<line x1="0" y1="${base}" x2="${w}" y2="${base}" class="baseline"/></svg>`;
  return out;
}

// Donut of category shares with a total in the middle.
export function donutChart(slices, total) {
  const size = 210, r = 82, cx = size / 2, cy = size / 2, width = 30;
  let angle = -Math.PI / 2;
  let out = `<svg class="chart donut" viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category">`;
  for (const s of slices) {
    const frac = total > 0 ? s.spent / total : 0;
    const a2 = angle + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x1 = cx + r * Math.cos(angle), y1 = cy + r * Math.sin(angle);
    const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
    out += `<path d="M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}" fill="none" stroke="${s.color}" stroke-width="${width}"><title>${s.name} ${fmtMoney(s.spent)}</title></path>`;
    angle = a2;
  }
  out += `<text x="${cx}" y="${cy - 4}" class="donut-total" text-anchor="middle">${fmtMoney(total)}</text>`;
  out += `<text x="${cx}" y="${cy + 18}" class="donut-label" text-anchor="middle">spent</text></svg>`;
  return out;
}

// A savings-goal progress ring.
export function progressRing(percent, color, size = 92) {
  const r = (size - 12) / 2, c = 2 * Math.PI * r, mid = size / 2;
  const clamped = Math.max(0, Math.min(100, percent));
  return `<svg class="ring" viewBox="0 0 ${size} ${size}" role="img" aria-label="${clamped.toFixed(0)} percent saved">
    <circle cx="${mid}" cy="${mid}" r="${r}" class="ring-track"/>
    <circle cx="${mid}" cy="${mid}" r="${r}" class="ring-fill" stroke="${color}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - clamped / 100)}" transform="rotate(-90 ${mid} ${mid})"/>
    <text x="${mid}" y="${mid + 5}" class="ring-text" text-anchor="middle">${clamped.toFixed(0)}%</text></svg>`;
}

// A single-value trend: savings per month as an area chart.
export function savingsArea(series) {
  const w = 640, h = 150, base = 122, top = 12, padX = 30;
  const max = Math.max(...series.map((s) => s.balance), 1) * 1.15;
  const step = (w - padX * 2) / (series.length - 1);
  const points = series.map((s, i) => [padX + step * i, base - ((base - top) * s.balance) / max]);
  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  let out = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Amount saved each month">`;
  out += `<path d="${line} L ${w - padX} ${base} L ${padX} ${base} Z" class="area-fill"/>`;
  out += `<path d="${line}" class="area-line"/>`;
  points.forEach((p, i) => {
    out += `<circle cx="${p[0]}" cy="${p[1]}" r="4" class="area-dot"><title>${shortMonth(series[i].month)} saved ${fmtMoney(series[i].balance)}</title></circle>`;
    out += `<text x="${p[0]}" y="${base + 20}" class="axis" text-anchor="middle">${shortMonth(series[i].month)}</text>`;
  });
  out += `<line x1="0" y1="${base}" x2="${w}" y2="${base}" class="baseline"/></svg>`;
  return out;
}
