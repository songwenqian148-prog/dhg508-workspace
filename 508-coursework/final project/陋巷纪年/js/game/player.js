'use strict';
/* =========================================================================
   陋巷纪年 · game/player —— 玩家鼠创建、属性、感知、觅食/饮水目标
   ========================================================================= */
function makePlayer(gen, genes, x, z) {
  if (player && player.rig) scene.remove(player.rig.g);
  const skin = hasMut('albino') ? 'white' : RAT_COLORS[(gen + Math.floor(Math.random() * 2)) % RAT_COLORS.length];
  player = {
    x: x, z: z, y: GROUND_Y, rot: 0, face: 0, carrying: 0, baitCarried: 0, scent: 8,
    hunger: 100, thirst: 100, stam: 100, hp: 100, dis: 0, hidden: false, alive: true,
    stagger: 0, collapsed: false, fleeT: 0, fx: 0, fz: 0, kbx: 0, kbz: 0, inv: 0,
    gen: gen, genes: Object.assign({}, genes), name: '', rig: null, skin: skin, radius: 0.13
  };
  let rec = null;
  for (const g of gens) if (g.gen === gen && !g.died) { rec = g; break; }
  if (rec) {
    player.name = rec.name;
    rec.genes = Object.assign({}, genes);
    rec.muts = mutations.slice();
  } else {
    player.name = pick(NAMES);
    gens.push({ gen: gen, name: player.name, born: currentYear(), died: null, cause: null, genes: Object.assign({}, genes), muts: mutations.slice() });
  }
  rebuildPlayerRig(skin, hasMut('giant'));
  // 第一视角下新建的鼠模型也要藏起来（换纪元/换代时会重建）
  if (typeof firstPerson !== 'undefined' && firstPerson && player.rig && player.rig.g) {
    player.rig.g.visible = false;
  }
  return player;
}
function rebuildPlayerRig(skin, big) {
  if (!player) return;
  if (player.rig) scene.remove(player.rig.g);
  const rig = buildRat(skin, big ? 0.52 : 0.47, { big: !!big });
  rig.g.traverse(function (m) {
    if (m.isMesh && m.material) { m.material = m.material.clone(); m.material.transparent = true; }
  });
  // 深色描边，让小小的老鼠在街景里一眼可见
  const hullMat = new THREE.MeshBasicMaterial({ color: 0x120d09, side: THREE.BackSide, transparent: true, opacity: 0.75 });
  const hull = new THREE.Mesh(rig.body.geometry, hullMat);
  hull.scale.setScalar(1.07);
  rig.root.add(hull);
  const hullHead = new THREE.Mesh(rig.head.children[0].geometry, hullMat);
  hullHead.scale.setScalar(1.09);
  rig.head.add(hullHead);
  scene.add(rig.g);
  rig.g.position.set(player.x, player.yv || GROUND_Y, player.z);
  rig.g.rotation.y = player.rot || 0;
  player.rig = rig;
}
function knockPlayer(fx, fz, str) {
  const dx = player.x - fx, dz = player.z - fz;
  const l = Math.sqrt(dx * dx + dz * dz) || 1;
  const k = 1 - getStat('knock');
  player.kbx = dx / l * str * k;
  player.kbz = dz / l * str * k;
}
function hurtPlayer(dmg, cause) {
  if (!player || !player.alive || state !== 'play') return;
  if (player.inv > 0) return;
  const real = dmg * (1 - getStat('defense'));
  player.hp -= real;
  player.inv = 0.65;
  vignetteFlash();
  sfx('hurt');
  burst(player.x, 0.42, player.z, '#a02018', 10, 1.6, 2.2);
  shake = Math.max(shake, 0.25);
  if (player.hp <= 0) die(cause);
}
function vignetteFlash() { UI.vignette(); }

function getStat(key) {
  let v = 0;
  for (const id of mutations) {
    const m = MUTATIONS.filter(function (q) { return q.id === id; })[0];
    if (m && m.mods && m.mods[key] !== undefined) v += m.mods[key];
  }
  return v;
}
function getGene(k) { return player ? player.genes[k] : 0; }

/* =========================================================================
   玩家：生存、移动、互动
   ========================================================================= */
