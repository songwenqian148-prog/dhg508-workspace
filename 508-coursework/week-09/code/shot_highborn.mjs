/* Screenshot the highborn contact.
 *   node code/shot_highborn.mjs 3 highborn-1910.png
 */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9390;
const era = process.argv[2] || '3';
const name = process.argv[3] || 'highborn.png';
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=' + era + '&still=0';

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1440,900',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-highborn-shot')}`, 'about:blank',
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
  if (!highborn) return { err: 'no highborn' };
  const hs = highborn;
  player.x = hs.x + 2.6; player.z = hs.z + 2.2;
  camAz = Math.atan2(-(hs.x + 0.5 - player.x), -(hs.z + 0.5 - player.z));
  camDist = 5.2; camPitch = 0.5;
  for (let i = 0; i < 90; i++) updateHighborn(0.1);
  return { role: hs.role, title: hs.title, insight: Math.round(highbornInsight), stage: hs.stage };
})()`);
await sleep(1500);
const shot = await send('Page.captureScreenshot', { format: 'png' });
const out = join(ROOT, 'generated', name);
writeFileSync(out, Buffer.from(shot.data, 'base64'));
console.log('placed', JSON.stringify(placed));
console.log('shot:', out);
ws.close();
chrome.kill();
