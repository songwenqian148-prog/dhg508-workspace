import * as THREE from 'three';
import { rand, clamp, lerp, dist, TAU, choice } from '../core/utils.js';
import { computeStats, organTotal, addTrait } from '../core/state.js';
import { SPECIES } from '../data/species.js';
import { CREATURE_ERAS, STAGE_LABEL } from '../data/stages.js';
import { wonderFor } from '../data/wonders.js';
import { PART_MAP, meetsRequires } from '../data/parts.js';
import { getRenderer, createWorld, heightAt, mulberry32, updateMotes, buildComposer, frameIsBlack, applySafeMode, glInfo } from '../render/threeCtx.js';
import { buildCreature, buildNpcCreature } from '../render/creatureModel.js';
import { textSprite } from '../render/textSprite.js';

export class CreatureStage {
  constructor(app) {
    this.app = app;
    this.era = 0;
    this.entities = [];
    this.foods = [];
    this.particles = [];
    this.allies = [];
    this.time = 0;
    this.running = false;
    this.yaw = 0;
    this.pitch = 0.5;
    this.dist = 15;
    this.keys = app.input;
  }

  async start() {
    const app = this.app;
    app.state.stage = 'creature';
    app.hud.show(STAGE_LABEL.creature);
    document.getElementById('cellCanvas').classList.add('hidden');
    document.getElementById('gl').classList.remove('hidden');
    this.renderer = getRenderer();
    this.era = this.app.state.era || 0;
    this.loadEra(this.era);
    this.running = true;
  }

  loadEra(i) {
    const app = this.app;
    this.era = i;
    app.state.era = i;
    const era = CREATURE_ERAS[i];
    this.eraData = era;
    if (this.world) this.disposeWorld();
    this.world = createWorld(era);
    this.scene = this.world.scene;
    this.camera = this.world.camera;
    this.sun = this.world.sun;
    this.size = era.world.w;

    const p = app.state.parts;
    const stats = computeStats(p, app.state.traits);
    const built = buildCreature(p, app.state.traits, { scale: 0.75 + organTotal(p) * 0.035 });
    this.player = {
      x: 0, z: 0, y: 0, vx: 0, vz: 0, vy: 0,
      yaw: 0, hp: stats.maxHp, maxHp: stats.maxHp, stats,
      r: 1.2 + organTotal(p) * 0.05,
      alt: 0,
      model: built.group, built, atkCd: 0, hurt: 0, invuln: 1.5, dashT: 0, dashCd: 0,
      grounded: true, speed: 0
    };
    built.group.position.set(0, heightAt(0, 0, era), 0);
    this.scene.add(built.group);

    this.entities = [];
    this.foods = [];
    this.particles = [];
    this.allies = [];
    this.portal = null;

    for (const [id, n] of era.spawns) for (let k = 0; k < n; k++) this.spawnEntity(id, true);
    for (let k = 0; k < era.food.n; k++) this.spawnFood();

    const npcBuilt = buildCreature({ nucleus: 4, voice: 2, regen: 3 }, { aggression: 0, social: 100, curiosity: 100 }, { scale: 1.6 });
    npcBuilt.group.position.set(0, heightAt(0, -14, era), -14);
    this.scene.add(npcBuilt.group);
    this.npc = { name: wonderFor(era).name, x: 0, z: -14, model: npcBuilt.group, built: npcBuilt, t: 0, cd: 0, first: true, r: 3.5 };
    this.wonder = wonderFor(era);

    this.offspring = [];
    this.nest = { x: 0, z: 8, t: 0, hatchT: 0 };
    this.buildNest();
    this.mate = null;
    this.spawnMate();

    app.screens.showIntro(era, () => this.beginPlay(era));
    this.syncHud();
  }

