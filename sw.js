const CACHE = 'chickenfight-v5.0.0';
// Le code change à chaque livraison : réseau d'abord, cache en secours.
const CORE = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'js/lang.js', 'js/app.js',
  'js/art/rig.js', 'js/art/beasts.js', 'js/art/bird.js', 'js/art/anim.js', 'js/art/stages.js', 'js/art/stages2.js', 'js/art/city.js', 'js/fighters.js', 'js/fx.js', 'js/sound.js', 'js/street.js', 'js/street3d.js', 'js/engine.js', 'js/tuto.js',
  'lib/three.min.js', 'js/3d/core.js', 'js/3d/gfx.js', 'js/3d/models.js', 'js/3d/city.js', 'js/3d/scene.js'];
// Les images ne bougent presque jamais : cache d'abord.
const ASSETS = ['assets/francis-default.webp', 'assets/francis-happy.webp', 'assets/francis-sad.webp', 'assets/icon-192.png', 'assets/icon-512.png'];

self.addEventListener('install', event =>
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([...CORE, ...ASSETS])).then(() => self.skipWaiting()))
);

self.addEventListener('activate', event =>
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  )
);

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  const isCore = sameOrigin && (
    req.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    /\.(?:html|css|js|json|webmanifest)$/.test(url.pathname)
  );

  if (isCore) {
    // Network-first: always try the freshest HTML/CSS/JS, fall back to cache offline.
    event.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then(cached => cached || caches.match('index.html')))
    );
    return;
  }

  // Cache-first for images / static assets.
  event.respondWith(
    caches.match(req).then(cached =>
      cached || fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(cache => cache.put(req, copy));
        return res;
      }).catch(() => cached)
    )
  );
});
