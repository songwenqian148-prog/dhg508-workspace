'use strict';
/* =========================================================================
   陋巷纪年 · game/flora —— 人类史事对草木的连带影响

   动物会跑，植物不会。史事落在植物身上，只有两种结果：被砍、被踩，
   或者因为没人管而长起来。这一层不进巷中回声（鼠看不懂），
   只改地形，并在史册「同一时期的其他住户」里留一句。
   ========================================================================= */
let floraL = [];

function noteFlora(text) {
  if (floraL.length && floraL[0].txt === text) return;
  floraL.unshift({ y: currentYear(), txt: text });
  if (floraL.length > 12) floraL.length = 12;
}

function cutTreesNear(n, cx, cz) {
  let cut = 0;
  for (let r = 0; r < 10 && cut < n; r++) {
    for (let i = 0; i < NT && cut < n; i++) {
      if (map[i] !== T.TREE) continue;
      const x = i % W, y = (i / W) | 0;
      const d = Math.hypot(x - cx, y - cz);
      if (d > 3 + r * 2) continue;
      setT(x, y, T.GROUND);
      cut++;
    }
  }
  if (cut) {
    worldDirty = true;
    noteFlora('巷口的树被砍了 ' + cut + ' 棵，树桩留在原地。');
  }
  return cut;
}

/* 由 triggerHistoryEvent 调用：某件史事对草木做了什么 */
function eventFloraEffect(def) {
  if (!def || !def.id) return;
  if (def.id === 'furnace') {
    // 土高炉要柴：砍树
    cutTreesNear(5, player ? player.x : W / 2, player ? player.z : H / 2);
  } else if (def.id === 'greatDrive') {
    // 全民打鼠：人踩过的地方，草被踩平
    let trampled = 0;
    for (let k = 0; k < 60; k++) {
      const i = (Math.random() * NT) | 0;
      if (map[i] === T.PADDY) { setT(i % W, (i / W) | 0, T.DIRT); trampled++; }
    }
    if (trampled) {
      worldDirty = true;
      noteFlora('队伍踩过的草地，被踩成了土。');
    }
  } else if (def.id === 'cremation') {
    noteFlora('城外柴垛烧过之后，雪化了一圈，草根也焦了。');
  } else if (def.id === 'lockdown') {
    noteFlora('没人修剪的绿化带，草长到齐膝。');
  }
}
