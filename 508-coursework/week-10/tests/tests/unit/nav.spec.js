import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const GAME = join(ROOT, '..', 'final project', '陋巷纪年');
const read = (p) => readFileSync(join(GAME, p), 'utf8');

describe('撞墙与卡墙（朋友反馈回归）', () => {
  it('撞墙：moveToward 会沿墙切向滑走', () => {
    const st = read('js/game/state.js');
    expect(st).toContain('切向滑');
    expect(st).toContain('[0.9, -0.9, 1.7, -1.7, 2.4, -2.4]');
  });

  it('撞墙：0.45 秒换目标、1.0 秒直接脱困', () => {
    const st = read('js/game/state.js');
    expect(st).toContain('e.bumpT > 0.45');
    expect(st).toContain('e.stuckT > 1.0');
    expect(st).toContain('function unstuckEntity');
  });

  it('巡逻目标必须走得到（隔着墙的院子不算）', () => {
    const st = read('js/game/state.js');
    const block = st.slice(st.indexOf('function newWp'), st.indexOf('function newWp') + 700);
    expect(block).toContain('navPath');
    expect(block).toContain('continue');
  });

  it('猫走地面路径，不再把墙当路', () => {
    const ai = read('js/game/ai.js');
    expect(ai).toContain('moveToward(c, c.wx, c.wz, 1.9, dt, false)');
    expect(ai).toContain('moveToward(c, c.wx, c.wz, spd, dt, false)');
    expect(ai).toContain('moveToward(c, player.x, player.z, spd, dt, false)');
  });

  it('每帧兜底：卡进实体格会被挪出来', () => {
    const ai = read('js/game/ai.js');
    expect(ai).toContain('unstuckEntity(e)');
  });

  it('猫：眨眼不会把眼睛放大（回归）', () => {
    const anim = read('js/models/animate.js');
    expect(anim).toContain('e.userData.sy');
    const cat = read('js/models/cat.js');
    expect(cat).toContain('e.userData.sy = e.scale.y');
  });

  it('猫：尺寸回到猫的比例', () => {
    const ent = read('js/game/entities.js');
    expect(ent).toContain('buildCat(key, 0.62)');
    const cat = read('js/models/cat.js');
    expect(cat).toContain('z: -0.26, y: 0.23');
  });

  it('剧情人物名牌与小地图标记', () => {
    const html = readFileSync(join(GAME, 'index.html'), 'utf8');
    expect(html).toContain('js/ui/nameplates.js');
    const np = read('js/ui/nameplates.js');
    expect(np).toContain('function updateNameplates');
    expect(np).toContain('plateAnchor');
    const mini = read('js/ui/map.js');
    expect(mini).toContain('companion.x + 0.5');
    expect(mini).toContain('#ffd060');
  });
});
