// Outils de séance V28
function training({$,$$,esc,store,studio,openSheet,closeSheet,editNew,fix,start,renderHome,stopRun,settings,toast,fmtLong,dayKey,weekStart,repAll,run,current,saveW,all,uid}){
const button=(id,label)=>'<button class="sbtn" id="'+id+'">'+label+'</button>';
const select=(id,label,arr,v)=>'<label class="sfield">'+label+'<select class="spin" id="'+id+'">'+arr.map(x=>'<option '+(v==x?'selected':'')+'>'+esc(String(x))+'</option>').join('')+'</select></label>';
const panel=(title,body)=>openSheet('<div class="studio"><div class="srow"><b>'+title+'</b><button class="ib" data-close aria-label="Fermer">×</button></div>'+body+'</div>');
const arts=['Boxe anglaise','Kick-boxing','Muay-thaï','Shadow boxing','Sac de frappe'],levels=['Débutant','Intermédiaire','Avancé','Expert'];
const fists=['Jab','Cross','Crochet','Uppercut'],legs=['Low kick','Middle kick','High kick','Teep'],thai=['Genou','Coude'];
const choose=a=>a[Math.floor(Math.random()*a.length)];
function moves(art){return [...fists,...([1,2].includes(arts.indexOf(art))?legs:[]),...(art===arts[2]?thai:[])]}
function coachForm(){
 const w=current(),c=w.guide||{},art=c.art||arts[0];
 panel('Coach de combat','<div class="sgrid">'+select('art28','Discipline',arts,art)+select('level28','Niveau',levels,c.level)+select('guard28','Garde',['Orthodoxe','Gaucher'],c.guard)+select('rate28','Intervalle (s)',[4,6,8,10,15,20],c.rate||8)+'</div><h3>Techniques autorisées</h3><div class="shelf" id="moves28"></div>'+
 ['Progression au fil des rounds','Alterner attaque et défense','Signaux de réaction'].map((x,i)=>'<label class="srow">'+x+'<input type="checkbox" id="opt28'+i+'" '+(c.options?.[i]?'checked':'')+'></label>').join('')+
 '<label class="srow">Voix du téléphone pour les enchaînements<input type="checkbox" id="speak28" '+(c.speak===false?'':'checked')+'></label><p class="hint">La voix peut interrompre la musique pendant l’annonce.</p><label class="sfield">Enchaînements libres · un par ligne<textarea class="spin" rows="3" maxlength="500" id="custom28" placeholder="Jab, cross, low kick">'+esc(c.custom||'')+'</textarea></label><p class="hint">Les lignes libres remplacent les attaques automatiques. Le coach accompagne chaque phase d’effort de cette séance.'+(settings.talk==='off'?' Activez la voix dans Réglages pour entendre les annonces.':'')+'</p><div class="srow">'+button('off28','Désactiver')+button('save28','Activer le coach')+'</div>');
 const refresh=()=>$('#moves28').innerHTML=moves($('#art28').value).map(x=>'<label><input type="checkbox" value="'+x+'" '+(!c.moves||c.art!==$('#art28').value||c.moves.includes(x)?'checked':'')+'> '+x+'</label>').join('');
 refresh();$('#art28').onchange=refresh;
 function apply(v){if(v)w.guide=v;else delete w.guide;w.exercises.forEach(e=>e.combos=false);document.querySelectorAll("#edBody .exc").forEach(b=>b.checked=false);studio.saveChange();closeSheet();editor(w)}
 $('#off28').onclick=()=>apply(null);
 $('#save28').onclick=()=>{
 const allowed=$$('#moves28 input:checked').map(b=>b.value),custom=$('#custom28').value.trim();
 if(!allowed.length&&!custom)return toast('Choisissez une technique');
 apply({speak:$('#speak28').checked,art:$('#art28').value,level:$('#level28').value,guard:$('#guard28').value,rate:+$('#rate28').value,options:[0,1,2].map(i=>$('#opt28'+i).checked),moves:allowed,custom});
 };
}
function editor(w){
 if(!$('#guide28'))$('#edBody .editTools').insertAdjacentHTML('afterend',button('guide28','Coach de combat'));
 $('#guide28').textContent=w.guide?'Coach · '+w.guide.art+' · '+w.guide.rate+' s':'Configurer le coach de combat';
 $('#guide28').onclick=coachForm;
}
function sequence(r){
 const c=r.w.guide,opts=c.options||[],n=r.calls||0;r.calls=n+1;
 const step=opts[0]?Math.max(Math.floor(n/4),(r.segs[r.i]?.r||1)-1):0,level=Math.min(3,Math.max(0,levels.indexOf(c.level))+step);
 const lines=String(c.custom||'').split('\n').map(x=>x.trim()).filter(Boolean);
 const defense=opts[1]&&n%2===1;
 let words=[];
 if(defense)words=[choose(['Esquive','Blocage','Pas de retrait','Décale-toi'])];
 else if(lines.length)words=[choose(lines)];
 else{
 const a=moves(c.art).filter(x=>c.moves?.includes(x));
 for(let i=0;i<level+2;i++){
 const x=choose(a)||'Jab',left=(x==='Jab'||i%2===0&&x!=='Cross')!==(c.guard==='Gaucher');
 words.push(x+(left?' gauche':' droit'));
 }}
 if(opts[2]&&Math.random()<.35)words.unshift(choose(['Go','Vite','Maintenant']));
 return {text:words.join(', '),delay:Math.max(4,(+c.rate||8)-Math.min(step,3))};
}
$('.bottomTools').insertAdjacentHTML('afterbegin',button('generate28','Générer une séance'));
$('#generate28').onclick=()=>{
 panel('Créer sur mesure','<div class="sgrid">'+select('sport28','Discipline',['Boxe','Muay-thaï','HIIT','Musculation','Cardio'])+select('mins28','Minutes',[5,10,15,20,30,45,60],15)+select('skill28','Niveau',levels.slice(0,3))+select('power28','Intensité',['Douce','Modérée','Soutenue','Intense'],'Modérée')+select('gear28','Matériel',['Sans matériel','Sac de frappe','Haltères','Corde','Kettlebell','Tapis','Barre','Banc','Élastique'])+select('zone28','Zone',['Corps entier','Haut du corps','Bas du corps','Abdominaux'])+'</div><div id="proposal28"></div><div class="srow">'+button('again28','Régénérer')+button('edit28','Modifier et enregistrer')+'</div>');
 let plan;
 function generate(){
 const sport=$('#sport28').value,mins=+$('#mins28').value,gear=$('#gear28').value,zone=$('#zone28').value,intensity=$('#power28').value,level=$('#skill28').selectedIndex;
 const box=['Boxe','Muay-thaï'].includes(sport);
 const pool=studio.library().filter(x=>{
 if(x.gear!=='Sans matériel'&&x.gear!==gear)return false;
 if(zone==='Haut du corps'&&!['Bras','Pectoraux','Dos','Épaules'].includes(x.muscle))return false;
 if(zone==='Bas du corps'&&!['Fessiers','Jambes'].includes(x.muscle))return false;
 if(zone==='Abdominaux'&&x.muscle!=='Abdominaux')return false;
 if(box)return (x.group==='Boxe'&&(!x.thai||sport!=='Boxe'))||x.name==='Sac de frappe';
 if(sport==='Musculation')return !['Mobilité','Boxe','Cardio'].includes(x.group);
 return x.group==='Cardio'||(sport==='HIIT'&&['Jambes','Haut du corps','Abdominaux'].includes(x.group))||x.name==='Corde à sauter';
 });
 const equipped=pool.filter(x=>x.gear===gear);
 if(!pool.length||(!equipped.length&&gear!=='Sans matériel'&&!(box&&gear==='Sac de frappe'))){
 plan=null;$('#edit28').disabled=true;$('#proposal28').textContent='Aucun mouvement compatible. Essayez Corps entier ou Sans matériel.';return}
 const rest=35-$('#power28').selectedIndex*5-level*5,work=60-rest,rounds=mins-(mins>=15?4:2);
 const items=[],unique=[...pool];for(let i=0;i<Math.min(6,rounds,pool.length);i++){
 const x=choose(i===0&&equipped.length?equipped:unique);unique.splice(unique.indexOf(x),1);items.push({name:x.name,note:x.note,seconds:work})}
 const warm=(mins-rounds)*30;
 plan=fix({name:sport+' · '+mins+' min',category:sport,gear,intensity,mode:'mix',prep:0,blocks:[{type:'warm',seconds:warm,name:'Échauffement'},{type:'tabata',seconds:work,times:rounds,rest,items},{type:'cool',seconds:warm+rest,name:'Retour au calme'}]});
 $('#edit28').disabled=false;
 $('#proposal28').innerHTML='<h3>'+esc(plan.name)+'</h3><p class="hint">Échauffement '+fmtLong(warm)+' · '+rounds+' × '+work+' s / '+rest+' s · Retour au calme '+fmtLong(warm+rest)+'</p><ol>'+items.map(x=>'<li>'+esc(x.name)+'</li>').join('')+'</ol>';
 }
 $('#gsP .sgrid').onchange=generate;$('#again28').onclick=generate;$('#edit28').onclick=()=>{if(plan){closeSheet();editNew(plan)}};generate();
};

const prefs=()=>studio.data().series||= {};
const seriesBox=document.createElement('details');seriesBox.id='series28';
$('#rp .pn').append(seriesBox);
seriesBox.innerHTML='<summary>Séries et objectif</summary><div class="sgrid"><label class="sfield">Objectif par série<input class="spin" id="target28" type="number" inputmode="numeric" min="1" max="9999"></label><label class="sfield">Repos en secondes<input id="rest28" class="spin" type="number" inputmode="numeric" min="0" max="900"></label></div><label class="sfield">Quatre incréments<input class="spin" id="inc28" maxlength="19" placeholder="1 3 5 10"></label><div class="srow">'+select('side28','Côté',['Ensemble','Gauche','Droite'])+button('endSet28','Terminer la série')+'</div><div id="past28"></div>';
let active,key,lastCount=0,restTimer;
function counter(n,c){
 const r=run(),day=dayKey(Date.now()),id=JSON.stringify([day,r?.seriesId||0,n]),p=prefs(),name='ex:'+n;
 if(key!==id){
 key=id;clearInterval(restTimer);$('#endSet28').textContent='Terminer la série';
 const cfg=p[name]||{};
 active={name,day,...cfg,sets:[],side:'Ensemble',...p[id]};
 lastCount=c;
 $('#target28').value=active.target||20;$('#rest28').value=active.rest??30;
 $('#inc28').value=(active.steps||[1,3,5,10]).join(' ');$('#side28').value=active.side;
 }
 const a=active;
 const sum=()=>a.sets.reduce((s,x)=>s+x.count,0);
 const original=a.sets.length;
 while(a.sets.length&&sum()>c)a.sets.pop();
 if(original!==a.sets.length){clearInterval(restTimer);$('#endSet28').textContent='Terminer la série';persist()}
 const count=c-sum(),goal=a.target||20;
 if(c>lastCount&&lastCount-sum()<goal&&count>=goal)settings.haptic&&navigator.vibrate?.([60,60,90]);
 lastCount=c;
 $$('.rpb button').forEach((b,i)=>{const k=(a.steps||[1,3,5,10])[i];b.dataset.rp=k;b.textContent='+'+k});
 $('#series28 summary').textContent='Série '+(a.sets.length+1)+' · '+count+' / '+goal+(a.side==='Ensemble'?'':' · '+a.side);
 $('#series28 summary').style.setProperty('--progress',Math.min(100,count/goal*100)+'%');
 $('#past28').textContent=a.sets.map((x,i)=>(i+1)+'. '+x.count+(x.side==='Ensemble'?'':' '+x.side)).join('  ·  ');
 $('#endSet28').disabled=!count;
 function persist(){
 p[name]={target:a.target,rest:a.rest,steps:a.steps};
 p[id]=a;studio.persist();
 }
 seriesBox.onchange=()=>{
 a.target=Math.max(1,Math.min(9999,Math.round(+$('#target28').value)||20));a.rest=Math.max(0,Math.min(900,Math.round(+$('#rest28').value)));
 a.side=$('#side28').value;
 const inc=$('#inc28').value.trim().split(/[,; ]+/).map(Number);
 if(inc.length===4&&inc.every(x=>Number.isInteger(x)&&x>0&&x<=999))a.steps=inc;
 else toast('Entrez quatre nombres de 1 à 999');
 $('#inc28').value=(a.steps||[1,3,5,10]).join(' ');$('#target28').value=a.target;$('#rest28').value=a.rest;
 persist();counter(n,c);
 };
 $('#endSet28').onclick=()=>{
 if(!count)return;
 a.sets.push({count,side:a.side});persist();counter(n,c);
 const end=Date.now()+(a.rest??30)*1000;clearInterval(restTimer);
 const draw=()=>{const left=Math.ceil((end-Date.now())/1000);if(left<=0){clearInterval(restTimer);$('#endSet28').textContent='Terminer la série';settings.haptic&&navigator.vibrate?.(80)}else $('#endSet28').textContent='Repos · '+left+' s'};
 restTimer=setInterval(draw,500);draw();
 };

}
const hist=()=>store.get('history',[]);
const total=h=>Object.values(h.reps||{}).reduce((s,x)=>s+Number(x),0);
function discipline(w){return w.guide?.art||w.category||(/boxe/i.test(w.name)?'Boxe':({mix:'Circuit',int:'Intervalles',chrono:'Chrono'}[w.mode]||w.mode))}
function progress(){
 const H=hist().filter(h=>h.done),week=weekStart(),weekly=H.filter(h=>h.t>=week);
 const days=new Map(),sports=new Map();
 for(const h of H){const d=dayKey(h.t);days.set(d,(days.get(d)||0)+Math.max(1,h.dur))}
 for(const h of weekly){const k=h.sport||discipline(h.session||h);sports.set(k,(sports.get(k)||0)+h.dur)}
 const heat=Array.from({length:56},(_,i)=>{
 const d=new Date(week);d.setDate(d.getDate()+i-49);const n=days.get(dayKey(d))||0;
 return '<button data-minute="'+n+'" aria-label="'+d.toLocaleDateString('fr-FR')+' · '+fmtLong(n)+'" style="--power:'+(n?Math.min(1,.32+n/3600):0)+'"></button>';
 }).join('');
 const sum=k=>weekly.reduce((s,h)=>s+(+h[k]||0),0);
 const sets=Object.values(prefs()).flatMap(x=>x?.sets||[]);
 $('#insights28').innerHTML='<h2>Progression</h2><div class="card metrics28"><div class="sgrid"><div>Effort mesuré<strong>'+fmtLong(sum('effort'))+'</strong></div><div>Rounds cette semaine<strong>'+sum('rounds')+'</strong></div></div><p>'+[...sports].map(([k,t])=>esc(k)+' · '+fmtLong(t)).join(' / ')+'</p><div class="calendar28">'+[...'LMMJVSD'].map(x=>'<small>'+x+'</small>').join('')+heat+'</div><p id="date28">8 semaines · couleur selon la durée</p>'+(sets.length?'<p>Record sur une série · '+Math.max(...sets.map(x=>+x.count||0))+' répétitions</p>':'')+'</div>';
 $('#insights28').onclick=e=>{if(e.target.dataset.minute)$('#date28').textContent=e.target.ariaLabel};
}
$('#stats').insertAdjacentHTML('afterend','<div id="insights28"></div>');
$('#rEnd').insertAdjacentHTML('beforebegin','<div id="extra28"><p></p><textarea maxlength="400" rows="2" placeholder="Note personnelle" aria-label="Note personnelle"></textarea><details id="export29"><summary>Format et statistiques</summary><select class="spin" id="size29" aria-label="Format de la carte"><option value="1350">Classique · 1080 × 1350</option><option value="1920">Story · 1080 × 1920</option><option value="1080">Carré · 1080 × 1080</option></select><div class="shelf">'+['Durée','Rounds','Répétitions','Effort','Objectif','Date'].map((l,i)=>'<label><input id="card29'+i+'" type="checkbox" checked> '+l+'</label>').join('')+'</div></details><div class="srow">'+button('image28','Carte image')+button('plan28','Reprogrammer')+'</div><input type="date" aria-label="Date de séance" hidden id="when28">'+button('confirm28','Planifier')+'</div>');
const localDate=d=>String(dayKey(d)).replace(/(....)(..)(..)/,'$1-$2-$3');
function summary(r,ok){
 const box=$('#extra28');box.hidden=!ok;if(!ok)return;
 const h=hist().find(x=>x.t===r.recT)||{},prev=hist().find(x=>x.done&&x.id===r.w.id&&x.t!==r.recT);
 const delta=prev?r.act-prev.dur:0;
 const parts=['Effort '+fmtLong(h.effort||0),'Repos '+fmtLong(h.rest||0),total(r)+' reps'];
 if(!r.manual&&r.total)parts.push('Durée réalisée '+Math.min(100,Math.round(r.act/r.total*100))+' %');
 if(prev)parts.push('Dernière fois '+(delta<0?'−':'+')+fmtLong(Math.abs(delta))+' · '+(total(r)-total(prev)>=0?'+':'')+(total(r)-total(prev))+' reps');
 if(prev&&total(r)>Math.max(...hist().filter(x=>x.done&&x.id===r.w.id&&x.t!==r.recT).map(total)))parts.push('Record de répétitions');
 $('#extra28 p').textContent=parts.join(' · ');
 const note=$('#extra28 textarea');note.value='';note.disabled=!r.recT;
 note.oninput=()=>{const H=hist(),row=H.find(x=>x.t===r.recT);if(row){row.note=note.value;store.set('history',H)}};
 const date=$('#when28'),confirm=$('#confirm28');date.hidden=confirm.hidden=true;
 $('#plan28').onclick=()=>{date.hidden=confirm.hidden=false;date.min=localDate(new Date());const d=new Date();d.setDate(d.getDate()+1);date.value=localDate(d);date.focus()};
 confirm.onclick=()=>{
 if(!date.value||!date.checkValidity())return;
 const k=date.value.replaceAll('-',''),cfg=studio.data();
 if((cfg.plan[k]??cfg.weekly[(new Date(date.value+'T12:00:00').getDay()+6)%7])&&!window.confirm('Remplacer la séance prévue ?'))return;
 let w=all().find(w=>w.id===r.w.id);
 if(!w){w=fix({...r.w,id:uid()});all().push(w);saveW()}
 cfg.plan[k]=w.id;studio.persist();date.hidden=confirm.hidden=true;$('#plan28').textContent='Planifiée ✓';
 };
 $('#plan28').textContent='Reprogrammer';
 $('#image28').onclick=()=>shareCard(r);
}
async function shareCard(r){
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=+$("#size29").value;
 const g=canvas.getContext('2d'),css=getComputedStyle($('#run')),color=k=>css.getPropertyValue('--'+k).trim();
 g.fillStyle=color('bg')||'#101014';g.fillRect(0,0,1080,1350);
 const h=canvas.height,ring=r.theme==='ring',night=r.theme==='nuit',accent=color('link');
 const show=i=>$('#card29'+i).checked;
 function line(t,y,size,ink='ink',display=false){g.fillStyle=color(ink);g.font=(display&&ring?'400 ':night?'450 ':'750 ')+size+'px '+(display&&ring?'Anton':r.theme==='clair'?'Archivo':'Inter');g.fillText(t,78,y,924)}
 const row=hist().find(x=>x.t===r.recT)||{};
 line('ROUNDS',140,86,'link',true);
 (ring?['#e12632','#fafafa','#275dff']:[accent]).forEach((c,i)=>{g.fillStyle=c;g.fillRect(0,200+14*i,1080,6)});
 if(show(5))line(new Date().toLocaleDateString('fr-FR',{dateStyle:'long'}),h-65,34);
 line(r.w.name,h*.36,72,'ink',true);
 if(show(0))line(fmtLong(r.act),h*.545,142,'link',true);
 const stats=[show(1)&&(row.rounds||0)+' rounds',show(2)&&total(r)+' reps',show(3)&&fmtLong(row.effort||0)+' d’effort'].filter(Boolean);
 line(stats.join('   /   '),h*.69,48);
 line(show(4)&&hist().filter(x=>x.done&&x.t>=weekStart()).length>=settings.weekGoal?'OBJECTIF HEBDOMADAIRE ATTEINT':'SÉANCE TERMINÉE',h*.84,48,'link',true);
 canvas.toBlob(async blob=>{
 if(!blob)return;
 const file=new File([blob],'Rounds.png',{type:'image/png'});
 try{if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file]});return}}catch(e){if(e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
 });
}
function resetCounters(){key=null;clearInterval(restTimer);studio.persist()}
return {resetCounters,counter,editor,sequence,progress,summary,discipline};
}
