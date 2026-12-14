// Загрузка кадров hero-видео: сначала 1-й и каждый 4-й (для прелоадера), остальные — в фоне.

export async function loadManifest() {
  try {
    const r = await fetch('/frames/manifest.json', { cache: 'no-cache' });
    if (!r.ok) return null;
    const m = await r.json();
    return m && m.desktop && m.desktop.count ? m : null;
  } catch {
    return null;
  }
}

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = async () => {
      try {
        await img.decode();
      } catch {}
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function pool(indices, concurrency, worker) {
  let cursor = 0;
  const runners = Array.from({ length: concurrency }, async () => {
    while (cursor < indices.length) {
      const i = indices[cursor++];
      await worker(i);
    }
  });
  await Promise.all(runners);
}

export function createFrameSequence({ manifest, mobile, onProgress }) {
  const set = mobile && manifest.mobile ? 'mobile' : 'desktop';
  const count = manifest[set].count;
  const ext = manifest.ext || 'webp';
  const v = manifest.version ? `?v=${manifest.version}` : '';
  const url = (i) => `/frames/${set}/${String(i + 1).padStart(4, '0')}.${ext}${v}`;
  const frames = new Array(count).fill(null);

  const priority = [];
  for (let i = 0; i < count; i += 4) priority.push(i);
  if (priority[priority.length - 1] !== count - 1) priority.push(count - 1);
  const rest = [];
  for (let i = 0; i < count; i++) if (!priority.includes(i)) rest.push(i);

  let done = 0;
  const ready = pool(priority, 6, async (i) => {
    frames[i] = await loadImage(url(i));
    done++;
    onProgress?.(done / priority.length);
  });

  const background = ready.then(() => pool(rest, 4, async (i) => {
    frames[i] = await loadImage(url(i));
  }));

  // ближайший загруженный кадр
  const get = (i) => {
    i = Math.max(0, Math.min(count - 1, i));
    if (frames[i]) return frames[i];
    for (let d = 1; d < count; d++) {
      if (frames[i - d]) return frames[i - d];
      if (frames[i + d]) return frames[i + d];
    }
    return null;
  };

  return { count, ready, background, get };
}

// Отрисовка изображения на canvas в режиме cover
export function drawCover(ctx, img, w, h) {
  const ir = img.width / img.height;
  const cr = w / h;
  let dw, dh;
  if (ir > cr) {
    dh = h;
    dw = h * ir;
  } else {
    dw = w;
    dh = w / ir;
  }
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
}
