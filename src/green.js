import * as T from 'three'
import {Batch,Tiles,rng} from './mesh.js'
import {ground,osm,parks,summit,unpack} from './world.js'

// Overlapping sprays of leaves and forked branches. The texture is drawn locally.
export function leaves(){
  const c=document.createElement('canvas')
  c.width=c.height=512
  const g=c.getContext('2d'),r=rng(887)
  for(let pass=0;pass<3;pass++){
    for(let i=0;i<84;i++){
      const a=r()*Math.PI*2,rad=Math.sqrt(r())*(171+34*Math.sin(5*a)+15*Math.cos(9*a))
      const u=256+rad*Math.cos(a),v=248+rad*Math.sin(a)
      const light=.23*pass+.25+r()*.38-.0009*v
      g.strokeStyle='#4c492d';g.lineWidth=1.6;g.beginPath();g.moveTo(256,354);g.lineTo(u,v);g.stroke()
      for(let j=0;j<68;j++){
        const t=r()*6.28,rr=Math.sqrt(r())*(24+r()*25),l=light+r()*.58
        g.fillStyle='rgb('+Math.round(27+55*l)+','+Math.round(54+68*l)+','+Math.round(32+23*l)+')'
        g.beginPath();g.ellipse(u+rr*Math.cos(t),v+rr*Math.sin(t),3+r()*6,2+r()*2.6,t,0,Math.PI*2);g.fill()
      }
    }
  }
  const tex=new T.CanvasTexture(c);tex.anisotropy=4
  return tex
}
const uv=[[0,0],[1,0],[1,1],[0,1]]
const tints=[0x5c7948,0x486e53,0x647542,0x57724a,0x426448,0x718654]
export function crown(m,x,y,z,w,h,n=3,color=0x5c7948){
  const phase=x*1.32+z*.93
  for(let j=0;j<n;j++){
    const a=phase+j*Math.PI/n,dx=Math.cos(a)*w*.5,dz=Math.sin(a)*w*.5
    const tilt=.54*Math.sin(phase+2*j),rise=h*Math.sqrt(1-tilt*tilt)
    const X=x-h*tilt*Math.sin(a),Z=z+h*tilt*Math.cos(a)
    m.face([x-dx,y,z-dz],[x+dx,y,z+dz],[X+dx,y+rise,Z+dz],[X-dx,y+rise,Z-dz],color,9,j,uv)
  }
}
// A road corridor follows each mapped segment through both high-resolution insets.
function roadClearance(){
  const paths=[]
  for(const [p,width] of osm.roads){
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2]*.1,z=p[i-1]*.1,u=p[i]*.1,v=p[i+1]*.1
      if(Math.max(x,u)<1060||Math.min(x,u)>1700||Math.max(z,v)<-1740||Math.min(z,v)>-875)continue
      const dx=u-x,dz=v-z
      paths.push({x,z,dx,dz,inv:1/(dx*dx+dz*dz||1),gap:(width*.5+2)**2})
    }
  }
  return (x,z)=>paths.some(p=>{
    const a=x-p.x,b=z-p.z,t=Math.max(0,Math.min(1,(a*p.dx+b*p.dz)*p.inv))
    return (a-t*p.dx)**2+(b-t*p.dz)**2<p.gap
  })
}
export function hillsideTrees(mat){
  const forest=new Tiles(120),rand=rng(1348),onRoad=roadClearance()
  const buildings=[]
  for(const [,p] of Object.values(summit.peak)){
    if(!p.length)continue
    const points=unpack(p),xs=points.map(([x])=>x),zs=points.map(([,z])=>z)
    buildings.push([Math.min(...xs)-2,Math.max(...xs)+2,Math.min(...zs)-2,Math.max(...zs)+2])
  }
  for(const [cx,cz,w,d,count] of [[1494,-1082,370,350,4100],[1210,-1550,200,152,1180]]){
    const nearby=buildings.filter(([l,r,b,t])=>l<cx+w/2&&r>cx-w/2&&b<cz+d/2&&t>cz-d/2)
    for(let i=0;i<count;i++){
      const x=cx+(rand()-.5)*w,z=cz+(rand()-.5)*d
      if(((x-1494)/49)**2+((z+1082)/47)**2<1||onRoad(x,z))continue
      if(x>1168&&x<1268&&z>-1611&&z<-1539)continue
      if(Math.hypot(x-1256,z+1529)<12)continue
      if(nearby.some(([l,r,b,t])=>x>l&&x<r&&z>b&&z<t))continue
      const y=ground(x,z),m=forest.at(x,z),r=1.65+rand()*3.32,h=r*(1.4+rand()*1.27)
      const color=tints[Math.floor(rand()*tints.length)]
      m.rod([x,y-.4,z],[x,y+h*.69,z],r*.047,0x614c35,0,0,3)
      for(let k=0;k<4;k++){
        const a=k*2.4+x,l=k===3?0:r*.47
        crown(m,x+l*Math.sin(a),y+h*(k===3?.46:.19+rand()*.16),z+l*Math.cos(a),
          r*(1.15+rand()*.77),h*(.44+rand()*.32),2,color)
      }
      // Close the top with a sloping spray so the crown reads from above as well.
      const top=y+h*.73,dx=r*.52*Math.cos(z),dz=r*.52*Math.sin(z)
      m.face([x-r,top-dx-dz,z-r],[x+r,top+dx-dz,z-r],[x+r,top+dx+dz,z+r],[x-r,top-dx+dz,z+r],color,9,0,uv)
    }
  }
  return forest.build(mat)
}
export function trees(mat,scene,street){
  const tiles=new Tiles(1800),rand=rng(91822)
  const tree=(x,z,h)=>{
    const y=ground(x,z)
    if(Math.abs(z+512)<48&&Math.abs(x-220)<95)return
    const bat=tiles.at(x,z)
    bat.face([x-h*.031,y,z],[x+h*.031,y,z],[x+h*.023,y+h*.59,z],[x-h*.023,y+h*.59,z],0x644d3b)
    crown(bat,x,y+h*.25,z,h*.9,h*.84,2)
  }
  for(const [x,z] of osm.trees)tree(x,z,5+rand()*8)
  for(const shape of parks){
    const p=unpack(shape)
    for(let j=0;j<p.length;j++){
      const [x,z]=p[j],[X,Z]=p[(j+1)%p.length]
      const count=Math.min(8,Math.floor(Math.hypot(x-X,z-Z)/10))
      for(let i=0;i<count;i++)tree(x+(X-x)*i/count,z+(Z-z)*i/count,4.5+rand()*7.8)
    }
  }
  const park=tiles.build(mat)
  scene.add(park)
  const close=new Batch()
  for(const [x,z] of [[12,22.3],[18,23.6],[40,10.53],[68,10.43],[-10,-10.3],[23,-10.1],[35,-10.14],[65,-10.1],
    [-14,24.7],[-27,24.7],[-40,14.8],[-53,14.8]]){
    const Y=4.1+rand()*1.72
    close.rod([x,.31,z],[x+.26,Y,z],.304,0x725648,0,0,9)
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,dx=Math.sin(a)*2.03,dz=Math.cos(a)*1.8
      close.rod([x+.08,.38,z],[x+dx*.28,.34,z+dz*.28],.181,0x63513c)
      close.rod([x+.22,Y*.61,z],[x+dx,Y+.83,z+dz],.13,0x625448)
      close.rod([x+dx,Y+.8,z+dz],[x+dx*1.73,Y+1.82,z+dz*1.5],.057,0x625448)
      crown(close,x+dx*1.01,Y-.62+rand(),z+dz,4.15,3.3+rand()*2.4,3,tints[i%tints.length])
    }
    crown(close,x,Y+.83,z,6.5,4.25)
  }
  street.add(close.build(mat))
  return park
}
