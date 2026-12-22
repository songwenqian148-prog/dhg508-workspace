# Loop 4 · 朋友的反馈 → 回归测试

链接：**https://louxiang.louxiang.workers.dev**

## 现在填了什么

`feedback.json` 里已有两条**转述的**玩家反馈（不是逐字原话，`verbatim: false`）：

| # | 原话（转述） | 修复 | 回归测试 |
| --- | --- | --- | --- |
| 1 | 出现严重掉帧，建议做成 120 帧 | 像素比 1.25、PCF 阴影、自适应分辨率、粒子池 O(1)、低帧降级 | `回归：掉帧 → 自适应分辨率与低帧降级仍在` |
| 2 | 人物老是撞墙 | 格子 BFS 寻路 + 0.7 秒卡住换目标 | `回归：人物撞墙 → BFS 寻路与卡住检测仍在` |

这两条来自公开链接试玩后的转述，能支撑 Loop 4 的演示；但如果老师要求"两位朋友的原话"，
还需要把 `verbatim` 改成 `true`，并把 `raw` 换成他们的逐字句子。

## 还缺的一步

1. 把链接发给两位朋友（电脑上打开，手机玩不了）。
2. 请他们把「最不顺的一处」用一句话发回来（原话，不要转述）。
3. 填进 `feedback.json`，把 `verbatim` 改成 `true`。
4. 修掉问题，并在 `tests/unit/feedback.spec.js` 里加一条断言。

## 采集工具

- [form.html](form.html)：本地双击就能填，生成 JSON 可复制；
- `feedback.json`：两个槽位，含 `raw / category / fix / regression_test / verbatim`。

## 测试怎么跑

```bash
cd ../tests
npx vitest run
```

`feedback.spec.js` 会检查：

- 两个槽位存在；
- 每条都标明是否逐字（`verbatim`）；
- 填了原话的必须有修复说明，且回归测试指向本套测试；
- 两条已填反馈分别属于「性能」与「AI」；
- 两条回归锁（掉帧、撞墙）仍然成立。
