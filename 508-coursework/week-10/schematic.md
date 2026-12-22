# Loop 1 · 示意图

```mermaid
flowchart TB
  subgraph 内容层["内容层（可核）"]
    H1["史料 / 论文<br/>东京梦华录 · 明史 · 曹树基 · Michaleas · de Bondt & Jaffe · Rees"]
    H2["claims.json<br/>24 条：据 / 推断 / 设"]
    H3["游戏文本<br/>era-*.js（fact / dispute / at）"]
    H1 --> H2 --> H3
  end

  subgraph 再现层["再现层（可玩）"]
    G1["六段城市史<br/>960 / 1347 / 1640 / 1910 / 1958 / 2020"]
    G2["机制：六状态 · 鼠账 · 阈值 · 每段一个动词"]
    G3["界面：观察卡双声道 · 史册 · 判词面板"]
    H3 --> G1 --> G2 --> G3
  end

  subgraph 回路1["Loop 1 · 构思与示意"]
    P1["plan.md：目标 + 10 条问答"]
    P2["schematic.md（本图）"]
  end

  subgraph 回路2["Loop 2 · 自动化测试"]
    T1["vitest：史实边界 · 出处覆盖 · 结构不变量"]
  end

  subgraph 回路3["Loop 3 · 浏览器回路"]
    B1["Playwright：加载 · 控制台错误 · 交互 · 截图"]
  end

  subgraph 回路4["Loop 4 · 反馈 → 回归"]
    F1["朋友在公开链接试玩的原话"]
    F2["修复"]
    F3["新增回归测试锁住修复"]
    F1 --> F2 --> F3
  end

  P1 --> 内容层
  P2 --> 再现层
  T1 --> 内容层
  T1 --> 再现层
  B1 --> 再现层
  F3 --> T1

  subgraph 交付["上线"]
    C1["单文件构建（1.1 MB）"]
    C2["Cloudflare Workers + Pages"]
    C3["https://louxiang.louxiang.workers.dev"]
    C1 --> C2 --> C3
  end
  再现层 --> C1
```

## 运行链路（数据怎么走）

```mermaid
sequenceDiagram
  participant 玩家
  participant 游戏
  participant 判词代理
  participant DeepSeek
  玩家->>游戏: 点开始 / WASD / E / Q / M
  游戏->>游戏: 事件队列（at 秒）→ 地形与人类反应
  玩家->>游戏: 结束时触发判词
  游戏->>游戏: 先给本地判词
  游戏->>判词代理: POST /api/judge（记录 JSON）
  判词代理->>DeepSeek: chat/completions（key 只在服务端）
  DeepSeek-->>判词代理: verdict + 4 项分数
  判词代理-->>游戏: JSON
  游戏-->>玩家: 判词面板（活下来 / 牵连 / 见证 / 人情）
```

## 测试怎么接

```mermaid
flowchart LR
  A[claims.json] -->|vitest| B[据必须带卷/页/PMID；推断必须有注]
  C[era-*.js] -->|vitest| D[24 条事件全覆盖；九门二十万不作为事实]
  E[游戏页面] -->|playwright| F[无控制台错误；能开始；支线标记；存档续玩]
  G[朋友反馈] -->|回归| H[新增一条断言，锁住这次修复]
```

## 建模管线（第三版）

```mermaid
flowchart LR
  A["部件参数<br/>HUMAN_CFG：颜色 / 帽子 / 随身物"] --> B["合并几何<br/>顶点色 + 法线"]
  B --> C["自动权重<br/>最近骨骼 + 父子混合"]
  C --> D["SkinnedMesh<br/>16 骨、一次 draw call"]
  D --> E["动画接口<br/>rig.arms[i].sh.rotation"]
  F["head.glb（CC-BY）"] --> G["base64 内嵌<br/>head-asset.js 540 KB"]
  G --> H["GLTFLoader（经典脚本）"]
  H --> I["attachRealHead<br/>挂到 head 骨骼"]
  I --> E
  E --> J["渲染：阴影每 3 帧刷新<br/>低帧自动降级"]
```

三次改道的退路都保留：`?skin=0` 回退拼装，`?realhead=1` 才挂扫描头。
