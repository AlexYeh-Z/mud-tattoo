'use strict'
const {F,shoes,arms,read,csv,cohort}=require('./lib')
const M=require('../src/marks')

// Six dark rectangles in mm, with one overlapping pair. Known union 142 mm².
// Project independently with an analytic inverse, without using Marks.projection.
function card(kind){
  const rects=[[8,12,12,16],[30,84,36,92],[34,88,40,94],[65,190,76,193],[21,289,24,294],[85,318,86,320]]
  const rate=kind==='coarse'?1:kind==='dense'?6:4
  const k=kind==='straight'?0:.18,skew=kind==='straight'?0:rate*11
  const sx=100*rate,sy=360*rate,width=sx+skew+20,height=sy+24
  const data=new Uint8ClampedArray(width*height*4)
  data.fill(255)
  const map=([u,v])=>[10+(sx*u+skew*v)/(1+k*v),12+sy*v/(1+k*v)]
  const quad=[[0,0],[1,0],[1,1],[0,1]].map(map)
  for(let row=0;row<height;row++){
    const b=row+.5-12,v=b/(sy-k*b),y=360*(1-v)
    for(const [i,[x0,y0,x1,y1]] of rects.entries()){
      if(y<y0||y>=y1)continue
      for(let col=0;col<width;col++){
        const x=100*((col+.5-10)*(1+k*v)-skew*v)/sx
        if(x<x0||x>=x1)continue
        const p=4*(row*width+col)
        data[p]=data[p+1]=data[p+2]=i===4?143:61
      }
    }
  }
  return {raw:{data,width,height},quad}
}
function photo(){
  const result=[]
  for(const kind of ['straight','perspective','dense','coarse']){
    const {raw,quad}=card(kind)
    for(const offset of [0,1,3]){
      const q=quad.map(([x,y],i)=>[x+(i%2?-offset:offset),y+(i<2?offset:-offset)])
      const field=M.rectify(raw,q)
      for(const threshold of [138,148,158]){
        const r=M.count(field,threshold)
        result.push({kind,offset_px:offset,threshold,count:r.count,area_mm2:r.area,top_mm:r.high,
          dCount:r.count-5,dArea:r.area-142,dHigh:r.high-320})
      }
    }
  }
  csv('photo',result)
}
function margins(pick){
  const ss=cohort('holdout'),rows=[]
  for(const shoe of shoes){
    const variants=arms(pick[shoe])
    const base=ss.map(s=>F.run(s,shoe))
    for(const arm of ['heel','forefoot','split','round','open']){
      const data=ss.map((s,i)=>{
        const r=F.run(s,shoe,variants[arm]),a=base[i]
        return [r.count-a.count,r.area-a.area,r.high-a.high]
      })
      for(const [count,area,height] of [[0,0,0],[1,2,2],[2,5,10]]){
        const lim=[count,area,height]
        const n=f=>data.filter(f).length
        rows.push({shoe,arm,count,area,height,
          allLess:n(d=>d.every((v,i)=>v< -lim[i])),
          anyWorse:n(d=>d.some((v,i)=>v>lim[i])),
          lessButWetter:n(d=>d[0]< -count&&d[1]>area),
          lessButHigher:n(d=>d[0]< -count&&d[2]>height),
          inside:n(d=>d.every((v,i)=>Math.abs(v)<=lim[i]))})
      }
    }
  }
  csv('margins',rows)
}
module.exports={card,photo,margins}
if(require.main===module){photo();margins(read('selected.json'))}
