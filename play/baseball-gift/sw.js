// 최소 서비스워커: 설치 가능하게 하고, 화면 파일만 네트워크 우선으로 캐시해요.
// 사진과 카드 이미지는 캐시하지 않아요.
const CACHE = "baseball-gift-v2";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const req = e.request;
  // 같은 사이트의 화면 파일만 (로그인·DB 요청 등 다른 주소는 건드리지 않아요)
  if (req.method !== "GET" || req.destination === "image" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || Response.error()))
  );
});
