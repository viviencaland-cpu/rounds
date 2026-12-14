# Rounds

Minuteur d'intervalles (Tabata, rounds de boxe, EMOM, AMRAP, chrono) pour iPhone, utilisable hors ligne.
C'est une app web : ouvrez le site dans Safari, puis Partager → « Sur l'écran d'accueil ».

- `index.html` : toute l'app (interface, minuteur, sons de cloche synthétisés).
- `sw.js` : cache hors ligne (régénéré par `tools/build_sw.py`).
- `voice/f`, `voice/h` : annonces vocales enregistrées (voix Piper « siwis » et « upmc/pierre »).
- `fonts/` : polices Anton, Barlow, Inter et Archivo (licence SIL OFL, voir `fonts/LICENSES-OFL.txt`).
- `tools/` : scripts pour régénérer les voix (`voix.py`) et le cache (`build_sw.py`).
