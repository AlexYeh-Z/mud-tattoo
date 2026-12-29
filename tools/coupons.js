'use strict'
// Binary STL, mm. The top is the fixture side. Never wear a test piece.
const {P,root,shoes}=require('../study/lib')
const fs=require('node:fs'),path=require('node:path')
const minus=(a,b)=>a.map((x,i)=>x-b[i])
const cross=(a,b)=>a.map((_,i)=>a[(i+1)%3]*b[(i+2)%3]-b[(i+1)%3]*a[(i+2)%3])
function make(shoe,radius,groove){
  if(!shoes.includes(shoe)||!P.heels.radii.includes(radius)||!P.heels.grooves.includes(groove))throw Error('Outside coupon grid')
  const width=P.shoes[shoe].width*1000
  const xs=radius?Array.from({length:25},(_,i)=>radius*(1-Math.cos(i*Math.PI/48))):[0]
  for(let x=radius+2;x<=48;x+=2)xs.push(x)
  const sections=xs.map(x=>{
    const base=x>=radius?0:radius-Math.sqrt(Math.max(0,radius**2-(x-radius)**2))
    const ys=[[-width/2,0]]
    for(const centre of [-12,0,12]){
      const y=centre+(x-24)*Math.tan(Math.PI*groove/180)
      ys.push([y-2,0],[y-1,2],[y+1,2],[y+2,0])
    }
    ys.push([width/2,0])
    return ys.map(([y,depth])=>[[x,y,base+depth],[x,y,14]].map(p=>p.map(Math.fround)))
  })
  const faces=[]
  const rect=(a,b,c,d)=>faces.push([a,b,c],[a,c,d])
  for(let i=0;i<sections.length-1;i++){
    const A=sections[i],B=sections[i+1]
    for(let j=0;j<A.length-1;j++){
      const [a,b,c,d]=[A[j],B[j],B[j+1],A[j+1]]
      rect(a[0],d[0],c[0],b[0]);rect(a[1],b[1],c[1],d[1])
      if(!j)rect(a[0],b[0],b[1],a[1])
      if(j===A.length-2)rect(c[0],d[0],d[1],c[1])
      if(!i)rect(d[0],a[0],a[1],d[1])
      if(i===sections.length-2)rect(b[0],c[0],c[1],b[1])
    }
  }
  const buf=Buffer.alloc(84+50*faces.length)
  buf.write(`Mud Tattoo / ${shoe} / R${radius} / ${groove} deg / mm / BENCH ONLY - NEVER WEAR`,'ascii')
  buf.writeUInt32LE(faces.length,80)
  let i=84
  for(const tri of faces){
    const [a,b,c]=tri,N=cross(minus(b,a),minus(c,a)),m=Math.hypot(...N)
    if(m<1e-7)throw Error('Degenerate triangle')
    for(const v of [...N.map(x=>x/m),...a,...b,...c]){buf.writeFloatLE(v,i);i+=4}
    i+=2
  }
  return buf
}
function build(){
  const dir=path.join(process.env.MUD_OUT||root,'models')
  fs.mkdirSync(dir,{recursive:true})
  for(const shoe of shoes)for(const [r,yaw,name] of [[0,0,'control'],[8,0,'round'],[8,-24,'angled']])
    fs.writeFileSync(path.join(dir,shoe+'-'+name+'.stl'),make(shoe,r,yaw))
}
if(require.main===module)build()
module.exports={make,build}
