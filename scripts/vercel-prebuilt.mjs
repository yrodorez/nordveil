// Собирает .vercel/output (Build Output API v3) без `vercel build` —
// нужен на Windows, где `vercel build` падает без прав на символические ссылки.
// Использование: SITE_URL=https://адрес node scripts/vercel-prebuilt.mjs && vercel deploy --prebuilt --prod
import { execSync } from 'node:child_process';
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';

execSync('npm run build', { stdio: 'inherit' });
const out = '.vercel/output';
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync('dist', `${out}/static`, { recursive: true });

const fn = `${out}/functions/api/order.func`;
mkdirSync(fn, { recursive: true });
cpSync('api/order.js', `${fn}/index.js`);
writeFileSync(`${fn}/package.json`, JSON.stringify({ type: 'module' }));
writeFileSync(
  `${fn}/.vc-config.json`,
  JSON.stringify({ runtime: 'nodejs22.x', handler: 'index.js', launcherType: 'Nodejs', shouldAddHelpers: true }, null, 2)
);

const longCache = [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }];
writeFileSync(
  `${out}/config.json`,
  JSON.stringify(
    {
      version: 3,
      routes: [
        { src: '/assets/(.*)', headers: Object.fromEntries(longCache.map((h) => [h.key, h.value])), continue: true },
        { src: '/frames/(.*)\\.webp', headers: Object.fromEntries(longCache.map((h) => [h.key, h.value])), continue: true },
        { handle: 'filesystem' },
      ],
    },
    null,
    2
  )
);
console.log('✔ .vercel/output готов');
