/* A clean shot of food sacks, crates and trees. */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9410;
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=0&still=0';
const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1440,900',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-props')}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target = null;
for (let i = 0; i < 60 && !target; i++) {
  try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); target = l.find((t) => t.type === 'page'); } catch {}
  if (!target) await sleep(250);
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 1; const pending = new Map();
ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); } };
const send = (method, params = {}) => { const mid = id++; ws.send(JSON.stringify({ id: mid, method, params })); return new Promise((res, rej) => pending.set(mid, { resolve: res, reject: rej })); };
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) return { __err: r.exceptionDetails.exception?.description || r.exceptionDetails.text };
  return r.result.value;
};
await send('Page.enable'); await send('Runtime.enable');
await send('Page.navigate', { url });
await sleep(6000);
const placed = await evaluate(`(() => {
  let best = null;
  for (let i = 0; i < NT; i++) {
    if (map[i] !== T.FOOD) continue;
    const x = i % W, y = (i / W) | 0;
    if (x < 5 || y < 5 || x > W - 6 || y > H - 6) continue;
    let open = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const t = map[idx(x + dx, y + dy)];
      if (t === T.GROUND || t === T.DIRT || t === T.PUDDLE) open++;
    }
    let wallNear = 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (map[idx(x + dx, y + dy)] === T.WALL) wallNear++;
    if (open >= 8 && wallNear === 0) { best = { x: x, y: y }; break; }
  }
  if (!best) return { err: 'none' };
  player.x = best.x + 1.8; player.z = best.y + 1.9;
  camAz = Math.atan2(-(best.x + 0.5 - player.x), -(best.y + 0.5 - player.z));
  camDist = 5.6; camPitch = 0.58;
  return best;
})()`);
await sleep(1200);
const shot = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(join(ROOT, 'generated', 'props-closeup.png'), Buffer.from(shot.data, 'base64'));
console.log('placed', JSON.stringify(placed));
ws.close(); chrome.kill();
