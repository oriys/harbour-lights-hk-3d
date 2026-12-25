import {Batch} from './mesh.js'

const ivory=0xececdf,green=0x175443,teak=0x926042,steel=0x878d87,dark=0x1a272c
function ferry(mat,signs){
  const m=new Batch(),R=(...a)=>m.rod(...a),B=(...a)=>m.box(...a)
  // Double-ended hull. Long parallel mid-body fairs into rounded raked stems.
  const section=(y,length,beam,rise)=>{
    const edge=[]
    for(let i=0;i<48;i++){
      const a=i*Math.PI/24
      const x=Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.78)
      const z=Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.68)
      edge.push([x*length,y+rise*x**6,-z*beam])
    }
    return edge
  }
  const keel=section(-.73,19.8,3.6,.35),boot=section(.44,20.81,4.24,.35)
  const bulwark=section(1.76,21.93,4.88,.41),lip=section(2.1,22.13,4.99,.42)
  m.tiers(keel,boot,0x793929);m.tiers(boot,bulwark,0x102725)
  m.tiers(bulwark,lip,green,0,0,true,teak)
  m.tiers(lip,section(2.756,21.85,4.89,.36),green)
  for(let i=0;i<48;i++){
    const j=(i+1)%48
    for(const [arr,w,c] of [[lip,.119,dark],[bulwark,.186,0x252934]])R(arr[i],arr[j],w,c)
  }
  for(let y of [2.55,5.121]){
    const top=y>4
    B(0,y,0,34.82,.735,8.76,top?ivory:green)
    B(0,y+.703,0,34.4,1.668,8.28,dark)
    B(0,y+2.29,0,36.21,.201,9.17,top?0xdededa:green)
    for(const side of [-1,1]){
      for(let i=0;i<23;i++){
        const x=(i-11)*1.455
        B(x,y+.829,4.159*side,1.292,1.187,.096,0x365b60,12)
        B(x,y+1.817,4.227*side,1.17,.113,.061,0xffda9c,3,1.031)
        B(x+.69,y+.717,side*4.33,.108,1.652,.14,top?ivory:green)
        if((i+3*side)%4!==0)B(x-.226,y+.862,4.235*side,.52,.55,.095,0x2b3434)
        if(top&&i%5===0){
          for(let j=0;j<16;j++){
            const p=a=>[x+.463*Math.cos(Math.PI*a/8),y+.588+.463*Math.sin(Math.PI*a/8),side*4.611]
            R(p(j),p(j+1),.124,j%4===0?ivory:0xef4e21,0,0,6)
          }
        }
      }
      B(0,y+.687,4.417*side,34.36,.105,.12,teak)
      B(0,y+2.281,4.528*side,36,.068,.091,0xffd99d,3,.77)
      for(let j=0;j<=9;j++){
        const z=-3.94+j*.875
        R([side*18.14,y+.13,z],[side*18.14,y+1.091,z],.042,ivory)
        if(j<9)B(side*17.27,y+.889,z+.439,.06,1.174,.769,0x476b75,12)
      }
      B(side*18.15,y+1.058,0,.093,.098,8.01,teak)
    }
  }
  B(0,7.61,0,16.27,.497,5.19,0x92948b)
  R([0,7.75,0],[0,10.43,0],1.02,dark,0,0,16)
  R([0,8.34,0],[0,9.44,0],1.036,ivory,0,0,16)
  for(const j of [-1,1]){
    B(14*j,7.51,0,4.18,1.19,4.27,ivory)
    B(14*j,8.54,0,4.113,.988,4.226,0x213b42,12)
    for(let i=0;i<5;i++)B(14*j,8.52,i-2,4.295,1.018,.111,ivory)
    B(14*j,9.51,0,4.66,.274,4.714,green)
    B(14*j,9.437,0,4.592,.081,4.59,0xfff3bf,3,.854)
    R([10*j,7.64,0],[10*j,12.489,0],.097,ivory)
    R([10*j,11.23,-1.88],[10*j,11.23,1.88],.085,ivory)
    R([10*j,12.286,0],[18*j,7.65,0],.032,steel)
    R([10*j,12.44,0],[0,10.19,0],.029,steel)
    B(10*j,12.458,0,.263,.338,.311,j===1?0x6eff8d:0xff3b24,3,2.5)
    signs.sign(m,[-3.4*j,4.96,4.79*j],[3.4*j,4.96,4.79*j],1.166,'天 星 小 輪',0,'STAR FERRY')
    for(let i=-16;i<=16;i+=4){
      R([i,1.574,4.927*j],[i,2.18,4.927*j],.31,0x191e22,0,0,10)
    }
  }
  return m.build(mat)
}
export function fleet(scene,mat,signs){
  const star=ferry(mat,signs),channel=star.clone()
  for(const boat of [star,channel]){boat.layers.set(1);scene.add(boat)}
  function advance(t){
    // The cross-harbour channel stays between the two lines of piers.
    star.position.set(-1280+((t*4.6+642)%2460),.091*Math.sin(t*1.714),471+31*Math.sin(t*.031))
    star.rotation.set(.012*Math.cos(t),-Math.atan(.21*Math.cos(t*.031)),.014*Math.cos(t*.881))
    channel.position.set(1190-((t*4.81+1280)%3320),.111*Math.sin(t*1.71),367)
    channel.rotation.y=Math.PI
    for(const [i,ship] of [star,channel].entries())mat.uniforms.boats.value[i].set(ship.position.x,ship.position.z,ship.rotation.y)
  }
  return {advance,boats:[star,channel]}
}
