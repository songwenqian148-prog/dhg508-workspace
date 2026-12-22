'use strict';
/* =========================================================================
   陋巷纪年 · game/reactions —— 人看见老鼠的反应 + 人对猫、人对人

   鼠是「瘟」的化身，所以见鼠要打、要喊（见 human-rat-reactions.md）。
   但巷子里不只有鼠：猫会被人赶，人也会彼此搭话、争吵、传闲话。
   这些「与鼠无关」的反应，让巷子像有人住，而不是只对玩家有反应的布景。
   ========================================================================= */
const RAT_REACTIONS = {
  officer: ['「老鼠！打死它！」', '「又是这畜生，粮都被它啃了。」', '「别让它钻进仓里！」'],
  soldier: ['「城都这样了，还管老鼠。」', '「一脚踩死算了。」', '「这东西比人活得久。」'],
  porter: ['「老鼠！老鼠！」', '「快，把袋子扎紧！」', '「它往你家去了！」'],
  plague: ['「咳……老鼠也来收人了。」', '「别过来……别过来。」'],
  watchman: ['「敲更的夜里，就你陪着我。」', '「又是你。走吧，别让人看见。」'],
  monk: ['「阿弥陀佛，也是条命。」', '「去吧，别进灶房。」'],
  doctor: ['「老鼠……它的蚤，比刀还快。」', '「离它远些。」'],
  _default: ['「老鼠！」', '「打死它！」', '「哪来的耗子？」']
};

const PERSONAL_LINES = [
  '「这巷子里的耗子成精了。」',
  '「我昨天才见过它。」',
  '「别踩，脏。」',
  '「它比我先吃到粮。」',
  '「晦气。」',
  '「又是一个来收人的。」',
  '「打死也没用，越打越多。」',
  '「我娘说，见鼠要躲。」',
  '「你倒是跑得快。」',
  '「这年头，人不如鼠。」',
  '「去去去。」',
  '「谁家的猫呢？」'
];

const REACTION_MODES = ['chase', 'chase', 'chase', 'freeze', 'call', 'flee'];

/* 对猫：赶、骂、躲 */
const CAT_LINES = {
  officer: ['「去！这猫。」', '「猫比鼠还精。」'],
  soldier: ['「一脚踢开。」', '「这猫倒是肥。」'],
  porter: ['「别让它叼了粮！」', '「去去去。」'],
  plague: ['「猫也来了……」'],
  watchman: ['「夜里就你们俩转。」'],
  monk: ['「它也是来讨口的。」'],
  doctor: ['「猫身上也有蚤。」'],
  _default: ['「去！这猫。」', '「猫又来了。」', '「谁家的猫？」']
};

/* 人对人：招呼、闲话、争吵 */
const HUMAN_LINES = [
  ['「吃了没？」', '「吃了。你呢？」'],
  ['「城外又烧了一批。」', '「别说了。」'],
  ['「你家那口子呢？」', '「没回来。」'],
  ['「粮价又涨了。」', '「涨就涨吧。」'],
  ['「这门是谁钉的？」', '「官差。」'],
  ['「夜里别出门。」', '「说得像白天能出门。」'],
  ['「听说九门都关了。」', '「早关了。」'],
  ['「你闻见没有？」', '「闻见了。」']
];


/* 年份渗入：人开始说「城破了」「棺材不够」，鼠只听见气氛变了 */
function yearChatter() {
  const y = (typeof currentYear === 'function') ? currentYear() : 1640;
  if (y >= 1644) {
    return [
      ['「城破了。」', '「谁破了都一样，日子还得过。」'],
      ['「换了旗，粮还是那么贵。」', '「少说两句。」'],
      ['「听说宫里烧了三天。」', '「别问。」']
    ];
  }
  if (y >= 1643) {
    return [
      ['「九门都在往外抬人。」', '「棺材不够用了。」'],
      ['「你家那条巷子还剩几户？」', '「三户。」'],
      ['「夜里别往西边去。」', '「西边怎么了？」']
    ];
  }
  if (y >= 1641) {
    return [
      ['「听说西边又闹瘟了。」', '「关外也不太平。」'],
      ['「粮价又涨了。」', '「涨就涨吧。」']
    ];
  }
  return [];
}

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

/* 每个人独有的反应档案：3–4 句台词 + 一种反应方式 */
function makeReactionProfile(h) {
  const kind = h.kind || '_default';
  const base = (RAT_REACTIONS[kind] || RAT_REACTIONS._default).slice();
  const lines = [];
  lines.push(pick(base));
  const pool = PERSONAL_LINES.slice();
  for (let i = 0; i < 2 && pool.length; i++) {
    lines.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  }
  if (Math.random() < 0.6 && base.length > 1) {
    const extra = pick(base);
    if (lines.indexOf(extra) < 0) lines.push(extra);
  }
  return { lines: lines, mode: pick(REACTION_MODES), said: 0 };
}

