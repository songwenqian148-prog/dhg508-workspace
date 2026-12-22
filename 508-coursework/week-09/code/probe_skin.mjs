/* Inspect the skinned human: bbox, bone positions, screenshot. */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9422;
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=0&still=0';
const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1440,900',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-skin')}`, 'about:blank'], { stdio: 'ignore' });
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
  if (!c || !c.rig) return { err: 'no companion rig' };
  const m = c.rig.mesh;
  m.geometry.computeBoundingBox();
  const bb = m.geometry.boundingBox;
  const wp = new THREE.Vector3(); m.getWorldPosition(wp);
  const bones = c.rig.skeleton.bones.map(b => {
    const v = new THREE.Vector3(); b.getWorldPosition(v);
    return [b.name, Math.round(v.x*100)/100, Math.round(v.y*100)/100, Math.round(v.z*100)/100];
  });
  return {
    type: c.rig.type, hasMesh: !!m, skinned: m.isSkinnedMesh === true,
    bbox: [bb.min.x, bb.min.y, bb.min.z, bb.max.x, bb.max.y, bb.max.z].map(v => Math.round(v*100)/100),
    world: [wp.x, wp.y, wp.z].map(v => Math.round(v*100)/100),
    bones: bones.slice(0, 6),
    pos: [c.x, c.z]
  };
})()`);
// 站在人前方 3 米，稍微俯视
await evaluate(`(() => {
  const c = companion;
  player.x = c.x + 0.5; player.z = c.z + 2.6;
  camAz = Math.atan2(-(c.x - player.x), -(c.z - player.z));
  camDist = 3.6; camPitch = 0.42;
  return true;
})()`);
await sleep(1200);
const shot = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(join(ROOT, 'generated', 'skin-check.png'), Buffer.from(shot.data, 'base64'));
console.log(JSON.stringify(info));
ws.close(); chrome.kill();
