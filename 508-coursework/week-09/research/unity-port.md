# 换引擎：Unity 迁移评估（2026-11-02）

## 结论先说

可以迁，但**不是一次能做完的事**。当前环境没有 Unity Editor、也没有 dotnet，
所以我做的是"不依赖编辑器的那一半"：数据、收集、主线、AI 杜撰客户端、EditMode 测试。
城市、人物、火焰、UI 这些必须在 Unity 里做，估计 4–6 周。

## 已经迁好的（可直接在 Unity 里跑测试）

- `Assets/Scripts/Core/`：`GameData` / `CollectionSystem` / `MainlineResolver` / `ReconstructClient`
- `Assets/Resources/Data/fragments.json`：12 块碎片，与网页版同数据
- `Assets/Tests/EditMode/MainlineTests.cs`：4 条测试（空 / 单线 / 双线 / 去重）

这几块是**纯 C#**，不依赖场景，所以能先验证"玩法逻辑没有在迁移中走样"。

## 迁移的真实代价

| 模块 | 网页版现状 | Unity 里要做什么 |
| --- | --- | --- |
| 城市 | 程序化 InstancedMesh（墙/屋顶/瓦垄/道具） | URP + GPU Instancing 或 Mesh 合并；瓦垄、翼角要重写 |
| 人物 | 骨骼蒙皮（16 骨、单 mesh、一次 draw call） | SkinnedMeshRenderer + 同一套骨骼；动画要重做 |
| 猫 | 新写的低模（刚修好眨眼 bug） | 可复用几何比例，但要重绑 |
| 火焰 | 自定义 shader 粒子 | VFX Graph |
| AI | 格子 BFS + 切向滑墙 + 脱困 | NavMesh 或自写格子寻路（要保留"撞墙修复"的规则） |
| UI | DOM（案板/史册/判词） | UGUI / UI Toolkit，全部重画 |
| AI 杜撰 | `fetch /api/reconstruct` | `UnityWebRequest`（已写） |
| 部署 | Cloudflare Workers + Pages | WebGL 构建 + 静态托管（Worker 可继续做代理） |
| 测试 | vitest + Playwright | Unity Test Framework；WebGL 页面仍可用 Playwright 冒烟 |

## 会失去什么

1. **公开链接的四条反馈回路**要重做：Playwright 只能测 WebGL 外壳，测不到内部状态；
2. **单文件交付**没有了：WebGL 构建是目录 + wasm，离线包会变大；
3. **加载时间**：WebGL 首次加载通常 5–15 秒，手机浏览器更差。

## 建议的迁移顺序

1. 场景与寻路先做一条街（验证 URP + InstancedMesh + NavMesh 的性能）；
2. 人物只做一只鼠 + 一个人（验证蒙皮与动画管线）；
3. 把碎片/案板/判词 UI 用 UGUI 重画；
4. WebGL 构建 + Worker 代理打通，再谈替换网页版。

## 现在就能做的决定

- 如果课程交付优先：**保留网页版**，Unity 作为并行原型（本目录已起步）；
- 如果作品集优先：按上面顺序做 4–6 周，网页版冻结在可玩状态。
