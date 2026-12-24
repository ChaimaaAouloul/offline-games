// Offline Games : garde le site sur l'appareil pour jouer sans connexion.
// Changer VERSION à chaque publication pour forcer la mise à jour du cache.
const VERSION = 'og-v17';
const SITE = [
  './', 'index.html', 'manifest.webmanifest', 'icon.svg', 'games/le-bon-choix/cover.jpg', 'games/learnai-academy-2/cover.jpg',
  'vendor/fonts/fredoka.css',
  'vendor/fonts/fredoka-latin-400-normal.woff2', 'vendor/fonts/fredoka-latin-500-normal.woff2',
  'vendor/fonts/fredoka-latin-600-normal.woff2', 'vendor/fonts/fredoka-latin-700-normal.woff2'
];
const JEUX = ['le-bon-choix', 'learnai-academy-2'], ANCIENS = { 'port-safran': 'le-bon-choix', 'le-bon-choix-cpp': 'le-bon-choix', 'learnai-academy': 'learnai-academy-2' };   // ANCIENS : adresses remplacées
const fichiers = j => ['', 'index.html', j + '.js', j + '.wasm', j + '.data.gz'].map(f => 'games/' + j + '/' + f);
// Depuis l'accueil : tous les jeux. Depuis un jeu : lui seul, pour ne pas consommer de données pour les autres, et ceux déjà gardés avant.
async function choisir() {
  const pages = (await self.clients.matchAll({ includeUncontrolled: true, type: 'window' })).map(c => c.url), ouverts = JEUX.filter(j => pages.some(u => u.includes('/games/' + j + '/')));
  if (!ouverts.length) return JEUX; const garde = new Set(ouverts);
  for (const k of await caches.keys()) if (/^og-/.test(k)) for (const r of await (await caches.open(k)).keys()) for (const j of [...JEUX, 'learnai-academy']) if (r.url.endsWith('/games/' + j + '/' + j + '.wasm')) garde.add(ANCIENS[j] || j);
  return [...garde];
}
self.addEventListener('install', e => {
  e.waitUntil((async () => { const c = await caches.open(VERSION); await c.addAll(SITE); for (const j of await choisir()) await c.addAll(fichiers(j)); await self.skipWaiting(); })());
});
// D'autres sites partagent cette adresse (chaimaaaouloul.github.io) : on n'efface que nos anciens caches et ceux de l'ancienne version Unity.
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && /^(og|lbc-unity)-/.test(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// L'accueil, une fois prêt, demande les jeux qui manquent encore.
self.addEventListener('message', e => {
  if (e.data !== 'tout-garder') return;
  e.waitUntil((async () => { const c = await caches.open(VERSION); for (const j of JEUX) for (const f of fichiers(j)) if (!await c.match(f)) await c.add(f); if (e.ports[0]) e.ports[0].postMessage('ok'); })().catch(() => { if (e.ports[0]) e.ports[0].postMessage('non'); }));
});
// Réseau d'abord (pour recevoir les mises à jour), cache si hors ligne. Hors ligne, une ancienne adresse mène au jeu et une page inconnue à l'accueil.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? Response.redirect(ANCIENS[(/\/games\/([\w-]+)/.exec(e.request.url) || [])[1]] ? 'games/' + ANCIENS[/\/games\/([\w-]+)/.exec(e.request.url)[1]] + '/' : './') : Response.error())))
  );
});
