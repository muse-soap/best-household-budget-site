# best-household-budget-site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/muse-soap/best-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/muse-soap/best-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**Hearthside Budget** — a complete household budget site for one family, running entirely in the browser from static files. It opens on a dashboard for the month (income, spending, what's left, savings rate, budget-vs-actual bars, upcoming bills and goal progress), and every section is a working tool, not a picture: a transactions ledger with search, filters and an add/edit/delete form that persists in localStorage; per-category budgets you can edit per month, with over-budget warnings; a bills & subscriptions page with due dates, autopay flags and mark-as-paid that feeds the dashboard; savings goals with progress rings and one-click contributions; and an insights page with a six-month savings chart, a category donut, top payees and a budget-health list — all computed live from the same ledger, seeded with a realistic June–November 2026 so no page ever opens empty. A month switcher in the top bar recomputes the whole site, and the layout adapts to a phone with a bottom nav. No libraries, no build step, no network: the charts are hand-drawn SVG and the state lives in one small store module.

## Run it

```sh
node serve.ts
```

then open http://localhost:8080 in a desktop browser (or just open `app/index.html`). The entrypoint `main.ts` (Node 22) copies `app/` and `screenshots/` to the output directory and writes the `dossier.json` summary: `MAKEFUN_OUTPUT_DIR=out node main.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=2vc4mqy2&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
