/* What does a fresh visitor see on the deployed site?
 *   node code/probe_deployed.mjs
 */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9396;
const url = process.argv[2] || 'https://louxiang.louxiang.workers.dev/';

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1440,900',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-deployed')}`, 'about:blank',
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
await sleep(7000);

const fresh = await evaluate(`(() => {
  const startBtn = document.getElementById('startBtn');
  return {
    state: typeof state !== 'undefined' ? state : '?',
    hasStartBtn: !!startBtn,
    startLabel: startBtn ? startBtn.textContent.trim() : null,
    startVisible: startBtn ? startBtn.offsetParent !== null : null,
    player: typeof player !== 'undefined' && player ? true : false,
    errs: (window.__errs || []).slice(0, 3)
  };
})()`);
const shot1 = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(join(ROOT, 'generated', 'deployed-fresh.png'), Buffer.from(shot1.data, 'base64'));

// 模拟点一下「开始」
await evaluate(`(() => {
  const b = document.getElementById('startBtn');
  if (b) { b.click(); return 'clicked'; }
  return 'no button';
})()`);
await sleep(3500);
const after = await evaluate(`(() => ({
  state: typeof state !== 'undefined' ? state : '?',
  player: typeof player !== 'undefined' && player ? [Math.round(player.x), Math.round(player.z)] : null,
  hud: !!document.getElementById('hud'),
  errs: (window.__errs || []).slice(0, 3)
}))()`);
const shot2 = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(join(ROOT, 'generated', 'deployed-playing.png'), Buffer.from(shot2.data, 'base64'));

console.log('fresh', JSON.stringify(fresh));
console.log('after', JSON.stringify(after));
console.log('errors', errors.slice(0, 3));
ws.close();
chrome.kill();
