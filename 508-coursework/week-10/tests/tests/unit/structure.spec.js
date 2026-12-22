import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年');
const read = (p) => readFileSync(join(GAME, p), 'utf8');

describe('结构不变量：支线、标记、判词、存档', () => {
  it('六段支线各自定义，且类型齐全', () => {
    const src = read('js/data/outcasts.js');
    const types = [...src.matchAll(/type:\s*'(\w+)'/g)].map((m) => m[1]);
    expect(types.length).toBeGreaterThanOrEqual(6);
    for (const k of ['deliver', 'observe', 'stay', 'hide', 'items']) expect(types).toContain(k);
    expect((src.match(/need:\s*\d+/g) || []).length).toBeGreaterThanOrEqual(6);
  });

  it('支线有可见标记（！ / ？ / ✓）', () => {
    const src = read('js/game/companion.js');
    expect(src).toContain("'！'");
    expect(src).toContain("'？'");
    expect(src).toContain("'✓'");
  });

  it('1958 躲藏支线用 sweepHidden 判定（回归）', () => {
    const rules = read('js/game/era-rules.js');
    const comp = read('js/game/companion.js');
    expect(rules).toContain('sweepHidden');
    expect(comp).toContain('sweepHidden');
  });

  it('判词包含人情（relations）并在面板显示', () => {
    const client = read('js/game/judge.js');
    const server = readFileSync(join(ROOT, '..', 'week-09', 'code', 'judge_server.py'), 'utf8');
    expect(client).toContain('relations');
    expect(server).toContain('relations');
    expect(client).toContain('人情');
  });

  it('存档能从标题页继续', () => {
    const save = read('js/game/save.js');
    expect(save).toContain('SAVE_KEY');
    expect(save).toContain('function continueGame');
    expect(save).toContain('mountContinueButton');
  });

  it('每段一个动词：规则里有六个纪元分支', () => {
    const rules = read('js/game/era-rules.js');
    const branches = (rules.match(/id === '\w+'/g) || []).length;
    expect(branches).toBeGreaterThanOrEqual(6);
    for (const verb of ['夜市', '病', '守夜', '冻', '锣', '馊']) {
      expect(rules).toContain(verb);
    }
  });

  it('AI 有寻路，不再直线撞墙', () => {
    const nav = read('js/game/nav.js');
    expect(nav).toContain('function navPath');
    expect(nav).toContain('BFS');
    const st = read('js/game/state.js');
    expect(st).toContain('navNext');
    expect(st).toContain('stuckT');
  });
});
