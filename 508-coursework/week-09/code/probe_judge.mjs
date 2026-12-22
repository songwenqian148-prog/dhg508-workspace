/* Probe the LLM judge at the end of a run.
 *   node code/probe_judge.mjs
 */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9392;
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=2&still=0';

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1440,900',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-judge')}`, 'about:blank',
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

// 造一点履历，然后结束这一局
await evaluate(`(() => {
  companion.trust = 58;
  highbornInsight = 7; checkHighborn();
  player.hp = 0; gameOver(false);
  return true;
})()`);
await sleep(1200);
const local = await evaluate(`(() => {
  const el = document.getElementById('judgePanel');
  return el ? { shown: el.style.display !== 'none', title: el.querySelector('.jpTitle').textContent } : null;
})()`);
await sleep(9000);
const final = await evaluate(`(() => {
  const el = document.getElementById('judgePanel');
  return el ? {
    title: el.querySelector('.jpTitle').textContent,
    text: el.querySelector('.jpText').textContent.slice(0, 160),
    scores: el.querySelector('.jpScores').textContent
  } : null;
})()`);
const shot = await send('Page.captureScreenshot', { format: 'png' });
const out = join(ROOT, 'generated', 'judge-ending.png');
writeFileSync(out, Buffer.from(shot.data, 'base64'));

console.log('local', JSON.stringify(local));
console.log('final', JSON.stringify(final));
console.log('errors', errors.slice(0, 3));
console.log('shot:', out);
ws.close();
chrome.kill();
