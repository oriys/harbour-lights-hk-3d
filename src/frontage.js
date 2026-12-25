import {ring} from "./mesh.js"
import {rng} from './mesh.js'
const silver=0xb3b6bc,amber=0xf6b74c,pearl=0xd6d1ca,warm=0xffe0b5,coal=0x25282a
const rect=[[0,0],[1,0],[1,1],[0,1]]
export function frontage(m,signs){
  const B=(...a)=>m.box(...a),R=(...a)=>m.rod(...a),r=rng(4299)
  // Street-name plates have black type and a separate mounting frame.
  for(const [x,z] of [[7.44,9.32],[-28,-9.359]]){
    for(const k of [-1,1]){
      R([x,.32,z+k*.736],[x,3.13,z+k*.736],.042,0x888d90,10,0,8)
      R([x,.328,z+k*.736],[x,.42,z+k*.736],.08,0x878989,10,0,8)
      for(let h of [2.66,3.04])B(x,h,z+k*.736,.121,.049,.115,0x404342)
    }
    B(x,2.61,z,.081,.498,1.983,0x393c3b)
    signs.sign(m,[x-.048,2.629,z-.975],[x-.048,2.629,z+.975],.46,'Des Voeux Road Central',12,'德 輔 道 中')
  }
  // A wayfinding sign for the MTR, across the street from the pedestrian exit.
  B(14.444,2.996,-5.727,.177,.944,2.84,0xc0c0bd)
  R([14.536,.34,-5.74],[14.536,3.917,-5.74],.066,silver,10,0,8)
  signs.sign(m,[14.346,3.02,-7.12],[14.346,3.02,-4.34],.89,'MTR',13)
  B(14.42,.33,-5.745,.206,.64,.23,0xffaa22)
  // Phone kiosk with brushed-steel uprights, blue lintel, handset and shelf.
  for(let s of [-1,1]){
    B(9.8,.309,13.45+s*.41,.654,2.211,.052,silver)
    B(9.508,.318,13.45+s*.404,.126,2.244,.085,silver)
    B(9.48,.33,13.45+s*.397,.134,.125,.119,0x373935)
    B(9.42,2.203,13.45+s*.4,.275,.152,.12,0x2e3353)
  }
  B(10.05,1.16,13.45,.061,1.3,.79,0x55686e,12)
  B(9.815,1.081,13.45,.653,.064,.836,0xc2c5c4,10)
  B(9.65,2.206,13.45,.833,.278,.889,0x202846,11)
  B(9.81,2.435,13.45,.763,.122,.821,silver)
  signs.sign(m,[9.225,2.232,13.077],[9.225,2.232,13.824],.196,'P C C W',5)
  B(9.886,1.291,13.45,.251,.67,.47,0x374c4f,11)
  B(9.744,1.731,13.47,.023,.113,.224,0x77bb9e,3,.33)
  R([9.695,1.43,13.298],[9.695,1.814,13.298],.037,0x202329)
  for(let j=0;j<4;j++)for(let k=0;k<3;k++)B(9.739,1.44+j*.044,13.433+k*.043,.028,.027,.027,silver)
  // Tram refuge, curved sheet-metal canopy, painted kerbs, drains and tactile pavers.
  for(let x=-48;x<-1;x+=5.5){
    for(let z of [-3.49,3.49]){
      R([x,.28,z],[x,3.12,z],.091,silver,10,0,8)
      B(x,3.09,z,.21,.11,1.61,pearl)
      B(x,3.12,z,5.54,.12,1.58,pearl)
      B(x,3.26,z,5.52,.127,1.69,0xd7e8d2)
      B(x,3.07,z,3.52,.04,.396,warm,3,1.136)
    }
  }
  for(let x=-56;x<84;x+=6.85){
    for(const j of [-1,1]){
      B(x,.19,8.895*j,.563,.026,.304,0x272b30)
      for(let i=0;i<9;i++)B(x-.24+i*.06,.218,8.895*j,.027,.012,.271,silver)
    }
  }
  for(let x=12.53;x<18.77;x+=.15){
    for(let k=0;k<4;k++)R([x,.3,9.51+k*.122],[x,.321,9.51+k*.122],.03,0xd7b466,0,0,5)
  }
  // The three recessed chamfered bays rising above the pink-granite podium.
  const panels=[[34.27,-27.04,38.13,-23.18],[39.96,-21.46,43.8,-17.62],[45.53,-15.88,49.39,-12.02]]
  for(const [x,z,X,Z] of panels){
    const point=(t,h,out)=>[x+(X-x)*t-.707*out,h,z+(Z-z)*t+.707*out]
    const quad=(a,b,y,Y,offset,k,c,s=0,uv)=>m.face(point(a,y,offset),point(b,y,offset),point(b,Y,offset),point(a,Y,offset),c,k,s,uv)
    quad(-.034,1.04,8,28,.198,14,0xdbc3af)
    quad(-.04,1.04,28,74,.204,16,0xe8c9ad,0,[[0,0],[.25,0],[.25,3],[0,3]])
    for(const t of [-.022,1.025]){
      R(point(t,7.9,.317),point(t,74,.317),.189,0xd2bcae,14)
      R(point(t+.041,28,.34),point(t+.041,74,.34),.041,silver)
    }
    quad(.093,.907,8.69,16.51,.239,0,0xb78b49)
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){
      const u=.123+i*.26,v=10.39+j*1.47
      quad(u,u+.227,v,v+1.278,.288,12,0x384451)
    }
    const around=(i,w)=>point(.5+w*.177*Math.cos((i+.5)*Math.PI/4),21.363+w*Math.sin((i+.5)*Math.PI/4),.274)
    for(let i=0;i<8;i++){
      m.face(point(.5,21.36,.264),around(i,1.18),around(i+1,1.18),null,0x424146,12)
      R(around(i,1.2),around(i+1,1.2),.076,0xa88c6d)
    }
    for(let j of [0,.51,-.51])R(point(.5+j*.18,20.35,.318),point(.5+j*.18,22.36,.318),.029,silver)
    R(point(.318,21.364,.32),point(.682,21.364,.32),.033,silver)
  }
  // Stone bank entrance and adjoining theatre of shop windows.
  B(37.3,.319,-22.03,19.63,8.39,2.44,0xd8bbac,14)
  for(let i=0;i<13;i++)B(35,.35+i*.158,-16.3-i*.315,14.86,.18,.353,0xd0bdb1,14)
  for(let i=0;i<5;i++){
    B(29.7+i*2.5,2.46,-20.648,2.25,5.79,.27,0x52666b,12)
    B(29.7+i*2.5,6.6,-20.468,2.32,.072,.12,amber,3,.72)
  }
  B(35,8.29,-20.38,15.8,.44,2.28,0xbba594,14)
  signs.sign(m,[30,8.98,-20.51],[40,8.98,-20.51],1.01,'渣 打 銀 行    Standard Chartered',5)
  const q=(u,h)=>[40+u*9.2,h,-21.37+9.476*u]
  m.face(q(0,.32),q(1,.32),q(1,8.75),q(0,8.75),0x202732,11)
  signs.sign(m,q(.51,3.948),q(.916,3.948),1.263,'O D D S',14)
  for(let i=0;i<6;i++){
    const a=.091+.144*i
    m.face(q(a,.41),q(a+.137,.41),q(a+.137,3.67),q(a,3.67),0x9f7147,15,i%2,rect)
  }
  // The east podium is clad in horizontal bronze fins and a projecting canopy.
  for(let j=0;j<15;j++)B(25.518,4.921+j*.247,22.38,.094,.049,21.78,0x765a48,10)
  for(let j=0;j<12;j++)B(25.57,.33,11.79+j*1.141,.32,.175,.93,silver)
  storefront(m)
  // Raised planters with clusters of individual spear-shaped foliage.
  for(const X of [1,20.9]){
    for(let i=0;i<440;i++){
      const x=X+(r()-.5)*4.74,z=14.7+(r()-.5)*2.28,k=r()*6.28,y=1.71+r()*.62
      const col=[0x485f24,0x587c2e,0x829549,0x36572a,0x214722][i%5]
      m.face([x-.07,1.494,z],[x+.07,1.494,z],[x+.37*Math.cos(k),y,z+.32*Math.sin(k)],null,col)
    }
  }
}
function storefront(m){
  const B=(...args)=>m.box(...args),R=(...args)=>m.rod(...args)
  const brass=0xc2944c
  for(let level=0;level<3;level++)for(let k=0;k<9;k++){
    const y=8.93+level*3.41,z=12.88+2.529*k
    B(25.715,y,z,.31,3.34,2.49,0x57696c,12)
    B(25.418,y,z,.734,.572,2.58,0xe4d9c8,14)
    B(25.443,y,z-1.204,.623,3.36,.336,pearl,14)
    B(25.487,y+.596,z,.119,2.772,.053,silver,10)
    B(25.483,y+2.577,z,.108,.04,2.36,0x2c3436)
    if((level+k)%3===0)B(25.508,y+2.994,z,.14,.089,1.345,warm,3,.84)
  }
  for(let i=0;i<5;i++){
    const z=11.91+i*4.02
    B(25.57,.32,z,.728,4.45,.275,0x574339,11)
    B(25.083,.326,z,.181,4.48,.062,0xb7894a,10)
    B(25.844,.35,z+2.03,.12,4.19,3.885,0x2d3337)
    B(25.51,.324,z+2.03,.854,.427,3.984,0x453126,14)
    B(25.44,4.301,z+2.03,1.305,.301,3.952,0x553729)
    B(25.12,4.286,z+2.03,.081,.031,3.635,warm,3,1.24)
    if(i===1){
      for(let j of [-1,1]){
        B(25.5,.49,z+2.02+j*.908,.156,3.735,1.761,0x4a5c5a,12)
        B(25.381,1.251,z+2.02+j*.142,.092,1.215,.053,brass,10)
      }
      continue
    }
    for(let k=0;k<3;k++){
      const a=z+.811+k*1.202,H=1.26+.88*Math.abs(Math.sin(i*1.85+k*1.45))
      B(25.42,.738,a,.46,H-.76,.786,0xb69e83,15)
      B(25.436,H,a,.53,.047,.855,brass,10)
      const fabric=[0x893426,0x944916,0x173637,0x40271c][(k+i)%4]
      m.tiers(ring(25.38,H+.038,a,.128,.264,12),ring(25.38,H+.411,a,.113,.229,12),fabric,11)
      for(let q=0;q<10;q++){
        const pt=j=>[25.352,H+.41+.19*Math.sin(j*Math.PI/10),a+.14*Math.cos(j*Math.PI/10)]
        R(pt(q),pt(q+1),.017,brass,10)
      }
      B(25.249,H+.277,a,.016,.058,.079,brass,3,.35)
      R([25.47,4.237,a],[25.47,4.297,a],.083,warm,3,1.12,9)
    }
  }
}
