'use strict';
/* =========================================================================
   陋巷纪年 · game/objective —— 目标文本与操作提示
   ========================================================================= */
function mark(ok) { return ok ? '<span class="ok">✓</span>' : '<span class="no">·</span>'; }
function objectiveHTML() {
  const e = ERAS[eraIdx];
  const wit = eraWitnessCount();
  const rows = [];
  rows.push(mark(wit >= e.goals.witness) + ' 你看见 ' + wit + '/' + e.goals.witness + ' 件想不明白的事');
  rows.push(mark(nest.alive && nest.level >= 2) + ' 窝 ' + (nest.alive ? nest.level : 0) + '/2 级');
  rows.push(mark(popCount() >= 2) + ' 同窝 ' + popCount() + '/2');
  if (typeof collected !== 'undefined' && typeof FRAGMENTS !== 'undefined') {
    rows.push('碎片 ' + collected.length + '/' + FRAGMENTS.length);
    if (typeof fragmentsState === 'function') {
      const fs = fragmentsState();
      rows.push('说法 ' + fs.hyps.filter(function (h) { return h.done; }).length + '/' + fs.hyps.length);
    }
  }
  rows.push('<span class="ev">M 走完这一章</span>');
  return rows.join('<br>');
}
function computePrompt() {
  if (!player || !player.alive) { UI.setPrompt(null); return; }
  let txt = null;
  const fr = (typeof nearestFragment === 'function') ? nearestFragment() : null;
  if (fr) { UI.setPrompt('E 叼回：' + fr.def.name); return; }
  const ev = nearestEvent();
  if (ev) txt = 'Q 以鼠目观察：' + ev.def.title;
  else {
    const ft = findForageTarget();
    if (ft) {
      if (ft.type === T.CRATE) txt = 'E 啃咬木箱（里面有粮）';
      else if (ft.type === T.POISON) txt = 'E 觅食（可疑的饵料…）';
      else if (ft.type === T.CORPSE) txt = 'E 食腐（会染病）';
      else txt = 'E 觅食' + (ft.sealed ? ' · 封仓需啃咬' : '');
    } else {
      const wt = findWaterTarget();
      if (wt) {
        const dirty = ['plague1347', 'ming1640'].indexOf(ERAS[eraIdx].id) >= 0;
        txt = 'E 饮水' + (dirty ? '（脏水 · 会染病）' : '（干净）');
      }
    }
    if (!txt) {
      const tx = Math.floor(player.x), ty = Math.floor(player.z);
      const tr = findTrapTarget();
      if (tr) txt = 'E 咬断捕鼠夹';
      else if (getT(tx, ty) === T.DIRT) txt = 'B 筑巢（泥土）';
      else if (isAtNest(1.5)) txt = 'B 扩建巢穴 · M 迁徙 · 巢中可疗伤';
      else if (player.carrying > 0 && !nest.alive) txt = 'F 吃掉嘴里的粮';
      else if (player.carrying > 0) txt = 'F 进食 · 回巢可存粮';
    }
  }
  UI.setPrompt(txt);
}

/* =========================================================================
   主循环
   ========================================================================= */
