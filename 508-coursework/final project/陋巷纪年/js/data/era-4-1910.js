'use strict';
/* =========================================================================
   陋巷纪年 · data/纪元四 · 关外封城（公元 1910 · 东北鼠疫）
   ========================================================================= */
/* 由 ERAS.push 注册；事件文本见 data/rat-views.js 的「鼠目所见」正文。 */
ERAS.push(
  {
    id: 'manchuria1910', numeral: '四', name: '关外封城', year: 1910, ypd: 2,
    sub: '公元 1910 · 东北鼠疫', tag: '第一次有人认真看你的洞口',
    ground: 'snow', fog: '#aeb8c0', fogD: 0.024, sky: '#e8f0f8', gnd: '#5a6068',
    windowColor: '#ffd08a', groundTint: '#ffffff',
    pal: {
      ground: ['#cfd6da', '#cad1d5', '#d4dbdf', '#c6cdd1'],
      dirt: ['#8a8478', '#7e786c'],
      wall: ['#8a8a86', '#7e7e7a', '#969692'],
      wood: ['#6a5a48', '#5e4e3e'],
      food: ['#c8b070', '#b8a064'],
      water: ['#7a8a96', '#6a7a86'],
      paddy: ['#8a929a'], rubble: ['#7a7a76', '#6e6e6a'],
      fire: ['#ff8a3c', '#ffb066'], toxic: ['#7fae4a'], poison: ['#c8483c'],
      corpse: ['#a8a8a4', '#b4b4b0'], trap: ['#8a6138'], pipe: ['#6a7078'],
      nest: ['#4a4640'], leaf: ['#5a6258', '#4e564e'],
      trunk: ['#4a443e'], roof: ['#6a6e70', '#767a7c'],
      crate: ['#7a6a50'], barrier: ['#6a6a62'], cloth: ['#e0e2dc', '#c8ccc6']
    },
    humans: { doctor1910: 2, soldier1910: 2, laborer1910: 2 }, cats: 2, mechs: 0, sonics: 0,
    foods: 9, waters: 5, dirt: 7, corpses: 7, traps: 3, poisons: 0, trees: 3, crates: 6, barriers: 4,
    goals: { witness: 3, store: 7, level: 2, pups: 1 }, migCost: 7,
    facts: [
      '1910年10月，中俄边境满洲里爆发鼠疫，沿中东铁路南下，疫源被认为与旱獭皮毛贸易有关。',
      '1910年12月，伍连德受命为东三省防疫总医官，赴哈尔滨傅家甸主持防疫。',
      '伍连德设计双层纱布口罩（伍氏口罩），是近代中国第一次大规模口罩防疫。',
      '1911年1月30日，傅家甸集中焚化两千余具疫尸；至1911年3月疫情扑灭，死亡约六万人。'
    ],
    events: [
      {
        id: 'marmot', title: '满洲里 · 旱獭', when: '1910年10月 · 满洲里', dur: 42, at: 14,
        fact: '1910年10月，中俄边境满洲里爆发鼠疫，沿中东铁路南下；疫源被认为与旱獭（土拨鼠）皮毛贸易有关。',
        line: '一列火车从北边驶来，车厢里有人在咳嗽。', fx: 'train'
      },
      {
        id: 'wuLien', title: '伍连德受命', when: '1910年12月 · 傅家甸', dur: 44, at: 50,
        fact: '1910年12月，伍连德受命为东三省防疫总医官，赴哈尔滨傅家甸主持防疫，是近代中国第一次以科学方法对抗大疫。',
        line: '一位年轻的医生到了傅家甸。', fx: 'doctor1910'
      },
      {
        id: 'wuMask', title: '伍氏口罩', when: '1911年1月 · 哈尔滨', dur: 42, at: 86,
        fact: '伍连德设计双层纱布口罩（「伍氏口罩」），要求医护与民众佩戴，是近代中国第一次大规模口罩防疫。',
        line: '街上的人都戴上了白布口罩。', fx: 'mask'
      },
      {
        id: 'cremation', title: '傅家甸焚尸', when: '1911年1月30日 · 傅家甸', dur: 48, at: 122,
        fact: '1911年1月30日，傅家甸将两千余具疫尸集中焚化；至1911年3月，东北鼠疫被扑灭，死亡约六万人。',
        line: '城外堆起了柴垛，火光映亮雪地。', fx: 'cremation'
      }
    ],
    ambient: ['trainPass', 'fire', 'collapse', 'catPack', 'quarantine', 'windstorm']
  }
);
