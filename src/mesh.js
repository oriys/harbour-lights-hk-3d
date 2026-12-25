import * as T from 'three'

// World units are metres. A batch carries material, facade variant and real-world UVs.
export function rng(initial) {
  let n=initial
  return ()=> (n=Math.imul(n,1664525)+1013904223>>>0)/4294967296
}
const V=(a,b)=>b.map((p,i)=>p-a[i])
const plus=(a,b)=>b.map((p,i)=>p+a[i])
const scale=(a,s)=>a.map(p=>p*s)
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const unit=a=>scale(a,1/(Math.hypot(...a)||1))
const colors=new Map()
const tint=hex=>{
  if(Array.isArray(hex))return hex
  if(!colors.has(hex))colors.set(hex,[(hex>>16)/255,((hex>>8)&255)/255,(hex&255)/255])
  return colors.get(hex)
}
export class Batch{
  constructor(){this.data=[];this.indices=[]}
  face(a,b,c,d,col,k=0,s=0,uv){
    const n=unit(cross(V(a,b),V(a,c))),i=this.data.length/13
    if(!uv){
      const w=Math.hypot(...V(a,b)),h=Math.hypot(...V(a,d||c))
      uv=[[0,0],[w,0],[w,h],[0,h]]
    }
    const rgb=tint(col)
    // Keep metal independent of the diffuse stone/paint palette.
    if(!k && [0x768087,0x9bb5c5,0xc2944c,0x6b7b83,0xb3b6bc,0x72777e,0x475665,0xb7bab9].includes(col))k=10
    const vert=(p,j)=>this.data.push(...p,...n,...uv[j],...rgb,k,s)
    vert(a,0);vert(b,1);vert(c,2);this.indices.push(i,i+1,i+2)
    if(d){vert(d,3);this.indices.push(i,i+2,i+3)}
    return this
  }
  // Clockwise when looking down on the site. Roof and walls are separate surfaces.
  tiers(bottom,top,col,k=0,s=0,cap=true,roof=col){
    const N=top.length
    const center=top.reduce((v,p)=>plus(v,scale(p,1/N)),[0,0,0])
    for(let i=0;i<N;i++){
      const j=(i+1)%N,a=bottom[i],b=bottom[j],c=top[j],d=top[i],w=Math.hypot(...V(a,b))
      this.face(a,b,c,d,col,k,s,[[0,a[1]],[w,b[1]],[w,c[1]],[0,d[1]]])
      if(cap)this.face(top[i],top[j],center,null,roof,k===1||k===2?0:k,s)
    }
    return this
  }
  box(x,y,z,w,h,d,col,k=0,s=0){
    const corners=Y=>[[x-w/2,Y,z+d/2],[x+w/2,Y,z+d/2],[x+w/2,Y,z-d/2],[x-w/2,Y,z-d/2]]
    return this.tiers(corners(y),corners(y+h),col,k,s)
  }
  rod(a,b,r,col,k=0,s=0,n=4){
    const D=unit(V(a,b)),u=unit(cross(D,Math.abs(D[1])>.95?[1,0,0]:[0,1,0])),v=cross(u,D)
    const ring=p=>Array.from({length:n},(_,i)=>{
      const f=2*Math.PI*(i+.5)/n
      return plus(p,plus(scale(u,r*Math.cos(f)),scale(v,r*Math.sin(f))))
    })
    return this.tiers(ring(a),ring(b),col,k,s)
  }
  build(mat){
    const geometry=new T.BufferGeometry(),buf=new T.InterleavedBuffer(new Float32Array(this.data),13)
    for(const [key,count,offset] of [['position',3,0],['normal',3,3],['uv',2,6],['paint',3,8],['kind',2,11]])
      geometry.setAttribute(key,new T.InterleavedBufferAttribute(buf,count,offset))
    geometry.setIndex(this.indices)
    this.data=this.indices=null
    return new T.Mesh(geometry,mat)
  }
}
export const ring=(x,y,z,rx,rz,N=12,phase=0)=>Array.from({length:N},(_,i)=>{
  const a=2*Math.PI*i/N+phase
  return [x+rx*Math.cos(a),y,z-rz*Math.sin(a)]
})
