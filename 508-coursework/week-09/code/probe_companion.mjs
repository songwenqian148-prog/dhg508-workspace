/* Probe the companion (a person who knows the rat).
 *   node code/probe_companion.mjs
 */
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9382;
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=0&still=0';

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1280,820',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-companion')}`, 'about:blank',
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
  exists: !!companion,
  name: companion && companion.name,
  role: companion && companion.role,
  trust: companion && companion.trust,
  bowl: companion && [companion.bowlX, companion.bowlZ],
  outcasts: typeof OUTCASTS,
  era: ERAS[eraIdx] && ERAS[eraIdx].id,
  def: !!(typeof OUTCASTS !== 'undefined' && OUTCASTS[ERAS[eraIdx].id]),
  player: player ? [Math.round(player.x), Math.round(player.z)] : null,
  humans: humans.length,
  state: typeof state !== 'undefined' ? state : '?',
  errs: (window.__errs || []).slice(0, 3)
}))()`);
console.log('spawned', JSON.stringify(spawned));

// 把鼠挪到人旁边，喂一口
const fed = await evaluate(`(() => {
  player.x = companion.x + 0.2; player.z = companion.z + 0.2;
  player.carrying = 1;
  const before = companion.trust;
  giveCompanionFood();
  return { before, after: companion.trust, carrying: player.carrying };
})()`);

// 拉高信任，看留粮与给东西
const high = await evaluate(`(() => {
  companion.trust = 50; checkCompanion();
  companionBowlT = 0;
  updateCompanion(0.05);
  const bowl = getT(companion.bowlX, companion.bowlZ);
  companion.trust = 92; checkCompanion();
  return {
    bowlFood: bowl === T.FOOD, scraps: companion.scraps,
    gift: companion.giftGiven, stage: companion.line
  };
})()`);

// 史册里应当有「一个认得你的人」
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
  const i = t.indexOf('一个认得你的人');
  return { hasSection: i >= 0, sample: i >= 0 ? t.slice(i, i + 110) : '' };
})()`);

console.log('spawned', JSON.stringify(spawned));
console.log('fed    ', JSON.stringify(fed));
console.log('high   ', JSON.stringify(high));
console.log('codex  ', JSON.stringify(codex));
console.log('errors ', errors.slice(0, 3));
ws.close();
chrome.kill();
