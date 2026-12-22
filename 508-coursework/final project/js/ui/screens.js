import { PARTS, canUnlock, meetsRequires, requiresText } from '../data/parts.js';
import { BUILDINGS, buildingCost } from '../data/buildings.js';
import { organLevel, organTotal } from '../core/state.js';
import { TRAITS } from '../data/traits.js';

const $ = (id) => document.getElementById(id);

export class Screens {
  constructor(audio) {
    this.audio = audio;
    this.menu = $('menu');
    this.intro = $('intro');
    this.evolve = $('evolve');
    this.build = $('build');
    this.ending = $('ending');
    this.loading = $('loading');
    this.toastEl = $('toast');
    this.toastTimer = null;
    this.evolveCb = null;
    this.buildCb = null;
    this.buildInfo = { food: 0, popCap: 0 };
    this.state = null;
    this.stage = 'cell';
  }
  showMenu({ onStart, onContinue, onSound }) {
    this.menu.classList.remove('hidden');
    $('startBtn').onclick = () => onStart();
    const cont = $('continueBtn');
    cont.style.display = onContinue ? '' : 'none';
    cont.onclick = () => onContinue && onContinue();
    $('soundBtn').onclick = (e) => {
      const on = onSound();
      e.target.textContent = '音效：' + (on ? '开' : '关');
    };
  }
  hideMenu() { this.menu.classList.add('hidden'); }
  showIntro(era, cb) {
    $('introNo').textContent = era.no;
    $('introName').textContent = era.name;
    $('introTime').textContent = era.time;
    $('introText').textContent = era.intro;
    this.intro.classList.remove('hidden');
    $('introBtn').onclick = () => {
      this.intro.classList.add('hidden');
      if (cb) cb();
    };
  }
  introOpen() { return !this.intro.classList.contains('hidden'); }
  openEvolve(state, stage, onBuy) {
    this.state = state;
    this.stage = stage;
    this.evolveCb = onBuy;
    this.renderEvolve();
    this.evolve.classList.remove('hidden');
  }
  closeEvolve() { this.evolve.classList.add('hidden'); }
  evolveOpen() { return !this.evolve.classList.contains('hidden'); }
  renderEvolve() {
    const state = this.state;
    const stage = this.stage;
    const total = organTotal(state.parts);
    const req = this.reqFor(stage);
    let html = '<div class="panel">';
    html += '<h2>进 化 之 树</h2>';
    html += '<div style="color:#8fb6d8;font-size:14px;margin-top:10px">DNA：<b style="color:#8ff0c0">' +
      state.dna + '</b>　·　已进化器官：<b style="color:#9fe4ff">' + total +
      '</b>　·　进入下一阶段需要：<b style="color:#9fe4ff">' + req + '</b></div>';
    html += this.traitHtml(state);
    html += '<div class="organs">';
    for (const o of PARTS) {
      if (!canUnlock(o, stage)) continue;
      const lv = organLevel(state.parts, o.id);
      const maxed = lv >= o.max;
      const met = meetsRequires(o, state.parts);
      const cost = maxed ? 0 : o.cost[lv];
      const can = met && !maxed && state.dna >= cost;
      let cls = '';
      if (!met) cls = 'locked';
      else if (maxed) cls = 'maxed';
      else if (can) cls = 'can';
      const tag = o.branch
        ? '<div class="tag branch">' + o.branch + '</div>'
        : (o.stage === 'cell' ? '' : '<div class="tag">' + o.stage + '</div>');
      let oc;
      if (!met) oc = '需 ' + requiresText(o);
      else if (maxed) oc = '已完全进化';
      else if (can) oc = '进化 · ' + cost + ' DNA';
      else oc = '需要 ' + cost + ' DNA';
      html += '<div class="organ ' + cls + '" data-id="' + o.id + '">' + tag +
        '<div class="oi">' + o.icon + '</div>' +
        '<div class="on">' + o.name + '<span class="lv">' + lv + '/' + o.max + '</span></div>' +
        '<div class="od">' + o.desc + '</div>' +
        '<div class="oc">' + oc + '</div>' +
        '</div>';
    }
    html += '</div><div class="hint">按 <b>Tab</b> 或 <b>Esc</b> 关闭　·　点击器官消耗 DNA 进行进化　·　<b>灰色</b>分支需先满足前置器官等级</div></div>';
    this.evolve.innerHTML = html;
    this.evolve.querySelectorAll('.organ').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.getAttribute('data-id');
        if (this.evolveCb && this.evolveCb(id)) this.renderEvolve();
      });
    });
  }
  traitHtml(state) {
    let h = '<div class="traitbars">';
    for (const k in TRAITS) {
      const t = TRAITS[k];
      const v = Math.round(state.traits[k]);
      h += '<div class="traitbar"><span style="width:56px;color:' + t.color + '">' + t.icon + ' ' + t.name +
        '</span><div class="tb-track"><div class="tb-fill" style="width:' + v + '%;background:' + t.color + '"></div></div>' +
        '<b style="width:34px;text-align:right;color:' + t.color + '">' + v + '</b></div>';
    }
    h += '</div>';
    return h;
  }
  openBuild(state, infoFn, onBuild) {
    this.state = state;
    this.buildInfoFn = typeof infoFn === 'function' ? infoFn : () => (infoFn || { food: 0, popCap: 0 });
    this.buildCb = onBuild;
    this.renderBuild();
    this.build.classList.remove('hidden');
  }
  closeBuild() { this.build.classList.add('hidden'); }
  buildOpen() { return !this.build.classList.contains('hidden'); }
  renderBuild() {
    const state = this.state;
    const info = this.buildInfoFn();
    let html = '<div class="panel"><h2>建 造 营 地</h2>';
    html += '<div style="color:#8fb6d8;font-size:14px;margin-top:10px">资源：<b style="color:#8ff0c0">' +
      info.food + '</b>　·　人口上限：<b style="color:#9fe4ff">' + info.popCap + '</b></div>';
    html += '<div class="organs">';
    for (const b of BUILDINGS) {
      const lv = state.structures[b.id] || 0;
      const maxed = lv >= b.max;
      const cost = maxed ? 0 : buildingCost(b, lv);
      const can = !maxed && info.food >= cost;
      const cls = maxed ? 'maxed' : (can ? 'can' : '');
      html += '<div class="organ ' + cls + '" data-id="' + b.id + '">' +
        '<div class="oi">' + b.icon + '</div>' +
        '<div class="on">' + b.name + '<span class="lv">' + lv + '/' + b.max + '</span></div>' +
        '<div class="od">' + b.desc + '</div>' +
        '<div class="oc">' + (maxed ? '已建成' : (can ? '建造 · ' + cost + ' 资源' : '需要 ' + cost + ' 资源')) + '</div>' +
        '</div>';
    }
    html += '</div><div class="hint">按 <b>B</b> 或 <b>Esc</b> 关闭　·　点击建筑消耗资源建造</div></div>';
    this.build.innerHTML = html;
    this.build.querySelectorAll('.organ').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.getAttribute('data-id');
        if (this.buildCb && this.buildCb(id)) this.renderBuild();
      });
    });
  }
  reqFor(stage) {
    if (stage === 'cell') return 11;
    if (stage === 'creature') return 21;
    return 28;
  }
  showEnding(ending, state, stats) {
    $('endingTitle').textContent = ending.title;
    $('endingSub').textContent = ending.sub;
    $('endingText').innerHTML = ending.text;
    $('endingStats').innerHTML =
      '累计获得 DNA：<b>' + Math.round(state.totalDna) + '</b>　·　吞噬生命：<b>' + stats.kills +
      '</b>　·　结盟同伴：<b>' + stats.allies + '</b>　·　养育后代：<b>' + (stats.offspring || 0) +
      '</b>　·　建造建筑：<b>' + stats.built + '</b>　·　发现：<b>' + stats.discoveries +
      '</b>　·　被吞噬：<b>' + stats.deaths + '</b>';
    this.ending.classList.remove('hidden');
    $('againBtn').onclick = () => {
      this.ending.classList.add('hidden');
      if (stats.onAgain) stats.onAgain();
    };
  }
  showLoading(tip) {
    $('loadingTip').textContent = tip || '';
    this.loading.classList.remove('hidden');
  }
  hideLoading() { this.loading.classList.add('hidden'); }
  toast(msg) {
    this.toastEl.textContent = msg;
    this.toastEl.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toastEl.classList.remove('show'), 1900);
  }
}
