# 陋巷纪年 · 模块地图

游戏仍然是**双击 `index.html` 直接运行**的经典脚本（不是 ES module，不需要打包）。
所有文件共享全局作用域，按 `index.html` 里的顺序加载；新增文件时把它加到对应分组的末尾即可。

```
js/
├─ vendor/three.min.js      three.js r160（本地）
├─ core/    引擎与渲染（16 个文件）
├─ models/  角色建模（6 个）
├─ data/    纪元/史事/突变/成就/亮物/趣事（12 个）
├─ ui/      界面（7 个）
└─ game/    玩法系统（22 个）
```

## core/ —— 引擎与渲染

| 文件 | 负责什么 |
|---|---|
| `const.js` | 世界尺寸、地形枚举 `T`、地图数组 `map/under/meta`、取格函数（`getT/setT/idx/...`） |
| `textures.js` | 程序化贴图：土、石板、砖、木、瓦、金属、水、雪、沥青、毛发；顶点明暗 |
| `materials.js` | 几何/材质缓存、`initThree` 场景灯光、昼夜、雾、地表配色 `tileColorFor` |
| `terrain.js` | 地面/水面/城外大地网格 |
| `prop-emit.js` | 墙和道具的写入接口：`pushProp/pushGlow/pushCyl/pushTree/pushLeaf` |
| `build-props.js` | 把墙、屋顶、道具、树、发光体组装成 InstancedMesh |
| `tile-props.js` | 每格地形上的物件：粮堆、尸体、鼠夹、毒饵、下水管、火堆、树 |
| `scene-props.js` | 布景接口 `addProp`，以及城墙、城门、铁路、塔楼 |
| `house-meshes.js` | 房屋屋顶、屋脊、烟囱、窗、门框 |
| `prop-lib.js` | 年代道具库（摊位、灯笼、棺材、高炉、快递柜…）；**改道具看这里** |
| `ghosts.js` | 遮挡处理：进屋/被墙挡住时隐藏挡视线的东西 |
| `fire-sprites.js` | 火焰/烟精灵与粒子着色器 |
| `fire-system.js` | 火焰、火星、烟的粒子池；火光点光源 |
| `fire-tiles.js` | 起火、蔓延、熄灭、焦土、灯火闪动 |
| `particles.js` | 通用尘土/碎屑粒子 |
| `audio.js` | WebAudio 合成音效 |

## models/ —— 角色建模

| 文件 | 负责什么 |
|---|---|
| `geom.js` | 几何体/材质缓存、零件拼装、放样 `makeLoft`、投影 |
| `rat.js` | 老鼠：躯干、四肢、尾巴、耳朵、胡须、毛色 |
| `cat.js` | 野猫 |
| `human.js` | 人类：按年代/身份换装（宋袍、鸟嘴医生、口罩医生、工人、口罩市民…） |
| `machines.js` | 清扫机械、无人机、超声波驱鼠器 |
| `animate.js` | 角色动画调度、事件标记 `makeMarker` |

## data/ —— 数据

| 文件 | 负责什么 |
|---|---|
| `eras.js` | `const ERAS = []`（汇总入口，各纪元文件 `ERAS.push`） |
| `era-1-song.js` … `era-6-2020.js` | 每个纪元的年代、调色板、人类/猫数量、目标、**四段史事**（`at` 触发时间、`fx` 布景、`fact` 史实） |
| `rat-views.js` | **24 段「鼠目所见」正文** + 纪元开场/落幕；覆盖 events 里的叙事文本 |
| `mutations.js` | 突变卡（图标、描述、数值效果） |
| `achievements.js` | 成就 |
| `hoard.js` | 亮物收藏 |
| `flavors.js` | 各年代随机趣事 |

## game/ —— 玩法系统（22 个）

