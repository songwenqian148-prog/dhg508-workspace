/* Skinned humans: put one crowd human in front of the camera. */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9426;
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=0&still=0&skin=1';
const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1440,900',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-skin3')}`, 'about:blank'], { stdio: 'ignore' });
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
  const h = humans[0];
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  const p = camera.position.clone().add(dir.clone().multiplyScalar(2.2));
  const gy = GROUND_Y;
  h.rig.g.position.set(p.x, gy, p.z);
  h.x = p.x; h.z = p.z;
  h.rig.g.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z);
  return {
    skinned: h.rig.mesh ? h.rig.mesh.isSkinnedMesh : false,
    kind: h.rig.cfg ? 'cfg' : 'no',
    at: [Math.round(p.x*10)/10, Math.round(p.z*10)/10]
  };
})()`);
await sleep(1000);
const shot = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(join(ROOT, 'generated', 'skin-front.png'), Buffer.from(shot.data, 'base64'));
console.log(JSON.stringify(info));
ws.close(); chrome.kill();
