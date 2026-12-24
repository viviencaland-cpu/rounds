// Réécrit sw.js : liste des fichiers hors ligne et numéro de version du cache.
// Usage (depuis le dossier de l'app) :  node tools/build_sw.js        -> version suivante (v19 -> v20)
//                                       node tools/build_sw.js 25     -> version imposée (v25)
// À lancer avant chaque publication : sans changement de version, les iPhone ne voient pas la mise à jour.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const APP = path.resolve(__dirname, '..');
const swPath = path.join(APP, 'sw.js');
const old = fs.existsSync(swPath) ? fs.readFileSync(swPath, 'utf8') : '';
const cur = +((old.match(/rounds-v(\d+)/) || [])[1] || 0);
const ver = process.argv[2] ? +process.argv[2] : cur + 1;
if (!ver || ver <= 0) { console.error('Version invalide'); process.exit(1); }

const ls = (d, re) => fs.readdirSync(path.join(APP, d)).filter(f => re.test(f) && fs.statSync(path.join(APP, d, f)).isFile()).sort();
// cœur de l'app : indispensable hors ligne, téléchargé en entier à l'installation
const core = ['./', './index.html', './rounds-core.js', './studio.js', './training.js', './expert.js', './creator.js', './coach.js', './signature.js', './round.js', './wheel.js', './rounds.css', './manifest.webmanifest',
  ...ls('icons/athletes', /\.png$/).map(f => `./icons/athletes/${f}`),
  ...ls('icons', /^icon-\d+\.png$/).map(f => `./icons/${f}`),
  ...ls('fonts', /\.woff2$/).map(f => `./fonts/${f}`)];
// voix : seule celle choisie est téléchargée, en arrière-plan, fichier par fichier
const voices = {};
const h = crypto.createHash('sha1');
for (const v of ['f', 'h']) {
  voices[v] = ls(`voice/${v}`, /\.mp3$/).map(f => `./voice/${v}/${f}`);
  for (const f of voices[v]) h.update(f + fs.statSync(path.join(APP, f)).size);
}
const vc = 'rounds-voice-' + h.digest('hex').slice(0, 8);

const src = `// Fichier généré par tools/build_sw.js : ne pas modifier à la main.
// Cache hors ligne en deux parties :
//  - le cœur de l'app (page, polices, icônes), téléchargé à l'installation ;
//  - la voix du coach choisie, téléchargée ensuite fichier par fichier : un fichier en échec n'empêche pas le reste.
// La nouvelle version attend que l'utilisateur touche « Mettre à jour » (message 'skip').
const V = 'rounds-v${ver}';
const VC = '${vc}';
const CORE = ${JSON.stringify(core)};
const VOICES = ${JSON.stringify(voices)};
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE.map(u => new Request(u, {cache: 'reload'})))));
});
const tell = m => self.clients.matchAll({includeUncontrolled: true}).then(cs => cs.forEach(c => c.postMessage(m)));
const loading=new Map();
function cacheVoice(v){
  if(!loading.has(v))loading.set(v,downloadVoice(v).finally(()=>loading.delete(v)));
  return loading.get(v);
}
async function downloadVoice(v) {
  const list = VOICES[v] || [], c = await caches.open(VC);
  const have = new Set((await c.keys()).map(r => new URL(r.url).pathname));
  const todo = list.filter(u => !have.has(new URL(u, self.registration.scope).pathname));
  let n = list.length - todo.length;
  await tell({voice: v, have: n, total: list.length});
  for (let i = 0; i < todo.length; i += 8) {
    const r = await Promise.allSettled(todo.slice(i, i + 8).map(u => fetch(u).then(res => { if (!res.ok) throw 0; return c.put(u, res); })));
    n += r.filter(x => x.status === 'fulfilled').length;
    await tell({voice: v, have: n, total: list.length});
  }
}
self.addEventListener('message', e => {
  if (e.data === 'skip') self.skipWaiting();
  else if (e.data && e.data.voices) e.waitUntil(cacheVoice(e.data.voices));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (/^rounds-v\\d+$/.test(k) && k !== V) || (k.startsWith('rounds-voice-') && k !== VC)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, {ignoreSearch: true}).then(hit => hit || fetch(e.request).then(res => {
      const u = new URL(e.request.url);
      if (res.ok && u.origin === location.origin) {
        const copy = res.clone(); caches.open(u.pathname.includes('/voice/') ? VC : V).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error()))
  );
});
`;
fs.writeFileSync(swPath, src);
console.log(`sw.js : rounds-v${ver} (avant : v${cur}), ${core.length} fichiers du cœur, voix ${voices.f.length} + ${voices.h.length} fichiers, cache ${vc}`);
