// Hearthside Budget — the household, its categories, bills, goals and the
// deterministic seed ledger. The seed is generated (never fetched) from a
// fixed PRNG so every first visit shows the same real, complete figures.

export const HOUSEHOLD = {
  name: 'The Bennett Household',
  members: 'Maya, Tom & June',
  home: 'Maple Court, Portland',
  currency: 'USD',
};

export const CATEGORIES = [
  { id: 'salary', name: 'Salary', kind: 'income', color: '#2e7d52', mark: 'SA' },
  { id: 'side-income', name: 'Side income', kind: 'income', color: '#5aa469', mark: 'SI' },
  { id: 'housing', name: 'Housing', kind: 'expense', color: '#31572c', mark: 'HO' },
  { id: 'utilities', name: 'Utilities', kind: 'expense', color: '#bc6c25', mark: 'UT' },
  { id: 'groceries', name: 'Groceries', kind: 'expense', color: '#606c38', mark: 'GR' },
  { id: 'dining', name: 'Dining out', kind: 'expense', color: '#c05621', mark: 'DI' },
  { id: 'transport', name: 'Transport', kind: 'expense', color: '#4361ee', mark: 'TR' },
  { id: 'health', name: 'Health', kind: 'expense', color: '#b56576', mark: 'HE' },
  { id: 'kids', name: 'Kids & school', kind: 'expense', color: '#7f5539', mark: 'KS' },
  { id: 'shopping', name: 'Shopping', kind: 'expense', color: '#6d597a', mark: 'SH' },
  { id: 'subscriptions', name: 'Subscriptions', kind: 'expense', color: '#355070', mark: 'SU' },
  { id: 'home', name: 'Home & garden', kind: 'expense', color: '#8a7b4f', mark: 'HG' },
  { id: 'travel', name: 'Travel', kind: 'expense', color: '#118ab2', mark: 'TV' },
  { id: 'personal', name: 'Personal care', kind: 'expense', color: '#9d6ba8', mark: 'PC' },
  { id: 'gifts', name: 'Gifts', kind: 'expense', color: '#c9184a', mark: 'GI' },
  { id: 'entertainment', name: 'Entertainment', kind: 'expense', color: '#e07a2f', mark: 'EN' },
];

export const categoryById = (id) => CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];
export const expenseCategories = () => CATEGORIES.filter((c) => c.kind === 'expense');
export const incomeCategories = () => CATEGORIES.filter((c) => c.kind === 'income');

// Monthly budget per expense category (the plan the household set in January).
export const BUDGET_PLAN = {
  housing: 2062, utilities: 285, groceries: 920, dining: 380, transport: 430,
  health: 260, kids: 690, shopping: 420, subscriptions: 260, home: 240,
  travel: 300, personal: 150, gifts: 120, entertainment: 160,
};

export const BILLS = [
  { id: 'rent', name: 'Rent — Maple Court', category: 'housing', amount: 1850, dueDay: 2, autopay: true },
  { id: 'mortgage-ins', name: 'HomeSure insurance', category: 'housing', amount: 212, dueDay: 9, autopay: true },
  { id: 'power', name: 'City Power & Light', category: 'utilities', amount: 148, dueDay: 14, autopay: true },
  { id: 'water', name: 'Aqua Municipal Water', category: 'utilities', amount: 62, dueDay: 18, autopay: false },
  { id: 'gas', name: 'Northgas Heating', category: 'utilities', amount: 74, dueDay: 21, autopay: true },
  { id: 'internet', name: 'Fiberline Internet 500', category: 'subscriptions', amount: 69, dueDay: 6, autopay: true },
  { id: 'phones', name: 'Mobile — two lines', category: 'subscriptions', amount: 84, dueDay: 11, autopay: true },
  { id: 'daycare', name: 'Little Acorns Daycare', category: 'kids', amount: 520, dueDay: 5, autopay: false },
  { id: 'piano', name: 'Piano lessons — Ms. Hart', category: 'kids', amount: 120, dueDay: 24, autopay: false },
  { id: 'gym', name: 'FitTrack Plus (family)', category: 'subscriptions', amount: 45, dueDay: 16, autopay: true },
  { id: 'streaming', name: 'Streambox + Melody Music', category: 'subscriptions', amount: 28, dueDay: 27, autopay: true },
  { id: 'car-ins', name: 'Auto insurance — Harbor Mutual', category: 'transport', amount: 168, dueDay: 19, autopay: true },
];

