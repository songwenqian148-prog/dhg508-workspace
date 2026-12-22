/* Freeze camera and shoot the skinned companion from front and side. */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9432;
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=0&still=0';
const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1280,860',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-skin6')}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target = null;
for (let i = 0; i < 60 && !target; i++) {
  try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); target = l.find((t) => t.type === 'page'); } catch {}
  if (!target) await sleep(250);
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 1; const pending = new Map();
ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); } };
const send = (method, params = {}) => { const mid = id++; ws.send(JSON.stringify({ id: mid, method, params })); return new Promise((res, rej) => pending.set(mid, { resolve: res, reject: rej })); };
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) return { __err: r.exceptionDetails.exception?.description || r.exceptionDetails.text };
  return r.result.value;
};
await send('Page.enable'); await send('Runtime.enable');
await send('Page.navigate', { url });
await sleep(6500);
const info = await evaluate(`(() => {
  // 找一片完全空着的 3x3，把人放中间
  let best = null;
  for (let y = 3; y < H - 4 && !best; y++) for (let x = 3; x < W - 4 && !best; x++) {
    let ok = true;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!walkableFor(x + dx + 0.5, y + dy + 0.5, false)) ok = false;
    }
    if (ok) best = { x: x, z: y };
  }
  const c = companion;
  c.x = best.x; c.z = best.z;
  c.rig.g.position.set(best.x + 0.5, GROUND_Y, best.z + 0.5);
  c.rig.g.rotation.y = Math.PI;
  const cx = best.x + 0.5, cz = best.z + 0.5;
  window.__cx = cx; window.__cz = cz;
  // 找一个能站人的机位，避免相机卡进墙里
  let cam = null;
  for (const off of [[0, 2.2], [2.2, 0], [0, -2.2], [-2.2, 0], [1.8, 1.8], [-1.8, 1.8]]) {
    if (walkableFor(cx + off[0], cz + off[1], false)) { cam = { x: cx + off[0], z: cz + off[1] }; break; }
  }
  cam = cam || { x: cx, z: cz + 2.2 };
  camFreeze = { x: cam.x, y: GROUND_Y + 1.15, z: cam.z, tx: cx, ty: GROUND_Y + 1.0, tz: cz };
  return { at: [cx, cz], cam: [cam.x, cam.z], skinned: c.rig.mesh.isSkinnedMesh };
})()`);
await sleep(900);
let shot = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(join(ROOT, 'generated', 'skin-front.png'), Buffer.from(shot.data, 'base64'));
await evaluate(`(() => { camFreeze = { x: window.__cx + 1.9, y: GROUND_Y + 1.15, z: window.__cz, tx: window.__cx, ty: GROUND_Y + 1.05, tz: window.__cz }; return true; })()`);
await sleep(700);
shot = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(join(ROOT, 'generated', 'skin-side.png'), Buffer.from(shot.data, 'base64'));
console.log(JSON.stringify(info));
ws.close(); chrome.kill();
