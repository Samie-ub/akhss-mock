// Offline support for AKHSS Practice.
// Bump VERSION whenever any file in website/dist changes so installed apps pick up the update.
const VERSION = 'v1';
const CACHE = `akhss-${VERSION}`;
const FONT_CACHE = 'akhss-fonts';

const TESTS = Array.from({ length: 10 }, (_, i) => `tests/day-${i + 1}.html`);
const PRECACHE = [
  './',
  'index.html',
  'style.css',
  'pwa.js',
  'icon.svg',
  'manifest.webmanifest',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'vendor/tailwindcss.js',
  'vendor/html2pdf.bundle.min.js',
  ...TESTS,
];
const FONT_CSS = [
  'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@600;700;800&display=swap',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Nastaliq+Urdu:wght@400;700&display=swap',
  'https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;700&family=Inter:wght@300;400;500;600;700&display=swap',
];
const isFont = (url) => url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';

// Fonts are nice-to-have: cache the stylesheets and the font files they point to,
// but never fail installation if Google Fonts is unreachable.
async function precacheFonts() {
  const cache = await caches.open(FONT_CACHE);
  await Promise.all(FONT_CSS.map(async (href) => {
    try {
      const res = await fetch(href, { mode: 'cors' });
      if (!res.ok) return;
      const css = await res.clone().text();
      await cache.put(href, res);
      const files = [...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map((m) => m[1]);
      await Promise.all(files.map(async (file) => {
        if (await cache.match(file)) return;
        const f = await fetch(file, { mode: 'cors' });
        if (f.ok) await cache.put(file, f);
      }));
    } catch (_) { /* offline during install: fonts will be cached on next online visit */ }
  }));
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(PRECACHE.map((p) => new Request(p, { cache: 'reload' })));
    await precacheFonts();
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE && k !== FONT_CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

async function cacheFirstFonts(request) {
  const cache = await caches.open(FONT_CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok || res.type === 'opaque') cache.put(request, res.clone());
  return res;
}

// Pages: try the network so updates show up, fall back to the cached copy offline.
async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(request);
    if (res.ok) cache.put(request, res.clone());
    return res;
  } catch (err) {
    return (await cache.match(request, { ignoreSearch: true }))
      || (await cache.match('index.html'))
      || Response.error();
  }
}

// Everything else on this site: serve from cache instantly, refresh in the background.
async function staleWhileRevalidate(event) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(event.request, { ignoreSearch: true });
  const refresh = fetch(event.request).then((res) => {
    if (res.ok) cache.put(event.request, res.clone());
    return res;
  });
  if (hit) {
    event.waitUntil(refresh.catch(() => {}));
    return hit;
  }
  return refresh;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (isFont(url)) {
    event.respondWith(cacheFirstFonts(request));
  } else if (url.origin === self.location.origin) {
    event.respondWith(request.mode === 'navigate' ? networkFirst(request) : staleWhileRevalidate(event));
  }
});
