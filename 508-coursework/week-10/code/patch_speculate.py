"""Add /api/speculate to the local server and the Worker."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

# ---------- local server ----------
p = ROOT / "week-09" / "code" / "judge_server.py"
t = p.read_text(encoding="utf-8")

if "/api/speculate" not in t:
    spec = '''SPEC_SYSTEM = (
    '你是一位研究「赵氏孤儿」的史学推理者，不是小说家。'
    '用户会给你一只老鼠收集到的碎片（每块有来源、气味、可能支持的记载）、它目睹过的事件、以及玩家摆进案板的组合。'
    '请做一次「基于证据的推测」：说明最可能发生了什么。'
    '硬性要求：'
    '1) 只能引用输入里出现的碎片与来源，不得虚构人名、数字、地名；'
    '2) 必须列出你做的假设（最多 3 条），用来区分推测与事实；'
    '3) 如果证据互相矛盾，要写清矛盾在哪，不要裁决谁对；'
    '4) 不要抒情。'
    '只输出 JSON：{"title":"...","story":"...","evidence":["..."],"assumptions":["..."],"certainty":"低|中|高","contradiction":"..."}'
)


def call_speculate(record: dict) -> dict:
    key = load_key()
    if not key:
        raise RuntimeError('DEEPSEEK_API_KEY is not set')
    payload = {
        'model': MODEL,
        'temperature': 0.9,
        'max_tokens': 900,
        'response_format': {'type': 'json_object'},
        'messages': [
            {'role': 'system', 'content': SPEC_SYSTEM},
            {'role': 'user', 'content': '鼠的收集记录：\\n' + json.dumps(record, ensure_ascii=False)},
        ],
    }
    req = urllib.request.Request(
        API,
        data=json.dumps(payload).encode('utf-8'),
        headers={'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key},
    )
    with urllib.request.urlopen(req, timeout=90) as resp:
        data = json.loads(resp.read().decode('utf-8'))
    text = data['choices'][0]['message']['content'].strip()
    try:
        parsed = json.loads(text)
    except json.JSONDecodeError:
        parsed = {'story': text}
    return {
        'title': str(parsed.get('title', ''))[:80],
        'story': str(parsed.get('story', ''))[:1200],
        'evidence': [str(x)[:40] for x in (parsed.get('evidence') or [])][:8],
        'assumptions': [str(x)[:80] for x in (parsed.get('assumptions') or [])][:3],
        'certainty': str(parsed.get('certainty', ''))[:4],
        'contradiction': str(parsed.get('contradiction', ''))[:300],
        'source': 'deepseek',
    }


'''
    anchor = "def call_reconstruct("
    assert anchor in t
    t = t.replace(anchor, spec + anchor, 1)

    old_route = 'if path not in (\"/api/judge\", \"/api/reconstruct\"):'
    new_route = 'if path not in (\"/api/judge\", \"/api/reconstruct\", \"/api/speculate\"):'
    assert old_route in t
    t = t.replace(old_route, new_route, 1)

    old_dispatch = 'result = call_reconstruct(record) if path == \"/api/reconstruct\" else call_model(record)'
    new_dispatch = (
        'if path == \"/api/speculate\":\n'
        '                result = call_speculate(record)\n'
        '            elif path == \"/api/reconstruct\":\n'
        '                result = call_reconstruct(record)\n'
        '            else:\n'
        '                result = call_model(record)'
    )
    assert old_dispatch in t
    t = t.replace(old_dispatch, new_dispatch, 1)
    p.write_text(t, encoding="utf-8", newline="")
    print("server patched")
else:
    print("server already has speculate")

# ---------- worker ----------
w = ROOT / "week-09" / "deploy" / "louxiang-worker" / "src" / "worker.js"
t = w.read_text(encoding="utf-8")
if "/api/speculate" in t:
    print("worker already has speculate")
else:
    spec = """
const SPEC_SYSTEM = [
  '你是一位研究「赵氏孤儿」的史学推理者，不是小说家。',
  '用户会给你一只老鼠收集到的碎片（每块有来源、气味、可能支持的记载）、它目睹过的事件、以及玩家摆进案板的组合。',
  '请做一次「基于证据的推测」：说明最可能发生了什么。',
  '硬性要求：',
  '1) 只能引用输入里出现的碎片与来源，不得虚构人名、数字、地名；',
  '2) 必须列出你做的假设（最多 3 条），用来区分推测与事实；',
  '3) 如果证据互相矛盾，要写清矛盾在哪，不要裁决谁对；',
  '4) 不要抒情。',
  '只输出 JSON：{"title":"...","story":"...","evidence":["..."],"assumptions":["..."],"certainty":"低|中|高","contradiction":"..."}',
].join('');

async function speculate(request, env) {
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
      temperature: 0.9,
      max_tokens: 900,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SPEC_SYSTEM },
        { role: 'user', content: '鼠的收集记录：\\n' + JSON.stringify(record) },
      ],
    }),
  });
  if (!res.ok) return json({ error: 'upstream ' + res.status }, 502);
  const data = await res.json();
  const text = data.choices?.[0]?.message?.content || '{}';
  let parsed = {};
  try { parsed = JSON.parse(text); } catch (e) { parsed = { story: text }; }
  return json({
    title: String(parsed.title || '').slice(0, 80),
    story: String(parsed.story || '').slice(0, 1200),
    evidence: (parsed.evidence || []).slice(0, 8).map((x) => String(x).slice(0, 40)),
    assumptions: (parsed.assumptions || []).slice(0, 3).map((x) => String(x).slice(0, 80)),
    certainty: String(parsed.certainty || '').slice(0, 4),
    contradiction: String(parsed.contradiction || '').slice(0, 300),
    source: 'deepseek',
  });
}
"""
    anchor = "async function reconstruct(request, env) {"
    assert anchor in t
    t = t.replace(anchor, spec + "\n" + anchor, 1)

    old_route = "    if (url.pathname === '/api/reconstruct') {"
    new_route = """    if (url.pathname === '/api/speculate') {
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
      if (request.method !== 'POST') return json({ error: 'method not allowed' }, 405);
      try {
        return await speculate(request, env);
      } catch (e) {
        return json({ error: String(e).slice(0, 200) }, 502);
      }
    }
    if (url.pathname === '/api/reconstruct') {"""
    assert old_route in t
    t = t.replace(old_route, new_route, 1)
    w.write_text(t, encoding="utf-8", newline="")
    print("worker patched")
