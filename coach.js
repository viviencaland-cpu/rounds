function roundsCoach({$,esc,store,studio,settings,uid,fix,openSheet,closeSheet,editNew,openEditor,parseText,AI_PROMPT,copyText,start,saveW,all,toast,renderHome,fmtLong,vnorm,glyph}){
const sports=['Boxe','Muay-thaï','HIIT','Renforcement','Cardio','Mobilité'],levels=['Débutant','Intermédiaire','Expert'],powers=['Douce','Modérée','Soutenue','Intense'],equipment=['Sans matériel','Sac de frappe','Haltères','Kettlebell','Barre','Corde','Banc','Élastique','Tapis'];
const defaults={sport:sports[1],mins:30,level:levels[1],power:powers[1],gear:equipment[0],zone:'Corps entier',n:0,work:0,rest:null,kg:0,reps:0,include:'',exclude:'',warm:5,cool:2,jump:true,voice:true,encourage:true,count:false,rate:8,remember:false,suggest:false};
let p,text='',plan,items=[],external=false,offset=0;
const cfg=()=>studio.data(),norm=s=>vnorm(s||''),clone=x=>JSON.parse(JSON.stringify(x));
const btn=(a,t,c='sbtn')=>`<button class="${c}" data-rc="${a}">${t}</button>`;
const input=(k,l,type='text',hint='')=>`<label class="sfield">${l}<input class="spin" type="${type}" ${type==='number'?'min="0" step="any" inputmode="decimal"':''} data-arg="${k}" value="${esc(p[k]??'')}" placeholder="${hint}"></label>`;
const select=(k,l,values)=>`<label class="sfield">${l}<select class="spin" data-arg="${k}">${values.map(v=>`<option ${v==p[k]?'selected':''}>${v}</option>`).join('')}</select></label>`;
const toggle=(k,l)=>`<label class="tg"><span>${l}</span><input type="checkbox" data-arg="${k}" ${p[k]?'checked':''}><i></i></label>`;
function show(title,html,back=''){
 openSheet(`<div id="rc"><div class="srow">${back?btn(back,'‹','ib'):''}<b>${title}</b><button class="ib" data-close aria-label="Fermer">×</button></div><div role="alert" id="rcError" hidden></div>${html}</div>`);
 $('#gsP').scrollTop=0;
 $('#rc').oninput=e=>{const el=e.target,k=el.dataset.arg;if(k)p[k]=el.type==='checkbox'?el.checked:el.type==='number'?(el.value===''&&k==='rest'?null:+el.value):k==='rate'?+el.value:el.value;if(el.id==='wish')text=el.value};
 $('#rc').onclick=e=>{const b=e.target.closest('[data-rc]');if(!b)return;try{act(b.dataset.rc)}catch(err){warn(err.message)}};
}
function warn(msg){const el=$('#rcError');if(!el)return;el.hidden=false;el.textContent=msg;el.scrollIntoView({block:'nearest'})}
function check(ok,msg){if(!ok)throw Error(msg)}
function menu(){
 guidedWorkout({$,esc,studio,uid,fix,openSheet,closeSheet,start,saveW,all,toast,renderHome,vnorm,glyph,act,editNew});
}
function begin(){
 const h=store.get('history',[]).filter(x=>x.done).slice(0,20);
 const common=h.map(x=>x.sport||x.session?.category).filter(x=>sports.includes(x)).sort((a,b)=>h.filter(r=>r.sport===b).length-h.filter(r=>r.sport===a).length)[0];
 const avg=h.length?Math.round(h.reduce((a,x)=>a+x.dur,0)/h.length/300)*5:0;
 p={...defaults,sport:common||defaults.sport,mins:Math.min(60,Math.max(5,avg||30)),count:settings.count,voice:settings.talk!=='off',encourage:settings.encourage,...cfg().preferences298,suggest:!!cfg().suggest298};
 if(h[0]?.feel>=3||h.filter(x=>Date.now()-x.t<604800000).length>=settings.weekGoal)p.power='Douce';
 offset=0;items=[];external=false;plan=null;
}
const examples=['30 min de muay-thaï au sac avec low kicks et genoux','5 rounds de 3 min avec 1 min de repos','100 pompes en plusieurs séries','20 min de cardio sans saut','10 min d’abdos','15 min de HIIT sans matériel'];
function landing(){
 show('Rounds Coach',`<h3>Quelle séance veux-tu faire ?</h3><textarea class="spin" id="wish" rows="3" maxlength="600" placeholder="Boxe 3 min, pompes 45 s, squats 45 s">${esc(text)}</textarea><div class="shelf">${examples.map((x,i)=>btn('example'+i,['Muay-thaï','5 rounds','100 pompes','Sans saut','Abdos','HIIT'][i])).join('')}</div>${btn('cloudAI','Demander à l’IA','btn')}${btn('interpret','Créer en local','btn alt')}${btn('step1','Me laisser guider →','btn alt')}<p class="hint">Pour un circuit local, écris par exemple « 3 tours : boxe 3 min, pompes 45 s, squats 45 s, repos 15 s ». Vérifie les choix avant de démarrer.</p>${btn('import','Importer un texte ou utiliser Claude ou ChatGPT','lnk')}`,'menu');
}
const combat=()=>sports.indexOf(p.sport)<2;
function wizard(n){
 const fight=combat(),strength=p.sport==='Renforcement';
 const body=[
 `<h3>Quelle discipline ?</h3><div class="sgrid">${sports.map((s,i)=>btn('sport'+i,glyph(['box','box','bolt','rep','timer','cycle'][i])+s,'rcSport '+(p.sport===s?'chosen':''))).join('')}</div>`,
 `<h3>Combien de temps as-tu ?</h3><div class="shelf">${[5,10,15,20,30,45,60].map(m=>btn('mins'+m,m+' min')).join('')}</div>${input('mins','Durée en minutes · 0 pour un format par rounds','number')}${select('level','Niveau',levels)}${select('power','Intensité',powers)}`,
 `<h3>${esc(p.sport)}</h3>${select('gear',fight?'Pratique · sans matériel pour le shadow boxing':'Matériel',fight?equipment.slice(0,2):equipment)}
 ${!fight?select('zone','Zone',['Corps entier','Haut du corps','Bas du corps','Abdominaux']):''}
 <div class="sgrid">${input('n',strength?'Séries':'Rounds','number')}${input('work','Effort (s)','number')}${input('rest','Repos (s)','number','Auto')}${fight?select('rate','Consignes toutes les (s)',[4,6,8,10,15,20]):strength?input('kg','Charge (kg)','number'):''}</div>
 ${strength?input('reps','Répétitions par série · 0 pour le chrono','number'):''}
 ${fight?'':toggle('jump','Autoriser les sauts')}<p class="hint">0 round ou 0 seconde d’effort laisse le coach calculer. Le repos vide est automatique.</p>`,
 `<h3>Derniers réglages</h3><div class="sgrid">${input('warm','Échauffement (min)','number')}${input('cool','Retour au calme (min)','number')}</div>${input('include','À privilégier','text','Ex. low kick, genoux')}${input('exclude','À exclure','text','Ex. high kick')}${toggle('voice','Coach vocal')}${toggle('encourage','Encouragements')}${toggle('count','Décompte vocal')}${toggle('remember','Mémoriser mes préférences')}${toggle('suggest','Suggestion sur l’accueil')}`
 ][n-1];
 show(`Rounds Coach · ${n}/4`,`<progress max="4" value="${n}"></progress>${body}${btn(n===4?'generate':'step'+(n+1),n===4?'Générer ma séance':'Continuer →','btn')}`,n===1?'home':'step'+(n-1));
}
 // Lecture locale d’une liste ordonnée de mouvements chronométrés.
 function timedMix(request){
  const s=norm(request);
  if(!/boxe|muay|kickboxing/.test(s))return false;
  const names=new Map(studio.library().filter(x=>x.group!=='Boxe').map(x=>[norm(x.name),x.name]));
  for(const [a,b] of Object.entries({pompes:'Pompes classiques',pompe:'Pompes classiques',squat:'Squats',boxe:'Boxe dynamique','boxe dynamique':'Boxe dynamique','boxe libre':'Boxe libre','boxe anglaise':'Boxe dynamique','muay thai':'Boxe dynamique',kickboxing:'Boxe dynamique'}))names.set(a,b);
  const pattern=[...names.keys()].filter(Boolean).sort((a,b)=>b.length-a.length).join('|');
  const matches=[...s.matchAll(new RegExp('(?:^| )('+pattern+') (?:de )?(\\d+) *(min\\w*|s\\w*)\\b','g'))];
  if(!matches.some(m=>names.get(m[1]).startsWith('Boxe ')))return false;
  const duration=m=>+m[2]*(m[3].startsWith('min')?60:1);
  const rate=+(s.match(/toutes les (\d+) *s/)?.[1]||8);
  const rest=+(s.match(/repos (?:de )?(\d+) *s/)?.[1]??15);
  const cycles=+(s.match(/(\d+) tours?\b/)?.[1]||1);
  const cycleRest=+(s.match(/(?:entre (?:les )?tours|repos entre (?:les )?tours) (\d+) *s/)?.[1]??rest);
  const exercises=matches.map(m=>{
   const name=names.get(m[1]),work=duration(m);
   check(work>=5&&work<=3600,'Utilise des efforts de 5 à 3 600 secondes.');
   if(!name.startsWith('Boxe '))return {name,work};
   const moves=RoundsExpert.techniques.slice(0,/muay/.test(m[1])?19:/kickboxing/.test(m[1])?13:8);
   const asked=moves.filter(x=>s.includes(norm(x))&&!s.includes('sans '+norm(x)));
   const boxing=RoundsExpert.boxing({mode:name==='Boxe libre'?'free':'coach',moves:asked.length>=2?asked:moves.slice(0,6).filter(x=>!s.includes('sans '+norm(x))),rate,level:/debutant/.test(s)?1:/avance/.test(s)?3:2});
   check(boxing,'Choisis une cadence de 4 à 30 secondes.');
   return {name,work,boxing};
  });
  check(exercises.length<=50&&cycles>=1&&cycles<=99&&rest<=3600&&cycleRest<=3600,'Vérifie le nombre de tours et les repos.');
  plan=fix({id:uid(),name:'Circuit · Boxe',prep:0,cycles,exRest:rest,cycleRest,exercises});
  external=true;return true;
 }

function interpret(){
 const s=norm(text),find=re=>+(s.match(re)?.[1]||0);
 const total=find(/(\d+) (?:pompes?|squats?|burpees?|tractions?)/),n=find(/(\d+) (?:rounds?|series?|tours?)\b/);
 const sport=/muay|kick|genou|coude/.test(s)?1:/boxe|frappe|shadow|au sac|jab/.test(s)?0:/hiit|tabata/.test(s)?2:/muscu|renfor|halter|abdo|pomp|squat|traction|full body/.test(s)?3:/cardio/.test(s)?4:/mobilite|etirement/.test(s)?5:-1;
 check(sport>=0||n||total||/\d+ ?min|intens|materiel/.test(s),'Précise une discipline, une durée ou un nombre de rounds. Tu peux aussi choisir un exemple.');
 if(sport>=0)p.sport=sports[sport];else if(n)p.sport='Boxe';
 const work=s.match(/(?:rounds?|series?|tours?) (?:de )?(\d+) *(min\w*|s\w*)/),rest=s.match(/(\d+) *(min\w*|s\w*) (?:de )?(?:repos|recup)/)||s.match(/(?:repos|recup\w*) (?:de )?(\d+) *(min\w*|s\w*)/);
 const mins=+(s.replace(work?.[0]||'','').replace(rest?.[0]||'','').match(/(\d+) ?(?:min|mn)/)?.[1]||0);
 Object.assign(p,{mins:mins||((n||total)?0:p.mins),n:n||(total?Math.min(5,total):0),work:work?+work[1]*(work[2][0]==='m'?60:1):0,rest:rest?+rest[1]*(rest[2][0]==='m'?60:1):null,total,reps:0,kg:find(/(\d+) ?kg/),include:'',zone:/abdo/.test(s)?'Abdominaux':/haut du corps/.test(s)?'Haut du corps':/bas du corps/.test(s)?'Bas du corps':'Corps entier'});
 if(!p.mins||n&&work){p.warm=0;p.cool=0}
 else if(p.mins<=10){p.warm=1;p.cool=1}
 if(/sans saut|sans impact/.test(s))p.jump=false;
 if(/intens/.test(s))p.power='Intense';else if(/douce|facile/.test(s))p.power='Douce';
 if(/debutant/.test(s))p.level=levels[0];
 p.gear=/au sac|sac de frappe/.test(s)?equipment[1]:/halter/.test(s)?equipment[2]:/sans materiel|shadow/.test(s)?equipment[0]:/abdo/.test(s)?'Tapis':equipment.find(x=>s.includes(norm(x)))||equipment[0];
 const excluded=s.match(/(?:sans|sauf|exclure) (?:les )?((?:high|low|middle) kicks?|burpees?|pompes?|squats?|genoux?)/)?.[1];
 if(excluded)p.exclude=[p.exclude,excluded].filter(Boolean).join(', ');
 p.include=[...s.replace(excluded||'','').matchAll(/\b(?:(?:low|middle|high|switch) )?kicks?\b|genoux?|coudes?|teep|pompes?|squats?|burpees?|tractions?|jab|cross|crochets?|gainage/g)].map(x=>x[0]).join(', ');
 if(/sans echauffement/.test(s))p.warm=0;
 if(/sans (?:voix|coach)/.test(s))p.voice=false;
}
const aliases={'pompe':'pompes classiques','squat':'squats','genou':'coups de genou','coude':'coups de coude','traction':'tractions','burpee':'burpees'};
const singular=s=>norm(s).replace(/genoux/g,'genou').replace(/s$/,'');
const terms=s=>String(s).split(/,|;| et /).map(singular).filter(Boolean);
const match=(name,t)=>singular(name).includes(t);
function pool(){
 const yes=terms(p.include),no=terms(p.exclude),fav=cfg().favMoves||[];
 let a=studio.library().filter(x=>{
 const name=norm(x.name);
 if(no.some(t=>match(name,t)))return false;
 if(!p.jump&&!combat()&&/saut|jump|burpee|explos|corde|course|talons|patineur|genoux|chasses/.test(name))return false;
 if(!combat()&&x.gear!==p.gear&&x.gear!=='Sans matériel'&&!(x.gear==='Tapis'&&p.gear==='Sans matériel'))return false;
 if(p.zone==='Abdominaux'&&x.group!=='Abdominaux'||p.zone==='Bas du corps'&&!['Jambes','Fessiers'].includes(x.muscle)||p.zone==='Haut du corps'&&!['Pectoraux','Dos','Bras','Épaules'].includes(x.muscle))return false;
 if(combat())return x.group==='Boxe'&&(p.sport==='Muay-thaï'||!x.thai);
 if(p.sport==='Mobilité')return x.group==='Mobilité';
 if(p.sport==='Cardio')return x.group==='Cardio'||x.name==='Corde à sauter';
 return !['Mobilité','Boxe'].includes(x.group)&&(p.sport==='HIIT'||x.group!=='Cardio'||yes.some(t=>match(name,t)));
 });
 const priority=yes.flatMap(t=>{
 const exact=a.find(x=>norm(x.name)===(aliases[t]||t));
 const candidates=exact?[exact]:a.filter(x=>match(x.name,t));
 check(candidates.length,'Aucun mouvement compatible pour « '+t+' ». Vérifie le matériel, la discipline et les exclusions.');return candidates});
 if(yes.length)a=[...new Set(priority)];
 else if(!combat()&&p.gear!=='Sans matériel'&&p.gear!=='Tapis')a=a.filter(x=>x.gear===p.gear);
 check(a.length,'Aucun exercice compatible. Modifie la zone, le matériel ou les exclusions.');
 const rotate=a.slice(offset%a.length).concat(a.slice(0,offset%a.length));
 if(!yes.length&&!offset)rotate.sort((x,y)=>Number(fav.includes(y.name))-Number(fav.includes(x.name)));
 return rotate;
}
const seq=w=>roundsCore.segments(w),duration=w=>seq(w).reduce((a,s)=>a+(Number.isFinite(s.d)?s.d:s.estimate||0),0);
function build(keep=false){
 check([p.n,p.mins,p.rest??0,p.reps,p.work,p.warm,p.cool,p.total||0].every(x=>Number.isInteger(x)&&x>=0)&&p.kg>=0,'Vérifie les valeurs. Utilise des nombres entiers positifs pour les durées et les séries.');
 check(p.mins<=180&&p.n<=90&&p.reps<=999&&p.work<=3600&&p.rest<=1800&&p.warm<=60&&p.cool<=60,'Limites : 180 minutes, 90 séries, 999 répétitions, 60 minutes d’effort et 30 de repos par intervalle.');
 check(p.mins||p.n||p.reps,'Choisis une durée ou un nombre de séries.');
 const a=pool(),power=powers.indexOf(p.power),level=levels.indexOf(p.level);
 const warm=p.warm*60,cool=p.cool*60,room=p.mins*60-warm-cool;
 const rest=p.rest??(combat()?[90,60,45,30][power]:Math.max(5,35-power*5-level*5));
 const target=p.work||(combat()?[120,180,180][level]:60-rest>10?60-rest:40);
 const n=p.n||(p.mins?Math.max(1,Math.round((room+rest)/(target+rest))):5);
 check(n<=90,'Trop de blocs. Allonge les efforts ou réduis la durée.');
 const available=room-rest*(n-1),work=p.work||(p.mins?Math.floor(available/n):target);
 check(work>=5&&work<=3600,'Temps insuffisant ou effort trop long. Ajuste les séries, les repos ou la durée totale.');
 if(p.mins&&p.work)check(available===work*n,`Ces intervalles donnent ${fmtLong(warm+cool+work*n+rest*(n-1))}. Mets la durée totale à 0 ou laisse l’effort en automatique.`);
 if(p.total)check(p.total>=n&&p.total<=999*n,'Le nombre de répétitions est incompatible avec les séries.');
 const next=Array.from({length:n},(_,i)=>{
 const x=keep&&items[i]?items[i]:a[i%a.length],reps=p.total?Math.floor(p.total/n)+(i<p.total%n?1:0):p.reps;
 const seconds=!p.mins&&reps?Math.max(5,Math.min(3600,reps*3)):work+(p.mins&&i<available-work*n?1:0);
 return {name:x.name,note:x.note||'',reps,seconds};
 });
 items=next;
 compose(rest);
}
function compose(rest){
 const blocks=[];
 if(p.warm)blocks.push({type:'warm',seconds:p.warm*60,name:'Échauffement'});
 for(let i=0;i<items.length;i+=30){
 if(i&&rest)blocks.push({type:'rest',seconds:rest});
 blocks.push({type:'circuit',times:1,items:items.slice(i,i+30).map(x=>({...x,note:(p.kg?p.kg+' kg · ':'')+x.note})),rest,name:p.sport});
 }
 if(p.cool)blocks.push({type:'cool',seconds:p.cool*60,name:'Retour au calme'});
 const guide=combat()&&p.voice?{art:p.sport==='Boxe'?'Boxe anglaise':p.sport,level:p.level,rate:p.rate,moves:[],options:[],custom:[...new Set(items.map(x=>x.name))].join('\n'),speak:true,byRound:true}:undefined;
 plan=fix({id:uid(),name:p.sport+' · '+(p.mins?p.mins+' min':items.length+(combat()?' rounds':' séries')),mode:'mix',prep:0,blocks,guide,category:p.sport,gear:p.gear,intensity:p.power,coach298:{voice:p.voice,count:p.count,encourage:p.encourage}});
 check(!p.mins||duration(plan)===p.mins*60,'La durée calculée diffère de la demande.');
}
function preview(){
 const steps=seq(plan),d=duration(plan),estimated=steps.some(x=>x.target);
 check(steps.some(x=>x.t==='work')&&d>0&&d<=10800&&steps.length<=500,'Séance vide ou trop longue. Vérifie les durées et répétitions.');
 let index=0;
 const lines=steps.map(s=>{
 const name=s.t==='work'?s.name:({prep:'Préparation',warm:'Échauffement',rest:'Repos',cool:'Retour au calme'})[s.t];
 const i=s.t==='work'?index++:-1;
 if(i>=0&&s.boxing){
  const b=s.boxing;
  return `<details class="tech301" ${i===0?'open':''}><summary><span class="rcLine work"><span>${esc(name)}</span><strong>${fmtLong(s.d)}</strong></span><span class="flow301">${b.lines.length?b.lines.length+' séquences · toutes les '+b.rate+' s':'Boxe libre'}</span></summary>${b.lines.map(x=>'<div>'+esc(x)+'</div>').join('')}</details>`;
 }
 if(i>=0&&s.expert){
  const x=s.expert;
  return `<details class="tech301" ${i===0?'open':''}><summary><span class="rcLine work"><small>${String(i+1).padStart(2,'0')}</small><span>${esc(name)}</span><strong>${s.target?'× '+s.target:fmtLong(s.d)}</strong></span><span class="flow301">${esc(x.combo)}</span></summary><div><b>Conseils du coach</b><ul>${x.tips.map(t=>'<li>'+esc(t)+'</li>').join('')}</ul><small>Intensité indicative · ${x.intensity} %${s.target?' · '+fmtLong(s.estimate)+' estimées':''}</small><progress max="100" value="${x.intensity}"></progress></div></details>`
 }
 return `<div class="rcLine ${s.t}">${i>=0?'<small>'+String(i+1).padStart(2,'0')+'</small>':''}<span>${esc(name||'Exercice')}</span><strong>${s.target?'× '+s.target:fmtLong(s.d)}</strong>${i>=0&&!external?btn('item'+i,'›','ib'):''}</div>`
 }).join('');
 const details=external==='cloudAI'?'IA · vérifie la séance':external?'Import · vérifie les durées et les exercices':`${esc(p.gear)} · ${esc(p.power)}${p.kg?' · '+p.kg+' kg':''}${!p.jump?' · Sans saut':''}`;
 show('Ta séance',`<div class="rcHero"><small>${details}</small><h3>${esc(plan.name)}</h3>${estimated?'Durée estimée · ':''}${fmtLong(d)} · ${index} ${combat()&&!external?'rounds':'efforts'}<div class="strip">${steps.map(s=>`<i class="${s.t}" style="flex:${s.target?s.estimate:s.d}"></i>`).join('')}</div></div>
 <div class="srow">${btn('go','Démarrer','btn')}${btn('save','Enregistrer')}</div>
 <div class="shelf">${external==='cloudAI'?btn('revise','Ajuster avec l’IA'):''}${btn('edit','Modifier les blocs')}${external?'':btn('again','Autre séance')+btn('step2','Critères')}</div>
 ${external?'':`<details id="rcTune"><summary>Ajuster ma séance</summary><div class="shelf">${['+ 5 min','− 5 min','Plus intense','Plus facile','Plus de repos','Moins de repos','Changer les exercices','Ajouter un échauffement'].map((l,i)=>btn('adjust'+i,l)).join('')}</div><input id="command" class="spin" placeholder="Ex. Ajoute deux rounds" aria-label="Modification">${btn('apply','Appliquer')}</details>`}
 ${external==='cloudAI'&&issues.length?'<div class="rcHero"><b>À vérifier avant de démarrer</b><p>'+issues.map(esc).join('<br>')+'</p></div>':''}
 ${external&&steps.some(s=>s.expert)?'<p class="hint">Touche une fiche pour lire les conseils. Pour les entendre, active la voix de l’iPhone, les annonces des exercices et le niveau normal ou élevé.</p>':''}
 ${lines}${external?'':`<p class="hint">Touche un effort pour modifier son contenu. Les séries en répétitions se valident manuellement.</p>${btn('remember','Préférences et suggestion du jour','lnk')}`}`,external===true?'import':'home');
}
const restNow=()=>plan.blocks.find(b=>b.type==='circuit').rest;
function remember(){
 cfg().suggest298=p.suggest;
 if(p.remember)cfg().preferences298=clone(p);else delete cfg().preferences298;
 studio.persist();homeCard();
}
function adjust(a){
 const line=norm($('#command').value).replace(/\bdeux\b/,'2').replace(/\btrois\b/,'3');
 const old=clone(p),oldItems=clone(items),oldPlan=plan;
 try{
 const time=line.match(/(\d+) ?min/),extra=line.match(/ajout\w* (\d+) rounds?/),rest=line.match(/repos.*?(\d+) ?s/);
 const replace=line.match(/remplace\w* (?:les |le |la )?(.+) par (?:des |les |le |la )?(.+)/),remove=line.match(/(?:retire|enleve|supprime) (?:les |le |la )?(.+)/);
 const d=duration(plan),pause=restNow();p.n=items.length;p.work=0;p.rest=pause;
 if(a==='again'||a==='adjust6'){offset++;build()}
 else if(a==='adjust0'||a==='adjust1'||time){
  check(!items.some(x=>x.reps),'Ajuste les séries pour une séance en répétitions.');
  p.mins=time?+time[1]:Math.round(d/60)+(a==='adjust0'?5:-5);check(p.mins>0,'Durée trop courte.');build(true);
 }else if(extra){
  check(+extra[1]>0&&items.length+(+extra[1])<=90,'Choisis entre 1 et 90 rounds au total.');
  p.mins=0;for(let i=0;i<+extra[1];i++)items.push(clone(items[i%p.n]));p.n=items.length;compose(pause);
 }else if(replace||remove){
  const from=singular((replace||remove)[1]),ids=items.map((x,i)=>match(x.name,from)?i:-1).filter(i=>i>=0);
  check(ids.length,'Cet exercice ne figure pas dans la séance.');
  if(remove){items=items.filter((x,i)=>!ids.includes(i));check(items.length,'Garde au moins un exercice.');p.exclude=[p.exclude,from].filter(Boolean).join(', ');p.include='';p.mins=0;p.n=items.length}
  else{const name=singular(replace[2]);const x=studio.library().find(y=>norm(y.name)===(aliases[name]||name));check(x&&!terms(p.exclude).some(t=>match(x.name,t)),'Remplacement introuvable ou exclu.');for(const i of ids)Object.assign(items[i],{name:x.name,note:x.note})}
  compose(pause);
 }else if(a==='adjust7'||line.includes('echauff')){p.warm=Math.max(1,p.warm||3);p.mins=0;compose(pause)}
 else if(['adjust2','adjust3','adjust4','adjust5'].includes(a)||rest){
  const harder=a==='adjust2',easier=a==='adjust3';
  if(harder||easier)p.power=powers[Math.min(3,Math.max(0,powers.indexOf(p.power)+(harder?1:-1)))];
  p.rest=rest?+rest[1]:Math.max(0,pause+(harder||a==='adjust5'?-10:10));
  check(p.rest<=1800,'Repos maximal de 30 minutes.');p.mins=0;compose(p.rest);
 }else throw Error('Essaie « Ajoute 2 rounds », « Repos à 45 secondes » ou « Remplace les burpees par des squats ».');
 preview();
 }catch(e){p=old;items=oldItems;plan=oldPlan;throw e}
}
function importView(){
 show('Importer une séance',`<label class="sfield">Colle une séance ou une réponse IA<textarea class="spin" id="paste298" rows="5" placeholder="Squats 40 s&#10;Repos 20 s&#10;Pompes 30 s"></textarea></label>
 <label class="filebtn">Ouvrir un fichier texte ou JSON<input type="file" id="file298" accept=".txt,.json,text/plain,application/json"></label>${btn('parse','Vérifier la séance','btn')}
 <details><summary>Préparer une demande pour Claude ou ChatGPT</summary><p>1. Décris ton circuit dans l’ordre. Précise les repos, les techniques et la cadence des enchaînements.</p><textarea class="spin" id="wish" rows="3" placeholder="3 tours : boxe dynamique 3 min, pompes 45 s, squats 45 s. Repos 15 s. Change toutes les 8 s.">${esc(text)}</textarea>${btn('copy','Copier la consigne')}<p>2. Ouvre ton assistant, colle la consigne et envoie-la.</p><a class="lnk" target="_blank" rel="noopener noreferrer" href="https://claude.ai/new">Ouvrir Claude ↗</a><a class="lnk" target="_blank" rel="noopener noreferrer" href="https://chatgpt.com/">Ouvrir ChatGPT ↗</a><p>3. Copie la réponse ici, puis vérifie la séance. Aucune donnée n’est envoyée automatiquement.</p></details>${btn('backup','Importer une sauvegarde Rounds','lnk')}`,'menu');
 $('#file298').onchange=async e=>{const f=e.target.files[0];if(!f)return;if(f.size>1000000)return warn('Fichier trop volumineux.');try{const box=$('#paste298');box.value=await f.text()}catch{warn('Fichier illisible.')}};
}
let cloudAIPlan=null,issues=[],model301='120b';
const endpoint='https://rounds-coach.vivien-caland.workers.dev';
$('#meter301').onclick=async()=>{
 show('Consommation du Coach IA','<p id="usage301" role="status">Lecture du compteur…</p><p class="hint">Estimation pour tout Rounds, calculée sur les réponses reçues depuis la V30.1. Le quota de 10 000 neurones est partagé sur le compte Cloudflare. Remise à zéro à minuit UTC. Le mode local reste gratuit et illimité.</p>');
 const box=$('#usage301');
 try{
  const res=await fetch(endpoint+'/usage',{cache:'no-store',credentials:'omit'});
  if(!res.ok)throw Error();
  const u=await res.json(),used=Math.ceil(u.neurons);
  box.innerHTML='<strong>'+Number(u.count)+' réponses aujourd’hui</strong><progress max="10000" value="'+used+'"></progress>'+used.toLocaleString('fr-FR')+' neurones utilisés · '+Math.max(0,10000-used).toLocaleString('fr-FR')+' restants environ';
 }catch{box.textContent='Compteur indisponible. Vérifie ta connexion.'}
};
async function generateAI(prompt){

 if(!endpoint.startsWith('https://'))throw Error('missing-config');
 const controller=new AbortController();
 const stop=setTimeout(()=>controller.abort(),59000);
 try{
  const result=await fetch(endpoint+'/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt,version:301,model:model301}),signal:controller.signal,credentials:'omit',redirect:'error'});
  if(result.status===422)throw new SyntaxError();
  if(!result.ok)throw Error(String(result.status));
  return await result.text();
 }finally{clearTimeout(stop)}
}
function cloudAIView(revise=false){
 show('Rounds Coach · Expert',`<h3>${revise?'Que veux-tu modifier ?':'Décris ta séance'}</h3>
 <textarea class="spin" aria-label="Consigne pour l’IA" id="aiWish" rows="4" maxlength="600" placeholder="${revise?'Ajoute deux rounds':'20 minutes au sac avec genoux et low kicks'}">${revise?'':esc(text)}</textarea>
 <label class="sfield">Modèle<select id="model301" class="spin"><option value="120b">Expert · GPT-OSS 120B</option><option value="20b">Rapide · GPT-OSS 20B</option></select></label><p class="hint">Cloudflare reçoit ta consigne${revise?' et la séance affichée':''} pour générer ta séance. Ton historique reste dans Rounds. Évite les données personnelles ou médicales.</p>
 ${btn('sendAI',revise?'Ajuster avec l’IA':'Générer avec l’IA','btn')}
 ${btn('home','Revenir au mode local','lnk')}`,revise?'back':'home');
 const root=$('#rc'),button=root.querySelector('[data-rc="sendAI"]'),box=$('#aiWish');
 $('#model301').value=model301;
 $('#model301').onchange=e=>{model301=e.target.value};
 if(!revise)box.oninput=()=>{text=box.value};
 button.onclick=async e=>{
  e.stopPropagation();
  const request=box.value.trim();
  if(!request)return warn('Décris ta demande avant de continuer.');
  if(!navigator.onLine)return warn('L’IA nécessite Internet. La création locale reste disponible.');
  button.disabled=true;box.readOnly=true;$('#rcError').hidden=true;
  const label=button.textContent;
  let timer;
  try{
   const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('timeout')),60000)});
   const prompt=(revise?'Modifie cette séance en conservant les autres paramètres : '+JSON.stringify(cloudAIPlan):'')+'\nDemande : '+request;
   button.textContent='L’IA prépare ta séance…';
   const raw=await Promise.race([generateAI(prompt),timeout]);
   if(!root.isConnected)return;
   const data=JSON.parse(raw);
   const session=validateAI(data);
   issues=RoundsExpert.review(session.data,request);
   plan=session.workout;cloudAIPlan=session.data;external='cloudAI';preview();
  }catch(err){
   if(!root.isConnected)return;
   if(err.message==='missing-config')return warn('L’IA n’est pas encore activé. Utilise le mode local.');
   warn(/429|quota|resource.exhausted/i.test(String(err))?'Limite de requêtes atteinte. Utilise le mode local.':err instanceof SyntaxError?'Séance invalide ou trop longue. Précise ta demande.':'L’IA est indisponible. Réessaie ou utilise le mode local.');
  }finally{
   clearTimeout(timer);button.disabled=false;box.readOnly=false;
   button.textContent=label;
  }
 };
}
function validateAI(data){
 const int=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
 const name=x=>typeof x==='string'&&x.trim()&&x.length<=40&&!/[<>\x00-\x1f]/.test(x);
 if(!name(data?.name)||!int(data.warm,0,1800)||!int(data.cool,0,1800)||!int(data.rest,0,1800)||!Array.isArray(data.items)||!int(data.items.length,1,50))throw new SyntaxError();
 const list=data.items.map(x=>{
  if(!name(x?.name)||!int(x.seconds,5,3600)||!int(x.reps,0,999))throw new SyntaxError();
  const clean=(v,n)=>typeof v==='string'?v.replace(/[<>]/g,'').trim().slice(0,n):'';
  const combo=clean(x.combo,160).replace(/\belbow\b/gi,'coude').replace(/\bhook\b/gi,'crochet').replace(/\bknee\b/gi,'genou');
  const tips=Array.isArray(x.tips)?x.tips.map(t=>clean(t,100)).filter(Boolean).slice(0,3):[];
  if(!combo||tips.length<2||!int(x.intensity,1,100))throw new SyntaxError();
  const boxing=RoundsExpert.boxing(x.boxing);
  if(x.boxing!=null&&(!boxing||x.reps||boxing.lines.length>1&&boxing.rate>=x.seconds))throw Error('boxing');
  if(!boxing&&/^boxe (dynamique|libre)$/i.test(x.name.trim()))throw Error('boxing');
  return {name:x.name.trim(),seconds:x.seconds,reps:x.reps,...(boxing?{boxing}:{}),expert:{combo,tips,intensity:x.intensity},note:combo.slice(0,100)};
 });
 const {warm,cool,rest}=data,blocks=[];
 if(warm)blocks.push({type:'warm',seconds:warm});
 for(let i=0;i<list.length;i+=30){
  if(i&&rest)blocks.push({type:'rest',seconds:rest});
  blocks.push({type:'circuit',times:1,items:list.slice(i,i+30),rest});
 }
 if(cool)blocks.push({type:'cool',seconds:cool});
 const workout=fix({id:uid(),name:data.name,mode:'mix',prep:0,blocks});
 const total=warm+cool+rest*(list.length-1)+list.reduce((sum,x)=>sum+x.seconds,0);
 if(total>10800||duration(workout)!==total)throw new SyntaxError();
 return {workout,data:{name:data.name,warm,cool,rest,items:list.map(({name,seconds,reps,expert,boxing})=>({name,seconds,reps,...expert,boxing}))}};
}
function parse(){
 const raw=$('#paste298').value.trim();check(raw&&raw.length<=100000,'Colle une séance de moins de 100 000 caractères.');
 if(raw.includes('{')){
 let w;try{w=JSON.parse(raw.slice(raw.indexOf('{'),raw.lastIndexOf('}')+1))}catch{throw Error('JSON incomplet. Vérifie les accolades et les virgules.')}
 if(Array.isArray(w.items)){
  let session;
  try{session=validateAI(w)}catch(e){if(e.message==='boxing')throw Error('Round invalide. Vérifie les noms des gestes, la cadence et le champ boxing de la consigne.');throw Error('Fiche incomplète. Vérifie les temps, les enchaînements, les deux conseils et l’intensité de chaque effort.')}
  plan=session.workout;external=true;return preview();
 }
 check(Array.isArray(w.exercises)&&w.exercises.length&&w.exercises.length<=50&&['int','emom','amrap'].includes(w.mode||'int'),'Une seule séance avec des exercices est attendue. Pour une sauvegarde, utilise le bouton dédié.');
 for(const x of w.exercises)check(x?.name&&typeof x.name==='string'&&x.name.trim()&&(w.mode==='emom'||w.mode==='amrap'||Number.isInteger(x.work)&&x.work>=5&&x.work<=3600)&&[x.rest??0,x.rounds??1].every(Number.isInteger)&&(x.rest??0)>=0&&(x.rest??0)<=3600&&(x.rounds??1)>0&&(x.rounds??1)<=99,'Vérifie les noms, les durées en secondes et les répétitions.');
 check((w.cycles??1)*w.exercises.reduce((a,x)=>a+(x.rounds||1),0)<=250,'Trop de répétitions dans cette séance.');
 check(w.exercises.every(x=>!x.boxing||RoundsExpert.boxing(x.boxing)),'Enchaînement de boxe non reconnu.');
 const valid=fix(w);
 for(const k of ['prep','warm','cool','cycles','exRest','cycleRest','emomInt','emomN','amrapDur'])check(w[k]==null||w[k]===valid[k],'Valeur incorrecte pour '+k+'.');
 }else check(!/-\d+|(?:^|\s)0\s*(?:s|min)/i.test(raw),'Vérifie les durées nulles ou négatives.');
 const w=parseText(raw);check(w&&w.exercises.every(x=>x.name.trim()),'Exercice non reconnu. Écris par exemple « Squats 40 s » sur une ligne.');
 external=true;plan=w;preview();
}
function act(a){
 if(a==='cloudAI'||a==='revise')return cloudAIView(a==='revise');
 const i=+a.match(/\d+$/)?.[0];
 if(a==='menu')return menu();
 if(a==='start'){begin();return landing()}
 if(a==='home'){external=false;return landing()}
 if(a==='manual'){closeSheet();return openEditor(null)}
 if(a==='models')return $('#tplW').click();
 if(a==='backup')return $('#impBtn').click();
 if(a==='import')return importView();
 if(a==='copy')return copyText(RoundsExpert.prompt(text,studio.library().map(x=>x.name))+'\nDemande : '+text,'Consigne copiée');
 if(a==='parse')return parse();
 if(a.startsWith('example')){$('#wish').value=text=examples[i];return}
 if(a==='interpret'){begin();if(timedMix(text))return preview();interpret();build();return preview()}
 if(a.startsWith('step'))return wizard(i);
 if(a.startsWith('sport')){
 if(sports[i]!==p.sport)Object.assign(p,{sport:sports[i],gear:equipment[0],zone:'Corps entier',n:0,reps:0,total:0,work:0,rest:null,include:'',kg:0});
 return wizard(2)}
 if(a.startsWith('mins')){p.mins=i;if(i<=10){p.warm=1;p.cool=1}return wizard(2)}
 if(a==='generate'){external=false;build();preview();remember();return}
 if(a==='remember')return wizard(4);
 if(a==='again'||a==='apply'||a.startsWith('adjust'))return adjust(a);
 if(a.startsWith('item')){
 const x=items[i],library=studio.library().filter(y=>!terms(p.exclude).some(t=>match(y.name,t)));
 show('Effort '+(i+1),`<label class="sfield">Mouvement<select class="spin" id="move298">${library.map(y=>`<option ${x.name===y.name?'selected':''}>${esc(y.name)}</option>`).join('')}</select></label><label class="sfield">${x.reps?'Répétitions':'Secondes'}<input id="length298" type="number" class="spin" value="${x.reps||x.seconds}"></label>${btn('change'+i,'Valider','btn')}`,'back');return
 }
 if(a.startsWith('change')){
 const x=items[i],v=+$('#length298').value,y=studio.library().find(y=>y.name===$('#move298').value);
 check(y&&Number.isInteger(v)&&v>=(x.reps?1:5)&&v<=(x.reps?999:3600),'Vérifie la durée ou les répétitions.');
 x.name=y.name;x.note=y.note||'';if(x.reps)x.reps=v;else x.seconds=v;p.mins=0;compose(restNow());return preview()
 }
 if(a==='back')return preview();
 if(a==='edit'){closeSheet();return editNew(plan)}
 if(a==='go'){closeSheet();return start(plan)}
 if(a==='save'){
 all().push(plan);if(!saveW()){all().pop();return warn('Stockage plein.')}
 closeSheet();renderHome();return toast('Séance enregistrée dans la bibliothèque')
 }
}
const card=document.createElement('div');$('.bottomTools').before(card);
function homeCard(){
 card.hidden=!cfg().suggest298;if(card.hidden)return;
 card.innerHTML='<div class="card rcHero"><small>ROUNDS COACH · SUGGESTION DU JOUR</small><h3></h3><div class="shelf">'+btn('run','Démarrer')+btn('open','Modifier')+btn('new','Autre suggestion')+btn('hide','Masquer')+'</div></div>';
 let suggestion;
 function propose(shift){
 const saved=[p,items,offset,plan,external];
 try{begin();offset=shift;build();suggestion=clone(plan);card.querySelector('h3').textContent=plan.name}
 catch{card.querySelector('h3').textContent='Réviser mes préférences'}
 finally{[p,items,offset,plan,external]=saved}
 }
 let shift=0;propose(0);
 card.onclick=e=>{const a=e.target.closest('button')?.dataset.rc;if(!a)return;
 if(a==='hide'){cfg().suggest298=false;studio.persist();card.hidden=true}
 else if(a==='new')propose(++shift);
 else if(!suggestion)act('start');
 else if(a==='run')start(suggestion);else editNew(suggestion)};
}
$('#newW').onclick=menu;
$('#generate28').textContent='Rounds Coach';$('#generate28').onclick=()=>act('start');
$('#aiW').textContent='Importer une séance';$('#aiW').onclick=importView;
return {homeCard};
}