  buildNest() {
    const g = new THREE.Group();
    const mound = new THREE.Mesh(new THREE.SphereGeometry(2.2, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new THREE.MeshStandardMaterial({ color: '#5a4a30', roughness: 0.95 }));
    mound.position.set(this.nest.x, this.groundY(this.nest.x, this.nest.z), this.nest.z);
    mound.scale.set(1, 0.5, 1);
    mound.receiveShadow = true;
    g.add(mound);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.35, 8, 20),
      new THREE.MeshStandardMaterial({ color: '#6a5a38', roughness: 0.9 }));
    rim.position.set(this.nest.x, this.groundY(this.nest.x, this.nest.z) + 0.2, this.nest.z);
    rim.rotation.x = Math.PI / 2;
    g.add(rim);
    this.scene.add(g);
    this.nestGroup = g;
  }

  spawnMate() {
    if (this.mate) {
      this.scene.remove(this.mate.model);
      this.mate.model.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    }
    const traits = this.app.state.traits;
    const mateTraits = { aggression: traits.curiosity, social: traits.aggression + 20, curiosity: traits.social + 20 };
    const built = buildCreature(this.app.state.parts, mateTraits, { scale: 0.75 + organTotal(this.app.state.parts) * 0.035 });
    const a = rand(0, TAU), r = rand(8, 16);
    const x = Math.cos(a) * r, z = 8 + Math.sin(a) * r;
    built.group.position.set(x, this.groundY(x, z), z);
    this.scene.add(built.group);
    this.mate = { name: '同类 · 求偶对象', x, z, vx: 0, vz: 0, yaw: 0, model: built.group, built, t: 0, r: 1.2, wt: 0, wx: 1, wz: 0, courted: false };
  }

  beginPlay(era) {}

  disposeWorld() {
    if (this.world && this.world.composer) this.world.composer.dispose();
    if (!this.scene) return;
    this.scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
        else o.material.dispose();
      }
    });
    this.scene = null;
  }

  stop() {
    this.running = false;
    this.disposeWorld();
    this.world = null;
  }

  onResize() {
    if (this.camera) {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
    }
    if (this.renderer) this.renderer.setSize(window.innerWidth, window.innerHeight);
    if (this.world && this.world.composer) this.world.composer.setSize(window.innerWidth, window.innerHeight);
  }

  refreshStats() {
    if (!this.player) return;
    const p = this.app.state.parts;
    const stats = computeStats(p, this.app.state.traits);
    this.player.stats = stats;
    this.player.maxHp = stats.maxHp;
    this.player.hp = Math.min(this.player.hp, stats.maxHp);
    this.player.r = 1.2 + organTotal(p) * 0.05;
    const built = buildCreature(p, this.app.state.traits, { scale: 0.75 + organTotal(p) * 0.035 });
    const old = this.player.model;
    built.group.position.copy(old.position);
    built.group.rotation.y = old.rotation.y;
    this.scene.remove(old);
    old.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    });
    this.scene.add(built.group);
    this.player.model = built.group;
    this.player.built = built;
    if (this.mate) this.spawnMate();
    this.syncHud();
  }

  groundY(x, z) { return heightAt(x, z, this.eraData); }

  spawnEntity(id, initial) {
    const sp = SPECIES[id];
    let x, z, tries = 0;
    do {
      const a = rand(0, TAU);
      const r = rand(20, this.size * 0.6);
      x = Math.cos(a) * r; z = Math.sin(a) * r; tries++;
    } while (!initial && tries < 20 && dist(x, z, this.player.x, this.player.z) < 22);
    const built = buildNpcCreature(sp, { scale: sp.r / 16 });
    built.group.position.set(x, this.groundY(x, z), z);
    this.scene.add(built.group);
    this.entities.push({
      id, sp, x, z, vx: 0, vz: 0, hp: sp.hp, maxHp: sp.hp, yaw: rand(0, TAU),
      model: built.group, built, hurt: 0, dead: false, respawn: 0, t: rand(0, 10),
      wt: 0, wx: 1, wz: 0, aggro: 16 + sp.r * 0.35, r: sp.r / 16 * 1.1, speed: 0, recruited: false
    });
  }

  spawnFood() {
    const era = this.eraData;
    const a = rand(0, TAU);
    const r = rand(6, this.size * 0.62);
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const geo = new THREE.SphereGeometry(era.food.r, 8, 6);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: era.food.color, emissive: era.food.color, emissiveIntensity: 0.5, roughness: 0.4 }));
    m.position.set(x, this.groundY(x, z) + 1, z);
    this.scene.add(m);
    this.foods.push({ x, z, mesh: m, t: rand(0, TAU), dead: false });
  }

  onPress(k) {
    if (!this.running) return;
    const app = this.app;
    if (app.screens.introOpen()) return;
    if (app.interact.active) return;
    if (app.screens.evolveOpen()) {
      if (k === 'tab' || k === 'escape') { app.screens.closeEvolve(); this.app.save(); }
      return;
    }
    if (k === 'tab' || k === 'escape') { app.openEvolve(); return; }
    if (k === 'p') { this.toggleFX(); return; }
    if (k === 'o') { applySafeMode(this.world, this.eraData); this.renderer.render(this.scene, this.camera); this.app.toast('安全渲染模式'); return; }
    if (k === 'i') {
      const info = glInfo(this.renderer);
      this.app.toast(info.renderer + ' · WebGL2=' + info.webgl2 + ' · 后处理=' + (this.world && this.world.composer ? '开' : '关') + (this.world && this.world.safe ? ' · 安全模式' : ''));
      return;
    }
    if (k === 'space') this.tryDash();
    if (k === 'e') this.interact();
  }

  toggleFX() {
    const w = this.world;
    if (!w) return;
    if (w.composer) {
      try { w.composer.dispose(); } catch (e) {}
      w.composer = null;
      this.app.toast('后处理：关（直接渲染）');
    } else {
      w.composer = buildComposer(this.renderer, this.scene, this.camera, this.eraData);
      this.app.toast(w.composer ? '后处理：开' : '此设备不支持后处理，已直接渲染');
    }
  }

  tryDash() {
    const p = this.player;
    if (p.stats.fly > 0) return;
    if (p.dashCd <= 0) {
      p.dashT = 0.22;
      p.dashCd = p.stats.dashCd;
      this.app.audio.tone(520, 0.14, 'square', 0.03);
    }
  }

  interact() {
    const app = this.app;
    const p = this.player;
    if (dist(p.x, p.z, this.npc.x, this.npc.z) < 6) { this.interactWonder(); return; }
    if (this.mate && dist(p.x, p.z, this.mate.x, this.mate.z) < 5) { this.court(); return; }
    if (dist(p.x, p.z, this.nest.x, this.nest.z) < 5) { this.tendNest(); return; }
    let best = null, bd = 6;
    for (const e of this.entities) {
      if (e.dead || e.recruited) continue;
      const d = dist(p.x, p.z, e.x, e.z);
      if (d < bd && (e.sp.ai === 'social' || e.sp.ai === 'flee' || e.sp.ai === 'wander')) { bd = d; best = e; }
    }
    if (best) this.recruit(best);
    else app.hud.showTip('附近没有可以互动的生命', false);
  }

  court() {
    const app = this.app;
    const p = this.player;
    if (this.mate.courted) { app.hud.showTip('它正在休息，稍后再来', false); return; }
    const cost = 4;
    if (app.state.dna < cost) { app.hud.showTip('求偶需要 ' + cost + ' DNA', false); return; }
    const chance = 0.4 + p.stats.social * 0.15 + app.state.traits.social * 0.004;
    if (Math.random() < chance) {
      app.state.dna -= cost;
      app.state.stats.eggs++;
      addTrait(app.state, 'social', 5);
      this.mate.courted = true;
      this.mate.courtT = 12;
      this.layEgg();
      app.audio.social();
      app.toast('求偶成功，巢中多了一枚卵');
    } else {
      addTrait(app.state, 'social', 1);
      app.audio.tone(300, 0.12, 'sine', 0.03);
      app.hud.showTip('它似乎还没准备好…再试一次', false);
    }
    this.syncHud();
  }

  layEgg() {
    if (this.nest.eggMesh) return;
    const egg = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10),
      new THREE.MeshStandardMaterial({ color: '#f0e6c0', emissive: '#c0b070', emissiveIntensity: 0.3, roughness: 0.5 }));
    egg.position.set(this.nest.x, this.groundY(this.nest.x, this.nest.z) + 0.6, this.nest.z);
    egg.scale.set(1, 1.25, 1);
    this.scene.add(egg);
    this.nest.eggMesh = egg;
    this.nest.hatchT = 9;
  }

  tendNest() {
    if (this.nest.eggMesh) {
      this.app.hud.showTip('卵正在孵化… 还需 ' + Math.ceil(this.nest.hatchT) + ' 秒', false);
    } else {
      this.app.hud.showTip('靠近同类按 E 求偶，产下卵后可在此孵化', false);
    }
  }

  mutateGenome() {
    const src = this.app.state.parts;
    const out = {};
    for (const k in src) out[k] = src[k];
    const ids = Object.keys(out);
    if (ids.length && Math.random() < 0.7) {
      const id = choice(ids);
      const delta = Math.random() < 0.6 ? 1 : -1;
      out[id] = clamp((out[id] || 0) + delta, 0, 4);
      if (out[id] === 0) delete out[id];
    } else {
      const all = ['flagellum', 'nucleus', 'spikes', 'shell', 'fins', 'regen', 'jaw', 'voice', 'eyes', 'toxin', 'camou', 'wing'];
      const id = choice(all);
      out[id] = clamp((out[id] || 0) + 1, 0, 4);
    }
    return out;
  }

  hatchEgg() {
    const app = this.app;
    const genome = this.mutateGenome();
    const built = buildCreature(genome, app.state.traits, { scale: 0.55 + organTotal(genome) * 0.025 });
    const x = this.nest.x + rand(-2, 2), z = this.nest.z + rand(-2, 2);
    built.group.position.set(x, this.groundY(x, z), z);
    this.scene.add(built.group);
    this.offspring.push({
      sp: { name: '后代', atk: 9, hp: 60, dna: 0, ai: 'offspring' }, genome,
      x, z, vx: 0, vz: 0, hp: 60, maxHp: 60, yaw: 0, model: built.group, built,
      hurt: 0, dead: false, recruited: true, r: 1, speed: 0
    });
    if (this.nest.eggMesh) {
      this.scene.remove(this.nest.eggMesh);
      this.nest.eggMesh.geometry.dispose();
      this.nest.eggMesh.material.dispose();
      this.nest.eggMesh = null;
    }
    app.state.stats.offspring++;
    app.audio.up();
    this.float({ x, z }, '新生命诞生！', '#8ff0d0');
    app.toast('一只后代破壳而出，它带着变异的基因');
    this.syncHud();
  }

  recruit(e) {
    const app = this.app;
    const p = this.player;
    const chance = 0.35 + p.stats.social * 0.2 + app.state.traits.social * 0.004;
    if (Math.random() < chance) {
      e.recruited = true;
      this.allies.push(e);
      app.state.stats.allies++;
      addTrait(app.state, 'social', 4);
      app.audio.social();
      this.float(e, '结盟成功！', '#6ff0d0');
      app.toast(e.sp.name + ' 加入了你的队伍');
    } else {
      addTrait(app.state, 'social', 1);
      app.audio.tone(300, 0.12, 'sine', 0.03);
      this.float(e, '它有些警惕…', '#9fbdd4');
    }
    this.syncHud();
  }

  interactWonder() {
    if (this.app.interact.active) return;
    if (this.npc.cd > 0) { this.app.hud.showTip('奇观正在恢复… 还需 ' + Math.ceil(this.npc.cd) + ' 秒', false); return; }
    this.app.interact.open(this.wonder, (a) => this.applyWonder(a));
  }

  applyWonder(a) {
    const app = this.app;
    addTrait(app.state, a.trait, 3);
    if (a.effect === 'mutation') this.grantMutation(this.npc.x, this.npc.z);
    else if (a.effect === 'dna') this.gainDna(a.amount || 6, this.npc.x, this.npc.z);
    else if (a.effect === 'heal') {
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + this.player.maxHp * 0.5);
      this.float({ x: this.npc.x, z: this.npc.z }, '生命恢复', '#8ff0c0');
    } else if (a.effect === 'ally') this.forceRecruit();
    this.npc.cd = 14;
    this.app.audio.up();
    this.syncHud();
    this.app.save();
  }

  grantMutation(x, z) {
    const app = this.app;
    const st = app.state;
    const ids = ['flagellum', 'nucleus', 'spikes', 'shell', 'fins', 'regen', 'jaw', 'voice', 'eyes', 'toxin', 'camou', 'wing',
      'cilia', 'pseudopod', 'radula', 'carapace', 'claw', 'venomfang', 'plates', 'spines', 'nighteye', 'song', 'glide'];
    const cand = [];
    for (const id of ids) {
      const o = PART_MAP[id];
      if (o && meetsRequires(o, st.parts) && (st.parts[id] || 0) < o.max) cand.push(id);
    }
    if (cand.length) {
      const id = choice(cand);
      st.parts[id] = (st.parts[id] || 0) + 1;
      this.refreshStats();
      this.float({ x, z }, '进化：' + PART_MAP[id].name + ' Lv' + st.parts[id], '#d8b0ff');
      app.toast('奇观馈赠：免费进化 ' + PART_MAP[id].name);
    } else {
      this.gainDna(6, x, z);
    }
  }

  forceRecruit() {
    const app = this.app;
    const p = this.player;
    let best = null, bd = 40;
    for (const e of this.entities) {
      if (e.dead || e.recruited) continue;
      const d = dist(p.x, p.z, e.x, e.z);
      if (d < bd) { bd = d; best = e; }
    }
    if (best) {
      best.recruited = true;
      this.allies.push(best);
      app.state.stats.allies++;
      addTrait(app.state, 'social', 4);
      this.float(best, '结盟成功！', '#6ff0d0');
      app.toast(best.sp.name + ' 加入了你的队伍');
    } else {
      this.gainDna(4, this.npc.x, this.npc.z);
    }
  }

  gainDna(n, x, z) {
    this.app.state.dna += n;
    this.app.state.totalDna += n;
    this.float({ x, z }, '+' + n + ' DNA', '#8ff0c0');
  }

  float(pos, text, color) {
    const s = textSprite(text, color);
    s.position.set(pos.x, 2.8, pos.z);
    this.scene.add(s);
    this.particles.push({ sprite: s, life: 1.5, max: 1.5 });
  }

  update(dt) {
    if (!this.running || !this.scene) return;
    if (this.app.transition.playing) { this.render(); return; }
    this.time += dt;
    if (this.app.interact.active || this.app.screens.evolveOpen() || this.app.screens.introOpen()) {
      this.updateCamera(dt);
      this.render();
      return;
    }
    this.updatePlayer(dt);
    this.updateEntities(dt);
    this.updateAllies(dt);
    this.updateMate(dt);
    this.updateNest(dt);
    this.updateFoods(dt);
    this.updateParticles(dt);
    this.updatePortal(dt);
    this.updateCamera(dt);
    updateMotes(this.world.motes, dt, this.time);
    this.npc.t += dt;
    if (this.npc.cd > 0) this.npc.cd -= dt;
    if (this.npc.built) this.npc.built.update(dt, 0);
    this.syncHud();
  }

  updatePlayer(dt) {
    const p = this.player;
    const inp = this.keys;
    p.hurt = Math.max(0, p.hurt - dt);
    p.invuln = Math.max(0, p.invuln - dt);
    p.dashCd = Math.max(0, p.dashCd - dt);
    p.atkCd = Math.max(0, p.atkCd - dt);
    p.hp = Math.min(p.maxHp, p.hp + p.stats.regen * dt);

    const ax = inp.axis();
    let mx = ax.x, mz = ax.y;
    if (Math.abs(mx) + Math.abs(mz) > 0.01) {
      const cos = Math.cos(this.yaw), sin = Math.sin(this.yaw);
      const wx = -mx * cos - mz * sin;
      const wz = mx * sin - mz * cos;
      const len = Math.hypot(wx, wz) || 1;
      mx = wx / len; mz = wz / len;
    } else { mx = 0; mz = 0; }

    const speed = p.stats.speed * 0.055 * (p.alt > 1.5 ? 1.35 : 1);
    if (p.dashT > 0) {
      p.dashT -= dt;
      p.vx = mx * speed * 3.2;
      p.vz = mz * speed * 3.2;
    } else {
      p.vx = lerp(p.vx, mx * speed, 1 - Math.exp(-10 * dt));
      p.vz = lerp(p.vz, mz * speed, 1 - Math.exp(-10 * dt));
    }
    if (p.stats.fly > 0) {
      if (inp.down('space')) p.alt = Math.min(p.alt + 14 * dt, 11);
      else p.alt = Math.max(p.alt - 12 * dt, 0);
    }
    p.x += p.vx * dt; p.z += p.vz * dt;
    const lim = this.size * 0.72;
    p.x = clamp(p.x, -lim, lim);
    p.z = clamp(p.z, -lim, lim);
    p.speed = Math.hypot(p.vx, p.vz);
    if (p.speed > 0.3) p.yaw = Math.atan2(p.vx, p.vz);
    p.model.rotation.y = p.yaw;
    p.model.position.set(p.x, this.groundY(p.x, p.z) + p.alt, p.z);
    p.built.update(dt, p.speed);
  }

  updateEntities(dt) {
    const p = this.player;
    for (const e of this.entities) {
      if (e.dead) {
        e.respawn -= dt;
        if (e.respawn <= 0) { e.dead = false; e.hp = e.maxHp; e.model.visible = true; this.resetEntity(e); }
        continue;
      }
      e.t += dt;
      e.hurt = Math.max(0, e.hurt - dt);
      if (e.poison > 0) {
        e.poison -= dt;
        e.hp -= e.poisonDps * dt;
        if (Math.random() < dt * 8) this.app.audio.hit();
        if (e.hp <= 0) { this.killEntity(e); continue; }
      }
      if (e.recruited) continue;
      const d = dist(e.x, e.z, p.x, p.z) || 1;
      const playerBigger = p.stats.maxHp > e.sp.hp * 1.1 || organTotal(this.app.state.parts) > e.sp.dna * 2;
      const aggro = e.aggro * (1 - Math.min(0.7, p.stats.camou * 0.2));
      let tx = 0, tz = 0, chase = false;
      if (e.sp.ai === 'hunter') {
        if (d < aggro && playerBigger) { tx = (p.x - e.x) / d; tz = (p.z - e.z) / d; chase = true; }
        else if (d < aggro) { tx = -(p.x - e.x) / d; tz = -(p.z - e.z) / d; chase = true; }
      } else if (e.sp.ai === 'flee') {
        if (d < 10 && playerBigger) { tx = -(p.x - e.x) / d; tz = -(p.z - e.z) / d; chase = true; }
      }
      if (!chase) {
        e.wt -= dt;
        if (e.wt <= 0) { e.wt = rand(1.4, 3.6); const a = rand(0, TAU); e.wx = Math.cos(a); e.wz = Math.sin(a); }
        tx = e.wx; tz = e.wz;
      }
      const sp = e.sp.speed * 0.02 * (chase ? 1 : 0.5);
      e.vx = lerp(e.vx, tx * sp, 1 - Math.exp(-4 * dt));
      e.vz = lerp(e.vz, tz * sp, 1 - Math.exp(-4 * dt));
      e.x += e.vx * dt; e.z += e.vz * dt;
      const lim = this.size * 0.72;
      e.x = clamp(e.x, -lim, lim);
      e.z = clamp(e.z, -lim, lim);
      e.speed = Math.hypot(e.vx, e.vz);
      if (e.speed > 0.2) e.yaw = Math.atan2(e.vx, e.vz);
      e.model.rotation.y = e.yaw;
      e.model.position.set(e.x, this.groundY(e.x, e.z), e.z);
      e.built.update(dt, e.speed);

      const rr = p.r + e.r;
      if (d < rr) {
        const nx = (p.x - e.x) / d, nz = (p.z - e.z) / d;
        if (playerBigger) {
          e.hp -= p.stats.atk * 1.4 * p.stats.attackSpeed * dt;
          e.hurt = 0.12;
          if (p.stats.toxin > 0) { e.poison = 2.5; e.poisonDps = 2 + p.stats.toxin * 1.6; }
          e.x -= nx * (1.2 + p.stats.knockback * 0.8) * dt; e.z -= nz * (1.2 + p.stats.knockback * 0.8) * dt;
          if (e.hp <= 0) this.killEntity(e);
        } else if (e.sp.hp > p.stats.maxHp * 1.1) {
          if (p.invuln <= 0) {
            p.hp -= Math.max(1, e.sp.atk * 1.4 - p.stats.armor * 1.2) * dt;
            p.hurt = 0.12;
            p.x += nx * 1.2 * dt; p.z += nz * 1.2 * dt;
            if (p.stats.thorns > 0) {
              e.hp -= p.stats.thorns * dt;
              e.hurt = 0.12;
              if (e.hp <= 0) this.killEntity(e);
            }
            if (Math.random() < dt * 6) this.app.audio.hit();
            if (p.hp <= 0) this.killPlayer();
          }
        } else {
          const push = (rr - d) * 0.5;
          p.x += nx * push; p.z += nz * push;
          e.x -= nx * push; e.z -= nz * push;
        }
      }
    }
  }

  updateAllies(dt) {
    const p = this.player;
    const pack = this.allies.concat(this.offspring);
    for (const a of pack) {
      if (a.dead) continue;
      let tx = p.x - a.x, tz = p.z - a.z;
      let target = null, bd = 12;
      for (const e of this.entities) {
        if (e.dead || e.recruited) continue;
        const d = dist(a.x, a.z, e.x, e.z);
        if (d < bd && e.sp.ai !== 'ally') { bd = d; target = e; }
      }
      const dPlayer = dist(a.x, a.z, p.x, p.z);
      let goalX, goalZ;
      if (target) {
        goalX = target.x; goalZ = target.z;
        const dd = dist(a.x, a.z, target.x, target.z) || 1;
        if (dd < a.r + target.r) {
          target.hp -= 6 * dt;
          target.hurt = 0.1;
          if (target.hp <= 0) { this.killEntity(target); }
        }
      } else if (dPlayer > 5) {
        goalX = p.x; goalZ = p.z;
      } else {
        goalX = a.x + (p.x - a.x); goalZ = a.z;
        a.built.update(dt, 0);
        continue;
      }
      const dd = dist(a.x, a.z, goalX, goalZ) || 1;
      const sp = 6;
      a.vx = lerp(a.vx, (goalX - a.x) / dd * sp, 1 - Math.exp(-5 * dt));
      a.vz = lerp(a.vz, (goalZ - a.z) / dd * sp, 1 - Math.exp(-5 * dt));
      a.x += a.vx * dt; a.z += a.vz * dt;
      a.speed = Math.hypot(a.vx, a.vz);
      if (a.speed > 0.2) a.yaw = Math.atan2(a.vx, a.vz);
      a.model.rotation.y = a.yaw;
      a.model.position.set(a.x, this.groundY(a.x, a.z), a.z);
      a.built.update(dt, a.speed);
    }
  }

  updateMate(dt) {
    const m = this.mate;
    if (!m) return;
    m.t += dt;
    if (m.courtT > 0) { m.courtT -= dt; if (m.courtT <= 0) m.courted = false; }
    const p = this.player;
    const d = dist(m.x, m.z, p.x, p.z) || 1;
    let tx, tz;
    if (d < 10) { tx = -(p.x - m.x) / d; tz = -(p.z - m.z) / d; }
    else {
      m.wt -= dt;
      if (m.wt <= 0) { m.wt = rand(1.6, 3.6); const a = rand(0, TAU); m.wx = Math.cos(a); m.wz = Math.sin(a); }
      tx = m.wx; tz = m.wz;
    }
    const sp = 3.2;
    m.vx = lerp(m.vx, tx * sp, 1 - Math.exp(-4 * dt));
    m.vz = lerp(m.vz, tz * sp, 1 - Math.exp(-4 * dt));
    m.x += m.vx * dt; m.z += m.vz * dt;
    const lim = this.size * 0.72;
    m.x = clamp(m.x, -lim, lim); m.z = clamp(m.z, -lim, lim);
    m.speed = Math.hypot(m.vx, m.vz);
    if (m.speed > 0.2) m.yaw = Math.atan2(m.vx, m.vz);
    m.model.rotation.y = m.yaw;
    m.model.position.set(m.x, this.groundY(m.x, m.z), m.z);
    m.built.update(dt, m.speed);
  }

  updateNest(dt) {
    if (!this.nest) return;
    this.nest.t += dt;
    const egg = this.nest.eggMesh;
    if (egg) {
      egg.position.y = this.groundY(this.nest.x, this.nest.z) + 0.6 + Math.sin(this.nest.t * 3) * 0.08;
      egg.scale.set(1 + Math.sin(this.nest.t * 6) * 0.05, 1.25, 1 + Math.sin(this.nest.t * 6) * 0.05);
      this.nest.hatchT -= dt;
      if (this.nest.hatchT <= 0) this.hatchEgg();
    }
  }

  updateFoods(dt) {
    const p = this.player;
    for (const f of this.foods) {
      if (f.dead) continue;
      f.t += dt;
      f.mesh.position.y = this.groundY(f.x, f.z) + 1 + Math.sin(f.t * 2.5) * 0.25;
      f.mesh.rotation.y += dt * 1.5;
      if (dist(f.x, f.z, p.x, p.z) < 1.6) {
        f.dead = true;
        this.scene.remove(f.mesh);
        f.mesh.geometry.dispose();
        f.mesh.material.dispose();
        this.app.state.stats.ate++;
        this.gainDna(this.eraData.food.dna, f.x, f.z);
        addTrait(this.app.state, 'curiosity', 0.3);
        this.app.audio.eat();
      }
    }
    if (this.foods.filter((f) => !f.dead).length < this.eraData.food.n && Math.random() < dt * 2) this.spawnFood();
  }

  updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      pt.sprite.position.y += dt * 1.3;
      pt.sprite.material.opacity = clamp(pt.life / pt.max, 0, 1);
      if (pt.life <= 0) {
        this.scene.remove(pt.sprite);
        if (pt.sprite.userData.tex) pt.sprite.userData.tex.dispose();
        pt.sprite.material.dispose();
        this.particles.splice(i, 1);
      }
    }
  }

  updatePortal(dt) {
    const app = this.app;
    const req = this.eraData.req;
    if (!this.portal && organTotal(app.state.parts) >= req) {
      const a = rand(0, TAU), r = rand(14, 22);
      const x = clamp(Math.cos(a) * r, -this.size * 0.6, this.size * 0.6);
      const z = clamp(Math.sin(a) * r, -this.size * 0.6, this.size * 0.6);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.35, 12, 32),
        new THREE.MeshStandardMaterial({ color: this.eraData.accent, emissive: this.eraData.accent, emissiveIntensity: 0.8, transparent: true, opacity: 0.9 }));
      ring.position.set(x, this.groundY(x, z) + 2.4, z);
      ring.rotation.x = Math.PI / 2;
      this.scene.add(ring);
      this.portal = { x, z, mesh: ring, t: 0 };
      this.app.audio.open();
      this.app.toast('进化之门已开启');
    }
    if (this.portal) {
      this.portal.t += dt;
      this.portal.mesh.rotation.z += dt * 1.2;
      this.portal.mesh.position.y = this.groundY(this.portal.x, this.portal.z) + 2.4 + Math.sin(this.portal.t * 2) * 0.2;
      if (dist(this.portal.x, this.portal.z, this.player.x, this.player.z) < 2.6) {
        this.app.audio.open();
        this.nextEra();
      }
    }
  }

  nextEra() {
    this.app.state.dna = this.app.state.dna;
    if (this.era >= CREATURE_ERAS.length - 1) {
      this.app.advanceStage('tribe');
      return;
    }
    const info = CREATURE_ERAS[this.era + 1];
    this.app.transition.play(info).then(() => {
      if (this.running) this.loadEra(this.era + 1);
    });
  }

  resetEntity(e) {
    const a = rand(0, TAU), r = rand(24, this.size * 0.6);
    e.x = Math.cos(a) * r; e.z = Math.sin(a) * r;
    e.vx = 0; e.vz = 0;
  }

  killEntity(e) {
    e.dead = true;
    e.respawn = rand(6, 12);
    e.model.visible = false;
    this.app.state.stats.kills++;
    addTrait(this.app.state, 'aggression', 1.5);
    this.gainDna(e.sp.dna, e.x, e.z);
    this.app.audio.eat();
    this.syncHud();
  }

  killPlayer() {
    const p = this.player;
    this.app.state.stats.deaths++;
    p.hp = p.maxHp * 0.6;
    p.invuln = 2.5;
    p.x = 0; p.z = 0; p.vx = 0; p.vz = 0;
    const lost = Math.floor(this.app.state.dna * 0.2);
    this.app.state.dna -= lost;
    this.float(p, '被击倒了…', '#ff8fa8');
    this.app.audio.death();
  }

  updateCamera(dt) {
    const p = this.player;
    const drag = this.keys.consumeDrag();
    this.yaw -= drag.dx * 0.005;
    this.pitch = clamp(this.pitch + drag.dy * 0.004, 0.12, 1.25);
    const w = this.keys.consumeWheel();
    if (w) this.dist = clamp(this.dist + w * 0.02, 7, 34);
    const cx = p.x - Math.sin(this.yaw) * Math.cos(this.pitch) * this.dist;
    const cz = p.z - Math.cos(this.yaw) * Math.cos(this.pitch) * this.dist;
    const cy = this.groundY(p.x, p.z) + Math.sin(this.pitch) * this.dist + 2;
    this.camera.position.set(cx, cy, cz);
    this.camera.lookAt(p.x, this.groundY(p.x, p.z) + 1.6, p.z);
    this.sun.position.set(p.x + 40, 70, p.z + 30);
    this.sun.target.position.set(p.x, 0, p.z);
    this.sun.target.updateMatrixWorld();
  }

  syncHud() {
    const app = this.app;
    const req = this.eraData.req;
    app.hud.setHp(this.player.hp, this.player.maxHp);
    app.hud.setProgress(organTotal(app.state.parts), req, '器官 ' + organTotal(app.state.parts) + ' / ' + req);
    app.hud.setTraits(app.state.traits);
    app.hud.setBottom('<div class="chip">DNA <b>' + Math.round(app.state.dna) + '</b></div>' +
      '<div class="chip">同伴 <b>' + (this.allies.length + this.offspring.length) + '</b></div>' +
      '<div class="chip">后代 <b>' + this.offspring.length + '</b></div>' +
      (this.player.stats.fly > 0 ? '<div class="chip">按住空格 飞行</div>' : '<div class="chip">空格 冲刺</div>') +
      '<div class="chip">Tab 进化</div><div class="chip">E 交互</div>');
    if (dist(this.player.x, this.player.z, this.npc.x, this.npc.z) < 6) app.hud.showTip(this.npc.cd > 0 ? this.npc.name + ' 正在恢复…' : '按 E 与 ' + this.npc.name + ' 互动', true);
    else if (this.mate && dist(this.player.x, this.player.z, this.mate.x, this.mate.z) < 5) app.hud.showTip('按 E 向同类求偶', true);
    else if (dist(this.player.x, this.player.z, this.nest.x, this.nest.z) < 5) app.hud.showTip(this.nest.eggMesh ? '卵正在孵化…' : '这是你的巢穴，求偶后可在此孵化', true);
    else if (this.portal) app.hud.showTip('进化之门已开启 — 前往光门', true);
    else app.hud.hideTip();
  }

  render() {
    const w = this.world;
    if (!w) return;
    if (w.composer) {
      try { w.composer.render(); }
      catch (e) {
        console.error('后处理渲染失败，回退到直接渲染', e);
        try { w.composer.dispose(); } catch (_) {}
        w.composer = null;
      }
    }
    if (!w.composer && this.renderer && this.scene) this.renderer.render(this.scene, this.camera);
    if (!w.healthDone) {
      w.healthFrames = (w.healthFrames || 0) + 1;
      if (frameIsBlack(this.renderer)) w.blackStreak = (w.blackStreak || 0) + 1;
      else w.blackStreak = 0;
      if (w.blackStreak >= 3) {
        w.healthDone = true;
        applySafeMode(w, this.eraData);
        this.renderer.render(this.scene, this.camera);
        const info = glInfo(this.renderer);
        this.app.toast('已启用安全渲染模式');
        if (this.app.showFatal) this.app.showFatal('黑屏自检：' + info.renderer + ' / WebGL2=' + info.webgl2);
      } else if (w.healthFrames > 8) {
        w.healthDone = true;
      }
    }
  }
}