export const GOALS = [
  { id: 'emergency', name: 'Emergency fund', note: 'Six months of essentials, held at Harbor Savings', target: 15000, saved: 11240, monthly: 400, color: '#2e7d52', due: 'Aug 2027' },
  { id: 'kyoto', name: 'Kyoto family trip', note: 'Flights and a week in Kyoto for Maya, Tom & June', target: 5200, saved: 3410, monthly: 350, color: '#118ab2', due: 'Apr 2027' },
  { id: 'car', name: 'Replacement car', note: 'A reliable used wagon before the old one gives up', target: 9000, saved: 2875, monthly: 300, color: '#bc6c25', due: 'Nov 2027' },
  { id: 'college', name: "June's college fund", note: '529 plan, started on her first birthday', target: 25000, saved: 9640, monthly: 250, color: '#6d597a', due: '2038' },
];

// --- deterministic seed generation -------------------------------------------

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MERCHANTS = {
  groceries: ['Fernwood Market', 'Daily Basket', 'Greenacre Grocers', 'Union Food Hall', 'Sunrise Bakery'],
  dining: ['Maple & Rye', 'Noodle Bar Kiku', 'The Copper Pan', 'Bella Forno', 'Taqueria Sol'],
  transport: ['Shellpoint Fuel', 'City Transit — card top-up', 'Park & Ride', 'Metro pass renewal'],
  health: ['Brightpath Pharmacy', 'Dr. Ellis Dental', 'Vision Care Center', 'City Clinic'],
  kids: ['Brookfield School — supplies', 'Toy Chest', 'Kids Closet', 'Swim Club — June'],
  shopping: ['Hartwell & Co.', 'Northbeam Outfitters', 'Paper Trail Books', 'Kids Closet'],
  home: ['Hardware House', 'Garden Lane Nursery', 'Fix-It Plumbing', 'Linen & Oak'],
  travel: ['Skylane Air', 'Harbor Inn', 'Rail Pass Co.', 'Seaside Rentals'],
  personal: ['Willow Salon', 'Everyday Essentials', 'Barber — Tom'],
  gifts: ['Bloom & Stem Florist', 'Paper Trail Books', 'Toy Chest'],
  entertainment: ['Rialto Cinema', 'City Museum', 'Board Game Cafe', 'Maple Court Pool'],
  utilities: ['City Power & Light', 'Aqua Municipal Water', 'Northgas Heating'],
  subscriptions: ['Cloudkeep Storage', 'Melody Music', 'Streambox', 'Newsroom Daily'],
  housing: ['Maple Court Properties', 'HomeSure Insurance'],
  'side-income': ['Freelance design — Maya', 'Weekend tutoring — Tom', 'Sold: porch furniture'],
  salary: ['Northwind Studio — Maya', 'Harbor Logistics — Tom'],
};

// [category, countMin, countMax, amountMin, amountMax] of everyday spending
const EVERYDAY = [
  ['groceries', 6, 9, 48, 186], ['dining', 3, 6, 24, 96], ['transport', 3, 5, 18, 74],
  ['health', 0, 2, 22, 145], ['kids', 1, 3, 18, 88], ['shopping', 1, 4, 26, 168],
  ['home', 0, 2, 19, 132], ['personal', 1, 2, 16, 64], ['gifts', 0, 2, 20, 74],
  ['entertainment', 1, 3, 14, 58], ['subscriptions', 2, 3, 9, 22], ['utilities', 0, 1, 38, 66],
];

