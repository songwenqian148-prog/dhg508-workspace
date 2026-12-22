import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年');
const read = (p) => readFileSync(join(GAME, p), 'utf8');

describe('AI 路人', () => {
  it('有上下文、请求队列与回落', () => {
    const src = read('js/game/npc-ai.js');
    expect(src).toContain('function npcContext');
    expect(src).toContain('function maybeRequestNpcLine');
    expect(src).toContain('function drainNpcQueue');
    expect(src).toContain('function npcLine');
    expect(src).toContain('/api/npc');
  });

  it('上下文包含身份、年份、昼夜、最近的史事', () => {
    const src = read('js/game/npc-ai.js');
    for (const k of ['role', 'year', 'night', 'season', 'recent', 'rat']) expect(src).toContain(k);
  });

  it('反应优先用 AI 台词，再回落静态池', () => {
    const src = read('js/game/reactions.js');
    expect(src).toContain('npcLine(h)');
    expect(src).toContain('maybeRequestNpcLine');
    expect(src).toContain('prof.lines');
  });

  it('接进了页面', () => {
    expect(read('index.html')).toContain('js/game/npc-ai.js');
  });
});
