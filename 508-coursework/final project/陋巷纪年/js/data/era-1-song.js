'use strict';
/* =========================================================================
   陋巷纪年 · data/纪元一 · 汴梁烟火（公元 960 · 北宋立国）
   ========================================================================= */
/* 由 ERAS.push 注册；事件文本见 data/rat-views.js 的「鼠目所见」正文。 */
ERAS.push(
  {
    id: 'song', numeral: '一', name: '汴梁烟火', year: 960, ypd: 2,
    sub: '公元 960 · 北宋立国', tag: '乱世里的丰年',
    ground: 'soil', fog: '#7a6c56', fogD: 0.016, sky: '#e6ecf4', gnd: '#4a4234',
    windowColor: '#ffb45a', groundTint: '#ffffff',
    pal: {
      ground: ['#a89472', '#a28e6c', '#ab9775', '#9e8a68'],
      dirt: ['#8a6a48', '#7e6040', '#94744e'],
      wall: ['#c4b596', '#b6a686', '#8a6a42', '#d0c2a6'],
      wood: ['#8a6a42', '#7a5c38'],
      food: ['#d8b04a', '#e0bc55', '#c8a040'],
      water: ['#3a6a86', '#325c76'],
      paddy: ['#4f7d5a'], rubble: ['#8a8070', '#7a7060'],
      fire: ['#ff8a3c', '#ffb066'], toxic: ['#7fae4a'], poison: ['#c8483c', '#d85848'],
      corpse: ['#9a8e7e', '#8a7e6e'], trap: ['#8a6a44'], pipe: ['#6a7078'],
      nest: ['#4a3a28'], leaf: ['#4f7a3a', '#5a8a44', '#3f6a30'],
      trunk: ['#6a4a30', '#5a3e28'], roof: ['#72767f', '#7e828b', '#666a73'],
      crate: ['#8a6a42', '#9a7a4e'], barrier: ['#7a5c3a', '#8a6a44'],
      cloth: ['#a84038', '#3a4a6a']
    },
    humans: { peasant: 4, merchant: 2, soldier: 1 }, cats: 3, mechs: 0, sonics: 0,
    foods: 14, waters: 6, dirt: 10, corpses: 0, traps: 0, poisons: 0, trees: 7, crates: 5, barriers: 0,
    goals: { witness: 3, store: 5, level: 2, pups: 1 }, migCost: 5,
    facts: [
      '960年，后周殿前都点检赵匡胤在陈桥驿被部下拥立，建立宋朝，定都开封（汴梁）。',
      '北宋汴梁夜市极盛，《东京梦华录》载「夜市直至三更尽，才五更又复开张」。',
      '汴梁靠汴河漕运供养百万人口，官仓林立，「岁漕数百万石」。',
      '宋代木构城市火灾频仍，汴京设「军巡铺」专司防火，仍屡遭火患。'
    ],
    events: [
      {
        id: 'chenqiao', title: '陈桥兵变', when: '960年 · 正月初三', dur: 44, at: 14,
        fact: '960年，后周殿前都点检赵匡胤在陈桥驿被部下拥立，建立宋朝，定都开封（汴梁）。（见《宋史·太祖本纪》）',
        line: '城北马蹄声急 —— 人类换了皇帝。', fx: 'march'
      },
      {
        id: 'nightmarket', title: '夜市开张', when: '北宋 · 汴梁', dur: 40, at: 50,
        fact: '北宋汴梁夜市极盛，孟元老《东京梦华录》：「夜市直至三更尽，才五更又复开张。」',
        line: '夜市灯火通明，油香渗进砖缝。', fx: 'feast'
      },
      {
        id: 'granary', title: '官仓与漕运', when: '北宋 · 汴河', dur: 40, at: 86,
        fact: '北宋定都汴梁，依靠汴河漕运供养百万人口，官仓林立，「岁漕数百万石」。',
        line: '漕船靠岸，官仓开仓 —— 粮食的味道飘了半条街。', fx: 'sealed'
      },
      {
        id: 'songfire', title: '军巡铺与走水', when: '北宋 · 汴京', dur: 40, at: 122,
        fact: '宋代木构城市火灾频仍，汴京设有「军巡铺」专司防火，仍屡遭火患。',
        line: '瓦舍失火，火光映红了半条巷子。', fx: 'fire'
      }
    ],
    ambient: ['fire', 'collapse', 'catPack', 'feast', 'windstorm', 'sweep1958']
  }
);
