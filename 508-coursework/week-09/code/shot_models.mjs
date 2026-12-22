/* Screenshot the cat and human models up close.
 *   node code/shot_models.mjs 0 models.png
 */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9364;
const era = process.argv[2] || '0';
const name = process.argv[3] || 'models.png';
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=' + era + '&still=0';

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1440,900',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-models')}`, 'about:blank',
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
await sleep(3800);

// 相机在玩家身后；前向 = -offset 的水平分量
const spawned = await evaluate(`(() => {
  const p = __rat.player;
  const kinds = (typeof HUMAN_KINDS !== 'undefined' && HUMAN_KINDS.length) ? HUMAN_KINDS : ['peasant'];
  const fx = -Math.sin(camAz), fz = -Math.cos(camAz);
  const sx = -fz, sz = fx;
  spawnCat(p.x + fx * 1.5 + sx * 0.4, p.z + fz * 1.5 + sz * 0.4);
  spawnHuman(kinds[0], p.x + fx * 2.3 + sx * 1.3, p.z + fz * 2.3 + sz * 1.3, {});
  spawnHuman(kinds[1] || kinds[0], p.x + fx * 2.5 - sx * 1.1, p.z + fz * 2.5 - sz * 1.1, {});
  camDist = 5.2; camPitch = 0.58;
  return { cats: __rat.cats.length, humans: __rat.humans.length, kinds: kinds.slice(0, 3) };
})()`);
await sleep(1600);

// 猫转向镜头，镜头再压低一点
const info = await evaluate(`(() => {
  const p = __rat.player;
  for (const c of __rat.cats) {
    if (!c.rig || !c.rig.g) continue;
    c.rig.g.rotation.y = Math.atan2(p.x - c.rig.g.position.x, p.z - c.rig.g.position.z);
  }
  camDist = 4.7; camPitch = 0.46;
  const c0 = __rat.cats[0];
  return {
    cue: c0 && c0.rig ? c0.rig.cue.visible : null,
    pos: c0 && c0.rig ? c0.rig.g.position.toArray().map((v) => Math.round(v * 100) / 100) : null,
    pupils: c0 && c0.rig ? c0.rig.eyes.length : null
  };
})()`);
await sleep(1400);

const shot = await send('Page.captureScreenshot', { format: 'png' });
const out = join(ROOT, 'generated', name);
writeFileSync(out, Buffer.from(shot.data, 'base64'));
console.log('spawned', JSON.stringify(spawned), 'cat', JSON.stringify(info));
console.log('shot:', out);
if (errors.length) errors.slice(0, 3).forEach((e) => console.log('ERR', e.slice(0, 120)));
ws.close();
chrome.kill();
