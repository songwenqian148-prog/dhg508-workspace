const base = 'https://louxiang.louxiang.workers.dev';
const cases = [
  ['/api/npc', { record: { role: '兵丁', year: 1644, night: false } }],
  ['/api/judge', { record: { gen: 1, alive: true, quests: [] } }],
  ['/api/reconstruct', { record: { chapter: '一章', fragments: [{ name: '半张药方', from: '太医院抄本' }] } }],
  ['/api/speculate', { record: { chapter: '一章', fragments: [{ name: '半张药方', from: '太医院抄本' }], witnessed: [] } }]
];
for (const [path, body] of cases) {
  try {
    const r = await fetch(base + path, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body)
    });
    const j = await r.json().catch(() => ({}));
    const preview = j.lines ? j.lines[0] : (j.text || j.verdict || j.story || j.error || '');
    console.log(path, r.status, String(preview).slice(0, 40));
  } catch (e) {
    console.log(path, 'ERR', String(e).slice(0, 60));
  }
}
