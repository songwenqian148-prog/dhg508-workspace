/* Probe the companion quest + unique outfits.
 *   node code/probe_quest.mjs
 */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9412;
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=0&still=0';

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1440,900',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-quest')}`, 'about:blank',
], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let target = null;
for (let i = 0; i < 60 && !target; i++) {
  try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); target = l.find((t) => t.type === 'page'); } catch {}
  if (!target) await sleep(250);
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 1; const pending = new Map(); const errors = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); }
  else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
};
const send = (method, params = {}) => { const mid = id++; ws.send(JSON.stringify({ id: mid, method, params })); return new Promise((res, rej) => pending.set(mid, { resolve: res, reject: rej })); };
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) return { __err: r.exceptionDetails.exception?.description || r.exceptionDetails.text };
  return r.result.value;
};

await send('Page.enable'); await send('Runtime.enable');
await send('Page.navigate', { url });
await sleep(6000);

const before = await evaluate(`(() => ({
  name: companion && companion.name,
  kind: companion && companion.rig && companion.rig.cfg ? companion.rig.cfg.hat : '?',
  quest: companion && companion.quest ? companion.quest.stage : null,
  title: companion && companion.quest ? companion.quest.def.title : null,
  marker: companion && companion.marker ? companion.marker.textContent : 'no marker'
}))()`);

// 站到旁边，按 E 接支线
const accepted = await evaluate(`(() => {
  player.x = companion.x + 0.9; player.z = companion.z + 0.9;
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' }));
  return { stage: companion.quest.stage };
})()`);
await sleep(700);
const afterAccept = await evaluate(`(() => ({
  stage: companion.quest.stage,
  marker: companion.marker ? companion.marker.textContent : 'none',
  hud: (document.querySelector('#obj') || {}).innerText ? 'yes' : 'no'
}))()`);

// 连喂三口，完成支线
const done = await evaluate(`(() => {
  for (let i = 0; i < 3; i++) { player.carrying = 1; giveCompanionFood(); }
  return {
    stage: companion.quest.stage,
    progress: companion.quest.progress,
    trust: Math.round(companion.trust),
    marker: companion.marker ? companion.marker.textContent : 'none'
  };
})()`);
await sleep(600);
const ach = await evaluate(`(() => ({
  done: (achievements || []).indexOf('questDone') >= 0 || (typeof ACH !== 'undefined'),
  marker: companion.marker ? companion.marker.textContent : 'none'
}))()`);

// 拍照
await evaluate(`(() => {
  camDist = 4.4; camPitch = 0.42;
  camAz = Math.atan2(-(companion.x + 0.5 - player.x), -(companion.z + 0.5 - player.z));
  return true;
})()`);
await sleep(1200);
const shot = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(join(ROOT, 'generated', 'npc-quest.png'), Buffer.from(shot.data, 'base64'));

console.log('before ', JSON.stringify(before));
console.log('accept ', JSON.stringify(accepted), JSON.stringify(afterAccept));
console.log('done   ', JSON.stringify(done), JSON.stringify(ach));
console.log('errors ', errors.slice(0, 3));
ws.close(); chrome.kill();
