/* 宁夏方言等级测试 · Service Worker
   策略：页面走「网络优先」（保证更新及时），静态资源走「缓存优先」（离线可玩）。
   改动资源后请把 CACHE 版本号 +1，否则老用户会一直吃旧缓存。 */
const CACHE = 'nxq-v2';

const PRECACHE = [
  './',
  './index.html',
  './manifest.json',
  './assets/css/style.css',
  './assets/js/app.js',
  './assets/img/img01.webp',
  './assets/img/img02.webp',
  './assets/img/img03.webp',
  './assets/img/img04.webp',
  './assets/img/img05.webp',
  './assets/img/img06.webp',
  './assets/img/img07.webp',
  './assets/img/img08.webp',
  './assets/img/img09.webp',
  './assets/img/img10.webp',
  './assets/img/img11.webp',
  './assets/img/img12.webp',
  './assets/img/img13.webp',
  './assets/img/img14.webp',
  './assets/img/icon-192.png',
  './assets/img/icon-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(PRECACHE).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // 页面：网络优先，失败回缓存
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(req).then(hit => hit || caches.match('./index.html')))
    );
    return;
  }

  // 静态资源：缓存优先
  e.respondWith(
    caches.match(req).then(hit => {
      if (hit) return hit;
      return fetch(req).then(res => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      });
    })
  );
});
