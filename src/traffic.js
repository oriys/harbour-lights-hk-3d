import * as T from 'three'
import {Batch} from './mesh.js'
const red=0xcd1720,white=0xe9ece9,black=0x151b20,chrome=0xb3b6bc,rubber=0x1b1d20,amber=0xf78823
function wheel(m,x,side,z,r){
  const C=(R,l,w,c,k=0)=>m.rod([x,r,side*l],[x,r,side*(l+w)],R,c,k,0,24)
  C(r,z-r*.54,r*.52,rubber)
  C(r*.94,z-.02,.036,0x212227)
  C(r*.72,z,.026,0x121517)
  C(r*.628,z+.022,.016,chrome)
  C(r*.555,z+.034,.015,0x333841)
  C(r*.233,z+.048,.031,chrome)
  for(let i=0;i<9;i++){
    const a=i*2*Math.PI/9
    const point=(u,v)=>[x+r*u*Math.cos(a),r+r*u*Math.sin(a),side*(z+v)]
    m.rod(point(.16,.056),point(.59,.05),r*.057,0xbac5c7,10,0,5)
    if(i%2===0)m.rod(point(.14,.08),point(.14,.093),r*.034,black,0,0,5)
  }
}
export function taxi(mat,signs){
  const m=new Batch(),B=(...a)=>m.box(...a),R=(...a)=>m.rod(...a)
  // Transverse sections of a three-box saloon, including rolled fenders, wheel
  // openings and the rounded front lip. -X is the front of every vehicle.
  const sections=[
    [-2.34,.77,.641,.28],[-2.29,.821,.753,.25],[-2.1,.856,.788,.225],[-1.826,.872,.828,.213],
    [-1.047,.872,.894,.178],[-.955,.868,.905,.177],[.034,.867,.917,.179],
    [1.03,.874,.947,.18],[1.83,.866,.909,.188],[2.225,.844,.881,.232],[2.31,.784,.815,.288]
  ]
  const slice=(p,s)=>{const [x,w,y,b]=p;return [[x,y,0],[x,y-.013,s*(w-.13)],[x,y-.055,s*(w-.02)],[x,Math.min(y-.094,.746),s*w],[x,.411,s*w],[x,b,s*(w-.062)]]}
  B(0,.17,0,4.28,.46,1.32,black)
  for(const s of [-1,1]){
    for(let j=1;j<sections.length;j++){
      const p=slice(sections[j-1],s),q=slice(sections[j],s)
      for(let i=0;i<5;i++){
        if(i>=3&&(j===4||j===8))continue
        m.face(p[i],q[i],q[i+1],p[i+1],red,11)
      }
    }
    for(const x of [-1.436,1.43]){
      wheel(m,x,s,.832,.323)
      const arch=(i,r,y)=>[x+r*Math.cos(i*Math.PI/16),.326+r*Math.sin(i*Math.PI/16),s*y]
      for(let i=0;i<16;i++){
        const a=arch(i,.356,.876),b=arch(i+1,.356,.876)
        m.face(a,b,[b[0],.747,s*.872],[a[0],.747,s*.872],red,11)
        m.face(a,b,arch(i+1,.356,.698),arch(i,.356,.698),black)
        R(a,b,.013,0xd93937,11)
      }
      for(const j of [-1,1])B(x+.366*j,.182,s*.796,.061,.555,.141,red,11)
    }
    B(-.002,.204,.806*s,2.099,.053,.12,0x8e161f,11)
    B(-.003,.441,.875*s,2.089,.047,.012,black)
    B(-.003,.49,.877*s,2.1,.014,.009,chrome)
    for(const x of [-.99,.116,1.046]){
      B(x,.263,.874*s,.011,.491,.019,0x5d0d12)
      R([x,.74,.874*s],[x,.902,.812*s],.008,0x520d18)
    }
    for(const x of [-.019,.904]){
      B(x,.751,s*.866,.16,.039,.023,black)
      B(x,.773,s*.883,.146,.017,.017,chrome)
    }
    signs.sign(m,[.596-.301*s,.529,.884*s],[.596+.301*s,.529,.884*s],.208,'的 士',8,'TAXI')
    const glass=[[-1.015,.888,.813],[-.514,1.408,.657],[.122,1.451,.659],[.916,1.426,.664],[1.29,.934,.811],[.108,.911,.812]].map(([x,y,z])=>[x,y,z*s])
    m.face(glass[0],glass[1],glass[2],glass[5],0x314553,12)
    m.face(glass[5],glass[2],glass[3],glass[4],0x354655,12)
    for(let i=0;i<6;i++){
      R(glass[i],glass[(i+1)%6],.029,i===0?white:black,i===0?11:0)
    }
    R(glass[2],glass[5],.047,0x182128)
    R([.86,1.412,s*.662],[.975,.93,s*.809],.021,black)
    R([-1.044,.894,s*.819],[1.379,.93,s*.82],.018,chrome)
    R([-.911,.914,s*.816],[-.838,1.008,s*.992],.029,black)
    B(-.838,.986,s*.98,.103,.102,.187,0x242b30)
    B(-.782,1.002,s*.98,.012,.076,.162,0x98abb7,10)
    m.face([.89,1.441,s*.675],[1.2,1.39,s*.622],[1.654,.894,s*.812],[1.261,.93,s*.83],0xd9dbdb,11)
    R([-1.095,.866,.59*s],[-.97,.973,.016*s],.012,black)
  }
  m.face([-1.103,.869,-.773],[-1.103,.869,.773],[-.524,1.412,.676],[-.524,1.412,-.676],0x31434b,12)
  m.face([1.617,.903,.754],[1.617,.903,-.754],[1.191,1.399,-.631],[1.191,1.399,.631],0x2e4556,12)
  for(let i=0;i<12;i++){
    function top(i,j){const a=i/12;return [-.535+1.741*a,1.416+.081*Math.sin(Math.PI*a),j*.682]}
    m.face(top(i,1),top(i+1,1),top(i+1,-1),top(i,-1),white,11)
  }
  B(.024,1.49,0,.319,.034,.663,black)
  B(.024,1.524,0,.274,.178,.612,0xffefcc,3,.494)
  for(const s of [-1,1]){
    signs.sign(m,[.025+s*.143,1.538,s*.277],[.025+s*.143,1.538,-s*.277],.148,'TAXI',9)
    B(s*2.275,.24,0,.132,.161,1.605,0x232426)
    B(s*2.293,.394,0,.12,.042,1.629,chrome)
    B(s*2.29,.437,0,.105,s===1?.372:.207,1.578,red,11)
    B(s*2.357,.31,0,.023,.136,.49,0xf4efe8)
    signs.sign(m,[s*2.376,.314,.239*s],[s*2.376,.314,-.239*s],.12,'VH  168',s===1?4:5)
    for(const k of [-1,1]){
      B(2.347,.574,.588*k,.041,.204,.39,0xad1023,3,.94)
      B(2.375,.69,.598*k,.025,.079,.346,amber,3,.41)
      B(-2.353,.518,k*.568,.042,.185,.358,0xe9e8d9,3,.64)
      B(-2.38,.514,k*.777,.023,.177,.064,amber,3,.7)
      for(let j=-1;j<=1;j++)B(-2.382,.532,k*.575+.098*j,.017,.139,.083,0xffe9aa,3,1.63)
    }
  }
  B(-2.349,.453,0,.04,.239,.828,0x171a20)
  for(let i=-6;i<7;i++)B(-2.374,.451,i*.061,.021,.244,.018,chrome)
  for(let i=0;i<3;i++)B(-2.388,.443+i*.121,0,.014,.014,.819,chrome)
  R([-2.387,.573,0],[-2.417,.573,0],.065,chrome,10,0,12)
  return m.build(mat)
}

