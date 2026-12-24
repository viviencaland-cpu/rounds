# Rounds

Minuteur d'intervalles (Tabata, rounds de boxe, EMOM, AMRAP, chrono) pour iPhone, utilisable hors ligne.
C'est une app web : ouvrez le site dans Safari, puis Partager → « Sur l'écran d'accueil ».

- `index.html` contient l’interface, le pilotage des séances et les cloches synthétisées.
- `rounds.css` applique les trois thèmes aux écrans Accueil, Séances, Minuteur et Suivi.
- `rounds-core.js` gère les intervalles, le stockage local et le chargement des annonces.
- `signature.js` gère les réglages, les styles de chronomètre, le calendrier et les 112 pictogrammes de la V29.6 (cache 30).
- `training.js` regroupe le guidage, les séries, la progression et le bilan.
- `coach.js` gère Rounds Coach V30 (cache 33). La création guidée, le mode local et l’import fonctionnent hors ligne. La génération en ligne envoie à Cloudflare la consigne saisie et, lors d’une modification, la séance à ajuster. Les résultats sont vérifiés avant aperçu.
- `worker/index.mjs` utilise GPT-OSS 20B sur Workers Free. Depuis `worker/`, déployer avec `npx wrangler@4 deploy`. Conserver le forfait gratuit sans crédits payants. Le quota IA est partagé par le compte. Le serveur limite les demandes par IP (5 par minute) et n’autorise que l’origine GitHub Pages de Rounds dans les navigateurs. Le contrôle d’origine ne constitue pas une authentification.
- `studio.js` gère les outils V27 de bibliothèque, les profils d’accueil, les blocs, les 112 exercices et le planning hebdomadaire.
- `round.js` gère l’onglet Round de l’accueil : temps, récupération, nombre de rounds et exercices facultatifs. `restEach` applique la récupération de chaque exercice avant le suivant.
- `wheel.js` dessine le cadran de l’accueil : Round au centre et trois boutons, modifiables dans Personnaliser.
- `sw.js` gère le cache hors ligne. Exécuter `node tools/build_sw.js` avant chaque publication.
- V29.7 · Après `voix.py`, exécuter `python tools/coach297.py DOSSIER_MODELES` avec Piper et imageio-ffmpeg puis `node tools/build_sw.js 31`. Les quatre profils partagent deux timbres.
- `voice/f`, `voice/h` : annonces vocales enregistrées (voix Piper « siwis » et « upmc/pierre »).
- `fonts/` : polices Anton, Barlow, Inter et Archivo (licence SIL OFL, voir `fonts/LICENSES-OFL.txt`).
- `tools/` contient aussi le générateur de voix et les tests.

## Vérification locale

Avec Node.js, Edge et `playwright-core` disponibles, lancer `node tools/test-rounds.js` depuis la racine. Le test ouvre un profil temporaire et un serveur sur la boucle locale. La variable facultative `ROUNDS_SHOTS` indique le dossier des captures.
