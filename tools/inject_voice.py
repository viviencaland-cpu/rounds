"""Injecte tools/voice-data.json (index des clips + listes de phrases) dans index.html, entre /*VOICE*/ et /*END*/.
Usage : python3 inject_voice.py <dossier_app>"""
import json, os, re, sys
APP = sys.argv[1]
data = json.load(open(os.path.join(APP, 'tools', 'voice-data.json'), encoding='utf-8'))
p = os.path.join(APP, 'index.html')
html = open(p, encoding='utf-8').read()
html, n = re.subn(r'/\*VOICE\*/.*?/\*END\*/', lambda m: '/*VOICE*/' + json.dumps(data, ensure_ascii=False) + '/*END*/', html, flags=re.S)
assert n == 1, 'marqueur /*VOICE*/ introuvable'
open(p, 'w', encoding='utf-8').write(html)
print('ok', len(data['clip']), 'clips')
