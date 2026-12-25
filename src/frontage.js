import {ring,rng} from './mesh.js'
const silver=0xb3b6bc,amber=0xf6b74c,pearl=0xd6d1ca,warm=0xffe0b5,coal=0x25282a
const rect=[[0,0],[1,0],[1,1],[0,1]]
export function frontage(m,signs){
  const B=(...a)=>m.box(...a),R=(...a)=>m.rod(...a),r=rng(4299)
  // Road signs sit parallel to the kerb alongside the tram platforms.
  for(const [x,z] of [[-6.39,9.32],[-28,-9.359]]){
    B(x,2.61,z,1.983,.498,.081,0x393c3b)
    for(const k of [-1,1]){
      R([x+k*.736,.32,z],[x+k*.736,3.13,z],.042,0x888d90,10,0,8)
      R([x+k*.736,.328,z],[x+k*.736,.42,z],.08,0x878989,10,0,8)
      for(const h of [2.66,3.04])B(x+k*.736,h,z,.121,.049,.115,0x404342)
      signs.sign(m,[x-.975*k,2.629,z+.048*k],[x+.975*k,2.629,z+.048*k],.46,'Des Voeux Road Central',12,'德 輔 道 中')
    }
  }
  // The wayfinding plate faces approaching pedestrians from the signal pole.
  const bend=t=>[12.28,3.61+.24*Math.sin(t),9.6-.24*Math.cos(t)]
  for(let i=0;i<6;i++)R(bend(i*Math.PI/12),bend((i+1)*Math.PI/12),.059,silver,10,0,8)
  R(bend(Math.PI/2),[12.28,3.85,10.66],.052,silver,10,0,8)
  for(const z of [9.82,10.48])B(12.26,3.68,z,.089,.202,.061,coal)
  B(12.22,3.242,10.15,.089,.475,1.125,0x636b71,10)
  signs.sign(m,[12.17,3.253,9.6],[12.17,3.253,10.7],.453,'MTR',13)
  payphone(m,signs)
  // Tram refuge, curved sheet-metal canopy, painted kerbs, drains and tactile pavers.
  for(let x=-48;x<-1;x+=5.5){
    for(let z of [-3.49,3.49]){
      R([x,.28,z],[x,3.12,z],.091,silver,10,0,8)
      B(x,3.09,z,.21,.11,1.61,pearl)
      B(x,3.12,z,5.54,.12,1.58,pearl)
      B(x,3.26,z,5.52,.127,1.69,0xd7e8d2)
      B(x,3.07,z,3.52,.04,.396,warm,3,1.136)
      const side=Math.sign(z)
      B(x,3.125,z+.795*side,5.51,.214,.049,0x204635)
      R([x,2.32,z],[x,3.12,z+.64*side],.041,silver)
      if(side<0){
        B(x,3.38,z,5.5,.82,.112,0xb53129)
        if(x===-15||x===-37)signs.sign(m,[x+2.42,3.43,z+.066],[x-2.42,3.43,z+.066],.69,'HSBC    滙 豐',8)
      }
      if(x===-4||x===-26||x===-42.5){
        signs.sign(m,[x-1.23*side,3.133,z+.823*side],[x+1.23*side,3.133,z+.823*side],.186,'銀 行 街   •   BANK STREET',0)
        B(x,1.26,z,.54,.87,.141,0x274237)
        B(x,1.293,z,.49,.795,.154,pearl)
        for(let k=0;k<6;k++)B(x,1.33+k*.085,z,.403,.018,.172,0x42595c)
        B(x,1.906,z,.429,.116,.17,0x295843)
      }
    }
  }
  for(let x=-56;x<84;x+=6.85){
    for(const j of [-1,1]){
      B(x,.19,8.764*j,.563,.006,.304,0x272b30)
      for(let i=0;i<9;i++)B(x-.24+i*.06,.196,8.764*j,.027,.006,.271,silver)
    }
  }
  for(let x=12.53;x<18.77;x+=.15){
    for(let k=0;k<4;k++)R([x,.344,9.51+k*.122],[x,.359,9.51+k*.122],.03,0xd7b466,0,0,5)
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
  // Stone beds leave a continuous path beside the railings.
  statueSquare(m,signs)
  for(const x of [-53,-40,-27,-14,12,18]){
    const z=x<-30?14.8:x<0?24.7:23
    const raised=x>0?.68:0
    B(x,.31,z,4.81,.124+raised,2.31,0x584f4b,14)
    B(x,.434+raised,z,4.69,.389,2.19,0x978879,14)
    B(x,.823+raised,z,4.93,.105,2.42,0xc5b7a6,14)
    B(x,.928+raised,z,4.52,.024,2.04,0x322b23)
    for(let i=0;i<178;i++){
      const u=x+(r()-.5)*4.31,v=z+(r()-.5)*1.89,k=r()*6.28,y=1.21+r()*.33
      const dx=.208*Math.cos(k),dz=.208*Math.sin(k)
      const col=[0x485f24,0x587c2e,0x829549,0x36572a,0x214722][i%5]
      m.face([u-dz*.37,.942+raised,v+dx*.37],[u+dz*.37,.942+raised,v-dx*.37],[u+dx,y+raised,v+dz],null,col)
    }
  }
  for(const [x,z] of [[-10,-10.3],[23,-10.1],[35,-10.14],[65,-10.1],[40,10.53],[68,10.43]]){
    // A flush iron grate keeps the narrow side of the street walkable.
    B(x,.342,z,1.47,.006,1.08,0x302d27)
    for(let i=-7;i<=7;i++)B(x+i*.095,.348,z,.053,.009,1.056,0x5f5b51,10)
    for(const s of [-1,1])B(x,.348,z+s*.51,1.49,.012,.043,silver)
  }
  // Leave the approach to the square clear of hedges.
  {
    const x=-46
    B(x,.08,19.34,12.55,.411,1.89,0x978479,14)
    B(x,.491,19.34,12.68,.086,1.99,0xc2b6a5,14)
    B(x,.577,19.34,12.24,.039,1.72,0x302c23)
    for(let i=0;i<26;i++){
      const u=x-5.86+i*.467,y=1.04+.23*r(),z=19.33+(r()-.5)*.31
      m.tiers(ring(u,.585,z,.41,.72,7),ring(u,y,z,.29,.629,7),i%3?0x2e5229:0x406832,19)
    }
  }
  for(const x of [-47,-34]){
    for(const side of [-1,1]){
      B(x+side*.85,.334,14.77,.151,.428,.6,0x444845,10)
      R([x+side*.85,.743,14.973],[x+side*.85,1.236,15.078],.042,coal)
      R([x+side*.85,.778,14.519],[x+side*.85,.946,14.519],.032,coal)
      R([x+side*.85,.946,14.519],[x+side*.85,.946,15.01],.032,coal)
    }
    for(let i=0;i<5;i++)B(x,.765,14.55+i*.11,2.14,.046,.093,0x895c41)
    for(let i=0;i<3;i++)B(x,.91+i*.113,15.001+i*.023,2.14,.09,.051,0x986846)
  }
}
// The open side faces the kerb. The handset is visible through the side panes.
function payphone(m,signs){
  const x=9.8,z=13.45,trim=0xaab0b2,edge=0x717a81,navy=0x15284a
  const box=(u,y,v,w,h,d,c,k=0)=>m.box(x+u,y,z+v,w,h,d,c,k)
  const rod=(a,b,r,c,n=6)=>m.rod([x+a[0],a[1],z+a[2]],[x+b[0],b[1],z+b[2]],r,c,0,0,n)
  box(0,.344,0,.962,.072,.99,edge,10)
  box(0,.416,0,.914,.046,.944,0x4b535c)
  for(const side of [-1,1]){
    const u=.421*side
    for(const v of [-.434,.434]){
      box(u,.405,v,.079,1.917,.085,trim,10)
      box(u,.357,v,.092,.12,.101,edge)
      box(u+.038*side,.445,v,.012,1.862,.016,0xdbdede)
    }
    for(const [y,h] of [[.467,.087],[1.258,.109],[2.228,.074]]){
      box(u,y,0,.081,h,.859,trim,10)
      box(u,y,0,.066,.015,.829,edge)
    }
  }
  // Reflections in the far glass and on the bevels leave the interior visible.
  for(const [y,h] of [[.554,.704],[1.367,.861]]){
    box(.416,y,0,.012,h,.795,0x65808c,12)
    for(const v of [-.382,.382]){
      box(-.418,y,v,.017,h,.022,0x41545b,12)
      box(-.419,y,v*.935,.013,h,.009,0xa9b6bf,12)
    }
  }
  box(0,.476,.423,.787,1.819,.042,0x525b64,11)
  box(0,1.257,.279,.788,.064,.312,trim,10)
  box(0,1.354,.277,.531,.704,.241,0x343941)
  box(0,1.407,.153,.497,.539,.031,0x515965)
  box(-.248,1.396,.275,.048,.593,.248,0x424a55)
  box(-.274,1.813,.236,.013,.061,.146,0x242833)
  for(let i=0;i<5;i++)box(-.274,1.489+i*.026,.266,.008,.009,.136,coal)
  const ivory=0xe8e4d6
  rod([-.222,1.497,.052],[-.222,1.866,.052],.036,ivory,9)
  for(const y of [1.494,1.869])rod([-.222,y,.038],[-.222,y,.148],.059,ivory,10)
  const cord=t=>[-.222+.151*t,1.466-.221*Math.sin(t*Math.PI),.066+.141*t]
  for(let i=0;i<10;i++)rod(cord(i/10),cord((i+1)/10),.012,coal)
  // Rounded blue fascia narrows towards the roof above the dark drip edge.
  const rim=(y,r)=>Array.from({length:20},(_,i)=>{
    const corner=Math.floor(i/5),angle=(corner+i%5/4)*Math.PI/2
    return [x+(corner===0||corner===3?.425:-.425)+r*Math.cos(angle),y,z+(corner<2?-.443:.443)-r*Math.sin(angle)]
  })
  m.tiers(rim(2.296,.079),rim(2.354,.083),0x101d35)
  m.tiers(rim(2.354,.083),rim(2.621,.046),navy)
  m.tiers(rim(2.621,.046),rim(2.643,.029),0x294063)
  for(const side of [-1,1]){
    box(.488*side,2.394,0,.037,.192,.829,0xbfb9a6)
    signs.sign(m,[x+.511*side,2.402,z+.402*side],[x+.511*side,2.402,z-.402*side],.176,'PCCW 電訊盈科',5)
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

// The square rises above the tramway. The tiled pool and curved pavilion
// share a low granite wall along the pavement.
function statueSquare(m,signs){
  const B=(...a)=>m.box(...a),R=(...a)=>m.rod(...a)
  const stone=0xb8b6ad
  B(-19.8,.27,18.96,22.7,1.06,8.4,stone,14)
  B(-19.8,1.33,18.96,22.3,.027,7.99,0x497b87,18)
  for(const side of [-1,1]){
    B(-19.8,1.33,18.96+side*4.07,22.7,.147,.29,pearl)
    B(-19.8+side*11.22,1.33,18.96,.26,.147,8.4,pearl)
  }
  for(let i=0;i<6;i++){
    B(-35.38,.327,16.91+i*.401,6.85,(i+1)*.151,.405,0xa79f93,7)
    B(-35.38,.474+i*.151,16.76+i*.401,6.85,.006,.06,amber)
  }
  for(const x of [-38.67,-32.1]){
    R([x,1.31,16.78],[x,2.3,19.37],.037,silver)
    for(const [y,z] of [[1.31,16.78],[2.3,19.37]])R([x,.3,z],[x,y,z],.037,silver)
  }
  B(1.8,.32,16.36,13.8,1.02,3.25,0x99978e,14)
  for(let i=0;i<12;i++)B(1.8,.34+i*.088,14.74,13.82,.082,.085,stone,14)
  B(1.8,1.391,14.74,13.96,.112,.29,pearl)
  for(const z of [16.13,21.46,26.8]){
    for(const x of [-2.17,4.65])R([x,.36,z],[x,3.93,z],.143,silver,10,0,9)
  }
  const edge=(i,z,lift=0)=>{
    const u=i/8-1
    return [1.24+u*6.83,3.85+1.21*(Math.abs(u)*2-1)**2+lift,z]
  }
  for(let i=0;i<16;i++){
    const a=edge(i,15),b=edge(i+1,15),c=edge(i+1,29),d=edge(i,29)
    m.face(a,b,c,d,0xd8d4c8)
    m.face(a,b,edge(i+1,15,.28),edge(i,15,.28),pearl)
    m.face(edge(i,15,.28),edge(i+1,15,.28),edge(i+1,29,.28),edge(i,29,.28),pearl)
    if(i===4||i===12)B(a[0],3.786,22,.132,.085,13.84,warm,3,.74)
  }
  // Stainless posts and thin metal canopies along the bus bay.
  for(let x=-36;x<=-9;x+=4.5){
    R([x,.34,9.54],[x,3.09,9.54],.084,silver,10,0,8)
    B(x,3.02,10.62,4.49,.138,2.84,0x999c98,10)
    B(x,3.08,11.99,4.52,.148,.097,silver,10)
    B(x,2.93,10.82,.092,.12,2.44,coal)
    B(x,2.917,10.5,3.87,.069,.203,warm,3,.97)
    if(x===-36||x===-9){
      B(x,2.33,10.07,.14,.61,1.18,coal)
      signs.sign(m,[x+.083,2.365,10.62],[x+.083,2.365,9.52],.54,'巴 士 站',3,'BUS STOP')
    }
  }
  // Recessed timetable cases leave a clear lane between shelter and pool.
  for(const x of [-31.5,-22.5,-13.5]){
    B(x,.65,9.53,3.74,1.64,.1,coal)
    B(x,.71,9.591,3.6,1.52,.034,0xdcd9c5)
    B(x,2.01,9.612,3.6,.22,.022,0x164e69)
    for(let i=0;i<8;i++){
      B(x,.8+i*.143,9.62,3.46,.022,.019,0x8d8c89)
      B(x-1.54,.84+i*.143,9.62,.35,.079,.019,i%3?0x1b5269:0xb9573a)
    }
  }
}
