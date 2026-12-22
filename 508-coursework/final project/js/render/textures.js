import * as THREE from 'three';

function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function tileNoise(w, h, cells, seed) {
  const rnd = mulberry32(seed);
  const grid = new Float32Array(cells * cells);
  for (let i = 0; i < grid.length; i++) grid[i] = rnd();
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const gy = y / h * cells;
    const iy = Math.floor(gy);
    const y0 = iy % cells, y1 = (y0 + 1) % cells;
    const fy = gy - iy;
    const sy = fy * fy * (3 - 2 * fy);
    for (let x = 0; x < w; x++) {
      const gx = x / w * cells;
      const ix = Math.floor(gx);
      const x0 = ix % cells, x1 = (x0 + 1) % cells;
      const fx = gx - ix;
      const sx = fx * fx * (3 - 2 * fx);
      const v00 = grid[y0 * cells + x0], v10 = grid[y0 * cells + x1];
      const v01 = grid[y1 * cells + x0], v11 = grid[y1 * cells + x1];
      const a = v00 + (v10 - v00) * sx;
      const b = v01 + (v11 - v01) * sx;
      out[y * w + x] = a + (b - a) * sy;
    }
  }
  return out;
}

function fbm(w, h, baseCells, octaves, seed, gain) {
  gain = gain === undefined ? 0.5 : gain;
  const out = new Float32Array(w * h);
  let amp = 1, total = 0, cells = baseCells;
  for (let o = 0; o < octaves; o++) {
    const n = tileNoise(w, h, Math.max(2, Math.round(cells)), seed + o * 131);
    for (let i = 0; i < out.length; i++) out[i] += n[i] * amp;
    total += amp;
    amp *= gain;
    cells *= 2;
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  return out;
}

function ridged(n) {
  return 1 - Math.abs(n * 2 - 1);
}

function normalTexture(height, w, h, strength) {
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const xl = (x - 1 + w) % w, xr = (x + 1) % w;
      const yu = (y - 1 + h) % h, yd = (y + 1) % h;
      const dx = (height[y * w + xl] - height[y * w + xr]) * strength;
      const dy = (height[yu * w + x] - height[yd * w + x]) * strength;
      const nz = 1;
      const len = Math.hypot(dx, dy, nz) || 1;
      const i = (y * w + x) * 4;
      data[i] = (dx / len * 0.5 + 0.5) * 255;
      data[i + 1] = (dy / len * 0.5 + 0.5) * 255;
      data[i + 2] = (nz / len * 0.5 + 0.5) * 255;
      data[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

function grayTexture(values, w, h) {
  const data = new Uint8Array(w * h * 4);
  for (let i = 0; i < values.length; i++) {
    const v = Math.max(0, Math.min(255, values[i] * 255)) | 0;
    data[i * 4] = v; data[i * 4 + 1] = v; data[i * 4 + 2] = v; data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

function canvasTexture(w, h, paint) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  paint(img.data, w, h);
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function fromHeight(height, w, h, fn) {
  return canvasTexture(w, h, (data) => {
    for (let i = 0; i < w * h; i++) {
      const x = i % w, y = (i / w) | 0;
      const [r, g, b] = fn(height[i], x, y, w, h);
      data[i * 4] = r * 255;
      data[i * 4 + 1] = g * 255;
      data[i * 4 + 2] = b * 255;
      data[i * 4 + 3] = 255;
    }
  });
}

/* ------------------------------------------------------------------ */
/* 皮肤 / 甲壳                                                         */
/* ------------------------------------------------------------------ */

// 瓦片式（可平铺）鳞片场：错位格点上放置带抖动的鳞片圆顶
function scaleField(S, cells, seed) {
  const rnd = mulberry32(seed);
  const jx = new Float32Array(cells * cells);
  const jy = new Float32Array(cells * cells);
  const shade = new Float32Array(cells * cells);
  for (let i = 0; i < cells * cells; i++) {
    jx[i] = rnd();
    jy[i] = rnd();
    shade[i] = rnd();
  }
  const cell = S / cells;
  const out = new Float32Array(S * S);
  const shadeOut = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    const row = Math.floor(y / cell);
    for (let x = 0; x < S; x++) {
      let best = 1e9, bestShade = 0.5;
      for (let oy = -1; oy <= 1; oy++) {
        const r = row + oy;
        const off = ((r % 2) + 2) % 2 * 0.5;
        for (let ox = -1; ox <= 1; ox++) {
          const c = Math.floor(x / cell - off) + ox;
          const rw = ((r % cells) + cells) % cells;
          const cw = ((c % cells) + cells) % cells;
          const idx = rw * cells + cw;
          let cx = (c + off) * cell + (jx[idx] - 0.5) * cell * 0.5;
          let cy = (r + 0.5) * cell + (jy[idx] - 0.5) * cell * 0.5;
          cx = ((cx % S) + S) % S;
          cy = ((cy % S) + S) % S;
          let dx = x - cx; if (dx > S / 2) dx -= S; if (dx < -S / 2) dx += S;
          let dy = y - cy; if (dy > S / 2) dy -= S; if (dy < -S / 2) dy += S;
          const d = Math.hypot(dx, dy) / (cell * 0.48);
          if (d < best) { best = d; bestShade = shade[idx]; }
        }
      }
      const dome = Math.pow(Math.max(0, 1 - Math.min(1.4, best)), 0.65);
      out[y * S + x] = dome;
      shadeOut[y * S + x] = bestShade;
    }
  }
  return { height: out, shade: shadeOut };
}

const skinCache = {};

export function getSkin(kind, seed) {
  kind = kind || 'scale';
  seed = seed || 1;
  const key = kind + ':' + seed;
  if (skinCache[key]) return skinCache[key];

  const S = 256;
  const fine = fbm(S, S, 24, 4, seed * 7 + 11);
  const macro = fbm(S, S, 5, 3, seed * 13 + 5);
  const height = new Float32Array(S * S);
  const rough = new Float32Array(S * S);
  let shade = null;

  if (kind === 'scale' || kind === 'hide') {
    const cells = kind === 'hide' ? 7 : 15;
    const sf = scaleField(S, cells, seed * 3 + 1);
    shade = sf.shade;
    for (let i = 0; i < height.length; i++) {
      const s = sf.height[i];
      if (kind === 'hide') {
        const r = ridged(macro[i] * 0.7 + fine[i] * 0.3);
        height[i] = s * 0.72 + r * 0.2 + fine[i] * 0.08;
        rough[i] = 0.7 + s * 0.15 + fine[i] * 0.15;
      } else {
        height[i] = s * 0.78 + fine[i] * 0.16 + macro[i] * 0.06;
        rough[i] = 0.45 + s * 0.35 + fine[i] * 0.1;
      }
    }
  } else if (kind === 'chitin') {
    for (let i = 0; i < height.length; i++) {
      const band = 0.5 + 0.5 * Math.sin((i % S) / S * Math.PI * 8 + macro[i] * 3);
      height[i] = band * 0.55 + fine[i] * 0.3 + macro[i] * 0.15;
      rough[i] = 0.35 + band * 0.3 + fine[i] * 0.1;
    }
  } else {
    for (let i = 0; i < height.length; i++) {
      height[i] = fine[i] * 0.45 + macro[i] * 0.2;
      rough[i] = 0.62 + fine[i] * 0.2;
    }
  }

  const map = fromHeight(height, S, S, (v, x, y) => {
    const i = y * S + x;
    const pore = fine[i];
    const sh = shade ? (shade[i] - 0.5) * 0.18 : 0;
    const lum = 0.6 + v * 0.44 + sh;
    const warm = 1 + (pore - 0.5) * 0.06;
    return [Math.min(1, Math.max(0.2, lum * warm)), Math.min(1, Math.max(0.2, lum)), Math.min(1, Math.max(0.2, lum * (2 - warm)))];
  });

  const result = {
    map,
    normalMap: normalTexture(height, S, S, 2.6),
    roughnessMap: grayTexture(rough, S, S)
  };
  skinCache[key] = result;
  return result;
}

/* ------------------------------------------------------------------ */
/* 地面 / 岩石 / 木头 / 叶片                                            */
/* ------------------------------------------------------------------ */

const cache = {};

export function getGround(kind, seed) {
  kind = kind || 'grass';
  seed = seed || 3;
  const key = 'ground:' + kind + ':' + seed;
  if (cache[key]) return cache[key];
  const S = 256;
  const n1 = fbm(S, S, 16, 4, seed * 17 + 1);
  const n2 = fbm(S, S, 6, 3, seed * 23 + 9);
  const height = new Float32Array(S * S);
  const rough = new Float32Array(S * S);
  const speck = fbm(S, S, 48, 2, seed * 31 + 3);
  const rawBlade = kind === 'grass' ? fbm(S, S, 40, 2, seed * 3 + 7) : null;
  for (let i = 0; i < height.length; i++) {
    if (kind === 'grass') {
      const blade = ridged(rawBlade[i]);
      height[i] = n1[i] * 0.5 + blade * 0.3 + n2[i] * 0.2;
      rough[i] = 0.82 + speck[i] * 0.15;
    } else if (kind === 'sand') {
      height[i] = n2[i] * 0.5 + speck[i] * 0.35 + n1[i] * 0.15;
      rough[i] = 0.78 + speck[i] * 0.2;
    } else {
      height[i] = n1[i] * 0.55 + n2[i] * 0.25 + speck[i] * 0.2;
      rough[i] = 0.7 + speck[i] * 0.25;
    }
  }
  const map = fromHeight(height, S, S, (v) => {
    const lum = 0.72 + v * 0.4;
    return [lum, lum, lum];
  });
  const result = {
    map,
    normalMap: normalTexture(height, S, S, kind === 'grass' ? 2.2 : 1.6),
    roughnessMap: grayTexture(rough, S, S)
  };
  cache[key] = result;
  return result;
}

export function getRock(seed) {
  seed = seed || 2;
  const key = 'rock:' + seed;
  if (cache[key]) return cache[key];
  const S = 256;
  const n1 = fbm(S, S, 9, 4, seed * 29 + 2);
  const cracks = ridged(fbm(S, S, 13, 3, seed * 37 + 8));
  const height = new Float32Array(S * S);
  const rough = new Float32Array(S * S);
  for (let i = 0; i < height.length; i++) {
    height[i] = n1[i] * 0.6 + Math.pow(cracks[i], 2.5) * 0.4;
    rough[i] = 0.82 + n1[i] * 0.15;
  }
  const map = fromHeight(height, S, S, (v, x, y) => {
    const c = 0.68 + v * 0.42;
    return [c * 1.02, c, c * 0.96];
  });
  const result = { map, normalMap: normalTexture(height, S, S, 3.0), roughnessMap: grayTexture(rough, S, S) };
  cache[key] = result;
  return result;
}

export function getWood(seed) {
  seed = seed || 4;
  const key = 'wood:' + seed;
  if (cache[key]) return cache[key];
  const S = 256;
  const warp = fbm(S, S, 6, 3, seed * 11 + 3);
  const height = new Float32Array(S * S);
  const rough = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const grain = 0.5 + 0.5 * Math.sin((x / S) * Math.PI * 22 + warp[i] * 6);
      height[i] = grain * 0.6 + warp[i] * 0.4;
      rough[i] = 0.75 + grain * 0.2;
    }
  }
  const map = fromHeight(height, S, S, (v) => {
    const c = 0.72 + v * 0.36;
    return [c * 1.04, c * 0.94, c * 0.8];
  });
  const result = { map, normalMap: normalTexture(height, S, S, 1.8), roughnessMap: grayTexture(rough, S, S) };
  cache[key] = result;
  return result;
}

export function getLeaf(seed) {
  seed = seed || 6;
  const key = 'leaf:' + seed;
  if (cache[key]) return cache[key];
  const S = 128;
  const veins = fbm(S, S, 10, 2, seed * 19 + 5);
  const height = new Float32Array(S * S);
  const rough = new Float32Array(S * S);
  for (let i = 0; i < height.length; i++) {
    const v = ridged(veins[i]);
    height[i] = v * 0.7 + veins[i] * 0.3;
    rough[i] = 0.55 + veins[i] * 0.25;
  }
  const map = fromHeight(height, S, S, (v) => {
    const c = 0.75 + v * 0.35;
    return [c * 0.92, c, c * 0.86];
  });
  const result = { map, normalMap: normalTexture(height, S, S, 2.0), roughnessMap: grayTexture(rough, S, S) };
  cache[key] = result;
  return result;
}

/* 把一组贴图应用到一个 MeshStandardMaterial 上 */
export function applyMaps(material, maps, repeat) {
  if (!material || !maps) return material;
  const r = repeat || 1;
  for (const k of ['map', 'normalMap', 'roughnessMap']) {
    if (!maps[k]) continue;
    const t = maps[k].clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(r, r);
    t.needsUpdate = true;
    if (k === 'map') t.colorSpace = THREE.SRGBColorSpace;
    material[k] = t;
  }
  material.needsUpdate = true;
  return material;
}
