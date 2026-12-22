/* Check nameplates exist and are positioned. */
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9444;
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=0&still=1';
const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=900,600',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-plate')}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target = null;
for (let i = 0; i < 60 && !target; i++) {
  try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); target = l.find((t) => t.type === 'page'); } catch {}
  if (!target) await sleep(250);
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 1; const pending = new Map(); const errs = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); }
  else if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
};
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
  if (typeof companion !== 'undefined' && companion) {
    const c = companion;
    const p = c.rig.g.position;
    camFreeze = { x: p.x + 0.4, y: GROUND_Y + 1.3, z: p.z + 2.0, tx: p.x, ty: GROUND_Y + 1.0, tz: p.z };
  }
  return {
    hasFn: typeof updateNameplates,
    plates: Array.from(document.querySelectorAll('div')).filter(d => /·/.test(d.textContent || '') && d.style.position === 'fixed')
      .map(d => ({ text: d.textContent, display: d.style.display, top: d.style.top, left: d.style.left }))
  };
})()`);
await sleep(1200);
const after = await evaluate(`(() => ({
  plates: Array.from(document.querySelectorAll('div')).filter(d => /·/.test(d.textContent || '') && d.style.position === 'fixed')
    .map(d => ({ text: d.textContent, display: d.style.display, top: d.style.top }))
}))()`);
console.log(JSON.stringify(info));
console.log(JSON.stringify(after));
console.log('errors', JSON.stringify(errs.slice(0, 2)));
ws.close(); chrome.kill();
