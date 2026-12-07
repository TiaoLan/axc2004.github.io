/* 宁夏方言等级测试 · Service Worker
   策略：
   - 安装：立刻 skipWaiting 激活，预缓存放后台「预热」，最多等 8 秒
     （早期版本用 cache.addAll，21 个资源在慢网下会卡住安装，PWA 等于没生效）
   - 页面：网络优先，失败回缓存
   - 静态资源：缓存优先，命中就直接用
   改动资源后请把 CACHE 版本号 +1，否则老用户会一直吃旧缓存。
*/
const CACHE = 'nxq-v3';
const WARM_BUDGET = 8000;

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

// 单个资源失败或超时都不影响其它资源，也不会拖住安装
async function warmCache() {
  const c = await caches.open(CACHE);
  await Promise.allSettled(PRECACHE.map(async u => {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5000);
      const res = await fetch(u, { cache: 'reload', signal: ctrl.signal });
      clearTimeout(timer);
      if (res && res.ok) await c.put(u, res);
    } catch (e) { /* 预热失败无所谓，运行时还会再缓存 */ }
  }));
}

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(
    Promise.race([
      warmCache(),
      new Promise(r => setTimeout(r, WARM_BUDGET)),
    ]).catch(() => {})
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

  // 页面：网络优先，断网时回缓存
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
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      });
    })
  );
});
