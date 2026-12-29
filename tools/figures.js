'use strict'
const fs=require('node:fs'),pathUtil=require('node:path')
const {F,P,shoes,root:base,read,file,arms}=require('../study/lib')
const folder=pathUtil.join(process.env.MUD_OUT||base,'figures')
fs.mkdirSync(folder,{recursive:true})
function table(name){
  const [head,...body]=fs.readFileSync(file(name+'.csv'),'utf8').trim().split('\n')
  return body.map(row=>{const values=row.split(',')
    return Object.fromEntries(head.split(',').map((k,i)=>[k,values[i]!==''&&isFinite(values[i])?+values[i]:values[i]]))})
}
const chosen=read('selected.json'),holdout=read('holdout.json')
const labels={trainer:'Trainer',flat:'Everyday flat'}
const ink='#113345',dim='#425f69',rule='#bacbc7',blue='#16769a',green='#08735f',amber='#a04b09',
  cream='#fcfbf6',aqua='#d4eef0',sand='#faebd3';
const W=1160, n=x=>+x.toFixed(3), fix=(x,m=1)=>x.toFixed(m), esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const text=(x,y,s,size=24,color=ink,bold=400,where='start')=>
  `<text x="${n(x)}" y="${n(y)}" font-size="${size}" font-weight="${bold}" fill="${color}" text-anchor="${where}">${esc(s)}</text>`;
const box=(x,y,w,h,color,rx=0)=>`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" fill="${color}"/>`;
const circ=(x,y,r,c)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}"/>`;
const path=(d,c,w=2,fill='none',dash='')=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
const points=ps=>ps.map(([x,y])=>n(x)+','+n(y)).join(' L');
const line=(x,y,X,Y,c=rule,w=2,d='')=>path('M'+points([[x,y],[X,Y]]),c,w,'none',d);
const curve=(ps,c,w=4,d='')=>path('M'+points(ps),c,w,'none',d);
const polygon=(ps,c,edge=ink,w=2)=>path('M'+points(ps)+'Z',edge,w,c);
function arrow(x,y,X,Y,c=amber){
  const a=Math.atan2(Y-y,X-x);
  const side=u=>[X-13*Math.cos(a+u*.54),Y-13*Math.sin(a+u*.54)];
  return line(x,y,X,Y,c,3.4)+polygon([[X,Y],side(1),side(-1)],c,c,1);
}

