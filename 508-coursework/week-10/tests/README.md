# Loop 2 & 3 · 测试怎么跑

## 安装（一次）

```bash
cd week-10/tests
npm install
```

Playwright 用系统里已装的 Chrome（`channel: 'chrome'`），所以不必下载浏览器。
如果机器上没有 Chrome，把 `playwright.config.js` 里的 `channel` 换成 `'msedge'`，或执行 `npx playwright install chromium`。

## Loop 2：单元测试（vitest）

```bash
npx vitest run
```

测两类东西：

**史实边界**（`tests/unit/history.spec.js`）

- 24 个纪元与史事是否有「据 / 推断 / 设」标记；
- 「据」是否给出了卷次、页码、期号、PMID 或 DOI；
- 「推断」是否写清了推断的是什么；「设」是否说明是设计性布置；
- 有据可查的条目，游戏文本里是否出现对应书名/作者；
- 回归：九门二十万不作为事实，而是三种记法并置。

**结构不变量**（`tests/unit/structure.spec.js`）

- 六条支线的类型与数量；
- 支线标记（！ / ？ / ✓）存在；
- 1958 躲藏支线用 `sweepHidden`（回归锁）；
- 判词包含 `relations`（人情）；
- 存档与「继续」入口存在；
- 六段各有一个机制分支；
- AI 有 BFS 寻路与卡住检测。

## Loop 3：浏览器回路（Playwright）

```bash
npx playwright test
```

- 打开本地 `index.html`，点「开始」，确认进入游戏；
- 收集所有 console error 与 pageerror，要求为空；
- 接支线，确认头顶出现 `？0/3`；
- 刷新页面，确认出现「继续」，点进去回到纪元一；
- 尝试打开公开链接（网络不可用会自动跳过）；
- 截图输出到 `week-10/artifacts/`。

## 关于 @playwright/mcp

课堂指定用 Playwright MCP 做"自动浏览器回路"。MCP 是在 agent 里挂载的工具，
本质仍然是 Playwright。本目录的 `tests/e2e` 覆盖了同样的检查项（加载、控制台、交互、截图），
现场如果 MCP 没配好，可以直接用：

```bash
npx playwright test --headed
```

若要在 agent 里挂 MCP，在 MCP 配置里加：

```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest", "--browser", "chrome"]
    }
  }
}
```

然后让 agent 依次执行：导航 → 截图 → 读数 → 点开始 → 再截图。
它与本目录的测试跑的是同一套 Playwright API。
