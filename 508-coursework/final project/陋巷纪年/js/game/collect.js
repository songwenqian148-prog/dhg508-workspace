'use strict';
/* =========================================================================
   陋巷纪年 · game/collect —— 捡碎片、拼说法

   鼠不懂历史，但它会把东西叼回窝里：药方、木条、布、账页、信、纸钱、告示。
   玩家按 G 打开「案板」，看到自己捡到了什么、这些碎片能支持几种互相打架的说法。
   游戏不给答案——只给「这条说法还缺什么」。
   ========================================================================= */
let collected = [];
let fragmentPickups = [];
let boardOpen = false;

function initCollect() {
  collected = [];
  fragmentPickups = [];
  if (typeof FRAGMENTS === 'undefined') return;
  for (const f of FRAGMENTS) {
    for (let k = 0; k < 60; k++) {
      const ang = Math.random() * Math.PI * 2;
      const r = 4 + Math.random() * 9;
      const x = Math.round(clamp(player.x + Math.cos(ang) * r, 2, W - 3));
      const z = Math.round(clamp(player.z + Math.sin(ang) * r, 2, H - 3));
      if (!walkableFor(x + 0.5, z + 0.5, false)) continue;
      const g = new THREE.Group();
      const core = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.06, 0),
        new THREE.MeshStandardMaterial({ color: 0xd9bf82, emissive: 0x5a4318, roughness: 0.5 })
      );
      core.position.y = 0.12;
      g.add(core);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.09, 0.12, 18),
        new THREE.MeshBasicMaterial({ color: 0xd9bf82, transparent: true, opacity: 0.5, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.02;
      g.add(ring);
      g.position.set(x + 0.5, GROUND_Y, z + 0.5);
      scene.add(g);
      fragmentPickups.push({ def: f, x: x + 0.5, z: z + 0.5, g: g, taken: false });
      break;
    }
  }
  toast('巷子里散着一些「碎片」：靠近按 E 叼回窝里，G 打开案板。', 'good');
}

function nearestFragment() {
  let best = null, bd = 1.4;
  for (const p of fragmentPickups) {
    if (p.taken) continue;
    const d = Math.hypot(p.x - player.x, p.z - player.z);
    if (d < bd) { bd = d; best = p; }
  }
  return best;
}

function collectFragment() {
  const p = nearestFragment();
  if (!p) return false;
  p.taken = true;
  if (p.g && p.g.parent) p.g.parent.remove(p.g);
  if (collected.indexOf(p.def.id) < 0) collected.push(p.def.id);
  if (typeof sfx === 'function') sfx('forage');
  toast('叼回：' + p.def.name + '（' + p.def.from + '）', 'good');
  if (typeof chron === 'function') chron('碎片：' + p.def.name);
  return true;
}

function fragmentOf(id) {
  if (typeof FRAGMENTS === 'undefined') return null;
  for (const f of FRAGMENTS) if (f.id === id) return f;
  return null;
}

function hypothesisProgress(h) {
  const got = collected.map(fragmentOf).filter(Boolean);
  const hits = got.filter(function (f) { return (f.supports || []).indexOf(h.id) >= 0; });
  const sources = {};
  for (const f of hits) sources[f.from] = true;
  return { count: hits.length, sources: Object.keys(sources), done: hits.length >= h.need };
}

function fragmentsState() {
  if (typeof FRAGMENTS === 'undefined') return { found: 0, total: 0, hyps: [] };
  const hyps = HYPOTHESES.map(function (h) {
    const p = hypothesisProgress(h);
    return { id: h.id, title: h.title, count: p.count, need: h.need, sources: p.sources, done: p.done };
  });
  return { found: collected.length, total: FRAGMENTS.length, hyps: hyps };
}

function boardHTML() {
  if (typeof FRAGMENTS === 'undefined') return '';
  let html = '<h3>案板 · 它叼回来的东西（' + collected.length + ' / ' + FRAGMENTS.length + '）</h3>';
  if (!collected.length) {
    html += '<div class="statSmall">还没有。巷子里发光的碎片，靠近按 E。</div>';
  } else {
    for (const id of collected) {
      const f = fragmentOf(id);
      if (!f) continue;
      html += '<div class="echoRow"><em>' + f.name + ' · ' + f.from + '</em>' + f.note + '</div>';
    }
  }
  html += '<h3>这些碎片能拼出几种说法</h3>';
  for (const h of HYPOTHESES) {
    const p = hypothesisProgress(h);
    const st = p.done ? '可以成立' : '还缺 ' + (h.need - p.count) + ' 块';
    html += '<div class="echoRow"><em>' + h.title + '（' + st + '）</em>' +
      '来源：' + (p.sources.length ? p.sources.join('、') : '—') + '</div>';
  }
  html += '<div class="statSmall">它不懂这些字。它只是把东西叼回来。</div>';
  return html;
}


/* 一章的结尾：由「证据多少 + 搭配」决定，而不是由作者给答案 */
function chapterEnding() {
  const fs = fragmentsState();
  const done = fs.hyps.filter(function (h) { return h.done; });
  if (!done.length) {
    return {
      id: 'none',
      title: '它什么都没弄明白',
      text: '它叼回来 ' + fs.found + ' 块碎片，可没有一种说法凑齐了来源。它只记得：巷子空了，粮少了，人开始蒙脸。'
    };
  }
  if (done.length === 1) {
    return {
      id: done[0].id,
      title: '它只拼出一种说法',
      text: '「' + done[0].title + '」——这是它叼回来的碎片唯一能凑齐的说法。它不知道这是不是真的，它只认得这些味道。'
    };
  }
  return {
    id: 'many',
    title: '它拼出了 ' + done.length + ' 种说法',
    text: '「' + done.map(function (h) { return h.title; }).join('」「') + '」——它们互相打架。鼠不懂，它只是把东西都叼了回来；' +
      '人后来为哪一种是真吵了很多年。'
  };
}

function toggleBoard() {
  const el = document.getElementById('board');
  if (!el) return;
  boardOpen = !boardOpen;
  if (boardOpen) {
    el.innerHTML = boardHTML();
    el.style.display = 'block';
  } else {
    el.style.display = 'none';
  }
}

function updateCollect() {
  if (!player || !player.alive) return;
  if (boardOpen) {
    const el = document.getElementById('board');
    if (el) el.innerHTML = boardHTML();
  }
  for (const p of fragmentPickups) {
    if (p.taken || !p.g) continue;
    p.g.rotation.y += 0.9 * 0.016;
    p.g.position.y = GROUND_Y + Math.sin(performance.now() * 0.002 + p.x) * 0.02;
  }
}
