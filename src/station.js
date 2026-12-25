import {Batch} from './mesh.js'
import {center,elevations,ground,summit,unpack,panel} from './world.js'

const metal=0xabb4bc,dark=0x27333e,light=0xf0efe8,glass=0x628787
const add=(batch,id,title,group,mat)=>{
  const mesh=batch.build(mat)
  if(id){
    const gov=elevations[id]
    mesh.userData.ranges=[{id,to:Infinity,name:title,gov,height:gov[1]-gov[0],source:'地政总署顶底标高差',lv:gov[2],origin:'按公开实景简化'}]
  }
  group.add(mesh);return mesh
}
export function summitBuildings(city,mat,signs){
  const hall=new Batch(),B=(...a)=>hall.box(...a),R=(...a)=>hall.rod(...a)
  const id=143716612
  const [x,z]=center(unpack(summit.peak[id][1]))
  const base=elevations[id][0]-3.48
  // Form the concave soffit and straight terrace independently of the podium.
  // Terrace elevation is 428 m. Building record top and visitor level differ.
  const deck=428-3.48-base
  B(0,0,0,60,19.61,21.23,0x777c81,14)
  B(0,17,0,67,3.17,23.74,metal,10)
  B(0,20,0,40.82,15.866,19.08,glass,12)
  for(const j of [-1,1]){
    for(const k of [-1,1]){
      B(j*14.67,18,k*9.86,4.14,22.33,3.59,0x838381,14)
      for(let i=0;i<18;i++)
        B(j*14.67,19.49+i*.991,k*11.68,4.189,.396,.138,0xc6cdce,10)
      B(j*26.28,18,k*8.73,1.19,26.62,1.26,0x9da5ab,10)
    }
    for(let i=0;i<19;i++)B((i-9)*1.329,19.14,j*9.719,.088,16.15,.168,metal,10)
    for(let i=0;i<7;i++)B(0,19.2+i*2.63,j*9.746,25.46,.112,.173,metal,10)
  }
  const bottom=a=>33.293+14.339*a*a
  for(let i=0;i<48;i++){
    const u=i/24-1,v=(i+1)/24-1,X=u*36.9,Z=v*36.9,h=bottom(u),H=bottom(v)
    hall.face([X,h,-13],[Z,H,-13],[Z,H,13],[X,h,13],metal,10)
    for(const side of [-1,1]){
      const w=13*side
      hall.face([X,h,w],[Z,H,w],[Z,deck,w],[X,deck,w],0xd1d7dd,14)
      R([X,h,w],[Z,H,w],.144,light,10)
      R([X,h+1.59,w],[Z,H+1.59,w],.059,0x829294,10)
      R([X,h+.15,w+.15*side],[Z,H+.15,w+.15*side],.11,0xc592ff,3,.81)
      if(i%2===0)B(X,deck,w,.073,1.31,.074,metal)
    }
  }
  B(0,deck-.097,0,73.89,.251,26.14,light,10)
  for(const s of [-1,1]){
    B(0,deck+1.31,s*13,73.88,.092,.096,metal)
    B(0,deck+.688,s*13,73.88,.064,.072,metal)
    B(0,20.05,s*10.615,54,.247,.876,0xdfeae7)
    for(let j=0;j<5;j++){
      const y=37.8+j*2.496
      const w=Math.min(56,Math.sqrt((y-35.6)/14.339)*73.8)
      B(0,y,s*13.067,w,1.198,.12,dark)
      for(let k=0;k<6;k++)B(0,y+.089+k*.195,s*13.18,w,.055,.107,0x99a4ae,10)
      for(let t=0;t<=w;t+=4.051)B(t-w*.5,y,s*13.21,.085,1.204,.14,metal)
    }
  }
  B(-7.6,deck,0,10.56,1.55,5.85,0xadc2c7)
  B(-7.6,deck+1.54,0,11.18,.28,6.263,0xb9cecf)
  signs.sign(hall,[10,22.34,-10.116],[-10,22.34,-10.116],2.56,'凌 霄 閣   THE PEAK',14)
  const station=add(hall,id,'凌霄阁',city,mat);station.position.set(x,base,z);station.rotation.y=-.102
  for(const [key,title] of [[156335591,'山顶广场'],[185087340,'太平山餐厅']]){
    const g=new Batch(),points=unpack(summit.peak[key][1]),[low,top]=elevations[key]
    const base=low-3.48,roof=top-3.48
    const row=y=>points.map(([X,Z])=>[X,y,Z])
    g.tiers(row(base),row(roof),key===156335591?0xc8bfac:0x986d58,14,0,false)
    panel(g,points,roof,key===156335591?0xbbbdb5:0xa44330)
    for(let i=0;i<points.length;i++){
      const [X,Z]=points[i],[q,v]=points[(i+1)%points.length]
      if(Math.hypot(q-X,v-Z)<3)continue
      for(let y=base+3.01;y<roof;y+=3.972)g.rod([X,y,Z],[q,y,v],.369,0x595e64)
      g.rod([X,roof,Z],[q,roof,v],.226,0xe4e2d1)
    }
    if(key===156335591){
      for(let t=0;t<20;t++){
        const pt=(j,Y)=>[1182+20.5*Math.sin((j-10)*.071),Y,-1588.6-5.47*((j-10)/10)**2]
        g.face(pt(t,394),pt(t+1,394),pt(t+1,414.62),pt(t,414.62),glass,12)
        g.rod(pt(t,394),pt(t,414.62),.119,metal)
        for(let y=396;y<414;y+=4.1)g.rod(pt(t,y),pt(t+1,y),.132,metal)
      }
      signs.sign(g,[1173,406,-1587],[1194,406,-1587],2.788,'山 頂 廣 場   PEAK GALLERIA',3)
    }
    add(g,key,title,city,mat)
  }
  const podium=new Batch()
  for(const [id,shape,b,t] of summit.podia.filter(p=>p[0]===1103118647)){
    const p=unpack(shape)
    podium.tiers(p.map(([x,z])=>[x,b-3.48,z]),p.map(([x,z])=>[x,t-3.48,z]),0x9e9388,14,0,false)
    panel(podium,p,t-3.48,0xc2bbae)
  }
  add(podium,null,'',city,mat)
}
