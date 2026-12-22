"""Convert the ESM GLTFLoader into a classic script and embed the head asset."""

import base64
import re
from pathlib import Path

GAME = Path(__file__).resolve().parents[2] / "final project" / "陋巷纪年"
src = (GAME / "assets" / "GLTFLoader.mjs").read_text(encoding="utf-8")
utils = (GAME / "assets" / "BufferGeometryUtils.mjs").read_text(encoding="utf-8")

# 1) 取出 'three' 的导入名单
m = re.search(r"import\s*\{(.*?)\}\s*from\s*'three';", src, re.S)
names = m.group(1)
src = src.replace(m.group(0), "const {" + names + "} = THREE;", 1)

# 2) 去掉 utils 导入，改为内联 toTrianglesDrawMode；SkeletonUtils 的 clone 用深拷贝顶替
src = re.sub(r"import\s*\{\s*toTrianglesDrawMode\s*\}\s*from\s*'[^']+';", "", src)
src = re.sub(r"import\s*\{\s*clone\s*\}\s*from\s*'[^']+';", "function clone(o) { return o.clone(true); }", src)

tm = re.search(r"function toTrianglesDrawMode\([\s\S]*?\n\}", utils)
to_tris = tm.group(0) if tm else "function toTrianglesDrawMode(){return null;}"

# 3) 去掉默认导出
src = src.replace("export { GLTFLoader };", "")

out = """'use strict';
/* GLTFLoader（从 three r160 examples/jsm 转成经典脚本，MIT）
   改动：import 改为从全局 THREE 解构；内联 toTrianglesDrawMode；挂到 THREE.GLTFLoader。 */
(function () {
""" + src + "\n" + to_tris + "\nTHREE.GLTFLoader = GLTFLoader;\n})();\n"

(GAME / "js" / "lib").mkdir(parents=True, exist_ok=True)
(GAME / "js" / "lib" / "gltfloader.js").write_text(out, encoding="utf-8", newline="")
print("gltfloader.js", len(out))

# 4) 头部模型 base64
glb = (GAME / "assets" / "head.glb").read_bytes()
b64 = base64.b64encode(glb).decode("ascii")
asset = "const HEAD_GLB_B64 = '" + b64 + "';\n"
(GAME / "js" / "models" / "head-asset.js").write_text(asset, encoding="utf-8", newline="")
print("head-asset.js", len(asset), "bytes")
