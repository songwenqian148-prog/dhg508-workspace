"""Record the performance / AI / labels pass."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "掉帧" in t:
        print("journal already has it")
        return
    entry = """

---

## 2026-11-02 · 掉帧、撞墙、认不出东西

**问题 / 想法：** 玩家说三件事：严重掉帧、人老撞墙、看不出物件是什么。

**做的：**
1. 性能：像素比上限 2→1.25、阴影 PCFSoft→PCF、自适应分辨率（0.6–1.0）、粒子池空闲栈 O(1)、低帧率自动降阴影；F3 或 ?perf=1 看 FPS/ms/calls/tris。
2. AI：新增 `nav.js`（46×46 格 BFS），`moveToward` 走路径点；0.7 秒没动就清路径换目标。实测 7 个人全部在走，stuck 0。
3. 辨识：`ui/labels.js` 在 4 格内给粮/水/木箱/巢/夹子/毒饵/尸/火挂小字条。

**实测：** draw calls 84→55，triangles 78k→70k；路径 3 个拐点全部可走；标签正常显示「粮」。

**我的思考：** 撞墙的根因不是碰撞体，是"没有路径"——直线走被挡住时永远到不了，于是贴着墙磨。
加 BFS 之后行为立刻正常。性能上真正有效的是限像素比与阴影类型，其余是保险。

**下一步：** 建模本体还没动——物件现在"认得出"，但还不"像"。下一步才是贴图细节与轮廓。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


def readme() -> None:
    p = ROOT / "README.md"
    t = p.read_text(encoding="utf-8")
    if "performance.md" in t:
        print("readme already linked")
        return
    anchor = "| [research/deployment.md](research/deployment.md) |"
    add = "| [research/performance.md](research/performance.md) | 掉帧、撞墙、辨识度：这一轮的改动与实测 |\n"
    t = t.replace(anchor, add + anchor, 1)
    p.write_text(t, encoding="utf-8", newline="")
    print("readme linked")


def design() -> None:
    p = ROOT / "research" / "design-document.md"
    t = p.read_text(encoding="utf-8")
    if "自适应分辨率" in t:
        print("design already updated")
        return
    anchor = "### 4. 史册、血脉与迁徙"
    add = """### 3j. 性能与可辨识度（2026-11-02 新增）

- **性能**：像素比上限 1.25、PCF 阴影、自适应分辨率（0.6–1.0）、粒子池空闲栈、低帧率自动降级；F3 看帧率。
- **AI**：格子 BFS 寻路（`nav.js`），卡住 0.7 秒换目标——人物不再贴墙磨。
- **辨识**：4 格内给粮、水、木箱、巢、夹子、毒饵、尸、火挂小字条（`ui/labels.js`）。

详见 [performance.md](performance.md)。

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
    if "performance.md" in t:
        print("check already updated")
        return
    t = t.replace("'research/deployment.md',", "'research/deployment.md', 'research/performance.md',")
    p.write_text(t, encoding="utf-8", newline="")
    print("check updated")


if __name__ == "__main__":
    journal()
    readme()
    design()
    check()
