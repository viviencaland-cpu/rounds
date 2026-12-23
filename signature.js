function signature({$,$$,glyph,esc,settings,saveS,renderHome,applyTheme,studio,store,dayKey,weekStart,workouts,fmtLong,toast,applyVol}){
const tab=$('.tab[data-tab=set]'),row=(k,t)=>'<span class="head29">'+glyph(k)+'<span>'+t+'</span></span>';
const styles={auto:'Selon le thème',classic:'Classique',circle:'Circulaire',minimal:'Minimaliste'};
const style=t=>settings.clock29&&settings.clock29!=='auto'?settings.clock29:t==='ring'?'classic':'circle';
const titles=['Chronomètre','Accessibilité','Sons et voix','Coach sportif','Musique','Objectifs','Sauvegarde et données','À propos'];
const groups=[],defaults={clock29:'auto',gloves:false,focusStyle:'sport',focusDelay:0,flip:false,motion:true,haptic:true,tapPause:true,doubleTap:true,holdLock:true,swipeSteps:true,swipePlan:true,sound:true,volBell:100,clap:true,volVoice:100,tts:false,count:false,coach:'f',talk:'normal',motiv:true,wake:true,weekGoal:3};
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
const preview=document.createElement('div');preview.innerHTML='<div id="preview29"><span>02:36</span></div><select class="spin" id="clock29" aria-label="Style de chronomètre">'+Object.entries(styles).map(([v,l])=>'<option value="'+v+'">'+l+'</option>').join('')+'</select><label class="tg"><span>Mode Gants<small>Maintenez 650 ms pour la pause. Touchez deux fois pour reprendre. Balayages désactivés.</small></span><input type="checkbox" data-set="gloves"><i></i></label>';
run.prepend(preview);
group('timer',0,[run,run.nextElementSibling],['clock29','gloves','flip','focusStyle','focusDelay','tapPause','doubleTap','holdLock','swipeSteps','swipePlan']);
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
// Silhouettes des 112 mouvements du catalogue. Ordre des groupes de studio.js.
// Chaque pose décrit la tête, les épaules, les hanches et les extrémités.
function movement29(index,muscle){
 const standing='M20 17L22 33', legs='M22 33L12 49M22 33L34 48',guard='M20 17L12 26L14 14M20 17L29 24L30 12';
 let head=[20,10],trunk=standing,arms=guard,lower=legs,extra='',n=index%10;
 const select=s=>s.split('|')[n];
 switch(Math.floor(index/10)){
 case 0:
 arms=select('M20 17L13 26L14 14M20 17L45 16|M20 17L9 25L14 13M20 17L44 11|M20 17L6 19L16 11M20 17L30 25L30 14|M20 17L35 18L29 10M20 17L14 26L14 15|M20 17L27 25L30 8M20 17L10 22L17 14|M20 17L9 26L12 12M20 17L26 27L30 10|M20 17L8 21L15 10M20 17L27 23L32 14|M20 17L8 27L14 15M20 17L39 21|M20 17L44 14M20 17L42 21|M20 17L12 27L10 15M20 17L30 26L29 15');
 if(n===6||n===9)lower='M22 33L9 40L5 49M22 33L37 39L46 48';
 if(n===5){head=[12,10];trunk='M15 16L22 33'}
 if(n===6)extra='M4 51H16M35 51H48';break;
 case 1:
 arms=select('M20 17L12 4M20 17L30 4|M20 17L3 6M20 17L39 6|M20 17L12 30M20 17L30 27|M20 17L8 23L14 31M20 17L31 24L36 14|M20 17L11 29M20 17L32 26|M20 17L8 29M20 17L32 24L28 13|M20 17L4 22M20 17L39 26|M20 17L7 29M20 17L36 28|M20 17L7 23L11 31M20 17L34 25|M20 17L4 17M20 17L40 17');
 lower=select('M22 33L14 44M22 33L30 44|M22 33L4 49M22 33L43 49|M22 33L13 35L35 49|M22 33L22 49M22 33L36 29L39 42|M22 33L14 48M22 33L31 43L41 31|M22 33L10 44L4 41M22 33L33 38L37 49|M22 33L9 47L20 50M22 33L43 47|M22 33L10 28L15 40M22 33L35 28L31 40|M22 33L19 49M22 33L32 35L31 46|M22 33L8 49M22 33L43 49');
 if(n===2){head=[7,24];trunk='M13 29L29 32';arms='M13 29L9 49';lower='M29 32L47 48M29 32L18 39L30 48'}break;
 case 2:
 head=[7,24];trunk='M14 29L31 37';lower='M31 37L47 47';
 arms=select('M14 29L10 47M14 29L20 47|M14 29L6 37L14 47M14 29L22 37L14 47|M14 29L3 46M14 29L28 46|M14 29L15 47|M14 29L9 41M14 29L20 41|M14 29L4 39L12 47|M14 29L10 46M14 29L15 46|M14 29L11 47|M14 29L5 44M14 29L24 48|M14 29L18 47');
 if(n===3)lower='M31 37L39 47L46 37';
 if(n===7){head=[10,34];trunk='M15 28L28 10';lower='M28 10L47 47'}
 extra='M3 50H49';break;
 case 3:
 lower=select('M22 33L36 35L33 49M22 33L29 36L25 49|M22 33L6 35L2 49M22 33L40 35L46 49|M22 33L9 44M22 33L36 44|M22 33L38 33L39 49M22 33L10 44L2 45|M22 33L34 32L34 49M22 33L11 47L3 38|M22 33L8 35L6 49M22 33L45 49|M22 33L35 30L42 42M22 33L10 42L3 33|M22 33H39V49|M22 33L20 46L26 50M22 33L26 45L33 50|M22 33L33 33L30 49M22 33L13 33L10 49');
 arms=n===2?'M20 17L9 4M20 17L34 4':'M20 17L43 18';if(n===7)extra='M17 7V50';if(n===9)extra='M3 50H42';break;
 case 4:case 8:
 head=[6,34];trunk='M13 39L28 42';arms='M13 39L23 29';lower='M28 42L37 30L47 46';
 if(index>=80)n+=10;
 trunk=select('M13 32L28 44|M13 31L30 38|M13 31L30 38|M13 42L28 42|M13 42L28 42|M13 32L28 42|M13 31L30 36|M13 42L28 42|M13 37L28 42|M13 31L30 37|M13 44L28 32|M13 44L28 32|M13 30L28 30|M13 40L28 42|M13 39L28 42|M13 30L28 30|M13 30L28 30|M13 32L28 36|M13 31Q21 17 30 31|M13 41Q21 28 31 34');
 head=[7,+trunk.slice(4,6)-4];
 arms=select('M13 32L18 23L7 28|M13 31L14 46H4|M13 31L13 47M13 31L18 12|M13 42H23|M13 42L4 21M13 42L21 23|M13 32L24 29L9 27|M13 31L7 47M13 31L20 46|M13 42H21|M13 37L2 20|M13 31L10 47M13 31L22 35L15 30|M13 44H24|M13 44H25|M13 30L2 21M13 30V47|M13 40L7 47H3|M13 39L6 47|M13 30L7 47H2|M13 30L13 47|M13 32L2 25|M13 31V47|M13 41L2 47');
 lower=select('M28 44L37 30L47 46|M30 38L47 47|M30 38L49 47|M28 42L31 12M28 42L39 15|M28 42L28 28H40M28 42L48 32|M28 42L22 26L39 30M28 42L48 36|M30 36L48 47|M28 42L37 15M28 42L49 36|M28 42L47 23|M30 37L45 46M30 37L50 42|M28 32L38 32L46 46|M28 32L38 32L46 46M28 32L44 12|M28 30V47H40M28 30H49|M28 42L49 44M28 42L42 19|M28 42L39 32L46 45M28 42L41 45H46|M28 30V47H45M28 30H42V17|M28 30V47H44M28 30L43 22L47 34|M28 36L49 25|M30 31V47H42|M31 34L22 46H48');
 extra='M2 50H50';break;
 case 5:case 6:
 if(index>=60)n+=10;
 arms=select('M20 17L26 29L36 19|M20 17L12 29L16 18|M20 17L35 16V4|M20 17L6 21L15 29|M20 17L39 17|M20 17L4 10M20 17L39 12|M20 17L14 5L8 15|M20 17L30 28V18|M20 17H36|M20 17L12 34|M20 17L40 22|M20 17L30 25L25 16|M20 17L32 22L26 10|M20 17L26 36|M20 17L34 11L24 4|M20 17L29 4|M20 17L8 19L19 30|M20 17L29 33|M20 17L30 25L24 18|M20 17L40 10');
 const end=[[36,19],[16,18],[35,4],[15,29],[39,17],[39,12],[8,15],[30,18],[36,17],[12,34],[40,22],[25,16],[26,10],[26,36],[24,4],[29,4],[19,30],[29,33],[24,18],[40,10]][n];
 extra='M'+end.join(' ')+(n<10?'h-5v-2v4v-2h10v-2v4':'m-3 2a3 3 0 1 1 6 0a4 4 0 1 1 -6 0');
 if([3,5,13,16].includes(n)){trunk='M20 17L34 32';lower='M34 32L30 49M34 32L43 49'}
 if([7,11,18].includes(n))lower='M22 33L8 36L6 49M22 33L38 35L'+(n===18?'47':'37')+' 49';
 if(n===8){head=[8,30];trunk='M14 34H30';arms='M14 34L36 17';lower='M30 34L39 25L47 38';extra+='M6 39H50'}
 break;
 case 7:
 arms=select('M20 17L4 8M20 17L39 17|M20 17L5 20M20 17L33 11|M20 17L10 23L22 30M20 17L35 24L22 30|M20 17L11 30|M20 17L37 16L40 10|M20 17L9 23L17 14|M20 17L3 15M20 17L42 16|M20 17L12 31M20 17L30 31|M20 17L10 28|M20 17L31 5L13 3');
 if(n===8)lower='M22 33L22 49M22 33L46 27';
 if(n===3)lower='M22 33L18 48H30M22 33L34 35L41 44';
 extra=select('M35 6Q49 12 38 25|M6 27Q21 34 39 22|M5 32Q24 42 39 28|M36 40Q47 38 46 48|M37 5Q49 9 44 20|M7 11Q2 19 8 25|M6 9Q22 1 37 10|M32 29Q39 34 31 39|M34 45Q45 40 46 33|M34 4Q44 8 44 20');break;
 case 9:
 arms=select('M20 17L6 19L12 4M20 17L35 19L30 4|M20 17L13 20L17 4M20 17L29 20L25 4|M20 17L11 4M20 17L30 4|M20 17L15 4M20 17L27 4|M20 17L12 34M20 17L29 34|M20 17L36 24|M20 17L13 29M20 17L32 17|M20 17L6 28M20 17L37 28|M20 17L38 17M20 17L11 27L13 14|M20 17L34 20L29 13');
 extra=n<4?'M4 4H43':select('||||M5 34H35V47|M33 25H48V48|M31 38H51V50|M6 28C-1 0 46 -7 37 28|M40 4H49V40H40Z|M29 13L50 20L29 14');
 if(n===3)lower='M22 33L34 25H47';if(n===6)lower='M22 33L15 49M22 33L35 28V38';break;
 default:
 n=index-100;
 lower=select('M22 33L13 49M22 33L46 42|M22 33L12 49M22 33L47 29|M22 33L13 49M22 33L43 10|M22 33L19 49M22 33L34 24L49 23|M22 33L18 49M22 33L45 18|M22 33L18 49M22 33L34 19L37 36|M22 33L11 49M22 33L39 25L30 40|M22 33L10 49M22 33L33 49|M22 33L13 49M22 33L37 48|M22 33L7 47M22 33L34 48|M22 33L21 49M22 33L35 27L33 44|M22 33L9 47M22 33L35 42L43 45');
 if(n>=7)arms=select('|||||||M20 17L33 21L23 12|M20 17L30 6L32 18|M20 17L36 16L23 12|M20 17L29 24L28 12|M20 17L42 16M20 17L10 26L13 14');
 }
 const hi=['Bras','Épaules','Pectoraux','Dos'].includes(muscle)?arms:['Jambes','Fessiers'].includes(muscle)?lower:trunk;
 return '<svg class="figure" viewBox="0 0 54 54" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="'+head[0]+'" cy="'+head[1]+'" r="4"/><path d="'+trunk+arms+lower+'"/><path opacity=".6" stroke-width="2" d="'+extra+'"/><path stroke="var(--link)" stroke-width="3.6" d="'+hi+'"/></svg>';
}
