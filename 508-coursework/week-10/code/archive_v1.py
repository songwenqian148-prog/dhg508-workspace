"""Archive the 1640 build and open a new task folder."""

import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]          # 508-coursework
GAME = ROOT / "final project" / "陋巷纪年"
ARCH = ROOT / "final project" / "_archive" / "陋巷纪年-1640-v1-2026-11-02"
NEW = ROOT / "final project" / "陋巷纪年-新章"

# 1) 归档源码
if ARCH.exists():
    shutil.rmtree(ARCH)
(ARCH / "source").mkdir(parents=True)
for name in ["index.html", "GAME.md"]:
    src = GAME / name
    if src.exists():
        shutil.copy2(src, ARCH / "source" / name)
for d in ["js", "assets"]:
    src = GAME / d
    if src.exists():
        shutil.copytree(src, ARCH / "source" / d)
print("archived source")

# 2) 归档单文件构建
built = ROOT / "week-09" / "deploy" / "louxiang" / "index.html"
if built.exists():
    shutil.copy2(built, ARCH / "陋巷纪年-1640-单文件.html")
    print("archived single-file build")
else:
    print("WARN: built html not found")

# 3) ARCHIVE.md
(ARCH / "ARCHIVE.md").write_text("""# 归档：陋巷纪年 · 1640 单章版（v1）

**打包日期**：2026-11-02
**性质**：旧任务存档。新的工作从 `../陋巷纪年-新章/` 开始，这一份不再改动。

## 这是什么

一只鼠走完 **1640 京师大疫** 一章的可玩版本：

- 4 个事件、12 块碎片、4 种互相矛盾的说法、3 种结局
- 拾取（`E`）、案板（`G`）、走完一章（`M`）
- 章末由 `/api/reconstruct` 生成「AI 杜撰」
- 线上地址：https://louxiang.louxiang.workers.dev（部署的是同一份构建）

## 怎么打开

- 直接双击 `陋巷纪年-1640-单文件.html`（单文件，离线可玩；判词/杜撰需要联网）
- 或改 `source/` 里的源码，用 `week-09/code/build_game_single.py` 重新内联

## 当时的验证

- vitest：60 项
- Playwright：4 项（加载、零 console 错误、支线标记、存档续玩、公开链接）
- `check_week9`：41 passed / 0 failed

## 已知问题（存档时未修）

1. 事件只有 4 件，内容密度不够
2. 案板是列表，不是可拖拽的拼图板
3. 判词 prompt 仍写着「六段」，与单章不符
4. 赵氏孤儿蓝本尚未迁入（地图、人物、事件、主张）
5. Unity / UE 只有核心逻辑，没有场景

## 文件

| 路径 | 内容 |
| --- | --- |
| `source/` | 游戏源码（index.html、js/、assets/、GAME.md） |
| `陋巷纪年-1640-单文件.html` | 内联后的单文件构建（约 1.8 MB） |
| `陋巷纪年-1640-v1.zip` | 以上两部分的压缩包 |
""", encoding="utf-8", newline="")
print("wrote ARCHIVE.md")

# 4) zip
zip_base = ARCH / "陋巷纪年-1640-v1"
shutil.make_archive(str(zip_base), "zip", root_dir=ARCH.parent, base_dir=ARCH.name)
print("wrote zip", (zip_base.with_suffix(".zip")).stat().st_size)

# 5) 新任务目录
NEW.mkdir(parents=True, exist_ok=True)
gmd = (GAME / "GAME.md")
if gmd.exists():
    text = gmd.read_text(encoding="utf-8")
    text = text.replace("# 陋巷纪年 · GAME", "# 陋巷纪年 · GAME（新任务 v0）", 1)
    text = text.replace(
        "- **当前可玩版本**：https://louxiang.louxiang.workers.dev",
        "- **旧任务存档**：`../_archive/陋巷纪年-1640-v1-2026-11-02/`（1640 单章版，不再改动）\n"
        "- **当前可玩版本**：https://louxiang.louxiang.workers.dev（仍是旧构建，新任务另起）", 1)
    (NEW / "GAME.md").write_text(text, encoding="utf-8", newline="")
    print("copied GAME.md")

(NEW / "README.md").write_text("""# 陋巷纪年 · 新章（新任务）

这是**新任务**的工作目录。旧版（1640 单章、可玩）已经封存在：

```
../_archive/陋巷纪年-1640-v1-2026-11-02/
```

旧版不再改动；这一版从设计重新开始。

## 现在的方向

- 蓝本：**赵氏孤儿（下宫之难）**——史记 / 左传 / 杂剧三个版本互相打架，无法证明
- 玩法：鼠收集碎片 → 案板拼说法 → 三条主线 → AI 基于碎片杜撰
- 设计原则：鼠不懂 / 不裁决 / 解释挪到游戏外

## 目录

| 文件 | 内容 |
| --- | --- |
| `GAME.md` | 游戏总文档（从旧版复制，待重写） |
| `design/`（待建） | 蓝本、碎片表、说法表、事件表 |
| `content/`（待建） | 事件文本、鼠目所见 |
| `code/`（待建） | 新引擎 / 新构建 |

## 下一步

1. 重写 `GAME.md`：把 1640 的内容换成赵氏孤儿
2. 定碎片表与四种说法（史记 / 左传 / 杂剧 / 无孤儿）
3. 决定引擎：网页版（可交付）还是 UE（作品集）
""", encoding="utf-8", newline="")
print("wrote new task README")
print("done")
