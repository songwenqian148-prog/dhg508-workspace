/* Verify quest consequences, save/continue and highborn marker. */
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9414;
const base = 'file:///' + GAME.replace(/\\/g, '/');
const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1280,800',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-final')}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target = null;
for (let i = 0; i < 60 && !target; i++) {
  try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); target = l.find((t) => t.type === 'page'); } catch {}
  if (!target) await sleep(250);
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 1; const pending = new Map(); const errors = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); }
  else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
};
const send = (method, params = {}) => { const mid = id++; ws.send(JSON.stringify({ id: mid, method, params })); return new Promise((res, rej) => pending.set(mid, { resolve: res, reject: rej })); };
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) return { __err: r.exceptionDetails.exception?.description || r.exceptionDetails.text };
  return r.result.value;
};
await send('Page.enable'); await send('Runtime.enable');

// ---- 1) 960 支线 + 后果 ----
await send('Page.navigate', { url: base + '?era=0&still=0' });
await sleep(6000);
const q1 = await evaluate(`(() => {
  const before = { food: (() => { let n = 0; for (let i = 0; i < NT; i++) if (map[i] === T.FOOD) n++; return n; })(), stage: companion.quest.stage };
  player.x = companion.x + 0.9; player.z = companion.z + 0.9;
  acceptCompanionQuest();
  for (let i = 0; i < 3; i++) { player.carrying = 1; giveCompanionFood(); }
  const after = {
    stage: companion.quest.stage,
    flag: !!(typeof questFlags !== 'undefined' && questFlags.song),
    food: (() => { let n = 0; for (let i = 0; i < NT; i++) if (map[i] === T.FOOD) n++; return n; })(),
    log: (typeof questLog !== 'undefined') ? questLog.length : -1
  };
  return { before, after };
})()`);

// ---- 2) 存档 + 继续 ----
const saved = await evaluate(`(() => { saveGame(); const d = loadGame(); return d ? { era: d.era, gens: d.gens.length, flags: Object.keys(d.questFlags || {}).length } : null; })()`);
await send('Page.navigate', { url: base + '' });
await sleep(5000);
const cont = await evaluate(`(() => {
  const btn = document.getElementById('continueBtn');
  return { hasBtn: !!btn, label: btn ? btn.textContent : null };
})()`);
await evaluate(`(() => { const b = document.getElementById('continueBtn'); if (b) b.click(); return true; })()`);
await sleep(2500);
const resumed = await evaluate(`(() => ({
  state: state, era: ERAS[eraIdx].id, gens: gens.length,
  flag: !!(typeof questFlags !== 'undefined' && questFlags.song)
}))()`);

// ---- 3) 1958 躲藏支线 + 高处的人标记 ----
await send('Page.navigate', { url: base + '?era=4&still=0' });
await sleep(6000);
const q4 = await evaluate(`(() => {
  acceptCompanionQuest();
  sweepHidden = true;
  updateCompanionQuest(0.1);
  return { stage: companion.quest.stage, flag: !!(typeof questFlags !== 'undefined' && questFlags.sparrows1958) };
})()`);
const hb = await evaluate(`(() => {
  for (let i = 0; i < 60; i++) updateHighborn(0.1);
  return { role: highborn.role, insight: Math.round(highbornInsight), marker: highborn.marker ? highborn.marker.textContent : 'none' };
})()`);

console.log('q960  ', JSON.stringify(q1));
console.log('save  ', JSON.stringify(saved), JSON.stringify(cont));
console.log('resume', JSON.stringify(resumed));
console.log('q1958 ', JSON.stringify(q4), JSON.stringify(hb));
console.log('errors', errors.slice(0, 3));
ws.close(); chrome.kill();
