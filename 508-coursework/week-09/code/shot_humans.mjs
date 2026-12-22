/* Close-up of the humans that belong to an era.
 *   node code/shot_humans.mjs 5 humans-2020.png
 */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9366;
const era = process.argv[2] || '5';
const name = process.argv[3] || 'humans.png';
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=' + era + '&still=0';

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1440,900',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-humans')}`, 'about:blank',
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

const spawned = await evaluate(`(() => {
  const p = __rat.player;
  const kinds = Object.keys(ERAS[eraIdx].humans || HUMAN_KINDS || {});
  const fx = -Math.sin(camAz), fz = -Math.cos(camAz);
  const sx = -fz, sz = fx;
  const picks = kinds.slice(0, 3);
  picks.forEach((k, i) => {
    spawnHuman(k, p.x + fx * 2.2 + sx * (i - 1) * 1.1, p.z + fz * 2.2 + sz * (i - 1) * 1.1, {});
  });
  camDist = 4.8; camPitch = 0.40;
  return { picks, humans: __rat.humans.length };
})()`);
await sleep(1500);
const turned = await evaluate(`(() => {
  // 让新生成的人转向镜头
  const p = __rat.player;
  for (const h of __rat.humans) {
    if (!h.rig || !h.rig.g) continue;
    const d = Math.hypot(h.rig.g.position.x - p.x, h.rig.g.position.z - p.z);
    if (d < 5) h.rig.g.rotation.y = Math.atan2(p.x - h.rig.g.position.x, p.z - h.rig.g.position.z) + Math.PI;
  }
  camDist = 4.6; camPitch = 0.36;
  return true;
})()`);
await sleep(1400);

const shot = await send('Page.captureScreenshot', { format: 'png' });
const out = join(ROOT, 'generated', name);
writeFileSync(out, Buffer.from(shot.data, 'base64'));
console.log('spawned', JSON.stringify(spawned), 'turned', turned);
console.log('shot:', out);
if (errors.length) errors.slice(0, 3).forEach((e) => console.log('ERR', e.slice(0, 120)));
ws.close();
chrome.kill();
