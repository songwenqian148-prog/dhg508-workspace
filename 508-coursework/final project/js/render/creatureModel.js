import * as THREE from 'three';
import { getSkin } from './textures.js';

function mixColor(a, b, t) {
  const ca = new THREE.Color(a);
  const cb = new THREE.Color(b);
  return ca.lerp(cb, t).getHex();
}

function hashKey(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0);
}

const skinSets = {};
function skinSet(kind, seed) {
  const key = kind + ':' + seed;
  if (!skinSets[key]) {
    const m = getSkin(kind, seed);
    const r = kind === 'hide' ? 2.0 : 3.0;
    for (const t of [m.map, m.normalMap, m.roughnessMap]) if (t) t.repeat.set(r, r);
    skinSets[key] = m;
  }
  return skinSets[key];
}

export function bodyColor(traits) {
  const total = traits.aggression + traits.social + traits.curiosity + 0.001;
  let c = '#6a8fb0';
  c = mixColor(c, '#c05a5a', traits.aggression / total);
  c = mixColor(c, '#4fc0a0', traits.social / total);
  c = mixColor(c, '#8a6ad0', traits.curiosity / total);
  return c;
}

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial(Object.assign({
    color, roughness: 0.55, metalness: 0.05, envMapIntensity: 0.85, flatShading: false
  }, opts));
}

function organicGeo(radius, w, h, amp) {
  const g = new THREE.SphereGeometry(radius, w, h);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = Math.sin(x / radius * 5.5 + y / radius * 3.2) * Math.sin(z / radius * 4.5 - x / radius * 2.1) * 0.6 +
      Math.sin(y / radius * 6.0 + z / radius * 3.0) * 0.4;
    const k = 1 + n * amp;
    p.setXYZ(i, x * k, y * k, z * k);
  }
  g.computeVertexNormals();
  return g;
}

