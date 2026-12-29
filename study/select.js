'use strict'
// Only the screen stream is available to the selector. Lower-is-better per field.
const {F,P,shoes,fields,cohort,batch,score,allowed,totals,params,csv,json}=require('./lib')
function grid(line){
  const choices=[]
  if(line==='motion'){
    for(const a of P.actions.steps)for(const b of P.actions.steps)
      if(a+b<=P.actions.budget)choices.push({...F.ref,heel:100-a,toe:100-b})
  }else{
    for(const r of P.heels.radii)for(const yaw of P.heels.grooves)
      choices.push({...F.ref,radius:r,groove:yaw})
  }
  return choices
}
function rank(rows,ref,weights=P.weights,guard=P.guard){
  return rows.filter(x=>!guard||allowed(x,ref,guard)).sort((a,b)=>score(a,ref,weights)-score(b,ref,weights))[0]
}
function select(){
  const ss=cohort('screen'),candidates=[],selected={},preferences=[]
  csv('screen-inputs',ss)
  for(const shoe of shoes){
    const ref=totals(batch(ss,shoe,F.ref))
    const chosen={}
    for(const line of ['motion','design']){
      const rows=grid(line).map(v=>{
        const a=totals(batch(ss,shoe,v))
        return {shoe,line,...v,...a,score:score(a,ref),eligible:+allowed(a,ref)}
      })
      for(const x of rows)x.pareto=+!rows.some(y=>fields.every(k=>y[k]<=x[k])&&fields.some(k=>y[k]<x[k]))
      const pick=rank(rows,ref)
      chosen[line]=params(pick)
      if(line==='design')chosen.free=params(rank(rows,ref,P.weights,null))
      for(const [label,w,guard] of [
        ['equal',P.weights,P.guard],['count',[3,1,1],P.guard],['area',[1,3,1],P.guard],['high',[1,1,3],P.guard],
        ['strict',P.weights,{far:0,off:0}],['relaxed',P.weights,{far:.5,off:1}],['unguarded',P.weights,null]]){
        const variant=rank(rows,ref,w,guard)
        preferences.push({shoe,line,rule:label,...params(variant),loss:score(variant,ref,w),dFar:variant.far-ref.far,dOff:variant.off-ref.off})
      }
      for(const x of rows)candidates.push({...x,picked:+(x===pick)})
    }
    selected[shoe]=chosen
  }
  csv('candidates',candidates)
  csv('preferences',preferences)
  json('selected',selected)
  return selected
}
module.exports={grid,rank,select}
if(require.main===module)console.log(select())
