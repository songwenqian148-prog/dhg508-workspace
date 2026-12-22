// Cloudflare Pages Function: /api/judge
// Proxies the LLM judge so the API key stays server-side.
// Set the secret with:  npx wrangler pages secret put DEEPSEEK_API_KEY --project-name <name>

const SYSTEM = [
  '你是一位史学评审，不是道德评审。',
  '给你一份「鼠生记录」：一只鼠（或它的族群）在六段中国城市史里的经历。',
  '请写一段判词（120–180 个汉字），说明：这段鼠生在历史里留下了什么；哪些是它能动的，哪些不是。',
  '不要评判它的道德，不要煽情，不要用「我们应该」。',
  '只输出 JSON：{"verdict":"...","scores":{"survival":0-10,"entanglement":0-10,"witnessing":0-10}}',
].join('');

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors },
  });

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: cors });
}

export async function onRequestPost({ request, env }) {
  const key = env.DEEPSEEK_API_KEY;
  if (!key) return json({ error: 'DEEPSEEK_API_KEY is not set' }, 502);
  let record = {};
  try {
    const body = await request.json();
    record = body.record || {};
  } catch (e) {
    return json({ error: 'bad json' }, 400);
  }
  try {
    const res = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
      body: JSON.stringify({
        model: 'deepseek-chat',
        temperature: 0.85,
        max_tokens: 420,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM },
          { role: 'user', content: '鼠生记录：\n' + JSON.stringify(record) },
        ],
      }),
    });
    if (!res.ok) return json({ error: 'upstream ' + res.status }, 502);
    const data = await res.json();
    const text = data.choices?.[0]?.message?.content || '{}';
    const parsed = JSON.parse(text);
    return json({ verdict: parsed.verdict || '', scores: parsed.scores || {}, source: 'deepseek' });
  } catch (e) {
    return json({ error: String(e).slice(0, 200) }, 502);
  }
}
