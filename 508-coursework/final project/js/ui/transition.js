import { TAU, rand, clamp, smoothstep } from '../core/utils.js';

export class Transition {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.playing = false;
    this.streaks = [];
    for (let i = 0; i < 90; i++) {
      this.streaks.push({ a: rand(0, TAU), off: Math.random(), sp: rand(0.7, 1.7), w: rand(0.6, 2.4), len: rand(0.2, 1) });
    }
    this.resize();
  }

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

  play(info = {}) {
    if (this.playing) return Promise.resolve();
    const accent = info.accent || '#5cc8ff';
    const name = info.name || '';
    const no = info.no || '';
    const time = info.time || '';
    this.resize();
    this.canvas.classList.remove('hidden');
    this.playing = true;
    const dur = 2300;
    const start = performance.now();
    return new Promise((resolve) => {
      const draw = () => {
        const t = Math.min(1, (performance.now() - start) / dur);
        this.render(t, accent, name, no, time);
        if (t >= 1) {
          this.playing = false;
          this.canvas.classList.add('hidden');
          resolve();
          return;
        }
        this.timer = setTimeout(draw, 16);
      };
      this.timer = setTimeout(draw, 16);
    });
  }

  render(t, accent, name, no, time) {
    const ctx = this.ctx;
    const W = this.VW, H = this.VH;
    const cx = W / 2, cy = H / 2;
    const maxR = Math.hypot(W, H) * 0.62;
    ctx.clearRect(0, 0, W, H);

    const dark = t < 0.12 ? smoothstep(t / 0.12) : (t > 0.86 ? 1 - smoothstep((t - 0.86) / 0.14) : 1);
    ctx.fillStyle = 'rgba(2,6,12,' + (dark * 0.96).toFixed(3) + ')';
    ctx.fillRect(0, 0, W, H);

    const rush = smoothstep(clamp(t / 0.85, 0, 1));

    ctx.save();
    ctx.translate(cx, cy);

    for (let i = 0; i < 16; i++) {
      const p = (t * 2.1 + i / 16) % 1;
      const r = Math.pow(p, 1.6) * maxR;
      ctx.globalAlpha = (1 - p) * 0.45 * rush;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.5 + (1 - p) * 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.stroke();
    }

    for (const s of this.streaks) {
      const p = (t * s.sp + s.off) % 1;
      const r0 = Math.pow(p, 1.4) * maxR;
      const r1 = r0 + (40 + p * 260) * s.len;
      const ca = Math.cos(s.a), sa = Math.sin(s.a);
      ctx.globalAlpha = (1 - p) * 0.85 * rush;
      ctx.strokeStyle = accent;
      ctx.lineWidth = s.w;
      ctx.beginPath();
      ctx.moveTo(ca * r0, sa * r0);
      ctx.lineTo(ca * r1, sa * r1);
      ctx.stroke();
    }

    const glowR = 20 + rush * 90;
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, glowR);
    g.addColorStop(0, 'rgba(255,255,255,' + (0.9 * dark).toFixed(3) + ')');
    g.addColorStop(0.4, accent);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = dark;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, glowR, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.restore();

    const textA = clamp(1 - Math.abs(t - 0.55) / 0.34, 0, 1);
    if (textA > 0.01) {
      ctx.save();
      ctx.globalAlpha = textA;
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0,0,0,.6)';
      ctx.shadowBlur = 12;
      ctx.fillStyle = accent;
      ctx.font = '600 15px "Microsoft YaHei",sans-serif';
      ctx.letterSpacing = '6px';
      ctx.fillText(no || '穿 越 纪 元', cx, cy - 54);
      ctx.fillStyle = '#eaf6ff';
      ctx.font = '800 clamp(30px,6vw,56px) "Microsoft YaHei",sans-serif';
      ctx.fillText(name, cx, cy + 4);
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(160,200,230,.85)';
      ctx.font = '400 13px "Microsoft YaHei",sans-serif';
      ctx.fillText(time, cx, cy + 44);
      ctx.strokeStyle = accent;
      ctx.globalAlpha = textA * 0.6;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - 130, cy - 26);
      ctx.lineTo(cx + 130, cy - 26);
      ctx.stroke();
      ctx.restore();
    }

    if (t > 0.8) {
      const f = smoothstep((t - 0.8) / 0.2);
      ctx.globalAlpha = f;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }
  }
}
