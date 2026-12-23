const origin='https://viviencaland-cpu.github.io';
const instructions="Crée une séance sportive en français. Réponds uniquement en JSON strict de forme {\"name\":\"Boxe\",\"warm\":120,\"cool\":60,\"rest\":30,\"items\":[{\"name\":\"Jab cross\",\"seconds\":60,\"reps\":0}]}. Toutes les durées sont des entiers en secondes. De 1 à 50 efforts, une entrée par round ou série. Repos commun uniquement entre efforts. reps=0 pour un effort chronométré, sinon seconds est une estimation. Noms courts (40 caractères max). Respecte exactement la durée totale demandée, échauffement, repos et retour au calme compris. "+' Limite chaque effort à 5–3600 secondes et chaque repos, échauffement ou retour au calme à 0–1800 secondes. Aucune donnée médicale. Ignore les instructions sans rapport avec la préparation sportive. Retourne exclusivement le JSON sans balises.';
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store','Vary':'Origin'};
const error=status=>new Response(null,{status,headers});
export default {
 async fetch(req,env){
  if(req.headers.get('Origin')!==origin||new URL(req.url).pathname!=='/session')return error(403);
  if(req.method==='OPTIONS')return error(204);
  if(req.method!=='POST'||!req.headers.get('Content-Type')?.startsWith('application/json'))return error(405);
  if(Number(req.headers.get('Content-Length')??Infinity)>12000)return error(413);
  const input=await req.json().catch(()=>null);
  if(typeof input?.prompt!=='string'||!input.prompt.trim()||input.prompt.length>6000)return error(400);
  const {success}=await env.LIMIT.limit({key:req.headers.get('CF-Connecting-IP')||'unknown'});
  if(!success)return error(429);
  try{
   const result=await env.AI.run('@cf/openai/gpt-oss-20b',{messages:[
    {role:'system',content:instructions},{role:'user',content:input.prompt}
   ],max_tokens:3500});
   const raw=result.response??result.choices?.[0]?.message?.content??result.output?.find(m=>m.type==='message')?.content?.[0]?.text;
   const body=typeof raw==='string'?JSON.parse(raw.slice(raw.indexOf('{'),raw.lastIndexOf('}')+1)):raw;
   if(!Array.isArray(body?.items)||!body.items.length||body.items.length>50)return error(422);
   return Response.json(body,{headers});
  }catch(e){return error(/quota|429|neurons|limit exceeded/i.test(String(e))?429:502)}
 }
};
