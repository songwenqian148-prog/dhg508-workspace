'use strict';
/* =========================================================================
   陋巷纪年 · ui/core —— UI 命名空间、DOM 缓存、提示/横幅/操作提示、纪元标签
   ========================================================================= */
const UI = window.UI = {
  els: {},
  s: {
    toastTimer: null,
    obsTyping: null,
    obsCur: null,
    codexTab: 'hist',
    codexPrev: 'play',
    mutCards: [],
    mutPick: null
  }
};
(function () {
  const els = UI.els, S = UI.s;
  const $ = function (id) { return document.getElementById(id); };
  const projV = new THREE.Vector3();
  const ERA_TIPS = [
    '金色「史」= 正在发生的人类史事；靠近后按 Q，以鼠目观之',
    '食腐也能活，但会染病；瘟疫扩散得越广，城里越缺人',
    '棺材与尸体边粮食最多；但别在野猫眼前停留太久',
    '雪地里火堆最暖；封城线会切断去路，绕开木栏',
    '锣声一响就躲进管道；捕鼠队比猫更难缠',
    '毒饵站遍地；下水管道让你跑得更快，也让你更安全'
  ];
  function initStyle() {
    const st = document.createElement('style');
    st.textContent =
      '.mutRow{margin-top:6px;font-size:11px;color:#a2947a;letter-spacing:1px;line-height:1.9}' +
      '.mutRow b{color:#d9bf82;font-weight:400}' +
      '.feedItem .fy{color:#8a7a58;margin-right:3px}' +
      '#obsPov .cur{color:#ffd98a}' +
      '.codexEraTab{display:inline-block;font-size:11.5px;color:#8a7c60;border:1px solid #3f3220;padding:3px 9px;margin:0 5px 5px 0;cursor:pointer}' +
      '.codexEraTab.on{color:#f0dba8;border-color:#8a6a3a;background:rgba(48,36,20,.6)}' +
      '.miniDot{position:absolute;width:4px;height:4px;background:#ffcf6a;border-radius:50%;box-shadow:0 0 6px #ffcf6a}' +
      '.statSmall{font-size:11px;color:#8a7c60;line-height:1.9}' +
      '.achGrid{display:grid;grid-template-columns:1fr 1fr;gap:6px}' +
      '.geneBar{height:6px;background:#241c12;border:1px solid #000;margin-top:2px;position:relative}' +
      '.geneBar i{display:block;height:100%;background:linear-gradient(90deg,#6a5a32,#c8a850)}';
    document.head.appendChild(st);
  }

  function init() {
    initStyle();
    ['eraTag', 'eraSub', 'yearTag', 'phaseTag', 'genTag', 'nameTag', 'popTag', 'storeTag', 'carryTag',
      'memTag', 'objTag', 'hpF', 'hungerF', 'thirstF', 'stamF', 'disF', 'scentF',
      'hpV', 'hungerV', 'thirstV', 'stamV', 'disV', 'scentV', 'prompt', 'chanWrap', 'chanFill',
      'toasts', 'floaters', 'vignette', 'banner', 'bannerT', 'bannerS', 'fadeOv', 'feedList', 'feedCount',
      'eventTag', 'mini', 'codex', 'codexBody', 'codexClose', 'mut', 'mutCards', 'observe',
      'obsYear', 'obsTitle', 'obsRole', 'obsPov', 'obsFact', 'obsReward', 'obsHint', 'eraChips', 'tileTip',
      'pause', 'inherit', 'inhSub', 'interlude', 'intYear', 'intTitle', 'intBody', 'intFacts', 'intBtn', 'echoTag',
      'gameover', 'overT', 'overBody', 'title'].forEach(function (id) { els[id] = $(id); });

    // 史册标签
    document.querySelectorAll('#codexHead .tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        document.querySelectorAll('#codexHead .tab').forEach(function (t) { t.classList.remove('on'); });
        tab.classList.add('on');
        S.codexTab = tab.getAttribute('data-tab');
        UI.renderCodex();
      });
    });
    els.codexClose.addEventListener('click', function () { UI.toggleCodex(false); });
    els.observe.addEventListener('click', function (e) { if (e.target === els.observe || e.target === els.obsBox || els.obsBox.contains(e.target)) UI.closeObserve(); });
    els.mutCards.addEventListener('click', function (e) {
      const card = e.target.closest ? e.target.closest('.mutCard') : null;
      if (!card) return;
      const i = parseInt(card.getAttribute('data-i'));
      UI.pickMutation(i);
    });
    window.addEventListener('resize', function () { });
  }

  function bind() { /* 交互已就绪 */ }

  function toast(txt, cls) {
    const box = els.toasts;
    if (!box) return;
    const d = document.createElement('div');
    d.className = 'toast' + (cls ? ' ' + cls : '');
    d.textContent = txt;
    box.appendChild(d);
    while (box.children.length > 5) box.removeChild(box.firstChild);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, cls === 'hist' ? 4600 : 3400);
  }

  function floatText(text, wx, wz, cls) {
    if (!els.floaters || !camera) return;
    projV.set(wx, GROUND_Y + 0.85, wz);
    projV.project(camera);
    if (projV.z > 1) return;
    const x = (projV.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-projV.y * 0.5 + 0.5) * window.innerHeight;
    if (x < -80 || x > window.innerWidth + 80 || y < -60 || y > window.innerHeight + 60) return;
    const d = document.createElement('div');
    d.className = 'floater' + (cls ? ' ' + cls : '');
    d.textContent = text;
    d.style.left = x + 'px';
    d.style.top = y + 'px';
    els.floaters.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 1250);
  }

  function banner(t, s, dur) {
    els.bannerT.textContent = t;
    els.bannerS.textContent = s;
    els.banner.style.display = 'flex';
    els.banner.style.opacity = '1';
    clearTimeout(S.toastTimer);
    S.toastTimer = setTimeout(function () {
      els.banner.style.transition = 'opacity .8s';
      els.banner.style.opacity = '0';
      setTimeout(function () { els.banner.style.display = 'none'; els.banner.style.transition = ''; }, 800);
    }, dur || 3600);
  }

  function vignette(strength) {
    const s = strength === undefined ? 1 : strength;
    els.vignette.style.transition = 'none';
    els.vignette.style.boxShadow = 'inset 0 0 170px 60px rgba(150,20,10,' + (0.55 * s) + ')';
    setTimeout(function () {
      els.vignette.style.transition = 'box-shadow .5s';
      els.vignette.style.boxShadow = 'inset 0 0 170px 60px rgba(150,20,10,0)';
    }, 130);
  }

  function setPrompt(txt) {
    if (!els.prompt) return;
    if (txt) { els.prompt.textContent = txt; els.prompt.style.display = 'block'; }
    else els.prompt.style.display = 'none';
  }

  function setChannel(v) {
    if (!els.chanWrap) return;
    if (v < 0) els.chanWrap.style.display = 'none';
    else { els.chanWrap.style.display = 'block'; els.chanFill.style.width = (v * 100) + '%'; }
  }

  function setCombo(n) {
    const el = $('combo');
    if (!el) return;
    if (n >= 2) { el.style.display = 'block'; el.innerHTML = '连吃 <b>×' + n + '</b>'; }
    else el.style.display = 'none';
  }

  function updateEraChips() {
    if (!els.eraChips) return;
    if (!els.eraChips.children.length) {
      ERAS.forEach(function (e, i) {
        const d = document.createElement('div');
        d.className = 'eraChip';
        d.innerHTML = '<div class="y">' + e.year + ' 年</div><div class="n">' + e.numeral + ' · ' + e.name + '</div><div class="d">' + e.sub.replace('公元 ' + e.year + ' · ', '') + '</div>';
        els.eraChips.appendChild(d);
      });
    }
    Array.prototype.forEach.call(els.eraChips.children, function (c, i) {
      c.style.opacity = i === eraIdx ? '1' : '0.62';
      c.style.borderColor = i === eraIdx ? '#b08a44' : '#4a3c24';
    });
    if (els.tileTip) els.tileTip.textContent = ERA_TIPS[eraIdx] || ERA_TIPS[0];
  }

  function hideTitle() { els.title.classList.add('hidden'); }

  function showPause(on) { els.pause.classList.toggle('hidden', !on); }

  UI.init = init;
  UI.bind = bind;
  UI.toast = toast;
  UI.floatText = floatText;
  UI.banner = banner;
  UI.vignette = vignette;
  UI.setPrompt = setPrompt;
  UI.setChannel = setChannel;
  UI.setCombo = setCombo;
  UI.updateEraChips = updateEraChips;
  UI.hideTitle = hideTitle;
  UI.showPause = showPause;
})();
