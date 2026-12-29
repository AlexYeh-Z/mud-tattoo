'use strict'
const {F,P,shoes,fields,cohort,batch,totals,mean,score,allowed,csv,arms}=require('./lib')
const differences=(b,r)=>({dCount:b.count-r.count,dArea:b.area-r.area,dHigh:b.high-r.high,
  dFar:b.far-r.far,dOff:b.off-r.off,loss:score(b,r),pass:+allowed(b,r)})
function sweep(selected){
  // First 96 holdout cases, after freezing selection. Never used to tune a winner.
  const cases=cohort('holdout').slice(0,96)
  const sensitivity=[],mix=[],capture=[],quality=[],motionMap=[],propagation=[]
  const variants={
    base:{},neutral:{patch:{turn:0,guide:0}},reverse:{patch:{turn:-.65,guide:-.6}},
    backwards:{patch:{turn:-.65}},lower:{rig:{bottom:65}},higher:{rig:{bottom:135}},
    wide:{rig:{width:130}},short:{rig:{height:240}},narrow:{rig:{width:75}},
    offset:{patch:{shift:25}},close:{patch:{gap:85}},apart:{patch:{gap:155}},
    lowSpread:{patch:{spread:1.35}},highSpread:{patch:{spread:3.5}},coarse:{rig:{px:2}},
    fine:{rig:{px:8}},cutoff:{rig:{min:2}},tallDrop:{patch:{size:1.4}},
    mist:{patch:{size:.65}},quick:{dt:.008},halfStep:{dt:.002},vacuum:{drag:0},strongDrag:{drag:1.35}}
  for(const shoe of shoes){
    const vs=arms(selected[shoe])
    for(const [setting,options] of Object.entries(variants)){
      const ss=cases.map(s=>({...s,...options.patch}))
      const r=totals(batch(ss,shoe,F.ref,options))
      for(const arm of ['reference','heel','forefoot','split','round','open']){
        const b=arm==='reference'?r:totals(batch(ss,shoe,vs[arm],options))
        sensitivity.push({shoe,setting,arm,n:ss.length,count:b.count,area:b.area,high:b.high,...differences(b,r)})
      }
    }
    for(const fraction of [0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1]){
      const ss=cases.map(s=>({...s,fraction}))
      const r=totals(batch(ss,shoe,F.ref))
      for(const arm of ['heel','forefoot','split']){
        const b=totals(batch(ss,shoe,vs[arm]))
        mix.push({shoe,fraction,arm,...differences(b,r)})
      }
    }
    // Perturb release *number*, leaving the shared prefix of each cloud untouched.
    // A budget for the fixture to test, not a prediction that a feature retains water.
    const originals=batch(cases,shoe,F.ref),r=totals(originals)
    for(const percent of [60,70,75,80,85,90,95,100,105,110,120,130,140]){
      for(const arm of ['heel','round','open']){
        const altered=cases.map(s=>({...s,n:Math.round(s.n*percent/100)}))
        const b=totals(batch(altered,shoe,vs[arm]))
        capture.push({shoe,arm,percent,meanN:mean(altered.map(s=>s.n)),...differences(b,r)})
      }
    }
    // A speed map without the screening constraint. Do not infer a walking cadence.
    for(let heel=60;heel<=110;heel+=10)for(let toe=60;toe<=110;toe+=10){
      const a=batch(cases,shoe,{heel,toe}),b=totals(a)
      const allLess=a.filter((x,i)=>fields.every(k=>x[k]<originals[i][k])).length
      motionMap.push({shoe,heel,toe,n:cases.length,allLess,...differences(b,r)})
    }
    for(const arm of ['reference','heel','round','open']){
      const coarse=batch(cases,shoe,vs[arm]),fine=batch(cases,shoe,vs[arm],{dt:.001})
      for(const k of ['count','area','high','hits','off']){
        const abs=coarse.map((x,i)=>Math.abs(x[k]-fine[i][k]))
        quality.push({shoe,arm,key:k,changed:abs.filter(x=>x>0).length,mean:mean(abs),max:Math.max(...abs)})
      }
    }
    // How often do the useful distinctions survive across different packet realizations?
    for(let id=1;id<=16;id++){
      const s=cases[id-1],ss=Array.from({length:32},(_,i)=>({...s,seed:(s.seed+8191*i)>>>0}))
      const base=batch(ss,shoe,F.ref)
      for(const arm of ['heel','split','round']){
        const results=batch(ss,shoe,vs[arm])
        const all=results.filter((x,i)=>fields.every(k=>x[k]<base[i][k])).length
        propagation.push({shoe,id,arm,repeats:ss.length,all,...differences(totals(results),totals(base))})
      }
    }
  }
  for(const [name,rows] of Object.entries({sensitivity,mix,'release-count':capture,resolution:quality,map:motionMap,replicates:propagation}))csv(name,rows)
}

function terminal(){
  const records=[]
  for(const [mm,measured] of [[.4,1.60],[.5,2.04],[.6,2.46],[.8,3.25],[1,4.03],[1.2,4.64],[1.4,5.17],[1.6,5.65],[1.8,6.09],[2,6.49],[2.4,7.27],[3,8.06]]){
    let lo=0,hi=20
    for(let i=0;i<65;i++){
      const v=(lo+hi)/2
      if(F.rate(v,mm/1000)*v<F.G)lo=v
      else hi=v
    }
    records.push({diameter_mm:mm,measured_ms:measured,sphere_ms:lo,error_pct:100*(lo/measured-1)})
  }
  csv('terminal',records)
}
module.exports={sweep,terminal}
if(require.main===module){terminal();sweep(require('../data/selected.json'))}
