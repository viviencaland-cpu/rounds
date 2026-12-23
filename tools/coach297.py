"""Complète les deux banques Piper. Usage : python tools/coach297.py DOSSIER_MODELES"""
from pathlib import Path
import json, re, sys, subprocess, tempfile, wave, unicodedata
import imageio_ffmpeg
from piper import PiperVoice, SynthesisConfig
root=Path(__file__).resolve().parents[1]
data=root/'tools/voice-data.json'
d=json.loads(data.read_text(encoding='utf8'))
def key(x):
    return re.sub('[^a-z0-9]+',' ',''.join(c for c in unicodedata.normalize('NFD',x.lower()) if not unicodedata.combining(c))).strip()
s=(root/'studio.js').read_text(encoding='utf8')
names=[a.split('|')[0] for line in s.split('const groups=[')[1].split('];')[0].splitlines() if line.startswith("['") for a in line.split("','",3)[3].split("']")[0].split(';')]
names+=re.findall(r"\['([^']+)'",s.split('const thai=[')[1].split('];')[0])
assert len(names)==112
names+=[t+side for t in 'Jab|Cross|Crochet|Uppercut|Low kick|Middle kick|High kick|Teep|Genou|Coude|Switch kick|Direct'.split('|') for side in ('',' gauche',' droit')]
names+=['Esquive','Blocage','Pas de retrait','Décale-toi','Go','Vite','Maintenant','Garde','Muay-thaï','HIIT','Kick-boxing','Round','Répétitions','Repos. Relâche les épaules.','Souffle et récupère.','Dernier round. On termine ensemble !','En place. On va démarrer.','Prépare ta garde.','C’est fini. Bien joué !','Bravo, entraînement terminé !','Série terminée.','On garde le rythme.','Reste mobile.','Encore quelques secondes.']
names+=[a for x in d['combos'] for a in x.split(', ')]
names+=['Round '+str(i) for i in range(1,13)]
pron={'jab':'djab','cross':'krosse','low kick':'lo kik','middle kick':'midèle kik','high kick':'aïe kik','switch kick':'souitch kik','uppercut':'euppeur keut','teep':'tipe','muay-thaï':'mouaï taï','burpees':'beurpiz','hiit':'hit','shadow boxing':'chado boxing','shadow':'chado','kick-boxing':'kik boxing','jumping jacks':'djeumping djaks','mountain climbers':'maountène claïmbeurs','rowing':'roïng','dead bug':'dède beug','bird dog':'beurde dog','donkey kicks':'donki kiks','fire hydrant':'faïeur aïdrante','hollow hold':'holo holde','pike':'païke','go':'go','clean':'cline','press':'presse','step-up':'stèpe eup'}
d['pron']=pron
words={}
for n in names:
    k=key(n)
    if k not in d['clip']:d['clip'][k]='c%03d'%len(d['clip'])
    if int(d['clip'][k][1:])>=300:words[d['clip'][k]]=n
ff=imageio_ffmpeg.get_ffmpeg_exe()
for code,model,spk in [('f','siwis',None),('h','upmc',1)]:
    v=PiperVoice.load(str(Path(sys.argv[1])/('fr_FR-'+model+'-medium.onnx')))
    cfg=SynthesisConfig(speaker_id=spk,length_scale=.94,noise_scale=.55,noise_w_scale=.7)
    with tempfile.TemporaryDirectory() as tmp:
        wav=str(Path(tmp)/'clip.wav')
        for ident,n in words.items():
            dest=root/'voice'/code/(ident+'.mp3')
            if dest.exists() and dest.stat().st_size>1000:continue
            t=re.sub(r'\b('+'|'.join(map(re.escape,pron))+r')\b',lambda m:pron[m[0].lower()],n,flags=re.I)
            if n.startswith('Round '):t='Raound '+n[6:]
            with wave.open(wav,'wb') as out:v.synthesize_wav(t.rstrip('.!')+'.',out,syn_config=cfg)
            subprocess.run([ff,'-v','error','-y','-i',wav,'-af','silenceremove=start_periods=1:start_threshold=-48dB,areverse,silenceremove=start_periods=1:start_threshold=-48dB,areverse,loudnorm=I=-14:TP=-1.5:LRA=11','-ac','1','-ar','22050','-b:a','48k',str(dest)],check=True)
    print(code,len(words),flush=True)
data.write_text(json.dumps(d,ensure_ascii=False),encoding='utf8')
subprocess.run([sys.executable,str(root/'tools/inject_voice.py'),str(root)],check=True)
