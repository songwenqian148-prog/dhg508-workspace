import { TAU, rand, clamp, lerp, dist, choice } from '../core/utils.js';
import { computeStats, organTotal, addTrait } from '../core/state.js';
import { SPECIES } from '../data/species.js';
import { CELL_ERAS } from '../data/stages.js';
import { PARTS, canUnlock, meetsRequires } from '../data/parts.js';
import { wonderFor } from '../data/wonders.js';
import { loadSprites, drawSprite, getSprite } from '../render/sprites.js';

const SPECIES_SPRITE = {
  microbe: { id: 'germ2', anim: 2, speed: 6, k: 3.0 },
  phage: { id: 'germ5', anim: 2, speed: 6, k: 3.0 },
  trilobite: { id: 'enf', frame: 4, k: 2.6 },
  sponge: { id: 'enf', frame: 10, anim: 2, animBase: 10, speed: 3, k: 2.8 },
  anomalo: { id: 'squid', anim: 8, speed: 10, k: 2.3 },
  ammonite: { id: 'shells', frame: 2, k: 2.6 },
  armorfish: { id: 'ef', frame: 22, anim: 2, animBase: 22, speed: 6, k: 2.4 },
  placoderm: { id: 'fishGreyLong', k: 2.7 }
};

const DECOR_SET = [
  { id: 'weeds', k: 1.0, bg: false, weight: 3 },
  { id: 'seaweedA', k: 1.0, bg: false, weight: 2 },
  { id: 'seaweedB', k: 1.0, bg: false, weight: 1 },
  { id: 'seaweedPink', k: 1.0, bg: false, weight: 1 },
  { id: 'srocks', k: 1.0, bg: false, weight: 2 },
  { id: 'rockA', k: 1.0, bg: false, weight: 1 },
  { id: 'bgSeaweedA', k: 1.7, bg: true, weight: 3 },
  { id: 'bgSeaweedB', k: 1.7, bg: true, weight: 2 },
  { id: 'bgRockA', k: 1.5, bg: true, weight: 2 }
];

function spriteFrameFor(map, t) {
  if (map.anim) return (map.animBase || 0) + (Math.floor(t * (map.speed || 6)) % map.anim);
  return map.frame || 0;
}


