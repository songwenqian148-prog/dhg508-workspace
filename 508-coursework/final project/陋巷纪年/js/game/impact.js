'use strict';
/* =========================================================================
   陋巷纪年 · game/impact —— 鼠账与因果链（偷粮、疫病、脏水、掏洞）
   ========================================================================= */
let impact = { grain: 0, plague: 0, water: 0, holes: 0, collapse: 0 };
let impactFlags = {};
let echoL = [];
/* 「你们不知道的事」——鼠永远感知不到、但人记下来的后果。
   它们不进巷中回声，只进史册；玩家读到的是鼠的盲区。 */
let unseenL = [];
const UNSEEN = {
  song: [
    { k: 'grain', at: 12, t: '官仓的账上少了几石。巡夜的人从两个加到三个。' },
    { k: 'grain', at: 30, t: '汴河上的漕船误了一天，仓吏被打了板子。' }
  ],
  plague1347: [
    { k: 'plague', at: 12, t: '港口的船不许靠岸了。墨西拿的城门关了四十天。' },
    { k: 'plague', at: 30, t: '城里开始记死亡名册，一页写不下就换一页。' }
  ],
  ming1640: [
    { k: 'plague', at: 12, t: '京师九门只开两门，出城的人要验看。' },
    { k: 'plague', at: 30, t: '朝廷议发内帑赈疫，议了三天，发下来一半。' }
  ],
  manchuria1910: [
    { k: 'plague', at: 10, t: '傅家甸封了。伍连德把住店的人按房号编了册。' },
    { k: 'plague', at: 28, t: '官府准了焚尸。两千多具棺木在城外堆成垛。' }
  ],
  sparrows1958: [
    { k: 'grain', at: 14, t: '报上登了各省上交的老鼠尾巴数，成了运动的成绩。' },
    { k: 'grain', at: 30, t: '公社把粮仓并成一处，说是便于管理。' }
  ],
  covid2020: [
    { k: 'grain', at: 12, t: '小区开始定点投放毒饵，物业在群里发了通知。' },
    { k: 'grain', at: 30, t: '街道装了鼠情监测，红点亮的时候，后台记了一次。' }
  ]
};
function noteUnseen(era, kind) {
  const list = UNSEEN[era.id] || [];
  for (const u of list) {
    if (u.k !== kind || u.done) continue;
    if (impact[kind] >= u.at) {
      u.done = true;
      unseenL.unshift({ y: currentYear(), txt: u.t });
    }
  }
}
/* 跳蚤跟着你们走：在有人的巷子里活动，病气自己会留下一点。
   玩家没有「不传播」的选项——这正是鼠的处境：不是选择，只是存在。 */
function driftPassive(dt) {
  const era = ERAS[eraIdx];
  if (!era) return;
  const plagueEra = era.id === 'plague1347' || era.id === 'ming1640' || era.id === 'manchuria1910';
  if (!plagueEra) return;
  let near = 0;
  for (const h of humans) {
    if (dist2(h.x, h.z, player.x, player.z) < 36) near++;
  }
  if (near > 0) impact.plague += 0.08 * Math.min(near, 3) * dt * (typeof questFlags !== 'undefined' && questFlags.plague1347 ? 0.7 : 1);
}

