"""Append the 2026-11-01 evening entry: verification + React deck + game text fix."""

from pathlib import Path

p = Path(__file__).resolve().parent.parent / "research" / "research-journal.md"
text = p.read_text(encoding="utf-8")

entry = """

---

## 2026-11-01 · 核完两条，游戏文本据此改；React 版 deck 可跑

**问题 / 想法：** 上一轮留下两条未核（「九门二十万」、1958 指示原刊）与一个没交付的 React 版幻灯片。这一轮把能做完的做完，做不完的说清楚。

**查了什么、读到什么：**

- 「九门计数，二十余万也」在 Wikisource 全文检索里查不到，`intitle:明季北略 大疫` 也没有对应条目 → 这句话**不是**可引的同时代原文。
- 改查现代研究：曹树基《鼠疫流行与华北社会的变迁（1580—1644年）》，《历史研究》1997 年第 1 期（爱思想转载全文，已通读）。他的估算：万历、崇祯两次大流行，华北三省死于鼠疫者合计逾千万；崇祯年间华北死亡约 780 万，其中鼠疫不下 500 万。**他没有给北京一城的「二十万」数字**；他引的是《明史·五行志》「崇祯十六年京师大疫，自二月至九月」和骆养性的奏报「死亡枕藉，十室九空，甚至户丁尽绝，无人收敛」。
- 1958 的指示仍是次级来源（中文维基），《人民日报》原刊没拿到；如实标为「已核（次级），待补原刊」。

**设计变更（这次是改游戏文本）：** `era-3-ming.js` 的 `nineGates` 事件：
- 标题「九门二十万」→「九门出尸」；
- `fact` 换成可核的《明史·五行志》＋骆养性奏报，并注明「二十余万」是后世常见说法、暂存疑；
- 该纪元的 `facts[2]` 同步改成可核版本。改后 `node --check` 通过。

**幻灯片：** Reslides 的 npm 包（v0.1.0）是 Svelte 组件库，只有 `add-skill` 一类 CLI，课程说的「访问方式另行提供」也没有到，所以这轮交付的是 **React 版**：`presentation/react/`（Vite + React 18，12 页，`npm run dev` 可放映，`npm run build` 已验证通过，产物在 `dist/`），内容与 `deck.html` 同一套，`src/slides.jsx` 一旦要搬进 Reslides 只需换布局容器。

**我的思考：** 把「九门二十万」从游戏里拿掉，比在展示里解释它更诚实——一个以「史实带出处」为卖点的游戏，不该留一句查不到出处的引语。删掉它反而让第三幕更硬：《明史》＋奏报两句都是能翻到的。

**下一步：** 拿到 Reslides 后按 `presentation/react/README.md` 的四步迁移；补《人民日报》1958-02-13 原刊；有余力再做「观察卡双行」。
"""

if "React 版 deck 可跑" not in text:
    p.write_text(text.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")
else:
    print("already present")
