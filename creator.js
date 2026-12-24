/* Création guidée. Les indices restent attachés au catalogue de cette session. */
function guidedWorkout({$,esc,studio,uid,fix,openSheet,closeSheet,start,saveW,all,toast,renderHome,vnorm,glyph,act,editNew}){
 const library=studio.library(),chosen=[],custom=new Map();
 const pace={work:45,exRest:15,cycles:3,cycleRest:60,warm:0,prep:10,cool:0};
 const filters={group:'',muscle:'',gear:''};
 let step=1,query='',name='',saved=false;
 const title=['Créer une séance','Choisis tes exercices','Règle ton rythme','Ta séance en détail'];
 const clock=s=>[Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':');
 const count=()=>chosen.length+' exercice'+(chosen.length===1?'':'s');
 const art=i=>studio.timerArt(library[i].name)?.html||glyph('rep');
 const workout=()=>fix({id:uid(),name:name.trim()||'Ma séance',mode:'int',...pace,exercises:chosen.map(i=>{
   const {name,note,voice}=library[i];
   return {name,note,voice,work:custom.get(i)??pace.work,rounds:1,rest:pace.exRest};
 })});
 const total=()=>roundsCore.segments(workout()).reduce((s,x)=>s+x.d,0);
 const option=(id,icon,label,desc)=>`<button class="gwChoice" data-rc="${id}">${glyph(icon)}<span>${label}<small>${desc}</small></span><span aria-hidden="true">›</span></button>`;
 function intro(){
   return `<button class="gwHero" data-gw="next"><span>Créer moi-même<small>Choisis les mouvements, règle le rythme et vérifie ta séance.</small><strong>Commencer →</strong></span>${movement29('Jab')}</button>`
    +option('start','bolt','Avec Rounds Coach','À partir de tes objectifs et de ton niveau')
    +option('models','list','Partir d’un modèle','Adapte une séance prête à l’emploi')
    +option('import','cycle','Importer une séance','Depuis un texte ou un fichier')
    +'<button class="gwLink" data-rc="manual">Éditeur avancé · Blocs, EMOM, AMRAP</button>';
 }
 function selector(){
   return `<input class="spin" type="search" id="gwSearch" aria-label="Rechercher un exercice" placeholder="Rechercher un exercice" value="${esc(query)}">
   <div class="gwFilters">${Object.entries({group:'Activité',muscle:'Muscle',gear:'Matériel'}).map(([k,label])=>`<select aria-label="${label}" data-filter="${k}"><option value="">${label}</option>${[...new Set(library.map(x=>x[k]).filter(Boolean))].sort().map(v=>`<option ${v===filters[k]?'selected':''}>${esc(v)}</option>`).join('')}</select>`).join('')}</div>
   <div id="gwPicks"></div><div id="gwList"></div>`;
 }
 function picks(){
   $('#gwPicks').innerHTML=chosen.map(i=>`<button data-pick-gw="${i}" aria-label="Retirer ${esc(library[i].name)}">${esc(library[i].name)} ×</button>`).join('');
   $('#gwCount').textContent=count();
   $('#gwNext').disabled=!chosen.length;
 }
 function results(){
   const q=vnorm(query);
   $('#gwList').innerHTML=library.map((x,i)=>{
     if(Object.entries(filters).some(([k,v])=>v&&x[k]!==v)||!vnorm([x.name,x.group,x.gear,x.muscle,x.thai?'muay thai':''].join(' ')).includes(q))return '';
     return `<button class="gwRow" aria-pressed="${chosen.includes(i)}" data-pick-gw="${i}">${art(i)}<span>${esc(x.name)}<small>${esc(x.group)} · ${esc(x.gear||'Sans matériel')}</small></span><i></i></button>`;
   }).join('')||'<p>Aucun résultat.</p><button class="gwLink" data-gw="reset">Effacer les filtres</button>';
 }
 const bounds={work:[5,3600,5],exRest:[0,3600,5],cycles:[1,99,1],cycleRest:[0,3600,15],warm:[0,1800,30],prep:[0,300,5],cool:[0,1800,30]};
 function field(k,label,i){
   const [min,max,by]=bounds[k],val=custom.get(i)??pace[k];
   return `<div class="gwField"><label for="gw-${k}${i??''}">${esc(label)}</label><div>
   <button data-delta="-${by}" aria-label="Réduire · ${esc(label)}">−</button>
   <input id="gw-${k}${i??''}" data-pace="${k}" ${i==null?'':'data-index="'+i+'"'} type="number" inputmode="numeric" min="${min}" max="${max}" value="${val}">${k==='cycles'?'':'s'}
   <button data-delta="${by}" aria-label="Augmenter · ${esc(label)}">+</button></div></div>`;
 }
 function rhythm(){
   return `<p class="gwHelp">Un tour, c’est la liste complète de tes exercices. Les durées sont en secondes.</p>
   ${field('work','Effort par exercice')}<div ${chosen.length===1?'hidden':''}>${field('exRest','Repos entre exercices')}</div>
   ${field('cycles','Nombre de tours')}<div id="gwBreak" ${pace.cycles===1?'hidden':''}>${field('cycleRest','Repos entre les tours')}</div>
   ${field('warm','Échauffement')}
   <details><summary>Durée par exercice</summary><p class="gwHelp">Modifie seulement les efforts qui diffèrent du rythme commun.</p>${chosen.map(i=>field('work',library[i].name,i)).join('')}<button class="gwLink" data-gw="uniform">Réappliquer la durée commune</button></details>
   <details><summary>Préparation et retour au calme</summary>${field('prep','Préparation')}${field('cool','Retour au calme')}</details>`;
 }
 function review(){
   const line=(label,d)=>d?`<p class="gwLine">${label}<strong>${clock(d)}</strong></p>`:'';
   return `<label class="gwName">Nom de la séance<input class="spin" maxlength="40" id="gwName" placeholder="Ma séance" value="${esc(name)}"></label>
   ${line('Préparation',pace.prep)}${line('Échauffement',pace.warm)}
   <div class="gwLine gwTour">${count()} × ${pace.cycles} tour${pace.cycles>1?'s':''}<button class="gwLink" data-gw="change">Modifier</button></div>
   ${chosen.map((i,j)=>`<div class="gwRow">${art(i)}<span>${esc(library[i].name)}<small>${clock(custom.get(i)??pace.work)} d’effort${j<chosen.length-1&&pace.exRest?' · '+clock(pace.exRest)+' repos':''}</small></span>
   ${[-1,1].map(d=>`<button data-move="${j}" data-dir="${d}" ${chosen[j+d]==null?'disabled':''} aria-label="${d<0?'Monter':'Descendre'} ${esc(library[i].name)}">${d<0?'↑':'↓'}</button>`).join('')}</div>`).join('')}
   ${pace.cycles>1?line('Repos entre les tours',pace.cycleRest):''}${line('Retour au calme',pace.cool)}
   <button class="gwLink" data-gw="advanced">Ouvrir dans l’éditeur avancé</button>`;
 }
 function draw(){
  openSheet(`<div id="gw">
  <header><div>${step>1?'<button data-gw="back" aria-label="Retour">‹</button>':''}<span>ÉTAPE ${step} / 4</span><button data-close aria-label="Fermer">×</button></div>
  <div class="gwProgress">${[1,2,3,4].map(n=>'<i class="'+(n<=step?'gwDone':'')+'"></i>').join('')}</div>
  <b>${title[step-1]}</b></header>
  <div class="gwBody">${[intro,selector,rhythm,review][step-1]()}</div>
  ${step===1?'':`<footer><span id="gwCount" aria-live="polite"></span>${step===4?'<button data-gw="save">Enregistrer</button><button class="gwGo" data-gw="go" title="Enregistrer et démarrer">Démarrer</button>':'<button id="gwNext" class="gwGo" data-gw="next">'+(step===2?'Régler le rythme':'Voir ma séance')+' →</button>'}</footer>`}
  </div>`);
  if(step===2){results();picks()}
  if(step>=3)duration();
  $('#gw').onclick=click;
  $('#gw').oninput=e=>{
    const t=e.target;
    if(t.id==='gwSearch'){query=t.value;results()}
    if(t.id==='gwName')name=t.value;

    if(t.dataset.pace&&t.value!=='')update(t,false);
  };
  $('#gw').onchange=e=>{
   const t=e.target;
   if(t.dataset.filter){filters[t.dataset.filter]=t.value;results()}
   if(t.dataset.pace)update(t,true);
  };
 }
 function duration(){$('#gwCount').innerHTML='<small>Total</small>'+clock(total())}
 function update(t,commit){
  const k=t.dataset.pace,[min,max]=bounds[k],value=Math.max(min,Math.min(max,Math.round(+t.value)));
  if(commit)t.value=value;
  if(t.dataset.index!=null)custom.set(+t.dataset.index,value);
  else{
   pace[k]=value;
   if(k==='work')document.querySelectorAll('#gw [data-index]').forEach(x=>{if(!custom.has(+x.dataset.index))x.value=value});
   if(k==='cycles')$('#gwBreak').hidden=value===1;
  }
  duration();
 }
 function click(e){
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const d=b.dataset;
  if(d.rc)return act(d.rc);
  if(d.pickGw!=null){
    const i=+d.pickGw,j=chosen.indexOf(i);
    if(j>=0){chosen.splice(j,1);custom.delete(i)}
    else if(chosen.length>=50)return toast('Maximum 50 exercices');
    else chosen.push(i);
    $('#gwList [data-pick-gw="'+i+'"]')?.setAttribute('aria-pressed',String(j<0));
    return picks();
  }
  if(d.delta){const t=b.parentElement.querySelector('input');t.value=+t.value+(+d.delta);return update(t,true)}
  if(d.move!=null){
    const j=+d.move,k=j+(+d.dir),scroll=$('#gw .gwBody').scrollTop;
    [chosen[j],chosen[k]]=[chosen[k],chosen[j]];draw();$('#gw .gwBody').scrollTop=scroll;return;
  }
  switch(d.gw){
   case 'back':step--;break;
   case 'change':step=2;break;
   case 'next':if(step===2&&!chosen.length)return;step++;break;
   case 'reset':query='';for(const k in filters)filters[k]='';break;
   case 'uniform':custom.clear();break;
   case 'advanced':closeSheet();return editNew(workout());
   case 'go':case 'save':{
    if(saved)return;
    const w=workout();all().push(w);
    if(!saveW()){all().pop();return toast('Stockage plein. Séance non enregistrée.')}
    saved=true;closeSheet();renderHome();
    return d.gw==='go'?start(w):toast('Séance enregistrée');
   }
   default:return;
  }
  draw();
 }
 draw();
}
