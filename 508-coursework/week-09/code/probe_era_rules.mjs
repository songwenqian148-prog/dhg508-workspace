/* Probe the per-era rules.
 *   node code/probe_era_rules.mjs
 */
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9370;

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1280,800',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-rules')}`, 'about:blank',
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
const base = 'file:///' + GAME.replace(/\\/g, '/');

await send('Page.enable');
await send('Runtime.enable');

for (let era = 0; era < 6; era++) {
  errors = [];
  await send('Page.navigate', { url: base + '?era=' + era + '&still=0' });
  await sleep(3400);
  const info = await evaluate(`(() => {
    const before = {
      verb: eraVerb(),
      detectMul: eraDetectMul,
      food: (() => { let n = 0; for (let i = 0; i < NT; i++) if (map[i] === T.FOOD) n++; return n; })(),
      stam: Math.round(player.stam)
    };
    if (ERAS[eraIdx].id === 'manchuria1910') { worldTime = DAY_LEN * 0.72; nightMix = 1; }  // 冷只在夜里
    eraTimer = 0.05;   // 逼下一次规则事件立刻发生
    return before;
  })()`);
  await sleep(1600);
  const after = await evaluate(`(() => ({
    verb: eraVerb(),
    detectMul: eraDetectMul,
    sweep: eraSweep,
    food: (() => { let n = 0; for (let i = 0; i < NT; i++) if (map[i] === T.FOOD) n++; return n; })(),
    stam: Math.round(player.stam),
    hp: Math.round(player.hp)
  }))()`);
  console.log(`era ${era} ${info.verb} | detect ${info.detectMul}→${after.detectMul} sweep ${after.sweep}`
    + ` | food ${info.food}→${after.food} | stam ${info.stam}→${after.stam} | err ${errors.length}`);
  if (errors.length) errors.slice(0, 2).forEach((e) => console.log('   ERR', e.slice(0, 110)));
}

ws.close();
chrome.kill();
