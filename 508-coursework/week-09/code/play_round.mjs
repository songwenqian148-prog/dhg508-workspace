/* 自动玩一把：收集碎片 → 摆案板 → 看结局。截图到 generated/play-*.png */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9452;
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=0&still=1';

const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1280,720',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-play')}`, 'about:blank'], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target = null;
for (let i = 0; i < 60 && !target; i++) {
  try {
    const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    target = l.find((t) => t.type === 'page');
  } catch {}
  if (!target) await sleep(250);
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 1;
const pending = new Map();
const logs = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.method === 'Runtime.consoleAPICalled') {
    logs.push({ type: m.params.type, text: (m.params.args || []).map((a) => a.value ?? a.description ?? '').join(' ') });
  }
  if (m.method === 'Runtime.exceptionThrown') {
    logs.push({ type: 'exception', text: m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text });
  }
  if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); }
};
const send = (method, params = {}) => { const mid = id++; ws.send(JSON.stringify({ id: mid, method, params })); return new Promise((res, rej) => pending.set(mid, { resolve: res, reject: rej })); };
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) return { __err: r.exceptionDetails.exception?.description || r.exceptionDetails.text };
  return r.result.value;
};
const shot = async (name) => {
  const s = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(ROOT, 'generated', name), Buffer.from(s.data, 'base64'));
};
const step = (label, value) => console.log(`[${label}]`, typeof value === 'string' ? value : JSON.stringify(value));

await send('Page.enable');
await send('Runtime.enable');
await send('Page.navigate', { url });
await sleep(7000);

// 1. 开始
let info = await evaluate(`(() => { const b = document.getElementById('startBtn'); if (b) b.click(); return typeof state !== 'undefined' ? state : 'no state'; })()`);
await sleep(4000);
step('start', info);
await shot('play-1-start.png');

// 2. 收集碎片（把鼠挪到碎片旁，按 E 的真实路径）
let collectedInfo = await evaluate(`(() => {
  const out = [];
  if (typeof fragmentPickups === 'undefined') return { error: 'no fragmentPickups' };
  for (const p of fragmentPickups) {
    if (p.taken) continue;
    if (typeof player !== 'undefined' && player) { player.x = p.x; player.z = p.z; }
    if (typeof collectFragment === 'function') collectFragment();
    out.push(p.def.name);
  }
  return { count: collected.length, names: out.slice(0, 12) };
})()`);
step('collect', collectedInfo);
await shot('play-2-collected.png');

// 3. 观察三件史事
let wit = await evaluate(`(() => {
  const ids = ERAS[eraIdx].events.slice(0, 3).map(e => e.id);
  for (const id of ids) { if (witnessed.indexOf(id) < 0) witnessed.push(id); }
  if (typeof computeObjective === 'function') computeObjective();
  else if (typeof objectiveHTML === 'function' && typeof UI !== 'undefined' && UI.els && UI.els.objective) UI.els.objective.innerHTML = objectiveHTML();
  return { witnessed: witnessed.slice(0, 5), witCount: eraWitnessCount() };
})()`);
step('witness', wit);

// 4. 开案板 + 自动摆
let board = await evaluate(`(() => {
  if (typeof toggleBoard === 'function') toggleBoard();
  if (typeof autoAssign === 'function') autoAssign();
  if (typeof renderBoard === 'function') renderBoard();
  const fs = fragmentsState();
  return { found: fs.found, hyps: fs.hyps.map(h => h.title + ':' + (h.done ? '成立' : h.count + '/' + h.need)) };
})()`);
step('board', board);
await sleep(400);
await shot('play-3-board.png');

// 5. 结局
let ending = await evaluate(`(() => {
  const el = document.getElementById('board');
  if (el) el.style.display = 'none';
  if (typeof boardOpen !== 'undefined') boardOpen = false;
  const ce = chapterEnding();
  if (typeof UI !== 'undefined' && UI.showInterlude) UI.showInterlude(ERAS[eraIdx], null, function () {});
  return ce;
})()`);
step('ending', ending);
await sleep(600);
await shot('play-4-ending.png');

const errs = logs.filter((l) => l.type === 'error' || l.type === 'exception');
console.log('ERRORS', JSON.stringify(errs.slice(0, 5)));
ws.close();
chrome.kill();
