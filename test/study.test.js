'use strict'
const {test}=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs')
const {F,P,shoes,read,file,arms,cohort,fields}=require('../study/lib')
const {grid}=require('../study/select')
const selected=read('selected.json')
function rows(key){
  const [head,...r]=fs.readFileSync(file(key+'.csv'),'utf8').trimEnd().split('\n')
  return r.map(s=>{
    const v=s.split(',')
    return Object.fromEntries(head.split(',').map((h,i)=>[h,isNaN(+v[i])?v[i]:+v[i]]))
  })
}
test('three seed streams do not overlap and round-trip through the input files',()=>{
  const seeds=new Set()
  for(const phase of Object.keys(P.cohorts)){
    const cases=cohort(phase)
    assert.deepEqual(rows(phase+'-inputs'),cases)
    for(const x of cases){
      assert.ok(!seeds.has(x.seed))
      seeds.add(x.seed)
    }
  }
  assert.equal(seeds.size,832)
})
test('screen budget and both heel parameters are fully crossed',()=>{
  const moves=grid('motion'),heels=grid('design')
  assert.equal(moves.length,28)
  for(const m of moves)assert.ok(m.heel+m.toe>=170)
  assert.equal(heels.length,25)
  for(const shoe of shoes){
    assert.deepEqual(selected[shoe].motion,{...F.ref,heel:70})
    assert.deepEqual(selected[shoe].free,{...F.ref,radius:8,groove:-24})
  }
  assert.equal(selected.trainer.design.radius,8)
  assert.deepEqual(selected.flat.design,F.ref)
})
test('held-out and stress rows agree with new flights on sampled IDs in every arm',()=>{
  for(const phase of ['holdout','stress']){
    const data=rows(phase)
    assert.equal(data.length,22*P.cohorts[phase].n)
    for(const r of data.filter(x=>x.id%47===1||x.id===P.cohorts[phase].n)){
      const gen=F.run(F.sample(phase,r.id),r.shoe,arms(selected[r.shoe])[r.arm])
      for(const k of Object.keys(gen))assert.ok(Math.abs(r[k]-gen[k])<1e-7,k)
    }
  }
})
test('the average and strict joint criteria select different priorities',()=>{
  for(const r of Object.values(read('holdout.json'))){
    assert.ok(fields.every(k=>r.heel[k]<r.split[k]&&r.split[k]<r.reference[k]))
    assert.ok(r.heel.allLess<r.split.allLess)
    assert.ok(r.heel.lessButWetter>0&&r.heel.lessButHigher>0)
    assert.equal(r.round.passes,false);assert.equal(r.open.passes,false)
    assert.ok(r.round.high<r.reference.high&&r.round.area>r.reference.area&&r.round.count>r.reference.count)
  }
})
test('each named counterexample can be replayed',()=>{
  for(const shoe of shoes){
    const entry=read('holdout.json')[shoe].motion.examples
    const replay=(name,condition)=>{
      const s=F.sample('holdout',entry[name])
      assert.ok(condition(F.run(s,shoe),F.run(s,shoe,selected[shoe].motion)))
    }
    replay('lower',(a,b)=>fields.every(k=>b[k]<a[k]))
    replay('trade',(a,b)=>b.count<a.count&&b.area>a.area)
    replay('higher',(a,b)=>b.count<a.count&&b.high>a.high)
  }
})
test('drag terminal balance and external fall-speed discrepancies are reported',()=>{
  const r=rows('terminal')
  assert.equal(r.length,12)
  for(const x of r){
    const v=x.sphere_ms
    assert.ok(Math.abs(F.rate(v,x.diameter_mm/1000)*v-F.G)<2e-6)
    assert.ok(Math.abs(100*(v/x.measured_ms-1)-x.error_pct)<1e-5)
  }
  assert.ok(r.some(x=>x.error_pct>6)&&r.some(x=>x.error_pct< -4))
})
test('method and source-share changes are visible in published data',()=>{
  const mix=rows('mix'),sensitivity=rows('sensitivity')
  for(const shoe of shoes){
    const order=v=>mix.filter(x=>x.shoe===shoe&&x.fraction===v).sort((a,b)=>a.loss-b.loss)[0].arm
    assert.equal(order(.3),'forefoot');assert.equal(order(.4),'heel')
    for(const r of sensitivity.filter(x=>x.shoe===shoe&&x.setting==='neutral'&&['round','open'].includes(x.arm)))
      assert.deepEqual([r.dCount,r.dArea,r.dHigh],[0,0,0])
  }
})
test('cross-solver audit, grid refinements and image fixtures meet their stated checks',()=>{
  const flights=rows('flight')
  assert.equal(flights.reduce((n,x)=>n+x.drops,0),54376)
  assert.ok(flights.every(x=>!x.different&&x.max_abs_mm<.024&&x.max_abs_ms<.017))
  assert.ok(rows('resolution').filter(x=>x.key==='hits').every(x=>x.max===0))
  assert.ok(rows('photo').some(r=>r.kind==='straight'&&r.offset_px===0&&r.threshold===148&&r.area_mm2===142))
})
