'use strict';
/* =========================================================================
   陋巷纪年 · data/纪元六 · 空城（公元 2020 · 疫情空城）
   ========================================================================= */
/* 由 ERAS.push 注册；事件文本见 data/rat-views.js 的「鼠目所见」正文。 */
ERAS.push(
  {
    id: 'covid2020', numeral: '六', name: '空城', year: 2020, ypd: 1,
    sub: '公元 2020 · 疫情空城', tag: '人类消失之后，城市也空了',
    ground: 'asphalt', fog: '#9aa4ae', fogD: 0.021, sky: '#dfe8f0', gnd: '#4a4e52',
    windowColor: '#bfe0ff', groundTint: '#f4f6f8',
    pal: {
      ground: ['#b0b2b0', '#abada9', '#b5b7b5', '#a6a8a6'],
      dirt: ['#6a6660', '#5e5a54'],
      wall: ['#a8a8a4', '#9c9c98', '#b4b4b0'],
      wood: ['#8a8278', '#7a7268'],
      food: ['#d8b04a', '#e0bc55'],
      water: ['#4a5a62', '#3e4e56'],
      paddy: ['#3f6f7e'], rubble: ['#8a8a86', '#7e7e7a'],
      fire: ['#ff8a3c', '#ffb066'], toxic: ['#7fae4a'], poison: ['#d84a3c', '#c84038'],
      corpse: ['#9a9a96', '#8e8e8a'], trap: ['#8a6a44'], pipe: ['#8a929c', '#7e8690'],
      nest: ['#565048'], leaf: ['#3a4a3a', '#44523f'],
      trunk: ['#5a5a58'], roof: ['#6a6e74', '#767a80'],
      crate: ['#9a8a70'], barrier: ['#c8c8c0'], cloth: ['#d8d8d0', '#e8d040']
    },
    humans: { civil: 3, courier: 2, sanitizer: 1 }, cats: 2, mechs: 1, sonics: 2,
    foods: 6, waters: 5, dirt: 5, corpses: 0, traps: 3, poisons: 5, trees: 4, crates: 8, barriers: 5,
    goals: { witness: 3, store: 8, level: 2, pups: 2 }, migCost: 8,
    facts: [
      '2020年1月23日，武汉关闭离汉通道，随后全国多地启动重大突发公共卫生事件一级响应。',
      '2020年春多地餐饮停业，日本北九州、东京出现鼠患上街；美国新奥尔良街头也出现饥饿鼠群觅食。',
      '疫情后各地加强病媒生物防制，小区布设毒饵站、粘鼠板并开展集中消杀。',
      '近年城市鼠害监测引入智能监测站、红外相机与大数据预警。'
    ],
    events: [
      {
        id: 'lockdown', title: '封城', when: '2020年1月23日 · 武汉', dur: 46, at: 14,
        fact: '2020年1月23日，武汉关闭离汉通道，随后全国多地启动重大突发公共卫生事件一级响应。',
        line: '街上一夜之间空了，只剩红绿灯在数秒。', fx: 'lockdown'
      },
      {
        id: 'restaurants', title: '餐馆歇业', when: '2020年春 · 各地', dur: 44, at: 50,
        fact: '2020年春，多地餐饮停业，日本北九州、东京等地出现鼠患上街；美国新奥尔良街头也出现饥饿鼠群觅食。',
        line: '餐馆卷帘门落下，后巷再没有剩饭。', fx: 'emptyFood'
      },
      {
        id: 'baitStation', title: '毒饵站', when: '2020年 · 小区墙角', dur: 42, at: 86,
        fact: '疫情后各地加强病媒生物防制，小区布设毒饵站、粘鼠板并开展集中消杀。',
        line: '小区墙角多了一只绿色的盒子。', fx: 'bait'
      },
      {
        id: 'monitor', title: '智能监测', when: '2020年代 · 城市', dur: 44, at: 122,
        fact: '近年城市鼠害监测引入智能监测站、红外相机与大数据预警，鼠类活动被持续记录。',
        line: '墙角新装了会亮红点的小盒子。', fx: 'camera'
      }
    ],
    ambient: ['lockdownQuiet', 'drone', 'fire', 'collapse', 'catPack', 'sanitize', 'garbageDay']
  }
);
