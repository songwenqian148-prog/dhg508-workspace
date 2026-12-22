export class Interact {
  constructor(dom, audio) {
    this.dom = dom;
    this.audio = audio;
    this.active = false;
    this.onChoose = null;
    this.wonder = null;
    this.dom.root.addEventListener('click', (e) => e.stopPropagation());
  }
  open(wonder, onChoose) {
    this.wonder = wonder;
    this.onChoose = onChoose || null;
    this.active = true;
    this.dom.title.textContent = wonder.name;
    this.dom.desc.textContent = wonder.desc || '';
    this.dom.actions.innerHTML = '';
    wonder.actions.forEach((a, i) => {
      const el = document.createElement('div');
      el.className = 'iAction';
      const hint = a.hint ? '<i>' + a.hint + '</i>' : '';
      el.innerHTML = '<span class="iKey">' + (i + 1) + '</span><b>' + a.label + '</b>' + hint;
      el.addEventListener('click', (ev) => { ev.stopPropagation(); this.choose(i); });
      this.dom.actions.appendChild(el);
    });
    this.dom.root.classList.remove('hidden');
    this.audio.tone(660, 0.1, 'sine', 0.03);
  }
  choose(i) {
    if (!this.active) return;
    const a = this.wonder.actions[i];
    if (!a) return;
    const cb = this.onChoose;
    this.close();
    if (cb) cb(a, i);
  }
  key(k) {
    if (!this.active) return;
    if (k === '1') this.choose(0);
    else if (k === '2') this.choose(1);
    else if (k === '3') this.choose(2);
    else if (k === 'escape' || k === 'e') this.close();
  }
  close() {
    this.active = false;
    this.onChoose = null;
    this.dom.root.classList.add('hidden');
  }
}
