import * as T from 'three'
import {Batch,rng} from './mesh.js'
import {ground,osm,unpack} from './world.js'

// Overlapping sprays of leaves and forked branches. The texture is drawn locally.
export function leaves(){
  const c=document.createElement('canvas')
  c.width=c.height=512
  const g=c.getContext('2d'),r=rng(887)
  for(let pass=0;pass<3;pass++){
    for(let i=0;i<115;i++){
      const a=r()*Math.PI*2,rad=Math.sqrt(r())*211
      const u=256+rad*Math.cos(a),v=255+rad*Math.sin(a)
      const light=.45*pass+.14+r()*.38-.0013*v
      g.strokeStyle='#373622';g.lineWidth=1.8;g.beginPath();g.moveTo(256,354);g.lineTo(u,v);g.stroke()
      for(let j=0;j<79;j++){
        const t=r()*6.28,rr=Math.sqrt(r())*(30+r()*14),l=light+r()*.71
        g.fillStyle='rgb('+Math.round(12+48*l)+','+Math.round(38+62*l)+','+Math.round(21+29*l)+')'
        g.beginPath();g.ellipse(u+rr*Math.cos(t),v+rr*Math.sin(t),3+r()*4,1+r()*2.1,t,0,Math.PI*2);g.fill()
      }
    }
  }
  const tex=new T.CanvasTexture(c);tex.anisotropy=4
  return tex
}
const uv=[[0,0],[1,0],[1,1],[0,1]]
export function crown(m,x,y,z,w,h,n=3){
  for(let j=0;j<n;j++){
    const a=(j+.123)*Math.PI/n,dx=Math.cos(a)*w*.5,dz=Math.sin(a)*w*.5
    m.face([x-dx,y,z-dz],[x+dx,y,z+dz],[x+dx,y+h,z+dz],[x-dx,y+h,z-dz],0x5c7948,9,j,uv)
  }
}
export function trees(mat,scene,street){
  const bat=new Batch(),rand=rng(91822)
  const tree=(x,z,h)=>{
    const y=ground(x,z)
    if(Math.abs(z+512)<48&&Math.abs(x-220)<95)return
    bat.face([x-h*.031,y,z],[x+h*.031,y,z],[x+h*.023,y+h*.59,z],[x-h*.023,y+h*.59,z],0x644d3b)
    crown(bat,x,y+h*.25,z,h*.9,h*.84,2)
  }
  for(const [x,z] of osm.trees)tree(x,z,5+rand()*8)
  for(const shape of osm.green){
    const p=unpack(shape)
    for(let j=0;j<p.length;j++){
      const [x,z]=p[j],[X,Z]=p[(j+1)%p.length]
      const count=Math.min(8,Math.floor(Math.hypot(x-X,z-Z)/10))
      for(let i=0;i<count;i++)tree(x+(X-x)*i/count,z+(Z-z)*i/count,4.5+rand()*7.8)
    }
  }
  const park=bat.build(mat)
  scene.add(park)
  const close=new Batch()
  for(const [x,z] of [[1,14.65],[20,14.7],[40,10.53],[68,10.43],[-10,-10.3],[23,-10.1],[35,-10.14],[65,-10.1]]){
    const Y=4.1+rand()*1.72
    close.rod([x,.31,z],[x+.26,Y,z],.304,0x725648,0,0,9)
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,dx=Math.sin(a)*2.03,dz=Math.cos(a)*1.8
      close.rod([x+.08,.38,z],[x+dx*.28,.34,z+dz*.28],.181,0x63513c)
      close.rod([x+.22,Y*.61,z],[x+dx,Y+.83,z+dz],.13,0x625448)
      close.rod([x+dx,Y+.8,z+dz],[x+dx*1.73,Y+1.82,z+dz*1.5],.057,0x625448)
      crown(close,x+dx*1.01,Y-.62+rand(),z+dz,4.15,3.3+rand()*2.4)
    }
    crown(close,x,Y+.83,z,6.5,4.25)
  }
  street.add(close.build(mat))
  return park
}
