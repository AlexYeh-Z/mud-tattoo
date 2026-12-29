'use strict'
const $=id=>document.getElementById(id),all=s=>Array.from(document.querySelectorAll(s))
const F=globalThis.Flight,D=globalThis.Drawing,L=globalThis.MudLog
let cn=false,shoe='trainer',resultShoe='trainer',arm='motion',id=73,override={},duo=[],time=700,end=700,raf=0,logText=null
let labelsReady=false
const tr=(en,zh)=>cn?zh:en
const fixed=(v,n=1)=>Number(v).toFixed(n)
const on=(id,f)=>$(id).addEventListener('click',f)
const set=(id,s)=>$(id).textContent=s
function press(attr,v){
  for(const el of all('[data-'+attr+']'))el.setAttribute('aria-pressed',el.getAttribute('data-'+attr)===v)
}
function row(body,values,cls=''){
  const item=body.insertRow()
  item.className=cls
  for(const [i,v] of values.entries()){
    const td=document.createElement(i?'td':'th')
    if(!i)td.scope='row'
    td.textContent=v
    item.append(td)
  }
}
function paintRange(el){
  const percentage=(+el.value-Number(el.min))/(Number(el.max)-Number(el.min))
  el.style.setProperty('--ratio',percentage*100+'%')
}
function download(name,text){
  const anchor=document.createElement('a')
  const link=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}))
  anchor.href=link;anchor.download=name;document.body.append(anchor)
  anchor.click();anchor.remove()
  setTimeout(()=>URL.revokeObjectURL(link),3000)
}
function playLabel(){
  $('playIcon').setAttribute('d',raf?'M1 1h4v14H1zM8 1h4v14H8z':'M1 1L12 8 1 15Z')
  set('playWord',raf?tr('Pause','暂停'):tr('Play','播放'))
}
function stop(){
  cancelAnimationFrame(raf);raf=0;playLabel()
}
function renderClock(){
  set('clock',String(Math.round(time)).padStart(end>=1000?4:3,'0')+' ms')
  $('slider').value=time;paintRange($('slider'))
  $('slider').setAttribute('aria-valuetext',time+tr(' milliseconds',' 毫秒'))
  press('ms',time===end?'end':String(time))
  for(let j=0;j<2;j++){
    const canvas=$(j?'right':'left'),c=canvas.getContext('2d')
    c.clearRect(0,0,canvas.width,canvas.height)
    const snap=D.panel(c,duo[j],time,0,0,canvas.width,j?D.col.teal:D.col.old,cn,$('misses').checked,$('source').value)
    const x=j?'B':'A'
    set('n'+x,snap.count);set('a'+x,fixed(snap.area));set('h'+x,fixed(snap.high))
  }
  set('dynamic',tr('Simulated marks, area in square millimetres and height in millimetres. ','模拟点数、面积（平方毫米）和最高点（毫米）。')+
    ['A','B'].map(x=>x+' '+['n','a','h'].map(k=>$(k+x).textContent).join(' / ')).join(' · '))
}
on('play',()=>{
  if(raf){stop();return}
  if(time>=end)time=0
  const from=time,start=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  function frame(now){
    let t=from+(now-start)/10
    if(t>=end){time=end;stop();renderClock();return}
    const inc=reduced?50:5
    t=from+Math.max(0,Math.floor((t-from)/inc))*inc
    if(time!==t||!$('clock').textContent.startsWith(String(t).padStart(end>=1000?4:3,'0'))){time=t;renderClock()}
    raf=requestAnimationFrame(frame)
  }
  renderClock();raf=requestAnimationFrame(frame);playLabel()
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
$('slider').oninput=()=>{stop();time=+$('slider').value;renderClock()}
for(const b of all('[data-ms]'))b.onclick=()=>{
  stop();time=b.dataset.ms==='end'?end:+b.dataset.ms;renderClock()
}
$('misses').onchange=$('source').onchange=renderClock

function describe(){
  const [a,b]=duo
  const same=['count','area','high'].every(k=>a[k]===b[k])
  const allLess=['count','area','high'].every(k=>b[k]<a[k])
  const state=same?tr('All three readings match.','三项读数都相同。'):
    allLess?tr('All three readings fall.','三项读数都降低。'):
    b.count<a.count&&b.area>a.area?tr('Fewer marks, more wet area.','点数减少，沾湿面积反而增加。'):
    b.count<a.count&&b.high>a.high?tr('Fewer marks, but one reaches higher.','点数更少，最高点却更高。'):
    b.area>a.area&&b.high<a.high?tr('The spray lands lower and wets more paper.','落点变低，沾湿面积却更大。'):
    tr('Compare each column independently.','请逐项比较结果。')
  const change=b.far-a.far
  const far=change===0?tr('The far card keeps the same count.','远卡点数未变。'):
    tr('Far card marks change from '+a.far+' to '+b.far+'.','远卡点数从 '+a.far+' 变为 '+b.far+'。')
  set('finding',state+' '+far)
  const ex=study.holdout[shoe].motion.examples
  const alt=id===ex.trade&&arm==='motion'&&b.variant.heel===70&&b.variant.toe===100&&!Object.keys(override).length
  $('exception').dataset.target=alt?'lower':'trade'
  set('exception',alt?tr('Show all three falling','看三项都下降的例子'):tr('Show fewer marks, more area','看点数减少、面积增大的反例'))
  set('exampleNote',tr('Loads case '+ex[$('exception').dataset.target]+' at 70% heel speed.','将切换到样本 '+ex[$('exception').dataset.target]+'，后跟速度设为 70%。'))
  const h=a.traces.filter(t=>t.p.source==='heel').length
  set('caseNote',tr('Case '+id+' of 512. '+h+' heel drops and '+(a.s.n-h)+' forefoot drops. '+a.hits+' hits originally, '+b.hits+' after the change.',
    '第 '+id+' / 512 组。后跟 '+h+' 滴，前掌 '+(a.s.n-h)+' 滴。原始命中 '+a.hits+' 滴，改动后 '+b.hits+' 滴。'))
  set('barrier',tr('Even without drag and at the best angle, '+a.barred+' original drops and '+b.barred+' changed drops are too slow to reach either card.',
    '即使忽略阻力、取最佳角度，原始条件下有 '+a.barred+' 滴、改动后有 '+b.barred+' 滴的速度仍不足以到达任一卡。'))
}
function compute(finish=true){
  stop()
  press('shoe',shoe);press('arm',arm)
  $('motionInfo').hidden=arm==='edge';$('edgeInfo').hidden=arm==='motion'
  const v={...F.ref}
  for(const k of ['heel','toe','radius','groove']){
    const input=$(k)
    if(!(k==='heel'||k==='toe'?arm==='edge':arm==='motion'))v[k]=+input.value
    set(k+'Val',input.value+(k==='radius'?' mm':k==='groove'?'°':'%'))
    paintRange(input)
  }
  const steer=$('steer').value
  const patch=steer==='zero'?{turn:0,guide:0}:steer==='reverse'?{turn:-.65,guide:-.6}:{}
  duo=D.pair(shoe,id,v,{...override,...patch})
  end=Math.max(500,Math.ceil(Math.max(...duo.map(r=>r.end))*10)*100)
  $('slider').max=end
  if(finish||time>end)time=end
  $('case').value=id
  for(const k of ['fraction','gap']){
    $(k).value=k==='fraction'?Math.round(100*duo[0].s[k]):duo[0].s[k]
    set(k+'Val',$(k).value+(k==='gap'?' mm':'%'));paintRange($(k))
  }
  for(const [j,r] of duo.entries()){
    const x=j?'c':'b'
    set(x+'N',r.count);set(x+'A',fixed(r.area));set(x+'H',fixed(r.high));set(x+'O',r.off)
  }
  set('trialName',arm==='edge'?tr('Heel shape','后跟形状'):arm==='motion'?tr('Changed speed','改变速度'):tr('Speed and shape','速度与形状'))
  describe();renderClock()
}
function resetInputs(){
  for(const k of ['heel','toe','radius','groove'])$(k).value=$(k).defaultValue
  $('steer').value='case';override={};$('source').value='both';$('misses').checked=true
}
function loadCase(next){
  id=next
  override={};$('steer').value='case';compute()
}
for(const b of all('[data-shoe]'))b.onclick=()=>{
  shoe=b.dataset.shoe;resultShoe=shoe
  compute();means()
}
for(const b of all('[data-arm]'))b.onclick=()=>{arm=b.dataset.arm;compute()}
for(const k of ['heel','toe','radius','groove','fraction','gap'])$(k).oninput=()=>{
  if(k==='fraction')override.fraction=+$(k).value/100
  if(k==='gap')override.gap=+$(k).value
  compute()
}
$('steer').onchange=()=>compute()
on('restore',()=>loadCase(id))
on('reset',()=>{resetInputs();arm='motion';loadCase(study.holdout[shoe].motion.examples.lower)})
on('exception',()=>{resetInputs();arm='motion';loadCase(study.holdout[shoe].motion.examples[$('exception').dataset.target])})
$('case').onchange=()=>{
  const v=+$('case').value
  if(Number.isInteger(v)&&v>=1&&v<=512)loadCase(v)
  else $('case').value=id
}
$('case').onkeydown=e=>{if(e.key==='Enter')$('case').blur()}
on('next',()=>loadCase(id%512+1))
on('export',()=>{
  const list=['origin,shoe,case,arm,heel_pct,fore_pct,radius_mm,groove_deg,heel_share,lane_mm,turn,guide,drop,source,d_mm,delay_ms,speed_m_s,vx_m_s,vy_m_s,vz_m_s,outcome,card_x_mm,card_y_mm,end_ms,high_miss']
  for(const [j,r] of duo.entries())for(const q of r.traces){
    const p=q.p,v=r.variant
    list.push(['simulation',shoe,id,j?'B':'A',v.heel,v.toe,v.radius,v.groove,r.s.fraction,r.s.gap,r.s.turn,r.s.guide,p.id,p.source,p.d*1000,p.delay*1000,p.speed,p.vx,p.vy,p.vz,
      q.hit?(q.hit.card?'far':'near'):q.stop,q.hit?.u??'',q.hit?.v??'',q.t*1000,+(!q.hit&&q.passed)].join(','))
  }
  download('mud-'+shoe+'-'+id+'.csv',list.join('\n')+'\n')
})

function means(){
  const phase=$('phase').value,data=study[phase][resultShoe],b=$('meanRows')
  press('result',resultShoe);b.replaceChildren()
  const names={reference:tr('Reference','原始'),heel:tr('Heel 70%','后跟 70%'),forefoot:tr('Forefoot 70%','前掌 70%'),
    split:tr('Both 85%','各 85%'),round:tr('Radius 8 mm','圆角 8 mm'),open:tr('8 mm, −24°','8 mm，−24°')}
  for(const [k,label] of Object.entries(names)){
    const r=data[k];row(b,[label,fixed(r.count,2),fixed(r.area),fixed(r.high)],k==='heel'?'active':'')
  }
  const a=data.heel,q=data.split
  set('mixture',tr('The 70% heel setting lowers all three in '+a.allLess+' of '+a.n+' cases. Splitting the slowdown across both sources does so in '+q.allLess+'.',
    '后跟速度为 70% 时，'+a.n+' 组里有 '+a.allLess+' 组三项都改善。两处都减至 85% 时，有 '+q.allLess+' 组。'))
  const r=data.open,d=r.off-data.reference.off
  set('riskNote',tr('The angled grooves change high misses by '+(d>0?'+':'')+fixed(d,2)+' drops per case on average. A cleaner card can mean water travelled elsewhere.',
    '斜槽方案的高处未中平均每组变化 '+(d>0?'+':'')+fixed(d,2)+' 滴。卡片变干净也可能是水被甩到别处。'))
}
$('phase').onchange=means
for(const b of all('[data-result]'))b.onclick=()=>{resultShoe=b.dataset.result;means()}

function logResult(){
  const log=$('log')
  log.replaceChildren()
  if(!logText&&logText!=='' )return
  function block(tag,s,cls=''){
    const el=document.createElement(tag)
    el.textContent=s;el.className=cls;log.append(el);return el
  }
  try{
    const r=L.analyze(logText,cn)
    const term=(id,key)=>Array.from($(id).options).find(o=>o.value===key).textContent
    block('h3',(r.source==='demo'?tr('Synthetic example','合成演示'):tr('Bench record','台架记录'))+' · '+term('logShoe',r.shoe)+' / '+term('contrast',r.contrast))
    const f=r.flags
    block('p',tr(r.paired+' complete pairs. '+r.all+' improved on all three. '+f.clip+' clipped, '+f.stop+' stopped, '+f.bad+' bad, '+(12-r.total)+' blank.',
      '完整 '+r.paired+' 对，三项全降 '+r.all+' 对。截断 '+f.clip+' 行，中止 '+f.stop+' 行，无效 '+f.bad+' 行，空白 '+(12-r.total)+' 行。'))
    if(!r.paired)return
    const table=block('table','','numbers')
    table.createCaption().textContent=tr('Paired differences, B minus A','配对差，B 减 A')
    const head=table.createTHead().insertRow()
    for(const v of [tr('Measure','指标'),tr('Pairs','对数'),tr('Mean','均差'),tr('Lower','减少'),tr('Higher','增加')]){
      const th=document.createElement('th');th.textContent=v;head.append(th)
    }
    const body=table.createTBody()
    const terms={count:tr('Marks','点数'),area:tr('Area','面积')+' (mm²)',high:tr('Top','高度')+' (mm)',far:tr('Far','远卡'),out:tr('Outside','外围')}
    for(const [k,x] of Object.entries(r.stats))row(body,[terms[k],x.n,x.n?fixed(x.mean,2):'—',x.lower,x.higher])
  }catch(e){block('p',e.message,'error')}
}
on('blank',()=>download('mud-pairs.csv',L.blank($('logShoe').value,$('contrast').value)))
on('trips',()=>download('mud-trips.csv',study.trips))
let logVersion=0
on('demo',()=>{logVersion++;logText=study.demo;logResult()})
on('load',()=>$('file').click())
$('file').onchange=async()=>{
  const f=$('file').files[0]
  $('file').value=''
  if(!f)return
  const ticket=++logVersion
  try{
    if(f.size>24000)throw Error('Size')
    const t=await f.text()
    if(ticket===logVersion){logText=t;logResult()}
  }catch{if(ticket===logVersion){logText='';logResult()}}
}
function language(){
  document.documentElement.lang=cn?'zh-Hans':'en'
  document.title=tr('Mud Tattoo · The splash lab','泥点纹身 · 溅水实验室')
  $('language').lang=cn?'en':'zh-Hans'
  set('language',cn?'English':'中文')
  for(const el of all('[data-en]'))el.textContent=cn?el.dataset.zh:el.dataset.en
  const map={'Mud Tattoo':'泥点纹身','Comparison':'对照','Shoe':'鞋型','Time in milliseconds':'时间（毫秒）','Replay position':'回放位置',
    'Experiment':'实验条件','Simulation set':'模拟样本','Results by shoe':'按鞋型查看结果','Input card':'输入样卡','Detected marks':'识别斑点',
    'Two touching circles form one mark':'两个相连的圆只算一个点'}
  for(const el of all('[aria-label]')){
    if(!el.dataset.original)el.dataset.original=el.getAttribute('aria-label')
    const orig=el.dataset.original
    el.setAttribute('aria-label',cn?(map[orig]||orig):orig)
  }
  for(const [k,label] of [['left',tr('Reference trajectories','原始轨迹')],['right',tr('Changed trajectories','改动后轨迹')]])$(k).setAttribute('aria-label',label)
  compute(!labelsReady);means();logResult();camera.language()
  labelsReady=true
}
on('language',()=>{cn=!cn;language()})
