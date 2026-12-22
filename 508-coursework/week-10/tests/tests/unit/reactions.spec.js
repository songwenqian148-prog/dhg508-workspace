import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年');
const read = (p) => readFileSync(join(GAME, p), 'utf8');

describe('人见鼠的反应', () => {
  it('分身份台词，且有兜底', () => {
    const src = read('js/game/reactions.js');
    for (const k of ['officer', 'soldier', 'porter', 'plague', 'watchman', 'monk', 'doctor', '_default']) {
      expect(src).toContain(k + ':');
    }
    expect(src).toContain('function makeReactionProfile');
    expect(src).toContain('function updateReactions');
  });

  it('会喊话、会追、会叫附近的人', () => {
    const src = read('js/game/reactions.js');
    expect(src).toContain('humanBubble');
    expect(src).toContain("h.state = 'chase'");
    expect(src).toContain('6');
    expect(src).toContain('player.hideT');
  });

  it('接进了主循环与页面', () => {
    expect(read('index.html')).toContain('js/game/reactions.js');
    expect(read('js/game/loop.js')).toContain('updateReactions');
  });

  it('有对应的依据文档', () => {
    const doc = readFileSync(join(ROOT, '..', 'week-09', 'research', 'human-rat-reactions.md'), 'utf8');
    expect(doc).toContain('师道南');
    expect(doc).toContain('鼠王');
  });

  it('每个人有自己的反应档案（台词 + 方式）', () => {
    const src = read('js/game/reactions.js');
    expect(src).toContain('PERSONAL_LINES');
    expect(src).toContain('REACTION_MODES');
    expect(src).toContain('function makeReactionProfile');
    expect(src).toContain('function profileOf');
    for (const m of ['chase', 'freeze', 'call', 'flee']) expect(src).toContain(m);
  });

  it('人对猫、人对人也有反应', () => {
    const src = read('js/game/reactions.js');
    expect(src).toContain('CAT_LINES');
    expect(src).toContain('HUMAN_LINES');
    expect(src).toContain('h.catCd');
    expect(src).toContain('h.talkCd');
    expect(src).toContain('cats');
  });

  it('年份会渗进人的闲话：城破/棺材/瘟', () => {
    const src = read('js/game/reactions.js');
    expect(src).toContain('function yearChatter');
    expect(src).toContain('城破了');
    expect(src).toContain('棺材不够用了');
  });
});
