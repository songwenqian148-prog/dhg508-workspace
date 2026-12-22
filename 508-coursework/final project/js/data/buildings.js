export const BUILDINGS = [
  { id: 'campfire', name: '篝火', icon: '\u2739', cost: 3, max: 3,
    desc: '营地附近持续治疗，每级 +0.6 生命 / 秒。' },
  { id: 'hut', name: '茅屋', icon: '\u2302', cost: 5, max: 4,
    desc: '人口上限 +2，让族群能容纳更多成员。' },
  { id: 'wall', name: '木栅', icon: '\u25a4', cost: 4, max: 3,
    desc: '靠近营地的敌人持续受伤，保护家园。' },
  { id: 'totem', name: '图腾', icon: '\u26e8', cost: 6, max: 3,
    desc: '族人攻击力 +40%，每级叠加。' },
  { id: 'garden', name: '农田', icon: '\u2767', cost: 5, max: 3,
    desc: '每 12 秒自动产出 1 资源，每级叠加。' }
];

export const BUILDING_MAP = {};
for (const b of BUILDINGS) BUILDING_MAP[b.id] = b;

export function buildingCost(b, level) {
  return b.cost + level * 2;
}
