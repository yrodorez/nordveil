// Нарезка public/hero.mp4 в кадры для скролл-анимации.
// Запуск: npm run frames
// Результат: public/frames/desktop/0001.webp…(150 шт, 1920px)
//            public/frames/mobile/0001.webp…(75 шт, 960px)
//            public/frames/manifest.json — сайт читает его и включает видео вместо заглушки.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const pub = fileURLToPath(new URL('../public/', import.meta.url));
const input = join(pub, 'hero.mp4');
const outRoot = join(pub, 'frames');

const TARGETS = [
  { name: 'desktop', count: 150, width: 1920, quality: 72 },
  { name: 'mobile', count: 75, width: 960, quality: 68 },
];

if (!existsSync(input)) {
  console.error('✖ Нет файла public/hero.mp4 — положите видео и запустите снова.');
  process.exit(1);
}

const run = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] }).toString();

try {
  run('ffmpeg', ['-version']);
} catch {
  console.error('✖ ffmpeg не найден. Установите: winget install Gyan.FFmpeg (Windows) / brew install ffmpeg (macOS).');
  process.exit(1);
}

const duration = parseFloat(
  run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', input]).trim()
);
if (!duration) {
  console.error('✖ Не удалось определить длительность видео.');
  process.exit(1);
}
console.log(`Видео: ${duration.toFixed(2)} c`);

const manifest = { version: Date.now(), ext: 'webp' };

for (const t of TARGETS) {
  const dir = join(outRoot, t.name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const fps = t.count / duration;
  console.log(`→ ${t.name}: ${t.count} кадров, ${t.width}px…`);
  run('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-i', input,
    '-vf', `fps=${fps.toFixed(5)},scale=${t.width}:-2:flags=lanczos`,
    '-frames:v', String(t.count),
    '-c:v', 'libwebp', '-quality', String(t.quality), '-compression_level', '6',
    join(dir, '%04d.webp'),
  ]);
  const files = readdirSync(dir).filter((f) => f.endsWith('.webp'));
  manifest[t.name] = { count: files.length, width: t.width };
  console.log(`  готово: ${files.length}`);
}

writeFileSync(join(outRoot, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log('✔ Кадры готовы. Перезагрузите страницу — заглушка сменится вашим видео.');
