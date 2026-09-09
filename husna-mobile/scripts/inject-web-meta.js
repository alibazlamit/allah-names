/**
 * Post-export step for the web build.
 *
 * Expo's `expo export -p web` generates a bare `dist/index.html` with only a
 * `<title>`. Social scrapers (WhatsApp, Facebook, X, Telegram, Google) read the
 * RAW HTML and never run JS, so SEO/preview meta MUST live in the static file.
 * This script injects that meta, copies the share image, and writes
 * robots.txt + sitemap.xml. Wired into `npm run build:web` so it runs on every
 * Vercel deploy.
 */
const fs = require('fs');
const path = require('path');

const SITE = 'https://allah-names.alibazlamit.com';
const PLAY_URL =
  'https://play.google.com/store/apps/details?id=com.alibazlamit.husnamobile';
const APP_STORE_URL = 'https://apps.apple.com/app/id6799417808';
const APP_STORE_ID = '6799417808';

const TITLE = 'Husna — Learn & Memorize the 99 Names of Allah (Asma ul-Husna)';
const DESCRIPTION =
  'Free app to learn and memorize the 99 Names of Allah. Arabic text, ' +
  'transliteration and meanings with audio, a memorize game, and 9 languages. ' +
  'No ads, no sign-up.';
const KEYWORDS =
  '99 Names of Allah, Asma ul Husna, Asma ul-Husna, learn names of Allah, ' +
  'memorize 99 names, Islamic app, Allah names meanings, dhikr, Quran';

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const indexPath = path.join(dist, 'index.html');
const ogSource = path.join(
  root,
  'assets',
  'listing',
  'husna_feature_graphic_1024x500_1773675452923.png'
);
const iconSource = path.join(root, 'assets', 'icon.png');

if (!fs.existsSync(indexPath)) {
  console.error('[inject-web-meta] dist/index.html not found — run expo export first.');
  process.exit(1);
}

let html = fs.readFileSync(indexPath, 'utf8');

if (html.includes('id="husna-seo-meta"')) {
  console.log('[inject-web-meta] meta already present — skipping.');
  process.exit(0);
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'MobileApplication',
  name: 'Husna',
  operatingSystem: 'Android, iOS, Web',
  applicationCategory: 'EducationApplication',
  description: DESCRIPTION,
  url: SITE,
  downloadUrl: [PLAY_URL, APP_STORE_URL],
  inLanguage: ['en', 'ar', 'fr', 'tr', 'ur', 'id', 'bn', 'fa', 'bs'],
  image: `${SITE}/og-image.png`,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  author: { '@type': 'Person', name: 'Ali Bazlamit' },
};

const meta = `
    <!-- husna-seo-meta : injected by scripts/inject-web-meta.js -->
    <meta id="husna-seo-meta" name="description" content="${DESCRIPTION}" />
    <meta name="keywords" content="${KEYWORDS}" />
    <meta name="theme-color" content="#004d40" />
    <meta name="apple-itunes-app" content="app-id=${APP_STORE_ID}" />
    <link rel="canonical" href="${SITE}/" />
    <link rel="icon" type="image/png" href="${SITE}/favicon.png?v=2" />
    <link rel="apple-touch-icon" href="${SITE}/apple-touch-icon.png" />
    <link rel="icon" type="image/png" sizes="512x512" href="${SITE}/icon-512.png" />

    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Husna" />
    <meta property="og:title" content="${TITLE}" />
    <meta property="og:description" content="${DESCRIPTION}" />
    <meta property="og:url" content="${SITE}/" />
    <meta property="og:image" content="${SITE}/og-image.png" />
    <meta property="og:image:width" content="1024" />
    <meta property="og:image:height" content="500" />
    <meta property="og:locale" content="en_US" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${TITLE}" />
    <meta name="twitter:description" content="${DESCRIPTION}" />
    <meta name="twitter:image" content="${SITE}/og-image.png" />

    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  `;

// Replace the bare <title> with the SEO title.
html = html.replace(/<title>.*?<\/title>/, `<title>${TITLE}</title>`);
// Expo generates a stale favicon.ico (cached default icon) and links it. A 16px
// .ico entry beats our large PNGs for the browser tab, so drop that link — the
// brand favicon.png in the injected meta becomes the only icon source.
html = html.replace(/<link rel="icon" href="\/favicon\.ico"\s*\/>/, '');
// Insert the meta block just before </head>.
html = html.replace(/<\/head>/, `${meta}</head>`);

fs.writeFileSync(indexPath, html, 'utf8');
console.log('[inject-web-meta] injected SEO + social meta into dist/index.html');

// Copy the share image to the web root.
if (fs.existsSync(ogSource)) {
  fs.copyFileSync(ogSource, path.join(dist, 'og-image.png'));
  console.log('[inject-web-meta] copied og-image.png');
} else {
  console.warn('[inject-web-meta] og source image missing — preview image skipped.');
}

// Favicon + home-screen / bookmark icons (all from the brand icon).
if (fs.existsSync(iconSource)) {
  fs.copyFileSync(iconSource, path.join(dist, 'favicon.png'));
  fs.copyFileSync(iconSource, path.join(dist, 'apple-touch-icon.png'));
  fs.copyFileSync(iconSource, path.join(dist, 'icon-512.png'));
  console.log('[inject-web-meta] copied favicon.png + apple-touch-icon.png + icon-512.png');
} else {
  console.warn('[inject-web-meta] brand icon missing — favicon/touch icons skipped.');
}

// robots.txt
fs.writeFileSync(
  path.join(dist, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`,
  'utf8'
);

// sitemap.xml (single-page app — one canonical URL)
fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `  <url>\n    <loc>${SITE}/</loc>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>\n` +
    `</urlset>\n`,
  'utf8'
);
console.log('[inject-web-meta] wrote robots.txt + sitemap.xml');
