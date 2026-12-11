const CACHE = 'chifan-v11';
const FILES = ['./', './index.html', './manifest.webmanifest', './logo.svg', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (new URL(e.request.url).origin !== location.origin) return;   // 天气接口等外部请求不缓存
  e.respondWith(
    // 页面本身每次都向服务器确认有没有更新（GitHub Pages 默认让浏览器缓存 10 分钟，刚发布的内容会看不到）；图片照常用缓存
    fetch(e.request.method === 'GET' && (e.request.mode === 'navigate' || /\/(index\.html)?(\?.*)?$|\.json(\?.*)?$/.test(e.request.url)) ? new Request(e.request.url, {cache: 'no-cache'}) : e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});