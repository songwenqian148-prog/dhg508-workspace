'use strict';
/* =========================================================================
   陋巷纪年 · game/ambient —— 环境事件、年代趣事
   ========================================================================= */
const AMBIENT = {
  fire: function () {
    const p = randWalkable(function (x, y) { return [T.GROUND, T.WOOD, T.DIRT].indexOf(getT(x, y)) >= 0 && dist2(x, y, player.x, player.z) > 4; });
    if (p) { startFire(p.x, p.y); startFire(p.x + 1, p.y); toast('走水了！火势在蔓延', 'warn'); chron('市街起火，火光冲天'); }
  },
  collapse: function () {
    const cands = [];
    for (let j = 2; j < H - 2; j++) for (let i = 2; i < W - 2; i++) {
      const t = getT(i, j);
      if ((t === T.WALL || t === T.WOOD) && (TILE_WALK[getT(i + 1, j)] || TILE_WALK[getT(i - 1, j)] || TILE_WALK[getT(i, j + 1)] || TILE_WALK[getT(i, j - 1)])) cands.push({ x: i, y: j });
    }
    if (!cands.length) return;
    const seed = pick(cands);
    const tiles = [seed];
    for (let k = 0; k < 5; k++) {
      const b = pick(tiles);
      const nx = b.x + ri(-1, 1), ny = b.y + ri(-1, 1);
      const t = getT(nx, ny);
      if ((t === T.WALL || t === T.WOOD) && !tiles.some(function (q) { return q.x === nx && q.y === ny; })) tiles.push({ x: nx, y: ny });
    }
    for (const tl of tiles) {
      const ring = makeRingMesh('#e03028', 0.9);
      ring.position.set(tl.x + 0.5, GROUND_Y + 0.2, tl.y + 0.5);
      scene.add(ring);
      warnings.push({
        mesh: ring, t: 0, dur: 1.6, r: 0.9, flash: false, onDone: function () {
          for (const t2 of tiles) {
            setT(t2.x, t2.y, T.RUBBLE);
            if (player.alive && Math.floor(player.x) === t2.x && Math.floor(player.z) === t2.y) hurtPlayer(30, '被坍塌的废墟压住');
            if (nest.alive && nest.tx === t2.x && nest.ty === t2.y) destroyNest('被坍塌的建筑压毁');
          }
          shake = 0.5; sfx('boom');
          toast('轰隆！建筑坍塌', 'warn'); chron('屋塌墙颓，尘灰蔽日');
        }
      });
    }
  },
  catPack: function () {
    for (let k = 0; k < 2; k++) {
      const p = randWalkable(farFromSpawn(8));
      if (p) spawnCat(p.x + 0.5, p.y + 0.5);
    }
    toast('巷子里来了新的野猫', 'warn');
  },
  feast: function () {
    for (let k = 0; k < 3; k++) {
      const p = randWalkable(function (x, y) { return getT(x, y) === T.GROUND; });
      if (p) { setT(p.x, p.y, T.FOOD); setAmt(p.x, p.y, ri(6, 9)); burst(p.x + 0.5, 0.4, p.y + 0.5, '#e8c860', 8, 1.2, 2); }
    }
    toast('市集丰收，粮粒散落满地', 'good'); chron('丰收庆典，粮粒遍地');
  },
  windstorm: function () {
    shake = 0.4;
    player.scent = 0;
    for (let k = 0; k < 20; k++) burst(player.x + rand(-4, 4), GROUND_Y + 0.4, player.z + rand(-4, 4), '#8a8070', 1, 1.5, 0.5);
    toast('一阵大风卷过巷道，气味被吹散了', 'good');
  },
  sweep1958: function () {
    for (let k = 0; k < 2; k++) {
      const p = randWalkable(farFromSpawn(7));
      if (p) { const h = spawnHuman('catcher', p.x + 0.5, p.y + 0.5); if (h) { h.cross = { dx: rand(-1, 1), dz: rand(-1, 1) }; h.temp = 26; } }
    }
    toast('锣声由远及近', 'warn');
  },
  plague: function () {
    plague = Math.min(100, plague + 8);
    plagueCheck();
    for (let k = 0; k < 2; k++) {
      const p = randWalkable(function (x, y) { return getT(x, y) === T.GROUND; });
      if (p) { setT(p.x, p.y, T.CORPSE); setAmt(p.x, p.y, 2); }
    }
    toast('又有人倒在了巷口', 'warn');
  },
  procession: function () {
    marchAcross('monk', 3, 1.2, 22, 1, 0, { tx: Math.floor(player.x), ty: Math.floor(player.y || player.z) });
    toast('一队修士举着十字架走过长街', 'hist');
  },
  famine: function () {
    for (let i = 0; i < NT; i++) if (map[i] === T.FOOD) tileAmt[i] *= 0.6;
    toast('饥荒来了，粮食越来越少', 'warn');
  },
  trainPass: function () {
    sfx('boom');
    shake = 0.3;
    for (let k = 0; k < 8; k++) burst(player.x + rand(-6, 6), GROUND_Y + 0.5, player.z + rand(-6, 6), '#c8c8c0', 1, 0.6, 0.8);
    toast('一列火车从北边驶过', 'hist');
  },
  quarantine: function () {
    for (let k = 0; k < 4; k++) {
      const p = randWalkable(function (x, y) { return getT(x, y) === T.GROUND && dist2(x, y, player.x, player.z) > 4 && dist2(x, y, player.x, player.z) < 12; });
      if (p) setT(p.x, p.y, T.BARRIER);
    }
    toast('防疫队钉起了封锁的木栏', 'warn');
  },
  furnaceSmoke: function () {
    for (let k = 0; k < 10; k++) burst(player.x + rand(-5, 5), GROUND_Y + 1.5, player.z + rand(-5, 5), '#5a5048', 1, 0.5, 1.2);
    toast('土高炉冒着黑烟', 'hist');
  },
  loudspeaker: function () {
    toast('喇叭里在念一段很长的通知，你一个字也听不懂', 'hist');
  },
  lockdownQuiet: function () {
    for (const h of humans) if (h.kind !== 'courier') { h.fleeing = true; h.fleeT = 6; }
    toast('街上的人忽然都回屋了', 'hist');
  },
  drone: function () { spawnDrone(); },
  sanitize: function () {
    const p = randWalkable(function (x, y) { return getT(x, y) === T.GROUND && dist2(x, y, player.x, player.z) > 3 && dist2(x, y, player.x, player.z) < 10; });
    if (p) { setT(p.x, p.y, T.POISON); setAmt(p.x, p.y, 1); }
    const sp = randWalkable(farFromSpawn(6));
    if (sp) spawnHuman('sanitizer', sp.x + 0.5, sp.y + 0.5);
    toast('消杀队喷着白雾走过墙角', 'warn');
  },
  garbageDay: function () {
    for (let k = 0; k < 3; k++) {
      const p = randWalkable(function (x, y) { return getT(x, y) === T.GROUND; });
      if (p) { setT(p.x, p.y, T.FOOD); setAmt(p.x, p.y, ri(2, 4)); }
    }
    toast('垃圾日！垃圾袋里全是吃的', 'good');
  }
};
function updateAmbient(dt) {
  evtT -= dt;
  if (evtT <= 0) {
    evtT = rand(26, 42);
    const list = ERAS[eraIdx].ambient || [];
    const name = pick(list);
    if (AMBIENT[name]) { try { AMBIENT[name](); } catch (e) { console.warn(e); } }
  }
  flavorT -= dt;
  if (flavorT <= 0 && player.alive) {
    flavorT = rand(30, 50);
    doFlavor();
  }
  if (fireFxT > 0) {
    fireFxT -= dt;
    if (Math.random() < dt * 8) burst(rand(30, 42), GROUND_Y + 0.8, rand(30, 42), '#ff9a3c', 1, 0.4, 1.6);
  }
}
function doFlavor() {
  const era = ERAS[eraIdx];
  const list = FLAVORS[era.id] || FLAVORS.generic;
  const f = pick(list.concat(FLAVORS.generic));
  toast(f.txt, '');
  switch (f.fx) {
    case 'food':
      player.hunger = Math.min(100, player.hunger + 18);
      if (player.carrying < carryMax()) player.carrying++;
      burst(player.x, GROUND_Y + 0.3, player.z, '#d8b04a', 6, 1, 1.4);
      break;
    case 'food2':
      player.hunger = Math.min(100, player.hunger + 26);
      if (nest.alive) nest.store = Math.min(nestCap(), nest.store + 2);
      break;
    case 'stam': player.stam = Math.min(100, player.stam + 28); break;
    case 'rest': player.hp = Math.min(100, player.hp + 8); player.dis = Math.max(0, player.dis - 10); break;
    case 'warm': player.dis = Math.max(0, player.dis - 12); player.hp = Math.min(100, player.hp + 4); break;
    case 'drunk':
      player.stam = Math.max(0, player.stam - 15);
      player.hp = Math.max(1, player.hp - 2);
      toast('你从酒糟堆里爬出来，走路有点晃', 'warn');
      break;
    case 'memory':
      memories++; memBank++;
      UI.floatText('记忆 +1', player.x, player.z, 'hist');
      checkMutationNeed();
      break;
    case 'cute':
      sfx('squeak');
      break;
  }
}
function makeRingMesh(color, r) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(1, 18),
    new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2;
  m.scale.setScalar(r || 1);
  return m;
}

/* =========================================================================
   迁徙 / 纪元推进
   ========================================================================= */
