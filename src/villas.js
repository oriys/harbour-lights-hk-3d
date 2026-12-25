import {Batch} from './mesh.js'
import {ground,mountHomes,summit,panel,unpack} from './world.js'
import {hillsideTrees} from './green.js'
import {residence} from './residence.js'
import {gardens} from './overthorpe.js'
const cream=0xe1dac8
export function estate(mat,city,scene){
  mountHomes.forEach((item,j)=>city.add(residence(mat,item,j)))
  city.add(gardens(mat))
  const grounds=new Batch()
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
  quad(-.06,-.116,0,0x9d5a3e);quad(0,0,.023,0x5b7858)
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
  const woods=hillsideTrees(mat);scene.add(woods)
  return woods
}
