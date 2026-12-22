import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年');
const read = (p) => readFileSync(join(GAME, p), 'utf8');

describe('板瓦 + 筒瓦、瓦当、翼角、脊兽', () => {
  it('板瓦有独立的 InstancedMesh（和筒瓦同材质）', () => {
    const build = read('js/core/build-props.js');
    expect(build).toContain('panMesh = new THREE.InstancedMesh(boxGeo, matTile');
    const prop = read('js/core/prop-emit.js');
    expect(prop).toContain('function pushPan');
  });

  it('筒瓦与板瓦交替（cover 判断）', () => {
    const house = read('js/core/house-meshes.js');
    expect(house).toContain('const cover = (t % 2) === 0;');
    expect(house).toContain('pushTile(');
    expect(house).toContain('pushPan(');
  });

  it('檐口有瓦当', () => {
    const house = read('js/core/house-meshes.js');
    expect(house).toContain('瓦当');
    expect(house).toContain('seg === 0 && cover');
  });

  it('四角起翘与脊兽存在', () => {
    const house = read('js/core/house-meshes.js');
    expect(house).toContain('翼角');
    expect(house).toContain('脊兽');
    expect(house).toContain('for (let sx = -1; sx <= 1; sx += 2)');
  });
});
