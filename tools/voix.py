"""Génère les annonces vocales de Rounds avec Piper (voix neuronales françaises, hors ligne),
puis injecte l'index des clips et les listes dans index.html.
Usage : python3 voix.py <dossier_modeles_piper> <dossier_app>
Modèles : fr_FR-siwis-medium (voix femme) et fr_FR-upmc-medium, locuteur « pierre » (voix homme)."""
import json, os, re, subprocess, sys, tempfile, unicodedata, wave
from num2words import num2words
from piper import PiperVoice, SynthesisConfig

MODELS, APP = sys.argv[1], sys.argv[2]

MOTIV = [
 "On y va. Oublie tout le reste pendant quelques minutes : il n'y a plus que toi, ton souffle et le prochain round.",
 "Tu n'as pas besoin d'être le meilleur aujourd'hui. Tu dois juste être meilleur que celui que tu étais hier.",
 "La fatigue va arriver, c'est normal. C'est justement à ce moment-là que tu deviens plus fort.",
 "Chaque round est une petite victoire. Additionne-les, et à la fin de la séance, tu seras fier de toi.",
 "Respire profondément, relâche les épaules et concentre-toi. Le corps suit toujours quand la tête est prête.",
 "Les résultats ne tombent pas du ciel. Ils viennent de séances comme celle-ci, faites même quand on n'en a pas envie.",
 "Quand ça commence à brûler, ne ralentis pas. C'est le signe que ton corps est en train de changer.",
 "Tu as déjà fait le plus dur en commençant. Maintenant, va jusqu'au bout et ne laisse rien sur la table.",
 "Ne compte pas les secondes, fais en sorte que chaque seconde compte. Allez, c'est ton moment.",
 "Personne ne fera cet entraînement à ta place. C'est toi, et toi seul, qui décides de ce que tu vas devenir.",
 "La discipline, c'est choisir entre ce que tu veux maintenant et ce que tu veux vraiment. Aujourd'hui, tu choisis ce que tu veux vraiment.",
 "Garde la garde haute, et le mental encore plus haut. Un round à la fois, sans jamais rien lâcher.",
 "Le dernier round est souvent le plus dur. C'est aussi celui qui fait toute la différence, alors garde de l'énergie.",
 "Tu es plus fort que tu ne le crois. Ton corps peut encaisser bien plus que ce que ta tête essaie de te faire croire.",
 "La sueur d'aujourd'hui, c'est la confiance de demain. Donne tout, tu ne le regretteras pas.",
 "Pas d'excuses, pas de demi-mesure. Tu es là, tu es prêt, alors fais-le à fond.",
 "Pense à la raison pour laquelle tu as commencé. Garde-la en tête, et laisse-la te porter jusqu'au dernier round.",
 "Les champions ne sont pas ceux qui ne tombent jamais. Ce sont ceux qui se relèvent, à chaque fois.",
 "Ce n'est pas facile, et c'est exactement pour ça que ça marche. Accroche-toi, ça en vaut la peine.",
 "Concentre-toi sur ta technique, contrôle ta respiration, et laisse l'intensité faire le reste.",
 "Dans quelques minutes, ce sera terminé, et tu seras content de l'avoir fait. Alors autant tout donner maintenant.",
 "Allez, c'est l'heure ! Échauffé, concentré, déterminé. Que le premier round commence.",
]
# (clé affichée/utilisée dans l'app, texte prononcé)
FIXED = [
 ("Préparez-vous.", "Prépare-toi."),
 ("Repos.", "Repos."),
 ("Repos, respire bien.", "Repos. Respire bien."),
 ("Prochain exercice :", "Prochain exercice :"),
 ("Dernier round !", "Dernier round ! On ne lâche rien !"),
 ("Séance terminée. Bravo !", "Séance terminée. Bravo, tu as tout donné !"),
 ("Salut, je suis ton coach.", "Salut, c'est ton coach. On va faire une belle séance ensemble."),
 ("Échauffement.", "Échauffement. Commence doucement, et monte en rythme petit à petit."),
 ("Retour au calme.", "Retour au calme. Bien joué ! Respire profondément, et détends tes muscles."),
 ("Mi-temps !", "Mi-temps ! Continue !"),
 ("Plus que dix secondes !", "Plus que dix secondes ! Donne tout !"),
 ("Dernière minute !", "Dernière minute ! Accélère !"),
 ("C'est parti !", "C'est parti ! Le plus de tours possible."),
 ("Chrono lancé.", "Chrono lancé. Bonne séance !"),
 ("Tu as enchaîné", "Tu as enchaîné"),
 ("rounds en", "rounds, en"),
 ("minutes.", "minutes."),
 ("Tu as fait", "Tu as fait"),
 ("tours.", "tours."),
 ("Temps total :", "Temps total :"),
 ("minutes et", "minutes, et"),
 ("secondes.", "secondes."),
 ("Objectif de la semaine atteint !", "Et ton objectif de la semaine est atteint. Bravo !"),
]
ENC = ["Allez, continue !", "Ne lâche rien !", "Garde le rythme !", "Tu y es presque !", "Respire, et accélère !",
       "C'est bien, continue comme ça !", "Encore un effort !", "Donne tout !", "Reste concentré !",
       "Plus vite, plus fort !", "Tu gères, continue !", "Ne baisse pas la garde !"]
