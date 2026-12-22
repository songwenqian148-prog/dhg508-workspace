// 《陋巷纪年》 on Cloudflare Workers — static assets + /api/judge.
// The DeepSeek key lives in the Worker secret DEEPSEEK_API_KEY, never in the page.

const SYSTEM = [
  '你是一位史学评审，不是道德评审。',
  '给你一份「鼠生记录」：一只鼠（或它的族群）在**一章**中国城市史（1640 京师大疫）里的经历。',
  '请写一段判词（150–220 个汉字），说明：这段鼠生在历史里留下了什么；哪些是它能动的，哪些不是。',
  '如果记录里有 quests（它替人做过的事），必须点名至少一个人，说明这件事在人和鼠之间留下了什么。',
  '不要评判它的道德，不要煽情，不要用「我们应该」。',
  '只输出 JSON：{"verdict":"...","scores":{"survival":0-10,"entanglement":0-10,"witnessing":0-10,"relations":0-10}}',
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

async function judge(request, env) {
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
  let parsed = {};
  try { parsed = JSON.parse(text); } catch (e) { parsed = { verdict: text }; }
  return json({ verdict: parsed.verdict || '', scores: parsed.scores || {}, source: 'deepseek', usage: data.usage || {} });
}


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
        { role: 'user', content: '鼠的收集记录：\n' + JSON.stringify(record) +
          (record.variant ? '\n本次推测的视角侧重：' + record.variant + '。请给出与其它版本不同的推测。' : '') },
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
        { role: 'user', content: '鼠的收集记录：\n' + JSON.stringify(record) },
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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/npc') {
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
      if (request.method !== 'POST') return json({ error: 'method not allowed' }, 405);
      try {
        return await npc(request, env);
      } catch (e) {
        return json({ error: String(e).slice(0, 200) }, 502);
      }
    }
    if (url.pathname === '/api/speculate') {
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
      if (request.method !== 'POST') return json({ error: 'method not allowed' }, 405);
      try {
        return await speculate(request, env);
      } catch (e) {
        return json({ error: String(e).slice(0, 200) }, 502);
      }
    }
    if (url.pathname === '/api/reconstruct') {
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
      if (request.method !== 'POST') return json({ error: 'method not allowed' }, 405);
      try {
        return await reconstruct(request, env);
      } catch (e) {
        return json({ error: String(e).slice(0, 200) }, 502);
      }
    }
    if (url.pathname === '/api/judge') {
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
      if (request.method !== 'POST') return json({ error: 'method not allowed' }, 405);
      try {
        return await judge(request, env);
      } catch (e) {
        return json({ error: String(e).slice(0, 200) }, 502);
      }
    }
    return env.ASSETS.fetch(request);
  },
};
