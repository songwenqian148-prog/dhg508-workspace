/* Screenshot the tile labels.
 *   node code/shot_labels.mjs
 */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9402;
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=0&still=0';

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1440,900',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-labels')}`, 'about:blank',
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

const placed = await evaluate(`(() => {
  // 找一格粮食，把鼠放到它旁边
  let best = null;
  for (let i = 0; i < NT; i++) {
    if (map[i] !== T.FOOD) continue;
    const x = i % W, y = (i / W) | 0;
    if (x < 4 || y < 4 || x > W - 5 || y > H - 5) continue;
    best = { x: x, y: y }; break;
  }
  if (!best) return { err: 'no food' };
  player.x = best.x + 0.5; player.z = best.y + 1.6;
  camDist = 4.8; camPitch = 0.62;
  return { food: best, labels: document.querySelectorAll('.tileLabel').length };
})()`);
await sleep(1200);
const shown = await evaluate(`(() => {
  const els = [...document.querySelectorAll('.tileLabel')].filter((e) => e.style.display !== 'none');
  return { visible: els.length, texts: els.map((e) => e.textContent).slice(0, 8) };
})()`);
const shot = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(join(ROOT, 'generated', 'labels.png'), Buffer.from(shot.data, 'base64'));
console.log('placed', JSON.stringify(placed));
console.log('shown', JSON.stringify(shown));
ws.close();
chrome.kill();
