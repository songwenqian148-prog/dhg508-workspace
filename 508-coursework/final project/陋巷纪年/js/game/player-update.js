'use strict';
/* =========================================================================
   陋巷纪年 · game/player-update —— 每帧玩家更新、捕鼠夹
   ========================================================================= */
function updatePlayer(dt) {
  const p = player;
  if (!p.alive) return;
  p.inv = Math.max(0, p.inv - dt);
  p.stagger = Math.max(0, p.stagger - dt);
  const ageHunger = (typeof ageHungerMul === 'function') ? ageHungerMul() : 1;
  p.hunger = Math.max(0, p.hunger - 0.34 * hungerRate() * ageHunger * dt * (chan ? 0.5 : 1));
  p.thirst = Math.max(0, p.thirst - 0.27 * thirstRate() * dt * (chan ? 0.5 : 1));
  p.scent = Math.max(0, p.scent - (1.5 + (p.hidden ? 0.9 : 0)) * dt);
  if (p.hunger <= 0) p.hp -= 1.5 * dt;
  if (p.thirst <= 0) p.hp -= 2.3 * dt;
  if (p.dis > 65) p.hp -= 0.55 * dt;
  else p.hp = Math.min(100, p.hp + 0.04 * dt);

  let mvx = 0, mvz = 0, inputMove = false;
  const fwx = -Math.sin(camAz), fwz = -Math.cos(camAz), rx = Math.cos(camAz), rz = -Math.sin(camAz);
  if (!p.collapsed && !chan && p.stagger <= 0) {
    if (keys['KeyW'] || keys['ArrowUp']) { mvx += fwx; mvz += fwz; }
    if (keys['KeyS'] || keys['ArrowDown']) { mvx -= fwx; mvz -= fwz; }
    if (keys['KeyD']) { mvx += rx; mvz += rz; }
    if (keys['KeyA']) { mvx -= rx; mvz -= rz; }
    const l = Math.sqrt(mvx * mvx + mvz * mvz);
    if (l > 0.01) { mvx /= l; mvz /= l; inputMove = true; }
  }
  if (p.fleeT > 0) {
    p.fleeT -= dt;
    const dx = p.x - p.fx, dz = p.z - p.fz;
    const l = Math.sqrt(dx * dx + dz * dz) || 1;
    mvx = dx / l; mvz = dz / l; inputMove = true;
  }
  let speed = speedStat();
  let chased = false;
  for (const c of cats) if (c.state === 'chase') chased = true;
  for (const h of humans) if (h.state === 'chase') chased = true;
  if (chased) speed *= 1.22;
  const tile = tileAtPos(p.x, p.z);
  if (tile === T.PIPE) speed *= 1.3;
  speed *= TILE_SLOW[tile] || 1;

  let moving = false;
  if (inputMove) {
    tryMove(p, mvx * speed, mvz * speed, dt, true);
    moving = true;
    p.stam = Math.max(0, p.stam - 1.25 * dt);
    p.face = Math.atan2(mvx, mvz);
    p.scent = Math.min(100, p.scent + (p.hidden ? 1.4 : 2.6) * (1 - getStat('scentRate')) * dt);
  } else {
    p.stam = Math.min(100, p.stam + (p.hidden ? 3.2 : 2.2) * dt);
  }
  p.collapsed = p.stam <= 0;
  if (p.collapsed && p.stam >= 22) p.collapsed = false;
  if (p.collapsed) p.hp -= 0.15 * dt;
  if (Math.abs(p.kbx) > 0.02 || Math.abs(p.kbz) > 0.02) {
    tryMove(p, p.kbx * 8, p.kbz * 8, dt, true);
    const k = Math.exp(-9 * dt);
    p.kbx *= k; p.kbz *= k;
  }
  if (tile === T.TOXIC) {
    p.hp -= 5 * (1 - getGene('toxinRes') * 0.5 - getStat('toxinRes')) * dt;
    p.dis = Math.min(100, p.dis + 5 * (1 - getGene('diseaseRes') * 0.5) * dt);
    if (Math.random() < dt * 4) burst(p.x, 0.3, p.z, '#7fae4a', 2, 0.6, 1);
  }
  if (tile === T.TRAP) triggerTrap();
  if (tile === T.FIRE) {
    p.hp -= 10 * dt;
    p.dis = Math.min(100, p.dis + 4 * dt);
    if (p.hp <= 0) die('被大火活活烧死');
  }
  if (chan) {
    if (inputMove) cancelChannel();
    else {
      chan.t += dt;
      UI.setChannel(clamp(chan.t / chan.dur, 0, 1));
      if (chan.t >= chan.dur) finishChannel();
    }
  }
  if (wantAct) {
    wantAct = false;
    if (!chan && p.stam > 2 && !p.collapsed) {
      // 身边有碎片就先叼回去\n      if (typeof nearestFragment === 'function' && nearestFragment()) { collectFragment(); return; }\n      // 再看身边有没有那个"认得你的人"
      if (typeof companionDist === 'function' && companion && companionDist() < 1.7) {
        // 有支线可接：先接支线
        if (companion.quest && companion.quest.stage === 'offer') {
          acceptCompanionQuest();
          return;
        }
        if (companion.quest && companion.quest.stage === 'active') {
          toast('他托付的事还没做完：' + companion.quest.def.title +
            '（' + Math.floor(companion.quest.progress) + '/' + companion.quest.def.need + '）', 'warn');
          return;
        }
        if (player.carrying > 0) {
          giveCompanionFood();
          return;
        }
        companion.trust = Math.min(100, companion.trust + 2);
        if (typeof checkCompanion === 'function') checkCompanion();
        toast('你在 ' + companion.name + ' 脚边坐了一会儿。', 'good');
        return;
      }
      const ft = findForageTarget();
      if (ft) {
        if (ft.type === T.CRATE) startChannel('gnaw', 1.1, ft.x, ft.y);
        else startChannel('forage', ft.sealed ? 1.35 : 0.5, ft.x, ft.y);
      } else {
        const wt = findWaterTarget();
        if (wt) startChannel('drink', 0.5, wt.x, wt.y);
        else {
          const tr = findTrapTarget();
          if (tr) startChannel('disarm', 0.85, tr.x, tr.y);
          else toast('附近没有可吃、可喝或可咬的东西');
        }
      }
    }
  }
  comboT -= dt;
  if (comboT <= 0 && combo > 0) { combo = 0; UI.setCombo(0); }
  if (typeof driftPassive === 'function') driftPassive(dt);
  p.hp = clamp(p.hp, 0, 100);
  p.dis = clamp(p.dis, 0, 100);
  p.stam = clamp(p.stam, 0, 100);
  if (p.hp <= 0) { die('伤重与饥渴耗尽了它'); return; }
  const th = heightAtPos(p.x, p.z);
  p.yv = p.yv === undefined ? th : lerp(p.yv, th, Math.min(1, dt * 10));
  p.rig.g.position.set(p.x, p.yv, p.z);
  p.rot = p.rot + (p.face - p.rot) * Math.min(1, dt * 14);
  p.rig.g.rotation.y = p.rot;
  animateCreature(p.rig, dt, moving, speed, { carry: p.carrying > 0 });
  if (chan && chan.type === 'forage' && Math.random() < dt * 6) burst(p.x, GROUND_Y + 0.3, p.z, '#d8b04a', 1, 0.5, 0.8);
  if (moving && !chan) {
    p.stepT = (p.stepT || 0) - dt;
    if (p.stepT <= 0) { p.stepT = 0.42; if (Math.random() < 0.5) sfx('step'); }
  }
}
function triggerTrap() {
  const tx = Math.floor(player.x), ty = Math.floor(player.z);
  setT(tx, ty, T.RUBBLE);
  sfx('trap');
  shake = 0.3;
  player.stagger = 0.7;
  toast('踩中了捕鼠夹！', 'warn');
  hurtPlayer(20 * (1 - getGene('toxinRes') * 0.2), '被捕鼠夹夹断了脊骨');
}

/* =========================================================================
   猫 / 人 / 机械
   ========================================================================= */
