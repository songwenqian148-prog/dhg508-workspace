import json, struct
from pathlib import Path

root = Path(__file__).resolve().parents[2] / "final project" / "陋巷纪年"
data = (root / "assets" / "head.glb").read_bytes()
magic, version, length = struct.unpack_from("<III", data, 0)
off = 12
chunks = []
while off < len(data):
    clen, ctype = struct.unpack_from("<II", data, off)
    chunk = data[off + 8: off + 8 + clen]
    chunks.append((ctype, chunk))
    off += 8 + clen
j = json.loads(chunks[0][1].decode("utf-8"))
print("magic", hex(magic), "version", version, "len", length)
print("nodes", [(n.get("name"), n.get("mesh"), n.get("scale"), n.get("translation")) for n in j.get("nodes", [])])
for m in j.get("meshes", []):
    for p in m.get("primitives", []):
        acc = j["accessors"][p["attributes"]["POSITION"]]
        print("mesh", m.get("name"), "verts", acc["count"], "min", acc.get("min"), "max", acc.get("max"))
print("materials", [mm.get("name") for mm in j.get("materials", [])])
print("images", [(i.get("name"), i.get("mimeType")) for i in j.get("images", [])])
print("scenes", j.get("scenes"))
