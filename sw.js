// Offline Games: met en cache tout le site pour jouer sans connexion.
// Changer VERSION à chaque publication pour forcer la mise à jour du cache.
const VERSION = 'og-v7';
const ASSETS = [
  './', 'index.html', 'manifest.webmanifest', 'icon.svg',
  'games/le-bon-choix/', 'games/le-bon-choix/index.html', 'games/le-bon-choix/models/people.glb', 'games/le-bon-choix/models/people.json', 'games/le-bon-choix/models/env.glb',
  'games/le-bon-choix-cpp/', 'games/le-bon-choix-cpp/index.html', 'games/le-bon-choix-cpp/lbc.js', 'games/le-bon-choix-cpp/lbc.wasm', 'games/le-bon-choix-cpp/lbc.data',
  'vendor/fonts/fredoka.css',
  'vendor/fonts/fredoka-latin-400-normal.woff2', 'vendor/fonts/fredoka-latin-500-normal.woff2',
  'vendor/fonts/fredoka-latin-600-normal.woff2', 'vendor/fonts/fredoka-latin-700-normal.woff2',
  'vendor/three/three.min.js', 'vendor/three/CopyShader.js', 'vendor/three/LuminosityHighPassShader.js',
  'vendor/three/EffectComposer.js', 'vendor/three/RenderPass.js', 'vendor/three/ShaderPass.js',
  'vendor/three/UnrealBloomPass.js', 'vendor/three/Sky.js', 'vendor/three/BufferGeometryUtils.js'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Réseau d'abord (pour recevoir les mises à jour), cache si hors ligne.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
