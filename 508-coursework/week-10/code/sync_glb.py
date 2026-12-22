"""Document the embedded GLB pipeline and its honest status."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "week-09"


def doc() -> None:
    p = ROOT / "research" / "advanced-geometry.md"
    t = p.read_text(encoding="utf-8")
    if "内嵌 GLB 管线" in t:
        print("doc already has glb")
        return
    add = """

---

# 追加：内嵌 GLB 管线（已通，`?realhead=1` 试用）

程序化人脸到头了，于是把"外部雕刻资产"这条路走通：

## 做了什么

1. **GLTFLoader 转经典脚本**：从 three r160 的 ESM 版本剥离 `import/export`，
   内联 `toTrianglesDrawMode`，`SkeletonUtils.clone` 用深拷贝顶替，挂成 `THREE.GLTFLoader`；
2. **资产内嵌**：`head.glb`（Lee Perry-Smith 扫描头，CC-BY 3.0）转 base64 写进
   `js/models/head-asset.js`（540 KB），运行时 `atob` → `ArrayBuffer` → `parse`；
3. **只给名字角色**：`attachRealHead()` 把 GLB 头挂到 head 骨骼上，人群仍用程序化头；
4. **踩坑**：r160 的 UMD 构建缺 `Loader.setPriority/setCache/...`，GLTFLoader 一调用就崩；
   给 `Loader`/`TextureLoader` 的原型补了 10 个空方法后 parse 通过。

## 现状

`?realhead=1` 可以看到真头挂在 NPC 身上：

![内嵌 GLB 头](../generated/real-head.png)

**但默认不启用**，原因是它现在不合适：

- Lee Perry-Smith 头是**光头现代男性**，放在宋代巷子里出戏；
- 扫描头的比例与程序化身体不完全匹配（脖子接缝、头的尺寸要再调）；
- 每加一个真头就多一次 draw call，人群不能这么干。

## 体积代价

| | 之前 | 现在 |
| --- | --- | --- |
| 单文件 HTML | 1,124 KB | **1,775 KB** |
| 离线包 | 309 KB | **696 KB** |

## 下一步

1. 找一个**束发/幞头**的头部资产，或给光头加程序化发髻与帽子；
2. 把头的尺寸、颈部接缝对齐到身体；
3. 验收通过后，把 `?realhead=1` 变成默认。
"""
    p.write_text(t.rstrip() + add, encoding="utf-8", newline="")
    print("doc appended")


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "内嵌 GLB" in t:
        print("journal already has it")
        return
    entry = """

---

## 2026-11-02 · 内嵌 GLB：把外部雕刻资产接进来

**做的：** GLTFLoader 转经典脚本 + 扫描头 base64 内嵌 + 挂到 head 骨骼，`?realhead=1` 可看。

**踩的坑：** r160 的 UMD 构建缺 `Loader.setPriority/setCache` 等链式方法，GLTFLoader 构造时就崩；补了 10 个空方法后 parse 通过。

**结论：** 管线通了，但资产不合适——光头现代男性放进宋代巷子出戏。默认仍用程序化头。

**代价：** 单文件 1.1 MB → 1.8 MB；离线包 309 KB → 696 KB。

**我的思考：** "更高级的建模"真正缺的不是管线，是**合适的资产**。管线我今天就接通了，资产得找对。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


if __name__ == "__main__":
    doc()
    journal()
