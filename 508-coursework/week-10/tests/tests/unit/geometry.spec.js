import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年');
const read = (p) => readFileSync(join(GAME, p), 'utf8');

describe('高级几何：车削、圆角、法线', () => {
  it('车削罐与圆角箱的几何函数存在', () => {
    const geo = read('js/core/geo-advanced.js');
    expect(geo).toContain('function jarGeo');
    expect(geo).toContain('LatheGeometry');
    expect(geo).toContain('function boxySphereGeo');
    expect(geo).toContain('function normalFromCanvas');
  });

  it('罐与圆角箱各自有独立 InstancedMesh', () => {
    const build = read('js/core/build-props.js');
    expect(build).toContain('jarMesh = new THREE.InstancedMesh(jarGeo(16)');
    expect(build).toContain('crateMesh = new THREE.InstancedMesh(boxySphereGeo(');
  });

  it('地面、墙、木、瓦、陶都有法线贴图', () => {
    const mat = read('js/core/materials.js');
    for (const key of ['matGround', 'matWall', 'matProp', 'matRoof', 'matJar']) {
      expect(mat, key + ' 缺法线').toMatch(new RegExp(key + '\\.normalMap'));
    }
  });

  it('罐子材质关闭顶点色（否则实例颜色会乘成黑色）', () => {
    const mat = read('js/core/materials.js');
    const block = mat.slice(mat.indexOf('matJar = new THREE.MeshStandardMaterial'));
    expect(block.slice(0, 220)).toContain('vertexColors: false');
  });

  it('低帧率时关闭法线贴图（回归：性能）', () => {
    const perf = read('js/game/perf.js');
    expect(perf).toContain('m.normalMap = null');
  });
});
