// Test /api/reconstruct with real UTF-8 Chinese.
const record = {
  chapter: '京师大疫（公元 1640 · 明末大鼠疫）',
  mainline: { title: '只有一种说法成立' },
  fragments: [
    { name: '半张药方', from: '太医院抄本', note: '写着「戾气自口鼻入」' },
    { name: '井口的布', from: '邻家妇人', note: '盖在井上，怕人打水' }
  ],
  hypotheses: [{ title: '是「戾气」从口鼻进来的', done: true }]
};
const res = await fetch('https://louxiang.louxiang.workers.dev/api/reconstruct', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ record })
});
const j = await res.json();
console.log('status', res.status);
console.log(j.text);
