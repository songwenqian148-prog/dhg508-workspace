'use strict';
/* =========================================================================
   陋巷纪年 · game/entities —— 人与猫的生成、实体种类表
   ========================================================================= */
function clearEntities() {
  for (const c of cats) if (c.rig) scene.remove(c.rig.g);
  for (const h of humans) if (h.rig) scene.remove(h.rig.g);
  for (const m of mechs) if (m.rig) scene.remove(m.rig.g);
  for (const s of sonics) { scene.remove(s.base); scene.remove(s.ring); if (s.extra) for (const m of s.extra) scene.remove(m); }
  for (const t of temps) if (t.rig) scene.remove(t.rig.g);
  if (droneObj) { scene.remove(droneObj.rig.g); droneObj = null; }
  for (const w of warnings) scene.remove(w.mesh);
  if (nest && nest.pups) for (const p of nest.pups) if (p.rig) scene.remove(p.rig.g);
  if (partner) { scene.remove(partner.rig.g); partner = null; }
  for (const ev of activeEvents) if (ev.marker) scene.remove(ev.marker);
  for (const hp of hoardPickups) if (hp.rig) scene.remove(hp.rig);
  hoardPickups.length = 0;
  cats = []; humans = []; mechs = []; sonics = []; temps = []; warnings = []; activeEvents = [];
  if (player && player.rig) { scene.remove(player.rig.g); }
  player = null;
}

const HUMAN_KINDS = {
  peasant: { spd: 1.35, det: 4.2, dmg: 8, cause: '被流民一棍打中', climb: false },
  merchant: { spd: 1.3, det: 4.0, dmg: 7, cause: '被商人踢开', climb: false },
  soldier: { spd: 1.7, det: 5.0, dmg: 12, cause: '被士兵的靴子踏中', climb: false },
  doc: { spd: 1.15, det: 3.8, dmg: 6, cause: '被瘟疫医生的捕网罩住', climb: false },
  monk: { spd: 1.15, det: 3.6, dmg: 5, cause: '被修士的扫帚扫飞', climb: false },
  officer: { spd: 1.55, det: 4.6, dmg: 10, cause: '被官差一杖击碎', climb: false },
  porter: { spd: 1.45, det: 4.4, dmg: 9, cause: '被抬棺人一脚踩中', climb: false },
  plague: { spd: 1.2, det: 4.0, dmg: 6, cause: '被人群踩在脚下', climb: false },
  doctor1910: { spd: 1.3, det: 4.2, dmg: 7, cause: '被防疫队扣住', climb: false },
  soldier1910: { spd: 1.75, det: 5.2, dmg: 12, cause: '被乱枪与靴子惊亡', climb: false },
  laborer1910: { spd: 1.45, det: 4.4, dmg: 9, cause: '被劳工的铁锹拍中', climb: false },
  worker: { spd: 1.45, det: 4.4, dmg: 9, cause: '被工人一锹拍中', climb: false },
  cadre: { spd: 1.4, det: 4.6, dmg: 9, cause: '被干部一脚踏平', climb: false },
  catcher: { spd: 1.95, det: 5.8, dmg: 15, cause: '被除四害的捕鼠队当街打死', climb: false, hunter: true },
  civil: { spd: 1.45, det: 4.0, dmg: 7, cause: '被市民的扫帚赶死', climb: false },
  courier: { spd: 1.8, det: 4.2, dmg: 8, cause: '被外卖车碾过', climb: false },
  sanitizer: { spd: 1.35, det: 5.2, dmg: 13, cause: '被消杀队的药雾呛死', climb: false },
  stampede: { spd: 2.3, det: 0, dmg: 22, cause: '被逃难的人流踩成薄片', climb: false },
  plagueBoat: { spd: 1.2, det: 0, dmg: 4, cause: '被船工的木桨拍中', climb: false }
};

