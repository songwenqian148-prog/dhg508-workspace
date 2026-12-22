import * as THREE from 'three';
import { rand, clamp, lerp, dist, TAU } from '../core/utils.js';
import { computeStats, organTotal, addTrait } from '../core/state.js';
import { SPECIES } from '../data/species.js';
import { TRIBE_ERA, STAGE_LABEL } from '../data/stages.js';
import { wonderFor } from '../data/wonders.js';
import { PART_MAP, meetsRequires, canUnlock } from '../data/parts.js';
import { BUILDING_MAP, buildingCost } from '../data/buildings.js';
import { getRenderer, createWorld, heightAt, updateMotes, buildComposer, frameIsBlack, applySafeMode, glInfo } from '../render/threeCtx.js';
import { buildCreature, buildNpcCreature } from '../render/creatureModel.js';
import { textSprite } from '../render/textSprite.js';

const ORDERS = ['跟随', '采集', '进攻'];

export class TribeStage {
  constructor(app) {
    this.app = app;
    this.members = [];
    this.rivals = [];
    this.resources = [];
    this.particles = [];
    this.time = 0;
    this.running = false;
    this.yaw = 0;
    this.pitch = 0.55;
    this.dist = 18;
    this.food = 0;
    this.order = 0;
  }

  async start() {
    const app = this.app;
    app.state.stage = 'tribe';
    app.hud.show(STAGE_LABEL.tribe);
    document.getElementById('cellCanvas').classList.add('hidden');
    document.getElementById('gl').classList.remove('hidden');
    this.renderer = getRenderer();
    this.eraData = TRIBE_ERA;
    this.app.state.era = 0;
    this.load();
    this.running = true;
  }

  load() {
    const app = this.app;
    const era = TRIBE_ERA;
    if (this.world) this.disposeWorld();
    this.world = createWorld(era);
    this.scene = this.world.scene;
    this.camera = this.world.camera;
    this.sun = this.world.sun;
    this.size = era.world.w;

    const p = app.state.parts;
    const stats = computeStats(p, app.state.traits);
    const built = buildCreature(p, app.state.traits, { scale: 0.8 + organTotal(p) * 0.035 });
    this.player = {
      x: 0, z: 0, vx: 0, vz: 0, yaw: 0, hp: stats.maxHp, maxHp: stats.maxHp,
      stats, model: built.group, built, hurt: 0, invuln: 1.5, dashT: 0, dashCd: 0, speed: 0
    };
    built.group.position.set(0, this.groundY(0, 0), 0);
    this.scene.add(built.group);

    this.camp = { x: 0, z: -10 };
    this.buildCamp();

    this.structures = {};
    this.gardenT = 0;
    for (const id in app.state.structures) {
      const lv = app.state.structures[id];
      for (let i = 0; i < lv; i++) this.addStructureMesh(id, i);
    }

    this.members = [];
    this.rivals = [];
    this.resources = [];
    this.particles = [];
    this.portal = null;
    this.endingStarted = false;
    this.food = 0;

    const initial = clamp(1 + Math.floor(app.state.stats.allies / 2) + Math.floor(app.state.traits.social / 18) + Math.min(4, app.state.stats.offspring || 0), 1, 8);
    for (let i = 0; i < initial; i++) this.addMember();
    for (let i = 0; i < 6; i++) this.spawnRival();
    for (let i = 0; i < 16; i++) this.spawnResource();

    const npcBuilt = buildCreature({ nucleus: 4, voice: 3, plume: 2 }, { aggression: 0, social: 100, curiosity: 100 }, { scale: 1.5 });
    npcBuilt.group.position.set(3, this.groundY(3, -10), -10);
    this.scene.add(npcBuilt.group);
    this.npc = { name: wonderFor(era).name, x: 3, z: -10, model: npcBuilt.group, built: npcBuilt, t: 0, cd: 0, first: true };
    this.wonder = wonderFor(era);

    app.screens.showIntro(era, () => {});
    this.syncHud();
  }

