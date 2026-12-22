import { rand } from './utils.js';

export class Audio {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  tone(freq, dur, type = 'sine', vol = 0.04, when = 0) {
    if (!this.enabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  glide(f0, f1, dur, type = 'sine', vol = 0.05) {
    if (!this.enabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  eat() { this.tone(rand(540, 780), 0.08, 'triangle', 0.035); }
  hit() { this.tone(rand(110, 165), 0.11, 'sawtooth', 0.045); }
  up() { this.tone(430, 0.09, 'sine', 0.05); this.tone(680, 0.15, 'sine', 0.05, 0.085); }
  open() { this.glide(220, 660, 0.5, 'sine', 0.05); }
  death() { this.tone(180, 0.5, 'sawtooth', 0.05); }
  social() { this.glide(520, 880, 0.22, 'sine', 0.045); this.tone(1040, 0.18, 'sine', 0.03, 0.12); }
  build() { this.tone(300, 0.1, 'square', 0.04); this.tone(400, 0.12, 'square', 0.04, 0.1); }
  step() { this.tone(rand(90, 120), 0.05, 'sine', 0.015); }
}
