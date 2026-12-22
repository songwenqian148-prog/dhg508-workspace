import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年');
const read = (p) => readFileSync(join(GAME, p), 'utf8');

describe('举折与起翘', () => {
  it('屋面是两折曲线，而不是一块斜板', () => {
    const house = read('js/core/house-meshes.js');
    expect(house).toContain('举折');
    expect(house).toContain('const P = [');
    expect(house).toContain('for (let seg = 0; seg < 2; seg++)');
  });

  it('檐口比中段低，但比墙顶高（起翘）', () => {
    const house = read('js/core/house-meshes.js');
    const block = house.slice(house.indexOf('const P = ['), house.indexOf('const P = [') + 220);
    // 檐口 y = 0.24（外挑微翘）、中段 rise*0.54、脊 rise
    expect(block).toContain('y: 0.24');
    expect(block).toContain('y: rise * 0.54');
    expect(block).toContain('y: rise');
  });

  it('瓦垄跟着每一折走，并支持绕 Z 旋转（坡面沿 X 的屋顶）', () => {
    const prop = read('js/core/prop-emit.js');
    expect(prop).toMatch(/function pushTile\([^)]*rz/);
    const house = read('js/core/house-meshes.js');
    expect(house).toContain('pushTile(cx + off');
    expect(house).toContain('pushTile(cx + side * (midD');
  });

  it('瓦缝下的屋面板压暗（shade）', () => {
    const house = read('js/core/house-meshes.js');
    expect(house).toContain('function shade(c)');
  });
});
