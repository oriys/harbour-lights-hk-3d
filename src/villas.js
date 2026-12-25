import {Batch,ring,rng} from './mesh.js'
import {ground,mountHomes,summit,panel,unpack} from './world.js'
import {crown} from './green.js'
import {residence} from './residence.js'
const cream=0xe1dac8
export function estate(mat,city,scene){
  mountHomes.forEach((item,j)=>city.add(residence(mat,item,j)))
  const b=new Batch(),rand=rng(1348)

  const cx=1486,cz=-1086,alt=481.69
  // Local deck and small common pool. Grade the apron under the paving.
  const outer=[[-2.37,-8.1],[1.31,-8.14],[2.48,-7.46],[2.94,-6.57],[2.048,6.41],[1.82,7.81],[1.03,8.49],[-.86,8.59],[-1.6,8.11],[-2.026,6.52],[-3.139,-6.64],[-2.86,-7.58]]
  const ringAt=(scale,y)=>outer.map(([x,z])=>[x*scale,y,z*scale])
  b.tiers(ringAt(1.41,-4),ringAt(1.41,-.086),0xccbaaa,14)
  b.tiers(ringAt(1.41,-.086),ringAt(1.42,.012),cream)
  panel(b,outer,.081,0x2999a9,18)
  for(let i=0;i<outer.length;i++){
    const a=ringAt(1.09,.133),d=ringAt(1.09,1.127),j=(i+1)%outer.length
    b.rod(a[i],a[j],.128,cream)
    if(i===3||i===9)continue
    b.rod(d[i],d[j],.033,0xc9c5be)
    b.rod(d[i],a[i],.031,0xa19f98)
  }
  const deck=b.build(mat);deck.position.set(cx,alt,cz);deck.rotation.y=-.53;city.add(deck)
  const grounds=new Batch()
  const floorPoint=(x,z)=>[x,ground(x,z)+.147,z]
  for(let i=0;i<120;i++){
    const point=(j,k)=>floorPoint(cx+41*k*Math.cos(j*Math.PI/60),cz+39*k*Math.sin(j*Math.PI/60))
    for(let j=0;j<25;j++){
      const r=j/25,R=(j+1)/25
      const a=point(i,r),b=point(i,R),c=point(i+1,R),d=point(i+1,r)
      grounds.face(a,b,c,d,0xa79883,7)
    }
    const p=point(i,1),q=point(i+1,1)
    grounds.rod(p,q,.17,0xc3b8ad)
    const l=point(i,.966)
    if(i>14&&i<24||i>43&&i<84||i>97)
      crown(grounds,l[0],l[1],l[2],2.92,1.56+rand()*.89)
  }
  for(let i=0;i<26;i++){
    const a=i*Math.PI*2/26,x=cx+35*Math.cos(a),z=cz+35*Math.sin(a),y=ground(x,z)
    grounds.rod([x,y,z],[x,y+1.212,z],.079,0x403633)
    grounds.box(x,y+1.14,z,.327,.291,.322,0xffd892,3,1.172)
  }
  // Government podiums preserve the retaining walls at the split elevations.
  for(const [id,path,base,top] of summit.podia){
    const points=unpack(path),y=top-3.48
    const lo=id===1103118397?496.5-3.48:y
    const cap=points.map(([x,z])=>[x,lo,z])
    const baseRing=points.map(([x,z])=>[x,Math.min(ground(x,z)-.35,base-3.48),z])
    grounds.tiers(baseRing,cap,0xc4b5a3,14,0,false)
    panel(grounds,points,lo,cream,7)
    if(id===1103118397){
      for(let k=0;k<cap.length;k++){
        const a=cap[k],b=cap[(k+1)%cap.length]
        grounds.rod([a[0],lo+.25,a[2]],[b[0],lo+.25,b[2]],.213,cream)
      }
    }
  }
  const court=unpack(summit.court)
  const pt=(a,b,h)=>[court[0][0]+a*(court[1][0]-court[0][0])+b*(court[3][0]-court[0][0]),495.92+h,court[0][1]+a*(court[1][1]-court[0][1])+b*(court[3][1]-court[0][1])]
  const quad=(u,v,h,c)=>grounds.face(pt(u,v,h),pt(1-u,v,h),pt(1-u,1-v,h),pt(u,1-v,h),c)
  quad(-.06,-.116,0,0xb76445);quad(0,0,.023,0x7e9e68)
  const line=(a,b,w=.047,c=0xf1e8d9)=>grounds.rod(a,b,w,c)
  for(let u of [0,.255,.745,1])line(pt(u,.06,.074),pt(u,.94,.074))
  for(let v of [.06,.151,.849,.94])line(pt(0,v,.08),pt(1,v,.08))
  line(pt(.255,.5,.086),pt(.745,.5,.086))
  line(pt(.5,.0,1.03),pt(.5,1,1.03),.057)
  for(let b=0;b<=40;b++)line(pt(.5,b/40,.021),pt(.5,b/40,1.035),.016,0x344346)
  for(let k=0;k<4;k++){
    const base=[[0,0],[1,0],[1,1],[0,1]],A=base[k],Z=base[(k+1)%4]
    const edge=(t,h)=>pt(A[0]+(Z[0]-A[0])*t,A[1]+(Z[1]-A[1])*t,h)
    for(let h of [-2.856,.04,3.63])line(edge(0,h),edge(1,h),.056,0x325347)
    for(let j=0;j<7;j++)line(edge(j/7,-2.854),edge(j/7,3.63),.06,0x305041)
    grounds.face(edge(0,-2.92),edge(1,-2.92),edge(1,0),edge(0,0),0xdaceb7,14)
  }
  city.add(grounds.build(mat))
  const forest=new Batch()
  for(let j=0;j<3800;j++){
    const x=1494+rand()*370-185,z=-1082+rand()*350-175
    if(((x-1494)/49)**2+((z+1082)/46)**2<1||Math.abs(z+1130)<7)continue
    const h=ground(x,z),r=2.25+rand()*3.24
    const tint=[0x254524,0x264a38,0x43522f,0x1d3c2e][j%4]
    forest.rod([x,h-.41,z],[x,h+r,z],.182,0x664332,0,0,3)
    const y=h+.61*r
    const a=ring(x,y,z,r*.32,r*.31,7),b=ring(x,y+.62*r,z,r*.385,r*.38,7)
    forest.tiers(a,b,tint,19,0,false)
    forest.tiers(b,ring(x+.12,y+r*.77,z,r*.162,r*.21,7),tint,19)
    for(let k=0;k<3;k++)
      crown(forest,x+r*(rand()-.5),y-r*.15,z+r*(rand()-.5),r*1.67,r*(1.38+rand()*.389),2)
  }
  const woods=forest.build(mat);scene.add(woods)
  return woods
}
