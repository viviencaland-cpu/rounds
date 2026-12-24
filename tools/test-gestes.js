const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const studio=fs.readFileSync('studio.js','utf8');
const moves=vm.runInNewContext(studio.slice(studio.indexOf('const groups='),studio.indexOf('const library='))+'base');
const render=vm.runInNewContext(fs.readFileSync('signature.js','utf8')+';movement29');
assert.equal(moves.length,112);
let last='',html='<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Rounds · Rounds Athletes</title><style>body{background:#101114;color:#f6f5f2;--link:#efb94f;font:16px system-ui;margin:5%}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(144px,1fr));gap:8px}article{background:#1d1e22;border-radius:14px;text-align:center;padding:16px 6px;font-size:14px}.gestureSteps{display:flex}.gestureSteps>div{flex:1;min-width:0}.gestureSteps small{font-size:10px;display:block;margin-bottom:12px}img{width:100%;height:auto;display:block;margin:0 auto 12px}h2{grid-column:1/-1;color:var(--link);margin:28px 0 6px}small{letter-spacing:3px;color:var(--link)}</style><small>ROUNDS / 112 MOUVEMENTS</small><h1>Rounds Athletes</h1><main>';

const cache=fs.readFileSync('sw.js','utf8');
const files=new Set();
const figures=moves.map(({name,group},i)=>{
 const img=render(name);
 const detail=render(name,true);
 for(const [,path] of detail.matchAll(/src="([^"]+)"/g)){
  assert.ok(fs.existsSync(path)&&cache.includes(JSON.stringify(path)),path);
  files.add(path);
 }
 const file=img.match(/src="([^"]+)"/)[1];
 assert.ok(cache.includes(JSON.stringify(file)),name);
 const png=fs.readFileSync(file);
 assert.equal(png.readUInt32BE(16),320,name);
 assert.equal(png.readUInt32BE(20),320,name);
 const section=i>=100?'Muay-thaï':group;
 if(section!==last){html+='<h2>'+section+'</h2>';last=section}
 html+='<article>'+detail+name+'</article>';
 return require('node:crypto').createHash('sha256').update(png).digest('hex');
});
assert.equal(files.size,116);
assert.equal(new Set(figures).size,moves.length);
if(process.argv.includes('--preview'))fs.writeFileSync('gestes.html',html+'</main></html>');
console.log(figures.length+' illustrations distinctes disponibles hors ligne');
