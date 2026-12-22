/* Probe the neighbour / flora layer.
 *   node code/probe_neighbors.mjs
 */
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9358;
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=' + (process.argv[2] || '5') + '&still=0';

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1440,900',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-nb')}`, 'about:blank',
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
await sleep(4000);

const info = await evaluate(`(() => ({
  era: ERAS[eraIdx].id,
  hasNeighbors: typeof neighborsOf === 'function',
  count: (typeof neighborsOf === 'function' ? neighborsOf(ERAS[eraIdx].id).length : -1),
  hasFlora: typeof eventFloraEffect === 'function',
  ids: ERAS[eraIdx].events.map((e) => e.id)
}))()`);
console.log('info', JSON.stringify(info));

const before = await evaluate(`(() => {
  let trees = 0;
  for (let i = 0; i < NT; i++) if (map[i] === T.TREE) trees++;
  return { trees, flora: (typeof floraL !== 'undefined' ? floraL.length : -1) };
})()`);

const fired = await evaluate(`(() => {
  const def = ERAS[eraIdx].events.find((e) => e.id === 'furnace') || ERAS[eraIdx].events[0];
  triggerHistoryEvent(def);
  let trees = 0;
  for (let i = 0; i < NT; i++) if (map[i] === T.TREE) trees++;
  return { id: def.id, trees, flora: floraL.slice(0, 3) };
})()`);

await evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab' }))`);
await sleep(600);
await evaluate(`(() => {
  const tabs = [...document.querySelectorAll('*')].filter((e) => e.textContent === '鼠账');
  if (tabs.length) tabs[tabs.length - 1].click();
  return true;
})()`);
await sleep(600);
const codex = await evaluate(`(() => {
  const txt = document.body.innerText;
  const i = txt.indexOf('同一时期的其他住户');
  const j = txt.indexOf('跟着人走');
  return {
    hasSection: i >= 0,
    hasStowaway: j >= 0,
    stowaway: j >= 0 ? txt.slice(j, j + 120) : '',
    sample: i >= 0 ? txt.slice(i, i + 160) : txt.slice(0, 120)
  };
})()`);

console.log('before', JSON.stringify(before));
console.log('fired ', JSON.stringify(fired));
console.log('codex ', JSON.stringify(codex));
console.log('errors', errors.slice(0, 3));
ws.close();
chrome.kill();