const mid=(x,y,s,size=24,color=ink,bold=500)=>text(x,y,s,size,color,bold,'middle')
const end=(x,y,s,size=24,color=ink,bold=500)=>text(x,y,s,size,color,bold,'end')
const wrap=(x,y,body)=>`<g transform="translate(${n(x)} ${n(y)})">${body}</g>`
function page(id,h,title,caption,body,alt=''){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" role="img" aria-labelledby="t d">
<title id="t">${esc(title)}</title><desc id="d">${esc(caption+' '+alt)}</desc>
<rect width="100%" height="100%" fill="${cream}"/>
<g font-family="Arial, Helvetica, sans-serif">
${text(32,51,title,36,ink,700)}
${line(32,75,W-32,75,ink,2.4)}
${body}
${line(32,h-60,W-32,h-60)}
${text(32,h-22,caption,22,dim)}
</g></svg>\n`
  if(/NaN|undefined|Infinity/.test(svg))throw Error('Invalid drawing')
  fs.writeFileSync(pathUtil.join(folder,id+'.svg'),svg)
}
const stroke='#313954',water='#027da2',pale='#e1efe8'
const palette=k=>k==='heel'?stroke:water
function pathways(){
  const s=F.sample('holdout',283),r=F.run(s,'trainer',F.ref,{traces:true})
  const sx=X=>74+X*1110,sy=z=>491-z*805,px=X=>655+X*1110,py=y=>330-y*780
  let art=mid(280,120,'Side view',27,ink,600)+mid(856,120,'Overhead',27,ink,600)
  art+=line(580,100,580,510)
  for(const [j,c] of r.rig.cards.entries()){
    const label=j?'Far':'Near',x=px(c.x),y=py(c.y)
    art+=line(sx(c.x),155,sx(c.x),sy(.1),dim,2,'6 6')
    art+=mid(sx(c.x),147,label,20,dim)
    art+=line(x,y-39,x,y+39,amber,7)+mid(x,y-58,label,22,amber,600)
  }
  art+=line(40,491,543,491,ink,2)+line(609,py(0),1120,py(0),rule,1.4,'5 7')
  art+=line(40,sy(.1),543,sy(.1),rule,1.6,'5 6')
  const X=sx(.19),Y=sy(0)
  art+=`<g transform="translate(${X} ${Y}) rotate(${s.angle})">`+
    path('M-195 -16L-192 -61Q-151 -32 -112 -67Q-81 -26 -12 -32Q35 -37 43 -25L35 -17L0 -8L-175 -3Z',ink,2.6,aqua)+
    path('M-201 -14L-29 -14Q19 -15 43 -25Q45 -12 7 -1L-201 0Z',ink,3,cream)+
    line(-114,-51,-99,-61,ink,3)+line(-97,-43,-83,-52,ink,3)+line(-79,-35,-66,-43,ink,3)+'</g>'
  art+=path('M649 316Q649 299 671 299L762 304Q790 304 834 293C917 265 949 311 920 353Q893 390 805 364L703 359Q639 369 649 316Z',ink,2.6,aqua)
  art+=line(px(.19),293,px(.19),370,ink,2,'4 6')
  let traces=''
  for(const q of r.traces){
    const k=q.p.source,cl=palette(k)
    if(!q.hit&&q.p.id%4)continue
    for(const [project,clip] of [[p=>[sx(p[1]),sy(p[3])],'side'],[p=>[px(p[1]),py(p[2])],'above']]){
      const ps=q.points.filter((x,i)=>i%2===0||i===q.points.length-1).map(project)
      traces+=`<g clip-path="url(#${clip})" opacity="${q.hit?.60:.21}">`+curve(ps,cl,q.hit?2.2:1.5,k==='heel'?'6 5':'')+
        (q.hit?circ(...ps.at(-1),4.5,cl):'')+'</g>'
    }
  }
  art+='<defs><clipPath id="side"><rect x="38" y="159" width="524" height="332"/></clipPath><clipPath id="above"><rect x="604" y="144" width="532" height="352"/></clipPath></defs>'+traces
  art+=line(63,548,124,548,stroke,4,'6 5')+text(139,556,'Heel edge',24,stroke,600)+line(363,548,424,548,water,4)+text(440,556,'Forefoot',24,water,600)
  art+=arrow(757,547,864,547,ink)+text(883,555,'Forward',24,ink,600)
  page('mechanism',654,'Two sources can wet the same leg','Trainer, case 283. Projection of the same flights. Faint tracks sample the misses.',art,
    'A heel drop can pass beside the near card and continue to the far card. The layouts are schematic.')
}
function outcomes(){
  const ks=['reference','heel','forefoot','split','round','open']
  const names=['Reference','Heel at 70%','Forefoot at 70%','Both at 85%','8 mm radius','8 mm, −24° grooves']
  let art=''
  const measures=[['count','Marks',26],['area','Area (mm²)',140],['high','Top (mm)',300]]
  for(const [j,k] of shoes.entries()){
    const yy=124+j*370
    art+=text(34,yy,labels[k],29,ink,700)
    for(const [m,info] of measures.entries())art+=text(309+m*275,yy,info[1],24,dim,600)
    art+=line(32,yy+17,W-32,yy+17)
    for(const [i,name] of ks.entries()){
      const r=holdout[k][name],y=yy+57+46*i
      const shade=!i?amber:i<=3?green:blue
      art+=text(35,y,names[i],23,ink)
      for(const [m,[key,,max]] of measures.entries()){
        const x=309+m*275
        art+=box(x,y-17,171,16,'#e2e9e7',2)+box(x,y-17,171*r[key]/max,16,shade,2)
        art+=end(x+251,y,fix(r[key],key==='count'?2:1),24,shade,700)
      }
    }
  }
  page('outcomes',881,'One splash, three different questions','Means over 512 paired cases per shoe. Heights start at the bottom of the card. Lower is better.',art)
}
function heatmap(design){
  const tableData=table(design?'candidates':'map')
  let art=''
  for(const [j,k] of shoes.entries()){
    const xs=design?P.heels.grooves:[60,70,80,90,100,110]
    const ys=design?P.heels.radii:[60,70,80,90,100,110]
    const pitch=design?91:76
    const left=j*572+92
    art+=mid(left+226,123,labels[k],28,ink,700)
    art+=mid(left+226,164,design?'Groove angle (°)':'Forefoot speed (%)',23,dim,500)
    xs.forEach((x,i)=>art+=mid(left+(i+.5)*pitch,199,x.toString().replace('-','−'),22,dim))
    ys.forEach((y,i)=>{
      const top=213+i*57
      art+=end(left-13,top+35,y,22,dim)
      xs.forEach((x,q)=>{
        const d=tableData.find(t=>t.shoe===k&&(design?(t.line==='design'&&t.groove===x&&t.radius===y):(t.heel===y&&t.toe===x)))
        const value=design?d.score:d.allLess
        const pos=left+pitch*q
        const bg=design?d.eligible?(d.picked?green:'#c8e4d9'):'#f3e6d4':value>=75?'#086353':value>=50?'#19776b':value>=25?'#aed9c9':value>0?'#dcebe2':'#f3e6d4'
        const fg=design?d.picked?'#fff':ink:value>=50?'#fff':ink
        art+=box(pos,top,pitch-4,53,bg,3)+mid(pos+pitch/2-2,top+35,design?fix(value,3):value,design?21:23,fg,600)
      })
    })
  }
  if(design){
    art+=text(32,548,'Rows give radius in mm.',22,dim)
    for(const [i,[bg,t]] of [[green,'Selected'],['#c8e4d9','Eligible'],['#f3e6d4','Exceeds a spill limit']].entries())
      art+=box(370+i*212,530,27,20,bg,2)+text(407+i*212,548,t,22,ink)
    page('guard',642,'A lower score can hide a spill','128 screening cases per shoe. A score of 1 matches the reference. The limits also check the far card.',art)
  }else{
    art+=text(32,607,'Rows give heel speed (%). Each cell counts cases with all three readings lower.',23,ink)
    page('map',694,'When do all three improve together?','First 96 holdouts, same drops in each cell. This wider grid ignores the selection budget.',art)
  }
}
function mix(){
  const rows=table('mix')
  let art=''
  for(const [j,k] of shoes.entries()){
    const xx=t=>98+j*566+440*t,yy=v=>457-423*(v-.3)
    art+=mid(xx(.5),125,labels[k],27,ink,700)
    for(const v of [.4,.6,.8,1]){
      art+=line(xx(0),yy(v),xx(1),yy(v),v===1?ink:rule,1.6)+end(xx(0)-12,yy(v)+7,fix(v),22,dim)
    }
    for(const t of [0,.2,.4,.6,.8,1])art+=mid(xx(t),472,Math.round(100*t)+'%',21,dim)
    for(const [arm,color] of [['heel',stroke],['forefoot',water],['split',amber]]){
      const pts=rows.filter(r=>r.shoe===k&&r.arm===arm).map(v=>[xx(v.fraction),yy(v.loss)])
      art+=curve(pts,color,3.3,arm==='split'?'6 6':'')
      for(const [x,y] of pts)art+=arm==='forefoot'?box(x-5,y-5,10,10,color):circ(x,y,5,color)
    }
  }
  art+=mid(580,519,'Chance a drop starts at the heel',23,dim,600)
  for(const [i,[label,c]] of [['Heel at 70%',stroke],['Forefoot at 70%',water],['Both at 85%',amber]].entries())
    art+=line(118+i*337,564,181+i*337,564,c,4,i===2?'6 6':'')+text(195+i*337,572,label,23,c,700)
  page('mix',662,'Which release matters more?','Equal-weight loss relative to the reference. Lower is better. First 96 holdouts at each assumed share.',art)
}

function edge(){
  let art=''
  const examples=[[0,0,'Square'],[8,0,'Rounded'],[8,-24,'Rounded and angled']]
  for(const [i,[radius,yaw,label]] of examples.entries()){
    const x=197+i*384
    art+=mid(x,125,label,26,ink,700)
    const arr=[[0,0],[48,0],[48,14],[radius,14]]
    for(let j=0;j<=24;j++){
      const t=j*Math.PI/48
      arr.push([radius-radius*Math.sin(t),14-radius+radius*Math.cos(t)])
    }
    art+=polygon(arr.map(([X,Y])=>[x-120+X*5,169+Y*5]),aqua,ink,2.8)
    art+=line(x-120,245,x-120,266,rule)+line(x+120,245,x+120,266,rule)
    art+=mid(x,277,'R'+radius+' mm',23,dim,500)
    const w=174,h=275,up=306
    art+=box(x-w/2,up,w,h,pale)
    art+=path('M'+points([[x-w/2,up],[x+w/2,up],[x+w/2,up+h],[x-w/2,up+h]])+'Z',ink,2.5)
    for(const m of [-12,0,12]){
      const off=24*Math.tan(yaw*Math.PI/180)
      art+=line(x-w/2,up+h/2-(m-off)*h/76,x+w/2,up+h/2-(m+off)*h/76,water,10)
    }
    art+=mid(x,621,(yaw||0).toString().replace('-','−')+'° grooves',23,blue,600)
    if(i<2)art+=line(x+192,110,x+192,625)
  }
  art+=arrow(63,335,63,395,dim)+text(46,450,'76',22,dim)+text(43,476,'mm',20,dim)+arrow(63,549,63,499,dim)
  art+=arrow(1083,523,1083,386,green)+mid(1083,361,'+y',24,green,700)
  page('design',707,'Three bench specimens for each shoe','Side and underside of 48 mm trainer coupons. Forward is right. Flat coupons are 64 mm wide.',art)
}
function reversal(){
  const id=283,s=F.sample('holdout',id)
  let art=''
  for(const [j,v] of [F.ref,chosen.trainer.motion].entries()){
    const r=F.run(s,'trainer',v,{traces:true}),g=36+j*574
    art+=text(g,124,j?'Heel at 70%':'Reference',28,j?green:amber,700)
    for(let k=0;k<2;k++){
      const x=g+135*k,y=158,scale=1.08
      art+=box(x,y,108,360*scale,'white')+path('M'+points([[x,y],[x+108,y],[x+108,y+360*scale],[x,y+360*scale]])+'Z',rule,2)
      for(let n=1;n<6;n++)art+=line(x,y+n*60*scale,x+108,y+n*60*scale,'#e1ebe8')
      for(const h of r.hitsList)if(h.card===k){
        const xx=x+scale*h.u,yy=y+scale*(360-h.v),rad=Math.max(2.7,h.radius*2.2)
        art+=h.source==='heel'?circ(xx,yy,rad,stroke):box(xx-rad,yy-rad,rad*2,rad*2,water)
      }
      const top=y+scale*(360-(k?r.farHigh:r.nearHigh))
      art+=line(x-3,top,x+111,top,j?green:amber,2.5)
      art+=mid(x+54,581,k?'Far':'Near',22,dim,600)
    }
    const keys=[['Drop hits',r.hits],['Marks',r.count],['Area',fix(r.area)+' mm²'],['Top',fix(r.high)+' mm'],['Far marks',r.far]]
    for(const [i,[k,t]] of keys.entries()){
      const y=205+i*72
      art+=text(g+265,y,k,22,dim)+end(g+513,y,t,23,ink,700)+line(g+266,y+20,g+511,y+20)
    }
  }
  art+=line(582,105,582,587)
  page('trade',672,'One fewer mark, a larger wet patch','Trainer, case 283. Shapes enlarged. Heel spots are circles. Forefoot spots are squares.',art)
}
function flight(){
  const rows=table('terminal')
  let art=mid(329,126,'Still air',27,ink,700)+text(703,126,'Flight check',27,ink,700)
  const X=t=>85+t*173,Y=t=>484-34*t
  for(const v of [0,2,4,6,8,10]){
    art+=line(X(0),Y(v),X(3.1),Y(v))+end(X(0)-14,Y(v)+7,v,21,dim)
  }
  for(const x of [0,1,2,3])art+=mid(X(x),518,x,22,dim)
  art+=mid(347,559,'Diameter (mm)',22,dim,600)
  art+=curve(rows.map(t=>[X(t.diameter_mm),Y(t.sphere_ms)]),water,4)
  for(const t of rows)art+=circ(X(t.diameter_mm),Y(t.measured_ms),6,amber)
  art+=line(665,103,665,563)
  const audit=table('flight')
  const tests=[['Trajectories',audit.reduce((s,r)=>s+r.drops,0).toLocaleString('en-US')],['Card disagreements',audit.reduce((s,r)=>s+r.different,0)],
    ['Max. height error',fix(Math.max(...audit.map(r=>r.max_abs_mm)),4)+' mm'],['Max. time error',fix(Math.max(...audit.map(r=>r.max_abs_ms)),4)+' ms']]
  for(const [i,[label,v]] of tests.entries())art+=text(703,198+i*63,label,23,dim)+end(1127,198+i*63,v,23,ink,600)+line(703,218+i*63,1127,218+i*63)
  art+=text(703,462,'Two solvers, same release vectors.',23,dim)+text(703,499,'Differences apply only to hits',23,dim)+text(703,536,'on the same card.',23,dim)
  art+=circ(82,605,7,amber)+text(99,613,'Published speed (m/s)',22,amber,600)+line(361,605,410,605,water,4)+text(425,613,'Sphere (m/s)',22,water,600)
  page('flight',703,'What can we check independently?','Left, terminal speeds from NASA CR-156840, Table 3-1. Right, 4 ms midpoint and 1 ms RK4.',art)
}
function field(){
  let art=''
  const xx=[64,472,858],y=161
  for(let i=0;i<3;i++){
    const x=xx[i]
    art+=text(x-24,123,['Locate the card','Check the mask','Read the edge'][i],27,ink,600)
    const corners=i===0?[[x+14,y+12],[x+167,y-5],[x+189,y+298],[x-6,y+279]]:[[x,y],[x+174,y],[x+174,y+290],[x,y+290]]
    art+=polygon(corners,'white',rule,2)
    const spots=[[39,94,10],[64,236,16],[96,150,26],[122,152,17],[138,60,8],[142,252,7]]
    for(const [q,z,r] of spots)art+=circ(x+q,y+z,r,i?green:'#855331')
    if(!i)for(const [j,[X,Y]] of corners.entries()){
      art+=circ(X,Y,16,blue)+mid(X,Y+7,j+1,19,'white',600)
    }
    if(i===1){
      art+=curve([[x+105,y+150],[x+224,y+124],[x+238,y+124]],ink,2)
      art+=text(x+205,y+99,'One',23,ink,700)+text(x+205,y+155,'mark',23,ink,700)
    }
    if(i===2){
      art+=line(x,y+52,x+214,y+52,amber,3,'6 4')+line(x,y+290,x+214,y+290,amber,3)
      art+=arrow(x+205,y+170,x+205,y+57)+arrow(x+205,y+170,x+205,y+285)
      art+=text(x+221,y+180,'h',24,amber,600)
    }
    if(i<2)art+=arrow(x+264,y+204,x+327,y+204,dim)
  }
  art+=text(40,518,'Clockwise, from top left',23,dim)+text(448,518,'Count joined marks once',23,dim)+text(834,518,'Start at the bottom',23,dim)
  page('field',611,'Six deposits can leave five marks','Schematic crop. Use the full 100 × 360 mm rectangle. Flag any mark clipped by the card.',art)
}
pathways()
outcomes()
heatmap(false)
heatmap(true)
mix()
edge()
reversal()
flight()
field()
