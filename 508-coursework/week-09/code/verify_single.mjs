/* Verify the single-file build runs on its own.
 *   node code/verify_single.mjs
 */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const FILE = process.argv[2] ? join(ROOT, process.argv[2]) : join(ROOT, 'deploy', 'louxiang', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9394;
const url = 'file:///' + FILE.replace(/\\/g, '/') + '?era=0&still=0';

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1280,800',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-single')}`, 'about:blank',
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
await sleep(6000);
const state = await evaluate(`(() => ({
  state: typeof state !== 'undefined' ? state : '?',
  player: typeof player !== 'undefined' && player ? [Math.round(player.x), Math.round(player.z)] : null,
  era: typeof ERAS !== 'undefined' ? ERAS[eraIdx].id : '?',
  companion: typeof companion !== 'undefined' && companion ? companion.name : null,
  errs: (window.__errs || []).slice(0, 3)
}))()`);
const shot = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(join(ROOT, 'generated', 'single-file.png'), Buffer.from(shot.data, 'base64'));
console.log('state', JSON.stringify(state));
console.log('errors', errors.slice(0, 3));
ws.close();
chrome.kill();
