import * as THREE from 'three';

export function textSprite(text, color, scale = 1) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const font = 44;
  ctx.font = 'bold ' + font + 'px "Microsoft YaHei",sans-serif';
  const w = Math.ceil(ctx.measureText(text).width) + 40;
  canvas.width = w;
  canvas.height = font + 28;
  const c2 = canvas.getContext('2d');
  c2.font = 'bold ' + font + 'px "Microsoft YaHei",sans-serif';
  c2.textAlign = 'center';
  c2.textBaseline = 'middle';
  c2.fillStyle = 'rgba(0,0,0,0.45)';
  c2.fillText(text, canvas.width / 2 + 2, canvas.height / 2 + 2);
  c2.fillStyle = color;
  c2.fillText(text, canvas.width / 2, canvas.height / 2);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set((w / canvas.height) * 1.6 * scale, 1.6 * scale, 1);
  sprite.userData.tex = tex;
  return sprite;
}
