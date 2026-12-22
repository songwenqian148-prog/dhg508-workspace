import * as THREE from 'three';
import { getGround, getRock, getWood, getLeaf } from './textures.js';
import { EffectComposer } from '../vendor/postprocessing/EffectComposer.js';
import { RenderPass } from '../vendor/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '../vendor/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '../vendor/postprocessing/OutputPass.js';

let renderer = null;
let canvas = null;

export function getRenderer() {
  if (!renderer) {
    canvas = document.getElementById('gl');
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
  }
  renderer.setSize(window.innerWidth, window.innerHeight);
  return renderer;
}

export function resizeRenderer() {
  if (renderer) renderer.setSize(window.innerWidth, window.innerHeight);
}

export function postFXSupported(rnd) {
  try {
    const gl = rnd.getContext();
    if (!gl) return false;
    if (rnd.capabilities && rnd.capabilities.isWebGL2) {
      return !!(gl.getExtension('EXT_color_buffer_half_float') || gl.getExtension('EXT_color_buffer_float'));
    }
    return !!(gl.getExtension('OES_texture_half_float') || gl.getExtension('OES_texture_float'));
  } catch (e) {
    return false;
  }
}

export function buildComposer(rnd, scene, camera, era) {
  if (!postFXSupported(rnd)) return null;
  try {
    const composer = new EffectComposer(rnd);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), era.land ? 0.5 : 0.7, 0.55, 0.82));
    composer.addPass(new OutputPass());
    composer.setSize(window.innerWidth, window.innerHeight);
    return composer;
  } catch (e) {
    console.error('后处理初始化失败，已回退到直接渲染', e);
    return null;
  }
}

export function frameIsBlack(rnd) {
  try {
    const gl = rnd.getContext();
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
    if (!w || !h) return false;
    const px = new Uint8Array(4);
    const N = 20;
    let lit = 0, total = 0;
    for (let iy = 0; iy < N; iy++) {
      for (let ix = 0; ix < N; ix++) {
        const x = Math.floor((ix + 0.5) / N * w);
        const y = Math.floor((iy + 0.5) / N * h);
        gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        total++;
        if (px[0] + px[1] + px[2] > 24) lit++;
      }
    }
    return total > 0 && lit / total < 0.02;
  } catch (e) {
    return false;
  }
}

export function glInfo(rnd) {
  try {
    const gl = rnd.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    return {
      webgl2: !!(rnd.capabilities && rnd.capabilities.isWebGL2),
      vendor: dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : 'n/a',
      renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'n/a'
    };
  } catch (e) {
    return { webgl2: false, vendor: 'err', renderer: 'err' };
  }
}

export function applySafeMode(world, era) {
  if (!world || world.safe) return;
  world.safe = true;
  try {
    world.scene.environment = null;
    world.scene.background = new THREE.Color(era.bg[1]);
    world.scene.fog = null;
    const amb = new THREE.AmbientLight(0xffffff, 1.4);
    world.scene.add(amb);
    if (world.composer) { try { world.composer.dispose(); } catch (e) {} world.composer = null; }
    if (world.ground && world.ground.material) world.ground.material.needsUpdate = true;
    world.scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; });
  } catch (e) {}
}

function makeSkyTexture(era) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  const top = new THREE.Color(era.bg[1]).multiplyScalar(0.85);
  const horizon = new THREE.Color(era.accent).lerp(new THREE.Color('#ffffff'), 0.3);
  const ground = new THREE.Color(era.bg[0]);
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#' + top.getHexString());
  g.addColorStop(0.46, '#' + horizon.getHexString());
  g.addColorStop(0.54, '#' + ground.getHexString());
  g.addColorStop(1, '#' + ground.clone().multiplyScalar(0.55).getHexString());
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);
  const sg = ctx.createRadialGradient(150, 74, 4, 150, 74, 96);
  sg.addColorStop(0, 'rgba(255,255,255,0.95)');
  sg.addColorStop(0.3, 'rgba(255,244,214,0.35)');
  sg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, 512, 256);

  // 云层（陆地纪元）——用柔和椭圆斑块叠加
  if (era.land) {
    const rng = (function (a) {
      return function () {
        a |= 0; a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    })(era.key.length * 131 + 17);
    ctx.save();
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 26; i++) {
      const cx = rng() * 512;
      const cy = 30 + rng() * 96;
      const rx = 30 + rng() * 70;
      const ry = 8 + rng() * 16;
      const cg = ctx.createRadialGradient(cx, cy, 1, cx, cy, rx);
      cg.addColorStop(0, 'rgba(255,255,255,0.7)');
      cg.addColorStop(0.55, 'rgba(255,255,255,0.28)');
      cg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeMotes(era) {
  const n = 700;
  const range = era.world.w * 0.75;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (Math.random() * 2 - 1) * range;
    pos[i * 3 + 1] = Math.random() * (era.land ? 22 : 16) + 1;
    pos[i * 3 + 2] = (Math.random() * 2 - 1) * range;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: new THREE.Color(era.accent).lerp(new THREE.Color('#ffffff'), 0.4),
    size: era.land ? 0.3 : 0.45,
    transparent: true, opacity: era.land ? 0.42 : 0.55,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
  });
  const pts = new THREE.Points(geo, mat);
  pts.userData.range = range;
  return pts;
}

