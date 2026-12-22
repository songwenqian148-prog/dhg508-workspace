'use strict';
/* =========================================================================
   陋巷纪年 · game/lifespan —— 鼠的两年

   鼠的寿命约两年。它不知道「年」是什么，只记得过了几个冬天。
   游戏里：12 天 = 一年，24 天 = 两年（约 37 分钟）。
   它老了会跑得慢、饿得快；两个冬天过完，它会自己停下来。

   鼠不认识「历史」：年份只在史册里出现，HUD 上只有冬天与身体的感受。
   ========================================================================= */
const DAYS_PER_YEAR = 6;
const RAT_LIFESPAN_DAYS = 12;   // 两个冬天（6 天一年）

let lifespanFlags = { old: false, end: false };

function ratStage() {
  if (day < 3) return { id: 'young', label: '还小', speed: 1.06, hunger: 0.9 };
  if (day < 9) return { id: 'adult', label: '正当壮年', speed: 1.0, hunger: 1.0 };
  return { id: 'old', label: '老了', speed: 0.84, hunger: 1.18 };
}

function ratFur() {
  const s = ratStage().id;
  if (s === 'young') return '毛色油亮 · 脚步轻';
  if (s === 'old') return '毛色稀疏 · 脚步拖';
  return '毛色发灰 · 脚步稳';
}

function ageSpeedMul() { return ratStage().speed; }
function ageHungerMul() { return ratStage().hunger; }
function wintersSeen() { return Math.min(2, Math.floor(day / DAYS_PER_YEAR) + 1); }
function ratYearsLived() { return day / DAYS_PER_YEAR; }

function updateLifespan(dt) {
  if (!player || !player.alive || state !== 'play') return;

  if (day >= RAT_LIFESPAN_DAYS) {
    if (!lifespanFlags.end) {
      lifespanFlags.end = true;
      die('老死——它过了两个冬天，跑不动了。');
    }
    return;
  }

  if (day >= 9 && !lifespanFlags.old) {
    lifespanFlags.old = true;
    if (typeof toast === 'function') toast('它觉得自己跑不动了。', 'warn');
  }
}

function resetLifespan() {
  lifespanFlags = { old: false, end: false };
}
