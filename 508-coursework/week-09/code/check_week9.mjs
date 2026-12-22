/* Week 9 self-check.
 *
 *   node code/check_week9.mjs
 *
 * Checks the deliverables (files, Markdown links, bibliography shape) and opens
 * the slide deck + the game in headless Chrome to make sure they still run.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const WEEK = join(HERE, '..');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const GAME = join(WEEK, '..', 'final project', '陋巷纪年', 'index.html');
const PORT = 9356;

const pass = [];
const fail = [];
const ok = (m) => pass.push(m);
const bad = (m) => fail.push(m);

/* ---------- 1. required files ---------- */
const REQUIRED = [
  'README.md', 'instructions.md',
  'research/design-document.md', 'research/research-journal.md', 'research/bibliography.md',
  'research/reading-notes.md', 'research/content-pass.md', 'research/graphics-pass.md', 'research/multispecies-pass.md', 'research/popular-readings.md', 'research/first-person.md', 'research/era-rules.md', 'research/dispute-and-memory.md', 'research/companion.md', 'research/llm-judge.md', 'research/npc-quests.md', 'research/deployment.md', 'research/performance.md',
  'presentation/outline.md', 'presentation/deck.html',
  'presentation/react/package.json', 'presentation/react/src/slides.json', 'presentation/slides.json',
  'generated/game-shot.png', 'generated/game-shot-era6.png',
  'generated/fire-single.png', 'generated/fire-after.png',
  'generated/codex-unseen.png', 'generated/neighbours.png',
];
for (const f of REQUIRED) {
  const p = join(WEEK, f);
  if (existsSync(p) && statSync(p).size > 100) ok(`file ${f}`);
  else bad(`missing or empty: ${f}`);
}

/* ---------- 2. Markdown links ---------- */
const MD = [
  'README.md', 'research/design-document.md', 'research/research-journal.md',
  'research/bibliography.md', 'research/reading-notes.md', 'research/content-pass.md',
  'research/graphics-pass.md', 'presentation/outline.md',
];
let linkCount = 0;
const broken = [];
for (const f of MD) {
  const full = join(WEEK, f);
  if (!existsSync(full)) continue;
  const text = readFileSync(full, 'utf8');
  const re = /\]\(([^)\s]+)\)/g;
  let m;
  while ((m = re.exec(text))) {
    const target = m[1];
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    const clean = target.split('#')[0];
    if (!clean) continue;
    linkCount++;
    const resolved = join(dirname(full), clean);
    if (!existsSync(resolved)) broken.push(`${f} -> ${target}`);
  }
}
if (!broken.length) ok(`markdown links resolve (${linkCount} internal links)`);
else broken.slice(0, 8).forEach((b) => bad(`broken link: ${b}`));

/* ---------- 3. bibliography shape ---------- */
const bib = readFileSync(join(WEEK, 'research', 'bibliography.md'), 'utf8');
const sections = (bib.match(/^## /gm) || []).length;
const twoId = /de Bondt[\s\S]*?Roadsides[\s\S]*?65–71/.test(bib);
const rees = /Rees[\s\S]*?127–149/.test(bib);
const vande = /Vandewalle[\s\S]*?643–663/.test(bib);
const status = (bib.match(/`通读`/g) || []).length;
if (sections >= 4) ok(`bibliography has ${sections} sections`);
else bad(`bibliography sections: ${sections}`);
if (twoId && rees && vande) ok('three core works present with page locators');
else bad('a core work or its page range is missing');
if (status >= 3) ok(`${status} entries marked 通读`);
else bad(`only ${status} entries marked 通读`);

/* ---------- 4. the three works appear in deck + outline ---------- */
const deck = readFileSync(join(WEEK, 'presentation', 'deck.html'), 'utf8');
const outline = readFileSync(join(WEEK, 'presentation', 'outline.md'), 'utf8');
const names = ['de Bondt', 'Rees', 'Vandewalle'];
for (const n of names) {
  if (deck.includes(n) && outline.includes(n)) ok(`"${n}" cited in deck and outline`);
  else bad(`"${n}" missing from deck or outline`);
}

/* ---------- 5. browser: deck + game ---------- */
const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1440,900',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(WEEK, 'artifacts', 'chrome-check')}`, 'about:blank',
], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let target = null;
for (let i = 0; i < 60 && !target; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    target = list.find((t) => t.type === 'page');
  } catch { /* starting */ }
  if (!target) await sleep(250);
}
if (!target) {
  bad('headless chrome did not start');
} else {
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 1;
  const pending = new Map();
  const errors = [];
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id); pending.delete(m.id);
      m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result);
    } else if (m.method === 'Runtime.exceptionThrown') {
      errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    }
  };
  const send = (method, params = {}) => {
    const mid = id++;
    ws.send(JSON.stringify({ id: mid, method, params }));
    return new Promise((resolve, reject) => pending.set(mid, { resolve, reject }));
  };
  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  await send('Page.enable');
  await send('Runtime.enable');

  // deck
  await send('Page.navigate', { url: 'file:///' + join(WEEK, 'presentation', 'deck.html').replace(/\\/g, '/') });
  await sleep(1800);
  const slides = await evaluate(`document.querySelectorAll('.slide').length`);
  const pager = await evaluate(`(document.getElementById('pager') || {}).textContent || ''`);
  if (slides === 12) ok('deck.html loads with 12 slides');
  else bad(`deck.html slides: ${slides}`);
  if (/12$/.test(pager.trim())) ok(`deck pager shows ${pager.trim()}`);
  else bad(`deck pager: ${pager}`);

  // game
  await send('Page.navigate', { url: 'file:///' + GAME.replace(/\\/g, '/') + '?era=2&still=0' });
  await sleep(4000);
  const gameOk = await evaluate(`!!(window.__rat && window.__rat.player)`);
  const impactOk = await evaluate(`(() => { const r = window.__rat; if (!r) return null;
    r.impact.plague = 31; r.checkImpact();
    return { unseen: (r.unseenL || []).length, echoes: (r.echoL || []).length }; })()`);
  if (gameOk) ok('game boots and exposes __rat');
  else bad('game did not boot');
  if (impactOk && impactOk.unseen >= 1) ok(`unseen consequences fire (${impactOk.unseen})`);
  else bad(`unseen consequences: ${JSON.stringify(impactOk)}`);
  if (errors.length) errors.slice(0, 3).forEach((e) => bad('page error: ' + e.slice(0, 120)));
  else ok('no page errors');
  ws.close();
}

/* ---------- report ---------- */
console.log('--- week 9 checks ---');
for (const p of pass) console.log('  ok   ' + p);
for (const f of fail) console.log('  FAIL ' + f);
console.log(`\n${pass.length} passed, ${fail.length} failed`);
chrome.kill();
process.exit(fail.length ? 1 : 0);
