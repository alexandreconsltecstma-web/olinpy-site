// App da Olinpy: guarda o app e o modelo 3D no celular para abrir rápido e sem internet.
// dados.json vem sempre da rede (com a cópia guardada pelo próprio app quando não há sinal).
const VERSAO = "olinpy-app-3";
const ARQUIVOS = ["./", "index.html", "olinpy3d.js", "olinpy2d.js", "manifest.webmanifest", "icone-192.png",
  "3d/olinpy.vrm", "3d/olinpy-anim.json", "3d/three.module.min.js", "3d/three-vrm.module.min.js",
  "3d/jsm/loaders/GLTFLoader.js", "3d/jsm/utils/BufferGeometryUtils.js"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS))); self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSAO).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.endsWith("dados.json")) return;
  // páginas e scripts: rede primeiro (pega a versão nova), cache se estiver sem sinal; o modelo 3D: cache primeiro
  if (url.pathname.endsWith(".vrm")) {
    e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
    return;
  }
  e.respondWith(fetch(e.request).then((r) => {
    const copia = r.clone(); caches.open(VERSAO).then((c) => c.put(e.request, copia)); return r;
  }).catch(() => caches.match(e.request)));
});