function isAtNest(rad) { return nest.alive && dist2(player.x, player.z, nest.tx + 0.5, nest.ty + 0.5) < (rad || 1.4); }
function speedStat() {
  const ageMul = (typeof ageSpeedMul === 'function') ? ageSpeedMul() : 1;
  return 3.9 * (1 + getGene('speed') * 0.3 + getStat('speed'))
    * (player.hunger < 25 ? 0.72 : 1) * (player.hidden ? 0.6 : 1)
    * (player.carrying > 0 ? 0.95 : 1) * (player.stam < 20 ? 0.7 : 1)
    * (isNight ? (1 + getStat('nightSpeed') + 0.06) : 1) * ageMul;
}
function hungerRate() { return Math.max(0.35, 1 - getGene('hungerRes') * 0.32 - getStat('hunger') + (hasMut('giant') ? 0.1 : 0)); }
function thirstRate() { return Math.max(0.4, 1 - getGene('hungerRes') * 0.1 - getStat('thirst')); }
function carryMax() { return 3 + getStat('carry'); }
function nestCap() { return [0, 14, 30, 46][nest.level] + getStat('nestCap') + hoard.length; }
function stealthStat() {
  const v = getGene('stealth') * 0.45 + getStat('stealth');
  return clamp(v + (isNight ? getStat('nightStealth') + 0.08 : getStat('dayStealth')), -0.2, 0.75);
}
function detectR(det) {
  let r = det * (0.68 + player.scent / 100 * 0.55);
  r *= (1 - stealthStat() * 0.55);
  if (player.hidden) r *= 0.55;
  if (chan) r *= 1.35;
  if (isNight) r *= (typeof questFlags !== 'undefined' && questFlags.ming1640) ? 0.58 : 0.72;
  if (player.hidden && typeof questFlags !== 'undefined' && questFlags.sparrows1958) r *= 0.65;
  // 纪元规则可以在特定时段放大/缩小被发现的半径（如 1958 的锣声）
  if (typeof eraDetectMul === 'number' && eraDetectMul !== 1) r *= eraDetectMul;
  // 「高处的人」被惊动时会叫人来
  if (typeof hsDetectMul === 'number' && hsDetectMul !== 1) r *= hsDetectMul;
  return r;
}

function startChannel(type, dur, tx, ty) {
  chan = { type: type, dur: dur, t: 0, tx: tx, ty: ty };
  UI.setChannel(0);
}
function cancelChannel() { chan = null; UI.setChannel(-1); }

function findForageTarget() {
  let best = null, bd = 1.55;
  const px = Math.floor(player.x), py = Math.floor(player.z);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const tx = px + dx, ty = py + dy;
    if (!inMap(tx, ty)) continue;
    const t = map[idx(tx, ty)];
    if ((t === T.FOOD || t === T.POISON || t === T.CORPSE) && tileAmt[idx(tx, ty)] > 0) {
      const d = dist2(player.x, player.z, tx + 0.5, ty + 0.5);
      if (d < bd) { bd = d; best = { x: tx, y: ty, type: t, sealed: meta[idx(tx, ty)] === 1 }; }
    } else if (t === T.CRATE) {
      const d = dist2(player.x, player.z, tx + 0.5, ty + 0.5);
      if (d < bd) { bd = d; best = { x: tx, y: ty, type: t, sealed: false }; }
    }
  }
  return best;
}
function findWaterTarget() {
  let best = null, bd = 1.55;
  const px = Math.floor(player.x), py = Math.floor(player.z);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const tx = px + dx, ty = py + dy;
    if (!inMap(tx, ty)) continue;
    const t = map[idx(tx, ty)];
    if (t === T.WATER || t === T.PADDY) {
      const d = dist2(player.x, player.z, tx + 0.5, ty + 0.5);
      if (d < bd) { bd = d; best = { x: tx, y: ty, type: t }; }
    }
  }
  return best;
}
function findTrapTarget() {
  const px = Math.floor(player.x), py = Math.floor(player.z);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const tx = px + dx, ty = py + dy;
    if (inMap(tx, ty) && map[idx(tx, ty)] === T.TRAP) return { x: tx, y: ty };
  }
  return null;
}
