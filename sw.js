// Моя рутина: работает без интернета. Страница — сначала из сети, при отсутствии сети — из кэша.
const CACHE = 'rutina-v113-atlas-option';
const ROOT = new URL('./', self.location.href);
const SHELL = new URL('index.html', ROOT).href;
const CORE = ['./', './index.html', './atlas.css', './plan.json', './fonts/golos-cyrillic.woff2', './fonts/golos-latin.woff2', './fonts/unbounded-cyrillic.woff2', './fonts/unbounded-latin.woff2', './media/gorizont.webp', './media/atlas-still.webp', './media/atlas-abyss.webp', './media/atlas-orbit.webp', './media/atlas-nebula.webp', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-180.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin !== location.origin && (url.hostname === 'soundcloud.com' || url.hostname.endsWith('.soundcloud.com') || url.hostname.endsWith('.sndcdn.com'))) return;
  // Отчёты за смены всегда свежие: мимо кэша.
  if (url.origin === ROOT.origin && url.pathname.endsWith('/shifts.json')) return;
  // План (меню, покупки, зал) сначала из сети, без интернета из кэша.
  if (url.origin === ROOT.origin && url.pathname.endsWith('/plan.json')) {
    e.respondWith(fetch(req).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./plan.json', copy)); }
      return r;
    }).catch(async () => (await caches.match('./plan.json', { cacheName: CACHE })) || Response.error()));
    return;
  }
  // Только главная страница может обновлять офлайн-копию приложения.
  const isShell = url.origin === ROOT.origin &&
    (url.pathname === ROOT.pathname || url.pathname === new URL(SHELL).pathname);
  if (isShell && (req.mode === 'navigate' || url.pathname.endsWith('.html'))) {
    const cachedShell = () => caches.match(SHELL, { cacheName: CACHE }).catch(() => undefined);
    const network = fetch(req);
    // Клонируем до передачи ответа браузеру; ошибка кэширования не ломает страницу.
    const refresh = network.then(r => {
      if (r.status !== 200 || r.redirected ||
          !/^text\/html(?:\s*;|$)/i.test(r.headers.get('content-type') || '')) return;
      const copy = r.clone();
      return caches.open(CACHE).then(c => c.put(SHELL, copy));
    }).catch(() => {});
    e.waitUntil(refresh);
    e.respondWith(network.then(async r => {
      if (r.status >= 500) return (await cachedShell()) || r;
      return r;
    }, async () => (await cachedShell()) || Response.error()));
    return;
  }
  // Остальные HTML-страницы не должны подменять главную, даже при ошибке сети.
  if (req.mode === 'navigate' || (url.origin === ROOT.origin && url.pathname.endsWith('.html'))) return;
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return r;
  }).catch(() => hit)));
});

// Пуш-уведомления (Firebase Cloud Messaging)
self.addEventListener('push', e => {
  let p = {}; try { p = e.data ? e.data.json() : {}; } catch (_) { p = { notification: { title: 'Моя рутина', body: e.data && e.data.text() } }; }
  const n = p.notification || p.data || {};
  e.waitUntil(self.registration.showNotification(n.title || 'Моя рутина', { body: n.body || '', icon: 'icon-192.png', badge: 'icon-192.png', data: { link: (p.fcmOptions && p.fcmOptions.link) || './' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    for (const w of ws) if ('focus' in w) return w.focus();
    return clients.openWindow('./');
  }));
});
