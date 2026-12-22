import { clamp } from './utils.js';

const SAVE_KEY = 'evolution-era-save-v2';

export const BASE = {
  speed: 205, maxHp: 100, atk: 6, armor: 0,
  dashCd: 2.4, dashPow: 560, regen: 0,
  vision: 1, social: 0, fly: 0, toxin: 0, camou: 0, popCap: 0,
  eatScale: 1.08, thorns: 0, attackSpeed: 1, knockback: 0, nightVision: 0
};

export function newState() {
  return {
    version: 2,
    phase: 'menu',
    stage: 'cell',
    era: 0,
    dna: 0,
    totalDna: 0,
    parts: {},
    traits: { aggression: 0, social: 0, curiosity: 0 },
    structures: {},
    stats: { kills: 0, deaths: 0, allies: 0, discoveries: 0, built: 0, ate: 0, offspring: 0, eggs: 0 },
    flags: { sound: true, seenTribe: false, nest: false }
  };
}

export function organLevel(parts, id) { return parts[id] || 0; }

export function organTotal(parts) {
  let s = 0;
  for (const k in parts) s += parts[k];
  return s;
}

export function computeStats(parts, traits) {
  const s = { ...BASE };
  s.speed *= 1 + 0.18 * organLevel(parts, 'flagellum');
  s.maxHp += 26 * organLevel(parts, 'nucleus');
  s.atk += 5 * organLevel(parts, 'spikes') + 8 * organLevel(parts, 'jaw');
  s.armor += 2.2 * organLevel(parts, 'shell');
  s.dashCd *= Math.pow(0.78, organLevel(parts, 'fins'));
  s.dashPow += 65 * organLevel(parts, 'fins');
  s.regen += 0.55 * organLevel(parts, 'regen');
  s.vision += 0.35 * organLevel(parts, 'eyes');
  s.social += 1 * organLevel(parts, 'voice');
  s.fly = organLevel(parts, 'wing');
  s.speed *= 1 + 0.12 * s.fly;
  s.dashPow += 40 * s.fly;
  s.toxin = organLevel(parts, 'toxin');
  s.camou = organLevel(parts, 'camou');
  s.popCap = organLevel(parts, 'pheromone');

  s.speed *= 1 + 0.12 * organLevel(parts, 'cilia');
  s.dashPow += 25 * organLevel(parts, 'cilia');
  s.eatScale += 0.12 * organLevel(parts, 'pseudopod');
  s.atk += 2 * organLevel(parts, 'pseudopod');
  s.atk += 6 * organLevel(parts, 'radula');
  s.attackSpeed += 0.12 * organLevel(parts, 'radula');
  s.armor += 3 * organLevel(parts, 'carapace');
  s.speed *= 1 - 0.06 * organLevel(parts, 'carapace');

  s.atk += 10 * organLevel(parts, 'claw');
  s.knockback += 1 * organLevel(parts, 'claw');
  s.toxin += organLevel(parts, 'venomfang');
  s.armor += 4 * organLevel(parts, 'plates');
  s.speed *= 1 - 0.07 * organLevel(parts, 'plates');
  s.thorns += 4 * organLevel(parts, 'spines');
  s.vision += 0.5 * organLevel(parts, 'nighteye');
  s.nightVision += organLevel(parts, 'nighteye');
  s.social += 2 * organLevel(parts, 'song');
  s.fly += organLevel(parts, 'glide');
  s.dashPow += 30 * organLevel(parts, 'glide');

  s.speed *= 1 + traits.aggression * 0.0006;
  s.maxHp += traits.social * 0.08;
  return s;
}

export function dominantTrait(traits) {
  const entries = Object.entries(traits).sort((a, b) => b[1] - a[1]);
  const [k, v] = entries[0];
  if (v < 40) return 'balance';
  return k;
}

export function save(state) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); return true; }
  catch (e) { return false; }
}

export function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || data.version !== 2) return null;
    return Object.assign(newState(), data);
  } catch (e) { return null; }
}

export function hasSave() {
  try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; }
}

export function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
}

export function addTrait(state, key, amount) {
  if (!(key in state.traits)) return;
  state.traits[key] = clamp(state.traits[key] + amount, 0, 100);
}
