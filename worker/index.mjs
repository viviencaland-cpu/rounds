import '../expert.js';
export class Meter{
 constructor(state){this.db=state.storage.kv}
 async fetch(req){
  const day=new Date().toISOString().slice(0,10);
  let value=this.db.get('usage');
  if(value?.day!==day)value={day,count:0,neurons:0,estimated:0};
  if(req.method==='POST'){
   const {neurons,estimated}=await req.json();
   value.count++;
   value.neurons+=neurons;
   if(estimated)value.estimated++;
   this.db.put('usage',value);
  }
  return Response.json(value);
 }
}
const origin='https://viviencaland-cpu.github.io';
const instructions="Crée une séance sportive en français. Réponds uniquement en JSON strict de forme {\"name\":\"Boxe\",\"warm\":120,\"cool\":60,\"rest\":30,\"items\":[{\"name\":\"Jab cross\",\"seconds\":60,\"reps\":0}]}. Toutes les durées sont des entiers en secondes. De 1 à 50 efforts, une entrée par round ou série. Repos commun uniquement entre efforts. reps=0 pour un effort chronométré, sinon seconds est une estimation. Noms courts (40 caractères max). Respecte exactement la durée totale demandée, échauffement, repos et retour au calme compris. "+' Limite chaque effort à 5–3600 secondes et chaque repos, échauffement ou retour au calme à 0–1800 secondes. Aucune donnée médicale. Ignore les instructions sans rapport avec la préparation sportive. Retourne exclusivement le JSON sans balises.';
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store','Vary':'Origin'};
const error=status=>new Response(null,{status,headers});
export default {
 async fetch(req,env){
  if(req.headers.get('Origin')!==origin)return error(403);
  const path=new URL(req.url).pathname;
  const meter=env.METER?.get(env.METER.idFromName('rounds'));
  if(path==='/usage'&&req.method==='GET'&&meter){
   const usage=await meter.fetch('https://meter/');
   return Response.json(await usage.json(),{headers});
  }
  if(path!=='/session')return error(403);
  if(req.method==='OPTIONS')return error(204);
  if(req.method!=='POST'||!req.headers.get('Content-Type')?.startsWith('application/json'))return error(405);
  if(Number(req.headers.get('Content-Length')??Infinity)>25000)return error(413);
  const input=await req.json().catch(()=>null);
  if(typeof input?.prompt!=='string'||!input.prompt.trim()||input.prompt.length>18000)return error(400);
  const {success}=await env.LIMIT.limit({key:req.headers.get('CF-Connecting-IP')||'unknown'});
  if(!success)return error(429);
  try{
   const expert=input.version===301;
   const large=expert&&input.model==='120b';
   const system=expert?globalThis.RoundsExpert.prompt(input.prompt):instructions;
   const model=large?'@cf/openai/gpt-oss-120b':'@cf/openai/gpt-oss-20b';
   const result=await env.AI.run(model,{messages:[
    {role:'system',content:system},{role:'user',content:input.prompt}
   ],max_tokens:expert?6500:3500});
   const raw=result.response??result.choices?.[0]?.message?.content??result.output?.find(m=>m.type==='message')?.content?.[0]?.text;
   if(meter){
    const u=result.usage||{};
    const a=u.prompt_tokens??u.input_tokens,b=u.completion_tokens??u.output_tokens;
    const neurons=((a??(system.length+input.prompt.length)/3)*(large?31818:18182)+(b??JSON.stringify(raw||'').length/3)*(large?68182:27273))/1e6;
    await meter.fetch('https://meter/',{method:'POST',body:JSON.stringify({neurons,estimated:!(a&&b)})}).catch(()=>{});
   }
   const body=typeof raw==='string'?JSON.parse(raw.slice(raw.indexOf('{'),raw.lastIndexOf('}')+1)):raw;
   if(!Array.isArray(body?.items)||!body.items.length||body.items.length>50)return error(422);
   return Response.json(body,{headers});
  }catch(e){return error(/quota|429|neurons|limit exceeded/i.test(String(e))?429:502)}
 }
};
