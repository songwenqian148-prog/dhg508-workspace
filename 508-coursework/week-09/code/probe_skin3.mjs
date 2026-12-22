/* Place companion in front of camera, verify, screenshot. */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9430;
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=0&still=0&skin=1';
const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1280,800',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-skin5')}`, 'about:blank'], { stdio: 'ignore' });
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
  const c = companion;
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  dir.y = 0; dir.normalize();
  const px = camera.position.x + dir.x * 2.0;
  const pz = camera.position.z + dir.z * 2.0;
  c.x = px - 0.5; c.z = pz - 0.5;
  c.rig.g.position.set(px, GROUND_Y, pz);
  c.rig.g.rotation.y = Math.atan2(camera.position.x - px, camera.position.z - pz);
  const wp = new THREE.Vector3(); c.rig.mesh.getWorldPosition(wp);
  const to = wp.clone().sub(camera.position).normalize();
  return {
    dist: Math.round(camera.position.distanceTo(wp) * 100) / 100,
    dot: Math.round(to.dot(dir) * 100) / 100,
    at: [Math.round(px * 10) / 10, Math.round(pz * 10) / 10],
    skinned: c.rig.mesh.isSkinnedMesh
  };
})()`);
await sleep(800);
const shot = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(join(ROOT, 'generated', 'skin-front.png'), Buffer.from(shot.data, 'base64'));
console.log(JSON.stringify(info));
ws.close(); chrome.kill();
