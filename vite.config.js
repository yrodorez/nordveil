import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { PRODUCTS } from './src/data/products.js';
import { handleOrder } from './api/order.js';

// Адрес сайта для canonical, og:image и микроразметки.
// Задайте SITE_URL, когда будет свой домен; на Vercel без него берётся адрес проекта.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const SITE = (process.env.SITE_URL || (vercelHost ? `https://${vercelHost}` : 'https://nordveil.ru')).replace(/\/$/, '');

// Микроразметка Product (schema.org) — вшивается в index.html при сборке
function productSchema() {
  return {
    name: 'nordveil-schema',
    transformIndexHtml(html) {
      const data = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            name: 'NORDVEIL',
            url: SITE,
            logo: `${SITE}/favicon.svg`,
            email: 'hello@nordveil.ru',
            sameAs: ['https://t.me/nordveil_shop'],
          },
          ...PRODUCTS.map((p) => ({
            '@type': 'Product',
            '@id': `${SITE}/#/product/${p.id}`,
            name: p.name,
            description: p.description,
            image: `${SITE}${p.images[0]}`,
            brand: { '@type': 'Brand', name: 'NORDVEIL' },
            sku: `NV-${p.id.toUpperCase()}`,
            color: p.color,
            material: p.composition,
            offers: {
              '@type': 'Offer',
              priceCurrency: 'RUB',
              price: p.price,
              availability: 'https://schema.org/InStock',
              url: `${SITE}/#/product/${p.id}`,
              shippingDetails: { '@type': 'OfferShippingDetails', shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'RU' } },
            },
          })),
        ],
      };
      return html.replaceAll('https://nordveil.ru', SITE).replace('<!--schema-->', `<script type="application/ld+json">${JSON.stringify(data)}</script>`);
    },
  };
}

// В dev отвечаем на /api/order той же функцией, что и на Vercel
function devApi(env) {
  return {
    name: 'nordveil-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/order', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          return res.end();
        }
        let raw = '';
        req.on('data', (c) => (raw += c));
        req.on('end', async () => {
          let body = null;
          try {
            body = JSON.parse(raw);
          } catch {}
          const { status, json } = await handleOrder(body, env).catch(() => ({ status: 500, json: { ok: false } }));
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(json));
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), productSchema(), devApi(env)],
    server: { host: true, port: 5173 },
    build: { target: 'es2019', cssCodeSplit: true },
  };
});
