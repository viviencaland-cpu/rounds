function signature({$,$$,glyph,esc,settings,saveS,renderHome,applyTheme,studio,store,dayKey,weekStart,workouts,fmtLong,toast,applyVol}){
const tab=$('.tab[data-tab=set]'),row=(k,t)=>'<span class="head29">'+glyph(k)+'<span>'+t+'</span></span>';
const styles={auto:'Selon le thème',classic:'Classique',circle:'Circulaire',minimal:'Minimaliste'};
const style=t=>settings.clock29&&settings.clock29!=='auto'?settings.clock29:t==='ring'?'classic':'circle';
const titles=['Chronomètre','Accessibilité','Sons et voix','Coach sportif','Musique','Objectifs','Sauvegarde et données','À propos'];
const groups=[],defaults={illustrated:false,clock29:'auto',gloves:false,focusStyle:'sport',focusDelay:0,flip:false,motion:true,haptic:true,tapPause:true,doubleTap:true,holdLock:true,swipeSteps:true,swipePlan:true,sound:true,volBell:100,clap:true,volVoice:100,tts:false,count:false,coach:'f',talk:'normal',motiv:true,wake:true,weekGoal:3};
const reset=(keys)=>{for(const k of keys)settings[k]=defaults[k];if(keys.includes('coach')){Object.assign(settings,{pace:1,beat:2,exerciseVoice:true,comboVoice:true,encourage:true,nextVoice:true,repVoice:false,systemVoice:'',nativeOnly:false});}saveS();applyVol();renderHome();toast('Préférences réinitialisées')};
tab.querySelector('.jump').hidden=true;
$('#sStyle').textContent='Apparence';
$('#themes').append($('[data-thp=nuit]'));
$$('.sw').forEach(x=>x.textContent='02:36');
tab.querySelector('h1').insertAdjacentHTML('afterend','<input id="find29" class="spin" type="search" placeholder="Rechercher un réglage" aria-label="Rechercher un réglage">');
const end=document.createElement('div');end.id='prefs29';tab.append(end);
function group(icon,n,els,keys=[]){
 const d=document.createElement('details');d.className='pref29';d.innerHTML='<summary>'+row(icon,titles[n])+'<small></small> <span>›</span></summary>';end.append(d);groups.push(d);
 for(const el of els)d.append(el);
 if(keys.length){const b=document.createElement('button');b.className='lnk reset29';b.textContent='Réinitialiser · '+titles[n];b.onclick=()=>reset(keys);d.append(b)}
 return d
}
const custom=document.createElement('button');custom.className='pref29';custom.innerHTML=row('home','Accueil')+'<span>›</span>';custom.onclick=()=>$('.bottomTools [data-do=custom]').click();end.append(custom);
const run=$('#runPrefs'),sound=$('#settings'),about=$('#sAbout'),bk=$('#sBk'),sp=$('#spH');
const themeHelp=$('#themes').nextElementSibling;
const access=document.createElement('div');access.className='card';access.append(...[...run.children].slice(3,5),$('[data-set=wake]').closest('label'));
const voice=document.createElement('div');voice.className='card';voice.append(...[...sound.children].slice(3,9));
const preview=document.createElement('div');preview.innerHTML='<div id="preview29"><span>02:36</span></div><select class="spin" id="clock29" aria-label="Style de chronomètre">'+Object.entries(styles).map(([v,l])=>'<option value="'+v+'">'+l+'</option>').join('')+'</select><label class="tg"><span>Chrono illustré<small>Affiche le mouvement en cours et le suivant pendant le repos.</small></span><input type="checkbox" data-set="illustrated"><i></i></label><label class="tg"><span>Mode Gants<small>Maintenez 650 ms pour la pause. Touchez deux fois pour reprendre. Balayages désactivés.</small></span><input type="checkbox" data-set="gloves"><i></i></label>';
run.prepend(preview);
group('timer',0,[run,run.nextElementSibling],['clock29','illustrated','gloves','flip','focusStyle','focusDelay','tapPause','doubleTap','holdLock','swipeSteps','swipePlan']);
group('focus',1,[access],['motion','haptic','wake']);
group('bolt',2,[sound,sound.nextElementSibling,themeHelp],['sound','clap','volBell']);
group('box',3,[voice],['coach','talk','volVoice','tts','count','motiv']);
group('cycle',4,[sp,$('#spSet'),$('#spSet').nextElementSibling]);
const goals=document.createElement('div');goals.innerHTML='<label class="sfield">Séances par semaine<select id="goal29" class="spin">'+Array.from({length:14},(_,i)=>'<option>'+(i+1)+'</option>').join('')+'</select></label>';
group('bars',5,[goals],['weekGoal']);
group('list',6,[bk,bk.nextElementSibling,bk.nextElementSibling.nextElementSibling,$('#inst')]);
group('set',7,[about,about.nextElementSibling,about.nextElementSibling.nextElementSibling]);
for(const id of ['sRun','sSon'])$('#'+id).hidden=true;
$('#clock29').onchange=e=>{settings.clock29=e.target.value;saveS();refresh()};
$('#goal29').onchange=e=>{settings.weekGoal=+e.target.value;saveS();renderHome()};
for(const node of [voice,access]){
 node.onchange=e=>{const t=e.target;if(t.dataset.set){settings[t.dataset.set]=t.checked;saveS();refresh()}};
 node.oninput=e=>{if(e.target.dataset.vol){settings.volVoice=+e.target.value;saveS();applyVol();$('#vvV').textContent=settings.volVoice+' %'}};
}
$('#find29').oninput=e=>{
 const q=e.target.value.trim().toLocaleLowerCase('fr');
 for(const d of groups){d.hidden=!d.textContent.toLowerCase().includes(q);d.open=!!q&&!d.hidden}
 custom.hidden=!!q&&!custom.textContent.toLowerCase().includes(q);
};
document.addEventListener('click',e=>{const to=e.target.closest('[data-to]')?.dataset.to;if(to){const d=document.getElementById(to)?.closest('details.pref29');if(d){d.hidden=false;d.open=true}}},true);
function refresh(){
 for(const field of document.querySelectorAll('[data-tone]'))field.value=studio.data().tones?.[field.dataset.tone]||'Thème';
 $('#clock29').value=settings.clock29||'auto';$('#preview29').dataset.style=style(settings.theme);$('#goal29').value=settings.weekGoal;
 groups[0].querySelector('summary small').textContent=styles[style(settings.theme)];
 groups[5].querySelector('summary small').textContent=settings.weekGoal+' / semaine';
 document.documentElement.classList.toggle('still',!settings.motion);
}
function week(){
 const box=$('[data-module=week]');if(!box)return;
 const days=new Set(store.get('history',[]).filter(h=>h.done).map(h=>dayKey(h.t)));
 const today=dayKey(Date.now());
 const date=i=>{const d=new Date(weekStart());d.setDate(d.getDate()+i);return d};
 let next='';
 for(let i=0;i<35;i++){const d=new Date();d.setDate(d.getDate()+i);const w=workouts().find(w=>w.id===studio.task(d));if(w&&!days.has(dayKey(d))){next=d.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric'})+' · '+esc(w.name);break}}
 box.innerHTML='<div class="vhead sub"><h2>Cette semaine</h2><button class="lnk" data-do="week">Planning →</button></div><div class="vweek">'+[...'LMMJVSD'].map((l,i)=>{const d=date(i),key=dayKey(d),done=days.has(key);return '<button data-weekday="'+i+'" aria-label="'+d.toLocaleDateString('fr-FR')+'">'+l+'<i class="'+(done?'won':today===key?'today':'')+'">'+(done?glyph('check'):d.getDate())+'</i></button>'}).join('')+'</div>'+(next?'<button class="next29" data-do="week">À venir · '+next+'</button>':'');
 box.querySelectorAll('[data-weekday]').forEach(b=>b.onclick=()=>{box.querySelector('[data-do=week]').click();const s=$('[data-day="'+b.dataset.weekday+'"]');if(s){s.focus();s.scrollIntoView({block:'center'})}});
}
return {refresh,style,week}
}
// Rounds Athletes · les noms de fichier restent indépendants de l’ordre du catalogue.
function movement29(name,detail=false){
 const id=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-');
 const image=suffix=>'<img class="figure" src="./icons/athletes/'+id+suffix+'.png" alt="" decoding="async" width="160" height="160">';
 const phases={
  'directs-alternes':['Bras arrière','Bras avant'],
  'burpees':['Appui au sol','Saut'],
  'chat-et-vache':['Dos rond','Dos creux'],
  'switch-kick':['Changement d’appuis','Frappe']
 }[id];
 if(!detail||!phases)return image('');
 const files=id==='switch-kick'?['-depart','']:['','-suite'];
 return '<div class="gestureSteps">'+files.map((suffix,i)=>'<div>'+image(suffix)+'<small>'+phases[i]+'</small></div>').join('')+'</div>';
}
