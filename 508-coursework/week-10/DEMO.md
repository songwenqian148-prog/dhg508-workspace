# 四条回路 · 现场演示手册（6 分钟）

**在线链接：** https://louxiang.louxiang.workers.dev

---

## Loop 1 · 构思与示意（约 1 分钟）

**展示这三样：**

1. `plan.md` 顶部的「目标（/goal 等价陈述）」——用一句话说清项目要做什么；
2. 同文件的「Plan-mode 问答」表：10 个被问住的问题与选定答案（视角、道德、结局、部署、性能…）；
3. `schematic.md` 的 Mermaid 图（GitHub / VS Code Markdown Preview 都能直接渲染）。

**话术要点：**

> Plan 模式的产出不是图，是这些**被选定的答案**，以及它们后来被改掉的地方——
> 比如人物从「部件拼装」改到「骨骼蒙皮」，再改到「内嵌 GLB」，三次改道都留了退路（`?skin=0`、`?realhead=1`）。

---

## Loop 2 · 自动化测试（约 1.5 分钟）

```bash
cd week-10/tests
npx vitest run
```

**预期输出：** `Test Files 9 passed (9)` / `Tests 52 passed (52)`

**讲这两类断言：**

| 类型 | 例子 |
| --- | --- |
| 游戏逻辑 | 六条支线的类型与数量；支线标记；存档与「继续」；切向滑墙 / 0.45 s 换目标 / 1.0 s 脱困；猫走地面；阴影每 3 帧 |
| 历史边界 | 24 条史事都标了**据 / 推断 / 设**；「据」必须给**卷次 / 页码 / 期号 / PMID / DOI**（报纸给到月、日）；「推断」必须写清推断什么；**cutoff**：六段年份严格递增且等于 960 / 1347 / 1640 / 1910 / 1958 / 2020；回归：**九门二十万不作为事实**，三种记法并置 |

**现场可补一句：** 这些测试当场抓到过 8 条真问题（7 条「据」没定位、陈桥兵变没引《宋史》），补完才绿。

---

## Loop 3 · 自动浏览器回路（约 1.5 分钟）

```bash
npx playwright test
```

**预期输出：** `4 passed`

四项检查：

1. 页面能加载、能进入游戏、**console 无错误**；
2. 支线头顶出现 `？0/3`；
3. 刷新后出现「继续」并能回到纪元一；
4. 公开链接可访问（网络不可用时自动 skip）。

**截图（自动落到 `week-10/artifacts/`）：**

- `loop3-start.png`、`loop3-quest.png`、`loop3-continue.png`

**关于 @playwright/mcp：** 本目录的 e2e 与 MCP 跑的是同一套 Playwright API；
MCP 配置写在 `tests/README.md`（`npx @playwright/mcp@latest --browser chrome`）。
现场若 MCP 已挂上，就让 agent 依次：导航 → 截图 → 读 console → 点开始 → 再截图。

---

## Loop 4 · 朋友反馈 → 回归测试（约 1.5 分钟）

**链接：** https://louxiang.louxiang.workers.dev

**现有两条反馈（转述，`verbatim: false`）：**

| # | 原话（转述） | 修复 | 回归测试 |
| --- | --- | --- | --- |
| 1 | 出现严重掉帧，建议做成 120 帧 | 像素比 1.25、PCF 阴影、自适应分辨率、低帧降级、阴影每 3 帧 | `feedback.spec.js › 回归：掉帧` |
| 2 | 人物老是撞墙 | 格子 BFS 寻路 + 0.7 秒卡住换目标 | `feedback.spec.js › 回归：人物撞墙` |

**必须说清楚的一句：** 这两条是转述，不是逐字原话；要满足"两位朋友的原话"，把
`feedback/feedback.json` 里的 `raw` 换成他们的原句、`verbatim` 改成 `true` 即可，
测试会强制要求「有原话就必须有修复说明与回归测试」。

---

## 我踩到的一个具体困难（讲这个）

**蒙皮人物炸成一团尖刺。**

- 第一反应是权重错了（"最近两根骨骼"确实会把左右手缝在一起），改成只和父子骨骼混合——**仍然炸**；
- 真正原因是**索引几何没展开**：`CylinderGeometry` / `SphereGeometry` 是 indexed geometry，
  我按 `position.count` 直接读顶点，索引顺序丢了，三角形被连到了错的顶点上；
- 修法：合并前对每个部件 `toNonIndexed()`。

**教训：** 先验证最基础的假设（三角形顺序），再去调上层参数（权重）。

**第二个困难（可备选）：** r160 的 UMD 构建缺 `Loader.setPriority/setCache` 等链式方法，
GLTFLoader 一构造就崩；给原型补 10 个空方法后 parse 通过。

---

## 演示前检查清单

```bash
cd week-10/tests
npx vitest run          # 52 passed
npx playwright test     # 4 passed
curl -I https://louxiang.louxiang.workers.dev   # 200
```

- [ ] `week-10/artifacts/` 三张截图存在
- [ ] `plan.md` 与 `schematic.md` 能在预览里渲染
- [ ] `feedback.json` 打开着，随时能展示两条反馈
- [ ] 公开链接能在浏览器里打开并进入游戏
