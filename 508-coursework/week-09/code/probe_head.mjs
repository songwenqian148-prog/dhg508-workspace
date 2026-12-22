/* Diagnose the attached real head. */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9434;
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=0&still=0';
const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1280,860',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-head')}`, 'about:blank'], { stdio: 'ignore' });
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
  const c = companion;
  const rh = c && c.rig && c.rig.realHead;
  const diag = { b64: typeof HEAD_GLB_B64 !== 'undefined' ? HEAD_GLB_B64.length : -1, loader: typeof THREE.GLTFLoader, failed: REAL_HEAD.failed, error: REAL_HEAD.error || null, loading: REAL_HEAD.loading, proto: !!REAL_HEAD.proto, queue: REAL_HEAD.queue.length };
  const out = { hasRealHead: !!rh, diag: diag };
  if (rh) {
    const box = new THREE.Box3().setFromObject(rh);
    const s = new THREE.Vector3(); box.getSize(s);
    const hb = new THREE.Vector3(); c.rig.head.getWorldPosition(hb);
    out.size = [s.x, s.y, s.z].map(v => Math.round(v*1000)/1000);
    out.headBone = [hb.x, hb.y, hb.z].map(v => Math.round(v*1000)/1000);
    out.headY = Math.round((box.min.y + box.max.y) / 2 * 1000) / 1000;
    out.material = rh.children[0] ? (rh.children[0].material ? rh.children[0].material.type : 'group') : 'none';
  }
  return out;
})()`);
console.log(JSON.stringify(info));
// 正面照：把相机放到 +Z，角色朝 +Z（rotation 0）
await evaluate(`(() => {
  const c = companion;
  c.rig.g.rotation.y = 0;
  const p = c.rig.g.position;
  camFreeze = { x: p.x, y: GROUND_Y + 1.5, z: p.z + 1.2, tx: p.x, ty: GROUND_Y + 1.45, tz: p.z };
  return true;
})()`);
await sleep(700);
let shot = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(join(ROOT, 'generated', 'head-front.png'), Buffer.from(shot.data, 'base64'));
await evaluate(`(() => { const c = companion; c.rig.g.rotation.y = Math.PI; return true; })()`);
await sleep(600);
shot = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(join(ROOT, 'generated', 'head-back.png'), Buffer.from(shot.data, 'base64'));
ws.close(); chrome.kill();
