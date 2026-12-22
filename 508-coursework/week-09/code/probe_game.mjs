/* Read the game state after a few seconds of real time.
 *   node code/probe_game.mjs "?era=2&still=0" 8000
 */
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const GAME = join(HERE, '..', '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9350;
const query = process.argv[2] || '?era=2';
const waitMs = Number(process.argv[3] || 8000);
const url = 'file:///' + GAME.replace(/\\/g, '/') + query;

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1280,800',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(HERE, '..', 'artifacts', 'chrome-probe-game')}`, 'about:blank',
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
if (!target) { console.error('chrome did not start'); process.exit(1); }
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
await send('Page.navigate', { url });
await sleep(2500);
// if ?era= has already put us in a running game, do not restart it
const running = await evaluate(`!!(window.__rat && window.__rat.player)`);
if (!running) {
  await evaluate(`(() => { const b = document.getElementById('startBtn'); if (b) b.click(); return true; })()`);
  await sleep(1200);
}
await evaluate(`(() => { window.__rat.impact.plague = 31; window.__rat.checkImpact(); return true; })()`);
const before = await evaluate(`(() => { const r = window.__rat; return r ? { eraIdx: r.eraIdx, plague: +(r.impact.plague).toFixed(2) } : 'no __rat'; })()`);
await sleep(waitMs);
const after = await evaluate(`(() => { const r = window.__rat;
  return r ? {
    eraIdx: r.eraIdx,
    grain: +(r.impact.grain).toFixed(2),
    plague: +(r.impact.plague).toFixed(2),
    water: +(r.impact.water).toFixed(2),
    unseen: (r.unseenL || []).length,
    echoes: (r.echoL || []).length,
    humans: r.humans ? r.humans.length : null,
  } : 'no __rat'; })()`);
console.log('before:', JSON.stringify(before));
console.log('after :', JSON.stringify(after));
if (errors.length) { console.log('errors:'); errors.slice(0, 5).forEach((e) => console.log(' -', e)); }
ws.close();
chrome.kill();
