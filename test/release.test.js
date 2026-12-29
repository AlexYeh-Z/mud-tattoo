'use strict'
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {root,shoes}=require('../study/lib')
const read=(p,encoding='utf8')=>fs.readFileSync(path.join(root,p),encoding)
test('offline artifact includes code, licenses and both languages',()=>{
  const html=read('index.html')
  for(const name of ['src/flight.js','src/marks.js','src/log.js','site/app.js','site/camera.js','site/draw.js','LICENSE','site/OFL.txt'])
    assert.ok(html.includes(read(name)),name)
  assert.ok(html.includes(read('site/SourceSerif4-Regular.woff2','base64')))
  assert.ok(html.includes("connect-src 'none'")&&html.includes('泥点纹身')&&html.includes('Mud Tattoo'))
  assert.doesNotMatch(html,/@@|<script[^>]*\ssrc=|<(img|iframe)[^>]*\ssrc=["']http|XMLHttpRequest|localStorage|sessionStorage|navigator\.sendBeacon|\bfetch\(/i)
  const ids=[...html.split('<body')[1].split('<script>')[0].matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])
  assert.equal(ids.length,new Set(ids).size)
})
test('all four WebP films use the same 71 clock positions, holds and source credits',()=>{
  for(const shoe of shoes)for(const line of ['motion','edge']){
    const buf=read('media/'+shoe+'-'+line+'.webp',null)
    assert.equal(buf.toString('ascii',8,12),'WEBP')
    assert.equal(buf.readUInt32LE(4)+8,buf.length)
    const delays=[]
    for(let i=12;i+8<=buf.length;){
      const a=buf.toString('ascii',i,i+4),n=buf.readUInt32LE(i+4)
      if(a==='ANMF')delays.push(buf.readUIntLE(i+20,3))
      if(a==='VP8X'){
        assert.equal(buf.readUIntLE(i+12,3)+1,1040);assert.equal(buf.readUIntLE(i+15,3)+1,776)
      }
      i+=8+n+n%2
    }
    assert.equal(delays.length,71)
    assert.deepEqual(delays,[...Array(71)].map((_,i)=>i===70?2800:i===0?1120:i===20||i===40?960:i%10===0?420:85))
    assert.ok(buf.includes('tools/movies.js')&&buf.includes('MIT, Mud Tattoo'))
  }
})
test('coupon files are reproducible and every edge has one reversed mate',()=>{
  const {make}=require('../tools/coupons')
  for(const shoe of shoes)for(const [r,y,key] of [[0,0,'control'],[8,0,'round'],[8,-24,'angled']]){
    const b=read('models/'+shoe+'-'+key+'.stl',null)
    assert.ok(make(shoe,r,y).equals(b))
    const n=b.readUInt32LE(80)
    assert.equal(b.length,84+50*n);assert.ok(b.includes('NEVER WEAR'))
    const edges=new Set()
    for(let i=0;i<n;i++){
      const t=[0,1,2].map(j=>b.subarray(96+i*50+j*12,108+i*50+j*12).toString('hex'))
      for(let j=0;j<3;j++){
        const k=t[j]+t[(j+1)%3];assert.ok(!edges.has(k));edges.add(k)
      }
    }
    for(const k of edges)assert.ok(edges.has(k.slice(24)+k.slice(0,24)))
  }
})
test('guide contains the blank form and individual text widgets',()=>{
  const pdf=read('output/pdf/mud-tattoo.pdf','latin1')
  assert.ok(pdf.startsWith('%PDF-')&&pdf.includes('/AcroForm'))
  assert.equal((pdf.match(/\/Subtype \/Widget\b/g)||[]).length,100)
  assert.equal((pdf.match(/\/Type \/Page\b/g)||[]).length,8)
})
test('local publication links and image references point at existing files',()=>{
  const files=['README.md','CONTRIBUTING.md','models/README.md',...fs.readdirSync(path.join(root,'docs')).filter(x=>x.endsWith('.md')).map(x=>'docs/'+x)]
  for(const name of files){
    const md=read(name)
    for(const m of md.matchAll(/\]\(([^)\s]+)\)/g)){
      if(/^https?:|^#/.test(m[1]))continue
      const target=decodeURIComponent(m[1].split('#')[0])
      const full=path.resolve(root,path.dirname(name),target)
      assert.ok(full.startsWith(root+path.sep)&&fs.existsSync(full),name+' → '+target)
    }
  }
})
