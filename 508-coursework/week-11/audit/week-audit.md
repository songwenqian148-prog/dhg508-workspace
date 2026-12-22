# 一至十一周作业对照（2026-12-22）

对照来源：课程仓库 `boan-anbo/dhg508-workspace` 的 week-01…week-11 `instructions.md`（本地存于 `week-01`…`week-09`；week-10/11 直接取自 GitHub）。
本地工作区：`G:\workspeace\dhg508-workspace\508-coursework`。

| 周 | 课程要求 | 本地文件 | 状态 |
| --- | --- | --- | --- |
| 1 | `assignments/week-01/self-introduction.md`（5 问）+ `questions.md` | 仅 `week-01/course-log.md`、`course-log.html`（课堂笔记） | ❌ 缺自我介绍的正式作业 |
| 2 | `assignments/week-02/answer.md`：1 个 1950 前的问题 + 2 份证据 + ≥1 份 OCR | `week-02/` 只有 `instructions.md` | ❌ 全缺 |
| 3 | 小型 SQLite 数据库 + 一个 Markdown skill（有名字的 agent） | `week-03/extinction-db/`：data.db、records.json、schema.sql、SKILL.md、sources、code | ✅ 有 |
| 4 | ≥3 表、≥2 外键、≥200 行；20 行复核；渐进式 skill；rubric + ≥10 道测试题；improvement-log ≥3 条 | 同一个 `extinction-db/`：4 表共 147 行；`rubric.md` 只有 5 题；`improvement_shturl` 有改进日志；无渐进式 skill 拆分文档 | ⚠️ 部分（行数、题数不够） |
| 5 | 真实 DeepSeek 调用的 app + skill 重组为 index + 3 类文档 | `extinction-db/server.py`（有 DEEPSEEK 调用）、`templates/index.html`、`static/` | ⚠️ app 有；skill 仍是单个 SKILL.md |
| 6 | 与 Bo 约定的 individual task + 项目计划 | `week-06/` 只有 `instructions.md` | ❌ 无记录 |
| 7 | 有历史的对象：图像（有源 vs 仅文字并置）+ 3D 模型 + 用处 | `week-07/`：AK-47，`ak47_images/`、`model/*.glb`、`research/comparison.md` 等 | ✅ 有 |
| 8 | 历史模拟（来源标注 evidenced/inferred/invented；为什么不是电影） | `week-08/`：`图穷.html`、`game/`、`code/`、`research/design.md`、`sources/` | ✅ 有 |
| 9 | 10 分钟 Reslides 展示 + 三项学术文献 + 设计文档/研究日志 + 技术栈 | `week-09/presentation/react`（deck）、`research/`、`code/`、`deploy/` | ✅ 有 |
| 10 | 公开部署 + 自动化测试 + 两位朋友反馈 + 回归测试 + 至少一个真实困难 | `week-10/tests`、`plan.md`、`schematic.md`、`feedback/`、`slides/`、`DEMO.md`；线上站已部署 | ✅ 有 |
| 11 | 终版：4 页 PDF companion paper（`paper/main.tex`、evidence.csv、references.bib、design-paper.pdf）、docs 清单 | `week-11/` 不存在（本文件外） | ❌ 全缺 |

## 关键缺口
1. Week 1 自我介绍、Week 2 OCR 问答、Week 6 individual task 没有任何文件。
2. Week 4 的体量不达标：147 行（要 200）、rubric 只 5 题（要 10）；没有渐进式 skill 文档。
3. Week 11 论文完全没开始（4 页 PDF、六节结构、biblatex-chicago、≥3 学术文献、evidence.csv）。
4. 仓库卫生：没有根 `.gitignore`；`week-03/extinction-db/.env`、`week-08/.env` 含 key；
   `week-07/artifacts`（1.8GB）、`week-09/artifacts`（1.8GB）等大目录未忽略；全部 week-xx 未提交（`git status` 显示 10 个 `??`）。
