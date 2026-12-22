'use strict';
/* =========================================================================
   陋巷纪年 · models/real-head —— 把扫描头挂到名字角色身上

   LeePerrySmith 头（three.js 示例资源，CC-BY 3.0，Lee Perry-Smith）以 base64
   内嵌在 head-asset.js 里，运行时用 GLTFLoader.parse 解出来。
   只给"认得你的人 / 高处的人"用：人群仍是程序化头，避免 draw call 爆炸。
   ========================================================================= */
const REAL_HEAD = { proto: null, loading: false, queue: [], failed: false };

function realHeadMaterial(color) {
  return new THREE.MeshStandardMaterial({
    color: color || '#c8a07a', roughness: 0.72, metalness: 0.0
  });
}

function loadRealHead(cb) {
  if (REAL_HEAD.proto) { cb(REAL_HEAD.proto); return; }
  if (REAL_HEAD.failed) return;
  REAL_HEAD.queue.push(cb);
  if (REAL_HEAD.loading) return;
  REAL_HEAD.loading = true;
  try {
    if (typeof HEAD_GLB_B64 === 'undefined' || typeof THREE.GLTFLoader !== 'function') {
      REAL_HEAD.failed = true;
      return;
    }
    // three r160 的 UMD 构建缺了 Loader 的一些链式方法，GLTFLoader 会调用它们
    const stubs = ['setPriority', 'setCache', 'setPath', 'setRequestHeader', 'setResponseType',
      'setWithCredentials', 'setCrossOrigin', 'setMimeType', 'setResourcePath', 'abort'];
    for (const lib of [THREE.Loader, THREE.TextureLoader]) {
      if (!lib || !lib.prototype) continue;
      for (const m of stubs) {
        if (typeof lib.prototype[m] !== 'function') lib.prototype[m] = function () { return this; };
      }
    }
    const bin = atob(HEAD_GLB_B64);
    const buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    new THREE.GLTFLoader().parse(buf.buffer, '', function (gltf) {
      const head = gltf.scene;
      // 归一化：高度 0.30 m，中心对齐到 head 骨骼
      const box = new THREE.Box3().setFromObject(head);
      const size = new THREE.Vector3();
      box.getSize(size);
      const scl = 0.30 / (size.y || 1);
      head.scale.setScalar(scl);
      head.updateMatrixWorld(true);
      box.setFromObject(head);
      const c = new THREE.Vector3();
      box.getCenter(c);
      head.position.set(-c.x, -c.y + 0.075, -c.z);
      const wrap = new THREE.Group();
      wrap.add(head);
      REAL_HEAD.proto = wrap;
      REAL_HEAD.loading = false;
      const q = REAL_HEAD.queue.slice();
      REAL_HEAD.queue.length = 0;
      for (const fn of q) { try { fn(wrap); } catch (e) { /* ignore */ } }
    }, function (err) {
      REAL_HEAD.failed = true;
      REAL_HEAD.loading = false;
      REAL_HEAD.error = String(err && (err.message || err));
      if (typeof console !== 'undefined') console.warn('gltf parse error', err);
    });
  } catch (e) {
    REAL_HEAD.failed = true;
    REAL_HEAD.loading = false;
    if (typeof console !== 'undefined') console.warn('real head failed', e);
  }
}

function attachRealHead(rig, cfg) {
  if (!rig || !rig.head) return;
  const color = (cfg && cfg.skin) || '#c8a07a';
  loadRealHead(function (proto) {
    const inst = proto.clone(true);
    inst.traverse(function (o) {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
        o.material = realHeadMaterial(color);
        o.frustumCulled = false;
      }
    });
    // 朝向：模型面朝 +Z，和游戏里的角色一致
    rig.head.add(inst);
    rig.realHead = inst;
  });
}
