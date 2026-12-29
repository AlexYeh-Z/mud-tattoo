'use strict'
const {F,P,shoes,cohort,totals,csv,json,fields,mean,quant,score,allowed,arms}=require('./lib')
function paired(a,b,seed){
  const R=F.random(seed),N=a.length
  const n=test=>b.filter((v,i)=>test(v,a[i])).length
  const stat={n:N,...totals(b),loss:score(totals(b),totals(a)),passes:allowed(totals(b),totals(a)),
    dry:n(x=>x.count===0),wetHigh:mean(b.filter(x=>x.count).map(x=>x.high)),
    allLess:n((x,y)=>fields.every(k=>x[k]<y[k])),
    anyWorse:n((x,y)=>fields.some(k=>x[k]>y[k])),
    noWorse:n((x,y)=>fields.every(k=>x[k]<=y[k])&&fields.some(k=>x[k]<y[k])),
    lessButWetter:n((x,y)=>x.count<y.count&&x.area>y.area),
    lessButHigher:n((x,y)=>x.count<y.count&&x.high>y.high),
    moreHitsLessMarks:n((x,y)=>x.count<y.count&&x.hits>=y.hits),
    transfer:n((x,y)=>x.near<y.near&&x.far>y.far),
    offUp:n((x,y)=>x.count<y.count&&x.off>y.off)}
  for(const key of fields){
    const dif=b.map((v,i)=>v[key]-a[i][key]),means=[]
    for(let rep=0;rep<1000;rep++){
      let sum=0
      for(let i=0;i<N;i++)sum+=dif[Math.floor(R()*N)]
      means.push(sum/N)
    }
    stat[key+'Change']=mean(dif)
    stat[key+'Lower']=quant(means,.025)
    stat[key+'Upper']=quant(means,.975)
    stat[key+'Better']=dif.filter(d=>d<0).length
    stat[key+'Worse']=dif.filter(d=>d>0).length
    stat[key+'P90']=quant(b.map(x=>x[key]),.90)
  }
  return stat
}
function examples(pairs){
  const rank=(cond,key)=>pairs.filter(({a,b})=>cond(a,b)).sort((x,y)=>key(y.a,y.b)-key(x.a,x.b)).map(r=>r.id)
  const lower=rank((a,b)=>b.count<a.count&&b.area<a.area&&b.high<a.high,(a,b)=>(a.count-b.count)+(a.area-b.area)/12+(a.high-b.high)/9)
  const trade=rank((a,b)=>b.count<a.count&&b.area>a.area,(a,b)=>b.area-a.area)
  const up=rank((a,b)=>b.count<a.count&&b.high>a.high,(a,b)=>b.high-a.high)
  const swap=rank((a,b)=>b.near<a.near&&b.far>a.far,(a,b)=>b.far-a.far)
  const spills=rank((a,b)=>b.count<a.count&&b.off>a.off,(a,b)=>b.off-a.off)
  const rise=rank((a,b)=>b.area>a.area&&(b.high<a.high||b.count<a.count),(a,b)=>b.area-a.area)
  return {lower:lower[Math.floor(lower.length*.25)]||null,trade:trade[0]||null,higher:up[0]||null,swap:swap[0]||null,off:spills[0]||null,wetter:rise[0]||null}
}
function evaluate(phase,selected) {
  const ss=cohort(phase),data=[],bad=[],summary={},interactions=[]
  csv(phase+'-inputs',ss)
  for(const shoe of shoes){
    const settings=arms(selected[shoe]),result={}
    for(const name of Object.keys(settings))result[name]=[]
    for(const s of ss){
      const cloud=F.packets(s,shoe)
      for(const [arm,v] of Object.entries(settings)){
        const b=F.run(s,shoe,v,{cloud}),a=result.reference[s.id-1]||b
        result[arm].push(b)
        data.push({shoe,id:s.id,arm,...b})
        if(['motion','design','both','open','round'].includes(arm)&&(fields.some(k=>b[k]>a[k])||b.off>a.off||b.far>a.far))
          bad.push({shoe,id:s.id,arm,dCount:b.count-a.count,dArea:b.area-a.area,dHigh:b.high-a.high,dNear:b.near-a.near,dFar:b.far-a.far,dOff:b.off-a.off})
      }
    }
    const base=result.reference
    summary[shoe]={}
    for(const [name,r] of Object.entries(result)){
      summary[shoe][name]={...paired(base,r,P.cohorts[phase].seed+203),
        examples:examples(r.map((b,i)=>({id:i+1,b,a:base[i]})))}
    }
    for(const field of [...fields,'off','far']){
      const arr=base.map((a,i)=>result.both[i][field]-result.motion[i][field]-result.design[i][field]+a[field])
      interactions.push({phase,shoe,field,interaction:mean(arr),p10:quant(arr,.1),p90:quant(arr,.9),positive:arr.filter(x=>x>0).length,negative:arr.filter(x=>x<0).length})
    }
  }
  csv(phase,data);csv(phase+'-exceptions',bad);json(phase,summary)
  return interactions
}
module.exports={paired,evaluate}
if(require.main===module){
  const chosen=require('../data/selected.json')
  csv('interactions',['holdout','stress'].flatMap(name=>evaluate(name,chosen)))
}
