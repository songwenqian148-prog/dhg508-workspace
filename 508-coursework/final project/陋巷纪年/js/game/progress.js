'use strict';
/* =========================================================================
   陋巷纪年 · game/progress —— 成就检查、亮物拾取与提示
   ========================================================================= */
function checkAchievements() {
  if (totalWitnessed >= 1) unlock('firstWitness');
  if (totalWitnessed >= 24) unlock('allEye');
  if (witnessed.filter(function (id) { return ERAS[eraIdx].events.some(function (e) { return e.id === id; }); }).length >= 4) unlock('fourEye');
  if (hoard.length >= 5) unlock('hoard5');
  if (player && player.gen >= 5) unlock('gen5');
  if (popCount() >= 8) unlock('pop8');
  if (nest.alive && nest.level >= 3) unlock('nest3');
}
function pickupHoard(hp) {
  hp.taken = true;
  scene.remove(hp.rig);
  if (hp.item && hoard.indexOf(hp.item.id) < 0) hoard.push(hp.item.id);
  else hoard.push(hp.item ? hp.item.id : 'shard');
  memories++; totalWitnessed = totalWitnessed; memBank++;
  sfx('coin');
  burst(hp.x, GROUND_Y + 0.2, hp.z, hp.item ? hp.item.color : '#e8d8a0', 12, 1.4, 2);
  UI.floatText('★ ' + (hp.item ? hp.item.name : '亮物'), hp.x, hp.z, 'hist');
  toast('拾得亮物：' + (hp.item ? hp.item.name : '小玩意儿') + '　记忆 +1', 'good');
  chron('拾得亮物「' + (hp.item ? hp.item.name : '小玩意儿') + '」');
  checkAchievements();
  checkMutationNeed();
  worldDirty = true;
}
function updateHoard(dt) {
  for (const hp of hoardPickups) {
    if (hp.taken) continue;
    hp.t += dt;
    hp.rig.rotation.y += dt * 1.2;
    hp.rig.position.y = GROUND_Y + 0.03 + Math.sin(hp.t * 2) * 0.03;
    if (player.alive && dist2(player.x, player.z, hp.x, hp.z) < 0.78) pickupHoard(hp);
  }
  if (getStat('sense') && player.alive) {
    player.senseT = (player.senseT || 0) - dt;
    if (player.senseT <= 0) {
      player.senseT = 12;
      let best = null, bd = 13;
      for (const hp of hoardPickups) if (!hp.taken) {
        const d = dist2(player.x, player.z, hp.x, hp.z);
        if (d < bd) { bd = d; best = hp; }
      }
      if (best) UI.floatText('亮物的味道… 约 ' + Math.round(bd) + ' 步', player.x, player.z, 'hist');
    }
  }
}

/* =========================================================================
   玩家更新
   ========================================================================= */
