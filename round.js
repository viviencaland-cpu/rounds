/* Onglet Round de l’accueil : temps, récupération, nombre de rounds, et des exercices si on le souhaite.
   Chaque exercice garde ses propres réglages ; sa récupération s’applique aussi avant l’exercice suivant (restEach). */
function roundTab({onRounds,$,esc,store,fix,uid,glyph,I,pl,fmtLong,totalOf,tile,quickLabel,studio,all,saveW,start,toast,openSheet,closeSheet,renderHome}){
const first={name:'',work:180,rest:60,rounds:5};
const read=o=>fix({prep:10,exercises:[first],...(o&&typeof o==='object'?o:{}),id:'round',mode:'int',warm:0,cool:0,restEach:true});
let state=read(store.get('round',null));
const list=()=>state.exercises;

function workout(){
  const exercises=list().map(e=>({...e,name:e.name.trim()})),more=exercises.length-1,lead=exercises[0].name;
  if(!more&&!lead)exercises[0].name='Round';
  return fix({...state,exercises,cycles:more?state.cycles:1,name:lead?lead.slice(0,34)+(more?' +\u00a0'+more:''):'Rounds'});
}
function change(){
  store.set('round',state);
  const w=workout(),rounds=w.exercises.reduce((n,e)=>n+e.rounds,0)*w.cycles;
  onRounds(rounds);
  $('#rdTotal').textContent=pl(rounds,'round')+' · '+fmtLong(totalOf(w));
  const same=$('#rdSame');
  if(same)same.hidden=!list().some(e=>['work','rest','rounds'].some(k=>e[k]!==list()[0][k]));
}
const row=(label,key,v,kind)=>`<div class="st qprep" data-k="${key}" data-kind="${kind}" data-s="r"><span class="lb">${label}</span><button class="val" aria-label="${label} : modifier">${quickLabel(v,kind)}</button></div>`;
function render(){
  const many=list().length>1;
  const name=(e,i)=>`<div class="rdName">${many?`<b>${i+1}</b>`:''}
    <input class="spin" data-rd-name="${i}" value="${esc(e.name)}" maxlength="40" autocomplete="off" enterkeyhint="done" placeholder="${many?'Exercice '+(i+1):'Exercice (facultatif)'}" aria-label="Nom de l’exercice ${i+1}">
    <button class="ib" data-rd="pick" data-i="${i}" aria-label="Choisir l’exercice ${i+1} dans la liste">${glyph('search')}</button>
    ${many?`<button class="ib" data-rd="del" data-i="${i}" aria-label="Retirer l’exercice ${i+1}">${I.trash}</button>`:''}</div>`;
  const settings=(e,i)=>`<div class="qv">${tile('Temps',`exercises.${i}.work`,e.work,'time','r')}${tile('Récupération',`exercises.${i}.rest`,e.rest,'time','r')}${tile('Rounds',`exercises.${i}.rounds`,e.rounds,'n','r')}</div>`;
  /* un seul exercice : les réglages d’abord, le nom reste facultatif */
  $('#rdList').innerHTML=list().map((e,i)=>`<div class="rdEx">${many?name(e,i)+settings(e,i):settings(e,i)+name(e,i)}</div>`).join('');
  $('#rdMore').innerHTML=(many?'<button class="lnk app" id="rdSame" data-rd="same">Mêmes réglages que le 1 pour tous</button>'+row('Répéter le tout','cycles',state.cycles,'x'):'')+row('Préparation','prep',state.prep,'time');
  change();
}
function save(){
  openSheet(`<b>Enregistrer la séance</b><label class="fld"><span>Nom de la séance</span><input id="rdTitle" maxlength="40" autocomplete="off" value="${esc(workout().name)}"></label>
    <div class="pkb"><button class="btn alt" data-close>Annuler</button><button class="btn" id="rdSave">Enregistrer</button></div>`);
  $('#rdSave').onclick=()=>{
    const w=workout();
    all().push(fix({...w,id:uid(),name:$('#rdTitle').value.trim()||w.name}));
    if(!saveW()){all().pop();return toast('Stockage plein · séance non enregistrée')}
    closeSheet();renderHome();toast('Ajoutée à vos séances');
  };
}
$('#roundPanel').addEventListener('input',e=>{
  const i=e.target.dataset.rdName;
  if(i!==undefined){list()[+i].name=e.target.value;change()}
});
$('#roundPanel').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.rdName!==undefined)e.target.blur()});
$('#roundPanel').addEventListener('click',e=>{
  const b=e.target.closest('[data-rd]');if(!b)return;
  const i=+b.dataset.i,ex=list();
  switch(b.dataset.rd){
    case 'go':return start(workout());
    case 'save':return save();
    case 'pick':return studio.catalog(x=>{ex[i].name=String(x.name).slice(0,40);render()});
    case 'add':
      if(ex.length>=50)return toast('Maximum 50 exercices');
      ex.push({...ex.at(-1),name:''});render();
      return $(`[data-rd-name="${ex.length-1}"]`).focus();
    case 'del':ex.splice(i,1);if(ex.length===1)state.cycles=1;return render();
    case 'same':for(const x of ex)Object.assign(x,{work:ex[0].work,rest:ex[0].rest,rounds:ex[0].rounds});return render();
  }
});
render();
return {state:()=>state,change,restore:o=>{state=read(o);render()}};
}
