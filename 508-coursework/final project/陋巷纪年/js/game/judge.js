'use strict';
/* =========================================================================
   陋巷纪年 · game/judge —— 结束时的「判词」

   跑完一段鼠生（或血脉断绝）后，把这一局的记录交给一个 LLM 评审：
   它只判"这段鼠生在历史里留下了什么、哪些是它能动的"，不判道德。

   评审服务是本机的 judge_server.py（key 留在服务端）；
   没有服务时用本地判词，保证离线也能玩。
   ========================================================================= */
const JUDGE_ENDPOINT_KEY = 'rat_judge_endpoint';
const JUDGE_HISTORY_KEY = 'rat_judge_history';
const DEFAULT_JUDGE_ENDPOINT = 'http://127.0.0.1:8791/api/judge';

function judgeEndpoint() {
  try {
    const saved = localStorage.getItem(JUDGE_ENDPOINT_KEY);
    if (saved) return saved;
  } catch (e) { /* ignore */ }
  // 线上部署时用同域的 /api/judge（Cloudflare Pages Function）；本地用 8791 代理
  if (typeof location !== 'undefined' && /^https?:$/.test(location.protocol)) {
    if (location.hostname && /github\.io$/.test(location.hostname)) return 'https://louxiang.louxiang.workers.dev/api/judge';
    return '/api/judge';
  }
  return DEFAULT_JUDGE_ENDPOINT;
}

/* 把这一局整理成一段可判的记录 */
function collectRunRecord() {
  const eras = [];
  for (let i = 0; i <= eraIdx && i < ERAS.length; i++) eras.push(ERAS[i].name);
  const dead = (typeof gens !== 'undefined' ? gens : []).filter(function (g) { return g.died; })
    .slice(-6).map(function (g) { return { gen: g.gen, name: g.name, year: g.died, cause: g.cause }; });
  return {
    years: ERAS[0].year + '–' + currentYear(),
    eras: eras,
    generations: (typeof gens !== 'undefined') ? gens.length : 1,
    pups: typeof pupsBorn !== 'undefined' ? pupsBorn : 0,
    deaths: typeof deaths !== 'undefined' ? deaths : 0,
    witnessed: typeof totalWitnessed !== 'undefined' ? totalWitnessed : 0,
    hoard: (typeof hoard !== 'undefined') ? hoard.length : 0,
    impact: {
      grain: Math.round(impact.grain), plague: Math.round(impact.plague),
      water: Math.round(impact.water), holes: impact.holes
    },
    echoes: (typeof echoL !== 'undefined') ? echoL.length : 0,
    unseen: (typeof unseenL !== 'undefined') ? unseenL.length : 0,
    dead: dead,
    ending: (typeof chapterEnding === 'function') ? chapterEnding() : null,
    fragments: (typeof fragmentsState === 'function') ? (function () {
      const fs = fragmentsState();
      return { found: fs.found, total: fs.total, hypotheses: fs.hyps.filter(function (h) { return h.done; }).map(function (h) { return h.title; }) };
    })() : null,
    quests: (typeof questLog !== 'undefined') ? questLog.map(function (q) {
      return { name: q.name, title: q.title, year: q.year };
    }) : [],
    companion: (typeof companionState === 'function' && companionState())
      ? {
        role: companionState().role, name: companionState().name, trust: companionState().trust,
        quest: companionState().quest ? {
          title: companionState().quest.title, stage: companionState().quest.stage
        } : null
      } : null,
    highborn: (typeof highbornState === 'function' && highbornState())
      ? { role: highbornState().role, insight: highbornState().insight } : null
  };
}

