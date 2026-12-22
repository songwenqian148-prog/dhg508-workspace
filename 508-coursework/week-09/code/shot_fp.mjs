/* First-person screenshot.
 *   node code/shot_fp.mjs 0 fp-song.png
 */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年', 'index.html');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9368;
const era = process.argv[2] || '0';
const name = process.argv[3] || 'fp.png';
const url = 'file:///' + GAME.replace(/\\/g, '/') + '?era=' + era + '&still=0';

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--window-size=1440,900',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(ROOT, 'artifacts', 'chrome-fp')}`, 'about:blank',
], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let target = null;
for (let i = 0; i < 60 && !target; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    target = list.find((t) => t.type === 'page');
  } catch { /* starting */ }
  if (!target) await sleep(250);
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 1;
const pending = new Map();
const errors = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) {
    const p = pending.get(m.id); pending.delete(m.id);
    m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result);
  } else if (m.method === 'Runtime.exceptionThrown') {
    errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  }
};
const send = (method, params = {}) => {
  const mid = id++;
  ws.send(JSON.stringify({ id: mid, method, params }));
  return new Promise((resolve, reject) => pending.set(mid, { resolve, reject }));
};
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};
const key = (type, code) => evaluate(`window.dispatchEvent(new KeyboardEvent('${type}', { code: '${code}', key: '${code}' }))`);

await send('Page.enable');
await send('Runtime.enable');
await send('Page.navigate', { url });
await sleep(3800);

await key('keydown', 'KeyV');
await sleep(400);
// 往前走一段，让画面有纵深
await key('keydown', 'KeyW');
await sleep(1400);
await key('keyup', 'KeyW');
await sleep(900);

const info = await evaluate(`(() => ({
  firstPerson: typeof firstPerson !== 'undefined' ? firstPerson : null,
  ratVisible: !!(__rat.playerRig && __rat.playerRig.g && __rat.playerRig.g.visible),
  camY: Math.round(camera.position.y * 1000) / 1000,
  player: [Math.round(__rat.player.x * 10) / 10, Math.round(__rat.player.z * 10) / 10]
}))()`);

const shot = await send('Page.captureScreenshot', { format: 'png' });
const out = join(ROOT, 'generated', name);
writeFileSync(out, Buffer.from(shot.data, 'base64'));
console.log('info', JSON.stringify(info));
console.log('shot:', out);

// 切回第三视角，确认鼠的模型回来了
await key('keydown', 'KeyV');
await sleep(1000);
const back = await evaluate(`(() => ({
  firstPerson: firstPerson,
  ratVisible: !!(__rat.playerRig && __rat.playerRig.g && __rat.playerRig.g.visible),
  vignette: document.getElementById('fpVignette').classList.contains('on')
}))()`);
const shot2 = await send('Page.captureScreenshot', { format: 'png' });
const out2 = join(ROOT, 'generated', name.replace(/\.png$/, '-back.png'));
writeFileSync(out2, Buffer.from(shot2.data, 'base64'));
console.log('back', JSON.stringify(back));
console.log('shot2:', out2);
if (errors.length) errors.slice(0, 3).forEach((e) => console.log('ERR', e.slice(0, 120)));
ws.close();
chrome.kill();
