// App da Olinpy: guarda o app e o modelo 3D no celular para abrir rápido e sem internet.
// dados.json vem sempre da rede (com a cópia guardada pelo próprio app quando não há sinal).
const VERSAO = "olinpy-app-5";
const ARQUIVOS = ["./", "index.html", "olinpy3d.js", "olinpy2d.js", "manifest.webmanifest", "icone-192.png",
  "3d/olinpy.vrm", "3d/olinpy-anim.json", "3d/three.module.min.js", "3d/three-vrm.module.min.js",
  "3d/jsm/loaders/GLTFLoader.js", "3d/jsm/utils/BufferGeometryUtils.js"];
const ESPERA_REDE = 1500; // com sinal fraco, depois disso abre do celular e atualiza por trás
self.addEventListener("install", (e) => { e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS))); self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSAO).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.endsWith("dados.json")) return;
  // arquivos grandes que quase nunca mudam: direto do celular
  if (/\.(vrm|json|png)$/.test(url.pathname) || url.pathname.includes("/3d/")) {
    e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((resp) => {
      const copia = resp.clone(); caches.open(VERSAO).then((c) => c.put(e.request, copia)); return resp;
    })));
    return;
  }
  // página e scripts: rede primeiro, mas sem esperar mais que 1,5 s se já houver cópia
  const daRede = fetch(e.request).then((resp) => {
    if (resp.ok) { const copia = resp.clone(); caches.open(VERSAO).then((c) => c.put(e.request, copia)); }
    return resp;
  });
  e.respondWith(caches.match(e.request).then((guardado) => {
    if (!guardado) return daRede;
    const prazo = new Promise((ok) => setTimeout(() => ok(guardado), ESPERA_REDE));
    return Promise.race([daRede.catch(() => guardado), prazo]);
  }));
  e.waitUntil(daRede.catch(() => {}));
});
