import {pavement} from './people.js'
import {frontage} from './frontage.js'
import {taxi,doubleDecker} from './traffic.js'
import * as T from 'three'
import {Batch,ring,rng} from './mesh.js'
const ivory=0xfff2cc, frame=0x273742, iron=0x768087, yellow=0xffbd33, brass=0xc2944c
const trackZ=1.31,roadY=.19,railY=.23,wireY=5.78
function tram(mat,signs,col,number,destination,english){
  const m=new Batch(),B=(...a)=>m.box(...a),R=(...a)=>m.rod(...a)
  // Twin saloons with recessed windows, slatted panels, bumpers and a trolley pole.
  B(0,.17,0,7.98,.48,1.95,frame)
  B(0,.61,0,8.38,.59,2.24,col,11)
  B(0,1.2,0,8.18,1.14,2.14,0x2d423b)
  B(0,2.29,0,8.42,.86,2.23,col,11)
  B(0,3.14,0,8.16,.94,2.12,0x374342)
  B(0,4.08,0,8.36,.25,2.19,col)
  B(0,4.32,0,8.54,.12,2.35,ivory)
  B(0,4.43,0,8.13,.087,2.02,0x999c93)
  // Both cars face -X in model space. The pole trails towards +X, so the
  // same assembly follows the other contact wire when the car turns 180°.
  const tip=4.22,contact=wireY-railY
  B(.38,4.516,0,.89,.11,.48,frame)
  R([.31,4.646,-.22],[.31,4.646,.22],.104,iron,10,0,8)
  R([.31,4.646,0],[tip,contact-.093,0],.044,frame,0,0,8)
  for(const side of [-1,1]){
    R([.04,4.571,.133*side],[1.41,4.861,.047*side],.032,iron)
    R([tip-.329,contact-.16,.023*side],[tip,contact-.058,.056*side],.023,frame)
    B(tip,contact-.082,.05*side,.298,.098,.024,frame)
  }
  B(tip,contact-.079,0,.326,.079,.082,0x8d6541,10)
  R([tip,contact-.108,0],[4.12,4.438,0],.011,frame)
  const rng1=rng(number)
  for(const j of [-1,1]){
    for(const u of [-2.44,-1.26,1.26,2.44])R([u,.35,.488*j],[u,.35,.593*j],.36,0x171c24,0,0,12)
    for(let i=0;i<=10;i++){
      const x=-4.15+i*.83
      B(x,1.18,j*1.095,.079,2.97,.088,col)
      if(i<10)for(let y of [1.31,3.18]){
        B(x+.413,y,j*1.076,.723,.78,.025,0x456775,12,i+2)
        B(x+.413,y+.72,j*1.099,.722,.053,.022,0xffe8bb,3,.85)
        B(x+.413,y+.52,j*1.1,.73,.042,.028,brass)
        if(rng1()<.68){
          const center=x+.36+.04*Math.sin(i*3+y),h=y+.291+.037*Math.cos(i+y)
          const row=(v,w)=>ring(center,v,j*1.105,w,.021,7)
          m.tiers(row(y,.186),row(h-.058,.152),[0x293538,0x354350,0x57433d][i%3],0,0,false)
          m.tiers(row(h-.058,.152),row(h-.006,.051),0x293538)
          m.tiers(row(h-.022,.048),row(h+.094,.092),0x866451,0,0,false)
          m.tiers(row(h+.092,.093),row(h+.166,.069),0x2d2325)
        }
      }
    }
    for(const y of [.63,1.17,2.24,2.36,3.085,4.035,4.22])B(0,y,j*1.123,8.37,.044,.042,ivory)
    for(let i=0;i<13;i++)B(0,.63+i*.041,j*1.14,6.45,.013,.015,0x132c2c)
    for(const y of [1.21,3.18])for(let k=-1;k<=1;k++){
      B(j*4.13,y,k*.705,.051,.863,.66,0x24393e)
      B(j*4.168,y,k*.705,.016,.732,.592,0x597677,12,k+9)
      B(j*4.19,y,k*.705,.021,.044,.67,ivory)
      B(j*4.16,y+.78,k*.705,.032,.055,.66,0xffc778,3,.8)
    }
    B(j*4.16,.35,0,.38,.29,2.31,0x2b3130)
    B(j*4.21,2.23,0,.116,.074,2.28,ivory)
    B(j*4.21,1.13,0,.076,.038,2.28,ivory)
    for(const k of [-1,1]){
      R([j*4.182,.84,k*.873],[j*4.267,.84,k*.873],.137,0x101a1a,0,0,10)
      R([j*4.269,.84,k*.873],[j*4.305,.84,k*.873],.105,j<0?0xffddb4:0xf84326,3,2.1,10)
      B(j*4.13,1.17,k*1.06,.104,2.94,.092,col)
    }
    signs.sign(m,[4.234*j,2.49,.986*j],[4.234*j,2.49,-.986*j],.51,destination,3,english)
    signs.sign(m,[4.24*j,.681,.31*j],[4.24*j,.681,-.31*j],.265,String(number),3)
    signs.sign(m,[-2.2*j,2.46,1.152*j],[2.2*j,2.46,1.152*j],.52,'香 港 電 車　 HONG KONG TRAMWAYS',0)
  }
  return m.build(mat)
}
export function central(scene,mat,signs){
  // Local X follows the two tram tracks on Des Voeux Road. Local Z points to Statue Square.
  const group=new T.Group()
  group.position.set(222,5.4,-511.34);group.rotation.y=-Math.atan(.278)
  const m=new Batch(),B=(...a)=>m.box(...a),R=(...a)=>m.rod(...a)
  B(10,.11,0,154,.08,18.4,0x626065,8)
  B(10,.182,0,154,.038,5.8,0x827b73,8)
  for(const j of [-1,1]){
    B(10,.094,14*j,154,.25,10,0x858384,7)
    B(10,.225,9.048*j,154,.154,.282,0xb7bab9)
    B(-27,.196,3.49*j,55,.124,1.185,0xa69e92,7)
    B(10,.22,j*.146,154,.004,.102,ivory)
    for(const z of [8.62,8.36])B(10,roadY,z*j,154,.004,.113,yellow)
    for(let x=-59;x<85;x+=5.2)if(x<10||x>19)B(x,roadY,6.28*j,2.17,.004,.097,ivory)
    for(const k of [-1,1]){
      B(10,.211,j*trackZ+k*.537,154,.018,.156,0x2a2825)
      B(10,railY-.008,j*trackZ+k*.537,154,.008,.073,0x797b79,10)
    }
    for(let x=-58;x<86;x+=2.2){
      if((x>=12&&x<=19)||x>=76)continue
      B(x,.343,9.157*j,.076,1.11,.071,iron)
      for(const y of [.52,.83,1.321])B(x+1.099,y,9.157*j,2.21,.056,.051,iron)
      if(x<19)for(let k=1;k<6;k++)B(x+.367*k,.54,9.157*j,.024,.778,.026,iron)
    }
    // Extend each contact line past both turnarounds including the trailing shoe.
    const line=trackZ*j
    R([-67,wireY,line],[95,wireY,line],.023,frame,0,0,8)
    for(let x=-58;x<=86;x+=24){
      R([x,.3,9.44*j],[x,7.5,9.44*j],.112,iron,0,0,6)
      R([x,6.78,9.44*j],[x,7.62,7.05*j],.077,iron)
      B(x,7.58,6.67*j,.483,.177,1.335,0x747b80)
      B(x,7.529,6.67*j,.432,.043,1.28,0xffcb84,3,1.76)
      R([x,6.81,9.44*j],[x,6.21,line],.024,frame)
      R([x,6.21,line],[x,6.21,0],.024,frame)
      R([x,wireY,line],[x,6.21,line],.021,frame)
      B(x,wireY+.018,line,.22,.055,.071,iron)
      if(x<86){
        R([x,6.21,line],[x+12,6.03,line],.016,frame)
        R([x+12,6.03,line],[x+24,6.21,line],.016,frame)
        R([x+12,wireY,line],[x+12,6.03,line],.014,frame)
      }
    }
    for(let x=13.6;x<18.4;x+=1.247){
      B(x,.22,1.49*j,.502,.004,2.81,0xffd457)
      B(x,roadY,5.94*j,.502,.004,5.98,0xffd457)
    }
    for(let x of [12.28,19.13]){
      B(x,.34,j*9.36,.125,3.28,.128,iron)
      B(x,2.32,j*9.36,.32,1.07,.397,0x181b21)
      for(let i=0;i<3;i++){
        const y=3.17-.318*i
        R([x-.151,y,j*9.36],[x-.192,y,j*9.36],.129,i===0?0xf51e08:0x1c3231,i===0?3:0,1.97,12)
      }
    }
  }
  // The west end of the crossing has a narrow refuge and diagonal lane hatching.
  B(18,.19,3.44,13.6,.122,1.01,0x888480,7)
  for(const x of [11.6,19.4,21.1,22.8,24.5]){
    R([x,.31,3.76],[x,1.31,3.76],.035,iron)
  }
  for(const y of [.59,.94,1.31])R([19.4,y,3.76],[24.5,y,3.76],.028,iron)
  B(24.2,.37,3.42,.155,1.03,.51,frame)
  B(24.11,.46,3.42,.039,.89,.428,yellow)
  for(let x=26;x<47;x+=1.65){
    m.face([x,roadY+.004,3.18],[x+.128,roadY+.004,3.18],[x+1.16,roadY+.004,4.33],[x+1.03,roadY+.004,4.33],ivory)
  }
  // Pedestrian bridge between Prince's Building and the south pavement.
  B(51,6.33,0,5.74,.59,26,0xb4ab9f)
  B(51,6.95,0,5.48,2.76,26,0x506c7a,2,6.9)
  for(let z=-12.6;z<12.6;z+=1.35){
    B(48.18,6.91,z,.25,2.88,.091,0xe2e2d8)
    B(48.095,9.265,z,.035,.073,1.34,0xffe5b6,3,.71)
  }
  for(let y of [6.83,9.61])B(51,y,0,5.86,.25,26.1,0xede2d3)
  B(51,9.868,0,5.78,.14,26,0x767e73)
  // Street furniture, granite planters, bus-stop signage and colonnade.
  frontage(m,signs)
  for(let x=26.7;x<75;x+=3.3){
    B(x,.31,11.42,.42,7.9,.69,0x97867a)
    B(x+1.58,.37,11.79,2.8,4.38,.139,0x2c413e,2,4.73)
    B(x+1.58,4.61,11.59,2.92,.105,.37,0xffd5a7,3,.94)
    for(let i=0;i<3;i++){
      B(x+1.55,1.35+i*.938,11.52,2.93,.051,.032,brass)
      B(x+.145+i*1.461,.34,11.52,.058,4.13,.049,brass)
    }
  }
  B(51,5.13,11.68,50,3.22,.458,0x222423)
  B(51,8.11,11.664,50,.48,.65,brass)
  signs.sign(m,[25.36,5.64,11.38],[25.36,5.64,28.13],1.78,'R A L P H   L A U R E N',14)
  signs.sign(m,[44,5.74,11.36],[26,5.74,11.36],1.688,'R A L P H   L A U R E N',14)
  // Glazed retail frontage on the eastern face of the podium.
  B(25.745,4.86,23, .37,4.11,22.94,0x2c2626)
  B(25.554,4.66,23,.611,.18,23.33,brass)
  B(25.618,8.81,23,.45,.11,23.33,brass)
  for(let i=0;i<9;i++){
    const x=-31+i*6.78
    R([x,.24,-11.83],[x,15.44,-11.83],.681,0xd7dce1,0,0,12)
    for(let y=2.5;y<15;y+=3.2)
      R([x,y,-11.83],[x,y+.222,-11.83],.705,0x6b7b83,0,0,12)
  }
  B(-4.4,14.9,-13.81,55.9,.64,6.28,0xc6ced0)
  B(-4.4,14.71,-11.32,55.94,.13,.19,0xffdfb7,3,1.44)
  B(-2.6,5.95,-11.114,14.96,2.94,.244,0x2c363e,10)
  signs.sign(m,[-10,6.03,-10.982],[4.8,6.03,-10.982],2.78,'滙  豐   H S B C',5)
  group.add(m.build(mat))
  const tramA=tram(mat,signs,0x14664d,120,'銅 鑼 灣','CAUSEWAY BAY')
  const tramB=tram(mat,signs,0x992e20,38,'堅 尼 地 城','KENNEDY TOWN')
  const cab=taxi(mat,signs),bus=doubleDecker(mat,signs)
  bus.rotation.y=Math.PI;group.add(bus)
  group.add(tramA,tramB,cab)
  tramB.rotation.y=Math.PI
  const people=new T.Group()
  group.add(people)
  const walk=pavement(people,mat)
  for(const vehicle of [tramA,tramB,cab,bus])vehicle.layers.set(1)
  people.traverse(o=>o.layers.set(1))
  // Simple contact shadows stay attached to each moving axle group.
  const shadowMat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v; void main(){float d=length(pow(abs(v),vec2(3.)));gl_FragColor=vec4(.027,.029,.036,(1.-smoothstep(.18,1.,d))*.62);}`
  })
  for(const [obj,w,d,y] of [[tramA,9.81,3.12,.258],[tramB,9.81,3.12,.258],[cab,5.72,2.13,.201],[bus,13.1,3.16,.212]]){
    const shadow=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),shadowMat)
    shadow.position.y=y-(obj===bus||obj===cab?roadY:railY)
    shadow.layers.set(1);obj.add(shadow)
  }
  scene.add(group)
  function advance(t,street=false){
    people.visible=street
    if(street)walk(t)
    tramA.position.set(86-((t*3.14+62)%148),railY,trackZ)
    tramB.position.set(-58+((t*3.5+47)%148),railY,-trackZ)
    cab.position.set(85-((t*6.33+31)%148),roadY,5.26)
    bus.position.set(-62+((t*5.61+79)%151),roadY,-5.68)
    mat.uniforms.vehicles.value.set(tramA.position.x,tramB.position.x,cab.position.x,bus.position.x)
  }
  advance(0)
  return {group,advance}
}
