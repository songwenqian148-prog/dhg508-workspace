import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9458;
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=0&still=1';
const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1280,720',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-special')}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target = null;
for (let i = 0; i < 60 && !target; i++) {
  try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); target = l.find((t) => t.type === 'page'); } catch {}
  if (!target) await sleep(250);
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 1; const pending = new Map(); const errors = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); }
};
const send = (method, params = {}) => { const mid = id++; ws.send(JSON.stringify({ id: mid, method, params })); return new Promise((res, rej) => pending.set(mid, { resolve: res, reject: rej })); };
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) return { __err: r.exceptionDetails.exception?.description || r.exceptionDetails.text };
  return r.result.value;
};
await send('Page.enable'); await send('Runtime.enable');
await send('Page.navigate', { url });
await sleep(7000);
const before = await evaluate(`(() => ({
  specials: typeof specialNpcs !== 'undefined' ? specialNpcs.map(h => h.special ? h.special.name + '/' + h.special.role : '?') : 'none',
  humans: typeof humans !== 'undefined' ? humans.length : -1
}))()`);
const near = await evaluate(`(() => {
  if (!specialNpcs.length) return { error: 'no specials' };
  const h = specialNpcs[0];
  player.x = h.x + 1.0; player.z = h.z + 1.0;
  witnessed.push(h.special.event);
  return { target: h.special.name, event: h.special.event, x: h.x, z: h.z };
})()`);
await sleep(1600);
const after = await evaluate(`(() => ({
  bubble: specialNpcs[0].bubbleEl ? specialNpcs[0].bubbleEl.textContent : null,
  recognized: typeof recognizedPeople !== 'undefined' ? recognizedPeople.map(p => p.name + '/' + p.role) : []
}))()`);
const shot = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(join(ROOT, 'generated', 'special-npc.png'), Buffer.from(shot.data, 'base64'));
console.log(JSON.stringify({ before, near, after, errors: errors.slice(0, 2) }));
ws.close(); chrome.kill();
