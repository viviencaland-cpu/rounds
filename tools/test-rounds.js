// Depuis la racine, avec playwright-core et Edge : node tools/test-rounds.js
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs');
const types={js:'text/javascript',html:'text/html; charset=utf-8',mp3:'audio/mpeg',woff2:'font/woff2',webmanifest:'application/manifest+json'};
const server=http.createServer((req,res)=>{
  const file=req.url==='/'?'index.html':req.url.slice(1);
  if(!/^(index\.html|rounds\.css|rounds-core\.js|studio\.js|training\.js|expert\.js|creator\.js|coach\.js|signature\.js|round\.js|wheel\.js|sw\.js|manifest\.webmanifest|(?:icons|voice|fonts)\/[\w./-]+)$/.test(file)||file.includes('..'))return res.writeHead(404).end();
  fs.readFile(file,(err,buf)=>{
    if(err)return res.writeHead(404).end();
    if(file==='coach.js')buf=buf.toString().replace('async function generateAI(prompt){',`async function generateAI(prompt){
      const requests=window.requests??=[];requests.push(prompt);
      if(requests.length===1)throw Error('429');
      if(requests.length===2)return '{}';
      return JSON.stringify({name:'Test IA',warm:60,cool:60,rest:30,items:[{name:'Jab',seconds:60,reps:0,combo:'Jab → Cross',tips:['Pivote','Garde haute'],intensity:70},{name:'Genoux',seconds:60,reps:0,combo:'Genou → Pivot',tips:['Souffle','Garde haute'],intensity:80}]});
    `);
    // Exposer l’état uniquement sur ce serveur de test.
    if(file==='index.html')buf=buf.toString().replace('playIcon();renderHome();checkHash();',
      'Object.assign(window,{say,hush,comboParts,pronounce,CLIP,vnorm,totalOf,quickW,settings,applyTheme,renderHome,setTab,finish,start,stopRun,store,setPaused});Object.defineProperty(window,"R",{get:()=>R});playIcon();renderHome();checkHash();');
    res.writeHead(200,{'Content-Type':file.endsWith('.css')?'text/css':types[file.split('.').pop()]||'application/octet-stream'}).end(buf);
  });
});
// Appuie sur le nom d’un bouton du cadran : le milieu de son rectangle tombe au bord du secteur.
async function wheelKey(p,key){
  const b=p.locator('#wheel [data-key='+key+']');
  await p.waitForFunction(()=>!document.querySelector('#wheel.wIntro'));
  await b.click({position:await b.evaluate(g=>{
    const r=g.getBoundingClientRect(),t=g.querySelector('text').getBoundingClientRect();
    return {x:t.x+t.width/2-r.x,y:t.y+t.height/2-r.y};
  })});
}
async function test(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'});
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
    p.setDefaultTimeout(9000);
    await p.goto('http://localhost:'+server.address().port+'/');
    await p.waitForLoadState('networkidle');
    async function check(name){
      await p.waitForTimeout(name==='finish'?950:260);
      if(process.env.ROUNDS_SHOTS)await p.screenshot({path:process.env.ROUNDS_SHOTS+'/'+name+'.png'});
      const size=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);
      assert.equal(size[0],size[1],name+' déborde '+size);
    }
    // PART=home et STUDIO_ONLY=1 couvrent chacun une moitié : à lancer en parallèle.
    if(process.env.PART!=='home'){
    if(!process.env.COACH_ONLY){
    await p.click('button[data-tab=set]');await check('settings29');
    await p.click('#prefs29 details:nth-of-type(4) summary');
    await p.waitForSelector('#voice297');
    assert.deepEqual(await p.evaluate(()=>comboParts('Jab → cross, low kick droit !')),['Jab','cross','low kick droit']);
    assert.equal(await p.evaluate(()=>pronounce('Jab, low kick droit')),'djab, lo kik droit');
    assert.ok(await p.evaluate(()=>['Jab gauche','Low kick droit','Genou gauche','Coude droit','Teep','High kick'].every(x=>CLIP[vnorm(x)])));
    for(const theme of ['ring','clair','nuit']){
      await p.evaluate(t=>{settings.theme=t;applyTheme();renderHome()},theme);
      await p.locator('#beat297').evaluate(e=>e.scrollIntoView({block:'center'}));await check('coach297-'+theme);
    }
    await p.click('[data-profile297="2"]');
    await p.waitForFunction(()=>document.querySelector('#result297').textContent==='Extrait terminé',null,{timeout:15000});
    assert.deepEqual(await p.evaluate(()=>[settings.pace,settings.beat,settings.coach]),[1.1,3,'h']);
    await p.click('[data-profile297="1"]');await p.click('#stop297');
    await p.evaluate(()=>{settings.theme='ring';applyTheme();renderHome()});
    await p.click('#prefs29 details:nth-of-type(4) summary');
    await p.click('#prefs29 details:first-of-type summary');
    await p.selectOption('#clock29','circle');await check('preview29');
    for(const theme of ['ring','clair','nuit']){
      for(const clock of ['classic','circle','minimal']){
        await p.evaluate(([t,c])=>{settings.theme=t;settings.clock29=c;applyTheme();start({name:'Muay-thaï',prep:0,exercises:[{name:'Jab · Cross · Low kick',work:180,rest:60,rounds:8}]});R.start-=24000},[theme,clock]);
        await check(theme+'-'+clock);
        assert.equal(await p.isVisible('.dial svg'),clock==='circle');
        await p.evaluate(()=>stopRun());
      }
    }
    await p.evaluate(()=>{settings.gloves=true;start({name:'Test gants',prep:0,exercises:[{work:60}]})});
    await p.locator('#rTime').click({delay:800});assert.ok(await p.evaluate(()=>R.paused));
    await p.waitForTimeout(500);await p.locator('#rTime').dblclick({delay:50});
    assert.ok(await p.evaluate(()=>!R.paused));await p.evaluate(()=>{settings.gloves=false;stopRun()});
    await p.evaluate(()=>{settings.gloves=true;settings.clock29='minimal';start({name:'Chrono libre',mode:'chrono',prep:0})});
    assert.ok(await p.isVisible('#rSkip'));await p.evaluate(()=>{settings.gloves=false;stopRun()});
    await p.evaluate(()=>{settings.theme='ring';settings.clock29='auto';applyTheme();renderHome();setTab('train')});
    }
    await p.click('#generate28');
    const rc=a=>p.click('#rc [data-rc="'+a+'"]');
    await rc('example0');await rc('cloudAI');await rc('sendAI');
    assert.match(await p.textContent('#rcError'),/Limite/);
    await rc('sendAI');assert.match(await p.textContent('#rcError'),/invalide/);
    await rc('sendAI');await check('cloudAI');assert.equal(await p.locator('#rc .rcLine.work').count(),2);
    await rc('revise');await p.fill('#aiWish','Garde les exercices');await rc('sendAI');
    assert.match(await p.evaluate(()=>requests.at(-1)),/Genoux/);await rc('home');
    for(const theme of ['ring','clair','nuit']){
      await p.evaluate(t=>{settings.theme=t;applyTheme()},theme);await check('coach-'+theme);
      await rc('example0');await rc('interpret');await check('suggestion-'+theme);
      assert.match(await p.textContent('#rc'),/Low kick/);assert.match(await p.textContent('#rc'),/genou/);
      await rc('home');
    }
    await rc('example4');await rc('interpret');assert.match(await p.textContent('#rc'),/Abdominaux|Crunchs/);await rc('home');
    await rc('example1');await rc('interpret');assert.equal(await p.locator('#rc .rcLine.work').count(),5);
    assert.equal(await p.locator('#rc .rcLine.rest').count(),4);await rc('home');
    await rc('example2');await rc('interpret');assert.equal(await p.locator('#rc .rcLine.work').count(),5);
    assert.match(await p.textContent('#rc'),/× 20/);await rc('home');
    await rc('example3');await rc('interpret');assert.doesNotMatch(await p.textContent('#rc'),/Burpees|Jumping/);
    await p.click('#rcTune summary');await p.fill('#command','Ajoute deux rounds');await rc('apply');assert.match(await p.textContent('#rc'),/15 efforts/);await rc('home');
    await rc('import');await p.fill('#paste298','{"exercises":[{"name":"Squat","work":-1}]}');await rc('parse');assert.ok(await p.isVisible('#rcError'));await p.fill('#paste298','Squats 40 s\\nRepos 20 s\\nPompes 30 s');await rc('parse');await check('import298');
    await rc('import');await rc('menu');await p.click('#gw [data-rc=start]');
    await rc('step1');await check('discipline');await rc('sport1');await rc('mins60');await rc('step3');await check('guide298');await rc('step4');await p.locator('[data-arg=remember]').evaluate(x=>x.click());await rc('generate');
    await rc('edit');await p.click('#guide28');
    await p.selectOption('#art28','Muay-thaï');await check('coach');
    await p.fill('#custom28','Jab, low kick');await p.click('#save28');
    await p.click('#edSave');
    await p.evaluate(()=>start(store.get('workouts',[]).find(w=>w.guide)));
    assert.equal(await p.evaluate(()=>R.total),3600);
    await p.click('#rSkip');await p.waitForSelector('#run.cmb',{timeout:12000});
    assert.match(await p.textContent('#rComboT'),/low kick/i);
    await p.click('#rClose');await p.click('#rStop');await p.click('button[data-tab=train]');
    if(process.env.COACH_ONLY){assert.deepEqual(errors,[]);console.log('Coach OK');return}
    await wheelKey(p,'reps');await p.click('#series28 summary');
    await p.selectOption('#side28','Gauche');await p.click('[data-rp="5"]');await p.click('#endSet28');
    await check('series');assert.match(await p.textContent('#past28'),/5 Gauche/);
    await p.click('#rpZero');await p.click('#rpX');
    await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForLoadState('networkidle');
    await wheelKey(p,'reps');await p.click('[data-rp="10"]');await p.click('#rpZero');
    assert.equal(await p.textContent('#rpC'),'0');await p.click('#rpU');
    assert.equal(await p.textContent('#rpC'),'10');await p.click('#rpZero');await p.click('#rpX');
    await p.click('[data-do=custom]');await check('profiles');
    for(let i=0;i<4;i++)await p.click('[data-do=profile'+i+']');
    await p.click('[data-do=resetHome]');
    await p.click('#gsP [data-close]');
    await p.click('button[data-tab=list]');
    await p.click('#filters');await p.selectOption('#layout27','cards');await p.click('#filters');await check('cards');
    await p.click('#home [data-do=catalog]');await check('catalog');
    assert.equal(await p.locator('#exerciseResults [data-detail]').count(),112);
    assert.equal(await p.locator('#exerciseResults .figure').count(),112);
    await p.click('[data-detail="0"]');await p.click('#fav29');await check('move29');
    await p.click('[data-do=catalogBack]');await p.check('#showStar29');
    assert.equal(await p.locator('#exerciseResults [data-detail]').count(),1);
    await p.uncheck('#showStar29');await p.selectOption('#groupSelect','Boxe');
    await p.fill('#exerciseQuery','muay thai');
    assert.equal(await p.locator('#exerciseResults [data-detail]').count(),12);
    await p.click('#gsP [data-close]');
    await p.click('.tab[data-tab=list] [data-do=week]');await check('week');
    await p.selectOption('[data-day="0"]','off');
    await p.click('[data-do=repeatWeek]');await p.click('[data-do=nextWeek]');
    assert.equal(await p.inputValue('[data-day="0"]'),'off');
    await p.click('#gsP [data-close]');
    await p.click('#newW');await p.click('[data-rc=manual]');await p.click('[data-do=switchMode]');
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
    if(process.env.STUDIO_ONLY){console.log('Coach et bibliothèque OK');return}
    }
    await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForLoadState('networkidle');
    await check('home');
    // Le bouton Round s'ouvre quels que soient les raccourcis choisis, même sans Tabata ni Chrono.
    for(const keys of [['reps','new','random'],['chrono','rest','week'],['tabata','emom','amrap']]){
      await p.evaluate(k=>store.set('studio',{wheel42:true,keys:k}),keys);await p.reload();await p.waitForLoadState('networkidle');
      await p.click('#roundGo');assert.equal(await p.isVisible('#roundPanel'),true,'Round avec '+keys);
      await p.click('#roundGo');assert.equal(await p.isVisible('#roundPanel'),false);
    }
    await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForLoadState('networkidle');
    // Les répétitions s'ajoutent dans tous les chronos, y compris avec les gants et en style Minimal.
    for(const [gloves,clock29] of [[true,'auto'],[false,'minimal'],[true,'minimal']])for(const mode of ['chrono','int']){
      await p.evaluate(([g,c,m])=>{Object.assign(settings,{gloves:g,clock29:c});start({mode:m,prep:0,exercises:[{name:'Pompes',work:60}]})},[gloves,clock29,mode]);
      await p.click('#rReps');await p.click('[data-rp="5"]');
      assert.equal(await p.evaluate(()=>Object.values(R.reps)[0]),5,'répétitions '+[gloves,clock29,mode]);
      await p.evaluate(()=>stopRun());
    }
    await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForLoadState('networkidle');
    // Chrono libre : 10 s de préparation, qui ne comptent pas dans la durée. Les anciens réglages plus courts remontent à 10 s.
    await p.evaluate(()=>{const w=store.get('workouts',[]);w.find(x=>x.name==='Chrono libre').prep=5;store.set('workouts',w);store.set('prep43',0);store.set('quick',{prep:0})});
    await p.reload();await p.waitForLoadState('networkidle');
    assert.deepEqual(await p.evaluate(()=>[store.get('workouts',[]).find(x=>x.name==='Chrono libre').prep,quickW().prep]),[10,10]);
    await wheelKey(p,'chrono');
    assert.deepEqual(await p.evaluate(()=>R.segs.map(s=>s.t+(isFinite(s.d)?s.d:''))),['prep10','work']);
    assert.equal(await p.getAttribute('#rPrev','aria-label'),'Précédent');
    await p.evaluate(()=>{R.start-=10000;R.runAt-=10000});
    await p.waitForFunction(()=>R.i===1);assert.equal(await p.getAttribute('#rPrev','aria-label'),'Noter un tour');
    await p.evaluate(()=>{R.start-=300000;R.runAt-=300000});await p.click('#rSkip');
    assert.match(await p.textContent('#rDoneTxt'),/^Chrono libre · 5:0[0-3]$/);
    await p.evaluate(()=>{stopRun();localStorage.clear()});await p.reload();await p.waitForLoadState('networkidle');
    // Onglet Round : réglages simples, puis récupération propre à chaque exercice.
    await p.click('#roundGo');await check('round');
    await p.click('[data-k="exercises.0.work"]');await p.click('#pkC [data-x="120"]');
    await p.click('[data-k="exercises.0.rounds"]');await p.click('#pkC [data-x="2"]');
    await p.click('[data-rd=add]');await p.keyboard.type('Pompes');
    await p.click('[data-k="exercises.1.rest"]');await p.click('#pkC [data-x="15"]');
    await check('roundPlus');await p.click('[data-rd=go]');
    assert.deepEqual(await p.evaluate(()=>R.segs.map(s=>s.d)),[10,120,60,120,60,120,15,120]);
    await p.click('#rClose');await p.click('#rStop');await p.click('button[data-tab=train]');
    await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForLoadState('networkidle');
    await wheelKey(p,'tabata');
    assert.equal(await p.isVisible('#roundPanel'),false);
    await p.click('#prepValue');
    if(!await p.isVisible('#wheelS'))await p.click('#inputMode');
    await p.selectOption('#wheelS','12');await p.click('#pkOk');
    assert.equal(await p.textContent('#prepValue'),'12 s');
    // Tabata garde au moins 10 s de préparation, avec les raccourcis comme avec les roulettes.
    await p.click('#prepValue');assert.equal(await p.locator('#pkC [data-x="0"],#pkC [data-x="5"]').count(),0);
    if(!await p.isVisible('#wheelS'))await p.click('#inputMode');
    await p.selectOption('#wheelS','5');await p.click('#pkOk');assert.equal(await p.textContent('#prepValue'),'10 s');
    assert.equal((await p.textContent('#qTotal')).replaceAll('\u00a0',' '),'4 min');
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
    // Le cadran remplace les anciens raccourcis une seule fois, puis garde les choix faits dans Personnaliser.
    const wheelKeys=()=>p.$$eval('#wheel [data-key]',a=>a.map(x=>x.dataset.key));
    await p.evaluate(()=>store.set('studio',{keys:['new','emom','week'],hidden:['keys'],modules:['main','fav','keys']}));
    await p.reload();await p.waitForLoadState('networkidle');assert.deepEqual(await wheelKeys(),['tabata','chrono','reps']);
    assert.equal(await p.evaluate(()=>document.querySelector('#homeModules').firstElementChild.dataset.module),'keys');
    await p.click('[data-do=custom]');await p.click('#gsP details summary');await p.selectOption('#key0','emom');
    await p.click('#gsP [data-close]');await p.reload();await p.waitForLoadState('networkidle');
    assert.deepEqual(await wheelKeys(),['emom','chrono','reps']);
    await wheelKey(p,'chrono');
    assert.equal(await p.isVisible('#rp'),false);
    await p.click('#rClose');await p.click('#rStop');
    await p.evaluate(()=>store.set('studio',{...store.get('studio'),keys:['tabata','chrono','reps']}));
    await p.reload();await p.waitForLoadState('networkidle');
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
    await p.click('#newW');await p.click('[data-rc=manual]');await check('edit');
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
      if(!await p.isVisible('#qGo'))await wheelKey(p,'tabata');
      await p.click('#qGo');await p.click('#rPlay');await check(theme+'Run');
      await p.click('#rClose');await p.click('#rStop');
    }
    await p.setViewportSize({width:390,height:844});
    await p.click('button[data-tab=stats]');await p.click('#firstRun');
    await p.evaluate(()=>{R.act=200;finish()});
    await check('finish');
    await p.fill('#extra28 textarea','Bonne séance');
    assert.equal(await p.evaluate(()=>store.get('history',[])[0].note),'Bonne séance');
    await p.evaluate(()=>{
      Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});
      Object.defineProperty(navigator,'share',{configurable:true,value:async ({files})=>{window.card=files[0]}});
    });
    await p.click('#image28');await p.waitForFunction(()=>window.card?.size>1000);
    assert.equal(await p.evaluate(()=>window.card.type),'image/png');
    await p.click('#export29 summary');
    for(const h of [1080,1920,1350]){
      await p.selectOption('#size29',String(h));await p.evaluate(()=>window.card=null);
      await p.click('#image28');await p.waitForFunction(()=>window.card?.size>1000);
      assert.deepEqual(await p.evaluate(async()=>{const b=await createImageBitmap(window.card);return [b.width,b.height]}),[1080,h]);
    }
    await p.evaluate(()=>{delete navigator.share;Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>false})});
    const download=p.waitForEvent('download',{timeout:15000});await p.click('#image28');
    assert.equal((await download).suggestedFilename(),'Rounds.png');
    await p.click('#plan28');await p.click('#confirm28');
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
    await p.evaluate(()=>caches.match('voice/f/'+CLIP['low kick droit']+'.mp3').then(r=>{if(!r?.ok)throw Error('Piste de combat absente du cache')}));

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