function profileOf(h) {
  if (!h.reactProfile) {
    h.reactProfile = makeReactionProfile(h);
    h.reactCd = Math.random() * 2;
    h.catCd = 0;
    h.talkCd = Math.random() * 8;
    h.bubbleEl = null;
    h.bubbleT = 0;
  }
  return h.reactProfile;
}

function humanBubble(h, text) {
  if (!h.bubbleEl) {
    h.bubbleEl = makePlate('#e8d9b0');
    h.bubbleEl.style.borderColor = 'rgba(160,120,60,.75)';
    h.bubbleEl.style.fontSize = '13px';
  }
  h.bubbleEl.textContent = text;
  h.bubbleEl.style.display = 'block';
  h.bubbleT = 2.4;
}

function reactBehavior(h, mode) {
  if (mode === 'freeze') {
    h.wx = h.x; h.wz = h.z;
    h.state = 'patrol';
    h.cue = 0;
    return;
  }
  if (mode === 'flee') {
    h.state = 'return';
    h.cue = 0;
    return;
  }
  h.state = 'chase';
  h.chaseT = 2.6;
  h.cue = 1;
  if (mode === 'call') {
    for (const o of humans) {
      if (o === h || !o.rig) continue;
      if (Math.hypot(o.x - h.x, o.z - h.z) > 9) continue;
      if (o.reactCd > 0) continue;
      o.state = 'chase';
      o.chaseT = 1.8;
      o.reactCd = 6;
    }
  }
}

function updateBubble(h, dt) {
  if (h.bubbleT <= 0) return;
  h.bubbleT -= dt;
  const anchor = (typeof plateAnchor === 'function') ? plateAnchor(h.rig, h.x, h.z, 1.95) : null;
  if (anchor && h.bubbleEl) {
    h.bubbleEl.style.left = anchor.x + 'px';
    h.bubbleEl.style.top = anchor.y + 'px';
  }
  if (h.bubbleT <= 0 && h.bubbleEl) h.bubbleEl.style.display = 'none';
}

/* 鼠、猫、人：三种「被看见」 */
function updateReactions(dt) {
  if (!player || !player.alive || state !== 'play') return;
  const hidden = (typeof player.hideT !== 'undefined' && player.hideT > 0) || player.hidden;

  for (const h of humans) {
    if (!h.rig) continue;
    const prof = profileOf(h);
    if (h.reactCd > 0) h.reactCd -= dt;
    if (h.catCd > 0) h.catCd -= dt;
    if (h.talkCd > 0) h.talkCd -= dt;
    updateBubble(h, dt);

    // 1) 看见鼠
    if (!hidden) {
      const d = Math.hypot(h.x - player.x, h.z - player.z);
      if (d <= 4.2 && h.reactCd <= 0) {
        h.reactCd = 9 + Math.random() * 5;
        let line = (typeof npcLine === 'function') ? npcLine(h) : null;
        if (!line) { line = prof.lines[prof.said % prof.lines.length]; prof.said++; }
        humanBubble(h, line);
        if (typeof maybeRequestNpcLine === 'function') maybeRequestNpcLine(h);
        if (Math.random() < 0.5) sfx('alert');
        reactBehavior(h, prof.mode);
      }
    }

    // 2) 看见猫：赶它
    if (typeof cats !== 'undefined' && h.catCd <= 0) {
      for (const c of cats) {
        if (!c) continue;
        if (Math.hypot(c.x - h.x, c.z - h.z) > 2.4) continue;
        h.catCd = 12 + Math.random() * 6;
        humanBubble(h, pick(CAT_LINES[h.kind] || CAT_LINES._default));
        if (c.state === 'chase') { c.state = 'patrol'; c.giveUp = 0; }
        break;
      }
    }
  }

  // 3) 人和人搭话（不涉及玩家）
  for (let i = 0; i < humans.length; i++) {
    const a = humans[i];
    if (!a.rig || a.talkCd > 0) continue;
    for (let j = i + 1; j < humans.length; j++) {
      const b = humans[j];
      if (!b.rig || b.talkCd > 0) continue;
      if (Math.hypot(a.x - b.x, a.z - b.z) > 3) continue;
      if (Math.random() > dt * 0.25) continue;
      const pool = HUMAN_LINES.concat(yearChatter());
      const pair = pick(pool);
      humanBubble(a, pair[0]);
      setTimeout(function () { if (b && b.rig) humanBubble(b, pair[1]); }, 900);
      a.talkCd = 14 + Math.random() * 8;
      b.talkCd = 14 + Math.random() * 8;
      break;
    }
  }
}
