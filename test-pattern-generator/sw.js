// Keeps a full copy of the app so it opens with no network. VERSION and FILES are filled in by build.py.
const NAME = 'test-pattern-generator-415548a9c9cf', FILES = ["./", "app.js", "blend.js", "check.js", "content.js", "favicon.png", "fonts/antonio.woff2", "fonts/inter.woff2", "help.js", "icon-192.png", "icon-512.png", "local.js", "logo-lcars.js", "logo.js", "manifest.webmanifest", "pattern.js", "version.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('test-pattern-generator-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'go') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(NAME).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
