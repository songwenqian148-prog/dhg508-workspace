/* Open the codex on the ledger tab and screenshot it.
 *   node code/shot_codex.mjs "?era=2&still=0"
 */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9352;
const query = process.argv[2] || '?era=2&still=0';
const url = 'file:///' + GAME.replace(/\\/g, '/') + query;

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1440,900',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-codex')}`, 'about:blank',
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
await sleep(3000);
// force a few unseen entries, then open the ledger
await evaluate(`(() => { const r = window.__rat; r.impact.plague = 31; r.impact.grain = 16; r.checkImpact(); return true; })()`);
await evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab' }))`);
await sleep(700);
const tabbed = await evaluate(`(() => {
  const tabs = [...document.querySelectorAll('*')].filter((e) => e.textContent === '鼠账');
  if (tabs.length) { tabs[tabs.length - 1].click(); return 'clicked'; }
  return 'no tab';
})()`);
await sleep(700);
const shot = await send('Page.captureScreenshot', { format: 'png' });
const out = join(ROOT, 'generated', 'codex-unseen.png');
writeFileSync(out, Buffer.from(shot.data, 'base64'));
console.log('tab:', tabbed, 'shot:', out);
ws.close();
chrome.kill();
