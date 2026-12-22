"""Refresh Loop 1 artifacts for the live demo."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "week-10"


def append(path: Path, marker: str, text: str) -> None:
    t = path.read_text(encoding="utf-8")
    if marker in t:
        print("already:", path.name)
        return
    path.write_text(t.rstrip() + "\n\n" + text.strip() + "\n", encoding="utf-8", newline="")
    print("updated:", path.name)


append(ROOT / "plan.md", "## 建模路线的三次改道", """
## 建模路线的三次改道（计划不是一次定死的）

| 时间 | 路线 | 为什么改 |
| --- | --- | --- |
| 第一版 | 程序化拼装：一个部件一个 Mesh（方块、圆柱、球） | 最快能跑，但关节有缝、人脸是贴片 |
| 第二版 | 骨骼 + 蒙皮：16 根骨骼、一个合并几何、自动权重 | 部件拼装到头了；蒙皮一次 draw call，关节连续 |
| 第三版 | 内嵌 GLB：把扫描头 base64 塞进单文件，GLTFLoader 转经典脚本 | 程序化做不出"雕刻级"的脸；管线已通，但资产不合适，暂列 `?realhead=1` 试用 |

每次改道都留了退路：`?skin=0` 回退拼装模型，`?realhead=1` 才挂真头。
""")


append(ROOT / "schematic.md", "## 建模管线（第三版）", """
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
""")