/* 本地判词：没有评审模型时也能给出可读的结论 */
function localVerdict(r) {
  const qn = (r.quests && r.quests.length) || 0;
  const s = {
    survival: clamp(Math.round(r.generations * 1.6 + r.witnessed * 0.2), 0, 10),
    entanglement: clamp(Math.round((r.echoes + r.unseen) * 0.9 + r.impact.holes * 0.2), 0, 10),
    witnessing: clamp(Math.round(r.witnessed / 2.4), 0, 10),
    relations: clamp(Math.round(qn * 2.2 + ((r.companion && r.companion.trust) || 0) / 22), 0, 10)
  };
  const verdict = '这一族鼠走过了 ' + r.years + ' 年、' + r.generations + ' 代。'
    + '它们能动的是吃、藏、走；不能动的是疫、火、封门。'
    + '人类那边留下了 ' + r.echoes + ' 条回声、' + r.unseen + ' 条它们永远不会知道的事——'
    + '其中每一条，都不是它们想要的结果。'
    + (qn ? '它替 ' + qn + ' 个人做过事：' + r.quests.map(function (q) { return q.name; }).join('、') + '。' : '');
  return { verdict: verdict, scores: s, source: 'local' };
}

function showJudgePanel(text, scores, source) {
  let el = document.getElementById('judgePanel');
  if (!el) {
    el = document.createElement('div');
    el.id = 'judgePanel';
    el.className = 'judgePanel';
    (document.getElementById('gameover') || document.body).appendChild(el);
  }
  const sc = scores || {};
  el.innerHTML = '<div class="jpTitle">判词 · ' + (source === 'local' ? '本地评审（离线）' : 'LLM 评审') + '</div>'
    + '<div class="jpText"></div>'
    + '<div class="jpScores">活下来 ' + (sc.survival != null ? sc.survival : '—')
    + ' ｜ 牵连 ' + (sc.entanglement != null ? sc.entanglement : '—')
    + ' ｜ 见证 ' + (sc.witnessing != null ? sc.witnessing : '—')
    + ' ｜ 人情 ' + (sc.relations != null ? sc.relations : '—') + '</div>';
  el.querySelector('.jpText').textContent = text;
  el.style.display = 'block';
}

function saveJudgeHistory(entry) {
  try {
    const arr = JSON.parse(localStorage.getItem(JUDGE_HISTORY_KEY) || '[]');
    arr.unshift(entry);
    localStorage.setItem(JUDGE_HISTORY_KEY, JSON.stringify(arr.slice(0, 5)));
  } catch (e) { /* 存不了就算了 */ }
}

/* 结束时的入口：先给本地判词，再尝试 LLM，成功就替换 */
function runJudge(victory) {
  const record = collectRunRecord();
  const local = localVerdict(record);
  showJudgePanel(local.verdict, local.scores, 'local');
  if (typeof fetch !== 'function') return;
  const first = judgeEndpoint();
  askJudge(first, record, local).catch(function () {
    // 同域没有 /api/judge（静态站），或本地包没起代理时，退到线上 Worker 的评审端点
    if (first === '/api/judge' || first.indexOf('127.0.0.1:8791') >= 0) {
      return askJudge('https://louxiang.louxiang.workers.dev/api/judge', record, local);
    }
    throw new Error('judge unavailable');
  }).catch(function () {
    if (typeof chron === 'function') chron('判词：评审服务未连接，使用本地判词');
  });
}

function askJudge(endpoint, record, local) {
  const ctrl = new AbortController();
  const timer = setTimeout(function () { ctrl.abort(); }, 12000);
  return fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ record: record }),
    signal: ctrl.signal
  }).then(function (res) {
    clearTimeout(timer);
    if (!res.ok) throw new Error('judge http ' + res.status);
    return res.json();
  }).then(function (data) {
    if (!data || !data.verdict) throw new Error('no verdict');
    showJudgePanel(data.verdict, data.scores || local.scores, data.source || 'llm');
    saveJudgeHistory({ at: Date.now(), verdict: data.verdict, scores: data.scores || null });
    if (typeof chron === 'function') chron('判词：' + data.verdict.slice(0, 40) + '…');
    return data;
  });
}
