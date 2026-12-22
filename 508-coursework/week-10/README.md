# 第十周 · 四条反馈回路的现场演示

课堂要求在课上**现场**展示四条回路。这个目录是为此准备的：每一条回路对应可运行的产物，
并且标明哪些已经能演、哪些还需要你补一段真实材料。

## 目录

| 路径 | 是什么 |
| --- | --- |
| [plan.md](plan.md) | Loop 1：目标陈述（/goal）+ Plan-mode 问答记录 + 决策 |
| [schematic.md](schematic.md) | Loop 1：项目示意图（Mermaid，四回路 + 系统结构） |
| [tests/](tests/) | Loop 2 & 3：vitest 单元测试 + Playwright 浏览器测试 |
| [feedback/](feedback/) | Loop 4：朋友反馈的采集表与原始记录位置 |
| [data/claims.json](data/claims.json) | 24 个史事的「据 / 推断 / 设」与出处 |

## 四条回路现状

| 回路 | 已有 | 缺什么 |
| --- | --- | --- |
| 1 构思与示意 | 设计文档、研究日志、本目录的 plan 与 Mermaid 图 | 若老师要**现场的 Plan-mode 问答**，需要你在课上打开 plan 模式重放一次（记录已整理在 plan.md） |
| 2 自动化测试 | `tests/unit` 的 vitest（史实边界、出处、断言） | 现场跑一次即可 |
| 3 浏览器回路 | `tests/e2e` 的 Playwright（控制台错误、截图、交互） | @playwright/mcp 的接入说明在 tests/README.md；现场演示用 Playwright 脚本即可 |
| 4 朋友反馈 → 回归测试 | 反馈采集页、两条已填的转述反馈（掉帧 / 撞墙）、两条回归锁 | **需要两位朋友的逐字原话**（现在标的是 verbatim: false） |

## 现场演示顺序（约 6 分钟）

```bash
cd week-10/tests
npm install            # 首次
npx vitest run         # Loop 2：单元测试 + 史实边界
npx playwright test    # Loop 3：浏览器、控制台、截图
```

Loop 4 的演示：打开 https://louxiang.louxiang.workers.dev，展示 feedback 里两位朋友的原话，
再跑 `npx vitest run` 里对应的那条回归测试。
