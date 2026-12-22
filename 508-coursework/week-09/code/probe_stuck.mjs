/* Measure stuck/bump rates for humans and cats by stepping the AI directly. */
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9442;
const ERA = Number(process.argv[2] || 0);
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=' + ERA + '&still=1';
const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=800,600',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-stuck')}`, 'about:blank'], { stdio: 'ignore' });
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

const result = await evaluate(`(() => {
  const dt = 1 / 60;
  const stats = { humans: {}, cats: {} };
  const track = (arr, key) => {
    const rec = arr.map(e => ({ x: e.x, z: e.z, stuck: 0, bump: 0, inWall: 0, steps: 0 }));
    for (let s = 0; s < 2400; s++) {
      for (let i = 0; i < arr.length; i++) {
        const e = arr[i], r = rec[i];
        const px = e.x, pz = e.z;
        if (key === 'cat') updateCat(e, dt); else updateHuman(e, dt);
        const moved = Math.hypot(e.x - px, e.z - pz);
        r.steps++;
        if (moved < 0.0004) r.stuck++;
        if (moved < 0.002) r.bump++;
        const t = tileAtPos(e.x, e.z);
        if (t === T.WALL) r.inWall++;
      }
    }
    return rec.map(r => ({ stuck: r.stuck, bump: r.bump, inWall: r.inWall, steps: r.steps,
      stuckPct: Math.round(r.stuck / r.steps * 1000) / 10,
      bumpPct: Math.round(r.bump / r.steps * 1000) / 10,
      wallPct: Math.round(r.inWall / r.steps * 1000) / 10 }));
  };
  stats.humans = track(humans.filter(h => !h.cross && !h.fleeing), 'human');
  stats.cats = track(cats, 'cat');
  return stats;
})()`);
const agg = (arr) => ({ n: arr.length, bumpMax: Math.max(...arr.map(x => x.bumpPct)), bumpAvg: Math.round(arr.reduce((s, x) => s + x.bumpPct, 0) / arr.length * 10) / 10, wall: arr.reduce((s, x) => s + x.inWall, 0) });
console.log('era', ERA, JSON.stringify({ humans: agg(result.humans), cats: agg(result.cats) }));
ws.close(); chrome.kill();
