// Hearthside Budget — entrypoint for this make.fun "best household budget site" entry (Node 22,
// standard library only).
//
// What ships: app/ holds the whole site as plain static files (HTML, CSS and ES modules, no build
// step, nothing fetched over the network); a browser opens it at app/index.html. The site is a
// household budget planner: a monthly dashboard with budget-versus-actual bars, a transactions
// ledger with add/edit/filter persisted in localStorage, per-category budgets with a month
// switcher, a bills and subscriptions list, savings goals, and an insights view whose charts are
// hand-drawn SVG.
//
// What this program does: it stages the site for the grader by copying app/ and screenshots/ from
// beside this file into the output directory, then writes dossier.json there — the summary the
// judge reads (the screenshots, the first load's files and bytes, and the entry source) — using
// the vendored make.fun library. vendor/makefun-frontend.ts is deliberately left exactly as the
// kit shipped it: dossier.json has to come out byte for byte the way the scorer's own copy
// writes it.
//
// Preview locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
const appOut = join(out, 'app');
cpSync(join(here, 'app'), appOut, { recursive: true });

// A small receipt for whoever runs this: how many files the site actually shipped with. Counted
// from the staged copy, so the number describes what the grader receives rather than whatever
// happens to sit in the source tree. It writes nothing to the output directory itself.
const stagedFiles = readdirSync(appOut, { recursive: true }).filter((name) => statSync(join(appOut, name)).isFile());
console.log(`hearthside-budget: staged ${stagedFiles.length} app files into ${appOut}`);
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
