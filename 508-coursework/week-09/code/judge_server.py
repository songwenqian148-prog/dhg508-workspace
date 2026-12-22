"""LLM judge for 《陋巷纪年》 — a local proxy that keeps the API key off the client.

    python week-09/code/judge_server.py          # http://127.0.0.1:8791

POST /api/judge  {"record": {...}}  ->  {"verdict": "...", "scores": {...}, "source": "deepseek"}
GET  /health                        ->  {"ok": true, "model": "deepseek-chat"}

The key is read from week-08/.env (DEEPSEEK_API_KEY), never from the browser.
"""
from __future__ import annotations

import json
import os
import re
import sys
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
ENV_FILE = ROOT / "week-08" / ".env"
PORT = int(os.environ.get("JUDGE_PORT", "8791"))
MODEL = "deepseek-chat"
API = "https://api.deepseek.com/chat/completions"

SYSTEM = (
    "你是一位史学评审，不是道德评审。"
    "给你一份「鼠生记录」：一只鼠（或它的族群）在一章中国城市史（1640 京师大疫）里的经历。"
    "请写一段判词（150–220 个汉字），说明：这段鼠生在历史里留下了什么；"
    "哪些是它能动的，哪些不是。"
    "如果记录里有 quests（它替人做过的事），必须点名至少一个人，说明这件事在人和鼠之间留下了什么。"
    "不要评判它的道德，不要煽情，不要用「我们应该」。"
    "只输出 JSON：{\"verdict\":\"...\",\"scores\":{\"survival\":0-10,\"entanglement\":0-10,\"witnessing\":0-10,\"relations\":0-10}}"
)


def load_key() -> str:
    key = os.environ.get("DEEPSEEK_API_KEY", "").strip()
    if key:
        return key
    if ENV_FILE.exists():
        for line in ENV_FILE.read_text(encoding="utf-8").splitlines():
            m = re.match(r"\s*DEEPSEEK_API_KEY\s*=\s*(.+)", line)
            if m:
                return m.group(1).strip().strip('"').strip("'")
    return ""


def log_call(usage: dict, verdict: str) -> None:
    """按 JSONL 记录每次评审，便于算成本与复查。"""
    try:
        out = ROOT / "week-09" / "artifacts" / "judge-calls.jsonl"
        out.parent.mkdir(parents=True, exist_ok=True)
        total = int(usage.get("total_tokens", 0))
        # deepseek-chat 约 ¥2 / 百万 tokens（输入）与 ¥8 / 百万（输出），这里按混合价估
        cost = total / 1_000_000 * 4
        with out.open("a", encoding="utf-8") as fh:
            fh.write(json.dumps({
                "at": __import__("datetime").datetime.now().isoformat(timespec="seconds"),
                "tokens": total, "est_cny": round(cost, 6),
                "verdict": verdict[:80],
            }, ensure_ascii=False) + "\n")
    except Exception:
        pass


RECON_SYSTEM = (
    "你是一位会编故事的历史小说作者，不是史学家。"
    "用户会给你一份「鼠的收集记录」：一只鼠在某一章里叼回来的碎片（物证）、来源，以及它拼出的说法。"
    "请基于这些碎片，写一段 180–260 字的中文杜撰：把碎片串成一个具体场景（谁在场、发生了什么、鼠看见了什么）。"
    "硬性要求："
    "1) 只能用记录里出现的碎片与来源，不得引入记录里没有的人名、数字、地名；"
    "2) 必须写明这是杜撰，不得声称是史实；"
    "3) 如果记录里有互相矛盾的说法，要让它们同时出现在故事里，不要裁决谁对；"
    "4) 不要抒情，不要用「我们应该」。"
    '只输出 JSON：{"text":"..."}'
)


SPEC_SYSTEM = (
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


NPC_SYSTEM = (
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
            {'role': 'user', 'content': '鼠的收集记录：\n' + json.dumps(record, ensure_ascii=False) +
             ('\n本次推测的视角侧重：' + record.get('variant', '') + '。请给出与其它版本不同的推测。' if record.get('variant') else '')},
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


def call_reconstruct(record: dict) -> dict:
    key = load_key()
    if not key:
        raise RuntimeError("DEEPSEEK_API_KEY is not set")
    payload = {
        "model": MODEL,
        "temperature": 0.95,
        "max_tokens": 520,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": RECON_SYSTEM},
            {"role": "user", "content": "鼠的收集记录：\n" + json.dumps(record, ensure_ascii=False)},
        ],
    }
    req = urllib.request.Request(
        API,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "Authorization": "Bearer " + key},
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    text = data["choices"][0]["message"]["content"].strip()
    try:
        parsed = json.loads(text)
    except json.JSONDecodeError:
        parsed = {"text": text}
    return {"text": str(parsed.get("text", text))[:800], "source": "deepseek"}


def call_model(record: dict) -> dict:
    key = load_key()
    if not key:
        raise RuntimeError("no DEEPSEEK_API_KEY")
    payload = {
        "model": MODEL,
        "temperature": 0.85,
        "max_tokens": 420,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": SYSTEM},
            {"role": "user", "content": "鼠生记录：\n" + json.dumps(record, ensure_ascii=False)},
        ],
    }
    req = urllib.request.Request(
        API,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "Authorization": "Bearer " + key},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    text = data["choices"][0]["message"]["content"]
    parsed = json.loads(text)
    log_call(data.get("usage", {}), str(parsed.get("verdict", "")))
    return {
        "verdict": str(parsed.get("verdict", "")).strip(),
        "scores": parsed.get("scores", {}),
        "source": "deepseek",
        "usage": data.get("usage", {}),
    }


class Handler(BaseHTTPRequestHandler):
    def _send(self, code: int, obj: dict) -> None:
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Methods", "POST, GET, OPTIONS")
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self) -> None:  # noqa: N802
        self._send(204, {})

    def do_GET(self) -> None:  # noqa: N802
        if self.path.startswith("/health"):
            self._send(200, {"ok": True, "model": MODEL, "hasKey": bool(load_key())})
        else:
            self._send(404, {"error": "not found"})

    def do_POST(self) -> None:  # noqa: N802
        path = self.path.split("?")[0]
        if path not in ("/api/judge", "/api/reconstruct", "/api/speculate", "/api/npc"):
            self._send(404, {"error": "not found"})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            body = json.loads(self.rfile.read(length).decode("utf-8") or "{}")
            record = body.get("record", {})
            if path == "/api/npc":
                result = call_npc(record)
            elif path == "/api/speculate":
                result = call_speculate(record)
            elif path == "/api/reconstruct":
                result = call_reconstruct(record)
            else:
                result = call_model(record)
            self._send(200, result)
        except Exception as exc:  # keep the client's fallback alive
            self._send(502, {"error": str(exc)[:300]})

    def log_message(self, fmt: str, *args) -> None:
        sys.stderr.write("[judge] " + (fmt % args) + "\n")


if __name__ == "__main__":
    print(f"judge server on http://127.0.0.1:{PORT} (key: {'yes' if load_key() else 'MISSING'})")
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
