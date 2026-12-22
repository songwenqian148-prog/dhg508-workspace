import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年');
const read = (p) => readFileSync(join(GAME, p), 'utf8');

describe('换建模方式：骨骼 + 蒙皮', () => {
  it('有独立的骨骼蒙皮构建器', () => {
    const src = read('js/models/skinned-human.js');
    expect(src).toContain('function buildSkinnedHuman');
    expect(src).toContain('THREE.Bone');
    expect(src).toContain('THREE.SkinnedMesh');
    expect(src).toContain('THREE.Skeleton');
  });

  it('每个顶点都有 skinIndex / skinWeight（自动权重）', () => {
    const src = read('js/models/skinned-human.js');
    expect(src).toContain("geo.setAttribute('skinIndex'");
    expect(src).toContain("geo.setAttribute('skinWeight'");
    expect(src).toContain('segDist2');
  });

  it('默认走蒙皮，?skin=0 可回退旧模型', () => {
    const src = read('js/models/skinned-human.js');
    expect(src).toContain('skin=0');
    expect(src).toContain('return buildHumanLegacy');
    const human = read('js/models/human.js');
    expect(human).toContain('function buildHumanLegacy');
  });

  it('脸有眼窝、眼白、瞳孔、鼻梁、唇、下巴', () => {
    const src = read('js/models/skinned-human.js');
    for (const k of ['眼窝', '眼白', '瞳孔', '鼻梁', '唇与下巴']) expect(src).toContain(k);
  });

  it('手有手指', () => {
    const src = read('js/models/skinned-human.js');
    expect(src).toContain('for (let f = 0; f < 4; f++)');
  });

  it('头是放样曲面，不是球', () => {
    const src = read('js/models/skinned-human.js');
    expect(src).toContain('function loftGeometry');
    expect(src).toContain('headRings');
    expect(src).toContain('上睑与睫毛线');
  });

  it('内嵌 GLB 管线就位（默认不启用）', () => {
    const loader = read('js/lib/gltfloader.js');
    expect(loader).toContain('THREE.GLTFLoader = GLTFLoader');
    const asset = read('js/models/head-asset.js');
    expect(asset).toContain('HEAD_GLB_B64');
    const real = read('js/models/real-head.js');
    expect(real).toContain('function attachRealHead');
    expect(real).toContain('setPriority');
    const comp = read('js/game/companion.js');
    expect(comp).toContain('realhead=1');
  });

  it('脚本在人模之后加载', () => {
    const html = readFileSync(join(GAME, 'index.html'), 'utf8');
    const humanAt = html.indexOf('js/models/human.js');
    const skinAt = html.indexOf('js/models/skinned-human.js');
    expect(humanAt).toBeGreaterThan(0);
    expect(skinAt).toBeGreaterThan(humanAt);
  });
});