export class CellStage {
  constructor(app) {
    this.app = app;
    this.canvas = document.getElementById('cellCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.era = 0;
    this.enemies = [];
    this.foods = [];
    this.particles = [];
    this.floaters = [];
    this.decor = [];
    this.motes = [];
    this.vents = [];
    this.orbs = [];
    this.npc = null;
    this.portal = null;
    this.cam = { x: 0, y: 0 };
    this.time = 0;
    this.player = null;
    this.world = { w: 2600, h: 1800 };
    this.running = false;
    this.tipTimer = 0;
  }

  start() {
    this.app.hud.show('细胞期');
    document.getElementById('cellCanvas').classList.remove('hidden');
    document.getElementById('gl').classList.add('hidden');
    this.resize();
    this.app.state.stage = 'cell';
    this.era = this.app.state.era || 0;
    loadSprites().catch(() => {});
    this.loadEra(this.era);
    this.running = true;
  }

  stop() {
    this.running = false;
  }

  onResize() { this.resize(); }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.VW = window.innerWidth;
    this.VH = window.innerHeight;
    this.canvas.width = Math.floor(this.VW * dpr);
    this.canvas.height = Math.floor(this.VH * dpr);
    this.canvas.style.width = this.VW + 'px';
    this.canvas.style.height = this.VH + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  loadEra(i) {
    const app = this.app;
    this.era = i;
    const e = CELL_ERAS[i];
    this.causticColor = e.accent;
    this.caustic = null;
    app.state.era = i;
    this.world = { w: e.world.w, h: e.world.h };
    const st = app.state;
    this.player = {
      x: this.world.w / 2, y: this.world.h / 2, vx: 0, vy: 0, r: 11,
      hp: 100, maxHp: 100, organs: st.parts, dna: st.dna,
      hurt: 0, invuln: 1.5, t: 0, dashT: 0, dashCd: 0, dashDx: 1, dashDy: 0, s: {}
    };
    this.recompute();
    this.player.hp = this.player.maxHp;
    this.enemies = [];
    this.foods = [];
    this.particles = [];
    this.floaters = [];
    this.decor = [];
    this.motes = [];
    this.vents = [];
    this.orbs = [];
    this.portal = null;
    for (let k = 0; k < e.food.n; k++) this.spawnFood();
    for (const [id, n] of e.spawns) for (let k = 0; k < n; k++) this.spawnEnemy(id, true);
    this.makeMotes();
    this.makeDecor();
    this.makeVents();
    for (let k = 0; k < 3; k++) this.spawnOrb();
    this.npc = { x: this.world.w * 0.5, y: this.world.h * 0.26, name: wonderFor(e).name, r: 16, t: 0, cd: 0, first: true };
    this.wonder = wonderFor(e);
    app.screens.showIntro(e, () => this.beginPlay(e));
  }

  beginPlay(e) {}

  recompute() {
    const p = this.player;
    p.s = computeStats(this.app.state.parts, this.app.state.traits);
    p.maxHp = p.s.maxHp;
    p.r = 11 + organTotal(this.app.state.parts) * 1.15;
    p.hp = Math.min(p.hp, p.maxHp);
  }

  spawnFood() {
    const e = CELL_ERAS[this.era].food;
    this.foods.push({ x: rand(60, this.world.w - 60), y: rand(60, this.world.h - 60), r: e.r, color: e.color, dna: e.dna, t: rand(0, TAU), dead: false });
  }

  spawnEnemy(id, initial) {
    const sp = SPECIES[id];
    let x, y, tries = 0;
    do {
      x = rand(80, this.world.w - 80);
      y = rand(80, this.world.h - 80);
      tries++;
    } while (!initial && tries < 20 && dist(x, y, this.player.x, this.player.y) < 600);
    this.enemies.push({
      id, sp, x, y, vx: 0, vy: 0, r: sp.r, hp: sp.hp, maxHp: sp.hp,
      hurt: 0, t: rand(0, 10), wt: 0, wx: 1, wy: 0, dead: false, respawn: 0,
      aggro: 340 + sp.r * 6
    });
  }

  makeMotes() {
    this.motes = [];
    const e = CELL_ERAS[this.era];
    for (let i = 0; i < 150; i++) {
      this.motes.push({ x: rand(0, this.VW + 200), y: rand(0, this.VH + 200), r: rand(0.6, 2.4), vx: rand(-14, 14), vy: rand(-22, -4), a: rand(0.08, 0.4), c: e.accent });
    }
  }

  makeDecor() {
    this.decor = [];
    const n = Math.floor(this.world.w * this.world.h / 82000);
    const pool = [];
    for (const d of DECOR_SET) for (let i = 0; i < d.weight; i++) pool.push(d);
    for (let i = 0; i < n; i++) {
      const def = pool[Math.floor(Math.random() * pool.length)];
      const spr = getSprite(def.id);
      this.decor.push({
        x: rand(0, this.world.w), y: rand(0, this.world.h), t: rand(0, TAU), s: rand(0.6, 1.5),
        id: def.id, bg: def.bg, k: def.k,
        frame: spr ? Math.floor(Math.random() * spr.frames) : 0,
        flip: Math.random() < 0.5
      });
    }
    this.decor.sort((a, b) => (a.bg ? 0 : 1) - (b.bg ? 0 : 1));
  }

  makeVents() {
    this.vents = [];
    const n = 3;
    for (let i = 0; i < n; i++) {
      let x, y, tries = 0;
      do {
        x = rand(160, this.world.w - 160);
        y = rand(160, this.world.h - 160);
        tries++;
      } while (tries < 30 && dist(x, y, this.world.w / 2, this.world.h / 2) < 420);
      this.vents.push({ x, y, r: 78, t: rand(0, 5), cycle: rand(4.5, 6.5), erupt: 0 });
    }
  }

  spawnOrb() {
    const a = rand(0, TAU), d = rand(280, 700);
    const x = clamp(this.player.x + Math.cos(a) * d, 80, this.world.w - 80);
    const y = clamp(this.player.y + Math.sin(a) * d, 80, this.world.h - 80);
    this.orbs.push({ x, y, r: 9, t: rand(0, TAU), dead: false, color: '#c9a8ff' });
  }

  burst(x, y, color, n, spd, size) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU), v = rand(spd * 0.3, spd);
      this.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.3, 0.8), max: 0.8, r: rand(1.5, size || 3.5), color, g: rand(-20, 30) });
    }
  }

  floatText(x, y, text, color) {
    this.floaters.push({ x, y, text, color, life: 1.1, max: 1.1, vy: -42 });
  }

  gainDna(n, x, y) {
    this.app.state.dna += n;
    this.app.state.totalDna += n;
    this.floatText(x, y - 12, '+' + n + ' DNA', '#8ff0c0');
  }

  onPress(k) {
    if (!this.running) return;
    const app = this.app;
    if (app.screens.introOpen()) return;
    if (app.interact.active) return;
    if (app.screens.evolveOpen()) {
      if (k === 'tab' || k === 'escape') app.screens.closeEvolve();
      return;
    }
    if (k === 'space' && this.player.dashCd <= 0 && this.player.dashT <= 0) {
      this.player.dashT = 0.17;
      this.player.dashCd = this.player.s.dashCd;
      app.audio.tone(520, 0.14, 'square', 0.03);
    }
    if (k === 'e') {
      if (this.npc && dist(this.npc.x, this.npc.y, this.player.x, this.player.y) < this.player.r + this.npc.r + 60) this.interactWonder();
    }
    if (k === 'tab' || k === 'escape') app.openEvolve();
  }

  interactWonder() {
    if (this.app.interact.active) return;
    if (this.npc.cd > 0) { this.app.hud.showTip('奇观正在恢复… 还需 ' + Math.ceil(this.npc.cd) + ' 秒', false); return; }
    this.app.interact.open(this.wonder, (a) => this.applyWonder(a));
  }

  applyWonder(a) {
    const st = this.app.state;
    addTrait(st, a.trait, 3);
    if (a.effect === 'mutation') this.grantMutation(this.npc.x, this.npc.y);
    else if (a.effect === 'dna') this.gainDna(a.amount || 5, this.npc.x, this.npc.y);
    else if (a.effect === 'heal') {
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + this.player.maxHp * 0.5);
      this.floatText(this.npc.x, this.npc.y - 20, '生命恢复', '#8ff0c0');
    }
    this.npc.cd = 14;
    this.burst(this.npc.x, this.npc.y, this.wonder.color, 22, 190, 3);
    this.app.audio.up();
    this.syncTraits();
    this.app.save();
  }

  syncTraits() {
    this.app.hud.setTraits(this.app.state.traits);
    this.recompute();
  }

  refreshStats() {
    if (!this.player) return;
    this.recompute();
    this.app.hud.setTraits(this.app.state.traits);
  }

  update(dt) {
    if (!this.running) return;
    if (this.app.transition.playing) return;
    this.time += dt;
    const m = this.motes;
    for (let i = 0; i < m.length; i++) {
      m[i].x += m[i].vx * dt;
      m[i].y += m[i].vy * dt;
      if (m[i].y < -50) { m[i].y = this.VH + 50; m[i].x = rand(0, this.VW + 200); }
      if (m[i].x < -50) m[i].x = this.VW + 50;
      if (m[i].x > this.VW + 250) m[i].x = -50;
    }
    this.updateParticles(dt);
    if (this.app.interact.active || this.app.screens.evolveOpen() || this.app.screens.introOpen()) return;
    this.updatePlay(dt);
  }

  updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= (1 - 2.2 * dt);
      p.vy = p.vy * (1 - 2.2 * dt) + p.g * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let j = this.floaters.length - 1; j >= 0; j--) {
      const f = this.floaters[j];
      f.y += f.vy * dt; f.vy *= (1 - 1.4 * dt); f.life -= dt;
      if (f.life <= 0) this.floaters.splice(j, 1);
    }
  }

  updatePlay(dt) {
    const p = this.player;
    p.t += dt;
    p.hurt = Math.max(0, p.hurt - dt);
    p.invuln = Math.max(0, p.invuln - dt);
    p.dashCd = Math.max(0, p.dashCd - dt);
    p.hp = Math.min(p.maxHp, p.hp + p.s.regen * dt);

    const ax = this.app.input.axis();
    let dx = ax.x, dy = ax.y;
    const inp = this.app.input;
    if (inp.mouseDown) {
      const wx = inp.mouseX + this.cam.x, wy = inp.mouseY + this.cam.y;
      const md = dist(p.x, p.y, wx, wy);
      if (md > p.r + 6) { dx = (wx - p.x) / md; dy = (wy - p.y) / md; }
    }
    const len = Math.hypot(dx, dy);
    if (len > 0.01) { dx /= len; dy /= len; p.dashDx = dx; p.dashDy = dy; }

    if (p.dashT > 0) {
      p.dashT -= dt;
      p.vx = p.dashDx * p.s.dashPow;
      p.vy = p.dashDy * p.s.dashPow;
      if (Math.random() < dt * 40) this.burst(p.x, p.y, CELL_ERAS[this.era].accent, 1, 60, 2);
    } else {
      const k = 1 - Math.exp(-9 * dt);
      p.vx = lerp(p.vx, dx * p.s.speed, k);
      p.vy = lerp(p.vy, dy * p.s.speed, k);
    }
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.x = clamp(p.x, p.r, this.world.w - p.r);
    p.y = clamp(p.y, p.r, this.world.h - p.r);

    for (const e of this.enemies) {
      if (e.dead) {
        e.respawn -= dt;
        if (e.respawn <= 0) { e.dead = false; this.resetEnemy(e); }
        continue;
      }
      this.updateEnemy(e, dt);
    }
    this.separate();
    this.collide(dt);

    const fc = CELL_ERAS[this.era].food;
    for (const f of this.foods) {
      f.t += dt;
      if (f.dead) continue;
      if (dist(f.x, f.y, p.x, p.y) < p.r + f.r + 2) {
        f.dead = true;
        this.gainDna(f.dna, f.x, f.y);
        this.app.state.stats.ate++;
        this.burst(f.x, f.y, f.color, 6, 90, 3);
        this.app.audio.eat();
      }
    }
    for (let fj = this.foods.length - 1; fj >= 0; fj--) if (this.foods[fj].dead) this.foods.splice(fj, 1);
    if (this.foods.length < fc.n && Math.random() < dt * 3) this.spawnFood();

    this.npc.t += dt;
    if (this.npc.cd > 0) this.npc.cd -= dt;
    this.updateVents(dt);
    this.updateOrbs(dt);

    const req = CELL_ERAS[this.era].req;
    if (!this.portal && organTotal(this.app.state.parts) >= req) this.spawnPortal();
    if (this.portal) {
      this.portal.t += dt;
      if (dist(this.portal.x, this.portal.y, p.x, p.y) < p.r + this.portal.r) {
        this.app.audio.open();
        this.burst(this.portal.x, this.portal.y, CELL_ERAS[this.era].accent, 40, 220, 4);
        this.nextEra();
      }
    }
  }

  updateVents(dt) {
    const p = this.player;
    for (const v of this.vents) {
      v.t += dt;
      if (v.erupt > 0) v.erupt -= dt;
      if (v.t >= v.cycle) {
        v.t = 0;
        v.erupt = 1.2;
        this.burst(v.x, v.y, '#ffb060', 26, 220, 4);
        this.app.audio.hit();
      }
      if (v.erupt <= 0) continue;
      if (dist(v.x, v.y, p.x, p.y) < v.r && p.invuln <= 0) {
        p.hp -= 12 * dt;
        p.hurt = 0.1;
        if (Math.random() < dt * 8) this.app.audio.hit();
        if (p.hp <= 0) this.killPlayer();
      }
      for (const e of this.enemies) {
        if (e.dead) continue;
        if (dist(v.x, v.y, e.x, e.y) < v.r) {
          e.hp -= 14 * dt;
          e.hurt = 0.1;
          if (e.hp <= 0) this.killEnemy(e);
        }
      }
    }
  }

  updateOrbs(dt) {
    const p = this.player;
    for (const o of this.orbs) {
      if (o.dead) continue;
      o.t += dt;
      if (dist(o.x, o.y, p.x, p.y) < p.r + o.r + 4) {
        o.dead = true;
        this.grantMutation(o.x, o.y);
        this.burst(o.x, o.y, o.color, 18, 160, 3);
      }
    }
    for (let i = this.orbs.length - 1; i >= 0; i--) if (this.orbs[i].dead) this.orbs.splice(i, 1);
    if (this.orbs.length < 2 && Math.random() < dt * 0.4) this.spawnOrb();
  }

  grantMutation(x, y) {
    const st = this.app.state;
    const cand = PARTS.filter((o) => canUnlock(o, st.stage) && o.requires && meetsRequires(o, st.parts) && (st.parts[o.id] || 0) < o.max);
    if (cand.length) {
      const o = choice(cand);
      st.parts[o.id] = (st.parts[o.id] || 0) + 1;
      this.recompute();
      this.floatText(x, y - 14, '基因光球：' + o.name + ' Lv+' + st.parts[o.id], '#d8b0ff');
      this.app.audio.up();
      this.app.toast('基因光球：免费进化 ' + o.name);
    } else {
      this.gainDna(6, x, y);
    }
    this.app.save();
  }

  nextEra() {
    if (this.era >= CELL_ERAS.length - 1) {
      this.app.advanceStage('creature');
      return;
    }
    const info = CELL_ERAS[this.era + 1];
    this.app.transition.play(info).then(() => {
      if (this.running) this.loadEra(this.era + 1);
    });
  }

  resetEnemy(e) {
    e.hp = e.maxHp;
    e.x = rand(80, this.world.w - 80);
    e.y = rand(80, this.world.h - 80);
    e.vx = 0; e.vy = 0; e.hurt = 0;
    let tries = 0;
    while (dist(e.x, e.y, this.player.x, this.player.y) < 550 && tries++ < 30) {
      e.x = rand(80, this.world.w - 80);
      e.y = rand(80, this.world.h - 80);
    }
  }

  updateEnemy(e, dt) {
    e.t += dt;
    e.hurt = Math.max(0, e.hurt - dt);
    const d = dist(e.x, e.y, this.player.x, this.player.y) || 1;
    const eatScale = this.player.s.eatScale || 1.08;
    const playerBigger = this.player.r > e.r * eatScale;
    const enemyBigger = e.r > this.player.r * 1.08;
    let tx = 0, ty = 0, chase = false;
    if (e.sp.ai === 'hunter') {
      if (d < e.aggro) {
        if (enemyBigger) { tx = (this.player.x - e.x) / d; ty = (this.player.y - e.y) / d; chase = true; }
        else if (playerBigger) { tx = -(this.player.x - e.x) / d; ty = -(this.player.y - e.y) / d; chase = true; }
      }
    } else if (e.sp.ai === 'flee') {
      if (d < 240 && playerBigger) { tx = -(this.player.x - e.x) / d; ty = -(this.player.y - e.y) / d; chase = true; }
    }
    if (!chase) {
      e.wt -= dt;
      if (e.wt <= 0) { e.wt = rand(1.2, 3.4); const a = rand(0, TAU); e.wx = Math.cos(a); e.wy = Math.sin(a); }
      tx = e.wx; ty = e.wy;
    }
    const sp = e.sp.speed * (chase ? 1 : 0.55);
    const k = 1 - Math.exp(-4 * dt);
    e.vx = lerp(e.vx, tx * sp, k);
    e.vy = lerp(e.vy, ty * sp, k);
    e.x += e.vx * dt; e.y += e.vy * dt;
    if (e.x < e.r || e.x > this.world.w - e.r) { e.wx *= -1; e.vx *= -0.5; }
    if (e.y < e.r || e.y > this.world.h - e.r) { e.wy *= -1; e.vy *= -0.5; }
    e.x = clamp(e.x, e.r, this.world.w - e.r);
    e.y = clamp(e.y, e.r, this.world.h - e.r);
  }

  separate() {
    const en = this.enemies;
    for (let i = 0; i < en.length; i++) {
      const a = en[i];
      if (a.dead) continue;
      for (let j = i + 1; j < en.length; j++) {
        const b = en[j];
        if (b.dead) continue;
        const dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        const rr = a.r + b.r;
        if (d < rr && d > 0.01) {
          const push = (rr - d) * 0.5;
          const nx = dx / d, ny = dy / d;
          a.x -= nx * push; a.y -= ny * push;
          b.x += nx * push; b.y += ny * push;
        }
      }
    }
  }

  collide(dt) {
    const p = this.player;
    for (const e of this.enemies) {
      if (e.dead) continue;
      const d = dist(e.x, e.y, p.x, p.y) || 1;
      const rr = p.r + e.r;
      if (d >= rr) continue;
      const nx = (p.x - e.x) / d, ny = (p.y - e.y) / d;
      if (p.r > e.r * (p.s.eatScale || 1.08)) {
        e.hp -= p.s.atk * 2.0 * p.s.attackSpeed * dt;
        e.hurt = 0.12;
        e.x -= nx * (60 + p.s.knockback * 40) * dt; e.y -= ny * (60 + p.s.knockback * 40) * dt;
        if (Math.random() < dt * 16) this.burst(e.x, e.y, e.sp.color, 1, 70, 2.5);
        if (Math.random() < dt * 3) this.app.audio.hit();
        if (e.hp <= 0) this.killEnemy(e);
      } else if (e.r > p.r * 1.08) {
        if (p.invuln <= 0) {
          p.hp -= Math.max(1.2, e.sp.atk * 1.7 - p.s.armor * 1.5) * dt;
          p.hurt = 0.12;
          p.x += nx * 45 * dt; p.y += ny * 45 * dt;
          if (p.s.thorns > 0) {
            e.hp -= p.s.thorns * dt;
            e.hurt = 0.12;
            if (e.hp <= 0) this.killEnemy(e);
          }
          if (Math.random() < dt * 9) this.app.audio.hit();
          if (p.hp <= 0) this.killPlayer();
        }
      } else {
        const push = (rr - d) * 0.5;
        p.x += nx * push; p.y += ny * push;
        e.x -= nx * push; e.y -= ny * push;
      }
    }
  }

  killEnemy(e) {
    e.dead = true;
    e.respawn = rand(4, 9);
    this.app.state.stats.kills++;
    addTrait(this.app.state, 'aggression', 1.2);
    this.syncTraits();
    this.gainDna(e.sp.dna, e.x, e.y);
    this.burst(e.x, e.y, e.sp.color, 22, 180, 4);
    this.app.audio.eat();
  }

  killPlayer() {
    const p = this.player;
    this.app.state.stats.deaths++;
    p.hp = p.maxHp * 0.6;
    p.invuln = 2.5;
    p.x = this.world.w / 2;
    p.y = this.world.h / 2;
    p.vx = 0; p.vy = 0;
    const lost = Math.floor(this.app.state.dna * 0.2);
    this.app.state.dna -= lost;
    p.dna = this.app.state.dna;
    this.burst(p.x, p.y, '#ff6b8a', 30, 200, 4);
    this.floatText(p.x, p.y - 30, '被吞噬了！', '#ff8fa8');
    this.app.audio.death();
  }

  spawnPortal() {
    const a = rand(0, TAU);
    const d = rand(650, 950);
    this.portal = {
      x: clamp(this.player.x + Math.cos(a) * d, 120, this.world.w - 120),
      y: clamp(this.player.y + Math.sin(a) * d, 120, this.world.h - 120),
      r: 30, t: 0
    };
    this.burst(this.portal.x, this.portal.y, CELL_ERAS[this.era].accent, 30, 200, 4);
    this.app.audio.open();
    this.floatText(this.portal.x, this.portal.y - 60, '进化之门已开启', CELL_ERAS[this.era].accent);
  }

  render() {
    if (!this.running) return;
    const ctx = this.ctx;
    const era = CELL_ERAS[this.era];
    this.cam.x = clamp(this.player.x - this.VW / 2, 0, Math.max(0, this.world.w - this.VW));
    this.cam.y = clamp(this.player.y - this.VH / 2, 0, Math.max(0, this.world.h - this.VH));
    if (this.world.w < this.VW) this.cam.x = (this.world.w - this.VW) / 2;
    if (this.world.h < this.VH) this.cam.y = (this.world.h - this.VH) / 2;

    this.drawBackground(era);
    ctx.save();
    ctx.translate(-this.cam.x, -this.cam.y);
    this.drawDecor(era);
    this.drawVents();
    this.drawFoods(era);
    this.drawOrbs();
    if (this.portal) this.drawPortal(this.portal, era);
    if (this.npc) this.drawNpc(this.npc, era);
    for (const e of this.enemies) if (!e.dead) this.drawEnemy(e);
    this.drawPlayer();
    this.drawParticles();
    this.drawFloaters();
    ctx.restore();
    this.drawVignette(era);
    this.syncHud();
  }

  drawVignette(era) {
    const ctx = this.ctx;
    const cx = this.VW / 2, cy = this.VH / 2;
    const g = ctx.createRadialGradient(cx, cy, Math.min(this.VW, this.VH) * 0.32, cx, cy, Math.max(this.VW, this.VH) * 0.74);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.7, 'rgba(0,0,0,0.28)');
    g.addColorStop(1, 'rgba(0,0,0,0.6)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, this.VW, this.VH);
    const px = this.player.x - this.cam.x, py = this.player.y - this.cam.y;
    const gl = ctx.createRadialGradient(px, py, 6, px, py, 220);
    gl.addColorStop(0, 'rgba(255,255,255,0.06)');
    gl.addColorStop(0.5, 'rgba(120,200,255,0.03)');
    gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl;
    ctx.fillRect(0, 0, this.VW, this.VH);
  }

  syncHud() {
    const app = this.app;
    const req = CELL_ERAS[this.era].req;
    app.hud.setHp(this.player.hp, this.player.maxHp);
    app.hud.setProgress(organTotal(app.state.parts), req, '器官 ' + organTotal(app.state.parts) + ' / ' + req);
    app.hud.setTraits(app.state.traits);
    app.hud.setBottom('<div class="chip">DNA <b>' + Math.round(app.state.dna) + '</b></div>' +
      '<div class="chip">吞噬 <b>' + app.state.stats.kills + '</b></div>' +
      '<div class="chip">光球 = 免费进化</div><div class="chip">避开热泉喷口</div>' +
      '<div class="chip">Tab 进化</div><div class="chip">E 互动</div><div class="chip">空格 冲刺</div>');
    const d = this.npc ? dist(this.npc.x, this.npc.y, this.player.x, this.player.y) : 999;
    if (d < this.player.r + this.npc.r + 60) app.hud.showTip(this.npc.cd > 0 ? this.npc.name + ' 正在恢复…' : '按 E 与 ' + this.npc.name + ' 互动', true);
    else if (this.portal) app.hud.showTip('进化之门已开启 — 前往光门进入下一纪元', true);
    else app.hud.hideTip();
  }

  makeCaustic() {
    const S = 256;
    const c = document.createElement('canvas');
    c.width = c.height = S;
    const x = c.getContext('2d');
    x.fillStyle = '#000';
    x.fillRect(0, 0, S, S);
    let hx = (this.causticColor || '#bfe8ff').replace('#', '');
    if (hx.length === 3) hx = hx.split('').map((ch) => ch + ch).join('');
    const rgb = `${parseInt(hx.slice(0, 2), 16)},${parseInt(hx.slice(2, 4), 16)},${parseInt(hx.slice(4, 6), 16)}`;
    for (let i = 0; i < 150; i++) {
      const cx = Math.random() * S, cy = Math.random() * S, r = 18 + Math.random() * 60;
      for (let ox = -1; ox <= 1; ox++) {
        for (let oy = -1; oy <= 1; oy++) {
          const px = cx + ox * S, py = cy + oy * S;
          const g = x.createRadialGradient(px, py, r * 0.15, px, py, r);
          g.addColorStop(0, `rgba(${rgb},0)`);
          g.addColorStop(0.72, `rgba(${rgb},0.22)`);
          g.addColorStop(0.92, `rgba(${rgb},0.05)`);
          g.addColorStop(1, `rgba(${rgb},0)`);
          x.fillStyle = g;
          x.beginPath();
          x.arc(px, py, r, 0, TAU);
          x.fill();
        }
      }
    }
    this.caustic = c;
  }

  drawBackground(era) {
    const ctx = this.ctx;
    const g = ctx.createLinearGradient(0, 0, 0, this.VH);
    g.addColorStop(0, era.bg[0]);
    g.addColorStop(1, era.bg[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, this.VW, this.VH);
    ctx.save();
    ctx.globalAlpha = 0.05;
    ctx.fillStyle = era.accent;
    const base = (this.cam.x * 0.06) % (this.VW + 400);
    for (let i = 0; i < 5; i++) {
      const x = i * 337 + 90 - base;
      ctx.beginPath();
      ctx.moveTo(x, -50);
      ctx.lineTo(x + 70, -50);
      ctx.lineTo(x + 190, this.VH + 50);
      ctx.lineTo(x + 30, this.VH + 50);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    if (!this.caustic) this.makeCaustic();
    if (this.caustic) {
      const pat = ctx.createPattern(this.caustic, 'repeat');
      const ox = -(this.cam.x * 0.25 + this.time * 16) % 256;
      const oy = -(this.cam.y * 0.25 - this.time * 10) % 256;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = pat;
      ctx.globalAlpha = 0.28;
      ctx.save(); ctx.translate(ox, oy); ctx.fillRect(0, 0, this.VW + 512, this.VH + 512); ctx.restore();
      ctx.globalAlpha = 0.16;
      ctx.save(); ctx.translate(ox * 0.55 - 131, oy * 0.55 + 197); ctx.fillRect(0, 0, this.VW + 512, this.VH + 512); ctx.restore();
      ctx.restore();
      ctx.globalAlpha = 1;
    }
    for (const m of this.motes) {
      ctx.globalAlpha = m.a;
      ctx.fillStyle = m.c;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawDecor() {
    const ctx = this.ctx;
    for (const d of this.decor) {
      const spr = getSprite(d.id);
      const sway = Math.sin(this.time * 0.6 + d.t) * (d.bg ? 0.02 : 0.05);
      const w = 44 * d.s * d.k;
      ctx.save();
      ctx.globalAlpha = d.bg ? 0.5 : 0.95;
      ctx.translate(d.x, d.y);
      ctx.rotate(sway);
      if (spr) {
        const h = w * (spr.fh / spr.fw);
        drawSprite(ctx, d.id, d.frame, 0, 0, w, h, d.flip);
      } else {
        ctx.strokeStyle = '#1d4a58';
        ctx.lineWidth = 2.4 * d.s;
        for (let k = -1; k <= 1; k++) {
          ctx.beginPath();
          ctx.moveTo(k * 4 * d.s, 0);
          ctx.quadraticCurveTo(k * 8 * d.s + sway * 80, -16 * d.s, k * 12 * d.s, -32 * d.s);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  drawFoods() {
    const ctx = this.ctx;
    for (const f of this.foods) {
      const pulse = 1 + Math.sin(f.t * 3) * 0.15;
      const g = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, f.r * 3.4);
      g.addColorStop(0, f.color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 3.4, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1;
      const spr = getSprite('bubble');
      const w = f.r * 3.4 * pulse;
      if (spr) {
        const h = w * (spr.fh / spr.fw);
        drawSprite(ctx, 'bubble', 0, f.x, f.y, w, h, false);
      } else {
        ctx.fillStyle = f.color;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * pulse, 0, TAU); ctx.fill();
      }
    }
  }

  drawVents() {
    const ctx = this.ctx;
    for (const v of this.vents) {
      const hot = v.erupt > 0;
      const pulse = 0.5 + Math.sin(this.time * 3 + v.x) * 0.5;
      ctx.save();
      ctx.translate(v.x, v.y);
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, v.r);
      if (hot) {
        g.addColorStop(0, 'rgba(255,220,150,.55)');
        g.addColorStop(0.5, 'rgba(255,120,50,.30)');
        g.addColorStop(1, 'rgba(255,60,20,0)');
      } else {
        g.addColorStop(0, 'rgba(255,150,80,.12)');
        g.addColorStop(1, 'rgba(255,80,30,0)');
      }
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, v.r, 0, TAU); ctx.fill();
      ctx.strokeStyle = hot ? 'rgba(255,200,120,.9)' : 'rgba(255,140,70,.35)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, v.r * (hot ? 1 : 0.7 + pulse * 0.1), 0, TAU); ctx.stroke();
      ctx.restore();
    }
  }

  drawOrbs() {
    const ctx = this.ctx;
    for (const o of this.orbs) {
      const pulse = 1 + Math.sin(o.t * 3) * 0.2;
      ctx.save();
      ctx.translate(o.x, o.y);
      ctx.globalAlpha = 0.9;
      ctx.shadowColor = o.color;
      ctx.shadowBlur = 18;
      ctx.fillStyle = o.color;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU + o.t;
        const rr = o.r * pulse;
        const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(0, 0, o.r * 0.35 * pulse, 0, TAU); ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  drawParticles() {
    const ctx = this.ctx;
    for (const p of this.particles) {
      ctx.globalAlpha = clamp(p.life / p.max, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawFloaters() {
    const ctx = this.ctx;
    ctx.textAlign = 'center';
    ctx.font = 'bold 14px "Microsoft YaHei",sans-serif';
    for (const f of this.floaters) {
      ctx.globalAlpha = clamp(f.life / f.max, 0, 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }

  drawNpc(n, era) {
    const ctx = this.ctx;
    const bob = Math.sin(n.t * 1.6) * 4;
    ctx.save();
    ctx.translate(n.x, n.y + bob);
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = era.accent;
    ctx.beginPath(); ctx.arc(0, 0, 42 + Math.sin(n.t * 2) * 4, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    const g = ctx.createRadialGradient(-5, -5, 2, 0, 0, 18);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.5, era.accent);
    g.addColorStop(1, '#1a3a5a');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 18, 0, TAU); ctx.fill();
    ctx.strokeStyle = era.accent;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 26 + i * 8, (26 + i * 8) * 0.4, n.t * (0.4 + i * 0.2), 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    const d = dist(n.x, n.y, this.player.x, this.player.y);
    if (d < this.player.r + n.r + 60) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 15px "Microsoft YaHei",sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#000'; ctx.shadowBlur = 6;
      ctx.fillText('按 E 互动', n.x, n.y - 52 + bob);
      ctx.shadowBlur = 0;
      ctx.textAlign = 'left';
    }
  }

  drawPortal(pt, era) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(pt.x, pt.y);
    for (let i = 0; i < 5; i++) {
      const a = pt.t * (0.6 + i * 0.25) + i * 1.2;
      const rr = pt.r * (0.5 + i * 0.14);
      ctx.globalAlpha = 0.5 - i * 0.07;
      ctx.strokeStyle = era.accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, rr, a, a + 2.2);
      ctx.stroke();
    }
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, pt.r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.4, era.accent);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, pt.r, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
    if (Math.random() < 0.4) {
      const ang = rand(0, TAU);
      this.particles.push({ x: pt.x + Math.cos(ang) * pt.r, y: pt.y + Math.sin(ang) * pt.r, vx: -Math.cos(ang) * 30, vy: -Math.sin(ang) * 30, life: 0.7, max: 0.7, r: 2, color: era.accent, g: 0 });
    }
  }

  blobPath(r, t, wobble) {
    const ctx = this.ctx;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const a = i / 24 * TAU;
      const rr = r * (1 + Math.sin(a * 3 + t * 2) * wobble);
      const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  drawEnemy(e) {
    const ctx = this.ctx;
    const map = SPECIES_SPRITE[e.id];
    const spr = map ? getSprite(map.id) : null;
    if (spr) {
      const w = e.r * map.k;
      const h = w * (spr.fh / spr.fw);
      const flip = e.vx < -3;
      drawSprite(ctx, map.id, spriteFrameFor(map, e.t), e.x, e.y, w, h, flip);
      if (e.hurt > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(e.x, e.y, w * 0.42, h * 0.42, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      return;
    }
    this.drawCreature(e.x, e.y, e.r, e.sp.color, e.sp.shape, e.t, e.hurt);
  }

  drawCreature(x, y, r, color, shape, t, hurt) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    if (hurt > 0) { ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 20; }
    const body = hurt > 0 ? '#ffffff' : color;
    if (shape === 'blob') {
      ctx.fillStyle = body;
      this.blobPath(r, t, 0.08); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.25)';
      ctx.beginPath(); ctx.arc(-r * 0.2, -r * 0.15, r * 0.3, 0, TAU); ctx.fill();
    } else if (shape === 'virus') {
      ctx.strokeStyle = body; ctx.lineWidth = 2;
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * TAU + t * 0.5;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8);
        ctx.lineTo(Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5);
        ctx.stroke();
      }
      ctx.fillStyle = body;
      ctx.beginPath();
      for (let j = 0; j <= 6; j++) {
        const a2 = j / 6 * TAU + t * 0.5;
        const px = Math.cos(a2) * r * 0.85, py = Math.sin(a2) * r * 0.85;
        if (j === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.35)';
      ctx.beginPath(); ctx.arc(0, 0, r * 0.35, 0, TAU); ctx.fill();
    } else if (shape === 'shell') {
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.15, r * 0.85, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1.5;
      for (let s = -2; s <= 2; s++) {
        ctx.beginPath();
        ctx.moveTo(s * r * 0.4, -r * 0.7);
        ctx.lineTo(s * r * 0.4, r * 0.7);
        ctx.stroke();
      }
    } else if (shape === 'sponge') {
      ctx.fillStyle = body;
      ctx.beginPath();
      for (let m = 0; m <= 16; m++) {
        const am = m / 16 * TAU;
        const rm = r * (1 + Math.sin(am * 5 + t) * 0.12);
        const mx = Math.cos(am) * rm, my = Math.sin(am) * rm * 0.9;
        if (m === 0) ctx.moveTo(mx, my); else ctx.lineTo(mx, my);
      }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.3)';
      for (let p2 = 0; p2 < 6; p2++) {
        const ap = p2 / 6 * TAU + t * 0.3;
        ctx.beginPath(); ctx.arc(Math.cos(ap) * r * 0.5, Math.sin(ap) * r * 0.45, r * 0.12, 0, TAU); ctx.fill();
      }
    } else if (shape === 'shrimp') {
      ctx.rotate(Math.sin(t * 1.5) * 0.12);
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.25, r * 0.6, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = body; ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) {
        const a = t * 2 + i * 0.5;
        ctx.beginPath();
        ctx.moveTo(-r * 0.8, 0);
        ctx.lineTo(-r * 1.3, Math.sin(a) * r * 0.5);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(0,0,0,.3)';
      ctx.beginPath(); ctx.arc(r * 0.4, -r * 0.15, r * 0.18, 0, TAU); ctx.fill();
    } else if (shape === 'fish') {
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.2, r * 0.7, 0, 0, TAU); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-r * 1.0, 0);
      ctx.lineTo(-r * 1.6, -r * 0.5);
      ctx.lineTo(-r * 1.6, r * 0.5);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.3)';
      ctx.beginPath(); ctx.arc(r * 0.5, -r * 0.12, r * 0.16, 0, TAU); ctx.fill();
    } else if (shape === 'insect') {
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.4, r * 0.45, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2;
      const flap = Math.sin(t * 30) * 0.5;
      for (let s = -1; s <= 1; s += 2) {
        ctx.beginPath();
        ctx.ellipse(0, s * r * 0.3, r * 1.1, r * 0.35, s * flap, 0, TAU);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(0,0,0,.3)';
      ctx.beginPath(); ctx.arc(r * 0.7, 0, r * 0.22, 0, TAU); ctx.fill();
    } else if (shape === 'bug') {
      ctx.fillStyle = body;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.ellipse(i * r * 0.5, Math.sin(t * 2 + i) * 3, r * 0.45, r * 0.7, 0, 0, TAU); ctx.fill();
      }
    } else if (shape === 'amphib') {
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.1, r * 0.8, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.25)';
      for (let s = -1; s <= 1; s += 2) {
        ctx.beginPath(); ctx.ellipse(s * r * 0.5, -r * 0.35, r * 0.22, r * 0.3, 0, 0, TAU); ctx.fill();
      }
    } else if (shape === 'dino') {
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.3, r * 0.65, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(r * 1.1, -r * 0.4, r * 0.5, r * 0.45, 0, 0, TAU); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-r * 1.0, 0);
      ctx.lineTo(-r * 1.8, -r * 0.3);
      ctx.lineTo(-r * 1.8, r * 0.3);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.3)';
      ctx.beginPath(); ctx.arc(r * 1.3, -r * 0.5, r * 0.12, 0, TAU); ctx.fill();
    } else {
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  drawPlayer() {
    const ctx = this.ctx;
    const p = this.player;
    const era = CELL_ERAS[this.era];
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = era.accent;
    ctx.beginPath(); ctx.arc(0, 0, p.r * 1.5, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    const spr = getSprite('cell');
    if (spr) {
      const w = p.r * 3.0;
      const h = w * (spr.fh / spr.fw);
      const wob = 1 + Math.sin(p.t * 3) * 0.03;
      drawSprite(ctx, 'cell', 0, 0, 0, w * wob, h * wob, false);
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 1.6;
      this.blobPath(p.r * 1.12, p.t * 0.5, 0.06);
      ctx.stroke();
      const hg = ctx.createRadialGradient(-p.r * 0.35, -p.r * 0.45, 1, -p.r * 0.35, -p.r * 0.45, p.r * 0.95);
      hg.addColorStop(0, 'rgba(255,255,255,0.5)');
      hg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.arc(0, 0, p.r, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1;
      if (p.hurt > 0) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(0, 0, p.r * 1.1, 0, TAU); ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
      }
    } else {
      if (p.hurt > 0) { ctx.shadowColor = '#fff'; ctx.shadowBlur = 22; }
      const g = ctx.createRadialGradient(-p.r * 0.3, -p.r * 0.3, 1, 0, 0, p.r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.5, era.accent);
      g.addColorStop(1, '#1a3a5a');
      ctx.fillStyle = p.hurt > 0 ? '#ffffff' : g;
      this.blobPath(p.r, p.t, 0.09);
      ctx.fill();
    }
    const fl = this.app.state.parts.flagellum || 0;
    ctx.strokeStyle = era.accent;
    ctx.lineWidth = 2;
    for (let i = 0; i < fl; i++) {
      const a = p.t * 6 + i * TAU / Math.max(1, fl);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * p.r * 0.8, Math.sin(a) * p.r * 0.8);
      ctx.lineTo(Math.cos(a) * p.r * 1.8, Math.sin(a) * p.r * 1.8);
      ctx.stroke();
    }
    const sp = this.app.state.parts.spikes || 0;
    ctx.fillStyle = '#e8e0cc';
    for (let i = 0; i < sp; i++) {
      const a = i / Math.max(1, sp) * TAU + 0.5;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * p.r * 1.1, Math.sin(a) * p.r * 1.1, p.r * 0.16, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }
}
