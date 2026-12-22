"""Record the Cloudflare deployment in README, journal, design and check."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def readme() -> None:
    p = ROOT / "README.md"
    t = p.read_text(encoding="utf-8")
    if "deployment.md" in t:
        print("readme already linked")
        return
    anchor = "| [research/llm-judge.md](research/llm-judge.md) |"
    add = ("| [research/deployment.md](research/deployment.md) | Cloudflare 部署：线上地址、单文件构建、"
           "Worker 判词接口 |\n")
    t = t.replace(anchor, add + anchor, 1)
    # 顶部加一行线上地址
    head = "> 线上试玩：<https://louxiang.louxiang.workers.dev>（判词可用）｜ <https://louxiang.pages.dev>（静态镜像）\n\n"
    if "线上试玩" not in t:
        lines = t.split("\n")
        # 插在第一个标题之后
        for i, line in enumerate(lines):
            if line.startswith("# "):
                lines.insert(i + 1, "\n" + head.rstrip())
                break
        t = "\n".join(lines)
    p.write_text(t, encoding="utf-8", newline="")
    print("readme updated")


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "Cloudflare" in t:
        print("journal already has it")
        return
    entry = """

---

## 2026-11-02 · 部署到 Cloudflare

**问题 / 想法：** 游戏只能本地跑，老师/同学要试玩得先拿文件。想放到一个链接上。

**做的：**
1. `build_game_single.py` 把 73 个脚本内联成一个 1.08 MB 的 HTML；
2. Cloudflare Pages：`louxiang` 项目，https://louxiang.pages.dev；
3. Cloudflare Workers：同一份静态资源 + `/api/judge` 函数，https://louxiang.louxiang.workers.dev；
4. DeepSeek key 用 `wrangler secret put` 放到 Worker，页面里没有 key；
5. 游戏里的判词请求：同域 `/api/judge` → 失败退 Worker → 再失败用本地判词。

**实测：** 两个地址都返回 200（1,078,708 字节）；Worker 的 `/api/judge` 返回真实判词（408 tokens）。

**我的思考：** 部署暴露了一个设计问题：Pages 直接上传不会带 `functions/`，我原以为会。结果是"静态站 + Worker 函数"两处部署才完整。下次应该一开始就用 Workers（静态资源 + 函数一体），少一套配置。

**下一步：** 接 CI（push 自动重新构建 + 部署），或者至少写一个一键脚本。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


def design() -> None:
    p = ROOT / "research" / "design-document.md"
    t = p.read_text(encoding="utf-8")
    if "Cloudflare" in t:
        print("design already updated")
        return
    anchor = "### 4. 史册、血脉与迁徙"
    add = """### 3i. 线上部署（2026-11-02）

游戏以单文件形式上云：Pages 作静态镜像，Workers 提供静态资源与 `/api/judge`（DeepSeek key 为 Worker secret）。
线上地址：<https://louxiang.louxiang.workers.dev>。详见 [deployment.md](deployment.md)。

"""
    if anchor in t:
        t = t.replace(anchor, add + anchor, 1)
    else:
        t = t.rstrip() + "\n\n" + add
    p.write_text(t, encoding="utf-8", newline="")
    print("design updated")


def check() -> None:
    p = ROOT / "code" / "check_week9.mjs"
    t = p.read_text(encoding="utf-8")
    if "deployment.md" in t:
        print("check already updated")
        return
    t = t.replace("'research/llm-judge.md',", "'research/llm-judge.md', 'research/deployment.md',")
    p.write_text(t, encoding="utf-8", newline="")
    print("check updated")


if __name__ == "__main__":
    readme()
    journal()
    design()
    check()
