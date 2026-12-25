import {pavement} from './people.js'
import {frontage} from './frontage.js'
import {taxi,doubleDecker} from './traffic.js'
import * as T from 'three'
import {Batch,ring,rng} from './mesh.js'
const ivory=0xfff2cc, frame=0x273742, iron=0x768087, yellow=0xffbd33, brass=0xc2944c
function tram(mat,signs,col,number,destination){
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
  R([1,4.51,0],[3.75,5.56,0],.055,frame)
  const rng1=rng(number)
  for(const j of [-1,1]){
    for(const u of [-2.44,-1.26,1.26,2.44])R([u,.35,.77*j],[u,.35,.994*j],.373,0x171c24,0,0,12)
    for(let i=0;i<=10;i++){
      const x=-4.15+i*.83
      B(x,1.18,j*1.095,.079,2.97,.088,col)
      if(i<10)for(let y of [1.31,3.18]){
        B(x+.413,y,j*1.076,.723,.78,.025,0x456775,12,i+2)
        B(x+.413,y+.72,j*1.099,.722,.053,.022,0xffe8bb,3,.85)
        B(x+.413,y+.52,j*1.1,.73,.042,.028,brass)
        if(rng1()<.68){
          B(x+.372,y,j*1.095,.308,.261,.026,0x293538)
          R([x+.39,y+.275,j*1.116],[x+.39,y+.374,j*1.116],.108,0x694838,0,0,8)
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
    signs.sign(m,[4.234*j,2.49,.986*j],[4.234*j,2.49,-.986*j],.51,destination,3,j===-1?'CAUSEWAY BAY':'KENNEDY TOWN')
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
  B(10,.11,0,154,.118,18.4,0x676863,8)
  B(10,.182,0,154,.05,5.8,0xa39990,8)
  for(const j of [-1,1]){
    B(10,.094,14*j,154,.25,10,0xb5afa8,7)
    B(10,.225,9.048*j,154,.154,.282,0xb7bab9)
    B(10,.258,13.9*j,154,.082,9.51,0xafa9a3,7)
    B(10,.196,3.49*j,154,.077,1.185,0xd7c5b4,7)
    for(const z of [8.62,8.36])B(10,.176,z*j,154,.009,.113,yellow)
    for(let x=-59;x<85;x+=5.2)B(x,.175,6.28*j,2.17,.009,.097,ivory)
    for(const k of [-1,1]){
      B(10,.211,j*1.31+k*.537,154,.018,.131,0x2a2825)
      B(10,.222,j*1.31+k*.537,154,.008,.073,0xb3b6bc)
    }
    for(let x=-58;x<86;x+=2.2){
      if((x>=12&&x<=19)||x>=76)continue
      B(x,.343,9.157*j,.076,1.11,.071,iron)
      for(const y of [.52,.83,1.321])B(x+1.099,y,9.157*j,2.21,.056,.051,iron)
      for(let k=1;k<6;k++)B(x+.367*k,.54,9.157*j,.024,.778,.026,iron)
    }
    for(let x=-58;x<86;x+=24){
      R([x,.3,9.44*j],[x,7.5,9.44*j],.112,iron,0,0,6)
      R([x,6.78,9.44*j],[x,7.62,7.05*j],.077,iron)
      B(x,7.58,6.67*j,.483,.177,1.335,0x747b80)
      B(x,7.529,6.67*j,.432,.043,1.28,0xffcb84,3,1.76)
      R([x,6.81,9.44*j],[x,5.77,0],.024,frame)
      R([x,5.78,1.31*j],[x+24,5.78,1.31*j],.025,frame)
      R([x,5.93,1.31*j],[x+24,5.93,1.31*j],.019,frame)
    }
    for(let x=13.6;x<18.4;x+=1.247)
      B(x,.244,4.49*j,.502,.024,8.76,0xffd457)
    for(let x of [12.28,19.13]){
      B(x,.34,j*9.36,.125,3.28,.128,iron)
      B(x,2.32,j*9.36,.32,1.07,.397,0x181b21)
      for(let i=0;i<3;i++){
        const y=3.17-.318*i
        R([x-.151,y,j*9.36],[x-.192,y,j*9.36],.129,i===0?0xf51e08:0x1c3231,i===0?3:0,1.97,12)
      }
    }
  }
  // Pedestrian bridge between Prince's Building and the south pavement.
  B(51,5.79,0,5.74,1.13,26,0xb4ab9f)
  B(51,6.95,0,5.48,2.76,26,0x506c7a,2,6.9)
  for(let z=-12.6;z<12.6;z+=1.35){
    B(48.18,6.91,z,.25,2.88,.091,0xe2e2d8)
    B(48.095,9.265,z,.035,.073,1.34,0xffe5b6,3,.71)
  }
  for(let y of [6.83,9.61])B(51,y,0,5.86,.25,26.1,0xede2d3)
  B(51,9.868,0,5.78,.14,26,0x767e73)
  // Street furniture, granite planters, bus-stop signage and colonnade.
  frontage(m,signs)
  for(let x of [1,20.9,41.1,69.2]){
    B(x,.323,14.7,5,.97,2.6,0xb8ada2,7)
    B(x,1.29,14.7,5.22,.15,2.8,0xdcd5c8)
    B(x,1.44,14.7,4.91,.135,2.39,0x293627)
  }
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
  signs.sign(m,[44,5.74,11.36],[30,5.74,11.36],1.688,'H E R M È S',3)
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
  signs.sign(m,[-10,6.03,-11.01],[4.8,6.03,-11.01],2.78,'滙  豐   H S B C',5)
  group.add(m.build(mat))
  const tramA=tram(mat,signs,0x14664d,120,'銅 鑼 灣')
  const tramB=tram(mat,signs,0x992e20,38,'堅 尼 地 城')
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
    shadow.position.y=y-(obj===bus?.178:obj===cab?.193:.228)
    shadow.layers.set(1);obj.add(shadow)
  }
  scene.add(group)
  function advance(t,street=false){
    people.visible=street
    if(street)walk(t)
    tramA.position.set(86-((t*3.14+62)%148),.228,1.31)
    tramB.position.set(-58+((t*3.5+47)%148),.228,-1.31)
    cab.position.set(85-((t*6.33+31)%148),.193,5.26)
    bus.position.set(-62+((t*5.61+79)%151),.178,-5.68)
    mat.uniforms.vehicles.value.set(tramA.position.x,tramB.position.x,cab.position.x,bus.position.x)
  }
  advance(0)
  return {group,advance}
}
