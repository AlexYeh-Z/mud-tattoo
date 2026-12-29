'use strict'
const fs=require('node:fs'),path=require('node:path')
const F=require('../src/flight'),{P}=F,shoes=Object.keys(P.shoes)
const root=path.resolve(__dirname,'..'),folder=process.env.MUD_DATA||path.join(root,'data')
const file=name=>path.join(folder,name)
function write(name,txt){
  fs.mkdirSync(folder,{recursive:true})
  fs.writeFileSync(file(name),txt.trimEnd()+'\n')
}
function read(name){return JSON.parse(fs.readFileSync(file(name),'utf8'))}
const number=v=>typeof v==='number'?+v.toFixed(8):v
function json(name,value){write(name+'.json',JSON.stringify(value,(_,x)=>number(x),2))}
function csv(name,rows) {
  if(!rows.length)throw Error('Empty output '+name)
  const keys=Object.keys(rows[0])
  const lines=rows.map(row=>keys.map(k=>{
    const v=number(row[k])
    if(v===undefined||Number.isNaN(v)||/[,\r\n"]/.test(String(v)))throw Error('Invalid scalar '+name+' '+k)
    return v??''
  }).join(','))
  write(name+'.csv',[keys.join(','),...lines].join('\n'))
}
const fields=['count','area','high']
const mean=arr=>arr.length?arr.reduce((a,b)=>a+b,0)/arr.length:0
const quant=(arr,p)=>arr.slice().sort((a,b)=>a-b)[Math.max(0,Math.ceil(arr.length*p)-1)]
const totals=arr=>Object.fromEntries(Object.keys(arr[0]).map(key=>[key,mean(arr.map(x=>x[key]))]))
function cohort(phase) {
  return Array.from({length:P.cohorts[phase].n},(_,i)=>F.sample(phase,i+1))
}
function batch(ss,shoe,v,options={}){
  return ss.map(s=>F.run(s,shoe,v,options))
}
function score(x,a,weights=P.weights){
  return fields.reduce((v,k,i)=>v+weights[i]*x[k]/a[k],0)/weights.reduce((p,q)=>p+q,0)
}
function allowed(x,a,guard=P.guard){
  return x.far<=a.far+guard.far+1e-10&&x.off<=a.off+guard.off+1e-10
}
const params=({heel,toe,radius,groove})=>({heel,toe,radius,groove})
function arms(c) {
  const q=F.ref,d=c.design,m=c.motion
  return {reference:q,heel:{...q,heel:70},forefoot:{...q,toe:70},split:{...q,heel:85,toe:85},
    motion:m,design:d,both:{...m,radius:d.radius,groove:d.groove},
    open:c.free,round:{...q,radius:8},inward:{...q,groove:24},outward:{...q,groove:-24}}
}
module.exports={F,P,shoes,root,folder,file,read,write,csv,json,fields,mean,quant,totals,cohort,batch,score,allowed,params,arms}