function addEcho(text) {
  echoL.unshift({ y: currentYear(), txt: text });
  if (echoL.length > 40) echoL.length = 40;
  feedL.unshift({ y: currentYear(), txt: text, wit: false, echo: true });
  if (feedL.length > 40) feedL.length = 40;
  UI.renderFeed();
  toast('巷中回声 · ' + text, 'echo');
  chron('【巷中回声】' + text);
}
function dropCorpsesNear(n) {
  for (let k = 0; k < n; k++) {
    const p = randWalkable(function (x, y) {
      return getT(x, y) === T.GROUND && !inAnyHouse(x, y) &&
        (!nest.alive || dist2(x + 0.5, y + 0.5, nest.tx + 0.5, nest.ty + 0.5) > 3.2) &&
        dist2(x + 0.5, y + 0.5, player.x, player.z) > 1.5;
    });
    if (p) { setT(p.x, p.y, T.CORPSE); setAmt(p.x, p.y, 2); }
  }
  worldDirty = true;
}
function retaliateTraps(n) {
  const era = ERAS[eraIdx];
  if (era.id === 'sparrows1958') {
    for (let k = 0; k < 2; k++) {
      const p = randWalkable(function (x, y) { return getT(x, y) === T.GROUND && dist2(x, y, player.x, player.z) > 5; });
      if (p) { const h = spawnHuman('catcher', p.x + 0.5, p.y + 0.5); if (h) { h.hunter = true; h.cross = { dx: rand(-1, 1), dz: rand(-1, 1) }; h.temp = 30; } }
    }
  }
  for (let k = 0; k < n; k++) {
    const p = randWalkable(function (x, y) {
      return getT(x, y) === T.GROUND && !inAnyHouse(x, y) && dist2(x, y, player.x, player.z) > 3 && dist2(x, y, player.x, player.z) < 14;
    });
    if (p) setT(p.x, p.y, T.TRAP);
  }
  worldDirty = true;
}
function humansFlee(frac) {
  let n = 0;
  for (const h of humans) {
    if (Math.random() < frac) { h.fleeing = true; h.fleeT = rand(6, 12); n++; }
  }
  return n;
}
function spawnCatsNear(n) {
  for (let k = 0; k < n; k++) {
    const p = randWalkable(function (x, y) { return getT(x, y) === T.GROUND && dist2(x, y, player.x, player.z) > 9; });
    if (p) spawnCat(p.x + 0.5, p.y + 0.5);
  }
}
function sealWells(n) {
  let done = 0;
  for (let i = 0; i < NT && done < n; i++) {
    if (map[i] === T.WATER) {
      const x = i % W, y = (i / W) | 0;
      if (inAnyHouse(x, y)) continue;
      setT(x, y, T.RUBBLE);
      done++;
    }
  }
  worldDirty = true;
}
function reduceHouseFood(f) {
  for (let i = 0; i < NT; i++) {
    if (map[i] === T.FOOD && (under[i] === T.WOOD || meta[i] === 1)) tileAmt[i] *= f;
  }
  worldDirty = true;
}
function checkImpact() {
  const era = ERAS[eraIdx];
  const F = impactFlags;
  const id = era.id;
  if (impact.grain >= 12 && !F.g12) {
    F.g12 = 1;
    addEcho('粮仓的木板被啃穿了一个洞。有人在门口蹲了很久，一遍遍数袋子。');
  }
  if (impact.grain >= 26 && !F.g26) {
    F.g26 = 1;
    retaliateTraps(3);
    addEcho('巷子里多了铁夹子。夜里有人守着粮袋不睡，灯一直亮到很晚。');
  }
  if (impact.grain >= 46 && !F.g46) {
    F.g46 = 1;
    dropCorpsesNear(2);
    reduceHouseFood(0.4);
    addEcho('巷口抬出一个很轻的人。锅空了以后，他们开始翻墙角，一寸一寸地翻。');
  }
  if (impact.plague >= 10 && !F.p10) {
    F.p10 = 1;
    dropCorpsesNear(1);
    addEcho('门后的人不再出来。甜腥味从门缝里渗出来，没有人来收，也没有人往里看。');
  }
  if (impact.plague >= 26 && !F.p26) {
    F.p26 = 1;
    humansFlee(0.35);
    dropCorpsesNear(2);
    addEcho('街上的人少了。剩下的把窗钉死，只留一条缝，从缝里往外看。');
  }
  if (impact.plague >= 48 && !F.p48) {
    F.p48 = 1;
    dropCorpsesNear(3);
    spawnCatsNear(1);
    addEcho('推车的人从天亮走到天黑。钟一直响，没有人抬头看钟。');
  }
  if (impact.water >= 6 && !F.w6) {
    F.w6 = 1;
    dropCorpsesNear(1);
    addEcho('井水有了别的味道。喝过的人捂着肚子蹲下去，蹲在井口边上，看着井口。');
  }
  if (impact.water >= 14 && !F.w14) {
    F.w14 = 1;
    sealWells(2);
    addEcho('有人搬来石板，把井口盖住了。你们进去的那条路，没有了。');
  }
  if (impact.holes >= 3 && !F.h3) {
    F.h3 = 1;
    if (typeof AMBIENT !== 'undefined' && AMBIENT.collapse) AMBIENT.collapse();
    addEcho('墙根被掏空了。夜里有一小片墙自己塌了。第二天有人拿灯照着墙缝，照了很久。');
  }
  // —— 各时代特有的连锁反应 ——
  noteUnseen(era, 'grain');
  noteUnseen(era, 'plague');
  noteUnseen(era, 'water');
  if (id === 'plague1347') {
    if (impact.plague >= 18 && !F.e2a) { F.e2a = 1; spawnHuman('doc', player.x + 3, player.z + 2); spawnHuman('doc', player.x - 3, player.z + 3); addEcho('街上出现了嘴像鸟的人。他们走得很慢，眼睛一直在墙根上扫。'); }
    if (impact.plague >= 40 && !F.e2b) { F.e2b = 1; addEcho('抬尸的车堵住了街口。活着的人绕开走，没有人往车上多看一眼。'); dropCorpsesNear(3); }
  } else if (id === 'ming1640') {
    if (impact.plague >= 22 && !F.e3a) { F.e3a = 1; addEcho('城墙上的兵少了很多。他们靠墙坐着，不动，也不看墙根。'); }
    if (impact.plague >= 44 && !F.e3b) {
      F.e3b = 1;
      addEcho('城门那边起了火。很多脚从上面踩过去，没有人再管墙角的洞。');
      for (let k = 0; k < 2; k++) startFire(clamp(20 + ri(-3, 3), 3, W - 4), clamp(6 + ri(-2, 2), 3, H - 4));
    }
  } else if (id === 'manchuria1910') {
    if (impact.plague >= 14 && !F.e4a) { F.e4a = 1; spawnHuman('doctor1910', player.x + 3, player.z + 2); addEcho('街上的人用白布捂住了嘴。他们看你们的眼神变了——先看洞口，再看你们。'); }
    if (impact.plague >= 32 && !F.e4b) {
      F.e4b = 1;
      addEcho('有人钉起了木栏。路被挡住，只留下人走的地方，墙根被压死了。');
      for (let k = 0; k < 5; k++) {
        const p = randWalkable(function (x, y) { return getT(x, y) === T.GROUND && dist2(x, y, player.x, player.z) > 3; });
        if (p) setT(p.x, p.y, T.BARRIER);
      }
    }
    if (impact.plague >= 52 && !F.e4c) {
      F.e4c = 1;
      addEcho('城外堆起柴垛。天是亮的，雪是黄的，热得站不住；没有人往城里看。');
      for (let k = 0; k < 3; k++) startFire(clamp(30 + ri(-2, 6), 3, W - 4), clamp(30 + ri(-2, 6), 3, H - 4));
      dropCorpsesNear(3);
    }
  } else if (id === 'sparrows1958') {
    if (impact.grain >= 18 && !F.e5a) {
      F.e5a = 1;
      addEcho('锣又响了。这次他们先堵洞，再翻墙根。');
      retaliateTraps(2);
    }
    if (impact.grain >= 36 && !F.e5b) {
      F.e5b = 1;
      addEcho('粮仓外多了守夜的人。他们手里有棍子，眼睛盯着地面。');
      spawnHuman('cadre', player.x + 2.5, player.z + 1.5);
    }
  } else if (id === 'covid2020') {
    if (impact.grain >= 14 && !F.e6a) {
      F.e6a = 1;
      addEcho('墙角多了几只绿色的小盒子，甜得不正常。它们被放在你们走过的路上。');
      for (let k = 0; k < 4; k++) {
        const p = randWalkable(function (x, y) { return getT(x, y) === T.GROUND && !inAnyHouse(x, y); });
        if (p) { setT(p.x, p.y, T.POISON); setAmt(p.x, p.y, 1); }
      }
    }
  } else if (id === 'song') {
    if (impact.grain >= 20 && !F.e1a) {
      F.e1a = 1;
      addEcho('官仓外开始有人巡夜。他们提着灯，照墙根，一共三个人。');
    }
  }
}
