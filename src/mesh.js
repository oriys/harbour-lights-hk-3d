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
const stride=13,chunkVertices=2048
export function meshFromBuffers(data,indices,mat){
  const geometry=new T.BufferGeometry(),buf=new T.InterleavedBuffer(data,stride)
  for(const [key,count,offset] of [['position',3,0],['normal',3,3],['uv',2,6],['paint',3,8],['kind',2,11]])
    geometry.setAttribute(key,new T.InterleavedBufferAttribute(buf,count,offset))
  geometry.setIndex(indices)
  return new T.Mesh(geometry,mat)
}
export class Batch{
  constructor(){this.chunks=[];this.vertexCount=0;this.indices=[]}
  face(a,b,c,d,col,k=0,s=0,uv){
    const abx=b[0]-a[0],aby=b[1]-a[1],abz=b[2]-a[2]
    const acx=c[0]-a[0],acy=c[1]-a[1],acz=c[2]-a[2]
    const nx=aby*acz-abz*acy,ny=abz*acx-abx*acz,nz=abx*acy-aby*acx
    const inv=1/(Math.hypot(nx,ny,nz)||1)
    const edge=d||c,w=uv?0:Math.hypot(abx,aby,abz)
    const h=uv?0:Math.hypot(edge[0]-a[0],edge[1]-a[1],edge[2]-a[2])
    const rgb=tint(col)
    // Keep metal independent of the diffuse stone/paint palette.
    if(!k && [0x768087,0x9bb5c5,0xc2944c,0x6b7b83,0xb3b6bc,0x72777e,0x475665,0xb7bab9].includes(col))k=10
    const i=this.vertexCount
    // Keep global indices continuous even when a face spans two chunks.
    const vert=(p,j,u,v)=>{
      let at=(this.vertexCount%chunkVertices)*stride
      this.vertexCount++
      if(!at)this.chunks.push(new Float32Array(chunkVertices*stride))
      const data=this.chunks[this.chunks.length-1]
      data[at++]=p[0];data[at++]=p[1];data[at++]=p[2]
      data[at++]=nx*inv;data[at++]=ny*inv;data[at++]=nz*inv
      data[at++]=uv?uv[j][0]:u;data[at++]=uv?uv[j][1]:v
      data[at++]=rgb[0];data[at++]=rgb[1];data[at++]=rgb[2]
      data[at++]=k;data[at++]=s
    }
    vert(a,0,0,0);vert(b,1,w,0);vert(c,2,w,h);this.indices.push(i,i+1,i+2)
    if(d){vert(d,3,0,h);this.indices.push(i,i+2,i+3)}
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
    const data=new Float32Array(this.vertexCount*stride)
    for(let i=0;i<this.chunks.length;i++){
      const offset=i*chunkVertices*stride
      data.set(this.chunks[i].subarray(0,data.length-offset),offset)
    }
    const mesh=meshFromBuffers(data,this.indices,mat)
    this.chunks=this.indices=null
    return mesh
  }
}
export const ring=(x,y,z,rx,rz,N=12,phase=0)=>Array.from({length:N},(_,i)=>{
  const a=2*Math.PI*i/N+phase
  return [x+rx*Math.cos(a),y,z-rz*Math.sin(a)]
})
export class Tiles{
  constructor(size){this.size=size;this.tiles=new Map()}
  at(x,z){
    const key=Math.floor(x/this.size)+':'+Math.floor(z/this.size)
    if(!this.tiles.has(key))this.tiles.set(key,new Batch())
    return this.tiles.get(key)
  }
  build(mat){
    const group=new T.Group()
    for(const bat of this.tiles.values())if(bat.indices.length)group.add(bat.build(mat))
    return group
  }
}
