/* 내 야구 기프트는? · 서비스워커
   이 파일이 있는 폴더(/tools/baseball-gift/) 안의 요청만 다뤄요. 허브의 다른 페이지에는 영향이 없어요.
   파일을 고치면 VERSION 숫자를 올려 주세요. */
var VERSION = 'bg-v1';
var SHELL = ['./', 'index.html', 'style.css', 'data.js', 'app.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
var BASE = self.registration.scope;

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('bg-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || req.url.indexOf(BASE) !== 0) return;
  if (req.mode === 'navigate') {
    // 화면은 네트워크 먼저, 안 되면 저장해 둔 화면
    e.respondWith(fetch(req).then(function (res) {
      var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put('./', copy); });
      return res;
    }).catch(function () { return caches.match('./', { ignoreSearch: true }); }));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) { return hit || fetch(req); }));
});
