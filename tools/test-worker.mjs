import assert from 'node:assert/strict';
import worker from '../worker/index.mjs';

const origin = 'https://viviencaland-cpu.github.io';
const session = {name:'Boxe',warm:0,rest:60,cool:0,items:[{name:'Jab',seconds:180,reps:0}]};
async function post({site=origin,grant=true,prompt='Boxe',output=JSON.stringify(session)}={}){
  const body=JSON.stringify({prompt});
  const req=new Request('https://example.org/session',{method:'POST',body,headers:{
    Origin:site,'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body))
  }});
  return worker.fetch(req,{
    LIMIT:{limit:async()=>({success:grant})},
    AI:{run:async()=>({response:output})}
  });
}
assert.equal((await post({site:'https://example.org'})).status,403);
assert.equal((await post({grant:false})).status,429);
assert.equal((await post({prompt:''})).status,400);
assert.equal((await post({prompt:'x'.repeat(12001)})).status,413);
assert.equal((await post({output:'{}'})).status,422);
const res=await post();
assert.equal(res.headers.get('Access-Control-Allow-Origin'),origin);
assert.equal(res.headers.get('Cache-Control'),'no-store');
assert.deepEqual(await res.json(),session);
console.log('Worker OK');
