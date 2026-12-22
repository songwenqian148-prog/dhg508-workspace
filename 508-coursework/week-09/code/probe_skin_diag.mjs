/* Diagnose: is the skinned human in front of the camera and visible? */
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9428;
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=0&still=0&skin=1';
const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=800,600',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-skin4')}`, 'about:blank'], { stdio: 'ignore' });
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
  const m = h.rig.mesh;
  const wp = new THREE.Vector3(); m.getWorldPosition(wp);
  const dir = new THREE.Vector3(); camera.getWorldDirection(dir);
  const to = wp.clone().sub(camera.position);
  return {
    humans: humans.length,
    meshVisible: m.visible, frustumCulled: m.frustumCulled,
    parentChain: (() => { let p = m, out = []; while (p) { out.push(p.type); p = p.parent; } return out; })(),
    world: [wp.x, wp.y, wp.z].map(v => Math.round(v*100)/100),
    cam: [camera.position.x, camera.position.y, camera.position.z].map(v => Math.round(v*100)/100),
    dot: Math.round(to.normalize().dot(dir) * 100) / 100,
    dist: Math.round(camera.position.distanceTo(wp) * 100) / 100,
    skinned: m.isSkinnedMesh,
    matType: m.material.type, matSide: m.material.side, transparent: m.material.transparent,
    skinIndexCount: m.geometry.attributes.skinIndex ? m.geometry.attributes.skinIndex.count : -1,
    posCount: m.geometry.attributes.position.count,
    sceneChildren: scene.children.length
  };
})()`);
console.log(JSON.stringify(info));
ws.close(); chrome.kill();
