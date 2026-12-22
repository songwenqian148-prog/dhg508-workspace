import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年');
const GAME_DATA = join(GAME, 'js', 'data');
const CLAIMS = JSON.parse(readFileSync(join(ROOT, 'data', 'claims.json'), 'utf8'));

// 只统计「真的被加载」的纪元：单章之后，index.html 里只剩 era-3
const HTML = readFileSync(join(GAME, 'index.html'), 'utf8');
const eraFiles = [...HTML.matchAll(/js\/data\/(era-[^"]+\.js)/g)].map((m) => m[1]);
const eraSource = eraFiles.map((f) => readFileSync(join(GAME_DATA, f), 'utf8')).join('\n');

function ids() {
  return [...eraSource.matchAll(/id:\s*'([^']+)'/g)].map((m) => m[1]);
}

describe('史实边界：据 / 推断 / 设', () => {
  it('每个纪元与每件史事都有主张标记', () => {
    const all = ids();
    expect(all.length).toBeGreaterThanOrEqual(4);
    for (const id of all) expect(CLAIMS[id], `缺少主张：${id}`).toBeTruthy();
  });

  it('「据」必须能给到卷次 / 页码 / 期号 / PMID / DOI', () => {
    const bad = [];
    for (const [id, c] of Object.entries(CLAIMS)) {
      if (c.claim !== '据') continue;
      if (!/卷|页|期|p\.\s?\d+|PMID|DOI|月|日/i.test(c.src || '')) bad.push(id);
    }
    expect(bad, '这些「据」没有精确定位：' + bad.join(', ')).toEqual([]);
  });

  it('「推断」必须写清推断了什么', () => {
    const bad = Object.entries(CLAIMS)
      .filter(([, c]) => c.claim === '推断' && (!c.note || c.note.length < 6))
      .map(([id]) => id);
    expect(bad).toEqual([]);
  });

  it('「设」必须说明是设计性布置', () => {
    const bad = Object.entries(CLAIMS)
      .filter(([, c]) => c.claim === '设' && (!c.note || c.note.length < 4))
      .map(([id]) => id);
    expect(bad).toEqual([]);
  });

  it('有据可查的史事在游戏文本里出现对应书名或作者', () => {
    const checks = [
      ['shanxi', /曹树基|崇祯六年/],
      ['beijingPlague', /明史|五行志/],
      ['nineGates', /明史|骆养性/],
      ['jiashen', /明史|崇祯/],
    ];
    for (const [id, re] of checks) {
      const block = eraSource.slice(eraSource.indexOf("id: '" + id + "'"), eraSource.indexOf("id: '" + id + "'") + 900);
      expect(re.test(block), `${id} 文本里没有出处线索`).toBe(true);
    }
  });

  it('纪元边界（cutoff）：只剩一章 1640', () => {
    const years = eraFiles.map((f) => {
      const src = readFileSync(join(GAME_DATA, f), 'utf8');
      const m = src.match(/year:\s*(-?\d{3,4})/);
      return m ? Number(m[1]) : NaN;
    }).sort((a, b) => a - b);
    expect(years).toEqual([1640]);
    for (let i = 1; i < years.length; i++) expect(years[i]).toBeGreaterThan(years[i - 1]);
  });

  it('回归：九门二十万不作为事实，而是三种记法并置', () => {
    if (eraSource.indexOf("id: 'nineGates'") < 0) return; // 换成下宫之难后不再加载
    const i = eraSource.indexOf("id: 'nineGates'");
    const block = eraSource.slice(i, i + 1600);
    const fact = (block.match(/fact:\s*'([^']*)'/) || [])[1] || '';
    expect(fact, '九门二十万不该被写进 fact').not.toContain('二十余万');
    const disputes = (block.match(/src:\s*'/g) || []).length;
    expect(disputes, '应当有三种记法').toBeGreaterThanOrEqual(3);
  });
});
