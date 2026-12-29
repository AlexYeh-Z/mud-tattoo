// Binary coverage, measured from the lower edge. All physical lengths here are mm.
(function(root, factory) {
  const api=factory()
  if(typeof module==='object'&&module.exports) module.exports=api
  else root.Marks=api
})(globalThis,function(){
  'use strict'
  const grids=new Map()
  // Sparse and dense masks use the same 8-neighbour rule. Consume visited ink.
  function components(mask,w,h,scale,minArea,keys,output) {
    if(mask.length!==w*h||!(scale>0&&minArea>=0))throw Error('Invalid mask')
    const queue=[],lips=[],unit=1/(scale*scale)
    let count=0,pixels=0,top=h,small=0,border=0
    for(let i=0,n=keys?keys.length:w*h;i<n;i++){
      const start=keys?keys[i]:i
      if(!mask[start])continue
      mask[start]=0
      queue.length=0
      queue.push(start)
      let first=h,touches=false
      for(let j=0;j<queue.length;j++){
        const p=queue[j],x=p%w,y=(p/w)|0
        if(y<first)first=y
        if(!x||x===w-1||!y||y===h-1)touches=true
        const left=x>0?x-1:x,right=x<w-1?x+1:x
        for(let r=Math.max(0,y-1)*w,end=Math.min(h-1,y+1)*w;r<=end;r+=w)
          for(let q=r+left;q<=r+right;q++)if(mask[q]){
            mask[q]=0
            queue.push(q)
          }
      }
      if(queue.length*unit<minArea){small++;continue}
      count++
      if(touches)border++
      pixels+=queue.length
      top=Math.min(first,top)
      if(output) {
        for(const p of queue)output[p]=1
        lips.push({area:queue.length*unit,high:(h-first)/scale})
      }
    }
    return {count,area:pixels*unit,high:(h-top)/scale,small,border,...(output?{lips}:{})}
  }
  function disks(hits,width,height,scale=4,minArea=.5) {
    const w=Math.round(width*scale),h=Math.round(height*scale),key=w+'x'+h
    if(!(w>0&&h>0&&w*h<=12e6))throw Error('Invalid card')
    if(!grids.has(key)) {
      if(grids.size>=5)grids.clear()
      grids.set(key,new Uint8Array(w*h))
    }
    const ink=grids.get(key),keys=[]
    for(const hit of hits) {
      const x=hit.u*scale-.5,y=(height-hit.v)*scale-.5,r=hit.radius*scale
      const x0=Math.max(0,Math.ceil(x-r)),x1=Math.min(w-1,Math.floor(x+r))
      for(let row=Math.max(0,Math.ceil(y-r));row<=Math.min(h-1,Math.floor(y+r));row++){
        const rr=r*r-(row-y)*(row-y)
        for(let col=x0;col<=x1;col++)if((col-x)*(col-x)<=rr) {
          const p=row*w+col
          if(!ink[p]){ink[p]=1;keys.push(p)}
        }
      }
    }
    return components(ink,w,h,scale,minArea,keys)
  }

  // Unit square to convex image quadrilateral, TL, TR, BR, BL, in image-edge coordinates.
  function projection(quad) {
    if(!Array.isArray(quad)||quad.length!==4||quad.some(p=>!p||p.length!==2||!p.every(Number.isFinite)))throw Error('corners')
    for(let i=0;i<4;i++){
      const a=quad[i],b=quad[(i+1)%4],c=quad[(i+2)%4]
      if((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0])<1)throw Error('corners')
    }
    const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=quad
    const a=x1-x2,b=x3-x2,c=x0-x1+x2-x3,d=y1-y2,e=y3-y2,f=y0-y1+y2-y3
    const den=a*e-b*d,g=(c*e-b*f)/den,j=(a*f-c*d)/den
    return [x1-x0+g*x1,x3-x0+j*x3,x0,y1-y0+g*y1,y3-y0+j*y3,y0,g,j]
  }
  function rectify(image,quad,width=100,height=360,scale=4) {
    const w=Math.round(width*scale),h=Math.round(height*scale)
    const {data,width:W,height:H}=image
    if(w*h>4e6||w<2||h<2||![w,h,W,H].every(Number.isInteger)||data.length!==W*H*4)throw Error('size')
    const [a,b,c,d,e,f,g,j]=projection(quad)
    if(quad.some(([x,y])=>x<0||y<0||x>W||y>H))throw Error('corners')
    const gray=new Uint8Array(w*h)
    function luma(p){
      const i=p*4,alpha=data[i+3]/255
      return 255*(1-alpha)+alpha*(.2126*data[i]+.7152*data[i+1]+.0722*data[i+2])
    }
    for(let row=0;row<h;row++)for(let col=0;col<w;col++){
      const u=(col+.5)/w,v=(row+.5)/h,t=1/(1+g*u+j*v)
      const x=Math.min(W-1,Math.max(0,(a*u+b*v+c)*t-.5)),y=Math.min(H-1,Math.max(0,(d*u+e*v+f)*t-.5))
      const k=Math.floor(x),l=Math.floor(y),s=x-k,r=y-l
      const p=l*W+k,q=l<W-1?p+W:p,dx=k<W-1?1:0
      gray[row*w+col]=Math.round((1-r)*((1-s)*luma(p)+s*luma(p+dx))+r*((1-s)*luma(q)+s*luma(q+dx)))
    }
    const edges=quad.map(([x,y],i)=>Math.hypot(x-quad[(i+1)%4][0],y-quad[(i+1)%4][1])/(i%2?height:width))
    return {gray,w,h,scale,sourceDensity:Math.min(...edges)}
  }
  function count(field,threshold=148,minArea=.5,show=false){
    if(!(threshold>=0&&threshold<=255))throw Error('threshold')
    const {gray,w,h,scale}=field
    const input=new Uint8Array(gray.length)
    for(let i=0;i<gray.length;i++)input[i]=gray[i]<threshold?1:0
    const mask=show?new Uint8Array(input.length):null
    const result=components(input,w,h,scale,minArea,null,mask)
    if(show)result.mask=mask
    return result
  }
  return {components,disks,projection,rectify,count}
})
