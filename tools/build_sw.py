"""Écrit sw.js avec la liste de tous les fichiers à garder hors ligne. Usage : python3 build_sw.py <dossier_app> <version>"""
import json, os, sys
APP, VER = sys.argv[1], sys.argv[2]
files = ['./', './index.html', './manifest.webmanifest'] + [f'./icons/{f}' for f in sorted(os.listdir(os.path.join(APP, 'icons')))]
files += [f'./fonts/{f}' for f in sorted(os.listdir(os.path.join(APP, 'fonts'))) if f.endswith('.woff2')]
files += [f'./voice/{c}/{f}' for c in ('f', 'h') for f in sorted(os.listdir(os.path.join(APP, 'voice', c)))]
open(os.path.join(APP, 'sw.js'), 'w').write(f"""// Cache hors ligne : toute l'app (voix comprises) est stockée à l'installation.
// La nouvelle version attend que l'utilisateur touche « Mettre à jour » (message 'skip').
const V = 'rounds-{VER}';
const FILES = {json.dumps(files)};
self.addEventListener('install', e => {{
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(u => new Request(u, {{cache: 'reload'}})))));
}});
self.addEventListener('message', e => {{ if (e.data === 'skip') self.skipWaiting(); }});
self.addEventListener('activate', e => {{
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
}});
self.addEventListener('fetch', e => {{
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, {{ignoreSearch: true}}).then(hit => hit || fetch(e.request).then(res => {{
      if (res.ok && new URL(e.request.url).origin === location.origin) {{
        const copy = res.clone(); caches.open(V).then(c => c.put(e.request, copy));
      }}
      return res;
    }}).catch(() => e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error()))
  );
}});
""")
print(len(files), 'fichiers')
