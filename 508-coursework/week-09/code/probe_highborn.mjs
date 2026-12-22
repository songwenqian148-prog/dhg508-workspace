/* Probe the highborn contact (a person with power over rats).
 *   node code/probe_highborn.mjs
 */
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9388;
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=0&still=0';

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1280,820',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-highborn')}`, 'about:blank',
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
await send('Page.navigate', { url });
await sleep(6000);

const spawned = await evaluate(`(() => ({
  exists: !!highborn,
  role: highborn && highborn.role,
  title: highborn && highborn.title,
  insight: Math.round(highbornInsight),
  humans: humans.length
}))()`);

// 站到 5 格外，远远看着（无头浏览器帧率低，直接推进 8 秒）
await evaluate(`(() => {
  const hs = highborn;
  player.x = hs.x + 4.5; player.z = hs.z + 1.5;
  for (let i = 0; i < 80; i++) updateHighborn(0.1);
  return true;
})()`);
await sleep(600);
const watched = await evaluate(`(() => ({
  insight: Math.round(highbornInsight),
  stage: highborn.stage,
  alert: hsAlert,
  mul: hsDetectMul
}))()`);

// 再走近，触发警觉
await evaluate(`(() => {
  const hs = highborn;
  player.x = hs.x + 1.4; player.z = hs.z + 1.2;
  updateHighborn(0.1);
  return true;
})()`);
await sleep(600);
const alerted = await evaluate(`(() => ({ alert: hsAlert, mul: hsDetectMul, insight: Math.round(highbornInsight) }))()`);

// 史册
await evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab' }))`);
await sleep(700);
await evaluate(`(() => {
  const tabs = [...document.querySelectorAll('*')].filter((e) => e.textContent === '鼠账');
  if (tabs.length) tabs[tabs.length - 1].click();
  return true;
})()`);
await sleep(600);
const codex = await evaluate(`(() => {
  const t = document.body.innerText;
  const i = t.indexOf('高处的人');
  return { hasSection: i >= 0, sample: i >= 0 ? t.slice(i, i + 120) : '' };
})()`);

console.log('spawned', JSON.stringify(spawned));
console.log('watched', JSON.stringify(watched));
console.log('alerted', JSON.stringify(alerted));
console.log('codex  ', JSON.stringify(codex));
console.log('errors ', errors.slice(0, 3));
ws.close();
chrome.kill();
