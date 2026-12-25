import {Batch,rng} from './mesh.js'
import {ground,osm,unpack,panel} from './world.js'
import {crown} from './green.js'

// Local metres centred on the pool, aligned with the two rows of homes.
const cx=1486,cz=-1086,angle=.53,c=Math.cos(angle),s=Math.sin(angle)
const grade=(x,z)=>ground(cx+x*c-z*s,cz+x*s+z*c)
const local=([x,z])=>[(x-cx)*c+(z-cz)*s,(z-cz)*c-(x-cx)*s]
const stone=0xc4b8a1,pale=0xe1daca,metal=0x424939

export function gardens(mat){
  const m=new Batch(),rand=rng(146)
  const box=(...a)=>m.box(...a)
  function terrace(x,z,w,d,y,color=stone,kind=7){
    const base=Math.min(y-.1,...[-1,1].flatMap(i=>[-1,1].map(j=>grade(x+i*w/2,z+j*d/2)-1.2)))
    box(x,base,z,w,y-base-.08,d,0x9d9480,14)
    box(x,y-.08,z,w+.08,.08,d+.08,color,kind)
  }
  function hedge(x,z,w,d,y,h=.8){
    box(x,y-.05,z,w+.18,.29,d+.18,stone)
    box(x,y+.24,z,w,h,d,0x293c1a,19)
    for(let j=0;j<Math.max(w,d);j+=.66){
      const u=x+(rand()-.5)*w,v=z+(rand()-.5)*d
      crown(m,u,y+h*.54,v,1.46,h*(.8+rand()*.63),2)
    }
  }
  function lamp(x,z,y){
    box(x,y-.3,z,.13,1.26,.13,metal)
    box(x,y+.92,z,.21,.24,.21,0xffda8d,3,1.8)
    box(x,y+1.16,z,.25,.05,.25,metal)
  }

  // The projected OSM driveway ends at the bend of the through road.
  const driveway=osm.roads.find(([p])=>p[0]===14827&&p[1]===-10662)
  function path(points,width,lift=.31,road=false){
    const samples=[]
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i]
      const n=Math.ceil(Math.hypot(u-x,v-z)/1.2)
      for(let j=0;j<n;j++)samples.push([x+(u-x)*j/n,z+(v-z)*j/n])
    }
    samples.push(points[points.length-1])
    let prev
    for(const [i,[x,z]] of samples.entries()){
      const [a,b]=samples[i-1]||samples[i],[u,v]=samples[i+1]||samples[i]
      const len=Math.hypot(u-a,v-b)
      const at=(offset,rise=0)=>{
        const X=x-(v-b)*offset/len,Z=z+(u-a)*offset/len
        const height=road?Math.min(lift,.25+.055*(samples.length-i-1)):lift
        const apron=road?Math.max(0,Math.min(1,(14-i)/5)):0
        return [X,(grade(X,Z)+height)*(1-apron)+481.94*apron+rise,Z]
      }
      const w=width/2
      const row=[at(-w),at(w)]
      if(road){
        // Follow the crossfall of the steep hairpin, including its centre.
        const ridge=at(0)
        ridge[1]=Math.max(ridge[1],(row[0][1]+row[1][1])/2)+Math.min(.16,.04*(samples.length-i-1),Math.max(0,(i-10)*.02))
        row.push(ridge)
        if(prev){
          m.face(prev[0],prev[2],ridge,row[0],0xb1a48f,14)
          m.face(prev[2],prev[1],row[1],ridge,0xb1a48f,14)
        }
      }else if(prev)m.face(prev[0],prev[1],row[1],row[0],stone,7)
      for(const side of [-1,1]){
        const k=row.length
        const wall=road&&side===-1&&x< -14&&z<5?.85:.075
        if(road&&i<(side===-1?9:3)){
          row.push(null,null,null)
          continue
        }
        row.push(at(side*w,wall),at(side*(w+.22),wall),at(side*(w+.22),-.63))
        if(prev&&prev[k]){
          const inner=side<0?0:1
          m.face(prev[inner],row[inner],row[k],prev[k],stone)
          m.face(prev[k],row[k],row[k+1],prev[k+1],pale)
          m.face(prev[k+1],row[k+1],row[k+2],prev[k+2],0x9a9384)
        }
      }
      if(road&&i%9===5){
        const [X,Y,Z]=at(w+.35)
        lamp(X,Z,Y)
      }
      prev=row
    }
  }
  // Ease the sharp surveyed vertices for a continuous curb.
  if(driveway){
    const drive=unpack(driveway[0]).map(local),bend=[drive[0]]
    for(let i=1;i<drive.length-1;i++){
      const [x,z]=drive[i]
      for(const [a,b] of [drive[i-1],drive[i+1]]){
        const t=Math.min(.31,2.2/Math.hypot(a-x,b-z))
        bend.push([x+(a-x)*t,z+(b-z)*t])
      }
    }
    bend.push(drive[drive.length-1])
    path(bend,4.6,.51,true)
  }
  path([[7,18.6],[8.6,13.5],[8,-11],[7.7,-23],[8,-37],[7,-44]],2.2)
  path([[-23.6,-19.4],[-20,-21.4],[6,-21],[23,-21.5],[24,-36]],1.9)
  path([[-17.3,-35.5],[-9,-34.5],[-5,-34.5]],1.7)
  path([[0,-21],[0,-31]],1.6)
  path([[-13,-21],[-13,-19]],1.5)
  path([[-15,-.5],[-15,7.5]],1.6)
  path([[-3,-21],[-2,-9.6]],1.9)
  path([[-23,5.8],[-22,-5],[-21,-21]],1.5)
  path([[13,17],[14.4,24],[14,40],[16.4,43.5],[23,43.5]],1.8)
  path([[7,18.7],[13,17]],2.2)
  terrace(4.4,18.85,12.3,5.83,481.92,0xb1a48f,14)

  // Retaining walls follow small individual gardens rather than one level pad.
  for(const [x,z,w,d,y] of [
    [-15,20,19,19,479.55],[-15.3,-6.1,10.6,13,479.65],[-12.4,-15.5,14,9,479.82],
    [-9,-27,14,8.5,479.66],[0,-34.4,13.5,9.1,479.85],[14,-30.6,9.1,16,480.79],
    [4.4,31,17.4,18.3,481.85],[7.9,40,9.6,5.6,482.15],[25,33,10,17,484.26],
    [35,-19,19,9,483.42],[22,-30,6,15,481.36],
  ])terrace(x,z,w,d,y,0x41572b,19)
  for(const [x,z,w,d,y] of [
    [-15,29.1,18,.8,479.55],[-23.7,20,.86,18,479.55],[-6,21,.8,15,479.55],
    [-20.3,-8,.74,12,479.65],[-8,-10.4,4,.74,479.82],[18.1,-31,.7,13,480.79],
    [-3.8,30,.86,14,481.85],[.6,38.8,8,.84,481.85],[8,42.3,9.3,.74,482.15],
    [12.5,32,.66,12,481.85],[25,41,9,.7,484.26],[29,32,.78,16,484.26],
    [34,-14.85,17,.8,483.42],[18,20.9,6,.7,493.02],[28,11,.72,17,493.02],
    [38,23,8,.81,493.02],[36,-7,12,.96,493.02],
  ])hedge(x,z,w,d,y)
  for(const [x,z,w,d,y] of [
    [-17.5,10.1,7.2,3.1,479.59],[-10.6,12.7,7.3,5.5,480.04],[1.2,21.5,7.2,2.5,481.94],
    [8.2,23.8,7.4,5.7,481.97],[-14.5,1.4,4,4.5,479.75],
  ]){
    terrace(x,z,w,d,y)
  }

  for(const [x,z] of [[-27,12],[-26,18],[-24,25],[-19,32],[-12,32],[-7,34],[-2,40],[13,44],[29,41],[37,30],[-37,-2],[-33,-18],[-26,-34],[-7,1],[0,-16],[26,-13]]){
    for(let i=0;i<10;i++){
      const a=rand()*6.283,r=rand()*3,X=x+r*Math.sin(a),Z=z+r*Math.cos(a)
      crown(m,X,grade(X,Z)-.4,Z,2+rand()*2,1.8+rand()*2.2)
    }
    lamp(x,z,grade(x,z))
  }

  // Steps up the high podium to the gap between blocks J and K.
  function stairs(x,z,w,d,y,top,n){
    const rise=(top-y)/n
    for(let i=0;i<n;i++)box(x,y-.19,z+(i+.5)*d/n,w,.19+rise*(i+1),Math.abs(d/n)+.006,stone)
    for(const j of [-1,1]){
      const u=x+j*(w*.5-.1)
      m.rod([u,y+.91,z],[u,top+.91,z+d],.043,metal)
      for(let i=0;i<=n;i+=4)box(u,y+rise*i-.1,z+i*d/n,.046,1.04,.046,metal)
    }
  }
  stairs(11.8,-14.5,2.55,19.7,481.46,493.04,64)
  terrace(13.3,5.55,5.6,2.3,493.03)
  terrace(11.8,-15.55,5.8,2.3,481.44)
  for(let j=0;j<8;j++){
    const y=481.52+j*1.445,z=-13.2+j*2.46
    terrace(10.05,z,1.1,2.46,y)
    hedge(10.05,z,.92,2.28,y)
  }

  stairs(24,-24.8,2.1,-12,481.5,488.75,40)
  terrace(25.4,-37.5,4.9,1.9,488.76)
  terrace(24,-23.6,3.6,2.4,481.47)
  stairs(27.65,2.4,1.56,5.1,493.04,495.96,16)
  terrace(27.9,7.55,1.96,1.25,495.94)
  stairs(24.2,-20.7,1.96,3.8,481.65,483.47,12)
  terrace(25.2,-16.6,3.94,1.76,483.46)
  stairs(23,43.6,2,-2.3,483.14,484.26,6)
  for(const [x,z,y] of [[12,6,493],[17,20,493],[27,20,493],[11,-15,481.5],[9,15,481.8],[24,-36,488.8],[32,23,493],[41,23,493]]){
    lamp(x,z,y)
  }
  for(const [x,z,w,d,y] of [
    [15.6,31,.85,12,484.1],[15.9,31,.78,13,487.33],[10.9,12,1.8,8,482.86],
    [32.4,25.6,6,1.3,486.7],[39,25.7,6,1.3,486.7],
  ]){
    terrace(x,z,w,d,y)
    hedge(x,z,w,d,y)
  }

  // Narrow raised pool surround and railings at both rounded ends.
  const y=481.67
  const rim=[[-2.37,-8.1],[1.31,-8.14],[2.48,-7.46],[2.94,-6.57],[2.048,6.41],[1.82,7.81],[1.03,8.49],[-.86,8.59],[-1.6,8.11],[-2.026,6.52],[-3.139,-6.64],[-2.86,-7.58]]
  const outline=rim.map(([x,z])=>[x*1.48,z*1.19])
  const rimAt=h=>outline.map(([x,z])=>[x,h,z])
  m.tiers(rimAt(y-3),rimAt(y),0xbfb098,14,0,false)
  panel(m,outline,y,stone,14)
  panel(m,rim,y+.033,0x487d79,18)
  const rails=rimAt(y+1.02)
  for(let i=0;i<rim.length;i++){
    const j=(i+1)%rim.length
    const [x,z]=rim[i],[u,v]=rim[j]
    m.face([x,y+.09,z],[u,y+.09,v],[u*1.115,y+.09,v*1.04],[x*1.115,y+.09,z*1.04],pale)
    if(i===3||i===9)continue
    m.rod(rails[i],rails[j],.039,metal)
    for(let t=0;t<1;t+=.125){
      box((x+(u-x)*t)*1.48,y,(z+(v-z)*t)*1.19,.041,1.02,.041,metal)
    }
  }
  stairs(2.9,11.9,1.8,-4.1,481.03,y,4)
  stairs(-3.2,-13.65,1.86,5.55,480.44,y,8)
  for(const z of [-8,0,8])lamp(-5.1,z,grade(-5.1,z))
  const garden=m.build(mat)
  garden.position.set(cx,0,cz);garden.rotation.y=-angle
  return garden
}
