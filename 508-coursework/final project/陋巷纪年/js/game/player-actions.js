'use strict';
/* =========================================================================
   陋巷纪年 · game/player-actions —— 觅食/进食/筑巢/藏匿/丢食/唤伙伴
   ========================================================================= */
function finishChannel() {
  const c = chan;
  chan = null;
  UI.setChannel(-1);
  if (!c) return;
  const era = ERAS[eraIdx];
  if (c.type === 'forage') {
    const i = idx(c.tx, c.ty);
    const t = map[i];
    if (t !== T.FOOD && t !== T.POISON && t !== T.CORPSE) return;
    if (tileAmt[i] <= 0) return;
    if (player.carrying >= carryMax()) { toast('口中已衔满（' + carryMax() + '）', 'warn'); return; }
    const wasSealed = meta[i] === 1;
    const fromStore = wasSealed || under[i] === T.WOOD || inAnyHouse(c.tx, c.ty);
    if (wasSealed) { meta[i] = 0; flags.sealedLoot = true; toast('啃开了人类的封仓！', 'good'); chron('啃开人类封仓，学会开仓之道'); }
    const gain = Math.min(2, carryMax() - player.carrying);
    player.carrying += gain;
    if (t === T.POISON) player.baitCarried++;
    setAmt(c.tx, c.ty, tileAmt[i] - 1);
    if (tileAmt[i] <= 0) setT(c.tx, c.ty, under[i] || T.GROUND);
    player.scent = Math.min(100, player.scent + 4);
    // —— 老鼠只是饿了：从人类的存粮里拿走一部分 ——
    if (fromStore && t === T.FOOD) impact.grain += gain;
    if (t === T.CORPSE && (era.plague || era.id === 'manchuria1910')) impact.plague += 3;
    checkImpact();
    combo++; comboT = 5.5;
    if (combo > maxCombo) maxCombo = combo;
    if (combo >= 3) {
      const extra = combo >= 8 ? 2 : 1;
      for (let k = 0; k < extra; k++) {
        if (player.carrying < carryMax()) player.carrying++;
      }
      if (combo === 3 || combo === 6 || combo >= 10) {
        toast('连吃 ×' + combo + '！粮食更甜了', 'good');
        sfx('combo');
      }
      if (combo >= 10) unlock('combo10');
    }
    if (t === T.CORPSE) {
      player.dis = Math.min(100, player.dis + 10 * (1 - getStat('diseaseRes') - getGene('diseaseRes') * 0.4));
      player.hunger = Math.min(100, player.hunger + 24);
      if (era.plague || era.id === 'manchuria1910') { plague = Math.min(100, plague + 4); plagueCheck(); }
    }
    sfx('forage');
    burst(c.tx + 0.5, GROUND_Y + 0.3, c.ty + 0.5, t === T.CORPSE ? '#9a8a7a' : '#d8b04a', 6, 1, 1.6);
    UI.floatText('+' + gain + ' 口粮', c.tx + 0.5, c.ty + 0.5, 'good');
    checkAchievements();
  } else if (c.type === 'drink') {
    player.thirst = Math.min(100, player.thirst + 48);
    player.hp = Math.min(100, player.hp + 3);
    const dirty = era.id === 'plague1347' || era.id === 'ming1640' || c.type === 'paddy';
    const dg = (dirty ? 7 : 1.5) * (1 - getGene('diseaseRes') * 0.5 - getStat('diseaseRes'));
    player.dis = Math.max(0, Math.min(100, player.dis + dg));
    sfx('drink');
    burst(c.tx + 0.5, GROUND_Y + 0.2, c.ty + 0.5, '#5878a8', 6, 1, 1.4);
    if (dirty && Math.random() < 0.4) toast('水里有股腥味……肚子隐隐作痛', 'warn');
    impact.water += dirty ? 0.6 : 0.3;
    checkImpact();
  } else if (c.type === 'gnaw') {
    const i = idx(c.tx, c.ty);
    const got = Math.min(2, carryMax() - player.carrying);
    if (got <= 0) { toast('嘴里已经满了', 'warn'); return; }
    player.carrying += got;
    tileAmt[i] = Math.max(0, tileAmt[i] - 1);
    player.scent = Math.min(100, player.scent + 5);
    sfx('forage');
    burst(c.tx + 0.5, GROUND_Y + 0.4, c.ty + 0.5, '#c8a060', 8, 1.2, 1.8);
    UI.floatText('木箱里有粮 +' + got, c.tx + 0.5, c.ty + 0.5, 'good');
    if (tileAmt[i] <= 0) setT(c.tx, c.ty, T.GROUND);
    impact.grain += got;
    checkImpact();
    combo++; comboT = 5.5;
  } else if (c.type === 'disarm') {
    setT(c.tx, c.ty, T.RUBBLE);
    toast('你咬断了捕鼠夹的弹簧', 'good');
    sfx('build');
    memories++; memBank++;
    UI.floatText('+1 记忆', c.tx + 0.5, c.ty + 0.5, 'hist');
    checkMutationNeed();
  } else if (c.type === 'migrate') {
    doMigrateNext();
  }
}

