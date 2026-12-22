'use strict';
/* =========================================================================
   陋巷纪年 · core/audio —— WebAudio 音效合成
   ========================================================================= */
const AudioSys = {
  ctx: null,
  ensure() {
    if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },
  tone(f0, f1, dur, type, vol, delay) {
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime + (delay || 0);
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type || 'square';
      o.frequency.setValueAtTime(Math.max(f0, 1), t);
      o.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), t + dur);
      g.gain.setValueAtTime(vol || 0.1, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(this.ctx.destination);
      o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { }
  },
  noise(dur, vol, freq) {
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const len = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = freq || 1200; bp.Q.value = 0.8;
      const g = this.ctx.createGain(); g.gain.value = vol || 0.06;
      src.connect(bp); bp.connect(g); g.connect(this.ctx.destination);
      src.start(t);
    } catch (e) { }
  }
};
function sfx(name) {
  AudioSys.ensure();
  switch (name) {
    case 'eat': AudioSys.tone(520, 300, 0.1, 'square', 0.08); break;
    case 'hurt': AudioSys.tone(240, 90, 0.18, 'sawtooth', 0.13); break;
    case 'death': AudioSys.tone(300, 40, 0.8, 'sawtooth', 0.16); break;
    case 'birth': AudioSys.tone(520, 880, 0.18, 'sine', 0.1); AudioSys.tone(660, 990, 0.22, 'sine', 0.07, 0.1); break;
    case 'alert': AudioSys.tone(200, 140, 0.12, 'square', 0.1); break;
    case 'trap': AudioSys.tone(150, 60, 0.12, 'square', 0.18); AudioSys.noise(0.16, 0.1, 800); break;
    case 'era': AudioSys.tone(196, 392, 0.6, 'triangle', 0.1); AudioSys.tone(294, 588, 0.7, 'sine', 0.06, 0.12); break;
    case 'boom': AudioSys.tone(90, 28, 0.5, 'sawtooth', 0.2); AudioSys.noise(0.4, 0.16, 300); break;
    case 'sonic': AudioSys.tone(1600, 900, 0.25, 'sine', 0.05); break;
    case 'forage': AudioSys.tone(320, 480, 0.07, 'square', 0.05); break;
    case 'drink': AudioSys.tone(380, 600, 0.12, 'sine', 0.06); break;
    case 'build': AudioSys.tone(160, 260, 0.16, 'square', 0.08); AudioSys.noise(0.12, 0.05, 500); break;
    case 'squeak': AudioSys.tone(900, 1500, 0.09, 'sine', 0.05); break;
    case 'coin': AudioSys.tone(880, 1320, 0.1, 'triangle', 0.06); AudioSys.tone(1320, 1760, 0.12, 'triangle', 0.04, 0.06); break;
    case 'witness': AudioSys.tone(196, 294, 0.5, 'sine', 0.07); AudioSys.tone(294, 440, 0.7, 'sine', 0.05, 0.18); break;
    case 'achieve': AudioSys.tone(523, 784, 0.2, 'triangle', 0.07); AudioSys.tone(784, 1046, 0.3, 'triangle', 0.05, 0.14); break;
    case 'combo': AudioSys.tone(660, 990, 0.08, 'square', 0.05); break;
    case 'cat': AudioSys.tone(300, 180, 0.4, 'sawtooth', 0.08); break;
    case 'step': AudioSys.noise(0.05, 0.015, 600); break;
  }
}
