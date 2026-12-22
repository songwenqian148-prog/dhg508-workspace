export const WONDERS = {
  archean: {
    name: '热泉之眼', color: '#48d7ff', desc: '炽热的裂隙在地底跳动，生命最初的记忆仍在其中回响。',
    actions: [
      { label: '汲取原始能量', trait: 'curiosity', effect: 'mutation', hint: '免费进化一个分支器官' },
      { label: '吞噬有机分子', trait: 'aggression', effect: 'dna', amount: 5, hint: '+5 DNA' }
    ]
  },
  cambrian: {
    name: '化石之忆', color: '#4fe0c0', desc: '岩层里封存着第一次“看见”的瞬间，无数眼睛在此凝固。',
    actions: [
      { label: '解读岩层', trait: 'curiosity', effect: 'dna', amount: 6, hint: '+6 DNA' },
      { label: '磨砺甲壳', trait: 'aggression', effect: 'heal', hint: '恢复生命' }
    ]
  },
  devonian: {
    name: '珊瑚低语', color: '#5cc8ff', desc: '珊瑚用钙质写下脊椎的预言，低语着关于陆地的事。',
    actions: [
      { label: '聆听洋流', trait: 'curiosity', effect: 'mutation', hint: '免费进化一个分支器官' },
      { label: '汲取钙质', trait: 'social', effect: 'heal', hint: '恢复生命' }
    ]
  },
  carboniferous: {
    name: '沼泽守护', color: '#7fe08a', desc: '巨木与雾气之间，古老的生命正等待一个同行者。',
    actions: [
      { label: '共生结盟', trait: 'social', effect: 'ally', hint: '招募一名同伴' },
      { label: '猎食本能', trait: 'aggression', effect: 'dna', amount: 6, hint: '+6 DNA' }
    ]
  },
  cretaceous: {
    name: '岩层之心', color: '#ffb860', desc: '地层深处，一颗心脏记录着巨兽倒下与微小生命崛起的时刻。',
    actions: [
      { label: '仰望星空', trait: 'curiosity', effect: 'mutation', hint: '免费进化一个分支器官' },
      { label: '温血蓄力', trait: 'social', effect: 'heal', hint: '恢复生命' }
    ]
  },
  holocene: {
    name: '火种', color: '#a8d8ff', desc: '火光摇曳，映出一张张与你相似的脸。四十亿年的旅程在此汇聚。',
    actions: [
      { label: '守护火种', trait: 'social', effect: 'ally', hint: '召来一名族人' },
      { label: '征召族人', trait: 'aggression', effect: 'dna', amount: 8, hint: '+8 DNA' }
    ]
  }
};

export function wonderFor(era) {
  return WONDERS[era.key] || WONDERS.archean;
}
