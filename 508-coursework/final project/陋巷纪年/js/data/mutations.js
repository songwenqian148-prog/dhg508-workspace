'use strict';
/* =========================================================================
   陋巷纪年 · data/mutations —— 突变卡（roguelite 成长）
   ========================================================================= */
/* =========================================================================
   突变（roguelite 成长）
   ========================================================================= */
const MUTATIONS = [
  { id: 'swift', name: '疾风腿', icon: '💨', tag: '移动', desc: '后腿肌群突变，移动速度 +14%', mods: { speed: 0.14 } },
  { id: 'ironGut', name: '铁砂胃', icon: '🪨', tag: '代谢', desc: '饥饿消耗 -24%', mods: { hunger: 0.24 } },
  { id: 'waterSac', name: '沙囊', icon: '💧', tag: '代谢', desc: '水分消耗 -28%', mods: { thirst: 0.28 } },
  { id: 'nightEye', name: '夜之瞳', icon: '🌙', tag: '潜行', desc: '夜间速度 +18%、更难被发现', mods: { nightSpeed: 0.18, stealth: 0.16 } },
  { id: 'thickFur', name: '厚毛皮', icon: '🧥', tag: '防御', desc: '受到的伤害 -20%', mods: { defense: 0.2 } },
  { id: 'toxin', name: '百毒不侵', icon: '🧪', tag: '抗性', desc: '耐毒 +32%，误食毒饵有 45% 概率吐出', mods: { toxinRes: 0.32, spit: 0.45 } },
  { id: 'silent', name: '无声爪', icon: '🫧', tag: '潜行', desc: '气味增长 -32%，更易藏匿', mods: { scentRate: 0.32, stealth: 0.12 } },
  { id: 'fertile', name: '多子多福', icon: '🐭', tag: '繁衍', desc: '每胎多 1 只幼崽', mods: { litter: 1 } },
  { id: 'hoarder', name: '囤积癖', icon: '🏚️', tag: '巢穴', desc: '巢穴储粮上限 +18', mods: { nestCap: 18 } },
  { id: 'longTail', name: '长尾平衡', icon: '🪢', tag: '躯干', desc: '口中可多衔 1 份粮，击退抗性 +50%', mods: { carry: 1, knock: 0.5 }, visual: 'longTail' },
  { id: 'nose', name: '灵鼻', icon: '👃', tag: '感知', desc: '食物价值 +28%，洞见附近粮堆与亮物', mods: { foodVal: 0.28, sense: 1 } },
  { id: 'bond', name: '共生伙伴', icon: '🤝', tag: '族群', desc: '一只幼崽成为终身伙伴，替你觅食与示警', mods: {}, special: 'companion' },
  { id: 'giant', name: '巨鼠', icon: '🦣', tag: '躯干', desc: '体型 +12%，伤害减免 +8%，但更饿', mods: { defense: 0.08, hunger: -0.1 }, visual: 'big' },
  { id: 'albino', name: '白化', icon: '🤍', tag: '躯干', desc: '毛色雪白，夜间更难被发现，白日更易暴露', mods: { nightStealth: 0.2, dayStealth: -0.12 }, visual: 'albino' },
  { id: 'nine', name: '九命', icon: '✨', tag: '奇迹', desc: '每局一次：致死伤害时在巢中苏醒', mods: {}, special: 'nine' }
];
