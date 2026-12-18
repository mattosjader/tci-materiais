// Service worker do aplicativo TCI.
// LGPD: NÃO guarda páginas nem dados em cache — tudo vem sempre do servidor.
// Só a página "sem conexão" (sem dados pessoais) fica salva para uso offline.
const CACHE = "tci-offline-v2";
const OFFLINE = "/offline.html";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll([OFFLINE, "/icons/icone-192.png?v=2"])));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  // Só navegação de páginas: se a rede falhar, mostra a página offline
  if (e.request.mode !== "navigate") return;
  e.respondWith(fetch(e.request).catch(() => caches.match(OFFLINE)));
});
