// Service Worker — Clínica Dra. Bruna / BPO Simulador
const CACHE_NAME = 'clinica-bpo-v1';
const ARQUIVOS = [
  '/sistema_clinica_bruna.html',
  '/simulador_bpo_bruna.html',
  '/manifest_sistema.json',
  '/manifest_simulador.json',
  '/icon_sistema.svg',
  '/icon_simulador.svg',
];

// Instalação: pré-cache de todos os arquivos
self.addEventListener('install', evento => {
  evento.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ARQUIVOS))
      .then(() => self.skipWaiting())
  );
});

// Ativação: limpa caches antigos
self.addEventListener('activate', evento => {
  evento.waitUntil(
    caches.keys().then(nomes => Promise.all(
      nomes
        .filter(nome => nome !== CACHE_NAME)
        .map(nome => caches.delete(nome))
    )).then(() => self.clients.claim())
  );
});

// Requisições: cache-first (funciona offline)
self.addEventListener('fetch', evento => {
  evento.respondWith(
    caches.match(evento.request).then(resposta => {
      if (resposta) return resposta;
      return fetch(evento.request).then(resp => {
        if (!resp || resp.status !== 200 || resp.type !== 'basic') return resp;
        const copia = resp.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(evento.request, copia));
        return resp;
      }).catch(() => {
        // Offline fallback
        if (evento.request.destination === 'document') {
          return caches.match('/sistema_clinica_bruna.html');
        }
      });
    })
  );
});
