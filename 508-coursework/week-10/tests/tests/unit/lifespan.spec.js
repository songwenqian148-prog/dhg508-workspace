import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年');
const read = (p) => readFileSync(join(GAME, p), 'utf8');

describe('鼠的寿命：两个冬天', () => {
  it('6 天一年，12 天两年', () => {
    const src = read('js/game/lifespan.js');
    expect(src).toContain('DAYS_PER_YEAR = 6');
    expect(src).toContain('RAT_LIFESPAN_DAYS = 12');
  });

  it('有幼年 / 壮年 / 老年三档，老年慢且饿得快', () => {
    const src = read('js/game/lifespan.js');
    expect(src).toContain("id: 'young'");
    expect(src).toContain("id: 'adult'");
    expect(src).toContain("id: 'old'");
    expect(src).toContain('speed: 0.84');
    expect(src).toContain('hunger: 1.18');
  });

  it('到寿数会自然死亡（die）', () => {
    const src = read('js/game/lifespan.js');
    expect(src).toContain('RAT_LIFESPAN_DAYS');
    expect(src).toContain('die(');
    expect(src).toContain('老死');
  });

  it('接进循环、速度、饥饿与 HUD', () => {
    expect(read('js/game/loop.js')).toContain('updateLifespan');
    expect(read('js/game/player.js')).toContain('ageSpeedMul');
    expect(read('js/game/player-update.js')).toContain('ageHungerMul');
    const hud = read('js/ui/hud.js');
    expect(hud).toContain('wintersSeen');
    expect(hud).toContain('ratStage');
  });

  it('年份变慢：6 天一年', () => {
    expect(read('js/game/state.js')).toContain('DAYS_PER_YEAR');
  });
});
