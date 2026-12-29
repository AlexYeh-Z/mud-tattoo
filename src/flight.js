// A water-drop flight experiment with prescribed releases. No generated wetting or shoe/film contact.
(function (root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('../study/protocol.json'),require('./marks'))
  else root.Flight=factory(root.protocol,root.Marks)
})(globalThis,function(P,Marks){
  'use strict'
  const {g,rho,liquid,nu,dt}=P.air,G=g*(1-rho/liquid)
  const deg=Math.PI/180,ref=Object.freeze({heel:100,toe:100,radius:0,groove:0})
  function random(seed) {
    let state=seed>>>0
    return function(){
      state=(state+0x6D2B79F5)>>>0
      let z=Math.imul(state^(state>>>15),1|state)
      z^=z+Math.imul(z^(z>>>7),61|z)
      return ((z^(z>>>14))>>>0)/4294967296
    }
  }
  // Each shoe repeats the same release quantiles. Round case inputs before use.
  function sample(phase,id){
    const cfg=P.cohorts[phase]
    if(!cfg||!Number.isInteger(id)||id<1||id>cfg.n)throw Error('Unknown case')
    const R=random(cfg.seed+id*1009),stress=phase==='stress'
    const u=(a,b)=>+(a+R()*(b-a)).toFixed(5)
    return {id,seed:Math.floor(R()*4294967296),n:Math.floor(36+37*R()),
      fraction:stress?u(.12,.92):u(.32,.76),angle:u(14,30),omega:u(10,19),pace:u(1.85,3.45),
      heelYaw:u(-14,14),toeYaw:u(0,26),size:stress?u(.53,1.55):u(.8,1.2),spread:u(1.65,2.55),
      turn:stress?u(-1,1.2):u(.35,.95),guide:stress?u(-.9,1.3):u(.25,.9),
      shift:stress?u(-36,36):0,gap:stress?u(75,175):P.rig.step}
  }
  function geometry(s,opts={}){
    const cfg={...P.rig,...opts}
    return {width:cfg.width,height:cfg.height,bottom:cfg.bottom,px:cfg.px,min:cfg.min,
      cards:[{x:(cfg.near+s.shift)/1000,y:0},{x:(cfg.far+s.shift)/1000,y:(opts.gap??s.gap)/1000}]}
  }
  function packets(s,shoe) {
    const rule=P.shoes[shoe],L=rule.arm,a=s.angle*deg,R=random(s.seed)
    const sym=()=>R()+R()-1
    const out=[]
    for(let i=0;i<s.n;i++){
      const rear=R()<s.fraction,d=(.5+1.35*R())*s.size/1000
      const y=(R()-.5)*(rear?rule.width:rule.fore)
      const speed=(rear?s.omega*L:s.pace)*(.98+.4*sym())
      const angle=rear?Math.min(84,90-s.angle+17*sym()):46+24*sym()
      const yaw=(rear?s.heelYaw:s.toeYaw)+57*sym()
      const x=rear?L*(1-Math.cos(a)):L+.012
      const z=rear?L*Math.sin(a):.018
      out.push({id:i,source:rear?'heel':'toe',x,y,z,d,speed,angle,yaw,
        delay:(rear?0:.080)+.024*R(),radius:d*500*s.spread})
    }
    return out
  }
  function launch(p,s,variant=ref) {
    const c={...ref,...variant},rear=p.source==='heel'
    // These two gains are deliberately hypotheses. Reverse and zero them in the audit.
    const pitch=p.angle*deg-(rear?s.turn*Math.atan2(c.radius,P.heels.run):0)
    const yaw=(p.yaw+(rear?s.guide*c.groove:0))*deg
    const speed=p.speed*(rear?c.heel:c.toe)/100
    return {...p,speed,pitch,yaw,vx:speed*Math.cos(pitch)*Math.cos(yaw),
      vy:speed*Math.cos(pitch)*Math.sin(yaw),vz:speed*Math.sin(pitch)}
  }
  function rate(speed,d){
    const re=speed*d/nu
    const cdRe=re<1000?24*(1+.15*Math.pow(re,.687)):.44*re
    return (.75*rho*nu/liquid)*cdRe/(d*d)
  }
  // Best angle over a horizontal displacement with no drag. Stable form for a lower target.
  function floorSpeed(horizontal,rise){
    const h=Math.hypot(horizontal,rise)
    return Math.sqrt(G*(rise<0?horizontal*horizontal/(h-rise):h+rise))
  }
  function bound(p,rig,index) {
    const c=rig.cards[index],dx=c.x-p.x
    if(dx<=0)return Infinity
    return floorSpeed(Math.hypot(dx,Math.max(0,Math.abs(c.y-p.y)-rig.width/2000)),rig.bottom/1000-p.z)
  }

  // Explicit midpoint for velocity, constant-acceleration dense position inside each step.
  // In still air the horizontal direction is constant. For each plane interpolate the
  // forward displacement exactly on that quadratic, then check the lateral and height gates.
  function trace(p,rig,options={}) {
    const step=options.dt??dt,drag=options.drag??1,log=!!options.traces
    if(!(step>0&&step<=.02&&drag>=0&&drag<=4&&p.d>0))throw Error('Flight settings out of range')
    const points=log?[[p.delay,p.x,p.y,p.z]]:null
    const {cards,width,height,bottom}=rig
    const horiz=Math.hypot(p.vx,p.vy),cs=horiz?p.vx/horiz:0,sn=horiz?p.vy/horiz:0
    let u=horiz,v=p.vz,x=0,z=p.z,t=0,next=p.x>=cards[0].x?1:0,passed=false,first=null
    let hit=null,peak=z,stop='ground'
    const finish=()=>({hit,passed,first,peak,t:t+p.delay,points,stop})
    const point=(at,h,f)=>[p.delay+at,p.x+cs*h,p.y+sn*h,f]
    while(t<1.6){
      const k=drag*rate(Math.sqrt(u*u+v*v),p.d)
      const um=u-.5*step*k*u,vm=v-.5*step*(G+k*v)
      const mid=drag*rate(Math.sqrt(um*um+vm*vm),p.d)
      const a=-k*u,b=-G-k*v
      const nx=x+step*um,nz=z+step*vm
      const hp=q=>x+q*(u+.5*a*q),zp=q=>z+q*(v+.5*b*q)
      let until=step
      if(nz<=0)until=2*z/(Math.sqrt(Math.max(0,v*v-2*b*z))-v)
      if(cs>0&&p.x+cs*nx>=cards[next].x){
        const j=next,c=cards[j],dx=(c.x-p.x)/cs-x
        const q=2*dx/(u+Math.sqrt(Math.max(0,u*u+2*a*dx)))
        if(q<=until+1e-11){
          const h=hp(q),uCard=width/2+1000*(p.y+sn*h-c.y),vCard=1000*zp(q)-bottom
          if(vCard>=0)passed=true
          const crossing={card:j,u:uCard,v:vCard,t:p.delay+t+q}
          if(!first)first=crossing
          if(uCard>=0&&uCard<=width&&vCard>=0&&vCard<=height){
            hit={...crossing,radius:p.radius,source:p.source,id:p.id}
            stop='card'
          }else if(j===1)stop='exit'
          else next=1
          if(hit||j===1)until=q
        }
      }
      peak=Math.max(peak,zp(until))
      if(b<0&&v>0&&v+b*until<0)peak=Math.max(peak,zp(-v/b))
      if(nz<=0||hit||stop==='exit'){
        if(points)points.push(point(t+until,hp(until),Math.max(0,zp(until))))
        t+=until
        return finish()
      }
      x=nx;z=nz;t+=step
      u-=step*mid*um
      v-=step*(G+mid*vm)
      if(points)points.push(point(t,x,z))
    }
    throw Error('Outside flight window')
  }

  function results(hits,rig){
    const cards=[0,1].map(j=>Marks.disks(hits.filter(h=>h.card===j),rig.width,rig.height,rig.px,rig.min))
    const [a,b]=cards
    return {count:a.count+b.count,area:a.area+b.area,high:Math.max(a.high,b.high),
      near:a.count,far:b.count,nearArea:a.area,farArea:b.area,nearHigh:a.high,farHigh:b.high,
      border:a.border+b.border,small:a.small+b.small}
  }
  function run(s,shoe,variant=ref,options={}){
    const rig=geometry(s,options.rig),cloud=options.cloud||packets(s,shoe)
    let off=0,ground=0,exits=0,rear=0,cross=0,toe=0,barred=0,volume=0,landed=0
    const hits=[],traces=[]
    for(const item of cloud){
      const p=launch(item,s,variant),r=trace(p,rig,options),vol=Math.PI/6*1e9*p.d**3
      volume+=vol
      const unreachable=p.speed<Math.min(bound(p,rig,0),bound(p,rig,1))
      if(unreachable)barred++
      if(r.hit) {
        if(unreachable)throw Error('Ballistic bound violated')
        hits.push(r.hit)
        landed+=vol
        if(p.source==='heel'){rear++;if(r.hit.card===1)cross++}
        else toe++
      }else {
        if(r.passed)off++
        if(r.stop==='ground')ground++
        else exits++
      }
      if(options.traces)traces.push({...r,p})
    }
    const metrics={...results(hits,rig),hits:hits.length,rear,cross,foreHits:toe,off,ground,exits,barred,volume,landed}
    return options.traces?{...metrics,hitsList:hits,traces,rig}:metrics
  }
  return {P,ref,G,sample,random,geometry,packets,launch,rate,floorSpeed,bound,trace,results,run}
})
