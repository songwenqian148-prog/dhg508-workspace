import { test, expect } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');            // week-10
const GAME = pathToFileURL(join(ROOT, '..', 'final project', '陋巷纪年', 'index.html')).href;
const SHOTS = join(ROOT, 'artifacts');
mkdirSync(SHOTS, { recursive: true });

test('页面能加载、能开始、无控制台错误', async ({ page }) => {
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));

  await page.goto(GAME + '?era=0&still=0');
  await page.waitForFunction(() => !!(0, eval)('window.__rat && window.__rat.player'), null, { timeout: 20000 });

  const info = await page.evaluate(() => {
    const p = window.__rat.player;
    return { x: Math.round(p.x), z: Math.round(p.z), era: (0, eval)('ERAS[eraIdx].id') };
  });
  expect(info.era).toBe('ming1640');
  expect(errors, '控制台不应有错误：' + errors.join(' | ')).toEqual([]);
  await page.screenshot({ path: join(SHOTS, 'loop3-start.png') });
});

test('支线标记：可接与进行中', async ({ page }) => {
  await page.goto(GAME + '?era=0&still=0');
  await page.waitForFunction(() => !!(0, eval)('window.__rat && window.__rat.player'), null, { timeout: 20000 });

  await page.evaluate(() => (0, eval)('player.x = companion.x + 0.9; player.z = companion.z + 0.9'));
  await page.evaluate(() => (0, eval)('acceptCompanionQuest()'));
  await page.waitForTimeout(600);

  const marker = await page.evaluate(() => {
    const el = document.querySelector('.npcMarker');
    return el ? el.textContent : null;
  });
  expect(marker).toMatch(/？\d\/\d/);
  await page.screenshot({ path: join(SHOTS, 'loop3-quest.png') });
});

test('存档与继续', async ({ page }) => {
  await page.goto(GAME + '?era=0&still=0');
  await page.waitForFunction(() => !!(0, eval)('window.__rat && window.__rat.player'), null, { timeout: 20000 });

  const saved = await page.evaluate(() => !!localStorage.getItem('louxiang_save_v1'));
  expect(saved, '开局应写入存档').toBe(true);

  await page.goto(GAME);
  await expect(page.locator('#continueBtn')).toBeVisible({ timeout: 20000 });
  await page.click('#continueBtn');
  await page.waitForFunction(() => !!(0, eval)('window.__rat && window.__rat.player'), null, { timeout: 20000 });
  const era = await page.evaluate(() => (0, eval)('ERAS[eraIdx].id'));
  expect(era).toBe('ming1640');
  await page.screenshot({ path: join(SHOTS, 'loop3-continue.png') });
});

test('公开链接可访问（网络不可用时跳过）', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  try {
    await page.goto('https://louxiang.louxiang.workers.dev/', { timeout: 25000 });
  } catch (e) {
    test.skip(true, '网络不可用：' + String(e).slice(0, 80));
    return;
  }
  await expect(page.locator('#startBtn')).toBeVisible({ timeout: 20000 });
  expect(errors).toEqual([]);
});
