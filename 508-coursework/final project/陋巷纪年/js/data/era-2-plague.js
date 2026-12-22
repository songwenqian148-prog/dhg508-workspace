'use strict';
/* =========================================================================
   陋巷纪年 · data/纪元二 · 瘟神西行（公元 1347 · 黑死病登陆）
   ========================================================================= */
/* 由 ERAS.push 注册；事件文本见 data/rat-views.js 的「鼠目所见」正文。 */
ERAS.push(
  {
    id: 'plague1347', numeral: '二', name: '瘟神西行', year: 1347, ypd: 2,
    sub: '公元 1347 · 黑死病登陆', tag: '你们的跳蚤改写了欧洲',
    ground: 'cobble', fog: '#6a665c', fogD: 0.021, sky: '#c6cabf', gnd: '#3a3a34',
    windowColor: '#e8b25a', groundTint: '#f2f0ea',
    pal: {
      ground: ['#8a8070', '#847a6a', '#8f8575', '#7f7565'],
      dirt: ['#5a5040', '#4e4638'],
      wall: ['#8a8278', '#7c746a', '#968e82'],
      wood: ['#6a5a48', '#5e4e3e'],
      food: ['#a89a5a', '#9a8c4e'],
      water: ['#3a4a58', '#324250'],
      paddy: ['#4a6a52'], rubble: ['#6a625a', '#5f574f'],
      fire: ['#ff8a3c', '#ffb066'], toxic: ['#7fae4a'], poison: ['#c8483c'],
      corpse: ['#a8a49a', '#b0aca2'], trap: ['#8a6138'], pipe: ['#6a7078'],
      nest: ['#443c30'], leaf: ['#54604a', '#4a5642'],
      trunk: ['#4a3c30'], roof: ['#6a6660', '#76726a'],
      crate: ['#6a5a42'], barrier: ['#6a5a44'], cloth: ['#7a2a22', '#8a3428']
    },
    humans: { doc: 2, monk: 2, merchant: 1 }, cats: 4, mechs: 0, sonics: 0,
    foods: 9, waters: 5, dirt: 9, corpses: 8, traps: 0, poisons: 0, trees: 5, crates: 4, barriers: 0,
    goals: { witness: 3, store: 6, level: 2, pups: 1 }, migCost: 6,
    facts: [
      '1347年10月，热那亚商船驶入西西里墨西拿港，黑死病由此登陆欧洲。',
      '鼠疫杆菌由跳蚤在鼠与人之间传播；中世纪欧洲人并不知晓这条链条。',
      '17世纪瘟疫医生戴鸟嘴面具，喙内塞香料，认为疫病由污浊空气传播。',
      '1347—1351年，黑死病使欧洲人口减少约三分之一，估计死亡两千五百万人以上。'
    ],
    events: [
      {
        id: 'plagueShip', title: '商船入港', when: '1347年10月 · 墨西拿', dur: 44, at: 16,
        fact: '1347年10月，12艘热那亚商船驶入西西里墨西拿港，船上水手多染疫病，黑死病由此登陆欧洲。',
        line: '热那亚商船靠港，缆绳上传来陌生的气味。', fx: 'ship'
      },
      {
        id: 'beakDoctor', title: '鸟嘴医生', when: '瘟疫年代 · 欧洲', dur: 40, at: 52,
        fact: '17世纪欧洲瘟疫医生戴鸟嘴面具，喙内填充香料与草药，当时认为疫病由污浊空气传播。',
        line: '戴鸟喙面具的医生走过长街，脚步很响。', fx: 'doctor'
      },
      {
        id: 'sealDoor', title: '钉门封户', when: '瘟疫年代 · 欧洲', dur: 40, at: 88,
        fact: '瘟疫期间，欧洲城市常将疫户封门，以石灰与十字为记，全家不得外出。',
        line: '有人在门上钉板子，涂了红色的十字。', fx: 'seal'
      },
      {
        id: 'oneThird', title: '三分之一的灯', when: '1351年 · 欧洲', dur: 44, at: 124,
        fact: '1347—1351年，黑死病使欧洲人口减少约三分之一，估计死亡两千五百万人以上。',
        line: '丧钟整日不停，抬尸车堵住了街口。', fx: 'dieoff'
      }
    ],
    ambient: ['plague', 'fire', 'collapse', 'catPack', 'procession', 'windstorm']
  }
);
