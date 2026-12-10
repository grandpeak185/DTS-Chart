/* 图卷海内潮 · Service Worker（版本号由构建写入） */
const V = 'hak-xct-462704065f';
const CORE = ['./m.html', './manifest.webmanifest', './icon-192.png'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE).catch(() => {})));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(
    ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // 导航请求 network-first：断网/凭据过期也能用缓存打开
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => {
      const cp = r.clone();
      caches.open(V).then(c => c.put(req, cp));
      return r;
    }).catch(() => caches.match(req).then(m => m || caches.match('./m.html'))));
    return;
  }
  if (new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.match(req).then(m => m || fetch(req).then(r => {
    const cp = r.clone(); caches.open(V).then(c => c.put(req, cp)); return r;
  }).catch(() => m)));
});
