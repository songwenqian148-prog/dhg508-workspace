'use strict';
/* =========================================================================
   陋巷纪年 · game/npc-ai —— 让路人说人话

   静态台词池的问题：同一个兵，今天城破、明天出殡，说的话一样。
   这里把「身份 + 年份 + 昼夜 + 最近看见的史事 + 鼠的状态」发给模型，
   换回一句 1640 年巷子里的人会说的话。

   原则：
   - 一次只发一个请求，6 秒节流，不阻塞游戏；
   - 先出静态台词，AI 话音回来补进这个人的队列，下次他说；
   - 失败就继续用静态池，玩家感觉不到中断；
   - 不许出现现代词、不许解释历史、不许提「玩家」。
   ========================================================================= */
let aiNpcEnabled = true;
let aiNpcBusy = false;
let aiNpcLast = 0;
const aiNpcQueue = [];

const ROLE_LABEL = {
  officer: '小吏', soldier: '兵丁', porter: '挑夫', plague: '病人',
  watchman: '更夫', monk: '僧人', doctor: '医官', _default: '巷子里的人'
};

function npcContext(h) {
  const seen = (typeof witnessed !== 'undefined') ? witnessed.slice(-2) : [];
  return {
    role: (h.special && h.special.role) || ROLE_LABEL[h.kind] || ROLE_LABEL._default,
    name: (h.special && h.special.name) || '',
    year: (typeof currentYear === 'function') ? currentYear() : 1640,
    night: (typeof isNight !== 'undefined') ? !!isNight : false,
    season: (typeof seasonChar === 'function') ? seasonChar() : '',
    recent: seen,
    rat: {
      carrying: (typeof player !== 'undefined' && player) ? player.carrying || 0 : 0,
      hurt: (typeof player !== 'undefined' && player) ? player.hp < 50 : false
    }
  };
}

function npcEndpoint() {
  if (typeof location !== 'undefined' && location.protocol === 'file:') {
    return 'http://127.0.0.1:8791/api/npc';
  }
  return '/api/npc';
}

function maybeRequestNpcLine(h) {
  if (!aiNpcEnabled || !h || aiNpcQueue.length > 3) return;
  const now = Date.now();
  if (now - aiNpcLast < 6000) return;
  aiNpcLast = now;
  aiNpcQueue.push(h);
  drainNpcQueue();
}

function drainNpcQueue() {
  if (aiNpcBusy || !aiNpcQueue.length) return;
  const h = aiNpcQueue.shift();
  if (!h || !h.rig) { drainNpcQueue(); return; }
  aiNpcBusy = true;

  const payload = JSON.stringify({ record: npcContext(h) });
  const finish = function (lines) {
    aiNpcBusy = false;
    if (lines && lines.length) {
      h.aiLines = (h.aiLines || []).concat(lines).slice(-6);
    }
    drainNpcQueue();
  };

  fetch(npcEndpoint(), {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload
  }).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
    .then(function (j) { finish((j && j.lines) || []); })
    .catch(function () {
      fetch('https://louxiang.louxiang.workers.dev/api/npc', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload
      }).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
        .then(function (j) { finish((j && j.lines) || []); })
        .catch(function () { finish([]); });
    });
}

/* 取一句 AI 写的台词；没有就返回 null（调用方回落静态池） */
function npcLine(h) {
  if (!h || !h.aiLines || !h.aiLines.length) return null;
  return h.aiLines.shift();
}
