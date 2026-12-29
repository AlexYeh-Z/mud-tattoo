'use strict'
const {test}=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const L=require('../src/log'),M=require('../src/marks'),{card}=require('../study/validation')
const demo=fs.readFileSync(path.join(__dirname,'../examples/synthetic.csv'),'utf8')
test('8-connectivity, edge contact and minimum-area filtering',()=>{
  const a=M.components(Uint8Array.of(1,0,0,1,0,1,0,0,0,0,1,0),4,3,1,2)
  assert.deepEqual(a,{count:1,area:3,high:3,small:1,border:1})
})
test('a joining deposit can lower the count and increase the area',()=>{
  const w=[{u:10,v:10,radius:2},{u:16,v:10,radius:2}]
  const a=M.disks(w,20,20),b=M.disks([...w,{u:13,v:10,radius:2}],20,20)
  assert.equal(a.count,2);assert.equal(b.count,1);assert.ok(b.area>a.area)
  assert.deepEqual(a,M.disks([...w,...w],20,20))
  assert.equal(M.disks([],20,20).high,0)
  const top=M.disks([{u:0,v:20,radius:2}],20,20)
  assert.equal(top.high,20);assert.equal(top.area,a.area/8);assert.equal(top.border,1)
})
test('synthetic physical reference has a known union area, count and top',()=>{
  const {raw,quad}=card('straight'),field=M.rectify(raw,quad)
  const r=M.count(field,148,.5,true)
  assert.equal(r.count,5);assert.equal(r.area,142);assert.equal(r.high,320)
  assert.equal(r.lips.reduce((a,b)=>a+b.area,0),142)
  assert.equal(r.mask.reduce((a,b)=>a+b,0),16*142)
  assert.equal(M.count(field,138).count,4)
  assert.equal(M.count(field,143).area,127)
})
test('skewed quad, reversed coordinates, degenerate corners and low resolution',()=>{
  const {raw,quad}=card('perspective')
  const r=M.count(M.rectify(raw,quad))
  assert.equal(r.count,5);assert.ok(Math.abs(r.area-142)<3);assert.equal(r.high,320)
  assert.throws(()=>M.rectify(raw,quad.slice().reverse()))
  assert.throws(()=>M.rectify(raw,[[0,0],[10,0],[0,10],[1,0]]))
  assert.throws(()=>M.rectify(raw,[[0,0],[100000,1],[4,5],[1,6]]))
  const a=card('coarse');assert.ok(M.rectify(a.raw,a.quad).sourceDensity<1.1)
})
test('transparent pixels are treated as paper',()=>{
  const img={width:2,height:2,data:new Uint8ClampedArray(16)}
  const field=M.rectify(img,[[0,0],[2,0],[2,2],[0,2]],2,2,1)
  assert.equal(M.count(field).count,0)
})
test('balanced order, limited vocabulary and dry versus absent',()=>{
  assert.equal(L.orders.filter(x=>x==='AB').length,3)
  for(const shoe of L.shoes)for(const contrast of L.contrasts){
    const raw=L.blank(shoe,contrast)
    const r=L.analyze(raw)
    assert.equal(r.total,0);assert.equal(r.stats.count.mean,null)
    assert.equal(L.analyze('\uFEFF'+raw.replaceAll('\n','\r\n')).contrast,contrast)
  }
  assert.equal(L.blank(),fs.readFileSync(path.join(__dirname,'../examples/blank.csv'),'utf8'))
  assert.throws(()=>L.blank('gym'))
})
test('demo excludes clips, stops and bad images without hiding them',()=>{
  const a=L.analyze(demo)
  assert.deepEqual(a.flags,{ok:9,bad:1,clip:1,stop:1})
  assert.equal(a.all,3);assert.equal(a.paired,4);assert.equal(a.stats.out.n,3)
  assert.equal(a.stats.count.mean,-2.5);assert.equal(a.stats.area.mean,-10.5)
  assert.equal(a.stats.high.mean,-74.75)
  assert.equal(a.deltas[1].area,9)
})
test('broken pairs, formula cells, mixed sources and impossible measurements are rejected',()=>{
  for(const [a,b] of [['demo','bench'],['trainer','flat'],['1,AB','1,BA'],['ok,14','ok,=2'],['ok,14','ok,0'],
    ['64,212','64,0'],['64,212','64,361'],['14,64','14,1'],['0,0,0,4','0,0,5,4'],['bad,,','bad,1,'],['stop','partial']]){
    const x=demo.replace(a,b)
    assert.notEqual(x,demo)
    assert.throws(()=>L.analyze(x))
  }
  assert.throws(()=>L.analyze('bad',true),/配对/)
})
