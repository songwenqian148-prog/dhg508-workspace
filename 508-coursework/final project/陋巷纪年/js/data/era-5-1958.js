'use strict';
/* =========================================================================
   陋巷纪年 · data/纪元五 · 除四害（公元 1958 · 灭鼠运动）
   ========================================================================= */
/* 由 ERAS.push 注册；事件文本见 data/rat-views.js 的「鼠目所见」正文。 */
ERAS.push(
  {
    id: 'sparrows1958', numeral: '五', name: '除四害', year: 1958, ypd: 1,
    sub: '公元 1958 · 灭鼠运动', tag: '老鼠第一次写进国家文件',
    ground: 'soil', fog: '#7a705c', fogD: 0.02, sky: '#e0d8c0', gnd: '#4a4438',
    windowColor: '#ffb45a', groundTint: '#fffcf2',
    pal: {
      ground: ['#9a8a72', '#948468', '#9f8f77', '#8f7f63'],
      dirt: ['#6a5a44', '#5e503c'],
      wall: ['#a86048', '#944e3a', '#b87058'],
      wood: ['#7a5a3a', '#6a4c30'],
      food: ['#c8a850', '#d8b858'],
      water: ['#4a6272', '#3e5664'],
      paddy: ['#6a8a52'], rubble: ['#7a6a58', '#6e5e4e'],
      fire: ['#ff8a3c', '#ffb066'], toxic: ['#7fae4a'], poison: ['#c8483c'],
      corpse: ['#8a8070', '#7e7464'], trap: ['#8a6a44'], pipe: ['#6a7078'],
      nest: ['#4a3c2c'], leaf: ['#5a7a3a', '#4e6e32'],
      trunk: ['#5a4228'], roof: ['#68645e', '#74706a'],
      crate: ['#8a6a42'], barrier: ['#6a5a44'], cloth: ['#b02820', '#c83828']
    },
    humans: { worker: 3, cadre: 2, catcher: 2 }, cats: 2, mechs: 0, sonics: 0,
    foods: 10, waters: 4, dirt: 7, corpses: 0, traps: 8, poisons: 2, trees: 4, crates: 7, barriers: 0,
    goals: { witness: 3, store: 8, level: 2, pups: 1 }, migCost: 8,
    facts: [
      '1958年2月12日，中共中央、国务院发出《关于除四害讲卫生的指示》，老鼠、麻雀、苍蝇、蚊子被列为「四害」。',
      '1958年全国掀起除四害运动，敲锣打鼓、堵洞、翻缸倒罐，灭鼠数以亿计，也误伤大量麻雀。',
      '1958年全民大炼钢铁，土高炉遍地，铁锅、门环、铁钉被投入炉中。',
      '1958年人民公社兴起，公共食堂普遍开办，「吃饭不要钱」一度成为口号。'
    ],
    events: [
      {
        id: 'directive', title: '除四害指示', when: '1958年2月12日 · 全国', dur: 42, at: 14,
        fact: '1958年2月12日，中共中央、国务院发出《关于除四害讲卫生的指示》，老鼠、麻雀、苍蝇、蚊子被列为「四害」。',
        line: '街上贴出了红纸布告，人人都在念。', fx: 'poster'
      },
      {
        id: 'greatDrive', title: '全民打鼠', when: '1958年 · 全国', dur: 46, at: 50,
        fact: '1958年，全国掀起除四害运动，敲锣打鼓、堵洞、翻缸倒罐，灭鼠数以亿计。',
        line: '锣鼓声从街东头响到街西头。', fx: 'catchers'
      },
      {
        id: 'furnace', title: '土高炉', when: '1958年 · 大炼钢铁', dur: 44, at: 86,
        fact: '1958年全民大炼钢铁，土高炉遍地，铁锅、门环、铁钉被投入炉中。',
        line: '巷口砌起一座土高炉，日夜冒烟。', fx: 'furnace'
      },
      {
        id: 'canteen', title: '公共食堂', when: '1958年 · 人民公社', dur: 42, at: 122,
        fact: '1958年人民公社兴起，公共食堂普遍开办，「吃饭不要钱」一度成为口号。',
        line: '公社食堂开伙了，大锅一整天都在响。', fx: 'canteen'
      }
    ],
    ambient: ['sweep1958', 'fire', 'collapse', 'catPack', 'furnaceSmoke', 'loudspeaker']
  }
);