export function updateMotes(motes, dt, t) {
  if (!motes) return;
  motes.rotation.y += dt * 0.015;
  motes.position.y = Math.sin(t * 0.25) * 0.6;
}

export function createWorld(era) {
  const rnd = getRenderer();
  const scene = new THREE.Scene();

  const skyTex = makeSkyTexture(era);
  const pmrem = new THREE.PMREMGenerator(rnd);
  const envRT = pmrem.fromEquirectangular(skyTex);
  scene.environment = envRT.texture;
  scene.background = skyTex;
  pmrem.dispose();
  rnd.toneMappingExposure = era.land ? 1.05 : 1.18;

  const horizonColor = new THREE.Color(era.bg[1]).lerp(new THREE.Color(era.accent), 0.22);
  scene.fog = new THREE.Fog(horizonColor, era.land ? 45 : 35, era.land ? 175 : 150);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 600);

  const hemi = new THREE.HemisphereLight(0xbfe0ff, 0x2a3a20, era.land ? 0.5 : 0.65);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff4e0, era.land ? 2.1 : 1.7);
  sun.position.set(40, 70, 30);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  const d = era.world.w * 0.7;
  sun.shadow.camera.left = -d;
  sun.shadow.camera.right = d;
  sun.shadow.camera.top = d;
  sun.shadow.camera.bottom = -d;
  sun.shadow.camera.far = 300;
  scene.add(sun);
  scene.add(sun.target);

  const rim = new THREE.DirectionalLight(new THREE.Color(era.accent), 0.5);
  rim.position.set(-40, 30, -35);
  scene.add(rim);

  const ground = buildGround(era);
  scene.add(ground);

  const decor = buildDecor(era);
  scene.add(decor);

  const motes = makeMotes(era);
  scene.add(motes);

  const composer = buildComposer(rnd, scene, camera, era);

  return { scene, camera, sun, ground, decor, motes, composer, size: era.world.w };
}

function buildGround(era) {
  const size = era.world.w * 1.4;
  const seg = 72;
  const geo = new THREE.PlaneGeometry(size, size, seg, seg);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = [];
  const cLow = new THREE.Color(era.bg[0]);
  const cHigh = new THREE.Color(era.bg[1]).lerp(new THREE.Color('#5a7a40'), era.land ? 0.6 : 0.1);
  const base = new THREE.Color(era.land ? '#3a6a34' : '#1d4a58');
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const h = Math.sin(x * 0.05) * Math.cos(z * 0.045) * 2.2 +
      Math.sin(x * 0.13 + 1.7) * Math.cos(z * 0.11) * 1.1 +
      (era.land ? Math.sin(x * 0.02 + z * 0.03) * 3.5 : 0) +
      Math.sin(x * 0.31 + z * 0.27) * 0.35;
    pos.setY(i, h);
    const t = Math.min(1, Math.max(0, (h + 3) / 8));
    tmp.copy(base).lerp(cHigh, t * 0.5);
    const shade = 0.88 + Math.sin(x * 0.7) * Math.cos(z * 0.6) * 0.08;
    tmp.multiplyScalar(shade);
    colors.push(tmp.r, tmp.g, tmp.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, envMapIntensity: 0.55 });
  const kind = !era.land ? 'rock' : (era.key === 'cretaceous' ? 'sand' : 'grass');
  const gm = getGround(kind, era.key.length + 7);
  const rep = Math.max(6, Math.round(size / 14));
  if (gm) {
    for (const t of [gm.map, gm.normalMap, gm.roughnessMap]) if (t) t.repeat.set(rep, rep);
    mat.map = gm.map;
    mat.normalMap = gm.normalMap;
    mat.normalScale = new THREE.Vector2(0.7, 0.7);
    mat.roughnessMap = gm.roughnessMap;
  }
  const m = new THREE.Mesh(geo, mat);
  m.receiveShadow = true;
  return m;
}

export function heightAt(x, z, era) {
  const h = Math.sin(x * 0.05) * Math.cos(z * 0.045) * 2.2 +
    Math.sin(x * 0.13 + 1.7) * Math.cos(z * 0.11) * 1.1 +
    (era.land ? Math.sin(x * 0.02 + z * 0.03) * 3.5 : 0) +
    Math.sin(x * 0.31 + z * 0.27) * 0.35;
  return h;
}

