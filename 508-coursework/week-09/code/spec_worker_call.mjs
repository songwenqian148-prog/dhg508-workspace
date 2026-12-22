// Test /api/speculate with real UTF-8 Chinese.
const record = {
  chapter: '京师大疫（公元 1640 · 明末大鼠疫）',
  fragments: [
    { name: '半张药方', from: '太医院抄本', note: '写着「戾气自口鼻入」' },
    { name: '钉门的木条', from: '官差', note: '上面有官印' },
    { name: '井口的布', from: '邻家妇人', note: '盖在井上，怕人打水' }
  ],
  hypotheses: [
    { title: '是「戾气」从口鼻进来的', count: 2, need: 3, done: false },
    { title: '是水的问题', count: 1, need: 3, done: false }
  ],
  witnessed: [
    { title: '疫入京师', line: '城里开始成批死人，棺材铺日夜开工。' }
  ],
  mainline: { title: '什么都没拼出来' }
};
const res = await fetch('https://louxiang.louxiang.workers.dev/api/speculate', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ record })
});
const j = await res.json();
console.log('status', res.status, 'certainty', j.certainty);
console.log('title:', j.title);
console.log('story:', (j.story || '').slice(0, 200));
console.log('evidence:', JSON.stringify(j.evidence));
console.log('assumptions:', JSON.stringify(j.assumptions));
console.log('contradiction:', j.contradiction);
