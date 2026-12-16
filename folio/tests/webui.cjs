// Independent, headless renderer test. Uses only mock records and a loopback host.
// Run with node tests/webui.cjs with Playwright and Edge installed.
const { chromium }=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=read('index.html').replace('/*STYLE*/',()=>read('studio.css'))
  .replace('/*SCRIPT*/',()=>read('excerpts.js')+'\n;\n'+read('studio.js'));
const snapshot=process.env.FOLIO_SNAPSHOTS;
const fixture = require('./fixtures.cjs')();
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--no-first-run']});
 try{
 const page=await browser.newPage({deviceScaleFactor:process.env.FOLIO_HIDPI?2:1,viewport:{width:1314,height:852},locale:'zh-CN',reducedMotion:'reduce',offline:true});
 const errors=[];
 page.on('pageerror',e=>{errors.push(String(e));console.error(e.message)});
 page.setDefaultTimeout(2300);
 await page.evaluate(state=>{
    window.chrome=window.chrome||{};
    window.outbox=[];
    let send;
    const reply=data=>setTimeout(()=>send({data}),1);
    window.chrome.webview={
      addEventListener:(key,fn)=>send=fn,
      postMessage:packet=>{
        const p=structuredClone(packet);window.outbox.push(p);
        if(p.op==='init')reply({op:'load',data:state});
        if(p.op==='put'||p.op==='prefs'||p.op==='save')reply({op:'saved'});
        if(p.op==='render')reply({op:'preview',id:p.id,text:'<h2>预览</h2><p>测试正文</p>'});
        if(p.op==='mini'){window.isMini=!window.isMini;reply({op:'mini',enabled:window.isMini})}
        if(p.op==='copy')reply({op:'copied',id:p.id,action:p.action});
      }
    };
 },fixture);
 await page.setContent(html);
 await page.waitForSelector('#cards .item');
 const shot=async name=>{if(snapshot)await page.screenshot({path:path.join(snapshot,name+'.png')})};
 const $=s=>page.locator(s),click=async s=>$(s).first().click(),key=async s=>page.keyboard.press(s);
 await page.mouse.move(1,1);await shot('journal');
 assert.equal(await $('#books .shortcut').count(),7);
 assert.equal(await $('#cards .item').count(),105);
 assert.equal(await $('#cards .item:first-child').getAttribute('data-id'),'id7');
 await click('[data-a="theme"]');await page.mouse.move(1,1);await shot('night');
 for (const [width,height] of [[1920,1060],[1366,768],[1024,660],[820,570],[720,512],[530,500],[785,575]]) {
    await page.setViewportSize({width,height});
    const bad=await page.evaluate(()=>['#mast','#library','#home','#workspace','body'].filter(s=>{const x=document.querySelector(s);return x.scrollWidth>x.clientWidth+2}));
    assert.deepEqual(bad,[],'overflow at '+width+' '+bad);
    if(width<745){
      await click('.indexToggle');
      await $('#rail').waitFor({state:'visible'});
      await key('Escape');
      assert.equal(await $('#rail').isVisible(),false);
    }
  }
  await shot('narrow');
 await click('[data-a="theme"]');
 await page.setViewportSize({width:1314,height:852});
 await click('.openCard');await page.mouse.move(1,1);await shot('editor');
 // Switching inside the editor must keep the clicked row and its neighbours in
 // place, including when the history already has more than twelve entries.
 const railOrder=()=>page.locator('.recent .indexLink').evaluateAll(rows=>rows.map(r=>r.dataset.a));
 const initialRows=await railOrder();
 assert.equal(initialRows.length,105);
 const railY=()=>page.locator('#rail').evaluate(rail=>rail.scrollTop);
 await page.locator('#rail').evaluate(rail=>rail.scrollTop=965);
 const originalY=await railY();
 assert.ok(originalY>0);
 for(const i of [26,27,28,29,26]){
   const row=page.locator('.recent .indexLink').nth(i);
   const before=await row.boundingBox();
   await row.click();
   assert.equal(await railY(),originalY);
   assert.equal((await row.boundingBox()).y,before.y);
   assert.deepEqual(await railOrder(),initialRows);
   assert.equal(await row.getAttribute('aria-current'),'true');
   assert.equal(await $('#docTitle').textContent(),await row.locator('span').textContent());
   const chosen=fixture.Drafts.find(d=>'open:'+d.Id===initialRows[i]);
   assert.equal(await $('#bodytext').inputValue(),chosen.Body);
 }
 await page.locator('.recent .indexLink').first().click();
 await key('Escape');
 assert.equal(await railY(),0);
 assert.ok(await $('.itemFolder').first().isVisible());
 await click('[data-a="grid"]');await page.mouse.move(1,1);await shot('grid');
 assert.deepEqual(errors,[]);
 console.log('Initial view assertions passed');
 const verify=async s=>$(s).first().waitFor({state:'visible'});
 const command=async a=>click('[data-a="'+a+'"]:visible');
 const count=async n=>assert.equal(await $('#cards .item').count(),n);
 const firstId=async()=>$('#cards .item:first-child').getAttribute('data-id');
 await command('list');await command('fold');
 assert.equal(await $('#books').isVisible(),false);
 await command('fold');await command('new');await verify('#bodytext');await key('Escape');await count(105);
 await $('#jot').fill('测试关键词 银杏\n第二段，保留中文和标点。');await verify('#keep');
 await key('Control+Enter');await count(106);
 const id=await firstId();assert.ok(id!=='id7');
 await click('.openCard');
 assert.equal(await $('#bodytext').inputValue(),'测试关键词 银杏\n第二段，保留中文和标点。');
 await command('title');await $('#name').fill('银杏手记');await key('Enter');
 await command('meta');await $('#cat').fill('植物');await $('#agent').fill('园艺手册');await key('Enter');
 await verify('#meta');await key('F9');
 assert.ok(await $('body.focus').count());await key('Escape');
 await key('F8');await verify('body.mini');
 await page.setViewportSize({width:357,height:297});await shot('mini');
 const dockOK=await page.evaluate(()=>{const doc=document.getElementById('dock'), t=document.getElementById('toast');return t.hidden||t.getBoundingClientRect().bottom<=doc.getBoundingClientRect().top});
 assert.ok(dockOK,'Feedback must clear the action buttons');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await key('F8');await page.setViewportSize({width:1314,height:852});
 await page.waitForSelector('body:not(.mini)');
 await key('Control+Shift+c');
 await page.waitForFunction(()=>window.outbox.some(x=>x.op==='copy'));
 await key('Escape');await count(106);
 await command('nav:recent');await count(1);
 await command('nav:prompt');
 await command('sort');await command('order:old');assert.notEqual(await firstId(),id);
 await command('nav:clip');await count(29);
 await command('nav:prompt');assert.notEqual(await firstId(),id);
 await command('sort');await command('order:new');assert.equal(await firstId(),id);
 await page.locator('.item').first().hover();
 await command('pin:'+id);assert.equal(await $('#books .shortcut').count(),8);
 await $('#books .bookLink').last().click();
 await verify('#bodytext');
 assert.equal(await $('#name').inputValue(),'银杏手记');
 await key('Control+k');await verify('#query');await $('#query').fill('园艺手册');
 await verify('#results mark');
 await $('#query').fill('海报设计');await key('ArrowDown');await key('Enter');
 await verify('#bodytext');assert.ok((await $('#bodytext').inputValue()).includes('海报设计'));
 await key('Escape');
 await verify('#query');assert.equal(await $('#query').inputValue(),'海报设计');
 await key('Escape');await page.waitForSelector('#pop',{state:'hidden'});
 assert.equal(await $('#name').inputValue(),'银杏手记');
 await key('Control+d');await verify('#bodytext');
 assert.ok((await $('#name').inputValue()).includes('副本'));
 await key('Escape');await count(107);
 const copyid=await firstId();
 await $('.item').first().hover();await command('menu:'+copyid);await command('archive:'+copyid);
 await count(106);await command('nav:archive');await count(34);
 await $('.item').first().hover();await command('menu:'+copyid);await command('delete:'+copyid);
 await command('nav:trash');await count(11);await click('.openCard');assert.equal(await $('#bodytext').isEditable(),false);
 await command('menu:'+copyid);await command('restore:'+copyid);
 await count(10);await command('nav:archive');await count(34);
 await command('nav:clip');await click('.openCard');await verify('#preview h2');
 assert.equal(await page.evaluate(()=>document.activeElement.id),'preview');
 await command('view:split');await verify('#bodytext');await verify('#preview');
 await command('primary');
 await page.waitForFunction(()=>window.outbox.some(x=>x.op==='copy'&&x.action==='rich'));
 await key('Escape');await command('nav:prompt');await verify('#jot');
 await $('#jot').fill('未提交的暂存文字');
 const last=await page.evaluate(()=>{window.finish();return window.outbox.slice(-2)});
 assert.equal(last[0].op,'prefs');assert.equal(JSON.parse(last[0].state).prompt,'未提交的暂存文字');assert.equal(last[1].op,'close');
 assert.deepEqual(errors,[]);console.log('UI: composer, creation, metadata, pin shortcut, sort, folders, search return, focus, mini, clipboard bridge, archive, recovery, Markdown, preferences and close passed');

 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