function add(parent, geo, material, x, y, z) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x || 0, y || 0, z || 0);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function buildCreature(parts, traits, opts = {}) {
  const lv = (id) => parts[id] || 0;
  const scale = opts.scale || 1;
  const group = new THREE.Group();
  const rig = new THREE.Group();
  group.add(rig);
  const skin = bodyColor(traits);

  const skinKind = (lv('carapace') > 0 || lv('shell') > 0) ? 'chitin'
    : (lv('plates') > 0 || lv('spikes') > 0 || lv('camou') > 0) ? 'hide'
    : 'scale';
  const skinSeed = 1 + (hashKey(JSON.stringify(parts) + skin) % 4);
  const maps = skinSet(skinKind, skinSeed);
  const mapOpts = { map: maps.map, normalMap: maps.normalMap, roughnessMap: maps.roughnessMap };
  const skinMat = mat(skin, mapOpts);
  const darkMat = mat(mixColor(skin, '#101820', 0.55), { map: maps.map, normalMap: maps.normalMap, roughnessMap: maps.roughnessMap });
  const accentMat = mat(mixColor(skin, '#ffffff', 0.35), { map: maps.map, normalMap: maps.normalMap });
  const boneMat = mat('#e8e0cc');
  const camou = lv('camou');
  if (camou > 0) {
    skinMat.transparent = true;
    skinMat.opacity = 0.94 - camou * 0.06;
    darkMat.transparent = true;
    darkMat.opacity = 0.9 - camou * 0.06;
  }

  const legLv = lv('flagellum');
  const bodyLen = 1.0 + legLv * 0.12;
  const bodyR = 0.55 + lv('nucleus') * 0.05;

  const torso = add(rig, organicGeo(1, 26, 20, 0.05), skinMat, 0, 0, 0);
  torso.scale.set(bodyR, bodyR * 0.9, bodyLen * 0.9);

  const headR = 0.32 + lv('nucleus') * 0.06;
  const head = new THREE.Group();
  head.position.set(0, bodyR * 0.5, bodyLen * 0.82);
  rig.add(head);
  add(head, organicGeo(headR, 18, 14, 0.06), skinMat);
  const snout = add(head, new THREE.ConeGeometry(headR * 0.55, headR * 1.4, 10), skinMat, 0, -headR * 0.15, headR * 0.9);
  snout.rotation.x = Math.PI / 2;

  const eyeCount = 2 + lv('eyes');
  for (let i = 0; i < eyeCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const row = Math.floor(i / 2);
    const e = add(head, new THREE.SphereGeometry(headR * 0.18, 10, 8),
      mat('#0a0a12', { emissive: '#101018', roughness: 0.2 }), side * headR * 0.55, headR * 0.25 - row * headR * 0.3, headR * 0.75);
    add(e, new THREE.SphereGeometry(headR * 0.08, 8, 6), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.6 }), side * 0.02, 0, headR * 0.12);
  }

  const jawLv = lv('jaw');
  let jaw = null;
  if (jawLv > 0) {
    jaw = add(head, new THREE.BoxGeometry(headR * 0.9, headR * 0.3, headR * 1.1), darkMat, 0, -headR * 0.55, headR * 0.5);
    for (let i = 0; i < jawLv; i++) {
      add(jaw, new THREE.ConeGeometry(headR * 0.1, headR * 0.4, 6), boneMat, (i - (jawLv - 1) / 2) * headR * 0.35, headR * 0.25, headR * 0.4);
    }
  }

  if (lv('voice') > 0) {
    const sac = add(head, new THREE.SphereGeometry(headR * 0.45, 12, 10), accentMat, 0, -headR * 0.5, -headR * 0.5);
    sac.scale.set(1, 0.8, 1);
  }

  const plumeLv = lv('plume');
  for (let i = 0; i < plumeLv * 2; i++) {
    const f = add(head, new THREE.ConeGeometry(headR * 0.1, headR * (1.2 + i * 0.2), 6), accentMat,
      (i - plumeLv + 0.5) * headR * 0.3, headR * 1.2, -headR * 0.2);
    f.rotation.z = (i - plumeLv + 0.5) * 0.25;
    f.rotation.x = -0.5;
  }

  const spikeLv = lv('spikes');
  for (let i = 0; i < spikeLv * 2; i++) {
    const s = add(rig, new THREE.ConeGeometry(0.09, 0.32 + spikeLv * 0.06, 6), boneMat,
      0, bodyR * 0.85, bodyLen * 0.5 - i * (bodyLen * 0.85 / (spikeLv * 2)));
    s.rotation.x = -0.3;
  }

  const armorLv = lv('shell');
  for (let i = 0; i < armorLv; i++) {
    const plate = add(rig, new THREE.SphereGeometry(bodyR * 0.75, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), darkMat,
      0, bodyR * 0.35, bodyLen * 0.5 - i * (bodyLen * 0.9 / Math.max(1, armorLv)));
    plate.scale.set(1, 0.5, 1.1);
  }

  const legs = [];
  const legPairs = 2;
  const legLen = 0.5 + legLv * 0.18;
  for (let i = 0; i < legPairs; i++) {
    for (let s = -1; s <= 1; s += 2) {
      const pivot = new THREE.Group();
      pivot.position.set(s * bodyR * 0.7, -bodyR * 0.35, (i === 0 ? 1 : -1) * bodyLen * 0.45);
      rig.add(pivot);
      add(pivot, new THREE.CapsuleGeometry(0.11 + legLv * 0.02, legLen * 0.5, 4, 8), skinMat, 0, -legLen * 0.35, 0);
      const knee = new THREE.Group();
      knee.position.set(0, -legLen * 0.7, 0);
      pivot.add(knee);
      add(knee, new THREE.CapsuleGeometry(0.085, legLen * 0.5, 4, 8), darkMat, 0, -legLen * 0.3, 0);
      legs.push({ pivot, knee, phase: ((i + (s > 0 ? 1 : 0)) % 2) * Math.PI });
    }
  }

  let tail = null;
  const tailSegs = [];
  if (bodyLen > 0.9) {
    tail = new THREE.Group();
    tail.position.set(0, bodyR * 0.2, -bodyLen * 0.85);
    rig.add(tail);
    let parent = tail;
    for (let i = 0; i < 3; i++) {
      const seg = new THREE.Group();
      seg.position.set(0, 0, i === 0 ? 0 : -0.32);
      parent.add(seg);
      add(seg, new THREE.CapsuleGeometry(0.14 - i * 0.03, 0.34, 4, 8), skinMat, 0, 0, -0.18);
      tailSegs.push(seg);
      parent = seg;
    }
  }

  const wings = [];
  if (lv('fins') >= 2) {
    for (let s = -1; s <= 1; s += 2) {
      const w = new THREE.Group();
      w.position.set(s * bodyR * 0.8, bodyR * 0.4, bodyLen * 0.05);
      rig.add(w);
      const blade = add(w, new THREE.ConeGeometry(0.5 + lv('fins') * 0.15, 1.4, 4), accentMat, s * 0.7, 0, 0);
      blade.rotation.z = s * Math.PI / 2;
      blade.scale.set(1, 1, 0.25);
      wings.push({ g: w, side: s, big: false });
    }
  }

  const wingLv = lv('wing');
  const featherMat = mat(mixColor(skin, '#ffffff', 0.5), { side: THREE.DoubleSide, map: maps.map, normalMap: maps.normalMap });
  for (let pair = 0; pair < Math.max(0, wingLv - 1); pair++) {
    for (let s = -1; s <= 1; s += 2) {
      const w = new THREE.Group();
      w.position.set(s * bodyR * 0.7, bodyR * (0.55 + pair * 0.15), bodyLen * (0.1 - pair * 0.3));
      rig.add(w);
      const blade = add(w, new THREE.ConeGeometry(0.8 + wingLv * 0.12, 2.2, 4), featherMat, s * 1.1, 0, -0.2);
      blade.rotation.z = s * Math.PI / 2;
      blade.rotation.y = s * 0.2;
      blade.scale.set(1, 1, 0.16);
      wings.push({ g: w, side: s, big: true });
    }
  }

  if (wingLv > 0) {
    for (let i = 0; i < 3; i++) {
      const seg = add(rig, new THREE.CapsuleGeometry(0.05, bodyLen * 0.9, 3, 6), darkMat, 0, bodyR * 0.7, bodyLen * 0.2 - i * 0.05);
      seg.rotation.x = Math.PI / 2;
    }
  }

  const toxinLv = lv('toxin');
  if (toxinLv > 0) {
    const sacMat = mat('#7fe0a0', { emissive: '#3fd080', emissiveIntensity: 0.6, transparent: true, opacity: 0.9 });
    for (let i = 0; i < toxinLv * 2; i++) {
      const sac = add(rig, new THREE.SphereGeometry(0.16 + toxinLv * 0.03, 10, 8), sacMat,
        (i % 2 === 0 ? -1 : 1) * bodyR * 0.55, bodyR * 0.1, bodyLen * 0.4 - Math.floor(i / 2) * 0.4);
      sac.scale.set(1, 0.85, 1.2);
    }
  }

  if (camou > 0) {
    const patchMat = mat(mixColor(skin, '#203020', 0.6), { transparent: true, opacity: 0.55 });
    for (let i = 0; i < camou * 3; i++) {
      const a = (i / (camou * 3)) * Math.PI * 2;
      const patch = add(rig, new THREE.SphereGeometry(bodyR * 0.28, 8, 6), patchMat,
        Math.cos(a) * bodyR * 0.7, bodyR * 0.4 + Math.sin(a) * bodyR * 0.3, Math.sin(a * 2) * bodyLen * 0.5);
      patch.scale.set(1, 0.4, 1.2);
    }
  }

  const pheromoneLv = lv('pheromone');
  if (pheromoneLv > 0) {
    const bloomMat = mat('#f0a0e0', { emissive: '#e060c0', emissiveIntensity: 0.4 });
    for (let s = -1; s <= 1; s += 2) {
      const stalk = add(head, new THREE.CylinderGeometry(0.02, 0.02, 0.5, 4), darkMat, s * headR * 0.4, headR * 1.0, 0);
      stalk.rotation.z = s * 0.4;
      add(head, new THREE.SphereGeometry(0.09 + pheromoneLv * 0.02, 8, 6), bloomMat, s * headR * 0.6, headR * 1.25, 0);
    }
  }

  if (lv('regen') > 0) {
    const aura = add(rig, new THREE.SphereGeometry(bodyR * 1.5, 16, 12),
      new THREE.MeshBasicMaterial({ color: '#6ff0d0', transparent: true, opacity: 0.06 + lv('regen') * 0.02, side: THREE.BackSide }));
    group.userData.aura = aura;
  }

  if (lv('tools') > 0) {
    add(rig, new THREE.CylinderGeometry(0.04, 0.04, 1.1, 6), mat('#8a6a4a'), bodyR * 0.9, -0.1, bodyLen * 0.3)
      .rotation.z = 0.3;
  }

  const ciliaLv = lv('cilia');
  if (ciliaLv > 0) {
    const hairMat = mat(mixColor(skin, '#ffffff', 0.5));
    const count = 6 + ciliaLv * 4;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const h = add(rig, new THREE.CapsuleGeometry(0.03, 0.26 + ciliaLv * 0.05, 3, 5), hairMat,
        Math.cos(a) * bodyR * 0.95, bodyR * 0.1 + Math.sin(a) * bodyR * 0.35, Math.sin(a) * bodyLen * 0.5);
      h.rotation.z = -a;
      h.rotation.x = 0.4;
    }
  }

  const pseudoLv = lv('pseudopod');
  if (pseudoLv > 0) {
    for (let i = 0; i < pseudoLv + 1; i++) {
      const a = (i / (pseudoLv + 1)) * Math.PI * 2;
      const lobe = add(rig, new THREE.SphereGeometry(bodyR * (0.4 + pseudoLv * 0.06), 10, 8), skinMat,
        Math.cos(a) * bodyR * 0.9, -bodyR * 0.1, Math.sin(a) * bodyLen * 0.6);
      lobe.scale.set(1, 0.7, 1.3);
    }
  }

  const radulaLv = lv('radula');
  if (radulaLv > 0) {
    const n = 3 + radulaLv;
    for (let i = 0; i < n; i++) {
      const tooth = add(head, new THREE.ConeGeometry(headR * 0.06, headR * 0.25, 5), boneMat,
        (i - (n - 1) / 2) * headR * 0.14, -headR * 0.3, headR * 0.72);
      tooth.rotation.x = Math.PI / 2;
    }
  }

  const carapaceLv = lv('carapace');
  for (let i = 0; i <= carapaceLv; i++) {
    const plate = add(rig, new THREE.SphereGeometry(bodyR * (0.85 - i * 0.06), 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), darkMat,
      0, bodyR * 0.3, bodyLen * (0.5 - i * 0.35));
    plate.scale.set(1, 0.55, 1.15);
  }

  const clawLv = lv('claw');
  if (clawLv > 0) {
    const clawMat = mat('#f0e6d0', { roughness: 0.4 });
    for (let s = -1; s <= 1; s += 2) {
      for (let j = 0; j < 3; j++) {
        const c = add(rig, new THREE.ConeGeometry(0.06, 0.4 + clawLv * 0.12, 6), clawMat,
          s * bodyR * 0.75, -bodyR * 0.55, bodyLen * 0.5 + j * 0.12);
        c.rotation.x = Math.PI * 0.35;
        c.rotation.z = s * 0.3;
      }
    }
  }

  const vfLv = lv('venomfang');
  if (vfLv > 0) {
    const venomMat = mat('#8ff0b0', { emissive: '#3fd080', emissiveIntensity: 0.7 });
    for (let s = -1; s <= 1; s += 2) {
      const f = add(head, new THREE.ConeGeometry(headR * 0.1, headR * (0.5 + vfLv * 0.15), 6), venomMat,
        s * headR * 0.4, -headR * 0.45, headR * 0.75);
      f.rotation.x = Math.PI;
    }
  }

  const platesLv = lv('plates');
  for (let i = 0; i <= platesLv; i++) {
    add(rig, new THREE.BoxGeometry(bodyR * 1.5, bodyR * 0.25, bodyLen * 0.45),
      mat('#9aa4b0', { metalness: 0.5, roughness: 0.4 }), 0, bodyR * 0.2, bodyLen * (0.45 - i * 0.5));
  }

  const spinesLv = lv('spines');
  for (let i = 0; i < spinesLv * 2; i++) {
    const s = add(rig, new THREE.ConeGeometry(0.08, 0.7 + spinesLv * 0.15, 6), boneMat,
      0, bodyR * 0.9, bodyLen * (0.6 - i * (0.8 / (spinesLv * 2))));
    s.rotation.x = -0.5;
  }

  const neLv = lv('nighteye');
  if (neLv > 0) {
    for (let s = -1; s <= 1; s += 2) {
      add(head, new THREE.SphereGeometry(headR * (0.26 + neLv * 0.03), 12, 10),
        mat('#101828', { emissive: '#4050a0', emissiveIntensity: 0.4, roughness: 0.1 }),
        s * headR * 0.5, headR * 0.35, headR * 0.7);
    }
  }

  const songLv = lv('song');
  if (songLv > 0) {
    const sac = add(head, new THREE.SphereGeometry(headR * (0.55 + songLv * 0.08), 12, 10), accentMat,
      0, -headR * 0.55, -headR * 0.55);
    sac.scale.set(1, 0.85, 1);
  }

  const glideLv = lv('glide');
  if (glideLv > 0) {
    const gMat = mat(mixColor(skin, '#ffffff', 0.55), { side: THREE.DoubleSide, transparent: true, opacity: 0.9, map: maps.map, normalMap: maps.normalMap });
    for (let s = -1; s <= 1; s += 2) {
      const w = new THREE.Group();
      w.position.set(s * bodyR * 0.7, bodyR * 0.5, 0);
      rig.add(w);
      const blade = add(w, new THREE.ConeGeometry(1.0 + glideLv * 0.15, 2.8, 4), gMat, s * 1.3, 0, -0.3);
      blade.rotation.z = s * Math.PI / 2;
      blade.scale.set(1, 1, 0.12);
      wings.push({ g: w, side: s, big: true, glide: true });
    }
  }

  group.scale.setScalar(scale);
  group.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  const torsoScaleY = bodyR * 0.9;
  const torsoScaleZ = bodyLen * 0.9;
  let walk = 0, idle = Math.random() * 10, breathe = Math.random() * 10;
  return {
    group,
    rig,
    head,
    update(dt, speed) {
      const sNorm = Math.min(1, (speed || 0) * 0.6);
      const moving = (speed || 0) > 0.15;
      walk += dt * (0.9 + Math.min(speed || 0, 9) * 0.9) * (moving ? 1 : 0.12);
      idle += dt;
      breathe += dt;

      const amp = moving ? (0.28 + sNorm * 0.55) : 0;
      for (const leg of legs) {
        const sw = Math.sin(walk + leg.phase);
        leg.pivot.rotation.x = sw * amp;
        const lift = Math.max(0, Math.cos(walk + leg.phase));
        leg.knee.rotation.x = moving ? (0.12 - lift * 0.8 * (0.4 + sNorm * 0.6)) : 0.05;
      }

      const bob = moving ? Math.abs(Math.sin(walk)) * 0.07 * sNorm : 0;
      rig.position.y = bob + Math.sin(breathe * 1.6) * 0.006;
      rig.rotation.z = moving ? Math.sin(walk) * 0.05 * sNorm : Math.sin(idle * 0.7) * 0.012;
      rig.rotation.x = moving ? -0.09 * sNorm : Math.sin(breathe * 1.6) * 0.006;

      const bs = 1 + Math.sin(breathe * 1.9) * 0.014;
      torso.scale.set(bodyR * bs, torsoScaleY / bs, torsoScaleZ / bs);

      if (tail) {
        tailSegs.forEach((s, i) => {
          s.rotation.y = Math.sin(walk * 0.8 - i * 0.6) * (0.12 + sNorm * 0.14) + Math.sin(idle * 0.6 - i * 0.5) * 0.03;
          s.rotation.x = Math.sin(walk * 0.5 - i * 0.4) * 0.05;
        });
      }

      const flapAmp = moving ? (0.3 + sNorm * 0.5) : 0.12;
      for (const w of wings) {
        const f = Math.sin(walk * 1.4 + (w.side > 0 ? Math.PI : 0));
        w.g.rotation.z = w.side * f * flapAmp * (w.big ? 1 : 0.55);
        w.g.rotation.x = Math.sin(walk * 0.7) * 0.1;
      }

      if (head) {
        head.rotation.x = Math.sin(walk * 0.5) * 0.05 + Math.sin(idle * 0.8) * 0.04;
        head.rotation.y = Math.sin(idle * 0.35) * 0.18;
      }
    }
  };
}

export function buildNpcCreature(sp, opts = {}) {
  const parts = { flagellum: 2, nucleus: 1 };
  if (sp.ai === 'hunter' || sp.ai === 'raider') parts.spikes = 2;
  if (sp.ai === 'social' || sp.ai === 'ally') parts.voice = 1;
  if (sp.r > 24) parts.shell = 2;
  const built = buildCreature(parts, { aggression: sp.ai === 'hunter' || sp.ai === 'raider' ? 70 : 10, social: sp.ai === 'social' || sp.ai === 'ally' ? 70 : 10, curiosity: 20 }, opts);
  built.group.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = false;
      o.receiveShadow = false;
      if (o.material && o.material.color) {
        if (o.material.color.getHex() !== new THREE.Color('#0a0a12').getHex() &&
            o.material.color.getHex() !== new THREE.Color('#ffffff').getHex() &&
            o.material.color.getHex() !== new THREE.Color('#e8e0cc').getHex()) {
          o.material = o.material.clone();
          o.material.color.set(sp.color);
        }
      }
    }
  });
  return built;
}
