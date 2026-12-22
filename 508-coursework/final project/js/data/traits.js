export const TRAITS = {
  aggression: { name: '攻击性', color: '#ff7a9c', icon: '\u2694', desc: '捕食、战斗会提升' },
  social: { name: '社会性', color: '#6ff0d0', icon: '\u2764', desc: '社交、分享、结盟会提升' },
  curiosity: { name: '好奇心', color: '#b98cff', icon: '\u2726', desc: '探索、发现、互动会提升' }
};

export const ENDINGS = {
  aggression: {
    title: '铁 血 纪 元',
    sub: 'THE IRON ERA',
    text: '你的族群以獠牙与利爪书写历史。弱者在你的领地边缘退散，猎物闻风而逃。你征服了土地，也征服了时间——但每一个被吞噬的对手，都曾是另一个可能的你。'
  },
  social: {
    title: '共 生 纪 元',
    sub: 'THE SYMBIOTIC ERA',
    text: '你的族群以歌声与信任凝聚。你分享食物，照顾幼体，与陌生的生命交换善意。当危机来临时，是彼此支撑的伙伴让你们活了下来。智慧，从不是孤独的胜利。'
  },
  curiosity: {
    title: '智 慧 黎 明',
    sub: 'THE DAWN OF MIND',
    text: '你的族群从未停止仰望星空。你们观察潮汐、记录季节、在岩壁上画下自己的影子。生存不再是终点，而是理解世界的起点。演化，终于开始思考自身。'
  },
  balance: {
    title: '平 衡 纪 元',
    sub: 'THE BALANCED ERA',
    text: '你既不强取，也不盲从。捕猎是为了生存，结盟是为了延续，探索是为了让明天比昨天更辽阔。没有单一的道路，但每一步都留下了属于你的刻痕。'
  }
};

export function traitBonus(traits, key) {
  return (traits[key] || 0) / 100;
}