  buildCamp() {
    const g = new THREE.Group();
    const tent = new THREE.Mesh(new THREE.ConeGeometry(3, 4, 6), new THREE.MeshStandardMaterial({ color: '#8a6a4a', roughness: 0.9 }));
    tent.position.set(this.camp.x, this.groundY(this.camp.x, this.camp.z) + 2, this.camp.z);
    tent.castShadow = true;
    g.add(tent);
    const fire = new THREE.Mesh(new THREE.ConeGeometry(0.8, 1.6, 6), new THREE.MeshStandardMaterial({ color: '#ff9a4d', emissive: '#ff6a20', emissiveIntensity: 1.2 }));
    fire.position.set(this.camp.x + 3, this.groundY(this.camp.x + 3, this.camp.z) + 0.8, this.camp.z + 2);
    g.add(fire);
    const light = new THREE.PointLight(0xff8a40, 2, 20);
    light.position.copy(fire.position);
    g.add(light);
    this.fire = fire;
    this.scene.add(g);
    this.campGroup = g;
  }

  popCap() {
    const huts = this.app.state.structures.hut || 0;
    return 2 + huts * 2 + (this.player ? this.player.stats.popCap : 0);
  }

  openBuild() {
    this.app.screens.openBuild(this.app.state, () => ({ food: this.food, popCap: this.popCap() }), (id) => this.buildStructure(id));
  }

  buildStructure(id) {
    const app = this.app;
    const b = BUILDING_MAP[id];
    if (!b) return false;
    const lv = app.state.structures[id] || 0;
    if (lv >= b.max) return false;
    const cost = buildingCost(b, lv);
    if (this.food < cost) { app.hud.showTip('资源不足，无法建造', false); return false; }
    this.food -= cost;
    app.state.structures[id] = lv + 1;
    app.state.stats.built++;
    addTrait(app.state, 'social', 1);
    this.addStructureMesh(id, lv);
    app.audio.build();
    this.float({ x: this.camp.x, z: this.camp.z }, b.name + ' 建成', '#ffd080');
    app.toast(b.name + ' 建成（等级 ' + (lv + 1) + '）');
    this.syncHud();
    return true;
  }

