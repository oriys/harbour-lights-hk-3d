import {osm,unpack,ground,center} from './world.js'
import {Batch,ring} from './mesh.js'
const details=[
  ['国际金融中心二期','Two IFC',415.8,'国金二期的塔身逐段收窄，顶端的竖鳍像一圈向上舒展的花瓣。','https://pcparch.com/work/ifc-hong-kong'],
  ['中银大厦','Bank of China Tower',367.4,'四组棱柱错落上升，立面的三角斜撑勾出竹节般的轮廓。高度含天线。','https://bocgroup.com/en/aboutus/corpprofile/boctower.html'],
  ['中环中心','The Center',346,'星形平面带来丰富的三角切面，横向灯带随楼层变色。','https://www.discoverhongkong.com/eng/place-to-go/travel.guide-the-center.html'],
  ['香港摩天轮','Hong Kong Observation Wheel',60,'在中环海滨旋转的红色摩天轮。沿轮圈数一数，一共有 42 个座舱。','https://www.hkow.hk/'],
  ['汇丰总行大厦','HSBC Main Building',178.8,'银灰色的外露钢架和一组组倒三角桁架，是这座大楼的标志。','https://hkie.org.hk/ea/en/project/11'],
  ['中环广场','Central Plaza',374,'湾仔的金色三角塔。现实中的塔顶用四条彩色灯带报时。','https://www.centralplaza.com.hk/'],
  ['香港会议展览中心','HKCEC',55,'面海展开的弧形屋面，让会展新翼看起来像一只展翅的海鸟。','https://www.som.com/projects/hong-kong-convention-and-exhibition-centre/'],
  ['环球贸易广场','International Commerce Centre',484,'西九龙的方形玻璃巨塔，近看可以找到立面的内凹转角。','https://www.openstreetmap.org/way/25590249']
]

