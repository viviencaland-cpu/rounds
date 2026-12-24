// Fonctions indépendantes de l’interface de Rounds.
const roundsCore=(()=>{
const store={
  get(key,fallback){
    try{
      const data=localStorage.getItem('rounds.'+key);
      return data?JSON.parse(data):fallback;
    }catch{return fallback}
  },
  set(key,value){
    try{
      localStorage.setItem('rounds.'+key,JSON.stringify(value));
      return true;
    }catch{return false}
  }
};

const kinds={work:'Travail',reps:'Répétitions',rest:'Repos',circuit:'Circuit',tabata:'Tabata',emom:'EMOM',amrap:'AMRAP',warm:'Échauffement',cool:'Retour au calme'};
function blocks(input){
  const num=(v,d,min,max)=>Math.min(max,Math.max(min,Number.isFinite(+v)?Math.round(+v):d));
  const str=v=>String(v||'').trim().slice(0,40);
  return (Array.isArray(input)?input:[]).slice(0,60).map(raw=>{
    const b=raw||{},type=Object.hasOwn(kinds,b.type)?b.type:'work';
    const items=(Array.isArray(b.items)&&b.items.length?b.items:[{}]).slice(0,30).map(x=>({
       ...(x?.boxing?{boxing:globalThis.RoundsExpert.boxing(x.boxing)}:{}),
      name:str(x?.name),seconds:num(x?.seconds,30,1,7200),reps:num(x?.reps,0,0,999),
      ...(x?.expert&&typeof x.expert.combo==='string'&&Array.isArray(x.expert.tips)?{expert:{
        combo:x.expert.combo.slice(0,160),tips:x.expert.tips.slice(0,3).map(t=>String(t).slice(0,100)),intensity:num(x.expert.intensity,60,1,100)
      }}:{}),
      note:String(x?.note||'').slice(0,100),voice:String(x?.voice||'').slice(0,100)
    }));
    return {type,name:str(b.name),times:num(b.times,type==='tabata'?8:1,1,99),rest:num(b.rest,0,0,1800),
      seconds:num(b.seconds,60,1,7200),manual:!!b.manual,items};
  });
}
function mixed(w){
  const S=[];
  if(w.prep)S.push({t:'prep',d:w.prep});
  w.blocks.forEach((b,index)=>{
    const {type,items,times,seconds,rest}=b;
    const label=b.name||kinds[type];
    if(['rest','warm','cool'].includes(type)){
      S.push({t:type,d:b.manual&&type==='rest'?Infinity:seconds,estimate:seconds,label,block:index});
      return;
    }
    const count=type==='circuit'?times*items.length:['tabata','emom'].includes(type)?times:1;
    for(let i=0;i<count;i++){
      const x=items[i%items.length],target=type==='reps'?x.reps||10:type==='circuit'?x.reps:0;
      const name=type==='amrap'?items.map(e=>[e.name,e.reps||''].join(' ').trim()).filter(Boolean).join(' · ')||label:x.name||label;
      const duration=['emom','amrap','tabata'].includes(type)?seconds:x.seconds;
      S.push({t:'work',name,boxing:x.boxing,expert:x.expert,d:target?Infinity:duration,estimate:duration,target,note:x.note,voice:x.voice,
        block:index,label,r:i+1,R:count,n:i%items.length+1,N:items.length,c:type==='circuit'?Math.floor(i/items.length)+1:1,
        C:type==='circuit'?times:1,emom:type==='emom',amrap:type==='amrap',gap:rest});
      if(i<count-1&&rest&&type!=='emom')S.push({t:'rest',d:rest,block:index,r:i+1,R:count});
    }
  });
  return S;
}
// Les paramètres ont été validés par fix() avant la construction du programme.
function segments(w){
  if(w.mode==='mix')return mixed(w);
  const S=[],ex=w.exercises,nm=(e,i)=>e.name||`Exercice ${i+1}`;
  const prep=w.prep;
  if(prep>0)S.push({t:'prep',d:prep});
  if(w.warm>0)S.push({t:'warm',d:w.warm});
  if(w.mode==='emom'){for(let k=1;k<=w.emomN;k++){const i=(k-1)%ex.length;S.push({t:'work',d:w.emomInt,name:nm(ex[i],i),r:k,R:w.emomN,c:1,C:1,emom:1,combos:ex[i].combos,n:i+1,N:ex.length,voice:ex[i].voice,note:ex[i].note})}}
  else if(w.mode==='amrap')S.push({t:'work',d:w.amrapDur,name:ex.map(nm).join(' · '),r:1,R:1,c:1,C:1,amrap:1,combos:ex.some(e=>e.combos)});
  else if(w.mode==='chrono')S.push({t:'work',d:Infinity,name:ex.filter(e=>e.name).map(e=>e.name).join(' · ')||'Chrono libre',r:1,R:1,c:1,C:1,chrono:1,combos:ex.some(e=>e.combos)});
  else{
    const C=w.cycles;
    for(let c=1;c<=C;c++)ex.forEach((e,i)=>{
      for(let r=1;r<=e.rounds;r++){
        S.push({t:'work',d:e.work,boxing:e.boxing,name:nm(e,i),r,R:e.rounds,c,C,combos:e.combos,n:i+1,N:ex.length,voice:e.voice,note:e.note});
        const lastR=r===e.rounds,lastE=i===ex.length-1,lastC=c===C;
        const rest=lastR&&lastE&&lastC?0:!lastR||w.restEach?e.rest:!lastE?w.exRest:w.cycleRest;
        if(rest>0)S.push({t:'rest',d:rest,long:lastR,r,R:e.rounds});
      }
    });
  }
  if(w.cool>0)S.push({t:'cool',d:w.cool});
  return S;
}

// Les indices du journal correspondent à l'état juste avant chaque opération.
// Ne jamais modifier les exercices du modèle enregistré.
function editStep(S,w,edit){
  const {at,duration,extra}=edit||{},s=S[at];
  if(!Number.isInteger(at)||!s)return false;
  if(!extra){
    if(!Number.isFinite(s.d)||!Number.isInteger(duration)||duration<1||duration>86400)return false;
    s.d=duration;
    return true;
  }
  if(s.t!=='work'||s.amrap||s.chrono||s.R>=1000)return false;
  const group=x=>x.t==='work'&&(w.mode==='mix'?x.block===s.block:x.c===s.c&&(s.emom||x.n===s.n));
  let first=at,last=at;
  while(first>0&&S[first].r>1)first-=S[first-1].t==='rest'?2:1;
  while(last+1<S.length){
    const next=last+(S[last+1].t==='rest'?2:1);
    if(!S[next]||!group(S[next]))break;
    last=next;
  }
  for(let k=first;k<=last;k++){
    S[k].R++;
    if(k>at)S[k].r++;
  }
  if(S[last+1]?.t==='rest'&&S[last+1].R){
    S[last+1].R++;
    S[last+1].r++;
  }
  const added={...s,r:s.r+1},rest=s.emom?0:w.mode==='mix'?s.gap:w.exercises[s.n-1].rest;
  if(rest)S.splice(at+1,0,{t:'rest',d:rest,r:s.r,R:s.R,long:false},added);
  else S.splice(at+1,0,added);
  return true;
}
function restoredSteps(w,edits){
  const list=segments(w);
  if(Array.isArray(edits))for(const edit of edits)editStep(list,w,edit);
  return list;
}

// Un seul téléchargement et un seul décodage pour chaque extrait demandé.
const vCache=new Map();
function clip(AC,voice,id){
  const k=(voice||'f')+'/'+id;
  if(!vCache.has(k))vCache.set(k,fetch(`voice/${k}.mp3`).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()})
    .then(b=>new Promise((ok,ko)=>AC.decodeAudioData(b,ok,ko))).catch(e=>{vCache.delete(k);throw e}));
  return vCache.get(k);
}

return {store,segments,clip,editStep,restoredSteps,blocks,kinds};
})();
