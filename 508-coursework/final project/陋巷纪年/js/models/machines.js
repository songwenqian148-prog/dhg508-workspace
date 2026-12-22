'use strict';
/* =========================================================================
   陋巷纪年 · models/machines —— 清扫机械、无人机、超声波驱鼠器
   ========================================================================= */
function buildMech() {
  const g = new THREE.Group();
  g.scale.setScalar(1.1);
  const root = new THREE.Group();
  g.add(root);
  blobShadow(g, 0.7, 0.32);
  partBox(root, 1.0, 0.42, 0.7, '#3a4046', 0, 0.42, 0, 0, 0, 0, 0.6);
  partBox(root, 0.9, 0.36, 0.5, '#4a525a', 0, 0.78, -0.04, 0, 0, 0, 0.55);
  partBox(root, 1.06, 0.16, 0.18, '#26292c', 0, 0.12, 0.28, 0, 0, 0, 0.8);
  partBox(root, 1.06, 0.16, 0.18, '#26292c', 0, 0.12, -0.28, 0, 0, 0, 0.8);
  partCyl(root, 0.16, 0.3, '#7a828a', 0, 0.5, 0.42, Math.PI / 2, 0, 0.4);
  partBox(root, 0.7, 0.18, 0.16, '#5a5040', 0, 0.3, 0.5, 0.4, 0, 0, 0.9);
  for (const s of [-1, 1]) partCyl(root, 0.14, 0.02, '#1a1a1c', s * 0.3, 0.28, 0.36, Math.PI / 2, 0, 0.4);
  const lamp = partBox(root, 0.1, 0.1, 0.06, '#ff3828', 0, 0.92, 0.32, 0, 0, 0, 0.3);
  lamp.material = matFor('#ff3828', 0.4, { emissive: '#ff3828', ei: 1.2 });
  const cue = partBox(g, 0.16, 0.16, 0.16, '#e03028', 0, 1.15, 0, 0, 0, 0, 0.6);
  cue.visible = false;
  return { type: 'mech', g: g, root: root, cue: cue, t: 0 };
}
function buildDrone() {
  const g = new THREE.Group();
  g.scale.setScalar(1.25);
  const root = new THREE.Group();
  g.add(root);
  partBox(root, 0.5, 0.12, 0.5, '#5a626a', 0, 0, 0, 0, 0, 0, 0.45);
  for (const p of [[-0.32, -0.32], [0.32, -0.32], [-0.32, 0.32], [0.32, 0.32]]) {
    partCyl(root, 0.03, 0.34, '#3a3e42', p[0] * 0.6, 0, p[1] * 0.6, 0, 0.6, 0.4);
    const rotor = partCyl(root, 0.16, 0.015, '#8a929c', p[0], 0.08, p[1], 0, 0, 0.3);
    rotor.userData.rotor = true;
  }
  const eye = partBox(root, 0.12, 0.1, 0.1, '#20262c', 0, -0.06, 0.26, 0, 0, 0, 0.4);
  partBox(root, 0.05, 0.05, 0.03, '#ff3020', 0, -0.06, 0.33, 0, 0, 0, 0.3);
  const beam = mesh(gCone(), new THREE.MeshBasicMaterial({ color: '#ff3020', transparent: true, opacity: 0.12, depthWrite: false }), 0.5, 1.6, 0.5);
  beam.position.y = -0.9;
  beam.rotation.x = Math.PI;
  root.add(beam);
  const sh = blobShadow(g, 0.5, 0.18);
  sh.position.y = -2.2;
  return { type: 'drone', g: g, root: root, beam: beam, t: 0 };
}
function buildSonic() {
  const g = new THREE.Group();
  partCyl(g, 0.06, 0.9, '#5a6068', 0, 0.45, 0, 0, 0, 0.5);
  partBox(g, 0.26, 0.22, 0.18, '#4a5058', 0, 0.92, 0, 0, 0, 0, 0.5);
  partBox(g, 0.06, 0.06, 0.04, '#ff4038', 0.1, 1.02, 0.08, 0, 0, 0, 0.3);
  return g;
}

/* =========================================================================
   动画
   ========================================================================= */
