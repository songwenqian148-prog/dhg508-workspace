'use strict';
/* =========================================================================
   陋巷纪年 · game/era-rules —— 每段一个不同的动词

   原来六段是同一套循环（觅食→筑巢→观察→迁徙），只是数值变大、贴图换掉。
   这个文件给每段加一条只属于它的规则，让"这一段在玩什么"不一样：

     960  在夜市里活下来        粮食会自己长回来，慢慢来
     1347 别把病带回巢          人会封门，粮源一处一处消失
     1640 躲开守夜的人          人更警觉，提灯的人会靠近
     1910 靠近火，别冻僵        离开火堆，体力掉得很快
     1958 锣响时找洞            定时全城敲锣，所有人朝你赶来
     2020 在空城里找剩下的      食物会自己坏掉，得一直换地方

   规则只在正常游玩时生效；进入观察、暂停、死亡时自动停。
   ========================================================================= */
const ERA_VERBS = {
  song: '在夜市里活下来',
  plague1347: '别把病带回巢',
  ming1640: '躲开守夜的人',
  manchuria1910: '夜里别待在外头',
  sparrows1958: '锣响时找洞',
  covid2020: '在空城里找剩下的'
};

let eraTimer = 0;       // 距离下一次规则事件
let eraSweep = 0;       // 锣声剩余秒数
let sweepHidden = false; // 这一轮锣声里有没有藏住
let eraColdT = 0;       // 冷得发僵的提示节流
let eraDetectMul = 1;   // 被 detectR() 读取

function eraVerb() {
  const e = ERAS[eraIdx];
  return ERA_VERBS[e.id] || '活下去';
}

function initEraRule() {
  eraTimer = rand(14, 22);
  eraSweep = 0;
  eraColdT = 0;
  eraDetectMul = ERAS[eraIdx].id === 'ming1640' ? 1.32 : 1;
}

/* 在玩家附近找一格可用的 FOOD，改成别的类型 */
function eatOneFoodNear(cx, cz, radius, toType) {
  const r2 = radius * radius;
  const cand = [];
  for (let i = 0; i < NT; i++) {
    if (map[i] !== T.FOOD) continue;
    const x = i % W, y = (i / W) | 0;
    if (dist2(x + 0.5, y + 0.5, cx, cz) <= r2) cand.push(i);
  }
  if (!cand.length) return false;
  const pickI = cand[(Math.random() * cand.length) | 0];
  setT(pickI % W, (pickI / W) | 0, toType);
  worldDirty = true;
  return true;
}

/* 在玩家附近的空地补一格粮食（960 的夜市） */
function addOneFoodNear(cx, cz, radius) {
  const r2 = radius * radius;
  const cand = [];
  for (let i = 0; i < NT; i++) {
    if (map[i] !== T.GROUND && map[i] !== T.EMPTY) continue;
    const x = i % W, y = (i / W) | 0;
    if (dist2(x + 0.5, y + 0.5, cx, cz) <= r2) cand.push(i);
  }
  if (!cand.length) return false;
  const pickI = cand[(Math.random() * cand.length) | 0];
  setT(pickI % W, (pickI / W) | 0, T.FOOD);
  worldDirty = true;
  return true;
}

function spawnRuleHuman(kind) {
  const ang = Math.random() * Math.PI * 2;
  const r = 7 + Math.random() * 4;
  const x = clamp(player.x + Math.cos(ang) * r, 1, W - 2);
  const z = clamp(player.z + Math.sin(ang) * r, 1, H - 2);
  if (typeof spawnHuman === 'function') {
    try { spawnHuman(kind, x, z, {}); } catch (err) { /* 种类不存在就算了 */ }
  }
}

function updateEraRule(dt) {
  if (!player || !player.alive) return;
  const id = ERAS[eraIdx].id;

  // ---- 960：夜市，粮会自己回来（慢节奏） ----
  if (id === 'song') {
    eraTimer -= dt;
    if (eraTimer <= 0) {
      eraTimer = rand(18, 28);
      addOneFoodNear(player.x, player.z, 10);
    }
    return;
  }

  // ---- 1347：封门，粮源一处一处消失 ----
  if (id === 'plague1347') {
    eraTimer -= dt;
    if (eraTimer <= 0) {
      eraTimer = rand(16, 24);
      if (eatOneFoodNear(player.x, player.z, 12, T.GROUND)) {
        toast('有人把一家人的门钉上了——那户的粮，拿不到了。', 'warn');
        impact.plague += 0.5;
      }
    }
    return;
  }

  // ---- 1640：守夜的人 ----
  if (id === 'ming1640') {
    eraTimer -= dt;
    if (eraTimer <= 0) {
      eraTimer = rand(22, 30);
      spawnRuleHuman('plague');
      toast('守夜的人提着灯过去了。', 'warn');
    }
    return;
  }

  // ---- 1910：关外的夜，离开火与巢就冻僵 ----
  if (id === 'manchuria1910') {
    if (!isNight) return;   // 白天不扣，夜里才冷
    const inNest = nest && nest.alive && dist2(player.x, player.z, nest.tx + 0.5, nest.ty + 0.5) < 2.2;
    let nearFire = false;
    for (const f of fires) {
      if (dist2(player.x, player.z, f.x + 0.5, f.y + 0.5) < 4.2) { nearFire = true; break; }
    }
    const nearWang = companion && Math.hypot(player.x - (companion.x + 0.5), player.z - (companion.z + 0.5)) < 3
      && typeof questFlags !== 'undefined' && questFlags.manchuria1910;
    if (!inNest && !nearFire && !nearWang) {
      player.stam = Math.max(0, player.stam - 4.6 * dt);
      eraColdT -= dt;
      if (eraColdT <= 0) {
        eraColdT = 7;
        toast('手冻得发僵——找堆火。', 'warn');
      }
      if (player.stam <= 4) player.hp = Math.max(0, player.hp - 1.6 * dt);
    }
    return;
  }

  // ---- 1958：锣声 ----
  if (id === 'sparrows1958') {
    if (eraSweep > 0) {
      eraSweep -= dt;
      const hidden = player.hidden || (nest && nest.alive && dist2(player.x, player.z, nest.tx + 0.5, nest.ty + 0.5) < 1.8);
      if (hidden) {
        if (typeof sweepHidden !== 'undefined') sweepHidden = true;
        eraSweep = 0;
        eraDetectMul = 1;
        toast('你钻进了洞里。锣声从头顶过去。', 'good');
      } else if (eraSweep <= 0) {
        eraDetectMul = 1;
        toast('锣声远了。', 'good');
      }
      return;
    }
    eraTimer -= dt;
    if (eraTimer <= 0) {
      eraTimer = rand(34, 46);
      eraSweep = 9;
      eraDetectMul = 2.4;
      toast('锣响了——整条巷子都在赶老鼠。', 'warn');
    }
    return;
  }

  // ---- 2020：食物会坏 ----
  if (id === 'covid2020') {
    eraTimer -= dt;
    if (eraTimer <= 0) {
      eraTimer = rand(18, 26) * ((typeof questFlags !== 'undefined' && questFlags.covid2020) ? 1.6 : 1);
      if (eatOneFoodNear(player.x, player.z, 9, T.EMPTY)) {
        toast('剩在门口的那袋粮，馊了。', 'warn');
      }
    }
    return;
  }
}