function buildDecor(era) {
  const group = new THREE.Group();
  const rng = mulberry32(era.key.length * 9973 + 7);
  const n = Math.floor(era.world.w * 1.7);
  const trunkMat = new THREE.MeshStandardMaterial({ color: era.land ? '#4a3520' : '#1d3a44', roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: era.land ? '#2e6b38' : '#1d5a68', roughness: 0.85 });
  const leafMat2 = new THREE.MeshStandardMaterial({ color: era.land ? '#4a8a3e' : '#2f7a86', roughness: 0.8 });
  const rockMat = new THREE.MeshStandardMaterial({ color: era.land ? '#6a6a60' : '#2a4a55', roughness: 1 });
  const glowMat = new THREE.MeshStandardMaterial({ color: '#e0f0ff', emissive: new THREE.Color(era.accent), emissiveIntensity: 1.4, roughness: 0.3 });
  const decorSeed = era.key.length;
  const woodMaps = getWood(decorSeed + 1);
  const leafMaps = getLeaf(decorSeed + 2);
  const rockMaps = getRock(decorSeed + 3);
  if (woodMaps) {
    woodMaps.map.repeat.set(2, 2); woodMaps.normalMap.repeat.set(2, 2); woodMaps.roughnessMap.repeat.set(2, 2);
    trunkMat.map = woodMaps.map; trunkMat.normalMap = woodMaps.normalMap; trunkMat.roughnessMap = woodMaps.roughnessMap;
  }
  if (leafMaps) {
    leafMaps.map.repeat.set(1.5, 1.5); leafMaps.normalMap.repeat.set(1.5, 1.5); leafMaps.roughnessMap.repeat.set(1.5, 1.5);
    leafMat.map = leafMaps.map; leafMat.normalMap = leafMaps.normalMap;
    leafMat2.map = leafMaps.map; leafMat2.normalMap = leafMaps.normalMap;
  }
  if (rockMaps) {
    rockMaps.map.repeat.set(1.5, 1.5); rockMaps.normalMap.repeat.set(1.5, 1.5); rockMaps.roughnessMap.repeat.set(1.5, 1.5);
    rockMat.map = rockMaps.map; rockMat.normalMap = rockMaps.normalMap; rockMat.roughnessMap = rockMaps.roughnessMap;
  }
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2;
    const r = 8 + rng() * era.world.w * 0.65;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const y = heightAt(x, z, era);
    if (era.land) {
      const roll = rng();
      if (roll < 0.45) {
        const s = 0.7 + rng() * 1.5;
        const t = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * s, 0.2 * s, 1.8 * s, 6), trunkMat);
        t.position.set(x, y + 0.9 * s, z);
        t.castShadow = true;
        group.add(t);
        const c = new THREE.Mesh(new THREE.ConeGeometry(0.95 * s, 2.4 * s, 7), rng() < 0.5 ? leafMat : leafMat2);
        c.position.set(x, y + 2.2 * s, z);
        c.castShadow = true;
        group.add(c);
      } else if (roll < 0.72) {
        const s = 0.5 + rng() * 1.3;
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rockMat);
        rock.position.set(x, y + s * 0.5, z);
        rock.rotation.set(rng() * 3, rng() * 3, rng() * 3);
        rock.castShadow = true;
        rock.receiveShadow = true;
        group.add(rock);
      } else if (roll < 0.88) {
        const s = 0.5 + rng() * 0.8;
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * s, 0.12 * s, 1.0 * s, 5), trunkMat);
        stem.position.set(x, y + 0.5 * s, z);
        group.add(stem);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.4 * s, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), leafMat2);
        cap.position.set(x, y + 1.0 * s, z);
        cap.castShadow = true;
        group.add(cap);
      } else {
        const s = 0.4 + rng() * 0.7;
        const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(s, 0), glowMat);
        crystal.position.set(x, y + s * 0.8, z);
        crystal.rotation.set(rng() * 0.4, rng() * 3, rng() * 0.4);
        crystal.castShadow = true;
        group.add(crystal);
      }
    } else {
      const roll = rng();
      const s = 0.5 + rng() * 1.6;
      if (roll < 0.5) {
        const coral = new THREE.Mesh(new THREE.ConeGeometry(0.3 * s, 2.6 * s, 6), rng() < 0.5 ? leafMat : rockMat);
        coral.position.set(x, y + 1.3 * s, z);
        coral.rotation.z = (rng() - 0.5) * 0.6;
        group.add(coral);
      } else if (roll < 0.78) {
        const fan = new THREE.Mesh(new THREE.CircleGeometry(1.1 * s, 7), rng() < 0.5 ? leafMat2 : leafMat);
        fan.position.set(x, y + 1.1 * s, z);
        fan.rotation.y = rng() * Math.PI;
        fan.rotation.x = -0.3;
        group.add(fan);
      } else {
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.35 * s, 10, 8), glowMat);
        bulb.position.set(x, y + 0.6 * s, z);
        group.add(bulb);
      }
    }
  }
  return group;
}

export function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
