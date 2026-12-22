# Week 9 · 陋巷纪年（鼠目观史）

> 线上试玩：<https://louxiang.louxiang.workers.dev>（判词可用）｜ <https://louxiang.pages.dev>（静态镜像）

第九周的作业是**把 AI 设计放进学术讨论并做十分钟展示**。本项目用 `508-coursework/final project/陋巷纪年` 这个游戏来完成，而不是第八周的《图穷》。

作业原文见 [instructions.md](instructions.md)。

## 这里有什么

| 文件 | 是什么 |
| --- | --- |
| [research/design-document.md](research/design-document.md) | 当前设计：想法与问题、四个设计部分、三件文献、技术栈、待解决 |
| [research/research-journal.md](research/research-journal.md) | 研究日志：读代码、OpenAlex 实际查询、论点成形（区分作者/我/agent） |
| [research/bibliography.md](research/bibliography.md) | 书目：三件已读文献 + 读不到的（Chapman/Howell）+ 背景 + 一手材料 + 可复现检索记录 |
| [research/graphics-pass.md](research/graphics-pass.md) | 火焰特效重做：贴图、自转、温度色、风、光（含截图与复核命令） |
| [research/advanced-geometry.md](research/advanced-geometry.md) | 车削罐、圆角箱、法线贴图：这一轮的建模升级 |
| [research/performance.md](research/performance.md) | 掉帧、撞墙、辨识度：这一轮的改动与实测 |
| [research/deployment.md](research/deployment.md) | Cloudflare 部署：线上地址、单文件构建、Worker 判词接口 |
| [research/npc-quests.md](research/npc-quests.md) | NPC 的行头、待机动作与六段支线 |
| [research/llm-judge.md](research/llm-judge.md) | 结束时的 LLM 判词：架构、prompt、成本与限制 |
| [research/companion.md](research/companion.md) | 一个认得你的人：底层身份 NPC 与信任机制 |
| [research/dispute-and-memory.md](research/dispute-and-memory.md) | 两种记载并置与「血脉里的死法」 |
| [research/era-rules.md](research/era-rules.md) | 每段一个动词：六段规则的实现与实测 |
| [research/first-person.md](research/first-person.md) | 第一视角：实现方式、实测与限制（按 V 切换） |
| [research/popular-readings.md](research/popular-readings.md) | 两本通俗读物的评估：Shute《Stowaway》可用在哪、Campbell《Ratwise》为何暂时用不上 |
| [research/multispecies-pass.md](research/multispecies-pass.md) | 多物种与植物视角：读了什么、游戏里怎么做（含实测与复核命令） |
| [research/content-pass.md](research/content-pass.md) | 内容优化笔记：鼠的无意识传播、「你们不知道的事」、道德中立（含实测与复核命令） |
| [research/reading-notes.md](research/reading-notes.md) | 逐篇引文与页码、我的理解与保留 |
| [presentation/outline.md](presentation/outline.md) | 十分钟大纲：12 页、时间表、四问骨架、文献分工 |
| [presentation/deck.html](presentation/deck.html) | 可直接放映的 HTML 幻灯片（12 页，← → 翻页，N 备注，F 全屏）；Reslides 到位后逐页移植 |
| [presentation/react/](presentation/react/) | React 版幻灯片（Vite，`npm install && npm run dev`）；内容与 deck.html 同一套 |
| generated/game-shot.png | 游戏运行截图（纪元一 · 汴梁烟火） |

## 游戏在哪里

```
../final project/陋巷纪年/index.html     双击即可运行（无需构建、无需服务器）
```

调试入口：`index.html?era=0..5`（直达某段）、`?still=6`（先模拟 6 秒）、`window.__rat`（状态对象）。

## 一句话主张

游戏把历史的尺度从朝廷与档案，换到一只鼠的饥饿、口渴、气味与恐惧；并且让鼠的行为（偷粮、传疫、污井、掏洞）反过来引出人类的公共卫生措施——于是"灭鼠运动""封井""毒饵站"不是背景，而是对鼠的回应。

## 还没做完的

- 三件文献目前只有书目与摘要层面的确认，正文未读（`bibliography.md` 已标状态）。
- 游戏内的史实引用（《东京梦华录》卷次、"九门二十万"）尚未核实。
- Reslides 尚未搭建，当前只有大纲。
