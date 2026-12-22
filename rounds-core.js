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

// Les paramètres ont été validés par fix() avant la construction du programme.
function segments(w){
  const S=[],ex=w.exercises,nm=(e,i)=>e.name||`Exercice ${i+1}`;
  const prep=w.prep;
  if(prep>0)S.push({t:'prep',d:prep});
  if(w.warm>0)S.push({t:'warm',d:w.warm});
  if(w.mode==='emom'){for(let k=1;k<=w.emomN;k++){const i=(k-1)%ex.length;S.push({t:'work',d:w.emomInt,name:nm(ex[i],i),r:k,R:w.emomN,c:1,C:1,emom:1,combos:ex[i].combos,n:i+1,N:ex.length,note:ex[i].note})}}
  else if(w.mode==='amrap')S.push({t:'work',d:w.amrapDur,name:ex.map(nm).join(' · '),r:1,R:1,c:1,C:1,amrap:1,combos:ex.some(e=>e.combos)});
  else if(w.mode==='chrono')S.push({t:'work',d:Infinity,name:ex.filter(e=>e.name).map(e=>e.name).join(' · ')||'Chrono libre',r:1,R:1,c:1,C:1,chrono:1,combos:ex.some(e=>e.combos)});
  else{
    const C=w.cycles;
    for(let c=1;c<=C;c++)ex.forEach((e,i)=>{
      for(let r=1;r<=e.rounds;r++){
        S.push({t:'work',d:e.work,name:nm(e,i),r,R:e.rounds,c,C,combos:e.combos,n:i+1,N:ex.length,note:e.note});
        const lastR=r===e.rounds,lastE=i===ex.length-1,lastC=c===C;
        const rest=!lastR?e.rest:!lastE?w.exRest:!lastC?w.cycleRest:0;
        if(rest>0)S.push({t:'rest',d:rest,long:lastR,r,R:e.rounds});
      }
    });
  }
  if(w.cool>0)S.push({t:'cool',d:w.cool});
  return S;
}

// Un seul téléchargement et un seul décodage pour chaque extrait demandé.
const vCache=new Map();
function clip(AC,voice,id){
  const k=(voice||'f')+'/'+id;
  if(!vCache.has(k))vCache.set(k,fetch(`voice/${k}.mp3`).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()})
    .then(b=>new Promise((ok,ko)=>AC.decodeAudioData(b,ok,ko))).catch(e=>{vCache.delete(k);throw e}));
  return vCache.get(k);
}

return {store,segments,clip};
})();