COMBOS = ["Jab, direct.", "Double jab, direct.", "Jab, direct, crochet.", "Jab, direct, crochet, direct.",
          "Direct, crochet, direct.", "Jab, crochet.", "Jab, uppercut.", "Uppercut, crochet.", "Jab, direct, uppercut.",
          "Crochet, crochet.", "Jab, direct, esquive.", "Esquive, direct.", "Jab, jab.", "Direct, uppercut, crochet.",
          "Crochet au corps, crochet au visage.", "Jab au corps, direct.", "Jab, direct, crochet, uppercut.",
          "Double crochet.", "Esquive, crochet, direct.", "Jab, esquive, jab, direct.", "Bloque, et contre !",
          "Bouge, tourne autour !", "Série rapide, dix coups !", "Jab, direct, et sors !"]
def boxe(t):  # prononciation française des termes de boxe
    return re.sub(r'(?i)uppercut', 'upeurcute', re.sub(r'(?i)\bjab\b', 'djab', t))

# (nom, prononciation si différente, proposé par le générateur de séance au hasard)
EXOS = [("Tabata",None,0),("Pompes",None,1),("Squats",None,1),("Squats sautés",None,1),("Burpees","Beurpize",1),
 ("Gainage",None,1),("Gainage latéral",None,1),("Planche",None,0),("Mountain climbers","Maounetaine klaïmeurze",1),
 ("Jumping jacks","Djeumpinne djaques",1),("Fentes",None,1),("Fentes sautées",None,1),("Abdos",None,1),("Crunchs","Creuncheuh",1),
 ("Corde à sauter",None,0),("Sac de frappe",None,0),("Shadow boxing","Chadow boxing",0),("Montées de genoux",None,1),
 ("Talons-fesses",None,1),("Dips","Dipse",0),("Tractions",None,0),("Kettlebell swing","Kettelbelle souingue",0),("Rameur",None,0),
 ("Vélo",None,0),("Course",None,0),("Sprint",None,0),("Chaise",None,1),("Superman",None,1),("Russian twist","Rocheune touiste",1),
 ("Relevés de jambes",None,1),("Box jumps","Boxe djeumpse",0),("Travail",None,0),("Corde",None,0),("Battle rope","Bataille rope",0),
 ("Gainage dynamique",None,1),("Pompes diamant",None,1),("Ciseaux",None,1),("Pont fessier",None,1),
 ("Squat",None,0),("Burpee","Beurpi",0),("Pompe",None,0),("Fente",None,0),("Crunch","Creunche",0),("Jumping jack","Djeumpinne djaque",0),
 ("Mountain climber","Maounetaine klaïmeur",0),("Box jump","Boxe djeumpe",0),("Planche latérale",None,1),("Fentes arrière",None,1),
 ("Fentes latérales",None,1),("Squat bulgare",None,0),("Hip thrust","Hipe throste",0),("Soulevé de terre",None,0),
 ("Développé couché",None,0),("Développé militaire",None,0),("Rowing","Rôwingue",0),("Curl biceps","Keurle biceps",0),
 ("Extensions triceps",None,0),("Élévations latérales",None,0),("Thrusters","Throsteurze",0),("Wall balls","Wol bôlze",0),
 ("Bear crawl","Bère crôle",1),("Pompes inclinées",None,1),("Pompes déclinées",None,0),("Crunch bicyclette","Creunche bicyclette",1),
 ("Course sur place",None,1),("Sprint sur place",None,1),("Skipping","Skipingue",1),("Étirements",None,0),("Récupération",None,0),
 ("Marche",None,0),("Kettlebell","Kettelbelle",0),("Swing","Souingue",0),("Crochets",None,0),("Directs",None,0),
 ("Uppercuts","Upeurcutes",0),("Esquives",None,0),("Déplacements",None,0),("Pattes d'ours",None,0),("Boxe",None,0),
 ("Shadow","Chadow",0),("Pompes larges",None,1),("Dips sur chaise",None,1),("Planche commando",None,1),("Sauts en étoile",None,1),
 ("Squat sauté",None,0),("Jab","Djab",0)]
