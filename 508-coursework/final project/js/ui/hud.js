import { TRAITS } from '../data/traits.js';

const $ = (id) => document.getElementById(id);

export class Hud {
  constructor() {
    this.root = $('hud');
    this.hp = $('hudHp');
    this.hpTx = $('hudHpTx');
    this.dna = $('hudDna');
    this.dnaTx = $('hudDnaTx');
    this.traits = $('hudTraits');
    this.stage = $('hudStage');
    this.bottom = $('hudBottom');
    this.tip = $('hudTip');
    this.tipTimer = null;
  }
  show(label) {
    this.root.classList.remove('hidden');
    if (label) this.stage.textContent = label;
  }
  hide() { this.root.classList.add('hidden'); }
  setHp(hp, max) {
    const p = Math.max(0, Math.min(1, hp / max));
    this.hp.style.width = (p * 100) + '%';
    this.hpTx.textContent = Math.ceil(hp) + ' / ' + Math.round(max);
  }
  setProgress(v, max, label) {
    const p = Math.max(0, Math.min(1, v / max));
    this.dna.style.width = (p * 100) + '%';
    this.dnaTx.textContent = label || (Math.round(v) + ' / ' + max);
  }
  setTraits(traits) {
    let h = '';
    for (const k in TRAITS) {
      const t = TRAITS[k];
      h += '<div class="trait"><span style="color:' + t.color + '">' + t.icon + '</span>' +
        t.name + ' <b style="color:' + t.color + '">' + Math.round(traits[k]) + '</b></div>';
    }
    this.traits.innerHTML = h;
  }
  setBottom(html) { this.bottom.innerHTML = html; }
  showTip(text, sticky) {
    this.tip.textContent = text;
    this.tip.classList.add('show');
    clearTimeout(this.tipTimer);
    if (!sticky) this.tipTimer = setTimeout(() => this.tip.classList.remove('show'), 2600);
  }
  hideTip() {
    clearTimeout(this.tipTimer);
    this.tip.classList.remove('show');
  }
}
