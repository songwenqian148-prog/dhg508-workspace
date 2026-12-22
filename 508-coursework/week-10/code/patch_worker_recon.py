"""Add /api/reconstruct to the Cloudflare Worker."""

from pathlib import Path

p = Path(__file__).resolve().parents[2] / "week-09" / "deploy" / "louxiang-worker" / "src" / "worker.js"
t = p.read_text(encoding="utf-8")

if "/api/reconstruct" in t:
    print("already")
else:
    recon = """
const RECON_SYSTEM = [
  '你是一位会编故事的历史小说作者，不是史学家。',
  '用户会给你一份「鼠的收集记录」：一只鼠在某一章里叼回来的碎片（物证）、来源，以及它拼出的说法。',
  '请基于这些碎片，写一段 180–260 字的中文杜撰：把碎片串成一个具体场景。',
  '硬性要求：',
  '1) 只能用记录里出现的碎片与来源，不得引入记录里没有的人名、数字、地名；',
  '2) 必须写明这是杜撰，不得声称是史实；',
  '3) 如果记录里有互相矛盾的说法，要让它们同时出现，不要裁决谁对；',
  '4) 不要抒情，不要用「我们应该」。',
  '只输出 JSON：{"text":"..."}',
].join('');

async function reconstruct(request, env) {
  const key = env.DEEPSEEK_API_KEY;
  if (!key) return json({ error: 'DEEPSEEK_API_KEY is not set' }, 502);
  let record = {};
  try {
    const body = await request.json();
    record = body.record || {};
  } catch (e) {
    return json({ error: 'bad json' }, 400);
  }
  const res = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
    body: JSON.stringify({
      model: 'deepseek-chat',
      temperature: 0.95,
      max_tokens: 520,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: RECON_SYSTEM },
        { role: 'user', content: '鼠的收集记录：\\n' + JSON.stringify(record) },
      ],
    }),
  });
  if (!res.ok) return json({ error: 'upstream ' + res.status }, 502);
  const data = await res.json();
  const text = data.choices?.[0]?.message?.content || '{}';
  let parsed = {};
  try { parsed = JSON.parse(text); } catch (e) { parsed = { text: text }; }
  return json({ text: String(parsed.text || '').slice(0, 800), source: 'deepseek' });
}
"""
    anchor = "export default {"
    assert anchor in t
    t = t.replace(anchor, recon + "\n" + anchor, 1)

    old_route = """    if (url.pathname === '/api/judge') {"""
    new_route = """    if (url.pathname === '/api/reconstruct') {
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
      if (request.method !== 'POST') return json({ error: 'method not allowed' }, 405);
      try {
        return await reconstruct(request, env);
      } catch (e) {
        return json({ error: String(e).slice(0, 200) }, 502);
      }
    }
    if (url.pathname === '/api/judge') {"""
    assert old_route in t
    t = t.replace(old_route, new_route, 1)
    p.write_text(t, encoding="utf-8", newline="")
    print("worker patched")
