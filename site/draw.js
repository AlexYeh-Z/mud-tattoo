// Shared analytical drawing for Canvas and the repository films. Coordinates in view units.
(function(root,make){
  if(typeof module==='object'&&module.exports)module.exports=make
  else root.Drawing=make(root.Flight)
})(globalThis,function(F){
  'use strict'
  const col={paper:'#fcfbf6',ink:'#123344',muted:'#405e69',blue:'#0c658d',teal:'#08705d',
    old:'#974600',rule:'#b9c9c5',heel:'#343c58',toe:'#007ca7',pale:'#d5eae8'}
  function txt(c,s,x,y,size,ink=col.ink,align='left',weight=500){
    c.font=weight+' '+size+'px Arial, "PingFang SC", sans-serif'
    c.fillStyle=ink;c.textAlign=align;c.textBaseline='alphabetic';c.fillText(s,x,y)
  }
  function box(c,x,y,w,h,r,fill,stroke,lw=1){
    c.beginPath()
    if(r)c.roundRect(x,y,w,h,r)
    else c.rect(x,y,w,h)
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}
  }
  function line(c,pts,ink=col.ink,lw=1,dash=[]){
    c.beginPath();c.setLineDash(dash)
    pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
    c.lineWidth=lw;c.strokeStyle=ink;c.stroke();c.setLineDash([])
  }
  function dot(c,x,y,r,ink,edge){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=ink;c.fill()
    if(edge){c.strokeStyle=edge;c.lineWidth=1.2;c.stroke()}
  }
  function shoeProfile(c,shoe,angle,L,X,Y,Z,radius){
    const trainer=shoe==='trainer',dark=col.ink
    const path=(paint,weight=2)=>{
      if(paint){c.fillStyle=paint;c.fill()}
      c.lineJoin='round';c.lineWidth=weight;c.strokeStyle=dark;c.stroke()
    }
    c.save()
    c.translate(X,Y);c.rotate(angle);c.scale(Z,Z)
    // The rear point is (-L, 0) in the sole coordinate system.
    const sole=trainer?17:10
    c.beginPath();c.moveTo(-L+5,-sole)
    if(trainer){
      c.bezierCurveTo(-L+2,-37,-L+4,-68,-L+13,-74)
      c.bezierCurveTo(-L+24,-80,-L+46,-48,-L+78,-67)
      c.lineTo(-L+96,-79);c.lineTo(-L+108,-73);c.lineTo(-L+151,-45)
      c.bezierCurveTo(-14,-38,31,-54,44,-37)
    }else{
      c.bezierCurveTo(-L-1,-30,-L+1,-63,-L+8,-62)
      c.bezierCurveTo(-L+20,-64,-L+22,-32,-L+51,-28)
      c.bezierCurveTo(-99,-24,-68,-27,-45,-37)
      c.bezierCurveTo(-20,-49,28,-52,43,-30)
    }
    c.lineTo(32,-sole-7);c.lineTo(-L+6,-sole+1);c.closePath()
    path(trainer?'#cde4e9':'#d9e6dc',2.9)
    if(trainer){
      c.beginPath();c.moveTo(-L+6,-54);c.quadraticCurveTo(-L+58,-34,-L+92,-55)
      c.lineTo(-L+108,-39);c.quadraticCurveTo(-L+71,-8,-L+61,-22)
      c.lineTo(-L+18,-29);c.closePath();path('#a4cacd',2.2)
      for(let i=0;i<4;i++){
        const a=-L+97+12*i,h=-72+i*7
        line(c,[[a,h+6],[a+10,h-1]],dark,4)
      }
      for(let i=0;i<4;i++)dot(c,-L+113+9*i,-33,1.8,dark)
    }else{
      c.beginPath();c.moveTo(-L+16,-54);c.bezierCurveTo(-122,-15,-55,-18,-37,-39)
      path(null,2.4)
      line(c,[[-32,-39],[-24,-19]],dark,3)
    }
    c.beginPath();c.moveTo(-L,-sole)
    c.bezierCurveTo(-L+56,-sole-4,-56,-sole+3,-8,-sole-3)
    c.quadraticCurveTo(29,-sole-7,43,trainer?-39:-31)
    c.quadraticCurveTo(57,trainer?-28:-21,36,-13)
    c.quadraticCurveTo(15,-1,0,0)
    c.lineTo(-L+radius,0);c.quadraticCurveTo(-L,0,-L,-radius)
    c.closePath();path('#f9f4e6',3)
    if(trainer)for(let i=0;i<9;i++)line(c,[[-L+12+20*i,-6],[-L+10+20*i,0]],dark,2.6)
    else line(c,[[-L+6,-6],[-L+43,-6]],dark,2.4)
    c.restore()
  }
  function slice(r,time) {
    if(time>=r.traces.at(-1).p.delay&&time>=Math.max(...r.traces.map(q=>q.t)))return r
    const list=r.hitsList.filter(h=>h.t<=time)
    return {...F.results(list,r.rig),hitsList:list,hits:list.length,
      off:r.traces.filter(q=>!q.hit&&q.passed&&q.t<=time).length}
  }
  function pair(shoe,id,change,overrides={}){
    const s={...F.sample('holdout',id),...overrides}
    return [F.ref,{...F.ref,...change}].map(variant=>{
      const r=F.run(s,shoe,variant,{traces:true})
      return {...r,s,shoe,variant,end:Math.max(...r.traces.map(q=>q.t))}
    })
  }
  // One 488 by 320 panel, side projection and two face-on cards.
  function panel(c,r,ms,x0,y0,W,accent,zh=false,misses=true,source='both'){
    const T=ms/1000,K=W/488
    const X=x=>35+575*x,Y=z=>301-575*z,top=Y(.46),base=Y(.10)
    const snap=slice(r,T),a=r.s.angle*Math.PI/180,L=F.P.shoes[r.shoe].arm
    c.save();c.translate(x0,y0);c.scale(K,K)
    c.lineJoin='round';c.lineCap='round'
    const sx=318,sw=70,h=sw*3.6,sy=35
    const labels=zh?['近卡','远卡']:['Near','Far']
    for(let j=0;j<2;j++){
      const x=X(r.rig.cards[j].x)
      line(c,[[x,top],[x,base]],'#92a7a7',2,[3,5])
      line(c,[[x-4,base],[x+4,base]],col.muted,1.8)
      txt(c,labels[j],x,21,18,col.muted,'center',600)
    }
    line(c,[[8,Y(0)],[283,Y(0)]],col.ink,2)
    line(c,[[8,base],[288,base]],'#b7c8c4',1.5,[5,4])
    for(let i=0;i<6;i++)line(c,[[X(L)-9+i*6,304],[X(L)-12+i*6,308]],'#587b7b',1)
    shoeProfile(c,r.shoe,a,L*1000,X(L),Y(0),.575,r.variant.radius)
    c.save()
    c.beginPath();c.rect(0,27,299,275);c.clip()
    // Draw trajectories only through the chosen instant, including the last interpolated point.
    for(const live of [false,true])for(const q of r.traces){
      const p=q.p
      if(source!=='both'&&p.source!==source)continue
      if(T<p.delay||!!q.hit!==live||(!q.hit&&!misses))continue
      const stroke=col[p.source],heel=p.source==='heel',active=T<q.t
      let px=X(p.x),py=Y(p.z)
      c.beginPath();c.moveTo(px,py)
      for(let j=1;j<q.points.length;j++){
        const curr=q.points[j],prev=q.points[j-1]
        const f=Math.min(1,(T-prev[0])/(curr[0]-prev[0]))
        px=X(prev[1]+f*(curr[1]-prev[1]))
        py=Y(prev[3]+f*(curr[3]-prev[3]))
        c.lineTo(px,py)
        if(curr[0]>=T)break
      }
      c.setLineDash(heel?[5,4]:[])
      c.lineWidth=live?1.85:1.25
      c.globalAlpha=live?(active?.72:.46):(active?.27:.125)
      c.strokeStyle=stroke;c.stroke();c.setLineDash([])
      c.globalAlpha=1
      if(active)dot(c,px,py,2.2+p.d*750,stroke,'#ffffff')
      else if(live)dot(c,px,py,3,accent,'#fff')
    }
    c.restore()
    for(const [s,x,z] of [['heel',L*(1-Math.cos(a)),L*Math.sin(a)],['toe',L+.012,.018]]){
      dot(c,X(x),Y(z),5.4,col[s],'#fff')
    }
    // Face-on marker sizes are enlarged for visibility. The statistics use the native mask.
    for(let j=0;j<2;j++){
      const x=sx+j*83,by=sy+h
      txt(c,labels[j],x+sw/2,21,19,col.ink,'center',600)
      box(c,x,sy,sw,h,0,'#ffffff','#8da7a7',1.4)
      c.save();c.beginPath();c.rect(x,sy,sw,h);c.clip()
      for(let i=1;i<6;i++)line(c,[[x,sy+i*h/6],[x+sw,sy+i*h/6]],'#dfebe7',1.35)
      for(const spot of snap.hitsList){
        const dim=source!=='both'&&source!==spot.source
        if(spot.card!==j)continue
        const xx=x+spot.u*sw/100,yy=by-spot.v*h/360
        const rad=Math.max(2.15,spot.radius*1.95)
        c.globalAlpha=dim?.16:.89
        if(spot.source==='toe')box(c,xx-rad,yy-rad,rad*2,rad*2,0,col.toe)
        else dot(c,xx,yy,rad,col.heel)
        c.globalAlpha=1
      }
      c.restore()
      const n=j?snap.far:snap.near,h0=j?snap.farHigh:snap.nearHigh
      if(n){
        const y=by-h0*h/360
        line(c,[[x-3,y],[x+sw+3,y]],accent,2)
      }
      txt(c,String(n),x+sw/2,311,21,accent,'center',700)
    }
    c.restore()
    return snap
  }
  return {col,txt,box,line,dot,shoeProfile,slice,pair,panel}
})
