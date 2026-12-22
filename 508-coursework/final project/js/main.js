import { Input } from './core/input.js';
import { Audio } from './core/audio.js';
import { Hud } from './ui/hud.js';
import { Screens } from './ui/screens.js';
import { Interact } from './ui/interact.js';
import { Transition } from './ui/transition.js';
import { newState, load, hasSave, save, clearSave, addTrait, computeStats, organTotal, dominantTrait } from './core/state.js';
import { PART_MAP, canUnlock, meetsRequires } from './data/parts.js';
import { ENDINGS } from './data/traits.js';
import { CELL_ERAS, CREATURE_ERAS, TRIBE_ERA } from './data/stages.js';
import { getSprite } from './render/sprites.js';
import { CellStage } from './stages/cellStage.js';

const audio = new Audio();
const input = new Input(document.getElementById('gl'));
const hud = new Hud();
const screens = new Screens(audio);
const interact = new Interact({
  root: document.getElementById('interact'),
  title: document.getElementById('iTitle'),
  desc: document.getElementById('iDesc'),
  actions: document.getElementById('iActions')
}, audio);
const transition = new Transition(document.getElementById('fx'));

let state = newState();
let current = null;

function buyPart(id) {
  const o = PART_MAP[id];
  if (!o) return false;
  if (!canUnlock(o, state.stage)) return false;
  if (!meetsRequires(o, state.parts)) return false;
  const lv = state.parts[id] || 0;
  if (lv >= o.max) return false;
  const cost = o.cost[lv];
  if (state.dna < cost) return false;
  state.dna -= cost;
  state.parts[id] = lv + 1;
  audio.up();
  if (current && current.refreshStats) current.refreshStats();
  save(state);
  return true;
}

const app = {
  get state() { return state; },
  audio, input, hud, screens, interact, transition,
  sprite: getSprite,
  showFatal(msg) { showFatal(msg); },
  save() { save(state); },
  toast(msg) { screens.toast(msg); },
  openEvolve() {
    screens.openEvolve(state, state.stage, (id) => buyPart(id));
  },
  openBuild() {
    if (current && current.openBuild) current.openBuild();
  },
  advanceStage(name) {
    save(state);
    state.era = 0;
    setStage(name);
  },
  goToEnding() {
    if (current && current.stop) current.stop();
    current = null;
    hud.hide();
    state.phase = 'ending';
    clearSave();
    const key = dominantTrait(state.traits);
    const ending = ENDINGS[key] || ENDINGS.balance;
    screens.showEnding(ending, state, Object.assign({}, state.stats, {
      onAgain: () => {
        state = newState();
        screens.showMenu(menuHandlers());
        audio.ensure();
      }
    }));
  }
};

async function setStage(name) {
  if (current && current.stop) current.stop();
  current = null;
  const info = stageEraInfo(name, state.era || 0);
  await transition.play(info);
  if (name === 'cell') {
    current = new CellStage(app);
    await current.start();
  } else {
    screens.showLoading(name === 'creature' ? '正在生成三维生物世界…' : '正在生成族群世界…');
    try {
      const mod = name === 'creature'
        ? await import('./stages/creatureStage.js')
        : await import('./stages/tribeStage.js');
      const Cls = name === 'creature' ? mod.CreatureStage : mod.TribeStage;
      current = new Cls(app);
      await current.start();
    } catch (err) {
      screens.hideLoading();
      screens.toast('三维引擎加载失败，请检查网络连接');
      console.error(err);
      return;
    }
    screens.hideLoading();
  }
  state.stage = name;
  state.phase = name;
  save(state);
}

function stageEraInfo(name, i) {
  const list = name === 'cell' ? CELL_ERAS : name === 'creature' ? CREATURE_ERAS : [TRIBE_ERA];
  const idx = Math.max(0, Math.min(list.length - 1, i | 0));
  return list[idx];
}

function menuHandlers() {
  return {
    onStart: () => {
      audio.ensure();
      state = newState();
      clearSave();
      screens.hideMenu();
      setStage('cell');
    },
    onContinue: hasSave() ? () => {
      audio.ensure();
      const s = load();
      if (!s) return;
      state = s;
      screens.hideMenu();
      setStage(state.stage || 'cell');
    } : null,
    onSound: () => {
      audio.enabled = !audio.enabled;
      state.flags.sound = audio.enabled;
      return audio.enabled;
    }
  };
}

input.onPress = (k) => {
  if (state.phase === 'menu') {
    if (k === 'space' || k === 'enter') menuHandlers().onStart();
    return;
  }
  if (interact.active) { interact.key(k); return; }
  if (current && current.onPress) current.onPress(k);
};

window.addEventListener('resize', () => {
  transition.resize();
  if (current && current.onResize) current.onResize();
});

let last = performance.now();
let loopErrored = false;
function loop(t) {
  const dt = Math.min(0.05, (t - last) / 1000);
  last = t;
  if (current) {
    try {
      current.update(dt);
      current.render();
    } catch (err) {
      if (!loopErrored) {
        loopErrored = true;
        console.error(err);
        showFatal('更新/渲染异常：' + ((err && err.message) || err));
      }
    }
  }
  requestAnimationFrame(loop);
}

screens.showMenu(menuHandlers());

(function () {
  const qs = new URLSearchParams(location.search);
  const jump = qs.get('stage');
  if (jump === 'cell' || jump === 'creature' || jump === 'tribe') {
    if (jump !== 'cell' && organTotal(state.parts) === 0) {
      state.parts = { flagellum: 2, nucleus: 2, eyes: 2, jaw: 2, spikes: 1, fins: 1 };
    }
    screens.hideMenu();
    setStage(jump);
    if (qs.get('auto') === '1') {
      const iv = setInterval(() => {
        const intro = document.getElementById('intro');
        const btn = document.getElementById('introBtn');
        if (intro && btn && !intro.classList.contains('hidden')) {
          btn.click();
          clearInterval(iv);
        }
      }, 200);
      setTimeout(() => clearInterval(iv), 30000);
    }
  }
})();

requestAnimationFrame(loop);

function showFatal(msg) {
  let el = document.getElementById('fatal');
  if (!el) {
    el = document.createElement('div');
    el.id = 'fatal';
    document.body.appendChild(el);
  }
  el.textContent = '运行提示：' + msg + '　（按 P 可切换后处理；请把此信息反馈给我）';
  el.classList.add('show');
}
window.addEventListener('error', (e) => showFatal(e.message || 'unknown'));
window.addEventListener('unhandledrejection', (e) => showFatal((e.reason && e.reason.message) || String(e.reason)));
(function () {
  const gl = document.getElementById('gl');
  if (gl) {
    gl.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); showFatal('WebGL 上下文丢失'); });
    gl.addEventListener('webglcontextrestored', () => { const el = document.getElementById('fatal'); if (el) el.classList.remove('show'); });
  }
})();

window.__evo = {
  get app() { return app; },
  get state() { return state; },
  get current() { return current; },
  setStage, screens, interact, transition
};
