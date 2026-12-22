export const CELL_ERAS = [
  {
    key: 'archean', name: '太古宙 · 深海热泉', time: '约 38 亿年前', no: '纪元 一',
    bg: ['#03101c', '#08324a'], accent: '#48d7ff', land: false,
    world: { w: 2600, h: 1800 },
    food: { name: '有机分子', color: '#8ff0c0', n: 48, dna: 1, r: 5 },
    spawns: [['microbe', 11], ['phage', 6]],
    req: 3,
    intro: '滚烫的海水从海底裂隙中喷涌而出。在这片黑暗而炽热的海洋里，你——第一个能够自我复制的生命——睁开了并不存在的眼睛。吞食、生长、复制，把基因写进永恒。'
  },
  {
    key: 'cambrian', name: '寒武纪 · 生命大爆发', time: '约 5.4 亿年前', no: '纪元 二',
    bg: ['#041a20', '#0a4a52'], accent: '#4fe0c0', land: false,
    world: { w: 3000, h: 2000 },
    food: { name: '浮游藻类', color: '#b8f0a0', n: 56, dna: 1, r: 5 },
    spawns: [['trilobite', 9], ['sponge', 4], ['anomalo', 4], ['microbe', 6]],
    req: 7,
    intro: '氧气第一次充满海洋，生命找到了新的可能。坚硬的外壳、复眼、利爪与颚——在短短两千万年里，几乎所有现代动物的祖先同时登场。这就是寒武纪大爆发。'
  },
  {
    key: 'devonian', name: '泥盆纪 · 鱼类时代', time: '约 3.9 亿年前', no: '纪元 三',
    bg: ['#051a2e', '#0d3a66'], accent: '#5cc8ff', land: false,
    world: { w: 3400, h: 2200 },
    food: { name: '小鱼群', color: '#9fe0ff', n: 60, dna: 1, r: 5 },
    spawns: [['ammonite', 8], ['armorfish', 10], ['placoderm', 5], ['sponge', 3]],
    req: 11,
    intro: '脊椎，第一次出现在你的身体里。它像一根柔软的轴线，支撑着肌肉、连接着神经。从这一刻起，你的形态可以变得更大、更快、更强壮。'
  }
];

export const CREATURE_ERAS = [
  {
    key: 'carboniferous', name: '石炭纪 · 登陆时代', time: '约 3.2 亿年前', no: '纪元 四',
    bg: ['#0a1c10', '#1a4a22'], accent: '#7fe08a', land: true,
    world: { w: 140, h: 140 },
    food: { name: '孢子果实', color: '#e0f090', n: 70, dna: 1, r: 0.7 },
    spawns: [['grazer', 14], ['stalker', 7], ['songbeast', 8]],
    req: 14,
    intro: '氧气浓度飙升，森林覆盖了整片大陆。生命爬出海洋，用四肢撑起身体，在泥泞的沼泽中呼吸空气。你第一次拥有了骨骼、四肢和肺——现在，用双脚去丈量这片土地。'
  },
  {
    key: 'cretaceous', name: '白垩纪 · 恐龙时代', time: '约 1.2 亿年前', no: '纪元 五',
    bg: ['#1a1408', '#4a3212'], accent: '#ffb860', land: true,
    world: { w: 180, h: 180 },
    food: { name: '浆果与卵', color: '#ffd080', n: 78, dna: 1, r: 0.7 },
    spawns: [['grazer', 12], ['stalker', 10], ['songbeast', 6], ['trex', 3]],
    req: 21,
    intro: '巨大的身影笼罩了大地。恐龙统治着每一片森林与平原，而你们——毛茸茸的小型生命——只能躲在夜里活动。但正是这不起眼的夜行者，将继承整个星球。'
  }
];

export const TRIBE_ERA = {
  key: 'holocene', name: '全新世 · 智慧黎明', time: '约 20 万年前', no: '纪元 六',
  bg: ['#101a2e', '#2a4a6a'], accent: '#a8d8ff', land: true,
  world: { w: 160, h: 160 },
  food: { name: '果实与猎物', color: '#ffc0a0', n: 60, dna: 1, r: 0.8 },
  spawns: [['grazer', 10], ['stalker', 6]],
  req: 28,
  intro: '你站起来了。前肢离开地面，头顶是浩瀚的星空。你第一次用双手握住了火，第一次在岩壁上画下自己的影子。演化，即将交给你最后一件礼物——思考自己的能力。'
};

export const STAGE_LABEL = { cell: '细胞期', creature: '生物期', tribe: '族群期' };
