const SPRITES = {
  cell: { url: 'assets/cell/cell.png' },
  germ1: { url: 'assets/cell/germ1.png', fw: 32, fh: 32, frames: 2 },
  germ2: { url: 'assets/cell/germ2.png', fw: 32, fh: 32, frames: 2 },
  germ3: { url: 'assets/cell/germ3.png', fw: 32, fh: 32, frames: 2 },
  germ4: { url: 'assets/cell/germ4.png', fw: 32, fh: 32, frames: 2 },
  germ5: { url: 'assets/cell/germ5.png', fw: 32, fh: 32, frames: 2 },
  germ6: { url: 'assets/cell/germ6.png', fw: 32, fh: 32, frames: 2 },

  fishGreyLong: { url: 'assets/sea/fish_grey_long_a.png' },
  fishBlue: { url: 'assets/sea/fish_blue.png' },
  fishOrange: { url: 'assets/sea/fish_orange.png' },
  fishRed: { url: 'assets/sea/fish_red.png' },
  fishBrown: { url: 'assets/sea/fish_brown.png' },
  seaweedA: { url: 'assets/sea/seaweed_green_a.png' },
  seaweedB: { url: 'assets/sea/seaweed_green_b.png' },
  seaweedPink: { url: 'assets/sea/seaweed_pink_a.png' },
  rockA: { url: 'assets/sea/rock_a.png' },
  rockB: { url: 'assets/sea/rock_b.png' },
  bubble: { url: 'assets/sea/bubble_a.png' },
  bgSeaweedA: { url: 'assets/sea/background_seaweed_a.png' },
  bgSeaweedB: { url: 'assets/sea/background_seaweed_b.png' },
  bgRockA: { url: 'assets/sea/background_rock_a.png' },
  bgRockB: { url: 'assets/sea/background_rock_b.png' },

  ef: { url: 'assets/sea/sheets/enemies_fish.png', fw: 48, fh: 32 },
  enf: { url: 'assets/sea/sheets/enemies_not_fish.png', fw: 48, fh: 32 },
  sand: { url: 'assets/sea/sheets/sand_creatures.png', fw: 32, fh: 32 },
  shells: { url: 'assets/sea/sheets/sea_shells.png', fw: 32, fh: 32 },
  weeds: { url: 'assets/sea/sheets/sea_weeds.png', fw: 32, fh: 32 },
  srocks: { url: 'assets/sea/sheets/sea_rocks.png', fw: 32, fh: 32 },
  squid: { frames: ['assets/sea/squid_1.png', 'assets/sea/squid_2.png', 'assets/sea/squid_3.png', 'assets/sea/squid_4.png', 'assets/sea/squid_5.png', 'assets/sea/squid_6.png', 'assets/sea/squid_7.png', 'assets/sea/squid_8.png'] }
};

const cache = {};
let loading = null;

function loadImage(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export function loadSprites(onProgress) {
  if (loading) return loading;
  const ids = Object.keys(SPRITES);
  let done = 0;
  loading = Promise.all(ids.map(async (id) => {
    const def = SPRITES[id];
    try {
      if (Array.isArray(def.frames)) {
        const imgs = (await Promise.all(def.frames.map(loadImage))).filter(Boolean);
        cache[id] = imgs.length
          ? { imgs, multi: true, sheet: false, frames: imgs.length, fw: imgs[0].width, fh: imgs[0].height }
          : null;
      } else {
        const img = await loadImage(def.url);
        if (!img) {
          cache[id] = null;
        } else if (def.fw) {
          const count = typeof def.frames === 'number' ? def.frames : Math.max(1, Math.floor(img.width / def.fw));
          cache[id] = { imgs: [img], multi: false, sheet: true, frames: count, fw: def.fw, fh: def.fh || img.height };
        } else {
          cache[id] = { imgs: [img], multi: false, sheet: false, frames: 1, fw: img.width, fh: img.height };
        }
      }
    } catch (e) {
      cache[id] = null;
    }
    done++;
    if (onProgress) onProgress(done / ids.length);
  })).then(() => cache);
  return loading;
}

export function getSprite(id) { return cache[id]; }

export function drawSprite(ctx, id, frame, x, y, w, h, flip) {
  const s = cache[id];
  if (!s) return false;
  const f = ((frame | 0) % s.frames + s.frames) % s.frames;
  let img, sx = 0, sy = 0, sw, sh;
  if (s.sheet) {
    img = s.imgs[0];
    sw = s.fw; sh = s.fh;
    sx = f * s.fw;
  } else if (s.multi) {
    img = s.imgs[f];
    sw = img.width; sh = img.height;
  } else {
    img = s.imgs[0];
    sw = img.width; sh = img.height;
  }
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(img, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
  ctx.restore();
  return true;
}

