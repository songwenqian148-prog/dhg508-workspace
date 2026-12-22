import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年');
const read = (p) => readFileSync(join(GAME, p), 'utf8');

describe('特殊 NPC：与历史有关系的四个人', () => {
  it('四个人各有身份、事件与两句话', () => {
    const src = read('js/game/special-npcs.js');
    for (const n of ['老耿', '周把总', '王嬷嬷', '利神父']) expect(src).toContain(n);
    for (const e of ['nineGates', 'jiashen', 'beijingPlague']) expect(src).toContain(e);
    expect(src).toContain('eventLine');
    expect(src).toContain('idle');
  });

  it('见过对应史事才说那句「历史」的话', () => {
    const src = read('js/game/special-npcs.js');
    expect(src).toContain('witnessed.indexOf(ev)');
    expect(src).toContain('specialSaid');
    expect(src).toContain('recognizedPeople');
  });

  it('接进循环与史册', () => {
    expect(read('js/game/loop.js')).toContain('updateSpecialNpcs');
    expect(read('index.html')).toContain('js/game/special-npcs.js');
    expect(read('js/ui/codex.js')).toContain('recognizedPeopleHTML');
  });
});
