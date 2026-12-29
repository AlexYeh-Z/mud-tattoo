'use strict'
const {test}=require('node:test'),assert=require('node:assert/strict')
const {F,shoes,cohort,read,arms}=require('../study/lib')
const equal=(a,b,eps=1e-8)=>assert.ok(Math.abs(a-b)<eps,[a,b].join(' vs '))
const s=F.sample('holdout',7),rig=F.geometry(s)
const p={x:0,y:0,z:.1,d:.001,id:0,source:'heel',vx:1,vy:0,vz:1,radius:1,delay:0}
test('no-drag crossing agrees with a parabola and the first target absorbs it',()=>{
  const r=F.trace(p,rig,{drag:0,traces:true}),t=rig.cards[0].x
  assert.equal(r.hit.card,0);equal(r.t,t);equal(r.hit.u,50)
  equal(r.hit.v,1000*(t-.5*F.G*t*t))
  equal(r.peak,.1+.5/F.G);equal(r.points.at(-1)[1],t)
})
test('first miss can reach the second card, with lateral displacement',()=>{
  const q={...p,vx:2,vy:.6,y:.03,vz:1.5}
  const r=F.trace(q,rig,{drag:0})
  assert.equal(r.first.card,0);assert.ok(r.first.u>100)
  assert.equal(r.hit.card,1);equal(r.hit.u,75.5)
  const a=F.trace({...q,vy:2},rig)
  assert.equal(a.stop,'exit');assert.equal(a.hit,null);assert.ok(a.passed)
})
test('release beyond near card, ground interception and high misses are distinct',()=>{
  assert.equal(F.trace({...p,x:.19,y:.12,vx:2,vz:2},rig).hit.card,1)
  assert.equal(F.trace({...p,z:.01,vz:-1},rig).stop,'ground')
  assert.ok(F.trace({...p,z:.6,vx:3},rig).passed)
  const up=F.trace({...p,vx:0,vz:0},rig,{drag:0})
  equal(up.t,Math.sqrt(.2/F.G))
  assert.equal(F.trace({...p,vx:-1},rig).hit,null)
  assert.throws(()=>F.trace(p,rig,{dt:0}))
})
test('ballistic minimum under the best elevation',()=>{
  for(const rise of [-.027,0,.091]){
    const d=.23,theta=Math.atan((rise+Math.hypot(d,rise))/d),v=F.floorSpeed(d,rise)
    const t=d/(v*Math.cos(theta))
    equal(v*t*Math.sin(theta)-F.G*t*t/2,rise)
  }
  equal(F.floorSpeed(0,.05),Math.sqrt(.1*F.G))
})
test('drop speeds decay horizontally, paths retain azimuth, smaller drops slow more',()=>{
  const a=F.trace({...p,d:.0005,vx:1.4,vy:.18},rig,{traces:true})
  const b=F.trace({...p,d:.002,vx:1.4,vy:.18},rig)
  assert.ok(a.t>b.t&&b.t>.115/1.4)
  for(const [,x,y] of a.points)equal(y,.18*x/1.4)
  assert.ok(F.rate(0,.0004)>0)
  assert.ok(Number.isFinite(F.rate(30,.001)))
})
test('sources can be isolated and a null steering law gives identical outcomes',()=>{
  for(const shoe of shoes){
    const a=F.run({...s,fraction:0},shoe),b=F.run({...s,fraction:0},shoe,{heel:60,radius:8,groove:24})
    assert.deepEqual(a,b);assert.equal(a.near,0);assert.equal(a.rear,0)
    assert.equal(F.run({...s,fraction:1},shoe).foreHits,0)
    const z={...s,turn:0,guide:0}
    assert.deepEqual(F.run(z,shoe),F.run(z,shoe,{radius:8,groove:-24}))
  }
})
test('case generators agree across shoes in release size, speed quantile and source',()=>{
  const a=F.packets(s,'trainer'),b=F.packets(s,'flat')
  a.forEach((x,i)=>{
    assert.equal(x.source,b[i].source);assert.equal(x.d,b[i].d);assert.equal(x.delay,b[i].delay)
    if(x.source==='heel')equal(x.speed/b[i].speed,19/17)
    else equal(x.speed,b[i].speed)
  })
  assert.throws(()=>F.sample('holdout',0));assert.throws(()=>F.sample('stress',193))
})
test('a cloud accounts for every drop and no liquid appears upon changing the heel',()=>{
  for(const shoe of shoes)for(const a of cohort('stress').filter(c=>c.id%8===1)){
    const ref=F.run(a,shoe)
    for(const v of Object.values(arms(read('selected.json')[shoe]))){
      const r=F.run(a,shoe,v)
      assert.equal(r.hits+r.exits+r.ground,a.n)
      assert.equal(r.rear+r.foreHits,r.hits)
      assert.equal(r.area,r.nearArea+r.farArea)
      assert.equal(r.high,Math.max(r.nearHigh,r.farHigh))
      assert.equal(r.volume,ref.volume)
      assert.ok(r.landed<=r.volume&&r.hits+r.off<=a.n)
    }
  }
})
test('the clock includes every hit by the end of each film',()=>{
  const draw=require('../site/draw')(F)
  for(const [shoe,id,v] of [['trainer',73,{heel:70}],['flat',105,{heel:70}],['trainer',166,{radius:8}],['flat',270,{radius:8}]]){
    for(const r of draw.pair(shoe,id,v)){
      assert.ok(r.end<.7)
      assert.equal(draw.slice(r,0).count,0)
      assert.equal(draw.slice(r,.7).area,r.area)
      assert.equal(draw.slice(r,.7).high,r.high)
    }
  }
})
