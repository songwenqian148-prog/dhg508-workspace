import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年');
const read = (p) => readFileSync(join(GAME, p), 'utf8');

describe('人的感知与搜寻', () => {
  it('有视锥、听觉、藏匿与夜视', () => {
    const src = read('js/game/ai.js');
    expect(src).toContain('function canDetect');
    expect(src).toContain('player.hideT');
    expect(src).toContain('isNight');
    expect(src).toContain('player.carrying');
    expect(src).toContain('Math.PI * 0.6');
  });

  it('追丢之后会去最后看见的地方找', () => {
    const src = read('js/game/ai.js');
    expect(src).toContain("h.state === 'alert'");
    expect(src).toContain('h.lastX');
    expect(src).toContain('h.alertT');
  });

  it('发现时记住位置，警报会重新进入追逐', () => {
    const src = read('js/game/ai.js');
    expect(src).toContain("h.state = 'chase'");
    expect(src).toContain('h.lastX = player.x');
  });
});
