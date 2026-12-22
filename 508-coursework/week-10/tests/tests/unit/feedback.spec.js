import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年');
const read = (p) => readFileSync(join(GAME, p), 'utf8');
const feedback = JSON.parse(readFileSync(join(ROOT, 'feedback', 'feedback.json'), 'utf8'));

describe('Loop 4 · 反馈与回归锁', () => {
  it('两位朋友的反馈槽位存在', () => {
    expect(feedback.game).toContain('louxiang');
    expect(feedback.friends.length).toBeGreaterThanOrEqual(2);
  });

  it('每条反馈都标明是否逐字记录（避免把转述当原话）', () => {
    for (const f of feedback.friends) {
      expect(typeof f.verbatim, `${f.id} 缺少 verbatim 标记`).toBe('boolean');
    }
  });

  it('填了原话的反馈，必须有修复与回归测试，且指向本套测试', () => {
    for (const f of feedback.friends) {
      if (!f.raw || !f.raw.trim()) continue;
      expect(f.fix, `${f.id} 缺少修复说明`).toBeTruthy();
      expect(f.regression_test, `${f.id} 缺少回归测试说明`).toBeTruthy();
      expect(f.regression_test, `${f.id} 的回归测试应指向某个 .spec.js`).toMatch(/\.spec\.js/);
    }
  });

  it('两条已填反馈分别对应性能与 AI', () => {
    const cats = feedback.friends.map((f) => f.category);
    expect(cats).toContain('性能');
    expect(cats).toContain('AI');
    expect(cats).toContain('猫 AI');
  });

  // 以下两条来自此前的真实反馈，作为"已修复"的回归锁
  it('回归：掉帧 → 自适应分辨率与低帧降级仍在', () => {
    const perf = read('js/game/perf.js');
    expect(perf).toContain('perfApplyScale');
    expect(perf).toContain('lowTier');
    const mat = read('js/core/materials.js');
    expect(mat).toMatch(/setPixelRatio\(Math\.min\(window\.devicePixelRatio,\s*1\.25\)\)/);
  });

  it('回归：人物撞墙 → BFS 寻路与卡住检测仍在', () => {
    const nav = read('js/game/nav.js');
    const state = read('js/game/state.js');
    expect(nav).toContain('function navPath');
    expect(state).toContain('navNext');
    expect(state).toContain('stuckT');
  });
});