function spawnEntities() {
  const e = ERAS[eraIdx];
  for (let k = 0; k < e.cats; k++) {
    const p = randWalkable(farFromSpawn(10));
    if (p) spawnCat(p.x + 0.5, p.y + 0.5);
  }
  for (const kind in e.humans) {
    for (let k = 0; k < e.humans[kind]; k++) {
      const p = randWalkable(farFromSpawn(9));
      if (p) spawnHuman(kind, p.x + 0.5, p.y + 0.5);
    }
  }
  for (let k = 0; k < e.mechs; k++) spawnMech();
  for (let k = 0; k < e.sonics; k++) spawnSonic();
}
function spawnCat(x, z) {
  // 白猫少见一点；整体缩到 0.62（原来 0.95，比人还胖一圈）
  const r = Math.random();
  const key = r < 0.28 ? 'black' : r < 0.56 ? 'orange' : r < 0.88 ? 'gray' : 'white';
  const rig = buildCat(key, 0.62);
  scene.add(rig.g);
  const c = {
    kind: 'cat', x: x, z: z, hx: x, hz: z, wx: x, wz: z, state: 'patrol', giveUp: 0,
    atkCd: 0, cue: 0, hp: 100, face: 0, rot: 0, rig: rig, fedT: 0, radius: 0.2, climb: true, target: null
  };
  cats.push(c);
  return c;
}
function spawnHuman(kind, x, z, opt) {
  const o = opt || {};
  const rig = buildHuman(kind, 1.0);
  scene.add(rig.g);
  const h = {
    kind: kind, x: x, z: z, hx: x, hz: z, wx: x, wz: z, state: 'patrol', atkCd: 0, cue: 0,
    hp: 100, face: 0, rot: 0, rig: rig, temp: o.temp || 0, chaseT: 0, fleeing: o.fleeing || false,
    cross: o.cross || null, radius: 0.2, climb: false, hunter: !!(HUMAN_KINDS[kind] && HUMAN_KINDS[kind].hunter)
  };
  humans.push(h);
  return h;
}
function spawnMech() {
  let path = null;
  for (let tries = 0; tries < 40 && !path; tries++) {
    const hor = Math.random() < 0.5;
    const line = hor ? ri(3, H - 4) : ri(3, W - 4);
    let run = 0, start = -1, best = null;
    for (let c = 2; c < (hor ? W - 2 : H - 2); c++) {
      const x = hor ? c : line, y = hor ? line : c;
      if (walkableFor(x + 0.5, y + 0.5, false)) { if (run === 0) start = c; run++; }
      else { if (run >= 10 && (!best || run > best.run)) best = { run: run, start: start }; run = 0; }
    }
    if (run >= 10 && (!best || run > best.run)) best = { run: run, start: start };
    if (best) path = hor ? { ax: best.start + 0.5, az: line + 0.5, bx: best.start + best.run - 0.5, bz: line + 0.5 }
      : { ax: line + 0.5, az: best.start + 0.5, bx: line + 0.5, bz: best.start + best.run - 0.5 };
  }
  if (!path) return;
  const rig = buildMech();
  scene.add(rig.g);
  mechs.push({ ax: path.ax, az: path.az, bx: path.bx, bz: path.bz, t: Math.random(), dir: 1, spd: 0.9, x: path.ax, z: path.az, face: 0, rot: 0, rig: rig, life: 0 });
}
function spawnSonic() {
  const p = randWalkable(farFromSpawn(6));
  if (!p) return;
  const base = buildSonic();
  base.position.set(p.x + 0.5, GROUND_Y, p.y + 0.5);
  scene.add(base);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 36),
    new THREE.MeshBasicMaterial({ color: 0x7ad8ff, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(p.x + 0.5, GROUND_Y + 0.05, p.y + 0.5);
  ring.visible = false;
  scene.add(ring);
  sonics.push({ x: p.x + 0.5, z: p.y + 0.5, r: 4.6, pulseT: rand(1.5, 5), ringT: 0, base: base, ring: ring, extra: [] });
}
function ratSkin() {
  if (hasMut('albino')) return 'white';
  if (player && player.skin) return player.skin;
  return RAT_COLORS[Math.floor(Math.random() * RAT_COLORS.length)];
}
const RAT_COLORS = ['agouti', 'gray', 'brown', 'black'];
