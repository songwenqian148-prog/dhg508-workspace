export const PARTS = [
  { id: 'flagellum', name: '鞭毛 / 四肢', icon: '\u2248', stage: 'cell', visual: 'limbs', max: 4, cost: [2, 3, 4, 6],
    desc: '移动速度 +18%。进入动物形态后，发育出更强壮的四肢。' },
  { id: 'nucleus', name: '细胞核 / 大脑', icon: '\u25c9', stage: 'cell', visual: 'head', max: 4, cost: [2, 3, 4, 6],
    desc: '生命上限 +26。动物形态下决定头部与大脑的复杂程度。' },
  { id: 'spikes', name: '齿刺 / 尖角', icon: '\u2736', stage: 'cell', visual: 'spikes', max: 4, cost: [2, 3, 4, 6],
    desc: '攻击力 +5。动物形态下长出尖角与背刺。' },
  { id: 'shell', name: '甲壳 / 护甲', icon: '\u2b21', stage: 'cell', visual: 'armor', max: 4, cost: [2, 3, 4, 6],
    desc: '受到的伤害减少 2.2。动物形态下生成背甲板。' },
  { id: 'fins', name: '鳍足 / 翼', icon: '\u224b', stage: 'cell', visual: 'wings', max: 3, cost: [2, 3, 4],
    desc: '冲刺更快、冷却更短。高等级时动物形态长出翼膜。' },
  { id: 'regen', name: '再生 / 代谢', icon: '\u271a', stage: 'cell', visual: 'aura', max: 3, cost: [2, 3, 4],
    desc: '持续恢复生命 +0.55 / 秒。' },

  { id: 'cilia', name: '纤毛', icon: '\u2632', stage: 'cell', visual: 'cilia', max: 3, cost: [3, 4, 5],
    requires: { flagellum: 2 }, branch: '运动支',
    desc: '分支·运动：速度 +12%，冲刺更有力。让运动路线走向灵巧。' },
  { id: 'pseudopod', name: '伪足', icon: '\u2749', stage: 'cell', visual: 'pseudopod', max: 3, cost: [3, 4, 5],
    requires: { nucleus: 2 }, branch: '捕食支',
    desc: '分支·捕食：可吞噬体型更大的猎物（吞噬阈值提升），攻击 +2。' },
  { id: 'radula', name: '齿舌', icon: '\u2261', stage: 'cell', visual: 'radula', max: 3, cost: [3, 4, 5],
    requires: { spikes: 2 }, branch: '掠食支',
    desc: '分支·掠食：攻击 +6，攻击速度 +12%。撕咬更连绵。' },
  { id: 'carapace', name: '厚甲壳', icon: '\u25a3', stage: 'cell', visual: 'carapace', max: 3, cost: [3, 4, 5],
    requires: { shell: 2 }, branch: '防御支',
    desc: '分支·防御：护甲 +3，但速度 -6%。以厚重换取生存。' },

  { id: 'jaw', name: '颚骨', icon: '\u25e2', stage: 'creature', visual: 'jaw', max: 3, cost: [3, 4, 5],
    desc: '撕咬猎食，攻击力 +8。捕食会显著提高攻击性。' },
  { id: 'voice', name: '发声器', icon: '\u266a', stage: 'creature', visual: 'voice', max: 3, cost: [3, 4, 5],
    desc: '向同类发出召唤，可招募同伴。提高社会性。' },
  { id: 'eyes', name: '复眼', icon: '\u25c9', stage: 'creature', visual: 'eyes', max: 3, cost: [3, 4, 5],
    desc: '视野与探索范围扩大，发现隐藏资源。' },
  { id: 'wing', name: '翼膜', icon: '\u2b21', stage: 'creature', visual: 'wing', max: 3, cost: [4, 5, 6],
    desc: '解锁滑翔与飞行：按住空格升空，机动性大幅提升。' },
  { id: 'toxin', name: '毒腺', icon: '\u2623', stage: 'creature', visual: 'toxin', max: 3, cost: [4, 5, 6],
    desc: '接触敌人时注入毒素，持续造成伤害。' },
  { id: 'camou', name: '拟态', icon: '\u25c8', stage: 'creature', visual: 'camou', max: 3, cost: [3, 4, 5],
    desc: '体色与环境融合，敌人的警戒范围大幅降低。' },

  { id: 'claw', name: '利爪', icon: '\u2694', stage: 'creature', visual: 'claw', max: 3, cost: [4, 5, 6],
    requires: { spikes: 2 }, branch: '猛攻支',
    desc: '分支·猛攻：攻击 +10，击中时击退猎物。走向纯粹的进攻。' },
  { id: 'venomfang', name: '毒牙', icon: '\u2620', stage: 'creature', visual: 'venomfang', max: 3, cost: [5, 6, 7],
    requires: { jaw: 2, toxin: 1 }, branch: '猛攻支',
    desc: '分支·猛攻：近战注入毒素，毒伤随等级提升。攻与毒合流。' },
  { id: 'plates', name: '甲板', icon: '\u25a4', stage: 'creature', visual: 'plates', max: 3, cost: [4, 5, 6],
    requires: { shell: 2 }, branch: '铁壁支',
    desc: '分支·铁壁：护甲 +4，但速度 -7%。成为移动的堡垒。' },
  { id: 'spines', name: '棘背', icon: '\u2739', stage: 'creature', visual: 'spines', max: 3, cost: [5, 6, 7],
    requires: { shell: 2, spikes: 2 }, branch: '铁壁支',
    desc: '分支·铁壁：被近战攻击时反弹伤害给敌人。以守为攻。' },
  { id: 'nighteye', name: '夜视', icon: '\u25d0', stage: 'creature', visual: 'nighteye', max: 3, cost: [4, 5, 6],
    requires: { eyes: 2 }, branch: '感知支',
    desc: '分支·感知：视野大幅提升，看破拟态与隐藏资源。' },
  { id: 'song', name: '鸣唱', icon: '\u266b', stage: 'creature', visual: 'song', max: 3, cost: [4, 5, 6],
    requires: { voice: 2 }, branch: '群体支',
    desc: '分支·群体：社会性 +2，招募同伴的成功率大幅提升。' },
  { id: 'glide', name: '滑翔翼', icon: '\u2708', stage: 'creature', visual: 'glide', max: 3, cost: [5, 6, 7],
    requires: { wing: 2, fins: 2 }, branch: '天空支',
    desc: '分支·天空：飞行高度与机动性提升，可长时间滑翔。' },

  { id: 'plume', name: '冠羽', icon: '\u2767', stage: 'tribe', visual: 'plume', max: 3, cost: [4, 5, 6],
    desc: '族群威望 +，吸引更多成员加入。' },
  { id: 'tools', name: '工具', icon: '\u2692', stage: 'tribe', visual: 'tools', max: 3, cost: [4, 5, 6],
    desc: '采集与建造效率提升。' },
  { id: 'pheromone', name: '信息素', icon: '\u2740', stage: 'tribe', visual: 'pheromone', max: 3, cost: [4, 5, 6],
    desc: '提高人口上限与招募成功率，族人协同更强。' }
];

export const PART_MAP = {};
for (const p of PARTS) PART_MAP[p.id] = p;

export function isBranch(part) { return !!part.requires; }

export function meetsRequires(part, parts) {
  if (!part.requires) return true;
  for (const k in part.requires) if ((parts[k] || 0) < part.requires[k]) return false;
  return true;
}

export function requiresText(part) {
  if (!part.requires) return '';
  return Object.keys(part.requires)
    .map((k) => (PART_MAP[k] ? PART_MAP[k].name : k) + ' Lv' + part.requires[k])
    .join(' + ');
}

export function partsForStage(stage) {
  if (stage === 'cell') return PARTS.filter((p) => p.stage === 'cell');
  if (stage === 'creature') return PARTS.filter((p) => p.stage === 'cell' || p.stage === 'creature');
  return PARTS;
}

export function canUnlock(part, stage) {
  if (part.stage === 'cell') return true;
  if (part.stage === 'creature') return stage !== 'cell';
  return stage === 'tribe';
}