  addStructureMesh(id, level) {
    const idx = Object.keys(BUILDING_MAP).indexOf(id);
    const total = Object.keys(BUILDING_MAP).length;
    const a = (idx / total) * TAU + level * 0.5;
    const r = 6 + level * 2.4;
    const x = this.camp.x + Math.cos(a) * r;
    const z = this.camp.z + Math.sin(a) * r;
    const y = this.groundY(x, z);
    let mesh = null;
    if (id === 'campfire') {
      mesh = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.5, 6),
        new THREE.MeshStandardMaterial({ color: '#ff9a4d', emissive: '#ff6a20', emissiveIntensity: 1.1 }));
      mesh.position.set(x, y + 0.75, z);
      const light = new THREE.PointLight(0xff8a40, 1.5, 14);
      light.position.set(x, y + 1.2, z);
      this.scene.add(light);
    } else if (id === 'hut') {
      mesh = new THREE.Mesh(new THREE.ConeGeometry(1.8, 2.6, 6),
        new THREE.MeshStandardMaterial({ color: '#8a6a4a', roughness: 0.9 }));
      mesh.position.set(x, y + 1.3, z);
    } else if (id === 'wall') {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.4, 0.4),
        new THREE.MeshStandardMaterial({ color: '#6a5636', roughness: 0.95 }));
      mesh.position.set(x, y + 0.7, z);
      mesh.rotation.y = a;
    } else if (id === 'totem') {
      mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 3.2, 6),
        new THREE.MeshStandardMaterial({ color: '#7a5a3a', roughness: 0.9 }));
      mesh.position.set(x, y + 1.6, z);
      const top = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8),
        new THREE.MeshStandardMaterial({ color: '#d0b060', emissive: '#a08030', emissiveIntensity: 0.3 }));
      top.position.set(x, y + 3.4, z);
      top.castShadow = true;
      this.scene.add(top);
    } else if (id === 'garden') {
      mesh = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 0.25, 12),
        new THREE.MeshStandardMaterial({ color: '#3a6a34', roughness: 1 }));
      mesh.position.set(x, y + 0.12, z);
      for (let i = 0; i < 4; i++) {
        const crop = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.6, 5),
          new THREE.MeshStandardMaterial({ color: '#8fd060', roughness: 0.8 }));
        crop.position.set(x + Math.cos(i * 1.6) * 1, y + 0.5, z + Math.sin(i * 1.6) * 1);
        this.scene.add(crop);
      }
    }
    if (mesh) { mesh.castShadow = true; mesh.receiveShadow = true; this.scene.add(mesh); }
  }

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

  stop() { this.running = false; this.disposeWorld(); this.world = null; }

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
    const built = buildCreature(p, this.app.state.traits, { scale: 0.8 + organTotal(p) * 0.035 });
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
    this.syncHud();
  }

  groundY(x, z) { return heightAt(x, z, this.eraData); }

  addMember() {
    const sp = SPECIES.tribesman;
    const built = buildNpcCreature(sp, { scale: 0.85 });
    const x = this.player.x + rand(-3, 3), z = this.player.z + rand(-3, 3);
    built.group.position.set(x, this.groundY(x, z), z);
    this.scene.add(built.group);
    this.members.push({ sp, x, z, vx: 0, vz: 0, hp: 70, maxHp: 70, yaw: 0, model: built.group, built, hurt: 0, dead: false, carrying: false, target: null, speed: 0, r: 1 });
    this.app.state.stats.allies++;
  }

  spawnRival() {
    const sp = SPECIES.rival;
    const a = rand(0, TAU), r = rand(22, this.size * 0.6);
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const built = buildNpcCreature(sp, { scale: 0.9 });
    built.group.position.set(x, this.groundY(x, z), z);
    this.scene.add(built.group);
    this.rivals.push({ sp, x, z, vx: 0, vz: 0, hp: sp.hp, maxHp: sp.hp, yaw: 0, model: built.group, built, hurt: 0, dead: false, speed: 0, r: 1, atkCd: 0 });
  }

  spawnResource() {
    const a = rand(0, TAU), r = rand(10, this.size * 0.62);
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 0),
      new THREE.MeshStandardMaterial({ color: '#8ff0c0', emissive: '#4fd0a0', emissiveIntensity: 0.5, roughness: 0.4 }));
    m.position.set(x, this.groundY(x, z) + 0.9, z);
    m.castShadow = true;
    this.scene.add(m);
    this.resources.push({ x, z, mesh: m, dead: false, t: rand(0, TAU) });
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
    if (app.screens.buildOpen()) {
      if (k === 'b' || k === 'escape') { app.screens.closeBuild(); this.app.save(); }
      return;
    }
    if (k === 'tab' || k === 'escape') { app.openEvolve(); return; }
    if (k === 'b') { app.openBuild(); return; }
    if (k === 'p') { this.toggleFX(); return; }
    if (k === 'o') { applySafeMode(this.world, this.eraData); this.renderer.render(this.scene, this.camera); this.app.toast('安全渲染模式'); return; }
    if (k === 'i') {
      const info = glInfo(this.renderer);
      this.app.toast(info.renderer + ' · WebGL2=' + info.webgl2 + ' · 后处理=' + (this.world && this.world.composer ? '开' : '关') + (this.world && this.world.safe ? ' · 安全模式' : ''));
      return;
    }
    if (k === 'space') this.tryDash();
    if (k === 'e') this.interact();
    if (k === 'f') this.cycleOrder();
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
    if (p.dashCd <= 0) { p.dashT = 0.22; p.dashCd = p.stats.dashCd; this.app.audio.tone(520, 0.14, 'square', 0.03); }
  }

  cycleOrder() {
    this.order = (this.order + 1) % ORDERS.length;
    this.app.toast('族人指令：' + ORDERS[this.order]);
    this.app.audio.build();
    this.syncHud();
  }

  interact() {
    const app = this.app;
    const p = this.player;
    if (dist(p.x, p.z, this.npc.x, this.npc.z) < 6) { this.interactWonder(); return; }
    let best = null, bd = 4;
    for (const r of this.resources) {
      if (r.dead) continue;
      const d = dist(p.x, p.z, r.x, r.z);
      if (d < bd) { bd = d; best = r; }
    }
    if (best) { this.collect(best, true); return; }
    if (dist(p.x, p.z, this.camp.x, this.camp.z) < 5) { this.deposit(); return; }
    app.hud.showTip('靠近资源按 E 采集，回到营地按 E 存入', false);
  }

  collect(r, byPlayer) {
    r.dead = true;
    this.scene.remove(r.mesh);
    r.mesh.geometry.dispose();
    r.mesh.material.dispose();
    this.food++;
    this.app.audio.eat();
    this.float({ x: r.x, z: r.z }, '+1 资源', '#8ff0c0');
    this.syncHud();
  }

  deposit() {
    if (this.food <= 0) return;
    const app = this.app;
    const built = Math.floor(this.food / 3);
    if (built > 0) {
      this.food -= built * 3;
      app.state.stats.built += built;
      app.state.totalDna += built * 2;
      app.state.dna += built * 2;
      addTrait(app.state, 'social', 1.5);
      if (this.members.length < this.popCap() && Math.random() < 0.7) this.addMember();
      app.audio.build();
      this.float({ x: this.camp.x, z: this.camp.z }, '营地发展 +' + built, '#ffd080');
    } else {
      this.float({ x: this.camp.x, z: this.camp.z }, '资源不足', '#9fbdd4');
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
    else if (a.effect === 'dna') {
      app.state.dna += a.amount || 6;
      app.state.totalDna += a.amount || 6;
      this.float({ x: this.npc.x, z: this.npc.z }, '+' + (a.amount || 6) + ' DNA', '#8ff0c0');
    } else if (a.effect === 'heal') {
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + this.player.maxHp * 0.5);
      this.float({ x: this.npc.x, z: this.npc.z }, '生命恢复', '#8ff0c0');
    } else if (a.effect === 'ally') {
      if (this.members.filter((m) => !m.dead).length < this.popCap()) {
        this.addMember();
        this.float({ x: this.npc.x, z: this.npc.z }, '族人加入', '#6ff0d0');
      } else {
        app.hud.showTip('人口已达上限，先建造茅屋', false);
      }
    }
    this.npc.cd = 14;
    this.app.audio.up();
    this.syncHud();
    this.app.save();
  }

  grantMutation(x, z) {
    const st = this.app.state;
    const cand = [];
    for (const id in PART_MAP) {
      const o = PART_MAP[id];
      if (o.requires && canUnlock(o, st.stage) && meetsRequires(o, st.parts) && (st.parts[id] || 0) < o.max) cand.push(id);
    }
    if (cand.length) {
      const id = cand[Math.floor(Math.random() * cand.length)];
      st.parts[id] = (st.parts[id] || 0) + 1;
      this.refreshStats();
      this.float({ x, z }, '进化：' + PART_MAP[id].name + ' Lv' + st.parts[id], '#d8b0ff');
    } else {
      st.dna += 6; st.totalDna += 6;
      this.float({ x, z }, '+6 DNA', '#8ff0c0');
    }
  }

  float(pos, text, color) {
    const s = textSprite(text, color);
    s.position.set(pos.x, 3, pos.z);
    this.scene.add(s);
    this.particles.push({ sprite: s, life: 1.5, max: 1.5 });
  }

  update(dt) {
    if (!this.running || !this.scene) return;
    if (this.app.transition.playing) { this.render(); return; }
    this.time += dt;
    if (this.app.interact.active || this.app.screens.evolveOpen() || this.app.screens.buildOpen() || this.app.screens.introOpen()) { this.updateCamera(dt); this.render(); return; }
    this.updatePlayer(dt);
    this.updateMembers(dt);
    this.updateRivals(dt);
    this.updateResources(dt);
    this.updateBuildings(dt);
    this.updateParticles(dt);
    this.updatePortal(dt);
    this.updateCamera(dt);
    updateMotes(this.world.motes, dt, this.time);
    this.npc.t += dt;
    if (this.npc.cd > 0) this.npc.cd -= dt;
    if (this.npc.built) this.npc.built.update(dt, 0);
    if (this.fire) this.fire.material.emissiveIntensity = 1 + Math.sin(this.time * 8) * 0.3;
    this.syncHud();
  }

  updatePlayer(dt) {
    const p = this.player;
    const inp = this.app.input;
    p.hurt = Math.max(0, p.hurt - dt);
    p.invuln = Math.max(0, p.invuln - dt);
    p.dashCd = Math.max(0, p.dashCd - dt);
    p.hp = Math.min(p.maxHp, p.hp + p.stats.regen * dt);
    const ax = inp.axis();
    let mx = ax.x, mz = ax.y;
    if (Math.abs(mx) + Math.abs(mz) > 0.01) {
      const cos = Math.cos(this.yaw), sin = Math.sin(this.yaw);
      const wx = -mx * cos - mz * sin, wz = mx * sin - mz * cos;
      const len = Math.hypot(wx, wz) || 1;
      mx = wx / len; mz = wz / len;
    } else { mx = 0; mz = 0; }
    const speed = p.stats.speed * 0.055;
    if (p.dashT > 0) { p.dashT -= dt; p.vx = mx * speed * 3.2; p.vz = mz * speed * 3.2; }
    else { p.vx = lerp(p.vx, mx * speed, 1 - Math.exp(-10 * dt)); p.vz = lerp(p.vz, mz * speed, 1 - Math.exp(-10 * dt)); }
    p.x += p.vx * dt; p.z += p.vz * dt;
    const lim = this.size * 0.72;
    p.x = clamp(p.x, -lim, lim); p.z = clamp(p.z, -lim, lim);
    p.speed = Math.hypot(p.vx, p.vz);
    if (p.speed > 0.3) p.yaw = Math.atan2(p.vx, p.vz);
    p.model.rotation.y = p.yaw;
    p.model.position.set(p.x, this.groundY(p.x, p.z), p.z);
    p.built.update(dt, p.speed);
  }

  updateMembers(dt) {
    const order = ORDERS[this.order];
    const atkMul = 1 + 0.4 * (this.app.state.structures.totem || 0);
    for (const m of this.members) {
      if (m.dead) continue;
      let gx = this.player.x, gz = this.player.z;
      if (order === '采集') {
        if (m.carrying) { gx = this.camp.x; gz = this.camp.z; if (dist(m.x, m.z, this.camp.x, this.camp.z) < 3) { m.carrying = false; this.food++; this.syncHud(); } }
        else {
          let best = null, bd = 999;
          for (const r of this.resources) { if (r.dead) continue; const d = dist(m.x, m.z, r.x, r.z); if (d < bd) { bd = d; best = r; } }
          if (best) { gx = best.x; gz = best.z; if (bd < 2) { this.collect(best, false); m.carrying = true; } }
          else { gx = this.camp.x; gz = this.camp.z; }
        }
      } else if (order === '进攻') {
        let best = null, bd = 999;
        for (const r of this.rivals) { if (r.dead) continue; const d = dist(m.x, m.z, r.x, r.z); if (d < bd) { bd = d; best = r; } }
        if (best) {
          gx = best.x; gz = best.z;
          if (bd < m.r + best.r + 1.4) {
            best.hp -= 8 * atkMul * dt; best.hurt = 0.1;
            if (best.hp <= 0) this.killRival(best);
          }
        }
      }
      this.moveTo(m, gx, gz, 6.5, dt);
    }
  }

  updateRivals(dt) {
    const p = this.player;
    for (const r of this.rivals) {
      if (r.dead) continue;
      r.atkCd = Math.max(0, r.atkCd - dt);
      r.hurt = Math.max(0, r.hurt - dt);
      let target = p, bd = 30;
      for (const m of this.members) {
        if (m.dead) continue;
        const d = dist(r.x, r.z, m.x, m.z);
        if (d < bd) { bd = d; target = m; }
      }
      const d = dist(r.x, r.z, target.x, target.z) || 1;
      if (d < 26) {
        this.moveTo(r, target.x, target.z, 5.5, dt);
        if (d < r.r + 1.4) {
          if (target === p) {
            if (p.invuln <= 0) { p.hp -= Math.max(1, r.sp.atk * 1.2 - p.stats.armor) * dt; p.hurt = 0.1; if (p.hp <= 0) this.killPlayer(); }
          } else {
            target.hp -= 6 * dt; target.hurt = 0.1;
            if (target.hp <= 0) this.killMember(target);
          }
        }
      } else {
        r.wt = (r.wt || 0) - dt;
        if (r.wt <= 0) { r.wt = rand(1.5, 3.5); const a = rand(0, TAU); r.wx = Math.cos(a); r.wz = Math.sin(a); }
        this.moveTo(r, r.x + r.wx * 5, r.z + r.wz * 5, 2.5, dt);
      }
    }
  }

  moveTo(ent, gx, gz, sp, dt) {
    const d = dist(ent.x, ent.z, gx, gz) || 1;
    if (d < 0.4) { ent.built.update(dt, 0); return; }
    ent.vx = lerp(ent.vx, (gx - ent.x) / d * sp, 1 - Math.exp(-5 * dt));
    ent.vz = lerp(ent.vz, (gz - ent.z) / d * sp, 1 - Math.exp(-5 * dt));
    ent.x += ent.vx * dt; ent.z += ent.vz * dt;
    const lim = this.size * 0.72;
    ent.x = clamp(ent.x, -lim, lim); ent.z = clamp(ent.z, -lim, lim);
    ent.speed = Math.hypot(ent.vx, ent.vz);
    if (ent.speed > 0.2) ent.yaw = Math.atan2(ent.vx, ent.vz);
    ent.model.rotation.y = ent.yaw;
    ent.model.position.set(ent.x, this.groundY(ent.x, ent.z), ent.z);
    ent.built.update(dt, ent.speed);
  }

  updateResources(dt) {
    for (const r of this.resources) {
      if (r.dead) continue;
      r.t += dt;
      r.mesh.rotation.y += dt;
      r.mesh.position.y = this.groundY(r.x, r.z) + 0.9 + Math.sin(r.t * 2) * 0.2;
    }
    if (this.resources.filter((r) => !r.dead).length < 8 && Math.random() < dt * 1.5) this.spawnResource();
  }

  updateBuildings(dt) {
    const st = this.app.state.structures;
    const p = this.player;
    const campHeal = (st.campfire || 0) * 0.6;
    if (campHeal > 0) {
      if (dist(p.x, p.z, this.camp.x, this.camp.z) < 12) p.hp = Math.min(p.maxHp, p.hp + campHeal * dt);
      for (const m of this.members) {
        if (!m.dead && dist(m.x, m.z, this.camp.x, this.camp.z) < 12) m.hp = Math.min(m.maxHp, m.hp + campHeal * dt);
      }
    }
    const wallLv = st.wall || 0;
    if (wallLv > 0) {
      for (const r of this.rivals) {
        if (r.dead) continue;
        if (dist(r.x, r.z, this.camp.x, this.camp.z) < 10) {
          r.hp -= 4 * wallLv * dt;
          r.hurt = 0.1;
          if (r.hp <= 0) this.killRival(r);
        }
      }
    }
    const gardenLv = st.garden || 0;
    if (gardenLv > 0) {
      this.gardenT += dt * gardenLv;
      if (this.gardenT >= 12) {
        this.gardenT -= 12;
        this.food++;
        this.float({ x: this.camp.x, z: this.camp.z }, '农田 +1', '#8ff0c0');
      }
    }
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
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.4, 12, 32),
        new THREE.MeshStandardMaterial({ color: '#a8d8ff', emissive: '#a8d8ff', emissiveIntensity: 0.9, transparent: true, opacity: 0.9 }));
      const gx = this.camp.x, gz = this.camp.z - 16;
      ring.position.set(gx, this.groundY(gx, gz) + 3, gz);
      ring.rotation.x = Math.PI / 2;
      this.scene.add(ring);
      this.portal = { x: gx, z: gz, mesh: ring, t: 0 };
      this.app.audio.open();
      this.app.toast('最终进化之门已开启');
    }
    if (this.portal) {
      this.portal.t += dt;
      this.portal.mesh.rotation.z += dt * 1.2;
      if (this.portal.t > 1 && !this.endingStarted && dist(this.portal.x, this.portal.z, this.player.x, this.player.z) < 3) {
        this.endingStarted = true;
        this.app.audio.open();
        this.app.transition.play({ no: '纪 元 终', name: '智慧黎明', time: '约 20 万年前', accent: '#a8d8ff' })
          .then(() => this.app.goToEnding());
      }
    }
  }

  killRival(r) {
    r.dead = true;
    r.model.visible = false;
    this.app.state.stats.kills++;
    addTrait(this.app.state, 'aggression', 1.2);
    this.app.state.dna += 2;
    this.app.state.totalDna += 2;
    this.app.audio.eat();
    setTimeout(() => { if (this.running && this.scene) { r.dead = false; r.hp = r.maxHp; r.model.visible = true; const a = rand(0, TAU), rr = rand(22, this.size * 0.6); r.x = Math.cos(a) * rr; r.z = Math.sin(a) * rr; } }, 6000);
    this.syncHud();
  }

  killMember(m) {
    m.dead = true;
    m.model.visible = false;
    this.app.state.stats.deaths++;
    this.app.audio.death();
  }

  killPlayer() {
    const p = this.player;
    this.app.state.stats.deaths++;
    p.hp = p.maxHp * 0.6;
    p.invuln = 2.5;
    p.x = this.camp.x; p.z = this.camp.z; p.vx = 0; p.vz = 0;
    this.float(p, '退回营地…', '#ff8fa8');
    this.app.audio.death();
  }

  updateCamera(dt) {
    const p = this.player;
    const drag = this.app.input.consumeDrag();
    this.yaw -= drag.dx * 0.005;
    this.pitch = clamp(this.pitch + drag.dy * 0.004, 0.12, 1.25);
    const w = this.app.input.consumeWheel();
    if (w) this.dist = clamp(this.dist + w * 0.02, 8, 40);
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
    app.hud.setBottom('<div class="chip">族人 <b>' + this.members.filter((m) => !m.dead).length + '/' + this.popCap() + '</b></div>' +
      '<div class="chip">资源 <b>' + this.food + '</b></div>' +
      '<div class="chip">指令：<b>' + ORDERS[this.order] + '</b>（F 切换）</div>' +
      '<div class="chip">B 建造</div><div class="chip">Tab 进化</div><div class="chip">E 采集/存入/互动</div>');
    if (dist(this.player.x, this.player.z, this.npc.x, this.npc.z) < 6) app.hud.showTip(this.npc.cd > 0 ? this.npc.name + ' 正在恢复…' : '按 E 与 ' + this.npc.name + ' 互动', true);
    else if (dist(this.player.x, this.player.z, this.camp.x, this.camp.z) < 5) app.hud.showTip('按 E 存入资源　·　按 B 建造营地', true);
    else if (this.portal) app.hud.showTip('最终进化之门已开启 — 前往光门', true);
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
