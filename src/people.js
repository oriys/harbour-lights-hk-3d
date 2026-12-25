import * as T from 'three'
import {Batch,ring,rng} from './mesh.js'

// Joint-local geometry, with the feet following a level stance and a raised
// swing arc. A two-link leg keeps each sole on the pavement during a stride.
function walker(mat,seed){
  const r=rng(seed*7211+96)
  const skin=[0xcd9070,0xd49e7f,0xac7359,0xdcad8a][seed%4]
  const hair=[0x1d191c,0x17171a,0x362722][seed%3]
  const shirt=[0xd3dfeb,0xa87857,0x415776,0x242835,0x882937,0xb9cce3,0x2d6953,0xe3dfd7][seed%8]
  const pants=[0x1d2536,0x2b3343,0x313f57,0xb79f81,0x1f1e24][seed%5]
  const shoe=seed%3===0?0xe3dfd7:0x1c1b21
  const silhouette=new T.Group()
  const loft=(m,slices,color)=>{
    const p=slices.map(([y,x,w,h])=>ring(x,y,0,w,h,9))
    for(let j=1;j<p.length;j++)m.tiers(p[j-1],p[j],color,0,0,j===p.length-1)
  }
  const core=new Batch()
  loft(core,[[.776,0,.083,.15],[.884,0,.114,.172],[.975,0,.096,.153]],pants)
  loft(core,[[.906,0,.116,.166],[1.022,.006,.11,.152],[1.26,.018,.128,.185],[1.383,.02,.101,.202],[1.43,.02,.071,.08]],shirt)
  loft(core,[[1.405,.025,.065,.06],[1.511,.042,.066,.061]],skin)
  loft(core,[[1.463,.086,.037,.048],[1.516,.062,.095,.08],[1.626,.044,.111,.091],[1.675,.038,.062,.061]],skin)
  loft(core,[[1.561,-.009,.065,.086],[1.628,.03,.125,.107],[1.704,.023,.099,.082],[1.729,.018,.048,.042]],hair)
  if(seed%4===0)loft(core,[[1.297,-.073,.048,.083],[1.523,-.044,.076,.109],[1.635,.018,.102,.102]],hair)
  if(seed%3===1){
    loft(core,[[.995,-.133,.064,.123],[1.057,-.153,.096,.145],[1.322,-.143,.093,.136],[1.379,-.116,.046,.104]],0x24282d)
    for(let j of [-1,1])core.rod([-.161,1.327,j*.11],[.064,1.41,j*.13],.024,0x222934)
  }
  silhouette.add(core.build(mat))
  const legs=[]
  for(const side of [-1,1]){
    const leg=new Batch(),calf=new Batch(),arm=new Batch()
    loft(leg,[[-.432,0,.066,.061],[-.308,0,.069,.073],[-.136,0,.084,.08],[.05,0,.087,.087]],pants)
    loft(calf,[[-.426,0,.05,.047],[-.165,-.016,.064,.06],[.026,0,.064,.061]],pants)
    loft(calf,[[-.461,.052,.122,.052],[-.411,.053,.13,.057],[-.36,0,.077,.048]],shoe)
    loft(arm,[[-.316,0,.043,.046],[-.24,.0,.051,.05],[.03,0,.062,.062],[.052,0,.036,.046]],shirt)
    arm.rod([0,-.28,0],[.094,-.56,0],.047,seed%2?shirt:skin,0,0,7)
    arm.rod([.094,-.548,0],[.125,-.637,0],.039,skin,0,0,7)
    const thigh=leg.build(mat),lower=calf.build(mat),upper=arm.build(mat)
    silhouette.add(thigh,upper);thigh.add(lower)
    thigh.position.set(0,.871,side*.088);lower.position.set(0,-.413,0)
    upper.position.set(.017,1.352,side*.205)
    legs.push({thigh,lower,upper})
  }
  const size=.921+.13*r();silhouette.scale.setScalar(size)
  function walk(time,rate){
    const cycle=rate?time*rate/(1.246*size):.245
    const phase=cycle%1
    const bounce=rate?.018*Math.cos(phase*Math.PI*4):0
    silhouette.position.y=.337-bounce*size
    legs.forEach(({thigh,lower,upper},i)=>{
      const p=(phase+i*.5)%1
      const step=p<.5?.31-p*1.24:-.31*Math.cos((p-.5)*Math.PI*2)
      const lift=p<.5?0:.15*Math.sin((p-.5)*Math.PI*2)
      const x=rate?step:.024*(i?1:-1),h=.803-bounce-(rate?lift:0)
      const a=Math.acos(Math.min(1,Math.hypot(x,h)/.824))
      thigh.rotation.z=Math.atan2(x,h)+a;lower.rotation.z=-2*a
      upper.rotation.z=-x*1.12-.133
    })
  }
  return {obj:silhouette,walk}
}
export function pavement(group,mat){
  const people=[]
  const positions=[[4.91,11.19,1.05],[6.15,11.98,1.07],[13.9,9.33,0],[14.31,10.12,0],[20.22,11.56,1.25],[33.26,10.55,-1.27],[48.25,11.13,-1.14],[7.65,-9.97,1.27],[8.6,-10.86,1.34],[19.21,-9.852,0],[27.41,-10.55,-1.21],[32.91,-11.09,-1.23],[47.85,-10.38,.91]]
  for(const [i,[x,z,rate]] of positions.entries()){
    const {obj,walk}=walker(mat,i)
    group.add(obj);obj.rotation.y=rate<0?Math.PI:rate?0:1.33*Math.sign(z)
    obj.position.z=z
    people.push(t=>{
      obj.position.x=rate?((x+t*rate)%96+96+12)%96-12:x
      walk(t+i*.391,Math.abs(rate))
    })
  }
  return t=>people.forEach(next=>next(t))
}
