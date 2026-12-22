import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年');
const read = (p) => readFileSync(join(GAME, p), 'utf8');

describe('碎片与说法（四十年蓝本的原型）', () => {
  it('有碎片表与说法表，且互相引用得上', () => {
    const src = read('js/data/fragments.js');
    expect(src).toContain('const FRAGMENTS');
    expect(src).toContain('const HYPOTHESES');
    const ids = [...src.matchAll(/id: '([hf]\d+)'/g)].map((m) => m[1]);
    expect(ids.filter((i) => i[0] === 'f').length).toBeGreaterThanOrEqual(8);
    expect(ids.filter((i) => i[0] === 'h').length).toBeGreaterThanOrEqual(3);
    // 每块碎片都要有来源与「支持哪种说法」
    expect(src).toContain("from:");
    expect(src).toContain('supports:');
  });

  it('案板：能叼、能看、能显示缺口', () => {
    const src = read('js/game/collect.js');
    expect(src).toContain('function collectFragment');
    expect(src).toContain('function boardHTML');
    expect(src).toContain('还缺');
    expect(src).toContain('function toggleBoard');
  });

  it('游戏里接上了：脚本、G 键、E 优先捡碎片', () => {
    const html = readFileSync(join(GAME, 'index.html'), 'utf8');
    expect(html).toContain('js/data/fragments.js');
    expect(html).toContain('js/game/collect.js');
    expect(html).toContain('id="board"');
    const input = read('js/game/input.js');
    expect(input).toContain('KeyG');
    const pu = read('js/game/player-update.js');
    expect(pu).toContain('nearestFragment');
  });

  it('结尾由证据多少与搭配决定（不是作者给答案）', () => {
    const src = read('js/game/collect.js');
    expect(src).toContain('function chapterEnding');
    expect(src).toContain("id: 'none'");
    expect(src).toContain("id: 'many'");
    const screens = read('js/ui/screens.js');
    expect(screens).toContain('chapterEnding');
  });

});
