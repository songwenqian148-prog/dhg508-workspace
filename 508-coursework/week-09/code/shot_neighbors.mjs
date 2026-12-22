/* Screenshot the codex ledger with the new neighbour section.
 *   node code/shot_neighbors.mjs 4 neighbours.png
 */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9360;
const era = process.argv[2] || '4';
const name = process.argv[3] || 'neighbours.png';
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=' + era + '&still=0';

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1440,900',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-nb-shot')}`, 'about:blank',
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
await sleep(4000);
// 让 1958 的土高炉事件当场发生，砍掉几棵树
await evaluate(`(() => {
  const def = ERAS[eraIdx].events.find((e) => e.id === 'furnace');
  if (def) triggerHistoryEvent(def);
  return true;
})()`);
await sleep(500);
await evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab' }))`);
await sleep(700);
await evaluate(`(() => {
  const tabs = [...document.querySelectorAll('*')].filter((e) => e.textContent === '鼠账');
  if (tabs.length) tabs[tabs.length - 1].click();
  return true;
})()`);
await sleep(700);
await evaluate(`(() => {
  const els = [...document.querySelectorAll('div')].filter((e) => e.scrollHeight > e.clientHeight + 150 && e.clientHeight > 200);
  if (els.length) els[0].scrollTop = els[0].scrollHeight;
  return els.length;
})()`);
await sleep(500);
const shot = await send('Page.captureScreenshot', { format: 'png' });
const out = join(ROOT, 'generated', name);
writeFileSync(out, Buffer.from(shot.data, 'base64'));
console.log('shot:', out);
ws.close();
chrome.kill();
