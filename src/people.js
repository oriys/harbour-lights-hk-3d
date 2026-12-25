import * as T from 'three'
import {Batch,ring,rng} from './mesh.js'

const pavementY=.344,legLength=.42,ankleY=.065
function walker(mat,seed){
  const r=rng(seed*7211+96)
  const skin=[0xc88b68,0xd8a680,0xac7359,0xdcad8a][seed%4]
  const hair=[0x342220,0x211e1c,0x392825][seed%3]
  const shirt=[0xe2e9ec,0x9f6947,0x415776,0x242835,0x882937,0xb9cce3,0x2d6953,0xe3dfd7][seed%8]
  const pants=[0x364053,0x303843,0x313f57,0xb79f81,0x1f1e24][seed%5]
  const shoe=seed%3===0?0xe3dfd7:0x272324
  const silhouette=new T.Group(),longHair=seed%4===0,backpack=seed%3===1
  const loft=(m,slices,color)=>{
    const p=slices.map(([y,x,w,h])=>ring(x,y,0,w,h,9))
    for(let j=1;j<p.length;j++)m.tiers(p[j-1],p[j],color,0,0,j===p.length-1)
  }
  const core=new Batch()
  loft(core,[[.776,0,.083,.15],[.884,0,.114,.172],[.975,0,.096,.153]],pants)
  loft(core,[[.904,0,.119,.177],[.956,.002,.115,.164],[1.036,.006,.10,longHair?.131:.152],[1.24,.025,.127,.177],[1.34,.02,.106,.211],[1.382,.022,.084,.175],[1.414,.025,.07,.09]],shirt)
  loft(core,[[1.39,.025,.064,.062],[1.511,.042,.066,.061]],skin)
  loft(core,[[1.381,.026,.091,.102],[1.422,.032,.075,.082]],shirt)
  loft(core,[[1.463,.086,.037,.048],[1.516,.062,.095,.08],[1.626,.044,.111,.091],[1.675,.038,.062,.061]],skin)
  core.rod([.148,1.564,0],[.164,1.537,0],.015,skin)
  for(const s of [-1,1]){
    core.rod([.026,1.517,.083*s],[.028,1.567,.087*s],.017,skin)
    core.rod([.142,1.57,s*.028],[.132,1.568,s*.049],.006,hair)
  }
  loft(core,[[1.495,-.012,.061,.069],[1.585,.009,.101,.096],[1.621,.035,.123,.101],[1.688,.028,.097,.086],[1.71,.022,.04,.046]],hair)
  if(longHair){
    loft(core,[[1.282,-.09,.031,.073],[1.337,-.077,.05,.114],[1.497,-.04,.065,.1],[1.61,.016,.10,.099]],hair)
    for(const s of [-1,1])core.rod([-.058,1.521,s*.073],[-.081,1.322,s*.105],.025,hair)
    for(let i=-2;i<=2;i++){
      const z=i*.032
      core.rod([-.088,1.536,z],[-.116,1.269+.009*i*i,z*1.36],.016,i%2?0x38231e:0x281c1c)
    }
  }
  if(backpack){
    loft(core,[[.979,-.133,.064,.123],[1.057,-.153,.096,.145],[1.309,-.141,.093,.136],[1.379,-.108,.05,.104]],0x36414a)
    core.box(-.243,1.048,0,.043,.133,.199,0x263039)
    core.box(-.268,1.161,0,.009,.012,.191,0x8f7352)
    core.box(-.239,1.257,0,.012,.037,.055,0xb58557)
    for(const s of [-1,1]){
      core.rod([-.161,1.307,s*.11],[-.071,1.38,s*.135],.026,0x222934)
      core.rod([-.071,1.38,s*.135],[.064,1.397,s*.125],.026,0x222934)
      core.rod([.064,1.397,s*.125],[.123,1.153,s*.094],.021,0x222934)
      core.rod([-.196,1.097,s*.115],[-.019,1.049,s*.159],.018,0x202126)
    }
  }else if(longHair){
    for(const s of [-1,1]){
      core.rod([.015,1.396,-.143],[s*.101,1.319,-.069],.015,0x724735)
      core.rod([s*.101,1.319,-.069],[s*.121,1.166,.013],.015,0x724735)
      core.rod([s*.121,1.166,.013],[s*.079,.885,.171],.015,0x724735)
    }
    core.box(-.025,.733,.175,.202,.178,.102,0x764933)
    core.box(-.025,.808,.183,.212,.092,.11,0x975e3e)
    core.box(-.132,.805,.182,.012,.033,.035,0xd7ae76)
  }
  const torso=core.build(mat),legs=[]
  silhouette.add(torso)
  for(const side of [-1,1]){
    const leg=new Batch(),calf=new Batch(),arm=new Batch(),foot=new Batch()
    loft(leg,[[-.443,0,.053,.054],[-.367,.004,.064,.063],[-.214,-.002,.076,.073],[-.066,-.003,.092,.085],[.044,0,.087,.087]],pants)
    loft(calf,[[-.417,0,.049,.044],[-.365,0,.043,.042],[-.159,-.015,.065,.061],[-.073,-.003,.059,.055],[.026,0,.063,.061]],pants)
    loft(foot,[[-ankleY,.058,.129,.053],[-.045,.058,.131,.056]],seed%3?0x18181b:0xbcb7af)
    loft(foot,[[-.045,.058,.129,.056],[-.018,.057,.126,.053],[.023,.013,.074,.049],[.038,0,.054,.046]],shoe)
    const forearm=new Batch(),sleeve=seed%2?shirt:skin
    const phone=seed===3&&side===1,grip=backpack&&side===-1
    loft(arm,[[-.221,-.012,.049,.046],[-.154,-.012,.055,.055],[-.038,.004,.062,.061],[.01,.011,.048,.05],[.027,.015,.026,.033]],shirt)
    loft(arm,[[-.313,-.023,.041,.041],[-.275,-.016,.043,.042],[-.205,-.011,.046,.043]],sleeve)
    loft(forearm,[[-.257,0,.029,.028],[-.181,-.005,.035,.033],[-.084,-.008,.047,.042],[.016,0,.042,.039]],sleeve)
    loft(forearm,[[-.378,.022,.023,.014],[-.324,.009,.041,.024],[-.284,.003,.039,.023],[-.242,.003,.029,.026]],skin)
    forearm.rod([.033,-.277,0],[.054,-.316,-.012*side],.014,skin)
    if(phone)forearm.box(0,-.358,-.036,.144,.076,.014,0x1e2129)
    const thigh=leg.build(mat),lower=calf.build(mat),upper=arm.build(mat),sole=foot.build(mat),wrist=forearm.build(mat)
    silhouette.add(thigh);torso.add(upper);thigh.add(lower);lower.add(sole);upper.add(wrist)
    thigh.position.set(0,.866,side*.087)
    lower.position.y=sole.position.y=-legLength
    upper.position.set(.004,1.337,side*.188)
    upper.rotation.x=-side*(longHair&&side===1?.176:.069)
    wrist.position.set(-.02,-.302,0)
    wrist.rotation.x=side*(grip||phone?.26:.053)
    legs.push({thigh,lower,upper,wrist,sole,side,grip,phone})
  }
  const size=.93+.12*r(),stride=1.085+.052*r(),turn=(r()-.5)*.29
  silhouette.scale.setScalar(size)
  function walk(time,rate){
    const phase=(time*rate/(stride*size))%1,angle=phase*Math.PI*2
    const shift=rate?.027*Math.cos(2*angle-.38):-.036
    silhouette.position.y=pavementY-shift*size
    torso.position.z=rate?-.022*Math.sin(angle):.018*Math.sin(time*.76)
    torso.rotation.x=rate?.013*Math.sin(angle+.22):.023
    torso.rotation.y=rate?.132*Math.cos(angle):turn+.074*Math.sin(time*.86)
    torso.rotation.z=rate?-.024+.009*Math.sin(2*angle):.007*Math.sin(time*1.77)
    for(const {thigh,lower,upper,wrist,sole,side,grip,phone} of legs){
      const p=(phase+(side>0?.5:0))%1
      // The planted foot travels backwards at exactly the pavement speed.
      // Match that velocity at both ends of the free leg's cubic swing.
      const swing=Math.max(0,(p-.56)/.44),curve=swing*swing*(3-2*swing)
      const x=rate?stride*(.28-p+curve):side*.051
      const lift=.115*Math.sin(Math.PI*swing)**2*(1.36-.72*swing)
      const h=thigh.position.y-shift-ankleY-lift
      const a=Math.acos(Math.min(1,Math.hypot(x,h)/(2*legLength)))
      thigh.rotation.z=Math.atan2(x,h)+a
      lower.rotation.z=-2*a
      sole.rotation.z=-thigh.rotation.z+2*a+lift*(swing*5-3.1)
      upper.rotation.z=phone?.19:grip?-.32+.035*Math.cos(angle):rate?-x*1.12-.205:-.19+side*.096+.02*Math.sin(time)
      wrist.rotation.z=phone?1.83:grip?2.79:rate?.401-x*.451:.384
    }
  }
  return {obj:silhouette,walk}
}
function detour(x,path,center,target,radius){
  const t=Math.min(1,Math.abs(x-center)/radius)
  return path+(target-path)*(1-t*t*(3-2*t))
}
export function pavement(group,mat){
  const people=[]
  const positions=[[4.91,11.19,1.05],[6.15,12.03,1.07],[13.9,9.54,0],[14.58,9.63,0],[20.22,10.46,1.25],[33.26,10.12,-1.27],[48.25,10.09,-1.14],[7.65,-9.97,1.27],[8.6,-10.71,1.34],[19.79,-9.72,0],[27.41,-10.55,-1.21],[32.91,-10.81,-1.23],[47.85,-10.38,.91],[-14.26,10.15,-1.12],[-24.11,11.29,1.22],[-39.67,10.11,-1.13]]
  const shadows=new T.InstancedMesh(new T.PlaneGeometry(1.44,.96).rotateX(-Math.PI/2),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;void main(){gl_FragColor=vec4(.033,.022,.021,.49*exp(-3.8*dot(v,v)));}`
  }),positions.length)
  shadows.frustumCulled=false;group.add(shadows)
  const matrix=new T.Matrix4()
  for(const [i,[x,z,rate]] of positions.entries()){
    const {obj,walk}=walker(mat,i)
    group.add(obj);obj.rotation.y=rate<0?Math.PI:rate?0:1.33*Math.sign(z)
    people.push(t=>{
      obj.position.x=rate?((x+t*rate+56)%136+136)%136-56:x
      // The path narrows alongside the shop windows, beyond the crossing.
      const narrow=Math.min(1,Math.max(0,(obj.position.x-18)/8))
      let path=z-Math.max(0,z-10.72)*narrow
      if(rate){
        // Steer past trees and the street-name posts, with a smooth approach.
        if(z>0){
          if(z<10.4)path=detour(obj.position.x,path,12.28,10.51,2.1)
          for(const tree of [40,68])path=detour(obj.position.x,path,tree,9.67,3.22)
        }else{
          for(const tree of [-10,23,35,65])path=detour(obj.position.x,path,tree,-9.675,3.25)
          if(z>-10.4)path=detour(obj.position.x,path,-28,-10.53,2.6)
        }
      }
      obj.position.z=path
      walk(t+i*.391,Math.abs(rate))
      shadows.setMatrixAt(i,matrix.makeTranslation(obj.position.x,pavementY+.006,obj.position.z))
    })
  }
  return t=>{
    people.forEach(next=>next(t))
    shadows.instanceMatrix.needsUpdate=true
  }
}
