import * as T from 'three'
import osm from './osm.json'
import segments from './segments.json'
import elevations from './elevations.json'
import summit from './summit.json'
import detail from './peak-grid.json'
import distant from './range.json'
import {paint,byBuilding} from './finishes.js'
import dem from './terrain.json'
import {Batch,Tiles,meshFromBuffers,rng} from './mesh.js'

export {osm,dem,elevations,summit,segments}
export const stationIds=new Set([143716612,156335591,185087340,1336791796])
// The Peak forecourt has its own landscaping. The broad OSM park plane cuts across its steps.
export const parks=osm.green.filter(([x,z])=>x!==12600||z!==-16292)
export const unpack=flat=>Array.from({length:flat.length/2},(_,i)=>[flat[i*2]*.1,flat[i*2+1]*.1])
export function center(poly){
  const X=poly.map(v=>v[0]), Z=poly.map(v=>v[1])
  return [(Math.max(...X)+Math.min(...X))*.5,(Math.max(...Z)+Math.min(...Z))*.5]
}
const {cols,rows,step}=dem
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
// The terrain normals, road strips and foundations sample the same fixed elevations.
const heights=Float64Array.from(dem.heights,(raw,k)=>{
  if(!raw)return -.55
  const i=k%cols,j=Math.floor(k/cols)
  const x=dem.x+i*step,z=dem.z+j*step
  let h=raw*.5
  // A level apron avoids the deck of elevated roads being counted as street level.
  const flat=clamp((Math.hypot((x-225)*.66,z+512)-64)/70,0,1)
  h=h<10?4+(h-4)*.42:h-3.48
  return 5.4*(1-flat)+h*flat
})
const node=(i,j)=>heights[j*cols+i]
function lowGround(x,z){
  const u=clamp((x-dem.x)/step,0,cols-1.0001),v=clamp((z-dem.z)/step,0,rows-1.0001)
  const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j
  const y=a+b<=1?(1-a-b)*node(i,j)+a*node(i+1,j)+b*node(i,j+1):
    (a+b-1)*node(i+1,j+1)+(1-b)*node(i+1,j)+(1-a)*node(i,j+1)
  return Math.max(3.74,y)
}
export function heightFor([id,p,h,levels,min,style]){
  if(h>0)return [h,'OSM 标注高度']
  if(segments[id]){
    const top=segments[id][4]
    const bounds=elevations[id]
    return [top,bounds&&Math.abs(bounds[1]-bounds[0]-top)<.06?'地政总署顶底标高差':'按同栋楼分段层高估算']
  }
  const gov=elevations[id]
  if(gov&&gov[1]-gov[0]>min){
    return [Math.round((gov[1]-gov[0])*10)/10,'地政总署顶底标高差']
  }
  if(levels)return [Math.max(min+3,Math.round(levels*[3.35,3.93,3.04,3.6][style]*10)/10),'按 OSM 楼层估算']
  return [0,'无可靠高度，仅表示占地']
}
function peakHeight(i,j,tower){
  const x=(tower?1040:1340)+i*5,z=(tower?-1760:-1240)+j*5
  const blend=clamp(Math.min(i,j,64-i,64-j)*.19,0,1)
  if(tower){
    const raw=summit.terrain[j*65+i]-3.48
    const apron=clamp((1.18-Math.hypot((x-1206)/71,(z+1604)/117))*6,0,1)
    const terrace=raw*(1-apron)+Math.min(394.52,raw)*apron
    // Cut the cottage entrance into the slope below the modelled eaves.
    const yard=clamp((15-Math.hypot(x-1256,z+1529))/7,0,1)
    return (1-blend)*lowGround(x,z)+blend*(terrace+yard*(Math.min(391.5,terrace)-terrace))
  }
  const raw=detail[j*65+i]-3.48
  const inside=Math.hypot((x-1493)/48,(z+1084)/43)
  const site=clamp((1.36-inside)*3.02,0,1)
  // A low-pass grade only inside the development removes canopy and deck spikes.
  const grade=479.45+.033*(x-1493)+.047*(z+1084)
  const y=raw*(1-site)+clamp(raw,grade-1.32,grade+1.32)*site
  return (1-blend)*lowGround(x,z)+blend*y
}
const inset=tower=>Float64Array.from({length:65*65},(_,k)=>peakHeight(k%65,Math.floor(k/65),tower))
const villasGrid=inset(false),towerGrid=inset(true)
const peakNode=(i,j,tower)=>(tower?towerGrid:villasGrid)[j*65+i]
export function ground(x,z){
  const tower=x>1040&&x<1360&&z>-1760&&z<-1440
  if(!tower&&(x<=1340||x>=1660||z<=-1240||z>=-920))return lowGround(x,z)
  const u=(x-(tower?1040:1340))/5,v=(z+(tower?1760:1240))/5
  const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j
  const sample=(i,j)=>peakNode(i,j,tower)
  return a+b<1?sample(i,j)*(1-a-b)+a*sample(i+1,j)+b*sample(i,j+1):
    sample(i+1,j+1)*(a+b-1)+(1-a)*sample(i,j+1)+(1-b)*sample(i+1,j)
}
export const mountHomes=osm.buildings.filter(([id])=>id>=621070126&&id<=621070133||id>=1336791799&&id<=1336791804)
const villaIds=new Set(mountHomes.map(item=>item[0]))
export function panel(batch,poly,y,color,kind=0,holes=[]){
  const flat=[poly,...holes].flat()
  const convert=line=>line.map(([x,z])=>new T.Vector2(x,z))
  const faces=T.ShapeUtils.triangulateShape(convert(poly),holes.map(convert))
  const point=i=>[flat[i][0],typeof y==='function'?y(...flat[i]):y,flat[i][1]]
  for(const [a,b,c] of faces)batch.face(point(a),point(b),point(c),null,color,kind)
}
function terrain(mat){
  const group=new T.Group(),size=70
  // Adjacent tiles share a border. Sample the global grid for matching normals.
  for(let j0=0;j0<rows-1;j0+=size)for(let i0=0;i0<cols-1;i0+=size){
    const width=Math.min(cols-i0,size+1),height=Math.min(rows-j0,size+1)
    const data=new Float32Array(width*height*13),indices=[]
    for(let j=j0;j<j0+height;j++)for(let i=i0;i<i0+width;i++){
      const index=(j-j0)*width+i-i0,x=dem.x+i*step,z=dem.z+j*step
      const h=node(i,j),dx=node(Math.max(0,i-1),j)-node(Math.min(i+1,cols-1),j)
      const dz=node(i,Math.max(0,j-1))-node(i,Math.min(j+1,rows-1))
      const l=Math.hypot(dx,step*2,dz)
      data.set([x,h,z,dx/l,step*2/l,dz/l,0,0,.33,.45,.33,4,0],index*13)
      if(i<i0+width-1&&j<j0+height-1&&!(x>=1040&&x<1360&&z>=-1760&&z<-1440)&&!(x>=1340&&x<1660&&z>=-1240&&z<-920)){
        const a=index,b=a+1,c=a+width,d=c+1
        if(Math.max(h,node(i+1,j),node(i,j+1),node(i+1,j+1))>0)indices.push(a,c,b,b,c,d)
      }
    }
    if(indices.length)group.add(meshFromBuffers(data,indices,mat))
  }
  return group
}
export function groundModel(scene,mat){
  const land=new Batch(),park=new Batch(),shore=new Batch(),rails=new Tiles(1440)
  const group=new T.Group()
  const ranges=new Tiles(4000)
  const mark=(i,j)=>{
    const x=i*80-12000,z=j*80-12000
    const a=Math.max(0,Math.min(1,Math.max(Math.abs(x)-4200,z-3600,-3000-z)/500))
    return [x,distant[j*301+i]*a-4,z]
  }
  for(let j=0;j<300;j++)for(let i=0;i<300;i++){
    const a=mark(i,j),b=mark(i+1,j),c=mark(i+1,j+1),d=mark(i,j+1)
    if(Math.max(a[1],b[1],c[1],d[1])>0)ranges.at(a[0],a[2]).face(a,b,c,d,0x32473a,4)
  }
  group.add(terrain(mat),ranges.build(mat))
  for(const tower of [false,true]){
  const point=(i,j)=>[(tower?1040:1340)+i*5,peakNode(i,j,tower),(tower?-1760:-1240)+j*5]
  for(let i=0;i<64;i++)for(let j=0;j<64;j++){
    const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1)
    land.face(a,d,b,null,0x386132,4)
    land.face(d,c,b,null,0x386132,4)
  }
  }
  for(const shape of osm.land)panel(land,unpack(shape),3.74,0x657268)
  for(const shape of parks)panel(park,unpack(shape),(x,z)=>ground(x,z)+.095,0x4f8148)
  for(const pier of osm.piers){
    const p=unpack(pier)
    panel(shore,p,4.08,0xa5a79e)
    p.forEach(([x,z],i)=>{
      const [u,v]=p[(i+1)%p.length]
      shore.face([x,0,z],[u,0,v],[u,4.08,v],[x,4.08,z],0x805f4a)
    })
  }
  for(const path of osm.shore){
    const ps=unpack(path)
    for(let j=1;j<ps.length;j++){
      const [x,z]=ps[j-1],[u,v]=ps[j]
      const h=ground(x,z),H=ground(u,v)
      shore.face([x,0,z],[u,0,v],[u,H,v],[x,h,z],0x6e6e77)
      if((z>-410&&z<355||z>800&&z<1400)&&Math.abs(x)<3200){
        shore.face([x,h,z],[u,H,v],[u,H+.44,v],[x,h+.44,z],0xffbc70,3,1.42)
        const pieces=Math.floor(Math.hypot(x-u,z-v)/24)
        for(let k=0;k<pieces;k++){
          const a=k/pieces,X=x+(u-x)*a,Z=z+(v-z)*a
          shore.box(X,h+(H-h)*a,Z,.36,4,.36,0x72878a)
          shore.box(X,h+(H-h)*a+4,Z,1.5,1.3,1.5,0xffdd97,3,2.75)
        }
      }
    }
  }
  group.add(land.build(mat),park.build(mat),shore.build(mat));scene.add(group)
  const roads=new T.Group()
  // Sample the same triangles as the terrain mesh along the whole road, including on slopes.
  function stripe(tiles,pts,width,lift,color,kind,offset=0){
    for(let j=1;j<pts.length;j++){
      const [x,z]=pts[j-1],[u,v]=pts[j],dx=u-x,dz=v-z,l=Math.hypot(dx,dz)
      if(l<.05)continue
      const bat=tiles.at(x,z),n=Math.ceil(l/(Math.abs(x-1490)<100&&Math.abs(z+1090)<100?1.3:11))
      const pt=(a,b)=>{
        const X=x+a*dx-(offset+b)*dz/l,Z=z+a*dz+(offset+b)*dx/l
        return [X,ground(X,Z)+lift,Z]
      }
      for(let i=0;i<n;i++)bat.face(pt(i/n,-width/2),pt((i+1)/n,-width/2),pt((i+1)/n,width/2),pt(i/n,width/2),color,kind)
    }
  }
  const roadMat=new T.ShaderMaterial({vertexShader:mat.vertexShader,fragmentShader:mat.fragmentShader,
    uniforms:mat.uniforms,side:T.DoubleSide})
  roadMat.polygonOffset=true;roadMat.polygonOffsetFactor=-1;roadMat.polygonOffsetUnits=-2
  const streets=new Tiles(1440)
  for(const [path,w,bridge] of osm.roads){
    const nearHomes=Math.abs(path[0]*.1-1490)<110&&Math.abs(path[1]*.1+1090)<120
    stripe(streets,unpack(path),w,(nearHomes?.25:.14)+(bridge?3.7:0),bridge?0x908c88:nearHomes?0xb5aba0:0x6a7078,8)
  }
  roads.add(streets.build(roadMat))
  for(const path of osm.rails){
    const p=unpack(path)
    stripe(rails,p,2.65,.178,0xb2aaa1,8)
    for(const dx of [-.53,.53])stripe(rails,p,.135,.204,0x484852,0,dx)
  }
  roads.add(rails.build(mat));scene.add(roads)
  return {group,roads}
}
export function buildings(scene,mat,signs){
  const blocks=new Map(),group=new T.Group(),lit=new Batch()
  for(const item of osm.buildings){
    if(villaIds.has(item[0])||stationIds.has(item[0]))continue
    const [x,z]=center(unpack(item[1])), key=Math.floor(x/480)+'_'+Math.floor(z/480)
    if(!blocks.has(key))blocks.set(key,[])
    blocks.get(key).push(item)
  }
  for(const items of blocks.values()){
    const bat=new Batch(),ranges=[]
    for(const item of items){
      const [id,path,,lv,min,style,name,hollows]=item
      const hill=summit.peak[id],gov=elevations[id]
      const corrected=hill?.[1].length>0
      const p=unpack(corrected?hill[1]:path),holes=corrected?[]:hollows.map(unpack),[x,z]=center(p),rand=rng(id)
      const [height,source]=heightFor(item)
      const part=segments[id]
      const levels=p.map(([u,v])=>ground(u,v)),base=part?ground(part[1],part[2]):ground(x,z)
      if(!height){
        panel(bat,p,(X,Z)=>ground(X,Z)+.071,0x888682,0,holes)
        ranges.push({to:bat.indices.length/3,id,name,height:0,source,lv,origin:'OSM 轮廓'})
        continue
      }
      const top=hill&&gov&&!item[2]&&!part?gov[1]-3.48:base+height
      const y=part?.[3]>0?base+part[3]-.045:min?Math.min(top-1,base+min):Math.min(...levels,base,top-1)-2.5
      const {color,mode,seed,roof,label,origin}=paint(id,x,z,height,style,rand)
      const elev=Math.max(y,base)
      const edges=[]
      for(const wall of [p,...holes]){
        for(let j=0;j<wall.length;j++){
          const [x1,z1]=wall[j],[x2,z2]=wall[(j+1)%wall.length]
          const length=Math.hypot(x2-x1,z2-z1)
          if(length<.01)continue
          const dx=(x2-x1)/length,dz=(z2-z1)/length
          const point=(i,h,r)=>[x1+dx*i-dz*r,h,z1+dz*i+dx*r]
          const signDir=(x1-x)*(-dz)+(z1-z)*dx>0?1:-1
          const offset=signDir*.009*rand()
          if(hill&&gov&&gov[0]-3.48>y+.09){
            const sill=Math.min(top,gov[0]-3.48)
            bat.face(point(0,y,0),point(length,y,0),point(length,sill,0),point(0,sill,0),0x8b8073,14)
          }
          const low=hill&&gov?Math.min(top-.1,gov[0]-3.48):y
          const kind=height<2?14:hill&&['service','garage','industrial'].includes(hill[0])?0:mode
          bat.face(point(0,low,offset),point(length,low,offset),point(length,top,offset),point(0,top,offset),color,kind,seed,
            [[0,0],[length,0],[length,top-low],[0,top-low]])
          if(length>4&&wall===p){
            edges.push({point,length,signDir,x:(x1+x2)*.5,z:(z1+z2)*.5,dx,dz})
          }
        }
      }
      panel(bat,p,top,roof,0,holes)
      if(height>28&&edges.length>1&&Math.abs(x)<2400&&z>-1500&&z<2450&&holes.length===0){
        const d=Math.min(...p.map(([a,b])=>Math.hypot(a-x,b-z)))
        const w=Math.min(d*.67,12)
        if(w>3&&p.length<26){
          bat.box(x,top+.03,z,w,1.3+rand()*3,w*.77,roof)
          if(w>7){
            bat.box(x,top+1.5,z,w*.65,3,w*.53,0x909699)
            for(let j=-1;j<=1;j++)bat.box(x+j*w*.23,top+4.55,z,w*.165,.59,w*.195,0x525c67)
          }
        }
      }
      if(!min&&height>4.6&&edges.length&&byBuilding.has(id)){
        const seen=new Set()
        for(const shop of byBuilding.get(id)){
          const {point,length,signDir}=edges.reduce((a,b)=>Math.hypot(a.x-shop.x,a.z-shop.z)<Math.hypot(b.x-shop.x,b.z-shop.z)?a:b)
          if(seen.has(point)||seen.size>3)continue
          seen.add(point)
          const width=Math.min(length*.92,10),start=length*.5-signDir*width*.5,end=length*.5+signDir*width*.5
          const low=base+.32,high=base+3.76
          const theme=shop.type==='bank'?1:shop.type==='clothes'?3:shop.type==='pharmacy'?6:Math.floor(rand()*8)
          bat.face(point(start,low,signDir*.05),point(end,low,signDir*.05),point(end,high,signDir*.05),point(start,high,signDir*.05),0x4d3831,2,26.7)
          signs.sign(bat,point(start,high,signDir*.17),point(end,high,signDir*.17),Math.min(1.52,width*.2),shop.label,theme)
          for(let i=0;i<=4;i++){
            const h=point(start+(end-start)*i/4,low,signDir*.12)
            bat.box(h[0],low,h[2],.105,high-low,.105,0xc49259)
          }
        }
      }
      if(height>118 && rand()<.19){
        const accent=[0xffe4b9,0xc5dcf4,0xdbf2fa,0xfff0dd,0xadcfcc,0xffd6af,0xffefce][Math.floor(rand()*7)]
        for(let i=0;i<p.length;i++){
          const [a,b]=p[i],[c,d]=p[(i+1)%p.length]
          lit.face([a,top-.25,b],[c,top-.25,d],[c,top+1.25,d],[a,top+1.25,b],accent,3,.81)
          if(height>165&&i%4===0&&rand()>.4){
            lit.box(a,top,b,1,1,1,0xf33438,3,1.9)
          }
        }
      }
      // Roof signs use known occupier / building names in a restrained colour.
      const title=({107324767:['A I A',1],107336260:['LIPPO',2],107336263:['LIPPO',2],107497693:['ICBC',1],41498759:['CONRAD',1],41499014:['JW MARRIOTT',3],148554945:['ifc',3],1272960455:['CK',3],107497701:['華 潤',1]})[id]
      if(title&&edges.length){
        const edge=edges.reduce((a,b)=>b.length*(.4+.6*b.dx*b.signDir)>a.length*(.4+.6*a.dx*a.signDir)?b:a)
        const {length,point,signDir}=edge
        const width=Math.min(length*.83,24)
        const Y=top-Math.min(7,width*.284)
        signs.sign(bat,point((length-signDir*width)/2,Y,signDir*.36),point((length+signDir*width)/2,Y,signDir*.36),Math.min(6,width*.241),title[0],title[1])
      }
      ranges.push({to:bat.indices.length/3,id,name:label||name||part?.[5],height,source,lv:lv||gov?.[2],x,z,top,origin,gov:!item[2]?gov:null})
    }
    const obj=bat.build(mat);obj.userData.ranges=ranges;group.add(obj)
  }
  group.add(lit.build(mat));scene.add(group);return group
}