const FIXED = [
  { category: 'salary', merchant: 'Northwind Studio — Maya', day: 1, amount: 4860 },
  { category: 'salary', merchant: 'Harbor Logistics — Tom', day: 15, amount: 3940 },
  { category: 'housing', merchant: 'Maple Court Properties', day: 2, amount: 1850, note: 'Monthly rent' },
  { category: 'housing', merchant: 'HomeSure Insurance', day: 9, amount: 212 },
  { category: 'utilities', merchant: 'City Power & Light', day: 14, amount: 148, jitter: 26 },
  { category: 'utilities', merchant: 'Aqua Municipal Water', day: 18, amount: 62, jitter: 9 },
  { category: 'utilities', merchant: 'Northgas Heating', day: 21, amount: 74, jitter: 18 },
  { category: 'subscriptions', merchant: 'Fiberline Internet 500', day: 6, amount: 69 },
  { category: 'subscriptions', merchant: 'Mobile — two lines', day: 11, amount: 84 },
  { category: 'subscriptions', merchant: 'FitTrack Plus (family)', day: 16, amount: 45 },
  { category: 'kids', merchant: 'Little Acorns Daycare', day: 5, amount: 520 },
  { category: 'kids', merchant: 'Piano lessons — Ms. Hart', day: 24, amount: 120 },
  { category: 'transport', merchant: 'Auto insurance — Harbor Mutual', day: 19, amount: 168 },
];

const pad = (n) => String(n).padStart(2, '0');

export function monthKey(year, month) { return `${year}-${pad(month)}`; }
export function monthLabel(key) {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}
export const SEED_MONTHS = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];
export const DEFAULT_MONTH = '2026-11';

export function seedTransactions() {
  const txns = [];
  let seq = 1;
  for (const key of SEED_MONTHS) {
    const [year, month] = key.split('-').map(Number);
    const rand = mulberry32(year * 100 + month);
    const push = (day, category, merchant, amount, note = '') => {
      const kind = categoryById(category).kind;
      txns.push({
        id: `seed-${seq++}`,
        date: `${key}-${pad(Math.min(day, 28))}`,
        month: key,
        category, merchant, note,
        amount: Math.round(amount * 100) / 100,
        kind,
      });
    };
    for (const f of FIXED) {
      const jitter = f.jitter ? (rand() * 2 - 1) * f.jitter : 0;
      push(f.day, f.category, f.merchant, f.amount + jitter, f.note ?? '');
    }
    if (rand() > 0.35) push(20 + Math.floor(rand() * 7), 'side-income', MERCHANTS['side-income'][Math.floor(rand() * 3)], 140 + rand() * 320);
    for (const [cat, lo, hi, aLo, aHi] of EVERYDAY) {
      const count = lo + Math.floor(rand() * (hi - lo + 1));
      const pool = MERCHANTS[cat];
      for (let i = 0; i < count; i++) {
        push(1 + Math.floor(rand() * 28), cat, pool[Math.floor(rand() * pool.length)], aLo + rand() * (aHi - aLo));
      }
    }
    if (key === '2026-08') { // the summer trip, on the record like everything else
      push(9, 'travel', 'Skylane Air', 864, 'Flights — Seaside week');
      push(10, 'travel', 'Seaside Rentals', 690, 'Beach house, 5 nights');
      push(12, 'travel', 'Rail Pass Co.', 96, 'Coastal rail day trip');
    }
    if (key === '2026-10') push(23, 'home', 'Fix-It Plumbing', 214, 'Kitchen tap repair');
    if (key === '2026-11') push(21, 'shopping', 'Northbeam Outfitters', 148, 'Winter coats — June & Maya');
  }
  return txns.sort((a, b) => (a.date < b.date ? -1 : 1));
}
