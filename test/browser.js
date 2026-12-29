'use strict';
// Optional integration suite. The browser gets a fresh, offline context.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const {F}=require('../study/lib'),Log=require('../src/log');
const root=path.resolve(__dirname,'..'),snap=process.env.SNAPSHOT_DIR;
const edge='/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge';
const executablePath=process.env.BROWSER_BIN||(fs.existsSync(edge)?edge:undefined);
async function main(){
  const b=await chromium.launch({executablePath,headless:true,chromiumSandbox:true});
  try{
    const p=await b.newPage({offline:true,acceptDownloads:true,reducedMotion:'no-preference',viewport:{width:1360,height:900}});
    p.setDefaultTimeout(4500);
    const errors=[],external=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',x=>{if(x.type()==='error')errors.push(x.text())});
    p.on('request',r=>{if(!/^(blob:|file:|data:)/.test(r.url()))external.push(r.url())});
    const click=id=>p.click('#'+id),txt=id=>p.innerText('#'+id);
    const eq=async(id,s)=>assert.equal(await txt(id),s,id);
    const choose=(name,val)=>p.click('[data-'+name+'="'+val+'"]');
    async function save(id){
      const [f]=await Promise.all([p.waitForEvent('download'),click(id)]);
      return fs.readFileSync(await f.path(),'utf8');
    }
    async function setRange(id,value){
      await p.locator('#'+id).evaluate((x,v)=>{x.value=v;x.dispatchEvent(new Event('input',{bubbles:true}))},String(value));
    }
    async function at(width,height=844){
      await p.setViewportSize({width,height});await p.waitForTimeout(70);
    }
    async function inspect(name){
      await p.evaluate(()=>document.fonts.ready);await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(90);
      const checks=await p.evaluate(()=>{
        const over=[...document.querySelectorAll('main,body,header,section,nav,table,footer,button,.row,.choices,.twins,td,th,.controls,.clockset')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>e.id||e.className||e.tagName);
        const count=['left','right'].map(id=>{
          const c=document.getElementById(id),a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let ink=0;
          for(let j=3;j<a.length;j+=16)if(a[j]>100)ink++;
          return ink;
        });
        return {over,px:document.documentElement.scrollWidth-innerWidth,count};
      });
      assert.deepEqual(checks.over,[],(name||'viewport')+' '+p.viewportSize().width+' '+checks.over);assert.ok(checks.px<=1,name);assert.ok(checks.count.every(n=>n>300),name);
      if(name&&snap){fs.mkdirSync(snap,{recursive:true});await p.screenshot({path:path.join(snap,name+'.png'),fullPage:true})}
    }
    await p.goto(pathToFileURL(path.join(root,'index.html')).href);
    const widths=[320,350,360,375,390,412,480,550,600,611,690,768,850,870,871,900,960,1024,1100,1240,1360,1440,1680]
    const f=F.run(F.sample('holdout',73),'trainer',{heel:70})
    assert.deepEqual(errors,[])
    await eq('clock','600 ms');await eq('playWord','Play')
    await eq('cN',String(f.count));await eq('cA',f.area.toFixed(1))
    const inspectWidths=async()=>{for(const width of widths){await at(width);await inspect()}}
    await inspect('desktop')
    await at(390);await inspect('mobile')
    await inspectWidths()
    await at(1360,900)
    await p.hover('#play')
    await click('play');await p.waitForTimeout(250);await eq('playWord','Pause');await click('play')
    const paused=await txt('clock')
    await p.waitForTimeout(90);await eq('clock',paused)
    await p.emulateMedia({reducedMotion:'reduce'})
    await choose('ms','0');await click('play');await p.waitForTimeout(120);await eq('clock','000 ms')
    await p.waitForTimeout(510);await eq('clock','050 ms');await click('play')
    await p.focus('#slider');await p.keyboard.press('ArrowRight');await eq('clock','055 ms')
    await choose('ms','80');await eq('clock','080 ms')
    await choose('ms','end');await eq('clock','600 ms')
    await p.focus('#play');await p.keyboard.press('Tab')
    assert.equal(await p.evaluate(()=>document.activeElement.id),'slider')
    await click('exception');await eq('cN','35');await eq('cA','258.2')
    await eq('bN','36');await eq('bA','250.9')
    await click('exception');await eq('cN',String(f.count))
    await choose('shoe','flat')
    assert.equal(await p.inputValue('#case'),'73')
    await click('reset');assert.equal(await p.inputValue('#case'),'105')
    await click('exception');await eq('cN','31')
    await choose('arm','edge');await setRange('groove',-24)
    await p.click('#advanced summary');await p.selectOption('#steer','zero')
    for(const k of ['N','A','H','O'])await eq('b'+k,await txt('c'+k))
    await setRange('fraction',0);await setRange('gap',90)
    await p.selectOption('#source','toe');await click('misses')
    await p.selectOption('#steer','reverse');await click('restore')
    await choose('arm','both')
    await p.fill('#case','512');await p.press('#case','Enter')
    await setRange('heel',85);await setRange('toe',100)
    const a=F.run(F.sample('holdout',512),'flat',{heel:85,radius:8,groove:-24})
    await eq('cN',String(a.count));await eq('cH',a.high.toFixed(1))
    const csv=(await save('export')).trim().split('\n')
    assert.equal(csv.length,1+F.sample('holdout',512).n*2)
    assert.match(csv.at(-1),/^simulation,flat,512,B,85,100,8,-24,/)
    await click('next');assert.equal(await p.inputValue('#case'),'1')
    await p.fill('#case','999');await p.press('#case','Enter')
    assert.equal(await p.inputValue('#case'),'1')
    await choose('result','trainer');await p.selectOption('#phase','stress')
    assert.match(await txt('mixture'),/132 of 192/)
    await click('sample');await click('demo')
    assert.match(await txt('bands'),/234\.3125/)
    assert.match(await txt('log'),/4 complete pairs/)
    const measured=await save('cardCSV'),spots=await save('spotsCSV')
    assert.equal(spots.trim().split('\n').length,6)
    assert.match(measured,/synthetic,100,360,148,0\.5,5,234\.3125,318/)
    await setRange('dark',100)
    assert.equal(await p.textContent('#bands .chosen td'),'4')
    await setRange('minarea',3.5);await click('sample')
    await inspect('alternate')
    await click('language');await eq('playWord','播放')
    assert.match(await txt('log'),/合成演示 · 运动鞋 \/ 后跟速度/)
    await inspect('desktop-zh')
    await at(375);await inspect('mobile-zh')
    await inspectWidths()
    await at(1320)
    await click('corners')
    const image=p.locator('#original')
    await image.scrollIntoViewIfNeeded()
    const rect=await image.boundingBox()
    for(const [u,v] of [[.01,.01],[.99,.01],[.99,.99],[.01,.99]])await p.mouse.click(rect.x+u*rect.width,rect.y+v*rect.height)
    assert.ok(await p.isVisible('#measurement'));await click('undo')
    assert.ok(!await p.isVisible('#measurement'));await p.click('#coords summary')
    await p.fill('#points','0,0 400,1440 400,0 0,1440');await click('rectify')
    assert.match(await txt('photoError'),/四个角/)
    await p.fill('#points','0,0 400,0 400,1440 0,1440');await click('rectify')
    assert.equal(await p.textContent('#bands .chosen td'),'5')
    const png=await p.evaluate(()=>document.querySelector('#mask').toDataURL().split(',')[1])
    await p.setInputFiles('#photo',{name:'card.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')})
    await p.waitForFunction(()=>document.getElementById('photoName').textContent.includes('本地照片'))
    assert.ok(await p.isVisible('#measurement'))
    await p.setInputFiles('#photo',{name:'bad.png',mimeType:'image/png',buffer:Buffer.from('invalid')})
    await p.waitForFunction(()=>document.getElementById('photoError').textContent.includes('无法读取'))
    assert.ok(!await p.isVisible('#measurement'));await click('clearPhoto')
    assert.equal(await p.evaluate(()=>document.getElementById('original').width),1)
    await p.selectOption('#logShoe','flat');await p.selectOption('#contrast','round')
    assert.equal(await save('blank'),Log.blank('flat','round'))
    assert.equal(await save('trips'),fs.readFileSync(path.join(root,'examples/observer.csv'),'utf8'))
    await p.setInputFiles('#file',path.join(root,'examples/blank.csv'))
    await p.waitForFunction(()=>document.querySelector('#log').textContent.includes('完整 0 对'))
    await p.setInputFiles('#file',{name:'test.csv',mimeType:'text/csv',buffer:Buffer.from('bad')})
    await p.waitForSelector('#log .error');await inspect('error')
    await click('language');assert.match(await txt('log'),/all 12 rows/)
    await p.setInputFiles('#file',path.join(root,'examples/synthetic.csv'))
    await p.waitForFunction(()=>document.querySelector('#log').textContent.includes('4 complete pairs'))
    await click('reset');await choose('shoe','trainer');await click('reset')
    await eq('clock','600 ms');await eq('cN','8')
    assert.deepEqual(external,[]);assert.deepEqual(errors,[])
    console.log('Offline checks passed at '+widths.length+' widths. Both languages, five downloads, synthetic and uploaded test masks, corner entry, CSV validation, time, focus and reduced motion. No external requests.')
  }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
