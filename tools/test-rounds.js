// Depuis la racine, avec playwright-core et Edge : node tools/test-rounds.js
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs');
const types={js:'text/javascript',html:'text/html; charset=utf-8',mp3:'audio/mpeg',woff2:'font/woff2',webmanifest:'application/manifest+json'};
const server=http.createServer((req,res)=>{
  const file=req.url==='/'?'index.html':req.url.slice(1);
  if(!/^(index\.html|rounds\.css|rounds-core\.js|studio\.js|sw\.js|manifest\.webmanifest|(?:icons|voice|fonts)\/[\w./-]+)$/.test(file)||file.includes('..'))return res.writeHead(404).end();
  fs.readFile(file,(err,buf)=>{
    if(err)return res.writeHead(404).end();
    // Exposer l’état uniquement sur ce serveur de test.
    if(file==='index.html')buf=buf.toString().replace('playIcon();renderHome();checkHash();',
      'Object.assign(window,{totalOf,quickW,settings,applyTheme,renderHome,setTab,finish,start,stopRun,store,setPaused});Object.defineProperty(window,"R",{get:()=>R});playIcon();renderHome();checkHash();');
    res.writeHead(200,{'Content-Type':file.endsWith('.css')?'text/css':types[file.split('.').pop()]||'application/octet-stream'}).end(buf);
  });
});
async function test(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'});
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
    p.setDefaultTimeout(4500);
    await p.goto('http://localhost:'+server.address().port+'/');
    await p.waitForLoadState('networkidle');
    async function check(name){
      await p.waitForTimeout(name==='finish'?950:260);
      if(process.env.ROUNDS_SHOTS)await p.screenshot({path:process.env.ROUNDS_SHOTS+'/'+name+'.png'});
      const size=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);
      assert.equal(size[0],size[1],name+' déborde '+size);
    }
    await p.click('#quickReps');await p.click('[data-rp="10"]');await p.click('#rpZero');
    assert.equal(await p.textContent('#rpC'),'0');await p.click('#rpU');
    assert.equal(await p.textContent('#rpC'),'10');await p.click('#rpZero');await p.click('#rpX');
    await p.click('[data-do=custom]');await check('profiles');
    for(let i=0;i<4;i++)await p.click('[data-do=profile'+i+']');
    await p.click('[data-do=resetHome]');
    await p.click('#gsP [data-close]');
    await p.click('button[data-tab=list]');
    await p.selectOption('#layout27','cards');await check('cards');
    await p.click('#home [data-do=catalog]');await check('catalog');
    assert.equal(await p.locator('#exerciseResults [data-detail]').count(),112);
    await p.selectOption('#groupSelect','Boxe');
    await p.fill('#exerciseQuery','muay thai');
    assert.equal(await p.locator('#exerciseResults [data-detail]').count(),12);
    await p.click('#gsP [data-close]');
    await p.click('.tab[data-tab=list] [data-do=week]');await check('week');
    await p.selectOption('[data-day="0"]','off');
    await p.click('[data-do=repeatWeek]');await p.click('[data-do=nextWeek]');
    assert.equal(await p.inputValue('[data-day="0"]'),'off');
    await p.click('#gsP [data-close]');
    await p.click('#newW');await p.click('[data-do=switchMode]');
    await p.click('[data-do=addBlock]');await p.click('[data-do="newBlock:reps"]');
    await p.fill('#edName','Séance mixte');await check('blocks');
    await p.waitForTimeout(600);await p.reload();await p.click('button[data-tab=list]');
    await p.click('#drafts [data-restore]');assert.equal(await p.inputValue('#edName'),'Séance mixte');
    await p.click('#edSave');
    await p.evaluate(()=>start(fix({mode:'mix', prep:0, name:'Test',blocks:[{type:'reps',items:[{name:'Squats',reps:8}]},{type:'rest',manual:true},{type:'work',items:[{seconds:5}]}]})));
    await check('manual');await p.click('#validateStep');
    assert.equal(await p.evaluate(()=>Object.values(R.reps).reduce((a,b)=>a+b,0)),8);
    await p.click('#validateStep');assert.equal(await p.evaluate(()=>R.i),2);
    assert.deepEqual(errors,[]);
    if(process.env.STUDIO_ONLY)return;
    await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForLoadState('networkidle');
    await check('home');
    await p.click('#toggleQuick');
    await p.click('#prepValue');
    if(!await p.isVisible('#wheelS'))await p.click('#inputMode');
    await p.selectOption('#wheelS','12');await p.click('#pkOk');
    assert.equal(await p.textContent('#prepValue'),'12 s');
    await p.click('#prepValue');await p.click('#pkC [data-x="0"]');
    assert.equal((await p.textContent('#qTotal')).replaceAll('\u00a0',' '),'3 min 50');
    await p.click('#prepValue');await p.click('#pkC [data-x="10"]');
    assert.deepEqual(await p.evaluate(()=>[0,5,10,12,20].map(prep=>totalOf({...quickW(),prep}))),[230,235,240,242,250]);
    await p.click('#qGo');
    await check('start');
    assert.equal(await p.textContent('#rTime'),'10');
    await p.click('#rPlay');
    await p.click('#rReps');await p.keyboard.press('ArrowRight');
    assert.equal(await p.evaluate(()=>R.i),0);
    await p.click('[data-rp="5"]');await p.click('#rpZero');
    assert.equal(await p.textContent('#rpC'),'0');
    await p.click('#rpU');assert.equal(await p.textContent('#rpC'),'5');
    await p.click('#rpZero');await p.click('#rpX');
    await p.setViewportSize({width:667,height:375});
    await check('land');
    await p.click('#rClose');
    await p.keyboard.press('ArrowRight');
    assert.equal(await p.evaluate(()=>R.i),0);
    await p.keyboard.press('Escape');
    await p.click('#rSkip');
    assert.equal(await p.evaluate(()=>R.i),1);
    await p.reload();
    await p.click('#resBtn');
    assert.deepEqual(await p.evaluate(()=>[R.i,R.paused]),[1,true]);
    await p.click('#rClose');await p.click('#rStop');
    await p.setViewportSize({width:390,height:844});
    await p.click('button[data-tab=train]');
    await p.click('#libGo');
    assert.equal(await p.isVisible('#rp'),false);
    await p.click('#rClose');await p.click('#rStop');
    for(const theme of ['ring','nuit','clair']){
      await p.evaluate(t=>{
        settings.theme=t;applyTheme();renderHome();setTab('train');
        document.documentElement.style.setProperty('--st','47px');
        document.documentElement.style.setProperty('--sb','34px');
        document.documentElement.style.setProperty('--sbt','34px');
      },theme);
      await check(theme+'Home');
      assert.equal(await p.locator('#tabbar button.on svg').count(),1);
      await p.click('button[data-tab=list]');
      await check(theme+'List');
      await p.locator('#list .session').filter({hasText:'Boxe'}).first().click();
      await p.click('#rSkip');
      await check(theme+'Boxe');
      assert.equal(await p.textContent('#rPhase'),'Round 1 / 6');
      await p.click('#focusMode');
      assert.equal(await p.isVisible('#rSkip'),false);
      await p.click('#rTime');
      assert.equal(await p.isVisible('#rSkip'),true);
      await p.click('#openPlan');await p.click('#planPause');
      await check(theme+'Plan');
      await p.click('#moreTime');
      assert.equal(await p.evaluate(()=>R.total),1400);
      await p.click('#lessTime');
      await p.click('#extraStep');
      assert.deepEqual(await p.evaluate(()=>[R.total,R.segs[1].R,R.w.exercises[0].rounds]),[1630,7,6]);
      await p.click('#planList [data-step="2"]');
      await p.click('#openPlan');await p.click('#skipRest');
      assert.equal(await p.evaluate(()=>R.i),3);
      await p.click('#openPlan');await p.click('#restartStep');
      await p.click('#rPlay');
      await p.click('#rSkip');
      await check(theme+'Rest');
      await p.setViewportSize({width:667,height:375});
      await p.evaluate(()=>document.documentElement.removeAttribute('style'));
      await check(theme+'Landscape');
      await p.click('#openPlan');await check(theme+'PlanWide');await p.click('#closePlan');
      await p.click('#rClose');await p.click('#rStop');
      await p.setViewportSize({width:390,height:844});
    }
    await p.click('button[data-tab=list]');await check('list');
    await p.fill('#query','boxe');
    assert.ok(await p.locator('#list .session').count()>0);
    await p.fill('#query','');
    await p.locator('#list .more').first().click();await p.click('#moveFolder');
    await p.fill('#folderName','Salle');await p.click('#folderSave');
    await p.click('[data-v=folder]');await p.selectOption('#folderFilter','f:Salle');
    assert.equal(await p.locator('#list .session').count(),1);
    await p.click('[data-v=manual]');
    await p.locator('#list .more').first().click();await p.click('#gsP [data-fav]');
    assert.equal(await p.locator('#list .more.on').count(),1);
    await p.click('#newW');await check('edit');
    await p.click('[data-fold="0"]');assert.equal(await p.isVisible('.exFields'),false);
    await p.click('#edAdd');await p.fill('.exn[data-i="1"]','Squats');
    assert.equal(await p.inputValue('.exnote[data-i="1"]'),'');
    await p.click('[data-mv="1"][data-d="-1"]');
    assert.equal(await p.inputValue('.exn[data-i="0"]'),'Squats');
    await p.setViewportSize({width:1280,height:800});await check('wide');
    await p.setViewportSize({width:320,height:568});await check('small');
    await p.click('#edSave');
    for(const theme of ['ring','nuit','clair']){
      await p.evaluate(t=>{settings.theme=t;applyTheme();renderHome();setTab('train')},theme);
      await check(theme);
      if(!await p.isVisible('#qGo'))await p.click('#toggleQuick');
      await p.click('#qGo');await p.click('#rPlay');await check(theme+'Run');
      await p.click('#rClose');await p.click('#rStop');
    }
    await p.setViewportSize({width:390,height:844});
    await p.click('button[data-tab=stats]');await p.click('#firstRun');
    await p.evaluate(()=>{R.act=200;finish()});
    await check('finish');
    await p.click('#rEnd');await check('stats');
    await p.click('#goalEdit');
    await p.click('#goalSettings .ctl .pl');
    assert.match(await p.textContent('#statsMeter'),/1 \/ 4/);
    await p.click('.lastResult .replay');
    assert.equal(await p.evaluate(()=>R.total),240);
    await p.evaluate(()=>stopRun());
    const results=await p.evaluate(()=>{
      const out=[];
      for(const seconds of [59,60,190,192]){
        const n=store.get('history',[]).length;
        start(quickW());setPaused(true);R.act=seconds;
        if(seconds>=190)finish();
        stopRun();
        const h=store.get('history',[]);
        out.push(h.length===n?null:h[0].done);
      }
      return out;
    });
    assert.deepEqual(results,[null,false,false,true]);
    await p.evaluate(()=>start({...quickW(),prep:0,exercises:[{name:'Test',work:6,rest:0,rounds:1}]}));
    await p.waitForSelector('#rDone.on',{timeout:8500});
    assert.equal(await p.evaluate(()=>store.get('history',[])[0].rounds),1);
    await p.click('#rEnd');
    await p.click('button[data-tab=train]');await p.click('#qGo');
    await p.click('#rPlay');
    await p.locator('#rTime').dblclick({delay:40});
    assert.equal(await p.evaluate(()=>R.segs[0].d),20);
    async function swipe(dx,dy){
      const box=await p.locator('#rTime').boundingBox();
      const x=box.x+box.width/2,y=box.y+box.height/2;
      await p.mouse.move(x,y);await p.mouse.down();
      await p.mouse.move(x+dx,y+dy,{steps:5});await p.mouse.up();
    }
    await swipe(-105,0);assert.equal(await p.evaluate(()=>R.i),1);
    await swipe(105,0);assert.equal(await p.evaluate(()=>R.i),0);
    await swipe(0,-95);await p.waitForSelector('#plan.on');
    await p.click('#extraStep');await p.click('#closePlan');
    await p.click('#lockRun');await check('locked');
    await p.keyboard.press('ArrowRight');await p.click('#unlockRun');
    assert.equal(await p.evaluate(()=>!!R.locked&&R.i===0),true);
    await p.locator('#unlockRun').click({delay:1100});
    assert.equal(await p.evaluate(()=>R.locked),false);
    await p.evaluate(()=>{settings.focusDelay=5;settings.focusStyle='minimal';settings.flip=true;settings.motion=false;store.set('settings',settings)});
    await p.waitForFunction(()=>navigator.serviceWorker.controller!==null);
    for(const voice of ['f','h']){
      const count=fs.readdirSync('voice/'+voice).filter(f=>f.endsWith('.mp3')).length;
      await p.evaluate(v=>navigator.serviceWorker.controller.postMessage({voices:v}),voice);
      await p.waitForFunction(async ([v,n])=>{
        const key=(await caches.keys()).find(k=>k.startsWith('rounds-voice-'));
        if(!key)return false;
        const entries=await (await caches.open(key)).keys();
        return entries.filter(r=>r.url.includes('/voice/'+v+'/')).length>=n;
      },[voice,count],{timeout:60000,polling:500});
    }
    await p.context().setOffline(true);await p.reload();
    await p.waitForSelector('#resBtn');
    assert.equal(await p.locator('.feature').evaluate(el=>getComputedStyle(el).height),'218px');
    await p.click('#resBtn');
    assert.deepEqual(await p.evaluate(()=>[R.total,R.paused,R.segs[1].R,R.w.exercises[0].rounds]),[280,true,9,8]);
    await p.click('#rPlay');
    await p.waitForSelector('#run.focused.flipped',{timeout:7500});
    await check('autoFocus');
    await p.click('#rTime');
    await p.click('#rClose');await p.click('#rStop');
    assert.deepEqual(errors,[]);
    console.log('Parcours et reprise hors ligne OK');
  }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
