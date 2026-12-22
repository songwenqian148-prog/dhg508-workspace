'use strict';
/* =========================================================================
   陋巷纪年 · game/death —— 死亡、继承、终局
   ========================================================================= */
function die(cause) {
  if (!player.alive) return;
  if (hasMut('nine') && !flags.nineUsed) {
    flags.nineUsed = true;
    player.hp = 55; player.dis = 10; player.hunger = 55; player.thirst = 55; player.stam = 70;
    if (nest.alive) { player.x = nest.tx + 0.5; player.z = nest.ty + 0.5; }
    toast('九命：你在巢中睁开了眼', 'good');
    chron('九命发作 —— 从死亡线上爬了回来');
    sfx('birth');
    return;
  }
  player.alive = false;
  state = 'dead';
  sfx('death');
  shake = 0.7;
  burst(player.x, GROUND_Y + 0.4, player.z, '#a02018', 26, 2, 2.6);
  UI.vignette(1);
  const g = gens[gens.length - 1];
  if (g) { g.died = currentYear(); g.cause = cause; }
  chron('第' + player.gen + '代 · ' + player.name + ' —— ' + cause);
  feedLine('【' + currentYear() + '年】第' + player.gen + '代「' + player.name + '」' + cause, false);
  UI.updateHUD();
  setTimeout(function () {
    if (nest.alive && nest.pups.length > 0) {
      UI.showInherit('巢中还有 ' + nest.pups.length + ' 只子代。最年长的一只将继承族群的血脉与记忆 —— 母鼠死于' + cause + '。');
    } else gameOver(false);
  }, 1500);
}
function doInherit() {
  UI.hideInherit();
  if (!nest.pups.length) { gameOver(false); return; }
  const oldest = nest.pups.reduce(function (a, b) { return a.age > b.age ? a : b; });
  const idxp = nest.pups.indexOf(oldest);
  nest.pups.splice(idxp, 1);
  scene.remove(oldest.rig.g);
  const oldGen = player ? player.gen : 1;
  makePlayer(oldGen + 1, mutateGenes(oldest.genes), nest.tx + 0.5, nest.ty + 0.5);
  player.hp = 72; player.hunger = 68; player.thirst = 68; player.stam = 85; player.dis = 0;
  state = 'play';
  chron('血脉延续：第' + player.gen + '代 · ' + player.name + ' 睁开了眼');
  toast('第' + player.gen + '代 · ' + player.name + ' 继承族群', 'good');
  sfx('birth');
  checkAchievements();
  UI.updateHUD();
  offerMutation('血脉传承');
}
function gameOver(victory) {
  state = 'over';
  const firstYear = ERAS[0].year;
  const lines = [];
  lines.push('抵达：纪元' + ERAS[eraIdx].numeral + ' · ' + ERAS[eraIdx].name + '（公元 ' + currentYear() + ' 年）');
  lines.push('跨越岁月：' + firstYear + ' — ' + currentYear() + ' 年，共 ' + (currentYear() - firstYear) + ' 年');
  lines.push('延续世代：' + gens.length + ' 代 ｜ 繁育幼崽 ' + pupsBorn + ' 只 ｜ 族群折损 ' + deaths + ' 次');
  lines.push('鼠目观史：' + totalWitnessed + ' / 24 段史事 ｜ 亮物收藏：' + hoard.length + ' 件');
  if (victory) {
    lines.push('');
    lines.push('你的族谱穿过了一整部人类史。');
    lines.push('史书里没有你们的名字，但每一场大火、每一口薄棺、每一次锣声，你们都在场。');
  } else {
    lines.push('');
    lines.push('史书不会记录这一天。只有你记得。');
  }
  lines.push('');
  lines.push('—— 最后的几行鼠目所见 ——');
  for (const c of chronL.slice(0, 6)) lines.push('[' + c.y + '年] ' + c.txt);
  UI.showGameOver(victory ? '千年血脉 · 缝隙永存' : '血脉断绝 · 历史断层', lines, victory);
  if (typeof runJudge === 'function') {
    try { runJudge(victory); } catch (e) { console.warn(e); }
  }
  sfx(victory ? 'achieve' : 'death');
  if (victory) unlock('victory');
}

/* =========================================================================
   目标 / 提示
   ========================================================================= */