const wayIds=[25589595,25604760,148228888,323202868,295407347,27087018,26490011,25590249]
export const sites=details.map(([title,en,h,note,source],i)=>{
  if(osm.icons[i][0]!==wayIds[i])throw new Error('地标编号与 OSM 轮廓不匹配')
  return [title,en,h,...center(unpack(osm.icons[i][1])),note,source]
})
export function icons(scene,mat){
  const steel=0x9bb5c5,ice=0xb6e7ff,gold=0xffc16b,red=0xff3141
  const models=[]
  for(let id=0;id<sites.length;id++){
    const [,,h,x,z]=sites[id], m=new Batch()
    const B=(X,y,Z,w,H,d,c,k=0,s=0)=>m.box(X,y,Z,w,H,d,c,k,s)
    const L=(a,b,r,c=ice,f=1)=>m.rod(a,b,r,c,3,f)
    const mast=(X,y,Z,H)=>{L([X,y,Z],[X,H,Z],.79,ice,.58);B(X,H,Z,1.65,2,1.65,red,3,3.1)}
    if(id===0){
      const levels=[[3,42],[126,42],[132,40.8],[230,40.8],[235,39],[322,39],[327,37],[363,37],[384,34],[395,31],[402,26],[406,20]]
      const footprint=unpack(osm.icons[id][1])
      const section=(y,r)=>footprint.map(([u,v])=>[(u-x)*r/42,y,(v-z)*r/42])
      for(let i=1;i<levels.length;i++){
        const [Y,R]=levels[i],[y,r]=levels[i-1],a=section(y,r),b=section(Y,R)
        m.tiers(a,b,0x70929f,2,14.71,true,steel)
        for(let j=0;j<24;j++){
          if(j%3===0||Y>=363)L(a[j],b[j],Y>363?.91:.65,Y>363?0xffefda:0x8aabb8,Y>363?1.18:.086)
          if([132,235,327,384,402].includes(Y))L(b[j],b[(j+1)%24],.39,0xafc3c6,.26)
        }
      }
      for(const [j,p] of section(378,34).entries()){
        const f=1-Math.pow(Math.abs(Math.cos(j*Math.PI/6)),2)
        L(p,[p[0]*.69,408+8*f,p[2]*.69],.9,0xffdfb4,1.02)
      }
    }
    if(id===1){
      const ring=unpack(osm.icons[id][1])
      const q=[2,3,0,1].map(i=>[ring[i][0]-x,ring[i][1]-z]);q.push([0,0])
      const P=(i,y)=>[q[i][0],y,q[i][1]]
      for(const [i,Y] of [110,160,310,210].entries()){
        const j=(i+1)%4
        const pt=[P(i,4),P(j,4),P(4,4)],top=[P(i,Y),P(j,Y),P(4,Y)]
        m.tiers(pt,top,i%2?0x457397:0x7298b7,2,3.76+i*.07)
        for(let b=4;b<Y;b+=51){
          const c=Math.min(Y,b+51)
          L(P(i,b),P(j,c),1.13,0xe7f6ff,1.47);L(P(j,b),P(i,c),1.13,0xe7f6ff,1.47)
          L(P(i,c),P(j,c),.65)
          for(const edge of [i,j]){
            L(P(edge,b),P(4,c),.871,ice,1.37)
            L(P(4,b),P(edge,c),.871,ice,1.37)
          }
        }
        L(P(i,4),P(i,Y),1.35);L(P(j,4),P(j,Y),1.35)
        L(P(i,Y),P(4,Y),1.32);L(P(4,Y),P(j,Y),1.32)
        L(P(4,4),P(4,Y),1.13)
      }
      const ridge=[2.4,322,-16.12]
      for(const edge of [2,3,4]){
        L(P(edge,310),ridge,.836,ice,1.17)
      }
      mast(-2.8,310,-15.5,367.4);mast(7.9,310,-12.1,367.4)
    }
    if(id===2){
      const star=y=>unpack(osm.icons[id][1]).map(([u,v])=>[u-x,y,v-z])
      m.tiers(star(4),star(295),0x568ca8,2,6.8)
      for(let y=14;y<299;y+=9){
        const hue=[0xf5a781,0xfcdbc2,0xeec9da,0xc6b6ce,0xbbadce,0xb9c8df,0x99b6bc,0xb7dad2]
        const p=star(y)
        for(let j=0;j<p.length;j++)L(p[j],p[(j+1)%p.length],.57,hue[Math.floor((y/48)+1)%8],.64)
      }
      m.tiers(star(295),star(312).map(([a,Y,c])=>[a*.26,Y,c*.26]),steel)
      mast(0,311,0,346)
    }
    if(id===3){
      for(const Z of [-4,4]){
        for(const X of [-17,17])L([X,3,Z],[0,33,Z],.96,ice,.85)
      }
      B(0,1,-6,63,2,37,steel)
      B(0,3,-11,51,5,15,0xb65e59,1,8.76)
      B(0,8,-11,52,1.5,16,red,3,.96)
    }
    if(id===4){
      B(0,4,0,84,136,41,steel,2,3.86);
      for(const Z of [25.85,-25.85]){
        const Y=[10,42,76,109,142,175]
        for(let i=0;i<Y.length-1;i++){
          const l=-42,r=i===4?14:42,mid=(l+r)*.5
          for(const X of [l,r]){
            m.rod([X,Y[i],Z],[mid,Y[i]+(Y[i+1]-Y[i])*.5,Z],.866,steel)
            m.rod([X,Y[i+1],Z],[mid,Y[i]+(Y[i+1]-Y[i])*.5,Z],.866,steel)
          }
          B(mid,Y[i],Z,r-l,1.477,.775,steel)
        }
      }
      B(-10,140,0,64,34,41,steel,2,3.86)
      for(let x=-42;x<=42;x+=28){
        for(let z of [22,-22]){
          B(x,4,z,3.6,x<42?176:140,3.6,steel)
          for(let y=26;y<(x<42?170:140);y+=32){
            B(x,y,z,6,14,5.5,steel)
            if(x===42)continue
            if(y>138&&x===14)continue
            L([x,y+13,z],[x+14,y,z],1.14,red,.91);L([x+14,y,z],[x+28,y+13,z],1.14,0xffd6cc,.93)
            L([x,y,z],[x+28,y,z],.91)
          }
        }
      }
    }
    if(id===5){
      const tri=(y,r)=>ring(0,y,0,r,r,3,Math.PI/6)
      m.tiers(tri(4,52),tri(305,52),0xb58d65,2,6.38)
      m.tiers(tri(305,52),tri(339,4),0xf8ae5c,3,.88)
      for(let y=23;y<304;y+=27)tri(y,52).forEach((p,i,a)=>L(p,a[(i+1)%3],.95,gold))
      for(let j=0;j<3;j++)L(tri(4,52)[j],tri(305,52)[j],1.42,gold)
      for(let i=0;i<4;i++)B(0,337+i*6,0,4,5,4,[gold,red,0x74defe,0xb6ff86][i],3,1.8)
      mast(0,360,0,374)
    }
    if(id===6){
      B(0,0,0,279,6,165,steel)
      B(0,6,0,226,23,130,0x7eabc5,1,7.15)
      for(let i=0;i<3;i++){
        function top(j,k){
          const a=j/21
          return [a*(136-10*i),26+29*Math.pow(1-Math.abs(a),2)+Math.sin(k*Math.PI)*8-i*4,95-i*61-k*62-29*a*a]
        }
        for(let j=-21;j<21;j++){
          for(let k=0;k<10;k++)
            m.face(top(j,k/10),top(j+1,k/10),top(j+1,(k+1)/10),top(j,(k+1)/10),0xb0bcc7)
          L(top(j,0),top(j+1,0),1.57,ice)
        }
      }
    }
    if(id===7){
      const outline=unpack(osm.icons[id][1])
      const tier=(y,f)=>outline.map(([u,v])=>[(u-x)*f,y,(v-z)*f])
      m.tiers(tier(3,1.08),tier(48,1),0x6389af,2,2.86)
      m.tiers(tier(48,1),tier(484,.94),0x88acc6,2,2.86)
      const top=tier(484,.94)
      top.forEach((p,j)=>{L(p,top[(j+1)%top.length],1.15);if(j%3===0)L(p,tier(48,1)[j],.62,ice,.7)})
    }
    const obj=m.build(mat)
    const [a,b,theta]=[[1,1,0],[1,1,0],[1,1,0],[1,1,-1.22],[.775,1.18,-.26],[.73,.72,.068],[.65,1.38,0],[1,1,0]][id]
    obj.rotation.y=theta;obj.scale.set(a,1,b)
    obj.position.set(x,ground(x,z)-3,z);obj.userData.id=id
    scene.add(obj);models.push(obj)
  }
  const wheel=new Batch()
  const p=(i,r,z=0)=>[Math.sin(i*Math.PI/21)*r,Math.cos(i*Math.PI/21)*r,z]
  for(let i=0;i<42;i++){
    wheel.rod(p(i,27),p(i+1,27),1.06,red,3,2.35)
    wheel.rod(p(i,24),p(i+1,24),.52,red,3,1.8)
    wheel.rod([0,0,0],p(i,27),.19,red,3,.79)
    const [x,y]=p(i,27)
    wheel.box(x,y-1,0,2.7,2,3.2,i%2?gold:red,3,1.35)
  }
  wheel.box(0,-2.5,0,5,5,4,red,3,2.5)
  const rotor=wheel.build(mat);rotor.position.set(0,33,0);rotor.userData.id=3;models[3].add(rotor)
  return {models,rotor}
}
