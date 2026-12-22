const record = {
  role: '棺材铺掌柜', name: '老耿', year: 1643, night: true, season: '秋',
  recent: ['nineGates'], rat: { carrying: 1, hurt: false }
};
const res = await fetch('https://louxiang.louxiang.workers.dev/api/npc', {
  method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ record })
});
const j = await res.json();
console.log('status', res.status, 'tone', j.tone);
console.log(JSON.stringify(j.lines, null, 1));
