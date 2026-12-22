import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年');
const read = (p) => readFileSync(join(GAME, p), 'utf8');

describe('章节结尾的 AI 判词', () => {
  it('有占位、有请求、有本地回落', () => {
    const src = read('js/ui/screens.js');
    expect(src).toContain('judgeDraft');
    expect(src).toContain('collectRunRecord');
    expect(src).toContain('localVerdict');
    expect(src).toContain('/api/judge');
  });
  it('判词接口在 judge.js 里按环境切换', () => {
    const src = read('js/game/judge.js');
    expect(src).toContain('judgeEndpoint');
    expect(src).toContain('/api/judge');
  });
});
