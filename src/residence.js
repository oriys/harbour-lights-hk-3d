import {Batch} from './mesh.js'
import {summit,elevations,ground,unpack,center} from './world.js'

const ivory=0xf4f1e8, slate=0x59616c, bronze=0x4a4140,glass=0x324a54
export function residence(mat,item,index){
  const [id,,,,,,name]=item,poly=unpack(summit.peak[id][1])
  const [x,z]=center(poly),gov=elevations[id]
  const [base,top,levels]=gov,height=top-base
  // The surveyed rectangles have two distinct orientations. Align local X with
  // the edge facing across the terrace instead of fitting a shared bounding box.
  const edges=poly.map(([a,b],i)=>{
    const [u,v]=poly[(i+1)%poly.length],dx=u-a,dz=v-b
    return [Math.hypot(dx,dz),Math.atan2(dz,dx)]
  })
  let [w,angle]=edges.find(([,a])=>Math.abs(Math.cos(a))>.773)
  if(Math.cos(angle)<0)angle+=Math.PI
  const d=edges.find(([,a])=>Math.abs(Math.cos(a))<=.773)[0]
  const m=new Batch(),B=(...a)=>m.box(...a),R=(...a)=>m.rod(...a)
  const tex=0x9e5844,sideWall=index%3===1?0xe5e2d8:ivory
  const step=index===4||index===0||index===7
  const mid=step?height*.29:height*.165
  const floor=Math.min(4.08,(height-mid)/levels)
  const foundation=height-floor*levels-mid
  const y=base-3.48
  const cut=Math.min(-.22,...poly.map(([X,Z])=>ground(X,Z)-y-1.15))
  B(0,cut,0,w-.04,foundation-cut,d-.04,0xbeb5a6,14)
  const trim=levels===3?1.121:.848
  for(let i=0;i<levels;i++){
    const Y=foundation+i*floor
    const upper=i===levels-1,recess=upper?trim:0
    const horizontal=index===1||index===2||index>=11
    B(0,Y,0,w-.052,floor-.03,d-recess*2-.075,sideWall,14)
    for(const j of [-1,1]){
      const Z=j*(d*.5-recess)
      if(i===0&&j===-1&&index!==3&&index!==4){
        B(0,Y+.072,Z,w*.768,floor*.831,.081,0x362f31)
        for(let k=0;k<13;k++)B(0,Y+.109+k*floor*.061,Z+j*.059,w*.741,.041,.048,0x615351)
        B(0,Y+floor*.849,Z+j*.18,w*.809,.131,.486,0xbab5ad)
      }else{
        const interior=index===3||index===4
        const count=w>10?5:3,span=(w-.751)/count
        const aperture=upper?.46:interior?.545:.693
        for(let k=0;k<count;k++){
          const a=span*(k-(count-1)*.5)
          const sill=Y+(1-aperture)*floor*.692
          B(a,sill,Z,span*.93,aperture*floor,.108,bronze)
          B(a,sill+.074,Z+j*.078,span*.85,aperture*floor-.141,.056,glass,17,((index+1)*11+i*7+k*23)%31/31)
          B(a,sill+.067,Z+j*.133,.051,aperture*floor-.092,.053,bronze)
          if(!upper)B(a,sill+.671*aperture*floor,Z+j*.134,span*.898,.047,.049,bronze)
          if(horizontal)B(a,Y+.112,Z+j*.06,span,.47,.157,tex,14)
        }
        if(j===1&&i===0){
          B(0,Y+.061,Z+.55,w-.238,.169,1.24,0xc0b6a4)
          R([-w*.46,Y+1.11,Z+1],[w*.46,Y+1.11,Z+1],.038,bronze)
          for(let k=-w*.46;k<w*.46;k+=.624)B(k,Y+.193,Z+1,.038,.93,.038,bronze)
        }
      }
      B(0,Y+floor-.172,Z,w,.169,.31,ivory)
      const side=upper?2:3
      for(let k=0;k<side;k++){
        const z0=(k-(side-1)*.5)*d*.191
        B(j*(w*.5-.014),Y+floor*.465,z0,.067,floor*.342,.848,bronze)
        B(j*(w*.5+.031),Y+floor*.48,z0,.03,floor*.298,.737,glass,17,((i+k+index)%5)/5)
      }
    }
  }
  // Sloping tile eaves flank the flatter centre on the aerial reference.
  const Y=height-mid,ro=step?d*.254:d*.179
  B(0,Y-.074,0,w-.083,mid*.88,d-2*ro,ivory,14)
  B(0,height-.219,0,w,.18,d-2*ro+.14,index%3===0?0xc4c1b4:0xaaa9a3)
  for(const j of [-1,1]){
    const profile=(u,v)=>[u*w*.5,Y-.231+v*(mid+.166),j*(d*.5+.1-v*(ro+.1))]
    m.face(profile(-1,0),profile(1,0),profile(1,1),profile(-1,1),slate)
    for(let k=0;k<11;k++){
      const a=k/11;R(profile(-1,a),profile(1,a),.035,0x727a84)
    }
    for(let k=0;k<32;k++)R(profile(-1+k/16,0),profile(-1+k/16,1),.021,0x414959)
    for(const k of [-1,1]){
      m.face(profile(k,0),profile(k,1),[k*w*.5,Y-.22,j*(d*.5-ro)],null,ivory)
      R(profile(k,0),profile(k,1),.087,ivory)
    }
    B(0,height-.193,j*(d*.5-ro),w,.188,.135,ivory)
    B(j*(w*.5-.061),height-.201,0,.116,.239,d-2*ro,ivory)
  }
  if(w>=9.6)B(-w*.18,height-.036,0,w*.226,.081,d*.236,0x596b77,12)
  const object=m.build(mat)
  object.rotation.y=-angle;object.position.set(x,y,z)
  object.userData.ranges=[{to:Infinity,id,name:'丰林阁 · '+name,height,lv:levels,source:'地政总署顶底标高差',origin:'外观按航拍简化',gov}]
  return object
}
