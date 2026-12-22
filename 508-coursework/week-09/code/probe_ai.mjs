/* Probe pathfinding and stuck humans.
 *   node code/probe_ai.mjs
 */
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9400;
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=0&still=0';

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1024,700',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-ai')}`, 'about:blank',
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
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 1;
const pending = new Map();
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) {
    const p = pending.get(m.id); pending.delete(m.id);
    m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result);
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
await sleep(6000);

// 1) 路径本身是否可走
const pathCheck = await evaluate(`(() => {
  const start = [player.x, player.z];
  const far = randWalkable(() => true);
  if (!far) return { err: 'no far tile' };
  const p = navPath(start[0], start[1], far.x + 0.5, far.y + 0.5, false);
  if (!p) return { err: 'no path' };
  let bad = 0;
  for (const wp of p) if (!walkableFor(wp.x, wp.z, false)) bad++;
  return { points: p.length, bad, far: far };
})()`);

// 2) 8 秒里每个人走了多远、有没有卡住
const move = await evaluate(`new Promise((resolve) => {
  const t0 = humans.map((h) => [h.x, h.z, h.stuckT || 0]);
  setTimeout(() => {
    const rows = humans.map((h, i) => ({
      moved: Math.round(Math.hypot(h.x - t0[i][0], h.z - t0[i][1]) * 100) / 100,
      stuckT: Math.round((h.stuckT || 0) * 100) / 100,
      state: h.state,
      timer: Math.round((h.chaseT || 0) * 10) / 10
    }));
    resolve({ rows: rows, stuck: rows.filter((r) => r.moved < 0.6).length });
  }, 8000);
})`);

console.log('path', JSON.stringify(pathCheck));
console.log('move', JSON.stringify(move));
ws.close();
chrome.kill();
