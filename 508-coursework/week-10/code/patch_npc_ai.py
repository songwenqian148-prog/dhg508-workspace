"""Add /api/npc (AI passersby lines) to local server and Worker."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

# ---------------- local server ----------------
p = ROOT / "week-09" / "code" / "judge_server.py"
t = p.read_text(encoding="utf-8")

if "/api/npc" not in t:
    npc = '''NPC_SYSTEM = (
    '你是 1640 年前后北京巷子里的一个普通人，不是旁白，不是史学家。'
    '给你一个人的身份、年份、昼夜、季节，以及他最近听说的事。'
    '请写 2 句这个人看见一只老鼠从脚边跑过时会说的话（每句 12-28 个汉字）。'
    '要求：1) 符合身份与处境；2) 只用当时会出现的词，禁止现代词（如「疫情」「病毒」「卫生」「心理」）；'
    '3) 不解释历史，不评判，不说教；4) 不要提「玩家」「游戏」；5) 两句语气要不同（比如一句骂、一句叹）。'
    '只输出 JSON：{"lines":["...","..."],"tone":"..."}'
)


def call_npc(record: dict) -> dict:
    key = load_key()
    if not key:
        raise RuntimeError('DEEPSEEK_API_KEY is not set')
    payload = {
        'model': MODEL,
        'temperature': 1.0,
        'max_tokens': 260,
        'response_format': {'type': 'json_object'},
        'messages': [
            {'role': 'system', 'content': NPC_SYSTEM},
            {'role': 'user', 'content': '这个人：' + json.dumps(record, ensure_ascii=False)},
        ],
    }
    req = urllib.request.Request(
        API,
        data=json.dumps(payload).encode('utf-8'),
        headers={'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key},
    )
    with urllib.request.urlopen(req, timeout=40) as resp:
        data = json.loads(resp.read().decode('utf-8'))
    text = data['choices'][0]['message']['content'].strip()
    try:
        parsed = json.loads(text)
    except json.JSONDecodeError:
        parsed = {'lines': [text]}
    lines = [str(x)[:40] for x in (parsed.get('lines') or []) if str(x).strip()][:2]
    return {'lines': lines, 'tone': str(parsed.get('tone', ''))[:12], 'source': 'deepseek'}


'''
    t = t.replace("def call_speculate(", npc + "def call_speculate(", 1)

    old_tuple = 'if path not in ("/api/judge", "/api/reconstruct", "/api/speculate"):'
    new_tuple = 'if path not in ("/api/judge", "/api/reconstruct", "/api/speculate", "/api/npc"):'
    assert old_tuple in t, "route tuple missing"
    t = t.replace(old_tuple, new_tuple, 1)

    old_dispatch = 'if path == "/api/speculate":'
    new_dispatch = 'if path == "/api/npc":\n                result = call_npc(record)\n            elif path == "/api/speculate":'
    assert old_dispatch in t, "dispatch missing"
    t = t.replace(old_dispatch, new_dispatch, 1)

    p.write_text(t, encoding="utf-8", newline="")
    print("server npc added")
else:
    print("server already has npc")

# ---------------- worker ----------------
w = ROOT / "week-09" / "deploy" / "louxiang-worker" / "src" / "worker.js"
t = w.read_text(encoding="utf-8")
if "/api/npc" in t:
    print("worker already has npc")
else:
    npc = """
const NPC_SYSTEM = [
  '你是 1640 年前后北京巷子里的一个普通人，不是旁白，不是史学家。',
  '给你一个人的身份、年份、昼夜、季节，以及他最近听说的事。',
  '请写 2 句这个人看见一只老鼠从脚边跑过时会说的话（每句 12-28 个汉字）。',
  '要求：1) 符合身份与处境；2) 只用当时会出现的词，禁止现代词（如「疫情」「病毒」「卫生」「心理」）；',
  '3) 不解释历史，不评判，不说教；4) 不要提「玩家」「游戏」；5) 两句语气要不同（比如一句骂、一句叹）。',
  '只输出 JSON：{"lines":["...","..."],"tone":"..."}',
].join('');

async function npc(request, env) {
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
      temperature: 1.0,
      max_tokens: 260,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: NPC_SYSTEM },
        { role: 'user', content: '这个人：' + JSON.stringify(record) },
      ],
    }),
  });
  if (!res.ok) return json({ error: 'upstream ' + res.status }, 502);
  const data = await res.json();
  const text = data.choices?.[0]?.message?.content || '{}';
  let parsed = {};
  try { parsed = JSON.parse(text); } catch (e) { parsed = { lines: [text] }; }
  const lines = (parsed.lines || []).map((x) => String(x).slice(0, 40)).filter(Boolean).slice(0, 2);
  return json({ lines, tone: String(parsed.tone || '').slice(0, 12), source: 'deepseek' });
}
"""
    anchor = "async function speculate(request, env) {"
    assert anchor in t
    t = t.replace(anchor, npc + "\n" + anchor, 1)

    route_anchor = "    if (url.pathname === '/api/speculate') {"
    route = """    if (url.pathname === '/api/npc') {
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
      if (request.method !== 'POST') return json({ error: 'method not allowed' }, 405);
      try {
        return await npc(request, env);
      } catch (e) {
        return json({ error: String(e).slice(0, 200) }, 502);
      }
    }
    if (url.pathname === '/api/speculate') {"""
    assert route_anchor in t
    t = t.replace(route_anchor, route, 1)
    w.write_text(t, encoding="utf-8", newline="")
    print("worker npc added")
