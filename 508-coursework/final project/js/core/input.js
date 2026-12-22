export class Input {
  constructor(target) {
    this.keys = {};
    this.mouseDown = false;
    this.mouseX = 0;
    this.mouseY = 0;
    this.dx = 0;
    this.dy = 0;
    this.wheel = 0;
    this.onPress = null;
    this.onRelease = null;
    this.onMouseDown = null;
    this.onWheel = null;

    window.addEventListener('keydown', (e) => {
      const k = this.name(e);
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'space', 'tab'].includes(k)) e.preventDefault();
      if (!this.keys[k] && this.onPress) this.onPress(k, e);
      this.keys[k] = true;
    });
    window.addEventListener('keyup', (e) => {
      const k = this.name(e);
      this.keys[k] = false;
      if (this.onRelease) this.onRelease(k, e);
    });
    window.addEventListener('mousedown', (e) => {
      this.mouseDown = true;
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
      if (this.onMouseDown) this.onMouseDown(e);
    });
    window.addEventListener('mouseup', () => { this.mouseDown = false; });
    window.addEventListener('mousemove', (e) => {
      if (this.mouseDown) { this.dx += e.clientX - this.mouseX; this.dy += e.clientY - this.mouseY; }
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
    });
    window.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.wheel += e.deltaY;
      if (this.onWheel) this.onWheel(e.deltaY);
    }, { passive: false });
    window.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  name(e) {
    const k = e.key.toLowerCase();
    return k === ' ' ? 'space' : k;
  }
  down(k) { return !!this.keys[k]; }
  consumeDrag() {
    const d = { dx: this.dx, dy: this.dy };
    this.dx = 0;
    this.dy = 0;
    return d;
  }
  consumeWheel() {
    const w = this.wheel;
    this.wheel = 0;
    return w;
  }
  axis() {
    let x = 0, y = 0;
    if (this.down('a') || this.down('arrowleft')) x -= 1;
    if (this.down('d') || this.down('arrowright')) x += 1;
    if (this.down('w') || this.down('arrowup')) y -= 1;
    if (this.down('s') || this.down('arrowdown')) y += 1;
    return { x, y };
  }
}
