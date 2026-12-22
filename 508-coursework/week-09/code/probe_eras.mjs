/* Loop all six eras: check neighbours data, codex section, JS errors.
 *   node code/probe_eras.mjs
 */
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9362;
const base = 'file:///' + GAME.replace(/\\/g, '/');

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1280,800',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-eras')}`, 'about:blank',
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
let errors = [];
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

for (let era = 0; era < 6; era++) {
  errors = [];
  await send('Page.navigate', { url: base + '?era=' + era + '&still=0' });
  await sleep(3500);
  const info = await evaluate(`(() => {
    const nb = (typeof neighborsOf === 'function') ? neighborsOf(ERAS[eraIdx].id) : [];
    return {
      id: ERAS[eraIdx].id, nb: nb.length, kinds: nb.map((n) => n.kind).join(','),
      who: (typeof companion !== 'undefined' && companion) ? companion.name + '/' + companion.role : '—',
      high: (typeof highborn !== 'undefined' && highborn) ? highborn.role : '—'
    };
  })()`);
  console.log(`era ${era}: ${info.id} neighbours=${info.nb} [${info.kinds}] 认得你=${info.who} 高处=${info.high} errors=${errors.length}`);
  if (errors.length) errors.slice(0, 2).forEach((e) => console.log('   ERR', e.slice(0, 100)));
}

ws.close();
chrome.kill();
