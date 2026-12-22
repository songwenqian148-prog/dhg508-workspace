/* Close-up of a cat. */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9438;
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=0&still=1';
const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1280,860',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-cat')}`, 'about:blank'], { stdio: 'ignore' });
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
await sleep(7000);
const info = await evaluate(`(() => {
  const c = cats[0];
  if (!c) return { err: 'no cat' };
  const g = c.rig.g;
  const box = new THREE.Box3().setFromObject(g);
  const size = new THREE.Vector3(); box.getSize(size);
  const ctr = new THREE.Vector3(); box.getCenter(ctr);
  camFreeze = { x: ctr.x + 1.1, y: ctr.y + 0.65, z: ctr.z + 1.1, tx: ctr.x, ty: ctr.y, tz: ctr.z };
  const big = [];
  g.traverse(o => {
    if (!o.isMesh) return;
    const b = new THREE.Box3().setFromObject(o); const s = new THREE.Vector3(); b.getSize(s);
    if (Math.max(s.x, s.y, s.z) > 0.18) {
      big.push({ type: o.geometry.type, size: [s.x, s.y, s.z].map(v => Math.round(v*1000)/1000),
        color: o.material && o.material.color ? o.material.color.getHexString() : '?',
        parent: o.parent && o.parent.type });
    }
  });
  return { big: big,
    parts: (() => { let n = 0; g.traverse(o => { if (o.isMesh) n++; }); return n; })(),
    size: [size.x, size.y, size.z].map(v => Math.round(v*100)/100), center: [ctr.x, ctr.y, ctr.z].map(v => Math.round(v*100)/100) };
})()`);
await sleep(1000);
let shot = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(join(ROOT, 'generated', 'cat-closeup.png'), Buffer.from(shot.data, 'base64'));
// 换个角度：侧面
await evaluate(`(() => {
  const c = cats[0]; const g = c.rig.g;
  const box = new THREE.Box3().setFromObject(g); const ctr = new THREE.Vector3(); box.getCenter(ctr);
  camFreeze = { x: ctr.x + 1.4, y: ctr.y + 0.5, z: ctr.z + 0.2, tx: ctr.x, ty: ctr.y, tz: ctr.z };
  return true;
})()`);
await sleep(700);
shot = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(join(ROOT, 'generated', 'cat-side.png'), Buffer.from(shot.data, 'base64'));
console.log(JSON.stringify(info));
ws.close(); chrome.kill();