// Three-axle double decker with continuous curved glazing on the front corners.
export function doubleDecker(mat,signs){
  const m=new Batch(),B=(...a)=>m.box(...a),R=(...a)=>m.rod(...a)
  const yellow=0xf6be31,blue=0x1856b6,dark=0x19252b
  function section(y,half,rad,front){
    const a=[]
    for(let corner=0;corner<4;corner++){
      const sx=corner===0||corner===3?1:-1,sz=corner<2?-1:1
      for(let j=0;j<=6;j++){
        const angle=(j/6+corner)*Math.PI*.5
        a.push([sx*(half-rad)+Math.cos(angle)*rad+(sx<0?front:0),y,sz*(1.246-rad)-Math.sin(angle)*rad])
      }
    }
    return a
  }
  const segments=[
    [.214,5.92,.25,.115,black,0],[.32,6,.245,.019,blue,11],[.52,6,.23,.012,blue,11],
    [.644,6,.23,0,red,11],[.925,6,.25,0,yellow,11],[1.02,6,.24,0,dark,11],
    [1.98,6,.24,.026,0x283b44,12],[2.15,6,.24,.03,black,0],
    [2.754,6,.24,.045,yellow,11],[2.822,6,.24,.04,dark,11],
    [3.968,6,.245,.143,0x233544,12],[4.04,6,.255,.177,black,11],
    [4.192,5.983,.3,.195,yellow,11],[4.30,5.85,.32,.2,white,11]
  ]
  let prev
  for(const [y,s,r,f,c,k] of segments){
    const pts=section(y,s,r,f)
    if(prev)m.tiers(prev,pts,c,k,0,y>4.27)
    prev=pts
  }
  for(const side of [-1,1]){
    for(const x of [-3.45,2.7,4.16]){
      wheel(m,x,side,1.286,.494)
      for(let i=0;i<18;i++){
        const pt=j=>[x+.539*Math.cos(j*Math.PI/18),.474+.539*Math.sin(j*Math.PI/18),side*1.29]
        R(pt(i),pt(i+1),.029,dark)
      }
    }
    for(let j=0;j<=10;j++){
      const x=-5.58+j*1.116
      for(const y of [1.023,2.82]){
        B(x,y,1.25*side,.049,1.119,.028,dark)
        B(x+.542,y+.968,1.251*side,1.012,.022,.011,0xffefbf,3,.9)
        B(x+.542,y+.754,1.258*side,1.08,.04,.029,dark)
        if(j<10){
          B(x+.242,y,1.259*side,.291,.282,.021,0x292937)
          B(x+.713,y,1.259*side,.291,.282,.021,0x292937)
          if(j%3!==1)R([x+.702,y+.29,1.263*side],[x+.702,y+.443,1.263*side],.093,0x292221,0,0,8)
        }
      }
    }
    for(let y=0;y<11;y++)B(5.217,.784+y*.076,1.257*side,.883,.037,.023,black)
    for(const x of [-5.115,.012]){
      B(x,.331,side*1.261,1.143,1.74,.036,black)
      for(const j of [-1,1])B(x+j*.268,.409,1.29*side,.444,1.569,.021,0x465866,12)
    }
    signs.sign(m,[-4.32*side,2.11,1.276*side],[4.32*side,2.11,1.276*side],.622,'維 港 夜 航     •     HARBOUR LIGHTS',10)
    R([-5.79,2.55,1.14*side],[-6.182,2.55,1.45*side],.041,black)
    B(-6.17,1.95,1.472*side,.14,.604,.24,0x2a2b2e)
    B(-6.036,.611,.89*side,.044,.227,.535,black)
    for(let j=0;j<2;j++)R([-6.07,.733,side*(.793+.17*j)],[-6.14,.733,side*(.793+.17*j)],.065,0xffe7b0,3,2.51,12)
    R([-6.014,1.09,.91*side],[-6.031,1.44,.355*side],.018,black)
    R([-6.032,1.52,.14*side],[-6.032,1.307,.55*side],.023,black)
    B(6.024,.527,.963*side,.045,.46,.177,0xe13721,3,2.1)
  }
  B(-5.99,2.11,0,.027,.56,2.13,black)
  signs.sign(m,[-6.018,2.164,-1.022],[-6.018,2.164,1.022],.465,'中 環    5B',11,'CENTRAL')
  signs.sign(m,[-6.049,.424,-.244],[-6.049,.424,.244],.113,'HK  502',5)
  B(6.05,2.27,0,.101,1.471,2.224,0x152138)
  signs.sign(m,[6.12,2.479,1.045],[6.12,2.479,-1.045],.476,'5B　中環',11)
  B(1.903,4.28,0,4.53,.121,1.931,0xbac5cc)
  return m.build(mat)
}