function doEat() {
  if (state !== 'play' || !player.alive) return;
  if (player.carrying <= 0) { toast('嘴里没有粮食'); return; }
  player.carrying--;
  if (player.baitCarried > 0 && Math.random() > getStat('spit')) {
    player.baitCarried--;
    toast('剧毒！那是人类的毒饵！', 'warn');
    chron('误食人类毒饵，毒发……');
    player.dis = Math.min(100, player.dis + 26);
    hurtPlayer(30 * (1 - getGene('toxinRes') * 0.5 - getStat('toxinRes')), '误食毒饵毒发身亡');
  } else {
    if (player.baitCarried > 0) { player.baitCarried--; toast('好在你把毒饵吐了出来', 'good'); }
    else {
      const val = 52 * (1 + getStat('foodVal') + hoard.length * 0.02);
      player.hunger = Math.min(100, player.hunger + val);
      player.hp = Math.min(100, player.hp + 6);
      player.scent = Math.min(100, player.scent + 2);
      sfx('eat');
      burst(player.x, GROUND_Y + 0.3, player.z, '#d8b04a', 5, 0.8, 1.2);
    }
  }
}
function doBuild() {
  if (state !== 'play' || !player.alive) return;
  const tx = Math.floor(player.x), ty = Math.floor(player.z);
  const era = ERAS[eraIdx];
  if (!nest.alive) {
    let spot = null;
    if (getT(tx, ty) === T.DIRT) spot = { x: tx, y: ty };
    else {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (getT(tx + dx, ty + dy) === T.DIRT && !spot) spot = { x: tx + dx, y: ty + dy };
      }
    }
    if (spot) {
      setT(spot.x, spot.y, T.NEST);
      nest = { alive: true, tx: spot.x, ty: spot.y, level: 1, store: 0, preg: false, pregT: 0, pregCd: 0, pups: [], starveT: 0 };
      impact.holes++;
      checkImpact();
      player.stam = Math.max(0, player.stam - 10);
      sfx('build');
      toast('巢穴筑成 —— 这里是你唯一的退路', 'good');
      chron('在' + era.name + '的泥地里筑起新巢');
      burst(spot.x + 0.5, GROUND_Y + 0.2, spot.y + 0.5, '#a88a5a', 12, 1.2, 1.8);
      worldDirty = true;
    } else toast('此处无法打洞 —— 需要裸露的泥地（深褐色）');
  } else if (isAtNest(1.7)) {
    if (nest.level >= 3) toast('巢穴已至最高级：育婴窟');
    else {
      const need = nest.level === 1 ? 3 : 7;
      if (nest.store >= need) {
        nest.store -= need;
        nest.level++;
        player.stam = Math.max(0, player.stam - 12);
        sfx('build');
        toast('巢穴升级：' + ['', '洞穴', '储藏室', '育婴窟'][nest.level], 'good');
        chron('巢穴扩建为' + ['', '洞穴', '储藏室', '育婴窟'][nest.level]);
        worldDirty = true;
        if (nest.level >= 3) unlock('nest3');
        checkAchievements();
      } else toast('升级需储粮 ' + need + '（现有 ' + Math.floor(nest.store) + '）');
    }
  } else toast('要回到巢穴旁才能扩建');
}
function toggleHide() {
  if (state !== 'play' || !player.alive) return;
  player.hidden = !player.hidden;
  player.rig.g.traverse(function (m) { if (m.isMesh && m.material) m.material.opacity = player.hidden ? 0.5 : 1; });
  toast(player.hidden ? '藏匿 —— 压低气息，慢慢走' : '现身');
  if (player.hidden) sfx('squeak');
}
function dropBait() {
  if (state !== 'play' || !player.alive) return;
  if (player.carrying <= 0) { toast('嘴里没有东西可丢'); return; }
  player.carrying--;
  if (player.baitCarried > 0) player.baitCarried--;
  let best = null, bd = 9;
  for (const c of cats) {
    const d = dist2(c.x, c.z, player.x, player.z);
    if (d < bd && c.state !== 'fed') { bd = d; best = c; }
  }
  if (best) {
    best.state = 'fed'; best.fedT = 8;
    best.wx = player.x; best.wz = player.z;
    toast('你丢下一粒粮，野猫扑了过去', 'good');
    sfx('alert');
  } else {
    setT(Math.floor(player.x), Math.floor(player.z), T.FOOD, T.GROUND);
    setAmt(Math.floor(player.x), Math.floor(player.z), 1);
    toast('粮食丢在了地上');
  }
}
function callPartner() {
  if (state !== 'play' || !player.alive) return;
  if (!partner) { toast('你还没有伙伴 —— 获得「共生伙伴」突变，或养大一只幼崽'); return; }
  partner.mode = partner.mode === 'follow' ? 'scout' : 'follow';
  toast(partner.mode === 'follow' ? '伙伴回到你身边' : '伙伴去前面探路');
  sfx('squeak');
}

/* =========================================================================
   巢穴 / 幼崽 / 伙伴
   ========================================================================= */
