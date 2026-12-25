import {Batch} from './mesh.js'
import {summit,elevations,ground,unpack,center} from './world.js'

const ivory=0xe7dfce, bronze=0x4a4140,glass=0x324a54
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
  let d=edges.find(([,a])=>Math.abs(Math.cos(a))<=.773)[0]
  // The houses beside the tennis court present their gables to the north.
  const courtside=index===3||index===4
  if(courtside||index===5){
    const length=w;w=d;d=length;angle+=Math.PI/2
  }
  const m=new Batch(),B=(...a)=>m.box(...a),R=(...a)=>m.rod(...a)
  const tex=0x99523b,sideWall=index===11?tex:index===2?0xd7b591:ivory
  const slate=[0x4a4c4e,0x585860,0x544f4e][index%3]
  const step=index===4||index===7
  const mid=step?height*.29:height*.165
  const floor=Math.min(4.08,(height-mid)/levels)
  const foundation=height-floor*levels-mid
  const y=base-3.48
  const cut=Math.min(-.22,...poly.map(([X,Z])=>ground(X,Z)-y-1.15))
  B(0,cut,0,w-.04,foundation-cut,d-.04,0xbeb5a6,14)
  const trim=levels===3?1.121:.848
  // Individual thresholds rise above the small front garden terraces.
  const paving={1:481.98,2:479.61,12:480.08,13:482.00}[index]
  for(let i=0;i<levels;i++){
    const Y=foundation+i*floor
    const upper=i===levels-1,recess=upper?trim:0
    const setback=paving&&i===0?3.62:0
    B(0,Y,setback/2,w-.052,floor-.03,d-recess*2-.075-setback,sideWall,14)
    for(const j of [-1,1]){
      const Z=j*(d*.5-recess)
      if(setback&&j===-1){
        // Recessed parking and faceted bays visible from the access lane.
        B(-w*.3,Y,Z+setback*.5,w*.39,floor,setback,sideWall,14)
        B(-w*.3,Y+.07,Z,w*.34,floor*.76,.1,glass,17,.2)
        B(w*.49,Y,Z+setback*.5,.16,floor,setback,ivory)
        B(w*.19,Y+.02,Z+setback,w*.58,floor*.88,.11,bronze)
        B(0,paving-y-.12,Z+setback*.5-.41,w-.08,.12,setback+.89,0x8a8173,14)
        B(w*.19,Y+floor*.85,Z+setback*.5,w*.58,floor*.15,setback,ivory)
      }else{
        const count=w>10?5:3,span=(w-.751)/count
        const aperture=upper?.46:courtside?.545:.693
        for(let k=0;k<count;k++){
          const a=span*(k-(count-1)*.5)
          const sill=Y+(1-aperture)*floor*.692
          B(a,sill,Z,span*.93,aperture*floor,.108,bronze)
          B(a,sill+.074,Z+j*.078,span*.85,aperture*floor-.141,.056,glass,17,((index+1)*11+i*7+k*23)%31/31)
          B(a,sill+.067,Z+j*.133,.051,aperture*floor-.092,.053,bronze)
          if(!upper)B(a,sill+.671*aperture*floor,Z+j*.134,span*.898,.047,.049,bronze)
          if(index===1||index===2||index===12)B(a,Y+.112,Z+j*.06,span,.47,.157,tex,14)
        }
        if(paving&&j===-1&&i===1){
          const bay=[[-1.16,Z-.13],[-.73,Z-.76],[.73,Z-.76],[1.16,Z-.13]]
          const edge=h=>bay.map(([u,v])=>[u,Y+h,v])
          m.tiers(edge(.04),edge(floor*.3),sideWall,14)
          m.tiers(edge(floor*.3),edge(floor*.83),glass,17,.61)
          for(const [u,v] of bay)B(u,Y+.08,v,.084,floor*.78,.084,ivory)
        }
        if(j===1&&i===0&&!courtside){
          B(0,Y+.061,Z+.55,w-.238,.169,1.24,0xc0b6a4)
          R([-w*.46,Y+1.11,Z+1],[w*.46,Y+1.11,Z+1],.038,bronze)
          for(let k=-w*.46;k<w*.46;k+=.91)B(k,Y+.193,Z+1,.038,.93,.038,bronze)
        }
      }
      B(0,Y+floor-.172,Z,w,.169,.31,ivory)
      const side=courtside?3:upper?2:3
      for(let k=0;k<side;k++){
        const z0=(k-(side-1)*.5)*d*(courtside?.287:.191)
        B(j*(w*.5-.014),Y+floor*.465,z0,.067,floor*.342,.848,bronze)
        B(j*(w*.5+.031),Y+floor*.48,z0,.03,floor*.298,.737,glass,17,((i+k+index)%5)/5)
      }
    }
  }
  // Sloping tile eaves flank the flatter centre on the aerial reference.
  const Y=height-mid,ro=step?d*.254:Math.min(2.6,d*.179)
  B(0,Y-.074,0,w-.083,mid*.88,d-2*ro,ivory,14)
  B(0,height-.34,0,w,.205,d-2*ro+.14,index%3===0?0x93897c:0x8f9089,14)
  for(const j of [-1,1]){
    const profile=(u,v,lift=0)=>[u*w*.5,Y-.231+v*(mid+.166)+lift,j*(d*.5+.1-v*(ro+.1))]
    m.face(profile(-1,0),profile(1,0),profile(1,1),profile(-1,1),slate)
    // Tile courses are shallow strips on the roof plane.
    for(let k=0;k<11;k++){
      const a=k/11,b=a+.018
      m.face(profile(-1,a,.016),profile(1,a,.016),profile(1,b,.016),profile(-1,b,.016),0x373c42)
    }
    for(let k=-.8;k<.99;k+=.2)R(profile(k,0),profile(k,1),.033,0x414549)
    for(const k of [-1,1]){
      m.face(profile(k,0),profile(k,1),[k*w*.5,Y-.22,j*(d*.5-ro)],null,ivory)
      R(profile(k,0),profile(k,1),.087,ivory)
    }
    B(0,height-.193,j*(d*.5-ro),w,.188,.135,ivory)
    B(j*(w*.5-.061),height-.201,0,.116,.239,d-2*ro,ivory)
  }
  if(index===3){
    const z=d*.5
    m.face([-w*.43,3.8,z],[w*.43,3.8,z],[w*.43,2.51,z+1.61],[-w*.43,2.51,z+1.61],0x933535)
    B(0,2.32,z+1.61,w*.86,.21,.09,0x762928)
  }
  const sx=index%2?w*.16:-w*.16
  if(index===3||index===5||index===13){
    B(sx,height-.14,0,1.32,.128,1.64,0x75848b,12)
    B(sx,height-.025,0,.067,.022,1.62,ivory)
  }
  if(index%3!==2){
    B(-sx,height-.14,0,.97,.13,1.28,0x837e70)
    for(let k=0;k<5;k++)B(-sx-.34+k*.17,height-.02,0,.056,.022,1.12,bronze)
  }
  const object=m.build(mat)
  object.rotation.y=-angle;object.position.set(x,y,z)
  object.userData.ranges=[{to:Infinity,id,name:'丰林阁 · '+name,height,lv:levels,source:'地政总署顶底标高差',origin:'外观按航拍简化',gov}]
  return object
}
