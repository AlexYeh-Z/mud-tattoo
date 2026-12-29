'use strict'
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp')
const {createCanvas}=require('@napi-rs/canvas')
const F=require('../src/flight'),D=require('../site/draw')(F)
const {col,txt,box,dot,line}=D
const root=path.resolve(__dirname,'..'),W=1040,H=776
const times=Array.from({length:71},(_,i)=>i/70)
const delay=times.map((_,i)=>i===70?2800:i===0?1120:i===20||i===40?960:i%10===0?420:85)
function digits(c,value,x,y,step,size,ink){
  for(let i=0;i<value.length;i++)txt(c,value[i],x+step*i,y,size,ink,'center',700)
}
function caseID(shoe,kind){return kind==='motion'?(shoe==='trainer'?73:105):(shoe==='trainer'?166:270)}
function scene(shoe,kind){
  const motion=kind==='motion',id=caseID(shoe,kind)
  const title=(shoe==='trainer'?'Trainer':'Everyday flat')+'   /   '+(motion?'Release speed':'Rear edge')
  const rows=D.pair(shoe,id,motion?{heel:70}:{radius:8})
  const names=motion?['Full heel speed','70% heel speed']:['Square edge','8 mm radius']
  const canvas=createCanvas(W,H),c=canvas.getContext('2d')
  if(rows.some(r=>r.end>.7))throw Error('Longer replay needed')
  return t=>{
    const ms=Math.round(t*700)
    c.fillStyle=col.paper;c.fillRect(0,0,W,H)
    box(c,22,18,192,71,7,col.ink)
    digits(c,String(ms).padStart(3,'0'),54,71,31,51,'#fff')
    txt(c,'ms',142,69,32,'#cfefea','left',700)
    txt(c,title,242,67,41,col.ink,'left',700)
    txt(c,'#'+id,W-24,66,31,col.muted,'right',600)
    line(c,[[22,106],[W-22,106]],col.rule,3)
    line(c,[[22,106],[22+(W-44)*t,106]],col.blue,5)
    line(c,[[W/2,129],[W/2,503]],col.rule,1.75)
    const data=rows.map((r,i)=>{
      const cx=W*(.25+.5*i),ink=i?col.teal:col.old
      txt(c,names[i],cx,157,32,ink,'center',700)
      return D.panel(c,r,ms,cx-247,180,494,ink)
    })
    line(c,[[22,517],[W-22,517]],col.ink,2)
    const labels=['Marks','Area (mm²)','Top (mm)']
    for(const [j,k] of ['count','area','high'].entries()){
      const y=560+j*48
      txt(c,labels[j],W/2,y,29,col.ink,'center',600)
      for(const [i,d] of data.entries()){
        const s=String(k==='count'?d[k]:d[k].toFixed(1))
        txt(c,s,198+i*644,y,39,i?col.teal:col.old,'center',700)
      }
    }
    line(c,[[22,675],[W-22,675]],col.rule,1.7)
    dot(c,41,707,7,col.heel)
    txt(c,'Heel',59,716,26,col.ink,'left',700)
    box(c,167,700,14,14,0,col.toe)
    txt(c,'Forefoot',194,716,26,col.ink,'left',700)
    txt(c,'Dots enlarged. Lines mark the highest edge.',W-24,716,25,col.muted,'right')
    txt(c,'Simulated release   /   Two fixed cards   /   Time pauses for comparison',24,756,25,col.muted)
    return canvas
  }
}
async function run(){
  const preview=process.argv.includes('--preview');
  fs.mkdirSync(path.join(root,preview?'build':'media'),{recursive:true});
  for(const k of ['trainer','flat'])for(const kind of ['motion','edge']){
    const draw=scene(k,kind),id=k+'-'+kind;
    if(preview){
      for(const t of [0,.2,1])fs.writeFileSync(path.join(root,'build',id+'-'+t+'.png'),draw(t).toBuffer('image/png'));
      continue;
    }
    const page=W*H*4,px=Buffer.allocUnsafe(page*times.length);
    for(let j=0;j<times.length;j++){
      const ar=draw(times[j]).getContext('2d').getImageData(0,0,W,H).data;
      Buffer.from(ar.buffer,ar.byteOffset,ar.byteLength).copy(px,page*j);
    }
    const xmp='<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">'+
      '<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/">'+
      '<dc:source>Original numerical animation, Mud Tattoo 1.0.0. Source https://github.com/AlexYeh-Z/mud-tattoo/blob/v1.0.0/tools/movies.js '+
      'with site/draw.js and src/flight.js. Holdout '+caseID(k,kind)+', '+k+', '+kind+'.</dc:source>'+
      '<dc:rights>MIT, Mud Tattoo contributors</dc:rights></rdf:Description></rdf:RDF></x:xmpmeta>';
    const movie=await sharp(px,{raw:{width:W,height:H*times.length,pageHeight:H,channels:4}})
      .removeAlpha().withXmp(xmp).webp({lossless:true,effort:3,loop:0,delay}).toBuffer();
    const info=await sharp(movie,{animated:true}).metadata();
    if(!info.xmp?.toString().includes('tools/movies.js')||info.pages!==times.length||info.pageHeight!==H||info.delay.some((v,i)=>v!==delay[i]))throw Error('Frame mismatch');
    fs.writeFileSync(path.join(root,'media',id+'.webp'),movie);
    console.log(id,times.length,'frames',movie.length,'bytes');
  }
}
module.exports={scene,times,delay};
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1});
