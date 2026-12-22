import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年');
const read = (p) => readFileSync(join(GAME, p), 'utf8');

describe('屋顶：瓦垄、封檐板、椽子', () => {
  it('有半圆筒瓦的几何与独立材质', () => {
    const roof = read('js/core/roof-detail.js');
    expect(roof).toContain('function tileGeo');
    expect(roof).toContain('CylinderGeometry');
    const mat = read('js/core/materials.js');
    expect(mat).toContain('matTile = new THREE.MeshStandardMaterial');
    // 瓦垄没有顶点色属性，必须关掉 vertexColors（第三次踩同一个坑）
    const block = mat.slice(mat.indexOf('matTile = new THREE.MeshStandardMaterial'));
    expect(block.slice(0, 200)).toContain('vertexColors: false');
  });

  it('每个屋顶都生成瓦垄、封檐板与椽子', () => {
    const house = read('js/core/house-meshes.js');
    expect(house).toContain('pushTile(');
    expect(house).toContain('封檐板');
    expect(house).toContain('椽子');
    const count = (house.match(/pushTile\(/g) || []).length;
    expect(count).toBeGreaterThanOrEqual(2);
  });

  it('瓦垄走独立 InstancedMesh', () => {
    const build = read('js/core/build-props.js');
    expect(build).toContain('tileMesh = new THREE.InstancedMesh(tileGeo(6), matTile');
    expect(build).toContain('tileList = [];');
  });
});