EXOS += [(f"Exercice {i}",None,0) for i in range(1,13)]

def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9]+', ' ', s).strip()

items = ([(t, t) for t in MOTIV] + FIXED + [(t, t) for t in ENC] + [(t, boxe(t)) for t in COMBOS]
         + [(str(n), num2words(n, lang='fr')) for n in range(0, 121)]
         + [(k, (v or k) + '.') for k, v, _ in EXOS])
index = {}
for n, (key, _) in enumerate(items):
    k = norm(key)
    assert k not in index, f"clé en double : {key}"
    index[k] = f"c{n:03d}"

voices = {'f': ('fr_FR-siwis-medium', None), 'h': ('fr_FR-upmc-medium', 1)}  # h = « Pierre »
for code, (model, spk) in voices.items():
    v = PiperVoice.load(os.path.join(MODELS, model + '.onnx'))
    cfg = SynthesisConfig(speaker_id=spk, length_scale=1.0, noise_scale=0.6, noise_w_scale=0.8)
    out = os.path.join(APP, 'voice', code)
    os.makedirs(out, exist_ok=True)
    for f in os.listdir(out):
        os.remove(os.path.join(out, f))
    for n, (key, spoken) in enumerate(items):
        with tempfile.NamedTemporaryFile(suffix='.wav') as tmp:
            with wave.open(tmp.name, 'wb') as wf:
                v.synthesize_wav(spoken, wf, syn_config=cfg)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp.name, '-af',
                'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,loudnorm=I=-14:TP=-1.5:LRA=11',
                '-ac', '1', '-ar', '22050', '-b:a', '48k', os.path.join(out, f"c{n:03d}.mp3")], check=True)
    print(code, 'ok', len(items), flush=True)

# index des clips et listes, puis injection dans index.html
data = {'clip': index, 'motiv': MOTIV, 'enc': ENC, 'combos': COMBOS, 'lib': [k for k, _, g in EXOS if g]}
json.dump(data, open(os.path.join(APP, 'tools', 'voice-data.json'), 'w', encoding='utf-8'), ensure_ascii=False)
subprocess.run([sys.executable, os.path.join(APP, 'tools', 'inject_voice.py'), APP], check=True)
