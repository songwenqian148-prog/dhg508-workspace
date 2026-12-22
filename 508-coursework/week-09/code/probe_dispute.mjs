/* Probe: the historiographical dispute card + death memory in the codex.
 *   node code/probe_dispute.mjs
 */
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9376;
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=2&still=0';

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1280,820',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-dispute')}`, 'about:blank',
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
await sleep(3600);

// 1) 打开九门出尸的观察卡，检查「几种记法」
const dispute = await evaluate(`(() => {
  const def = ERAS[eraIdx].events.find((e) => e.id === 'nineGates');
  UI.openObserve(def, function () {});
  const box = document.getElementById('obsDispute');
  return {
    hasDispute: !!(def && def.dispute && def.dispute.length === 3),
    rows: box ? box.querySelectorAll('.disRow').length : 0,
    text: box ? box.innerText.slice(0, 120) : ''
  };
})()`);
await sleep(600);
await evaluate(`UI.closeObserve(); UI.closeObserve();`);

// 2) 先看「血脉里的死法」这一节在（活着的时候显示空状态）
await evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab' }))`);
await sleep(700);
await evaluate(`(() => {
  const tabs = [...document.querySelectorAll('*')].filter((e) => e.textContent === '鼠账');
  if (tabs.length) tabs[tabs.length - 1].click();
  return true;
})()`);
await sleep(600);
const memory0 = await evaluate(`(() => {
  const t = document.body.innerText;
  const i = t.indexOf('血脉里的死法');
  return { hasSection: i >= 0, sample: i >= 0 ? t.slice(i, i + 90) : '' };
})()`);
await evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape' }))`);
await sleep(400);

// 3) 让这一代死掉，检查 gens 里有没有记下死法
const death = await evaluate(`(() => {
  die('被一只野猫咬断喉咙（测试）');
  const g = gens[gens.length - 1];
  return { gen: player.gen, died: g.died, cause: g.cause };
})()`);

// 4) 复活后打开史册，看「血脉里的死法」里是否出现这一条
await sleep(1800);
const after = await evaluate(`(() => {
  if (state === 'dead') { try { doInherit(); } catch (e) {} }
  return { state: state, hasPup: nest.pups.length };
})()`);
await sleep(900);
await evaluate(`(() => {
  if (typeof UI.toggleCodex === 'function') UI.toggleCodex(true);
  return true;
})()`);
await sleep(500);
await evaluate(`(() => {
  const tabs = [...document.querySelectorAll('*')].filter((e) => e.textContent === '鼠账');
  if (tabs.length) tabs[tabs.length - 1].click();
  return true;
})()`);
await sleep(500);
const memory = await evaluate(`(() => {
  const t = document.body.innerText;
  const i = t.indexOf('血脉里的死法');
  return { hasSection: i >= 0, sample: i >= 0 ? t.slice(i, i + 120) : '', after: ${JSON.stringify(after)} };
})()`);

console.log('dispute', JSON.stringify(dispute));
console.log('memory0', JSON.stringify(memory0));
console.log('death  ', JSON.stringify(death));
console.log('memory ', JSON.stringify(memory));
console.log('errors ', errors.slice(0, 3));
ws.close();
chrome.kill();
