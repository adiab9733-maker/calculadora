'use strict';
// غيّر رقم النسخة عند كل تعديل على الملفات ليصل التحديث إلى الأجهزة
const VERSION = 'v10';
// النطاق جزء من الاسم لأن GitHub Pages يشارك الكاش بين كل مستودعات الحساب
const PREFIX = 'calc-ar:' + self.registration.scope + ':';
const CACHE_NAME = PREFIX + VERSION;
const FILES = ['./index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-512-maskable.png', './apple-touch-icon.png',
  './favicon.ico', './favicon-32.png', './favicon-48.png'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE_NAME)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting())
));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE_NAME).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));

self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const hit = request.mode === 'navigate'
      ? await cache.match('./index.html')
      : await cache.match(request, { ignoreSearch: true });
    return hit || fetch(request);
  })());
});
