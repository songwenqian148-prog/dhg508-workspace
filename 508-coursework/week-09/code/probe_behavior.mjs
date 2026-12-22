/* 验证人的感知：贴脸发现 / 藏起来不发现 / 追丢后去找 */
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9464;
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=0&still=1';
const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1280,720',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-behavior')}`, 'about:blank'], { stdio: 'ignore' });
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
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); }
};
const send = (method, params = {}) => { const mid = id++; ws.send(JSON.stringify({ id: mid, method, params })); return new Promise((res, rej) => pending.set(mid, { resolve: res, reject: rej })); };
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) return { __err: r.exceptionDetails.exception?.description || r.exceptionDetails.text };
  return r.result.value;
};
await send('Page.enable'); await send('Runtime.enable');
await send('Page.navigate', { url });
await sleep(7000);

const setup = await evaluate(`(() => {
  const h = humans[0];
  h.state = 'patrol'; h.chaseT = 0; h.alertT = 0;
  player.hideT = 0; player.hidden = false; player.carrying = 0;
  player.x = h.x + 0.8; player.z = h.z + 0.8;
  return { kind: h.kind, x: h.x, z: h.z, humanState: h.state };
})()`);
await sleep(1200);
const near = await evaluate(`(() => {
  const h = humans[0];
  return { state: h.state, lastX: h.lastX, lastZ: h.lastZ };
})()`);

const hide = await evaluate(`(() => {
  const h = humans[0];
  h.state = 'patrol'; h.alertT = 0; h.chaseT = 0;
  player.hideT = 6; player.x = h.x + 0.7; player.z = h.z + 0.7;
  return true;
})()`);
await sleep(1200);
const hidden = await evaluate(`(() => {
  const h = humans[0];
  return { state: h.state, hideT: player.hideT };
})()`);

const lost = await evaluate(`(() => {
  const h = humans[0];
  player.hideT = 0; h.state = 'chase'; h.chaseT = 0.05; h.lastX = player.x; h.lastZ = player.z;
  return true;
})()`);
await sleep(900);
const afterLost = await evaluate(`(() => {
  const h = humans[0];
  return { state: h.state, alertT: h.alertT };
})()`);

console.log(JSON.stringify({ setup, near, hidden, afterLost, errors: errors.slice(0, 2) }));
ws.close(); chrome.kill();
