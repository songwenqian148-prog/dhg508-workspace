'use strict';
/* =========================================================================
   陋巷纪年 · game/special-npcs —— 与历史有关系的几个特殊 NPC

   普通路人对鼠只有「看见→喊/追」。这几个人不一样：
   他们各自守着一个历史节点（棺材、守城、收尸、记录），
   鼠靠近时，他们会说一句与那件事有关的话；鼠听不懂，但会记住这个人。

   鼠不认识「历史」，只认得「这个人身上有那种味道」。
   ========================================================================= */
const SPECIAL_NPCS = [
  {
    id: 'coffin', name: '老耿', role: '棺材铺掌柜', kind: 'porter',
    event: 'nineGates',
    idle: '「棺材不够了，薄一点也行。」',
    eventLine: '「今天抬出去十七口，明天二十口。木头不够，人也不够。」',
    memory: '它记得：这个人身上有刨花的味道。'
  },
  {
    id: 'guard', name: '周把总', role: '守城兵', kind: 'soldier',
    event: 'jiashen',
    idle: '「城上的人，一天比一天少。」',
    eventLine: '「守城的弟兄，十个里病倒三个。城还没破，人先没了。」',
    memory: '它记得：这个人身上有铁和汗的味道。'
  },
  {
    id: 'collector', name: '王嬷嬷', role: '收尸人', kind: 'plague',
    event: 'nineGates',
    idle: '「九门外的车，一天三趟。」',
    eventLine: '「车不够用，就用席子卷。你别往那边去，看了要病。」',
    memory: '它记得：这个人身上有石灰和醋的味道。'
  },
  {
    id: 'priest', name: '利神父', role: '传教士', kind: 'monk',
    event: 'beijingPlague',
    idle: '「我在信里画了一只老鼠。」',
    eventLine: '「我把这里的事写下来，寄回很远的地方。他们不会信。」',
    memory: '它记得：这个人身上有蜡和旧纸的味道。'
  }
];

let specialNpcs = [];
let specialInit = false;
let recognizedPeople = [];

function spawnSpecials() {
  if (specialInit || typeof humans === 'undefined' || !player) return;
  specialInit = true;
  const offsets = [[-6, 3], [6, 4], [-5, -6], [7, -4]];
  SPECIAL_NPCS.forEach(function (def, i) {
    const ox = offsets[i % offsets.length][0];
    const oz = offsets[i % offsets.length][1];
    const x = clamp(player.x + ox, 3, W - 4);
    const z = clamp(player.z + oz, 3, H - 4);
    const h = spawnHuman(def.kind, x, z);
    if (!h) return;
    h.special = def;
    h.specialCd = 0;
    h.specialSaid = false;
    specialNpcs.push(h);
  });
}

function updateSpecialNpcs(dt) {
  if (!player || !player.alive || state !== 'play') return;
  spawnSpecials();

  for (const h of specialNpcs) {
    if (!h.special || !h.rig) continue;
    if (h.specialCd > 0) h.specialCd -= dt;
    const d = Math.hypot(h.x - player.x, h.z - player.z);
    if (d > 2.4 || h.specialCd > 0) continue;

    h.specialCd = 22 + Math.random() * 10;
    const ev = h.special.event;
    const seen = (typeof witnessed !== 'undefined') && witnessed.indexOf(ev) >= 0;
    const line = seen ? h.special.eventLine : h.special.idle;

    if (typeof humanBubble === 'function') humanBubble(h, line);
    if (seen && !h.specialSaid) {
      h.specialSaid = true;
      if (typeof chron === 'function') chron('它认得的人：' + h.special.name + ' · ' + h.special.role);
      if (typeof toast === 'function') toast('它记住了这个人：' + h.special.name + '（' + h.special.role + '）', 'good');
      const already = recognizedPeople.some(function (p) { return p.id === h.special.id; });
      if (!already) recognizedPeople.push({ id: h.special.id, name: h.special.name, role: h.special.role, memory: h.special.memory });
    }
  }
}

/* 史册用：它认得的人 */
function recognizedPeopleHTML() {
  if (!recognizedPeople.length) return '';
  let html = '<h3>它认得的人</h3>';
  for (const p of recognizedPeople) {
    html += '<div class="echoRow"><em>' + p.name + ' · ' + p.role + '</em>' + p.memory + '</div>';
  }
  return html;
}
