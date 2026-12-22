// Call the local judge with a record that has quests.
const body = {
  record: {
    years: '960–1958',
    eras: ['汴梁烟火', '瘟神西行', '京师大疫', '关外封城', '除四害'],
    generations: 4, pups: 11, deaths: 3, witnessed: 14, hoard: 3,
    impact: { grain: 96, plague: 24, water: 6, holes: 11 },
    echoes: 7, unseen: 6,
    dead: [
      { gen: 1, name: '霜灰', year: 1640, cause: '被野猫咬断喉咙' },
      { gen: 2, name: '断须', year: 1643, cause: '吃了腐尸' }
    ],
    quests: [
      { name: '阿六', title: '给他三口吃的', year: 960 },
      { name: '陈三', title: '陪他站一会儿', year: 1640 },
      { name: '老周', title: '锣响时躲一次', year: 1958 }
    ],
    companion: { role: '拾荒的右派', name: '老周', trust: 71, quest: { title: '锣响时躲一次', stage: 'done' } },
    highborn: { role: '街道干部', insight: 6 }
  }
};
const res = await fetch('http://127.0.0.1:8791/api/judge', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body)
});
const j = await res.json();
console.log('status', res.status);
console.log('verdict', j.verdict);
console.log('scores', JSON.stringify(j.scores));
