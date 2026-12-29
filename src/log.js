// Strict, local numeric records. Neither a photo nor a log becomes a simulated case.
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory()
  else root.MudLog=factory()
})(globalThis,function(){
  'use strict'
  const orders=['AB','BA','BA','AB','AB','BA']
  const shoes=['trainer','flat'],contrasts=['heel','forefoot','split','round','groove','sham']
  const header='source,shoe,contrast,pair,order,arm,status,near_n,near_mm2,near_top_mm,far_n,far_mm2,far_top_mm,outside_n'
  const commute='source,trip,shoe,surface,rain,minutes,hold,leg,face,status,count,area_mm2,top_mm'
  function blank(shoe='trainer',contrast='heel',demo=false){
    if(!shoes.includes(shoe)||!contrasts.includes(contrast))throw Error('Unknown comparison')
    const rows=[header]
    for(const [j,o] of orders.entries())for(const a of o)
      rows.push([demo?'demo':'bench',shoe,contrast,j+1,o,a,...Array(8).fill('')].join(','))
    return rows.join('\n')+'\n'
  }
  const numeric=s=>/^(0|[1-9]\d{0,6})(\.\d{1,5})?$/.test(s)
  function valid(n,a,h){
    return [n,a,h].every(numeric)&&Number.isInteger(+n)&&+n<=144000&&+a<=36000&&+h<=360&&
      (+n?(+a>=.25*n&&+h>0&&+a<=100*h+1e-6):(+a===0&&+h===0))
  }
  function parse(txt,cn=false){
    const check=(ok,en,zh,n=0)=>{
      if(!ok)throw Error((n?(cn?'第 '+n+' 行 · ':'Row '+n+' · '):'')+(cn?zh:en))
    }
    check(typeof txt==='string'&&txt.length<=24000,'Use a template under 24,000 characters.','请使用不超过 24,000 字符的模板。')
    const [top,...lines]=txt.replace(/^\uFEFF/,'').trim().split(/\r?\n/)
    check(top===header&&lines.length===12,'Keep the header and all 12 rows of the paired sheet.','保留配对表头和全部 12 行。')
    const rows=[]
    let tag=''
    for(const [i,line] of lines.entries()){
      const v=line.split(',').map(s=>s.trim()),row=i+2,j=Math.floor(i/2)
      const [source,shoe,contrast,pair,order,arm,status,n,a,h,m,b,t,out]=v
      check(v.length===14&&pair===String(j+1)&&order===orders[j]&&arm===orders[j][i%2],
        'Restore the column count and AB / BA order.','请核对列数和 AB / BA 顺序。',row)
      if(!i)tag=v.slice(0,3).join(',')
      check(['bench','demo'].includes(source)&&shoes.includes(shoe)&&contrasts.includes(contrast)&&tag===v.slice(0,3).join(','),
        'Use one source, shoe and comparison for the sheet.','每张表限一个来源、一类鞋和一种对照。',row)
      if(!v.slice(6).some(Boolean))continue
      check(['ok','clip','stop','bad'].includes(status),'Set status to ok, clip, stop or bad.','状态填 ok、clip、stop 或 bad。',row)
      if(status==='stop'||status==='bad'){
        check(!v.slice(7).some(Boolean),'Leave numbers empty after a stop or bad image.','中止或图像失效时请留空数字。',row)
        rows.push({pair,arm,status})
        continue
      }
      check(valid(n,a,h)&&valid(m,b,t),'Enter count, area and top for both 100 × 360 mm cards. Use three zeros for a dry card.','请为两张 100 × 360 毫米的卡填写点数、面积和最高点。干卡填三个零。',row)
      check(!out||numeric(out)&&Number.isInteger(+out)&&+out<=1e6,'Use a whole outside count or leave it blank.','外围点数填非负整数或留空。',row)
      rows.push({pair,arm,status,count:+n + +m,area:+a + +b,high:Math.max(+h,+t),far:+m,out:out===''?null:+out})
    }
    const [source,shoe,contrast]=tag.split(',')
    return {source,shoe,contrast,rows}
  }
  function analyze(txt,cn=false){
    const data=parse(txt,cn),rows=data.rows,deltas=[]
    for(let p=1;p<=6;p++){
      const pair=rows.filter(a=>+a.pair===p&&a.status==='ok')
      if(pair.length!==2)continue
      const a=pair.find(x=>x.arm==='A'),b=pair.find(x=>x.arm==='B')
      const d={pair:p}
      for(const k of ['count','area','high','far','out'])d[k]=a[k]==null||b[k]==null?null:b[k]-a[k]
      deltas.push(d)
    }
    const stats={}
    for(const k of ['count','area','high','far','out']){
      const vals=deltas.map(d=>d[k]).filter(x=>x!==null)
      stats[k]={n:vals.length,mean:vals.length?vals.reduce((a,b)=>a+b)/vals.length:null,
        lower:vals.filter(x=>x<0).length,higher:vals.filter(x=>x>0).length}
    }
    const flags={}
    for(const k of ['ok','bad','stop','clip'])flags[k]=rows.filter(x=>x.status===k).length
    return {...data,total:rows.length,paired:deltas.length,deltas,flags,stats,
      all:deltas.filter(x=>x.count<0&&x.area<0&&x.high<0).length}
  }
  return {header,commute,orders,shoes,contrasts,blank,parse,analyze}
})
