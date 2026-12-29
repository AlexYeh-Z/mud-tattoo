'use strict'
// Photographs stay in memory. No file name, pixels or metadata are copied to downloads.
const camera=(()=>{
  const C=globalThis.Marks,W=400,H=1440
  const origin=$('original'),mask=$('mask')
  let patches=[],serial=0,raw=null,field=null,quad=[],mode='frame',sample=false,warning='',lines=[],counted=false
  const full=()=>[[0,0],[raw.width,0],[raw.width,raw.height],[0,raw.height]]
  const drawSource=()=>{
    if(!raw)return
    const ctx=origin.getContext('2d')
    origin.width=raw.width;origin.height=raw.height
    ctx.putImageData(raw,0,0)
    if(mode!=='points')return
    const k=Math.max(raw.width,raw.height)/350
    if(quad.length>1)D.line(ctx,quad.length===4?[...quad,quad[0]]:quad,'#ad4c00',1.6*k,[4*k,3*k])
    for(const [x,y] of quad)D.dot(ctx,x,y,k*4,'#974600','#fff')
  }
  function text(){
    $('emptyPhoto').hidden=!!raw;$('tools').hidden=$('previews').hidden=!raw
    $('clearPhoto').disabled=!raw&&!warning
    const reasons={
      corners:tr('Check the four corners. Start at the top left, then go clockwise.','请从左上角起，按顺时针核对四个角。'),
      size:tr('Choose a PNG, JPEG or WebP up to 12 MB and 16 million pixels.','请选用 12 MB、1600 万像素以内的 PNG、JPEG 或 WebP。'),
      decode:tr('Could not decode that photo. Try a local PNG or JPEG.','无法读取照片，请使用本地 PNG 或 JPEG。'),
      wait:tr('Opening locally…','正在本地读取…')}
    set('photoError',reasons[warning]||'')
    set('photoName',raw?(sample?tr('Synthetic test card','合成样卡'):tr('Local image','本地照片'))+' · '+raw.width+' × '+raw.height+' px':'')
    if(!raw)return
    set('inTitle',sample?tr('Synthetic','模拟卡'):tr('Local photo','本地照片'))
    $('full').setAttribute('aria-pressed',mode==='frame')
    $('corners').setAttribute('aria-pressed',mode==='points')
    $('undo').disabled=mode!=='points'||!quad.length
    origin.classList.toggle('pick',mode==='points')
    const next=[tr('top left','左上'),tr('top right','右上'),tr('bottom right','右下'),tr('bottom left','左下')][quad.length]
    set('cornerHelp',mode==='frame'?tr('The complete frame is treated as the card. Mark four corners if the photo has margins.','默认整幅照片是样卡。如果有背景，请点选四角。'):
      quad.length===4?tr('Four corners selected. Check that the dashed outline follows the card.','已选四角。请确认虚线沿卡片边界。'):
      tr('On the input image, select the '+next+' corner. '+quad.length+' / 4.','在原图上点击卡片的'+next+'角。已选 '+quad.length+' / 4。'))
    $('measurement').hidden=!field
    mask.style.visibility=field?'visible':'hidden'
    $('dark').disabled=$('minarea').disabled=!field
    $('cardCSV').disabled=!field
    if(field)measure()
  }
  function measure(){
    if(!field)return
    const t=+$('dark').value,m=+$('minarea').value
    set('darkVal',t);set('minareaVal',m+' mm²')
    paintRange($('dark'));paintRange($('minarea'))
    const table=$('bands')
    table.replaceChildren()
    lines=['source,width_mm,height_mm,cutoff,min_mm2,count,area_mm2,top_mm,border,small,input_px_per_mm,roi']
    let result=null
    for(const cutoff of [t-10,t,t+10]){
      const r=C.count(field,cutoff,m,cutoff===t)
      if(cutoff===t)result=r
      row(table,[cutoff,r.count,+fixed(r.area,4),r.high],cutoff===t?'chosen':'')
      lines.push([sample?'synthetic':'local',100,360,cutoff,m,r.count,r.area,r.high,r.border,r.small,
        fixed(field.sourceDensity,3),mode].join(','))
    }
    const r=result,ctx=mask.getContext('2d'),out=ctx.createImageData(W,H)
    for(let i=0;i<r.mask.length;i++){
      const dark=r.mask[i],k=4*i
      out.data[k]=dark?8:255;out.data[k+1]=dark?112:255;out.data[k+2]=dark?93:255;out.data[k+3]=255
    }
    ctx.putImageData(out,0,0)
    if(r.count)D.line(ctx,[[0,Math.max(3,H-r.high*4)],[W,Math.max(3,H-r.high*4)]],D.col.old,5,[10,6])
    const problems=[]
    const density=field.sourceDensity
    if(mode==='frame'&&Math.abs(raw.width/raw.height-W/H)>.014)problems.push(tr('The aspect ratio is off. Mark the four corners.','长宽比例不符，请点选四角。'))
    if(density<3.99)problems.push(tr('Low source resolution. Retake closer.','原图分辨率偏低，请靠近重拍。'))
    if(r.border)problems.push(tr(r.border+' marks touch the edge. Flag clipping before comparison.',r.border+' 个点触边。对照前请标记截断。'))
    if(!r.count)problems.push(tr('No accepted marks. Verify the blank and cutoff before recording zero.','未识别到合格斑点，记零前请核对空白卡和阈值。'))
    $('quality').classList.toggle('warn',!!problems.length)
    set('quality',tr('The middle row uses your cutoff. '+r.small+' small patches excluded. ','中间一行对应所选阈值。已排除 '+r.small+' 个小斑点。')+problems.join(' '))
    patches=['source,cutoff,min_mm2,mark,area_mm2,top_mm']
    r.lips.forEach((lip,i)=>patches.push([sample?'synthetic':'local',t,m,i+1,lip.area,lip.high].join(',')))
    $('spotsCSV').disabled=!r.count
    counted=true
  }
  function refresh(){
    field=null;warning='';counted=false
    if(quad.length===4){
      try{field=C.rectify(raw,quad)}
      catch{warning='corners'}
    }
    $('points').value=quad.map(p=>p.map(x=>+x.toFixed(3)).join(',')).join(' ')
    drawSource();text()
  }
  function clear(){
    serial++;quad=[];raw=null;field=null;warning='';sample=false;lines=[];patches=[];counted=false
    origin.width=1;origin.height=1;mask.width=W;mask.height=H
    $('coords').open=false;$('points').value='';$('bands').replaceChildren();set('quality','')
    $('photo').value='';text()
  }
  function mount(image,isSample){
    raw=image;sample=isSample;mode='frame';quad=full()
    refresh()
  }
  function demo(){
    clear()
    const data=new ImageData(W,H)
    data.data.fill(255)
    const circles=[[19,30,3,88],[64,86,1.5,90],[55,165,6,78],[62,166,5,113],[28,239,3,143],[84,317,1,61]]
    for(const [cx,cy,r,ink] of circles){
      for(let i=(cy-r)*4;i<(cy+r)*4;i++)for(let j=(cx-r)*4;j<(cx+r)*4;j++){
        if(((j+.5)/4-cx)**2+((i+.5)/4-cy)**2>r*r)continue
        const k=((H-1-i)*W+j)*4
        data.data[k]=data.data[k+1]=data.data[k+2]=ink
      }
    }
    $('dark').value=148;$('minarea').value=.5
    mount(data,true)
  }
  on('openPhoto',()=>$('photo').click());on('sample',demo);on('clearPhoto',clear)
  $('photo').onchange=async()=>{
    const f=$('photo').files[0]
    if(!f)return
    clear()
    const ticket=serial
    if(f.size>12000000||!['image/jpeg','image/png','image/webp'].includes(f.type)){
      warning='size';text();return
    }
    warning='wait';text()
    let bitmap
    try{
      bitmap=await createImageBitmap(f,{imageOrientation:'from-image'})
      if(ticket!==serial)return
      if(bitmap.width*bitmap.height>16e6||Math.min(bitmap.width,bitmap.height)<8||Math.max(bitmap.width,bitmap.height)>10000){
        warning='size';text();return
      }
      const ctx=origin.getContext('2d',{willReadFrequently:true})
      origin.width=bitmap.width;origin.height=bitmap.height;ctx.drawImage(bitmap,0,0)
      mount(ctx.getImageData(0,0,bitmap.width,bitmap.height),false)
    }catch{if(ticket===serial){warning='decode';text()}}
    finally{bitmap?.close()}
  }
  on('full',()=>{mode='frame';quad=full();refresh()})
  on('corners',()=>{mode='points';quad=[];refresh()})
  on('undo',()=>{quad.pop();refresh()})
  on('rectify',()=>{
    const q=$('points').value.trim().split(/\s+/).map(x=>x.split(',').map(t=>t&&!isNaN(t)?Number(t):NaN))
    if(q.length!==4||q.some(p=>p.length!==2||!p.every(Number.isFinite))){
      field=null;counted=false;warning='corners';text();return
    }
    mode='points';quad=q;refresh()
  })
  origin.onclick=e=>{
    if(mode!=='points'||quad.length>=4)return
    const b=origin.getBoundingClientRect()
    quad.push([(e.clientX-b.left)/b.width*raw.width,(e.clientY-b.top)/b.height*raw.height])
    refresh()
  }
  $('dark').oninput=$('minarea').oninput=measure
  on('cardCSV',()=>{if(field&&counted)download('mud-card.csv',lines.join('\n')+'\n')})
  on('spotsCSV',()=>{if(field&&counted)download('mud-patches.csv',patches.join('\n')+'\n')})
  return {language:text}
})()
language()
