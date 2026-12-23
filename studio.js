function createStudio({$,$$,getWorkouts,getDraft,setDraft,settings,saveW,fix,uid,esc,glyph,I,toast,undoToast,openSheet,closeSheet,buildSegs,fmt,fmtLong,weekStart,dayKey,repAll,renderHome,renderLists,setTab,openEditor,editNew,renderEditor,updDraft,start,quickW,libreW,vnorm,segLabel}){

// V27 · personnalisation et bibliothèque
const {store,kinds}=roundsCore;
const all=()=>getWorkouts(), find=id=>all().find(w=>w.id===id);
const clone=o=>JSON.parse(JSON.stringify(o)),history=()=>store.get('history',[]);
const categories=['Intervalles','Muay-thaï','Musculation','Boxe','Tabata','Cardio','Renforcement','Mobilité','HIIT','Mixte'];
const muscles=['Corps entier','Bras','Épaules','Dos','Pectoraux','Abdominaux','Jambes','Fessiers'];
const gear=['Sans matériel','Sac de frappe','Haltères','Kettlebell','Barre','Corde','Banc','Élastique','Tapis'];
const colors=['Thème','Or','Orange','Bleu','Vert','Rose'],palette=['var(--link)','#e3a82b','#ff692b','#578cff','#20b784','#e55e91'];
const symbols=['box','bolt','rep','timer','cycle','star'];
const fields={category:['Catégorie',categories],intensity:['Intensité',['Douce','Modérée','Soutenue','Intense']],muscle:['Muscles',muscles],gear:['Matériel',gear],impact:['Impact',['Sans impact','Avec impact']]};
const num=(n,max=9999,min=1)=>Math.max(min,Math.min(max,Math.round(Number(n)||0)));
const meta=(w,k)=>{
  if(w[k])return String(w[k]);
  if(k==='category'&&w.mode)return /boxe|muay|kick|frappe/i.test(w.name)?'Boxe':/tabata/i.test(w.name)?'Tabata':/force|body|muscu/i.test(w.name)?'Renforcement':w.mode==='mix'?'Mixte':w.mode==='int'?'Intervalles':w.mode.toUpperCase();
  return '';
};
const option=(v,label,sel)=>`<option value="${esc(v)}" ${String(v)===String(sel)?'selected':''}>${esc(label)}</option>`;
const opts=(a,v)=>a.map(k=>option(k,k,v)).join('');
const choices=(obj,v)=>Object.entries(obj).map(([k,l])=>option(k,l,v)).join('');
const select=(key,obj,value)=>`<select class="spin" id="${key}">${choices(obj,value)}</select>`;
const input=(label,key,value,type='text',max=40,min=1)=>`<label class="sfield">${label}<input class="spin" data-field="${key}" type="${type}" value="${esc(value??'')}" ${type==='number'?`min="${min}" max="${max}" inputmode="numeric"`:`maxlength="${max}"`}></label>`;
const btn=(a,t)=>`<button class="sbtn" data-do="${a}">${t}</button>`;
const handle=(group,i)=>`<button class="grip" data-drag="${group}" data-pos="${i}" aria-label="Déplacer">⠿</button>`;
const panel=(title,body)=>openSheet(`<div class="studio"><div class="srow"><b>${esc(title)}</b><button class="ib" data-close aria-label="Fermer">×</button></div>${body}</div>`);
const total=w=>buildSegs(w).reduce((a,s)=>a+(isFinite(s.d)?s.d:s.estimate||0),0);
const duration=w=>w.mode==='chrono'?'Libre':(w.mode==='mix'&&buildSegs(w).some(s=>!isFinite(s.d))?'≈ ':'')+fmtLong(total(w));
const color=n=>palette[colors.indexOf(n)]||palette[0];
const defaults=()=>({layout:'cards',sort:'manual',folders:[],exercise:[],plan:{},weekly:[],main:'last',keys:['tabata','chrono','reps'],modules:['main','keys','week','fav','reps','music','today','goal','records','numbers'],hidden:['goal','records','numbers'],compact:[]});
let cfg;
function restore(o){
  const d=defaults();
  cfg={...d};
  if(o&&typeof o==='object'){
    cfg.suggest298=!!o.suggest298;
    if(o.preferences298&&typeof o.preferences298==='object')cfg.preferences298={...o.preferences298};
    if(o.series&&typeof o.series==="object")cfg.series=o.series;
    cfg.repGoal=num(o.repGoal||100);
    for(const k of ['layout','sort','main'])if(typeof o[k]==='string')cfg[k]=o[k];
    for(const k of ['keys','modules','hidden','compact','weekly'])if(Array.isArray(o[k]))cfg[k]=o[k].map(v=>String(v||''));
    cfg.modules=[...new Set([...cfg.modules,...d.modules])].filter(k=>d.modules.includes(k));
    cfg.keys=d.keys.map((x,i)=>cfg.keys[i]||x);
    for(const k of ['exercise','folders'])if(Array.isArray(o[k]))cfg[k]=o[k].filter(x=>x&&typeof x.name==='string');
    if(o.tones&&typeof o.tones==='object')cfg.tones={...o.tones};
    if(Array.isArray(o.favMoves))cfg.favMoves=o.favMoves.map(String);
    if(o.plan&&typeof o.plan==='object')cfg.plan={...o.plan};
  }
}
restore(store.get('studio',{}));
const persist=()=>{if(!store.set('studio',cfg))toast('Stockage plein · sauvegarde impossible')};
const names=()=>[...new Set([...all().map(w=>w.folder),...cfg.folders.map(f=>f.name)].filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr'));
const folder=f=>cfg.folders.find(x=>x.name===f)||{};
const infoFields=(w,filter=false)=>Object.entries(fields).map(([k,[label,values]])=>`<label class="sfield">${label}<select class="spin" ${filter?`data-filter="${k}"`:`data-meta="${k}"`}><option value="">${filter?'Tout':'Facultatif'}</option>${opts(values,meta(w,k))}</select></label>`).join('');
$('#limits').insertAdjacentHTML('beforeend',infoFields({name:''},true)+btn('clearFilters','Effacer les filtres'));
$('#typeFilter').add(new Option('Blocs mixtes','mix'));
$('#limits').addEventListener('change',renderLists);
$('#findArea').insertAdjacentHTML('beforebegin',`<div class="shelf">${btn('discover','Découvrir')}${btn('catalog','Exercices')}${btn('week','Planning')}</div>`);
$('#findArea').insertAdjacentHTML('beforeend',`<div id="folderGrid"></div><div class="srow libOptions">${select('layout27',{cards:'Cartes',list:'Liste',compact:'Compact'},cfg.layout)}${select('sort27',{manual:'Mon ordre',name:'Nom',time:'Durée',freq:'Fréquence',last:'Dernier usage'},cfg.sort)}${btn('batch','Sélection')}</div><div id="batchBar" hidden></div>`);
const tones=document.createElement('details');tones.className='tones29';tones.innerHTML='<summary>Couleurs des catégories</summary>'+categories.map((x,i)=>'<label class="sfield">'+x+'<select class="spin" data-tone="'+x+'">'+opts(colors,cfg.tones?.[x])+'</select></label>').join('');
$('#limits').prepend($('.libOptions'));$('#limits').append(tones);$('#filters').setAttribute('aria-label','Filtres, affichage et sélection');
tones.onchange=e=>{(cfg.tones||={})[e.target.dataset.tone]=e.target.value;persist();renderLists()};
const selection=new Set();
let batch=false;
for(const k of ['layout','sort'])$('#'+k+'27').onchange=e=>{cfg[k]=e.target.value;persist();renderLists()};
function refine(L,lu,org){
  const list=$('#list');
  list.dataset.layout=org?'list':cfg.layout;
  const fg=$('#folderGrid');fg.hidden=$('#folderFilter').hidden;
  fg.innerHTML=names().map((name,i)=>`<button data-folder="${i}" style="color:${color(folder(name).color)}">${glyph(symbols.includes(folder(name).icon)?folder(name).icon:'list')}${esc(name)}</button>`).join('')+btn('addFolder','+ Dossier');
  if(org)return L;
  const filters=$$('[data-filter]').filter(el=>el.value);
  if(filters.length)$('#filters').classList.add('filtered');
  L=L.filter(w=>filters.every(el=>meta(w,el.dataset.filter)===el.value));
  const freq=new Map();
  if(cfg.sort==='freq')history().forEach(h=>freq.set(h.id,(freq.get(h.id)||0)+1));
  const sort={name:(a,b)=>a.name.localeCompare(b.name,'fr'),time:(a,b)=>total(a)-total(b),freq:(a,b)=>(freq.get(b.id)||0)-(freq.get(a.id)||0),last:(a,b)=>(lu[b.id]||0)-(lu[a.id]||0)};
  return L.sort((a,b)=>Number(!!b.pin)-Number(!!a.pin)||(Object.hasOwn(sort,cfg.sort)?sort[cfg.sort](a,b):0));
}
function decorate(L,lu,org){
  $$('#list li').forEach((li,i)=>{
    const w=L[i];if(!w)return;
    const accent=color((w.color!=="Thème"&&w.color)||cfg.tones?.[meta(w,"category")]||folder(w.folder).color||(/muscu|force|body/i.test(w.name)?'Bleu':/cardio|tabata/i.test(w.name)?'Orange':'Thème'));
    li.style.setProperty('--tone',accent);
    if(org){li.prepend(gripper('library',i));return}
    if(batch)li.insertAdjacentHTML('afterbegin',`<input type="checkbox" class="batchCheck" aria-label="Sélectionner ${esc(w.name)}" ${selection.has(w.id)?'checked':''}>`);
    const copy=li.querySelector('.copy');
    if(w.pin)copy.querySelector('b').prepend('◆ ');
    if(cfg.layout!=='cards')return;
    copy.insertAdjacentHTML('afterbegin','<span class="cap29">'+esc(meta(w,'category')||w.mode.toUpperCase())+(w.intensity?'　'+'▰'.repeat(({Douce:1,Modérée:2,Soutenue:3,Intense:3})[w.intensity]||1):'')+'</span>');
    const S=buildSegs(w),eff=S.reduce((a,s)=>a+(s.t==='work'?(isFinite(s.d)?s.d:s.estimate||0):0),0);
    const desc=[w.intensity,w.mode==='chrono'?'':fmtLong(eff)+' d’effort',lu[w.id]?new Date(lu[w.id]).toLocaleDateString('fr-FR',{day:'numeric',month:'short'}):'Inédite'].filter(Boolean).join(' · ');
    copy.insertAdjacentHTML('beforeend',`<small>${esc(desc)}</small><span class="strip">${S.map(s=>`<i class="${s.t}" style="flex:${isFinite(s.d)?s.d:s.estimate||1}"></i>`).join('')}</span>`);
  });
  const bar=$('#batchBar');bar.hidden=!batch||org;
  bar.innerHTML=btn('moveBatch','Déplacer ('+selection.size+')')+btn('pinBatch','Épingler')+btn('batch','Terminer');
}
function gripper(group,i){const tmp=document.createElement('div');tmp.innerHTML=handle(group,i);return tmp.firstChild}
$('#list').addEventListener('click',e=>{
  if(!batch||$('#findArea').hidden)return;
  const li=e.target.closest('li'),id=li?.querySelector('[data-go]')?.dataset.go;
  if(!id)return;
  e.stopImmediatePropagation();
  selection.has(id)?selection.delete(id):selection.add(id);renderLists();
},true);
function folderForm(old=''){
  const f=folder(old);
  panel(old?'Modifier le dossier':'Nouveau dossier',`${input('Nom','folder',old,'text',32)}<div class="srow">${select('fIcon',{box:'Boxe',star:'Étoile',timer:'Chrono',rep:'Haltère',bolt:'Éclair',cycle:'Circuit'},f.icon)}<select class="spin" id="fTone">${opts(colors,f.color)}</select></div><button class="go-big" id="saveFolder">Enregistrer</button>`);
  $('#saveFolder').onclick=()=>{
    const name=$('[data-field=folder]').value.trim();
    if(!name||name!==old&&names().includes(name))return toast('Choisissez un nom de dossier disponible');
    cfg.folders=cfg.folders.filter(x=>x.name!==old);
    cfg.folders.push({name,color:$('#fTone').value,icon:$('#fIcon').value});
    if(old){all().filter(w=>w.folder===old).forEach(w=>w.folder=name);cfg.keys=cfg.keys.map(x=>x==='folder:'+old?'folder:'+name:x);saveW()}
    persist();closeSheet();renderHome();
  };
}
function more(w){
  $('#moveFolder').insertAdjacentHTML('afterend',`<div class="shelf">${btn('pin',w.pin?'Détacher':'Épingler')}${btn('duplicate','Dupliquer')}${btn('remove','Supprimer')}</div>`);
  $('#gsP .shelf').onclick=e=>{
    const op=e.target.dataset.do;if(!op)return;
    if(op==='pin')w.pin=!w.pin;
    if(op==='duplicate')all().push({...clone(w),id:uid(),name:(w.name+' (copie)').slice(0,40)});
    if(op==='remove'){
      const i=all().indexOf(w);all().splice(i,1);
      undoToast('Séance supprimée',()=>{all().splice(i,0,w);saveW();renderHome()});
    }
    saveW();closeSheet();renderHome();
  };
}
let swipe;
$('#list').addEventListener('pointerdown',e=>{swipe=e.target.closest('.session')?{x:e.clientX,y:e.clientY,li:e.target.closest('li')}:null});
$('#list').addEventListener('pointerup',e=>{
  if(!swipe||batch||Math.abs(e.clientX-swipe.x)<65||Math.abs(e.clientY-swipe.y)>40)return;
  const row=swipe.li;swipe=null;
  row.addEventListener('click',e=>{if(e.isTrusted){e.preventDefault();e.stopImmediatePropagation()}},{once:true,capture:true});
  row.querySelector('.more')?.click();
});

// Agenda local. Une date explicite l’emporte sur le planning récurrent.
const dates=offset=>Array.from({length:7},(_,i)=>{const d=new Date(weekStart());d.setDate(d.getDate()+offset*7+i);return d});
const task=d=>cfg.plan[dayKey(d)]??cfg.weekly[(d.getDay()+6)%7]??'';
const when=d=>d.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'});
const today=()=>find(task(new Date()));
const sessionOptions=value=>all().map(w=>option(w.id,w.name,value)).join('');
let weekOffset=0;
function agenda(){
  const ds=dates(weekOffset),H=history().filter(h=>h.done);
  const completed=(d,id)=>H.some(h=>dayKey(h.t)===dayKey(d)&&h.id===id);
  const planned=ds.filter(d=>find(task(d))),done=planned.filter(d=>completed(d,task(d)));
  panel('Ma semaine',`<div class="srow">${btn('backWeek','‹')}<strong>${when(ds[0])} – ${when(ds[6])}</strong>${btn('nextWeek','›')}</div>
    <p class="hint">${done.length} / ${planned.length} séances prévues réalisées</p>
    ${ds.map((d,i)=>{
      const id=task(d),key=dayKey(d);
      return `<div class="srow day" data-index="${i}">${handle('day',i)}<div><label>${when(d)} ${completed(d,id)?'✓':H.some(h=>dayKey(h.t)===key)?'· Autre séance':''}<select class="spin" data-day="${i}">${option('','Libre',id)}${option('off','Repos',id)}${sessionOptions(id)}</select></label></div>${find(id)?`<button class="roundBtn" data-launch="${esc(id)}" aria-label="Démarrer">${glyph('play')}</button>`:''}</div>`;
    }).join('')}
    <p class="hint">Déplacez les jours avec la poignée. Les changements sont enregistrés pour cette semaine.</p>
    ${btn('repeatWeek','Répéter cette semaine')}${btn('stopRepeat','Arrêter la répétition')}${btn('resetWeek','Rétablir la semaine type')}`);
  $$('[data-day]').forEach(el=>el.onchange=()=>{cfg.plan[dayKey(ds[+el.dataset.day])]=el.value;persist();renderHome();agenda()});
}
const labels={week:'Calendrier',main:'Carte principale',keys:'Raccourcis',fav:'Mes favoris',reps:'Répétitions du jour',music:'Musique',today:'Séance du jour',goal:'Objectif hebdomadaire',records:'Records personnels',numbers:'Statistiques rapides'};
const keys={generator:'Coach',tabata:'Tabata',chrono:'Chrono',reps:'Répétitions',new:'Créer',random:'Au hasard',emom:'EMOM',amrap:'AMRAP',rest:'Récupération',week:'Planning'};
const icons={generator:'cycle',tabata:'bolt',chrono:'timer',reps:'rep',new:'plus',random:'cycle',emom:'cycle',amrap:'timer',rest:'timer',week:'list'};
const train=$('[data-tab=train].tab'),modules={};
function moduleBox(k,nodes=[]){
  const el=document.createElement('div');el.dataset.module=k;nodes.forEach(n=>el.append(n));modules[k]=el;
}
moduleBox('main',[$('#again')]);
moduleBox('keys',[$('.vtitle'),$('.shortcuts'),$('#firstTip'),$('#quickPanel')]);
moduleBox('fav',[$('#bestTitle').parentElement,$('#listTop')]);
moduleBox('music',[$('#musH'),$('#mus')]);
moduleBox('reps',[$('#repCard')]);
for(const k of ['week','today','goal','records','numbers'])moduleBox(k);
const zone=document.createElement('div');zone.id='homeModules';train.append(zone);zone.append(...Object.values(modules));
train.insertAdjacentHTML('beforeend',`<div class="shelf bottomTools">${btn('custom','Personnaliser')}${btn('week','Ma semaine')}</div>`);
const origKeys=[$('#toggleQuick'),$('#libGo'),$('#quickReps')];
const customChoices=()=>Object.fromEntries(all().map(w=>['w:'+w.id,w.name]));
const special=()=>({...customChoices(),...Object.fromEntries(names().map(f=>['folder:'+f,'Dossier · '+f]))});
const heroOptions={last:'Dernière séance',today:'Séance du jour',tabata:'Tabata rapide',chrono:'Chrono libre',reps:'Objectif de répétitions'};
function customize(){
  panel('Mon accueil',`<div class="shelf profiles">${['Boxeur','Musculation','Fitness','Minimaliste'].map((p,i)=>btn('profile'+i,p)).join('')}</div>
    <label class="sfield">Carte principale${select('heroChoice',{...heroOptions,...customChoices()},cfg.main)}</label>
    ${cfg.main==='reps'?input('Objectif quotidien','repGoal',cfg.repGoal||100,'number',9999):''}
    <details><summary>Mes trois raccourcis</summary>${cfg.keys.map((k,i)=>select('key'+i,{...keys,...special()},k)).join('')}</details>
    <p class="hint">Déplacez les modules avec les poignées et choisissez leur taille.</p>
    ${cfg.modules.map((k,i)=>`<div class="srow moduleLine">${handle('module',i)}<label><input type="checkbox" data-module-check="${k}" ${cfg.hidden.includes(k)?'':'checked'}> ${labels[k]}</label><button class="sbtn" data-size="${k}">${cfg.compact.includes(k)?'Compact':'Standard'}</button></div>`).join('')}
    <div class="srow">${btn('resetHome','Réinitialiser')}<button class="tst" data-close>Terminé</button></div>`);
  $('#heroChoice').onchange=e=>{cfg.main=e.target.value;persist();renderHome();customize()};
  const goal=$('[data-field=repGoal]');if(goal)goal.onchange=()=>{cfg.repGoal=num(goal.value);persist();renderHome()};
  cfg.keys.forEach((_,i)=>$('#key'+i).onchange=e=>{cfg.keys[i]=e.target.value;persist();renderHome()});
  $$('[data-module-check]').forEach(el=>el.onchange=()=>{
    cfg.hidden=$$('[data-module-check]:not(:checked)').map(x=>x.dataset.moduleCheck);persist();renderHome();
  });
}
function applyProfile(n){
  const d=defaults();
  const box=all().find(w=>meta(w,'category')==='Boxe');
  const p=[
    [box?'w:'+box.id:'last',['chrono','rest','week'],['main','keys','fav','today','goal','music']],
    ['reps',['reps','rest','chrono'],['main','keys','reps','fav','records','music']],
    ['tabata',['tabata','emom','random'],['main','keys','today','fav','numbers','music']],
    ['last',d.keys,['main','keys']]
  ][n];
  Object.assign(cfg,{main:p?.[0]||d.main,keys:p?.[1]||d.keys,modules:d.modules,hidden:p?d.modules.filter(k=>!p[2].includes(k)):d.hidden,compact:[]});
  persist();renderHome();customize();
}
function hero(last){
  const key=cfg.main;
  return key==='today'?today():key==='tabata'?quickW():key==='chrono'?libreW():key.startsWith('w:')?find(key.slice(2)):last;
}
function launchKey(key){
  if(key==='generator')return $('#generate28').click();
  if(key.startsWith('w:')){const w=find(key.slice(2));return w?start(w):toast('Séance indisponible')}
  if(key.startsWith('folder:')){
    settings.listSort='folder';$('#query').value='';resetFilters();renderLists();$('#folderFilter').value='f:'+key.slice(7);renderLists();return setTab('list');
  }
  if(key==='week'){weekOffset=0;return agenda()}
  if(key==='random')return $('#rndW').click();
  if(key==='new')return openEditor(null);
  if(key==='rest')return start(fix({id:'recovery',name:'Récupération',prep:0,mode:'mix',blocks:[{type:'rest',seconds:60}]}));
  if(key==='emom'||key==='amrap')return editNew({mode:key,name:key.toUpperCase(),exercises:[{name:'Exercice'}]});
  const b=origKeys[['tabata','chrono','reps'].indexOf(key)];if(b)b.click();
}
function home(){
  const H=history().filter(h=>h.done),thisWeek=H.filter(h=>h.t>=weekStart());
  const reps=Object.values(repAll()[dayKey(Date.now())]||{}).reduce((a,b)=>a+b,0);
  const goal=cfg.repGoal||100;
  const labelsKey={...keys,...special()};
  $('.shortcuts').replaceChildren(...cfg.keys.map((k,i)=>{
    const original=origKeys[['tabata','chrono','reps'].indexOf(k)];
    if(original&&cfg.keys.indexOf(k)===i)return original;
    const b=document.createElement('button');b.innerHTML=glyph(icons[k]||'list')+esc(labelsKey[k]||'Choisir');b.onclick=()=>launchKey(k);return b;
  }));
  const current=today();
  const card=(title,val,action)=>`<button class="card homeMini" ${action}><small>${title}</small><strong>${esc(val)}</strong></button>`;
  modules.today.innerHTML=card('Aujourd’hui · '+when(new Date()),current?.name||(task(new Date())==='off'?'Repos':'Planifier une séance'),current?`data-launch="${esc(current.id)}"`:'data-do="week"');
  modules.goal.innerHTML=card('Objectif hebdomadaire',thisWeek.length+' / '+settings.weekGoal+' séances','data-goto="stats"');
  modules.records.innerHTML=card('Plus longue séance',fmtLong(Math.max(0,...H.map(h=>h.dur))),'data-goto="stats"');
  modules.numbers.innerHTML=card('Cette semaine',fmtLong(thisWeek.reduce((a,h)=>a+h.dur,0))+' · '+thisWeek.reduce((a,h)=>a+h.rounds,0)+' rounds','data-goto="stats"');
  if(cfg.main==='reps')$('#again').innerHTML=card('Objectif du jour',reps+' / '+goal+' répétitions','data-reps');
  if(cfg.main==='today'&&!current)$('#again').innerHTML=modules.today.innerHTML;
  if(!reps)$('#repCard').innerHTML=card('Répétitions du jour','Ouvrir le compteur','data-reps');
  $('#repCard').hidden=false;
  for(const k of cfg.modules){
    const el=modules[k];el.hidden=cfg.hidden.includes(k);el.classList.toggle('condensed',cfg.compact.includes(k));zone.append(el);
  }
  draftBanners();
}

// Répertoire local. Chaque ligne associe un mouvement et sa consigne.
const groups=[
['Boxe','Bras','Sans matériel','Jab|Ramenez le poing avant en garde;Cross|Pivotez sur le pied arrière;Crochet gauche|Tournez le buste;Crochet droit|Gardez le poignet aligné;Uppercut|Poussez avec les jambes;Esquives|Fléchissez les genoux;Shadow boxing|Restez mobile;Jeu de jambes|Gardez la largeur des appuis;Directs alternés|Revenez en garde après chaque frappe;Pas chassés|Ne croisez pas les pieds'],
['Cardio','Corps entier','Sans matériel','Burpees|Posez les mains sous les épaules;Jumping jacks|Amortissez la réception;Mountain climbers|Gardez le bassin stable;Montées de genoux|Grandissez le buste;Talons fesses|Gardez les genoux sous les hanches;Course sur place|Gardez les appuis légers;Patineur|Stabilisez chaque réception;Sauts groupés|Réception souple;Marche active|Balancez les bras;Pas latéraux|Fléchissez légèrement les jambes'],
['Haut du corps','Pectoraux','Sans matériel','Pompes classiques|Alignez épaules et bassin;Pompes diamant|Rapprochez les mains;Pompes larges|Évitez de hausser les épaules;Pompes sur les genoux|Gardez le tronc aligné;Pompes explosives|Amortissez sur les mains;Pompes lentes|Freinez la descente;Pompes serrées|Gardez les coudes près du corps;Pompes pike|Montez le bassin;Pompes décalées|Alternez la main avancée;Pompes scapulaires|Gardez les bras tendus'],
['Jambes','Jambes','Sans matériel','Squats|Poussez dans tout le pied;Squats sumo|Orientez les genoux vers les orteils;Squats sautés|Atterrissez en douceur;Fentes avant|Gardez le buste droit;Fentes arrière|Reculez sur une ligne parallèle;Fentes latérales|Reculez les hanches;Fentes sautées|Contrôlez chaque réception;Chaise|Appuyez le dos au mur;Mollets debout|Montez sur la pointe des pieds;Squat isométrique|Restez stable en position basse'],
['Abdominaux','Abdominaux','Tapis','Crunchs|Décollez doucement les épaules;Gainage|Alignez les hanches;Gainage latéral|Soulevez le bassin;Relevés de jambes|Contrôlez les lombaires;Dead bug|Étendez bras et jambe opposés;Bicyclettes|Tournez les épaules;Planche dynamique|Alternez le bras qui pousse;Ciseaux|Gardez le dos stable;Hollow hold|Rapprochez les côtes du bassin;Planche avec toucher épaule|Évitez de tourner le bassin'],
['Haltères','Bras','Haltères','Curl|Fixez les coudes;Curl marteau|Paumes face à face;Développé militaire|Gardez les côtes basses;Rowing|Tirez les coudes vers les hanches;Élévations latérales|Montez les bras sans élan;Oiseau|Rapprochez les omoplates;Extension triceps|Gardez les coudes stables;Squat avec haltères|Gardez les charges près du corps;Développé au sol|Posez les coudes en douceur;Marche du fermier|Marchez sans vous pencher'],
['Kettlebell','Corps entier','Kettlebell','Swing|Impulsez avec les hanches;Goblet squat|Gardez la charge contre le buste;Clean|Guidez la charge près du corps;Soulevé de terre|Reculez les hanches;Halo|Faites passer la charge autour de la tête;Press|Alignez la main et le coude;Rowing unilatéral|Stabilisez le tronc;Marche valise|Gardez les épaules de niveau;Fente goblet|Gardez la charge centrée;Swing à un bras|Résistez à la rotation'],
['Mobilité','Corps entier','Sans matériel','Cercles de bras|Agrandissez progressivement les cercles;Rotations du buste|Gardez le bassin stable;Rotations des hanches|Décrivez des cercles lents;Mobilité des chevilles|Gardez le talon au sol;Flexion des poignets|Bougez sans forcer;Rotations des épaules|Relâchez le cou;Ouverture de poitrine|Écartez les bras;Bascule du bassin|Limitez le mouvement au bassin;Balancement de jambe|Utilisez un appui stable;Inclinaison latérale|Allongez le flanc'],
['Sol','Fessiers','Tapis','Pont fessier|Poussez sur les talons;Pont à une jambe|Gardez le bassin horizontal;Bird dog|Allongez les membres opposés;Abduction de hanche|Gardez le pied dans l’axe;Coquillage|Gardez les pieds joints;Donkey kicks|Poussez le talon vers le haut;Fire hydrant|Gardez le tronc immobile;Superman|Soulevez légèrement les membres;Chat et vache|Alternez dos rond et extension douce;Posture de l’enfant|Relâchez les épaules'],
['Matériel','Corps entier','Barre','Tractions|Abaissez les épaules;Tractions supination|Paumes vers le visage;Suspension active|Éloignez les épaules des oreilles;Relevés de genoux suspendu|Évitez le balancement;Dips|Contrôlez la descente;Pompes inclinées|Utilisez un support stable;Step-up|Posez tout le pied sur le banc;Corde à sauter|Tournez les poignets;Sac de frappe|Gardez les poignets alignés;Tirage élastique|Rapprochez les omoplates']
];
const thai=[
  ['Low kick','Revenez en garde après chaque frappe basse'],
  ['Middle kick','Pivotez sur le pied d’appui'],
  ['High kick','Gardez une hauteur confortable'],
  ['Teep','Montez le genou puis poussez avec le pied'],
  ['Switch kick','Changez vos appuis avant la frappe'],
  ['Coups de genou','Alternez genou gauche et genou droit'],
  ['Genou circulaire','Accompagnez le mouvement avec la hanche'],
  ['Coups de coude','Gardez la main opposée en garde'],
  ['Coude remontant','Remontez le coude près du corps'],
  ['Coude horizontal','Tournez les épaules'],
  ['Blocage tibia','Levez le genou en gardant votre équilibre'],
  ['Shadow muay-thaï','Enchaînez poings, pieds, genoux et coudes']
];
const base=groups.flatMap(([group,muscle,gear,text])=>text.split(';').map(line=>{
  const [name,note]=line.split('|');
  return {name,note,group,seconds:30,reps:0,voice:'',muscle:/rowing|traction|suspension|oiseau|tirage|superman/i.test(name)?'Dos':/pike|militaire|élévation/i.test(name)?'Épaules':/dips/i.test(name)?'Bras':/step-up|squat/i.test(name)?'Jambes':muscle,gear:({'Dips':'Banc','Pompes inclinées':'Banc','Step-up':'Banc','Corde à sauter':'Corde','Sac de frappe':'Sac de frappe','Tirage élastique':'Élastique'})[name]||gear};
}));
thai.forEach(([name,note],i)=>base.push({name,note,group:'Boxe',gear:'Sans matériel',muscle:i===11?'Corps entier':i>=7&&i<=9?'Bras':'Jambes',seconds:30,reps:0,voice:'',thai:true}));
const library=()=>[...cfg.exercise,...base.filter(b=>!cfg.exercise.some(x=>x.name===b.name))];
const pickItem=x=>({name:x.name,note:x.note||'',voice:x.voice||'',seconds:+x.seconds||30,reps:+x.reps||0});
let chooseExercise=null;
function catalog(cb=null){
  chooseExercise=cb;
  const data=library();
  panel('Exercices · '+data.length,`<div class="srow"><input class="spin" id="exerciseQuery" type="search" placeholder="Rechercher un mouvement">${btn('createEx','Créer')}</div>
    <select class="spin" id="groupSelect"><option value="">Tous les groupes</option>${opts([...new Set(data.map(x=>x.group))])}</select><label class="srow">Mes favoris<input type="checkbox" id="showStar29"></label><div id="exerciseResults"></div>`);
  const update=()=>{
    const query=vnorm($('#exerciseQuery').value),group=$('#groupSelect').value;
    $('#exerciseResults').innerHTML=data.map((x,i)=>$('#showStar29').checked&&!cfg.favMoves?.includes(x.name)||group&&x.group!==group||!vnorm([x.name,x.group,x.gear,x.muscle,x.thai?'muay thai muay-thaï '+(/genou/i.test(x.name)?'genoux':''):''].join(' ')).includes(query)?'':`<div class="srow moveRow"><button class="srow" data-detail="${i}">${figure(x)}<span>${cfg.favMoves?.includes(x.name)?"★ ":""}${esc(x.name)}<small>${esc(x.muscle)} · ${esc(x.gear)}</small></span></button>${cb?`<button class="roundBtn" data-use="${i}" aria-label="Ajouter ${esc(x.name)}">+</button>`:''}</div>`).join('')||'<p class="hint">Aucun exercice. Utilisez Créer pour ajouter le vôtre.</p>';
  };
  $('#showStar29').onchange=$('#exerciseQuery').oninput=$('#groupSelect').onchange=update;update();
  $('#exerciseResults').onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.use!=null){closeSheet();cb(data[b.dataset.use])}else exerciseForm(data[b.dataset.detail]);
  };
}
function figure(x){
  const pos=base.findIndex(b=>b.name===x.name);if(pos>=0)return movement29(pos,x.muscle);
  const n=groups.findIndex(g=>g[0]===x.group);
  const pose=x.thai&&x.muscle==='Jambes'?'M14 20L6 30L12 24M14 20L24 25L27 15M14 20L21 34L14 49M21 34L34 23L48 21':['M14 20L5 29L15 32M15 20L24 25H39M15 20L19 36L8 49M19 36L32 46','M16 20L4 30M16 20L30 27L37 18M16 20L22 34L38 32L40 44M22 34L9 48','M15 26L14 44H20M15 26L39 39H47','M17 20H39M17 20L10 34H30L26 48H34','M16 28L12 42H23M16 28L42 42H49','M14 21L5 27L2 17M14 21L26 28L31 16M14 21V36L6 48M14 36L24 48','M15 21L29 21L36 16M15 21L9 34L29 38V48M33 16a5 5 0 1 1 10 0a5 5 0 1 1 -10 0','M14 21L4 10M14 21L32 7M14 21L20 34L8 48M20 34L37 46','M15 28L29 34L41 20L47 42M15 28L8 42','M14 24L3 6M14 24L28 6M2 5H34M14 24L14 39L25 48'][n];
  if(!pose)return glyph('rep');
  return `<svg class="figure" viewBox="0 0 52 54" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="${[2,4,8].includes(n)?9:14}" cy="${[2,4,8].includes(n)?21:13}" r="4"/><path d="${pose}"/></svg>`;
}
function exerciseForm(x={}){
  const log=history().filter(h=>h.reps?.[x.name]||h.session?.exercises?.some(y=>y.name===x.name)||h.session?.blocks?.some(b=>b.items?.some(y=>y.name===x.name)));
  const avoid={'Boxe':'Baisser la garde entre deux frappes.','Cardio':'Accélérer au point de perdre le rythme.','Haut du corps':'Laisser le bassin descendre en premier.','Jambes':'Laisser les genoux partir vers l’intérieur.','Abdominaux':'Tirer sur la nuque ou bloquer la respiration.','Haltères':'Lancer la charge avec de l’élan.','Kettlebell':'Laisser le poids entraîner le buste.','Mobilité':'Forcer en fin de mouvement.','Sol':'Compenser avec une rotation du bassin.','Matériel':'Précipiter le retour à la position initiale.'};
  panel(x.name||'Créer un exercice',`<div class="srow focus29">${figure(x)}<span>${esc(x.note||'Complétez la fiche de ce mouvement.')}</span></div>
    ${x.name?'<div class="hint">Zone ciblée · '+esc(x.muscle)+'<br>À éviter · '+esc(avoid[x.group]||'Précipiter le mouvement.')+'</div><button id="fav29" class="sbtn"></button>':''}
    ${input('Nom','name',x.name)}${input('Consigne technique','note',x.note,'text',100)}
    <div class="sgrid">${input('Muscles','muscle',x.muscle)}${input('Matériel','gear',x.gear)}${input('Durée (s)','seconds',x.seconds||30,'number')}${input('Répétitions','reps',x.reps||0,'number',999,0)}</div>
    ${input('Annonce vocale','voice',x.voice,'text',100)}<small>Pour les phrases libres, activez la voix de l’iPhone dans Sons et coach.</small>
    <div class="shelf">${btn('catalogBack','Retour')}<button class="tst" id="saveEx">Enregistrer</button></div><h3>Historique</h3>${log.slice(0,8).map(h=>`<p>${new Date(h.t).toLocaleDateString('fr-FR')} · ${esc(h.name)} · ${h.reps?.[x.name]?num(h.reps[x.name])+' rép.':fmtLong(h.dur)+' en séance'}</p>`).join('')||'<p class="hint">Aucune séance enregistrée.</p>'}`);
  if(x.name){
    const fav=$('#fav29'),render=()=>{fav.textContent=cfg.favMoves?.includes(x.name)?'★ Retirer des favoris':'☆ Ajouter aux favoris'};
    render();fav.onclick=()=>{const set=new Set(cfg.favMoves||[]);if(set.has(x.name))set.delete(x.name);else set.add(x.name);cfg.favMoves=[...set];persist();render()};
  }
  $('#saveEx').onclick=()=>{
    const d={group:x.group||'Mes exercices'};
    for(const el of $$('#gsP [data-field]'))d[el.dataset.field]=el.type==='number'?num(el.value,+el.max,+el.min):el.value.trim();
    if(!d.name)return toast('Indiquez un nom');
    cfg.exercise=[d,...cfg.exercise.filter(y=>y.name!==d.name&&y.name!==x.name)];persist();
    if(chooseExercise){closeSheet();chooseExercise(d)}else catalog();
  };
}
const collections=[
 ['Boxe','Technique · directs','Jab|Cross|Esquives',60,3],['Boxe','Endurance au sac','Sac de frappe|Shadow boxing',180,4],
 ['Express','4 minutes','Squats|Pompes classiques|Montées de genoux|Gainage',20,2],['Express','7 minutes','Fentes arrière|Gainage|Squats|Jumping jacks|Crunchs|Pompes classiques|Marche active',20,2],
 ['Express','10 minutes','Squats|Gainage|Fentes arrière|Montées de genoux|Marche active',20,4],['Express','15 minutes','Jumping jacks|Pompes classiques|Gainage|Squats|Fentes arrière',20,6],
 ['Sans matériel','Corps entier','Squats|Pompes classiques|Fentes arrière|Mountain climbers',40,3],['Sans matériel','Cardio debout','Pas latéraux|Marche active|Montées de genoux',30,4],
 ['Débutant','Premiers rounds','Marche active|Pas latéraux|Cercles de bras',30,2],['Débutant','Circuit progressif','Squats|Pompes sur les genoux|Pont fessier',20,2],
 ['Intensif','Tabata cardio','Burpees|Patineur',20,4],['Intensif','AMRAP 12 min','Pompes classiques|Squats|Crunchs',30,1],
 ['Récupération','Mobilité debout','Rotations des épaules|Mobilité des chevilles|Rotations des hanches',40,2],['Récupération','Retour au calme','Chat et vache|Posture de l’enfant',45,2]
];
function discover(){
  panel('Découvrir',collections.map(([c,n,,sec,r],i)=>`${collections[i-1]?.[0]===c?'':`<h3>${c}</h3>`}<button class="moveRow srow" data-model="${i}">${esc(n)} ${glyph('play')}</button>`).join(''));
  for(const el of $$('[data-model]'))el.onclick=()=>{
    const [category,name,raw,seconds,times]=collections[el.dataset.model];
    const items=raw.split('|').map(n=>({...pickItem(base.find(x=>x.name===n)),seconds}));
    const w=fix({id:uid(),name,category,mode:'mix',prep:category==='Express'?10:0,blocks:[{type:name.startsWith('AMRAP')?'amrap':'circuit',items,times,seconds:720,rest:category==='Boxe'?30:10}]});
    panel(name,`<strong>${duration(w)} · ${category}</strong>${items.map(x=>`<p>${esc(x.name)}</p>`).join('')}<div class="shelf">${btn('discover','Retour')}<button id="sample" class="sbtn">Tester</button><button id="adapt" class="sbtn">Modifier</button><button id="keepModel" class="tst">Ajouter</button></div>`);
    $('#sample').onclick=()=>sim(w,discover);
    $('#adapt').onclick=()=>{closeSheet();editNew(w)};
    $('#keepModel').onclick=()=>{all().push(w);saveW();closeSheet();renderHome();toast('Séance ajoutée')};
  };
}

// Éditeur · les instantanés ne contiennent que la séance, jamais les données du minuteur.
let undo=[],redo=[],last='',clipboard=null,lastInput=0,editId='',lastKey='';
const current=()=>getDraft(),json=x=>JSON.stringify(x);
function draftBanners(){
  const drafts=store.get('drafts',[]);
  $('#drafts').innerHTML=drafts.map((d,i)=>`<div class="ban"><span>Brouillon · ${esc(d.name||'Nouvelle séance')}</span><button data-restore="${i}">Reprendre</button><button data-discard="${i}" aria-label="Supprimer le brouillon">×</button></div>`).join('');
}
function clearDraft(id){store.set('drafts',store.get('drafts',[]).filter(d=>d.id!==id));draftBanners()}
function begin(w){
  editId=w.id;last=json(w);undo=[];redo=[];lastKey='';
}
function saveChange(key='',skip=false){
  const w=current();if(!w||editId!==w.id)return;
  const next=json(w);if(next===last)return;
  if(!skip){
    if(!key||key!==lastKey||Date.now()-lastInput>800)undo.push(last);
    if(undo.length>50)undo.shift();
    lastInput=Date.now();lastKey=key;redo=[];
  }
  last=next;
  if(!store.set('drafts',[w,...store.get('drafts',[]).filter(d=>d.id!==w.id)]))toast('Stockage plein · brouillon non sauvegardé');
  if($('#undo27')){$('#undo27').disabled=!undo.length;$('#redo27').disabled=!redo.length}
}
function changeHistory(back){
  const a=back?undo:redo,b=back?redo:undo;if(!a.length)return;
  b.push(last);lastKey='';setDraft(JSON.parse(a.pop()));saveChange('',true);renderEditor();
}
function toBlocks(d){
  const out=[];
  if(d.warm)out.push({type:'warm',seconds:d.warm});
  if(d.mode==='int'){
    for(let c=0;c<d.cycles;c++){
      d.exercises.forEach((e,i)=>{
        if(i&&d.exRest)out.push({type:'rest',seconds:d.exRest});
        out.push({type:'circuit',times:e.rounds,rest:e.rest,items:[{...e,seconds:e.work}]});
      });
      if(c+1<d.cycles&&d.cycleRest)out.push({type:'rest',seconds:d.cycleRest});
      if(out.length>60)return null;
    }
  }else out.push({type:d.mode==='chrono'?'work':d.mode,seconds:d.mode==='emom'?d.emomInt:d.amrapDur,times:d.emomN,items:d.exercises.map(x=>({...x,seconds:x.work}))});
  if(d.cool)out.push({type:'cool',seconds:d.cool});
  return out.length<=60?roundsCore.blocks(out):null;
}
function itemRow(x,i,j,type){
  const path=`${i}.items.${j}`;
  return `<div class="part" data-index="${j}"><div class="srow">${handle('item'+i,j)}
    <input class="spin suggest" aria-label="Nom de l’exercice" data-field="${path}.name" maxlength="40" value="${esc(x.name)}" placeholder="Exercice">
    <button class="ib" data-pick="${i}:${j}" aria-label="Parcourir les exercices">${glyph('search')}</button></div>
    <div class="sgrid">${['work','reps','circuit'].includes(type)?input(x.reps?'Estimation (s)':'Durée (s)',path+'.seconds',x.seconds,'number',7200):''}
    ${['reps','circuit','amrap'].includes(type)?input(type==='circuit'?'Rép. (0 = chrono)':'Répétitions',path+'.reps',x.reps,'number',999,type==='reps'?1:0):''}</div>
    <details><summary>Consigne et annonce</summary>${input('Consigne',path+'.note',x.note,'text',100)}${input('Annonce vocale',path+'.voice',x.voice,'text',100)}</details>
    <div class="shelf">${btn('copy:'+i+':'+j,'Copier')}${btn('doubleItem:'+i+':'+j,'Dupliquer')}${btn('removeItem:'+i+':'+j,'Retirer')}</div></div>`;
}
function blockHTML(b,i){
  const multi=['tabata','emom','amrap','circuit'].includes(b.type),passive=['rest','cool','warm'].includes(b.type);
  return `<article data-index="${i}" class="block27 card" data-kind="${b.type}"><div class="srow">${handle('block',i)}
    <button class="fold27" data-do="fold:${i}" aria-expanded="${!b.fold}">${i+1} · ${esc(kinds[b.type])} ${b.times>1&&b.type!=='amrap'?'× '+b.times:''}</button>
    <button class="ib" data-do="dupBlock:${i}" aria-label="Dupliquer le bloc">⧉</button><button class="ib" data-do="rmBlock:${i}" aria-label="Supprimer le bloc">${I.trash}</button></div>
    <div ${b.fold?'hidden':''}>${input('Titre facultatif',i+'.name',b.name)}
    <div class="sgrid">${multi&&b.type!=='amrap'?input(b.type==='circuit'?'Tours':'Intervalles',i+'.times',b.times,'number',99):''}
    ${!['work','circuit','reps'].includes(b.type)?input(b.manual?'Estimation (s)':'Durée (s)',i+'.seconds',b.seconds,'number',7200):''}
    ${['circuit','tabata'].includes(b.type)?input('Repos (s)',i+'.rest',b.rest,'number',1800,0):''}</div>
    ${b.type==='rest'?`<label class="srow"><input type="checkbox" data-field="${i}.manual" ${b.manual?'checked':''}>Repos libre à valider</label>`:''}
    ${passive?'':b.items.map((x,j)=>itemRow(x,i,j,b.type)).join('')}
    ${multi?`<div class="shelf">${btn('addItem:'+i,'+ Exercice')}${btn('paste:'+i,'Coller')}${b.type==='circuit'?btn('batchTime:'+i,'Durées groupées'):''}</div>`:''}</div></article>`;
}
function editor(w){
  const mixed=w.mode==='mix';
  $('#edTitle').textContent=mixed?'Blocs':'Rapide';
  if(mixed)$('#edBody').innerHTML=`<h1>Ma séance</h1><label class="fld"><span>Nom de la séance</span><input id="edName" maxlength="40" value="${esc(w.name)}" placeholder="Ma séance"></label>
    <div class="sgrid">${input('Préparation (s)','prep',w.prep,'number',300,0)}
    <label class="sfield">Style${select('mixStyle',{'':'Par défaut',ring:'Ring',clair:'Clair',nuit:'Nuit'},w.theme)}</label></div>
    <div id="blocks27">${w.blocks.map(blockHTML).join('')}</div>
    <button class="add" data-do="addBlock">+ Ajouter un bloc</button>
    <div id="preview" class="card"></div>
    <div class="acts"><button class="act" id="edShare">Partager</button>${all().some(x=>x.id===w.id)?'<button class="act" id="edDup">Dupliquer</button>':''}</div>`;
  else $$('.exn').forEach((el,i)=>{
    el.classList.add('suggest');
    el.closest('li').insertAdjacentHTML('beforeend',`<button class="lnk" data-pick="quick:${i}">Choisir un exercice</button>`);
  });
  $('#edBody h1').insertAdjacentHTML('afterend',`<div class="srow editTools"><button class="sbtn" data-do="switchMode">${mixed?'Mode rapide':'Éditeur par blocs'}</button>
    <button class="ib" id="undo27" data-do="undo" aria-label="Annuler la modification">↶</button><button class="ib" id="redo27" data-do="redo" aria-label="Rétablir">↷</button>${btn('demo','Tester')}</div>`);
  $('#preview').insertAdjacentHTML('beforebegin',`<details class="help"><summary>Catégorie, couleur et filtres</summary><div class="sgrid">${infoFields(w)}<label class="sfield">Couleur<select class="spin" data-meta="color">${opts(colors,w.color)}</select></label></div></details>`);
  saveChange();
  $('#undo27').disabled=!undo.length;$('#redo27').disabled=!redo.length;
}
function replaceItem(path,x){
  const [i,j]=path.split(':'),w=current(),p=pickItem(x);
  if(i==='quick')Object.assign(w.exercises[j],{name:p.name,work:p.seconds,note:p.note,voice:p.voice});
  else{
    const b=w.blocks[i];
    if(b.type==='reps'&&!p.reps)p.reps=10;
    if(j==='new')b.items.push(p);else b.items[j]=p;
  }
  renderEditor();
}
function editAction(action,i,j){
  const w=current(),blocks=w?.blocks,b=blocks?.[i];
  if(action==='undo'||action==='redo')return changeHistory(action==='undo');
  if(action==='demo')return sim(w,closeSheet);
  if(action==='switchMode'){
    if(w.mode==='mix')w.mode=w.quickMode||'int';
    else{
      if(!w.blocks?.length)w.blocks=toBlocks(w);
      if(!w.blocks)return toast('Plus de 60 blocs · réduisez le nombre de tours');
      w.quickMode=w.mode;w.mode='mix';
    }
    renderEditor();toast('Chaque mode garde ses réglages. Seul le mode actif sera joué.');return;
  }
  if(action==='addBlock'){
    if(blocks.length>=60)return toast('Maximum de 60 blocs');
    panel('Ajouter un bloc',`<div class="sgrid">${Object.entries(kinds).map(([k,v])=>btn('newBlock:'+k,v)).join('')}</div>`);
    return;
  }
  if(action==='newBlock'){
    const type=i,items=[{reps:type==='reps'?10:0}];
    blocks.push(...roundsCore.blocks([{type,items,times:({tabata:8,circuit:2,emom:10})[type]||1,seconds:type==='tabata'?20:type==='amrap'?600:60,rest:type==='tabata'?10:0}]));
    closeSheet();renderEditor();$('.block27:last-child').scrollIntoView({block:'center'});return;
  }
  if(!b)return;
  if(action==='fold')b.fold=!b.fold;
  if(action==='dupBlock'&&blocks.length<60)blocks.splice(+i+1,0,clone(b));
  if(action==='rmBlock'){if(blocks.length===1)return toast('Gardez au moins un bloc');blocks.splice(i,1)}
  if(action==='copy'){clipboard=clone(b.items[j]);return toast('Exercice copié')}
  if(['addItem','doubleItem','paste'].includes(action)&&b.items.length>=30)return toast('Maximum de 30 exercices par bloc');
  if(action==='addItem')return catalog(x=>replaceItem(i+':new',x));
  if(action==='paste'){if(!clipboard)return toast('Copiez un exercice avant de le coller');b.items.push(clone(clipboard))}
  if(action==='doubleItem')b.items.splice(+j+1,0,clone(b.items[j]));
  if(action==='removeItem'){if(b.items.length===1)return toast('Gardez un exercice');b.items.splice(j,1)}
  if(action==='batchTime'){
    panel('Durée commune',input('Secondes','seconds',30,'number',7200)+b.items.map((x,k)=>`<label class="srow"><input type="checkbox" data-duration="${k}" checked>${esc(x.name||'Exercice '+(k+1))}</label>`).join('')+'<button class="tst" id="applyTimes">Appliquer</button>');
    $('#applyTimes').onclick=()=>{$$('[data-duration]:checked').forEach(el=>b.items[el.dataset.duration].seconds=num($('#gsP input').value,7200));closeSheet();renderEditor()};return;
  }
  renderEditor();
}
$('#edBody').addEventListener('input',e=>{
  const t=e.target,w=current(),key=t.dataset.field;
  if(key){
    const path=key.split('.'),last=path.pop(),obj=key==='prep'?w:path.reduce((o,k)=>o[k],w.blocks);
    obj[last]=t.type==='checkbox'?t.checked:t.type==='number'?num(t.value,+t.max,+t.min):t.value;
    updDraft();
  }
  if(t.id==='mixStyle')w.theme=t.value;
  if(t.dataset.meta)w[t.dataset.meta]=t.value;
  saveChange(key||t.id||t.className+t.dataset.i);
  $('.matches27')?.remove();
  if(!t.classList.contains('suggest')||!t.value.trim())return;
  const list=library().filter(x=>vnorm(x.name).includes(vnorm(t.value))).slice(0,5);
  if(!list.length)return;
  const path=key?key.split('.')[0]+':'+key.split('.')[2]:'quick:'+t.dataset.i;
  const box=document.createElement('div');box.className='matches27';
  t.parentElement.after(box);
  list.forEach(x=>{const el=document.createElement('button');el.textContent=x.name+' +';el.type='button';el.onclick=()=>replaceItem(path,x);box.append(el)});
});
$('#edBody').addEventListener('focusout',e=>{const t=e.target;if(t.type==='number'&&t.dataset.field)t.value=num(t.value,+t.max,+t.min)});
let demoTimer;
function sim(w,back){
  const steps=buildSegs(w);
  if(w.mode==='chrono')return toast('Le chrono libre se teste avec Démarrer');
  const times=steps.map(s=>isFinite(s.d)?s.d:s.estimate||30);
  panel('Essai accéléré',`<div id="simulation"><strong></strong><b></b><small></small></div><div class="shelf">${[2,5,10].map(v=>`<button class="sbtn" data-speed="${v}">× ${v}</button>`).join('')}<button class="tst" id="endDemo">Retour</button></div><p class="hint">Aucune statistique enregistrée. Les étapes libres utilisent leur durée estimée.</p>`);
  const root=$('#simulation');let rate=5,idx=0,elapsed=0,prev=performance.now();
  function speed(v){rate=v;$$('[data-speed]').forEach(x=>x.classList.toggle('selected',+x.dataset.speed===v))}
  $$('[data-speed]').forEach(x=>x.onclick=()=>speed(+x.dataset.speed));speed(5);
  $('#endDemo').onclick=back;
  clearInterval(demoTimer);
  const draw=()=>{
    if(!root.isConnected||!$('#gs').classList.contains('on'))return clearInterval(demoTimer);
    const now=performance.now();elapsed+=(now-prev)*rate/1000;prev=now;
    while(idx<steps.length&&elapsed>=times[idx])elapsed-=times[idx++];
    const s=steps[idx];
    root.dataset.phase=s?.t||'cool';
    root.firstChild.textContent=s?segLabel(s):'Essai terminé';
    root.children[1].textContent=s?fmt(Math.ceil(times[idx]-elapsed)):'✓';
    root.lastChild.textContent=Math.min(idx+1,steps.length)+' / '+steps.length;
    if(!s)clearInterval(demoTimer);
  };
  demoTimer=setInterval(draw,100);draw();
}

function resetFilters(){
  for(const el of $$('#limits select'))el.value='';
  $('#query').value='';renderLists();
}
function reorder(group,i,j){
  if(i===j||j<0)return;
  if(group==='day'){
    const ds=dates(weekOffset),a=task(ds[i]),b=task(ds[j]);
    cfg.plan[dayKey(ds[i])]=b;cfg.plan[dayKey(ds[j])]=a;persist();renderHome();agenda();return;
  }
  const arr=group==='module'?cfg.modules:group==='library'?all():group==='block'?current().blocks:current().blocks[+group.slice(4)].items;
  if(j>=arr.length)return;
  const before=document.querySelectorAll('[data-drag="'+group+'"]')[i]?.getBoundingClientRect().top;
  arr.splice(j,0,arr.splice(i,1)[0]);
  if(group==='library'){saveW();renderLists()}
  else if(group==='module'){persist();renderHome();customize()}
  else renderEditor();
  const after=document.querySelectorAll('[data-drag="'+group+'"]')[j];
  if(after&&settings.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&Number.isFinite(before))after.parentElement.animate([{transform:'translateY('+(before-after.getBoundingClientRect().top)+'px)'},{transform:'none'}],{duration:210,easing:'ease-out'});
}
let drag=null;
document.addEventListener('pointerdown',e=>{
  const h=e.target.closest('[data-drag]');if(!h)return;
  h.setPointerCapture(e.pointerId);
  const group=h.dataset.drag;
  drag={h,group,i:+h.dataset.pos,j:+h.dataset.pos,rows:$$('[data-drag="'+group+'"]')};
  document.body.classList.add('dragging');
});
document.addEventListener('pointermove',e=>{
  if(!drag)return;
  const {h,rows}=drag;
  const scroller=h.closest('.pn')||document.scrollingElement;
  if(e.clientY<65||e.clientY>innerHeight-90)scroller.scrollTop+=e.clientY<65?-16:16;
  let min=Infinity;
  rows.forEach(el=>{const d=Math.abs(el.getBoundingClientRect().top+20-e.clientY);if(d<min){min=d;drag.j=+el.dataset.pos}});
  rows.forEach(el=>el.classList.toggle('selected',+el.dataset.pos===drag.j));
});
function endDrag(e){
  if(!drag)return;
  const {group,i,j,rows}=drag;drag=null;document.body.classList.remove('dragging');rows.forEach(x=>x.classList.remove('selected'));
  if(e.type==='pointerup')reorder(group,i,j);
}
document.addEventListener('pointerup',endDrag);
document.addEventListener('pointercancel',endDrag);
document.addEventListener('keydown',e=>{
  const el=e.target.closest('[data-drag]');if(!el||!['ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();const i=+el.dataset.pos,j=i+(e.key==='ArrowDown'?1:-1);
  if(j>=0&&j<$$('[data-drag="'+el.dataset.drag+'"]').length)reorder(el.dataset.drag,i,j);
});
document.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;
  const d=t.dataset;
  if(d.pick)return catalog(x=>replaceItem(d.pick,x));
  if(d.folder!=null)return folderForm(names()[d.folder]);
  if(d.launch)return launchKey('w:'+d.launch);
  if(d.restore!=null){const w=store.get('drafts',[])[d.restore];if(w)editNew(w,true);return}
  if(d.discard!=null){const w=store.get('drafts',[])[d.discard];if(w){clearDraft(w.id);undoToast('Brouillon supprimé',()=>{store.set('drafts',[w,...store.get('drafts',[])]);draftBanners()})}return}
  if(d.size){cfg.compact=cfg.compact.includes(d.size)?cfg.compact.filter(k=>k!==d.size):[...cfg.compact,d.size];persist();renderHome();customize();return}
  if(!d.do)return;
  const [a,i,j]=d.do.split(':');
  if(a==='catalog')return catalog();
  if(a==='catalogBack')return catalog(chooseExercise);
  if(a==='createEx')return exerciseForm({name:$('#exerciseQuery').value});
  if(a==='discover')return discover();
  if(a==='custom')return customize();
  if(a==='addFolder')return folderForm();
  if(a==='clearFilters')return resetFilters();
  if(a==='batch'){if(!$('#limits').hidden)$('#filters').click();batch=!batch;selection.clear();renderLists();return}
  if(a==='pinBatch'||a==='moveBatch'){
    if(!selection.size)return toast('Sélectionnez des séances');
    const apply=fn=>{all().filter(w=>selection.has(w.id)).forEach(fn);saveW();batch=false;selection.clear();renderHome()};
    if(a==='pinBatch')return apply(w=>w.pin=true);
    panel('Déplacer la sélection',`<select class="spin" id="dest"><option value="">Sans dossier</option>${opts(names())}</select>${input('Ou nouveau dossier','newFolder','','text',32)}<button id="doMove" class="tst">Déplacer</button>`);
    $('#doMove').onclick=()=>{const f=$('[data-field=newFolder]').value.trim()||$('#dest').value;closeSheet();apply(w=>w.folder=f)};return;
  }
  if(a==='week'){weekOffset=0;return agenda()}
  if(a==='nextWeek'||a==='backWeek'){weekOffset+=a==='nextWeek'?1:-1;return agenda()}
  if(['repeatWeek','stopRepeat','resetWeek'].includes(a)){
    const ds=dates(weekOffset);
    if(a==='repeatWeek')cfg.weekly=ds.map(task);
    if(a==='stopRepeat')cfg.weekly=[];
    if(a==='resetWeek')ds.forEach(d=>delete cfg.plan[dayKey(d)]);
    persist();renderHome();agenda();toast(a==='repeatWeek'?'Semaine type enregistrée':'Planning actualisé');return;
  }
  if(a==='resetHome'||a.startsWith('profile'))return applyProfile(a==='resetHome'?-1:Number(a.slice(7)));
  if($('#edit').classList.contains('on'))editAction(a,i,j);
});
let longTouch;
train.addEventListener('pointerdown',e=>{if(!e.target.closest('button,input,select'))longTouch=setTimeout(customize,720)});
for(const type of ['pointermove','pointerup','pointercancel'])train.addEventListener(type,()=>clearTimeout(longTouch));
window.addEventListener('pageshow',()=>{if($('#home').classList.contains('on'))renderHome()});
return {task,library,persist,home,hero,more,refine,decorate,editor,begin,clearDraft,saveChange,names,duration,restore:o=>{restore(o);persist()},data:()=>cfg};

}
