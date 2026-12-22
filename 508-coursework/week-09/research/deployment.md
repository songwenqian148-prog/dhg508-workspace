# 部署：《陋巷纪年》上线 Cloudflare（2026-11-02）

## 线上地址

| 地址 | 是什么 | 判词接口 |
| --- | --- | --- |
| **https://louxiang.louxiang.workers.dev** | Workers + 静态资源 + `/api/judge` | 可用（DeepSeek） |
| https://louxiang.pages.dev | Pages 静态站（同一个单文件构建） | 同域没有函数，会退到 Worker 的接口；再失败用本地判词 |

两个地址跑的是**同一个单文件**（1.08 MB，73 个脚本内联）。

## 为什么是单文件

游戏原本是 `index.html` + `js/**`（73 个脚本）。上传前用脚本把它们全部内联：

```bash
python week-09/code/build_game_single.py
# -> week-09/deploy/louxiang/index.html
```

好处：没有路径、MIME、相对目录的问题；一个文件就能在任何静态托管上跑。
代价：源码改动后必须重新生成。

## 两种部署

### 1) Pages（静态）

```bash
npx wrangler pages project create louxiang --production-branch main
npx wrangler pages deploy week-09/deploy/louxiang --project-name louxiang --branch main
```

产物：`https://louxiang.pages.dev`。
注意：直接上传的 Pages 项目**没有把 `functions/` 目录一起部署**（试过，`/api/judge` 返回的是首页 HTML）。
所以 Pages 站点的判词会走下面的 Worker 接口。

### 2) Worker（静态资源 + 函数）

```bash
cd week-09/deploy/louxiang-worker
npx wrangler deploy
```

- `wrangler.toml` 里 `[assets] directory = "./public"`，`public/index.html` 就是那个单文件；
- `src/worker.js` 处理 `POST /api/judge`，其余请求交给 `env.ASSETS.fetch`；
- 密钥：`npx wrangler secret put DEEPSEEK_API_KEY`（从 `week-08/.env` 读，只存在 Cloudflare 端，不进页面）。

产物：`https://louxiang.louxiang.workers.dev`。

## 判词接口实测

```bash
curl -X POST https://louxiang.louxiang.workers.dev/api/judge \
  -H 'Content-Type: application/json' \
  -d '{"record":{"years":"960-1640", ...}}'
```

返回（408 tokens）：

> 此鼠生跨北宋至明末，两代三仔一亡，存续艰难却非全然被动。其能动处在于择穴而居、随粮仓与沟渠迁徙……
> 与乞丐阿六的信任关系、太医院医官的有限洞察，构成跨阶层的微弱见证。

分数：活下来 6 ｜ 牵连 7 ｜ 见证 5。

## 成本

- 静态资源：免费额度内（1 个文件、每次请求约 1 MB）。
- 判词：每次约 400–470 tokens，按 DeepSeek 混合价估算 **¥0.002 左右**；只在玩家玩到结束时触发。
- Worker 每日免费额度 10 万请求，够用。

## 限制与注意

- **Pages 站点的判词要跨域**到 Worker：worker 已设 `Access-Control-Allow-Origin: *`，失败会退到本地判词。
- **key 只在一处**：Cloudflare secret；本地代理读 `week-08/.env`。页面里没有 key。
- **没有自定义域名**：`*.workers.dev` 与 `*.pages.dev` 在国内网络可能不稳定，展示时建议本地跑一份备份。
- **重新部署要手动**：源码改动 → 重新 `build_game_single.py` → 重新 deploy；没有接 CI。
- **存档仍在 localStorage**：换浏览器/无痕模式会丢。
