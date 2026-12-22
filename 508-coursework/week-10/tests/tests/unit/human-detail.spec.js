import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年');
const read = (p) => readFileSync(join(GAME, p), 'utf8');

describe('人物细节与阴影节流', () => {
  it('脸上有颧骨、眉弓、下巴与发顶', () => {
    const human = read('js/models/human.js');
    expect(human).toContain('颧骨');
    expect(human).toContain('眉弓');
    expect(human).toContain('下巴');
    expect(human).toContain('发顶');
  });

  it('手有手指，脚有鞋头与脚踝', () => {
    const human = read('js/models/human.js');
    expect(human).toContain('三根手指与指节');
    expect(human).toContain('鞋头');
    expect(human).toContain('脚踝');
  });

  it('阴影每 3 帧刷新一次', () => {
    const mat = read('js/core/materials.js');
    expect(mat).toContain('shadowMap.autoUpdate = false');
    const loop = read('js/game/loop.js');
    expect(loop).toContain('shadowFrame');
    expect(loop).toContain('needsUpdate = true');
    expect(loop).toContain('% 3');
  });
});