| 文件 | 负责什么 |
|---|---|
| `state.js` | 全局状态、名字、基因、通用工具、寻路/地形查询 |
| `world-gen.js` | 房屋/街道生成、泥地、散布、街角杂物 |
| `era-builders.js` | 六个纪元的街区布局（`ERA_BUILDERS`） |
| `era-world.js` | 生成纪元世界、地面材质、亮物、清场 |
| `entities.js` | 人与猫的生成、实体种类表 `HUMAN_KINDS` |
| `player.js` | 玩家鼠创建、属性公式、感知、觅食/饮水目标查找 |
| `player-actions.js` | 觅食/进食/筑巢/藏匿/丢食/唤伙伴 |
| `nest.js` | 巢穴、幼崽、伙伴鼠 |
| `history.js` | 历史事件调度、观察入口、瘟疫推进 |
| `fx.js` | 历史事件布景（行军、商船、焚尸、锣鼓打鼠、封城…） |
| `mutations.js` | 突变选择、成就解锁 |
| `impact.js` | **鼠账与因果链**（偷粮、疫病、脏水、掏洞 → 人类反应） |
| `progress.js` | 成就检查、亮物拾取与提示 |
| `player-update.js` | 每帧玩家更新、捕鼠夹 |
| `ai.js` | 猫/人/机械/无人机/警示圈更新 |
| `ambient.js` | 环境事件、年代趣事 |
| `migrate.js` | 迁徙、纪元推进、开局与教学提示 |
| `death.js` | 死亡、继代、终局 |
| `objective.js` | 目标文本与操作提示 |
| `loop.js` | 主循环、相机 |
| `input.js` | 键鼠输入、暂停、按钮绑定 |
| `main.js` | 启动、调试接口 `window.__rat` |

## ui/ —— 界面

| 文件 | 负责什么 |
|---|---|
| `core.js` | `UI` 命名空间、DOM 缓存、toast/横幅/提示条/纪元标签 |
| `hud.js` | 状态栏、人类史侧栏、事件浮标 |
| `map.js` | 小地图 |
| `observe.js` | 「鼠目所见」观察卡 |
| `mutation.js` | 突变三选一 |
| `codex.js` | 史册：鼠目观史 / **鼠账** / 基因 / 族谱 / 亮物 / 成就 |
| `screens.js` | 纪元转场、血脉继承、终局 |

## 常见修改 → 去哪儿

| 想改什么 | 文件 |
|---|---|
| 生存数值（速度/饥渴/背包/巢容量） | `game/player.js`、`game/player-update.js` |
| 某个纪元的布局 | `game/era-builders.js` |
| 某段史事的文字（老鼠视角） | `data/rat-views.js` |
| 某段史事的触发时间/布景 | `data/era-*.js` 的 `events[].at / fx`，布景实现见 `game/fx.js` |
| 火焰/烟/火光 | `core/fire-sprites.js`、`core/fire-system.js`、`core/fire-tiles.js` |
| 老鼠/猫/人的模型与动作 | `models/rat.js`、`models/cat.js`、`models/human.js`、`models/animate.js` |
| HUD / 侧栏 / 浮标 | `ui/hud.js` |
| 史册与鼠账页 | `ui/codex.js` |
| 因果链（偷粮→夹子、疫病→医生…） | `game/impact.js` |
| 新增道具 | `core/prop-lib.js`（模型）+ `core/tile-props.js` 或 `scene-props.js`（摆放） |
| 新增贴图 | `core/textures.js` |
| 新增一个纪元 | `data/era-7-xxx.js`（`ERAS.push`）+ `index.html` 加脚本 + `data/rat-views.js` 写文本 + `game/era-builders.js` 加布局 |
| 新增突变/成就/亮物 | `data/mutations.js`、`data/achievements.js`、`data/hoard.js` |

## 注意

- 所有文件都是普通脚本，**顶层 `const/let/function` 共享全局作用域**；不要重复声明同名顶层变量。
- 新增脚本一定要加到 `index.html` 里对应分组的末尾，并且保证它依赖的模块在它之前加载。
- 调试：URL 加 `?era=0..5` 直接进某个纪元；`?still=6` 先模拟 6 秒；`window.__rat` 可访问 `state/player/nest/impact/fires` 等。
