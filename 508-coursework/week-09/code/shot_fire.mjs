/* Light a few fires next to the player and screenshot them.
 *   node code/shot_fire.mjs "?era=0&still=0" 5000 fire-after.png
 */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9354;
const query = process.argv[2] || '?era=0&still=0';
const waitMs = Number(process.argv[3] || 5000);
const name = process.argv[4] || 'fire-after.png';
const url = 'file:///' + GAME.replace(/\\/g, '/') + query;

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1440,900',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-fire')}`, 'about:blank',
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
await sleep(3500);
const running = await evaluate(`!!(window.__rat && window.__rat.player)`);
if (!running) {
  await evaluate(`(() => { const b = document.getElementById('startBtn'); if (b) b.click(); return true; })()`);
  await sleep(1500);
}
const lit = await evaluate(`(() => {
  const r = window.__rat, p = r.player;
  const cx = Math.floor(p.x), cz = Math.floor(p.z);
  let n = 0;
  for (const [dx, dz] of [[1,0],[2,0],[1,1],[2,1]]) {
    try { r.startFire(cx + dx, cz + dz); n++; } catch (e) {}
  }
  return n;
})()`);
await sleep(waitMs);
const state = await evaluate(`(() => ({ fires: window.__rat.fires.length }))()`);
const shot = await send('Page.captureScreenshot', { format: 'png' });
const out = join(ROOT, 'generated', name);
writeFileSync(out, Buffer.from(shot.data, 'base64'));
console.log('lit:', lit, 'state:', JSON.stringify(state), '->', out);
if (errors.length) errors.slice(0, 4).forEach((e) => console.log('ERR', e));
ws.close();
chrome.kill();
