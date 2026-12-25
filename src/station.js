import {Batch,ring} from './mesh.js'
import {center,elevations,ground,summit,unpack,panel} from './world.js'

const metal=0xb2bfc3,dark=0x263d48,light=0xe8e8de,glass=0x466e7a,hedge=0x293c1a
const add=(batch,id,title,group,mat)=>{
  const mesh=batch.build(mat)
  if(id){
    const gov=elevations[id]
    mesh.userData.ranges=[{id,to:Infinity,name:title,gov,height:gov[1]-gov[0],source:'地政总署顶底标高差',lv:gov[2],origin:title?'按公开实景简化':'屋顶与外墙为示意'}]
  }
  group.add(mesh);return mesh
}

// A glazing bar needs only its exposed face and the two returns to the glass.
function mullion(g,x,y,z,h,width,depth,color){
  const l=x-width/2,r=x+width/2,Z=z+depth,Y=y+h
  g.face([l,y,Z],[r,y,Z],[r,Y,Z],[l,Y,Z],color,10)
  for(const u of [l,r])g.face([u,y,z],[u,y,Z],[u,Y,Z],[u,Y,z],color,10)
}
// The concave soffit, end walls and column heads follow the same section.
const soffit=x=>33.293+14.339*(x/36.9)**2
function terrace(hall,deck){
  const B=(...a)=>hall.box(...a)
  for(let i=0;i<48;i++){
    const a=36.9*(i/24-1),b=36.9*((i+1)/24-1),h=soffit(a),H=soffit(b)
    hall.face([a,h,-13],[b,H,-13],[b,H,13],[a,h,13],0x909b9c,10)
    for(const s of [-1,1]){
      const z=13*s
      hall.face([a,h,z],[b,H,z],[b,deck,z],[a,deck,z],i%3===0?0xdbdedb:0xe4e7e5)
      // Folded aluminium fascia with a recessed light strip under the lip.
      for(const [lift,width,out,col,k] of [[0,.42,.11,metal,10],[.42,.135,.13,0xc5eeff,3],[.58,.33,.08,light,0],[1.62,.07,.06,0x799099,10]]){
        const u=z+s*out,y=h+lift,Y=H+lift
        hall.face([a,y,u],[b,Y,u],[b,Y+width,u],[a,y+width,u],col,k,1.25)
      }
      if(i%2===0)B(a,deck,z,.08,1.33,.09,metal,10)
    }
  }
  B(0,deck-.37,0,74,.43,26.4,light)
  B(0,deck+.06,0,73,.085,25.9,0xb6ab9a,7)
  for(const s of [-1,1]){
    const x=36.9*s,h=soffit(x)
    hall.face([x,h,-13],[x,h,13],[x,deck,13],[x,deck,-13],light)
    for(let i=-13;i<=13;i+=2)B(x,deck,i,.09,1.33,.082,metal,10)
    for(const y of [.67,1.32]){
      B(0,deck+y,s*13,73.88,.095,.1,dark,10)
      B(x,deck+y,0,.1,.095,26,dark,10)
    }
    // Set the glazing back between projecting white sunshades.
    for(let j=0;j<4;j++){
      const y=36.84+j*3.03
      const w=Math.min(59,2*Math.sqrt((y-35.4)/14.339)*36.9)
      B(0,y,s*13.06,w,1.87,.15,0x587d8e,2,5.1+j*2.51)
      const bays=Math.round(w/1.95)
      for(let i=0;i<=bays;i++){
        const u=w*(i/bays-.5)
        mullion(hall,u,y,s*13.12,1.9,.097,s*.135,i%3?dark:metal)
      }
      B(0,y-.14,s*13.22,w+.4,.19,.64,metal,10)
      B(0,y+1.85,s*13.36,w+.7,.21,.89,light)
      for(let k=1;k<=4;k++){
        const X=w/2,Y=y+.38*k
        hall.face([-X,Y,s*13.24],[X,Y,s*13.24],[X,Y-.084,s*13.48],[-X,Y-.084,s*13.48],metal,10)
      }
      B(0,y+1.79,s*13.81,w,.085,.087,0xffedbb,3,.91)
    }
  }
  // Roof access and the sheltered landing on the 428 m viewing terrace.
  B(-6,deck,1,14,2.51,6.9,glass,17,.56)
  for(let i=-13;i<=1;i+=2)B(i,deck,-2.5,.15,2.5,.16,metal,10)
  B(-6,deck+2.5,1,16,.32,8.75,light)
  B(-6,deck+2.82,1,13.5,.23,6.5,0x97a09b)
  for(const x of [-29,-18,7,15,24,29]){
    B(x,deck+.14,-8.9,2.45,.37,.62,0x6e7778)
    B(x,deck+.51,-8.9,2.58,.12,.72,0xaf8060)
  }
}

// Slender palms frame the glazed entry on the plaza side.
function palm(g,x,y,z){
  const h=y+5.72
  g.rod([x,y,z],[x,h,z],.19,0x79644e,0,0,6)
  for(let i=0;i<16;i++){
    const a=i*2.4,dx=Math.cos(a),dz=Math.sin(a),lift=(i%3)*.84
    const leaf=(r,Y,w)=>[x+dx*r-dz*w,h+Y+lift*r/2.8,z+dz*r+dx*w]
    const tip=leaf(2.8,-1,0),l=leaf(1.62,.21,-.31),r=leaf(1.62,.21,.31)
    const color=i%2?0x2f501f:0x354622
    g.face([x,h,z],l,r,null,color,19)
    g.face(l,tip,r,null,color,19)
  }
}

function tower(city,mat,signs){
  const hall=new Batch(),B=(...a)=>hall.box(...a),R=(...a)=>hall.rod(...a)
  const id=143716612
  const [x,z]=center(unpack(summit.peak[id][1]))
  const base=elevations[id][0]-3.48
  // The public terrace level is independent of the surveyed building height.
  const deck=428-3.48-base
  B(0,0,0,65,19.8,22.8,0x777c81,14)
  B(0,17,0,71,3.27,25.65,0xb1aaa0,14)
  B(0,20,0,43,16.7,20.8,0x527889,2,13.72)
  for(const s of [-1,1]){
    // Broad piers with splayed capitals carry the wings of the curved roof.
    for(const j of [-1,1]){
      const X=s*26.7,Z=j*8.4
      B(X,20,Z,4.16,1.47,4.89,0x7c8383,14)
      B(X,21.45,Z,3.2,12.1,3.7,light)
      B(X,21.58,Z+j*1.87,1.44,11.9,.16,0x71909b,10)
      B(X,33,Z,3.68,1.25,4.13,metal,10)
      hall.tiers([[-1.6,-1.9],[1.6,-1.9],[1.6,1.9],[-1.6,1.9]].map(([u,v])=>[X+u,34,Z+v]),
        [[-3.6,-2.56],[3.6,-2.56],[3.6,2.56],[-3.6,2.56]].map(([u,v])=>[X+u,soffit(X+u)+.26,Z+v]),light,0,0,false)
      B(s*15.36,20,j*10.7,4.87,16.9,3.3,0x586977,10)
      for(let i=0;i<12;i++)B(s*15.36,20.5+i*1.27,j*12.41,4.95,.69,.32,light)
    }
    for(let i=-12;i<=12;i++)mullion(hall,i*1.74,20,s*10.4,16.65,.118,s*.24,metal)
    for(let i=-5;i<=5;i++)B(s*21.6,20,i*1.98,.24,16.65,.118,metal,10)
    for(let i=0;i<=4;i++){
      const y=20.47+i*3.83
      B(0,y,s*10.56,43.5,.48,.53,dark,10)
      B(s*21.55,y,0,.53,.48,21.4,dark,10)
      B(0,y+.45,s*10.64,43.5,.145,.64,light)
      B(s*21.65,y+.45,0,.64,.145,21.4,light)
    }
    B(s*26.6,27.6,0,10.5,.62,20.9,light)
    B(s*26.5,28.2,0,10.4,1.12,20.65,glass,12)
    B(s*26.5,29.32,0,10.4,.096,20.87,metal,10)
  }
  // Rounded lift/stair core on the east end of the mapped footprint.
  const circle=(y,r)=>ring(32.45,y,-9.8,r,r,16)
  hall.tiers(circle(20,4.66),circle(34.72,4.66),glass,17,.44)
  for(let i=0;i<5;i++){
    const y=20.31+i*3.53
    hall.tiers(circle(y,4.87),circle(y+.67,4.87),light,0,0,false)
  }
  for(const p of circle(20,4.7))B(p[0],20,p[2],.15,14.52,.15,dark)
  hall.tiers(circle(34.9,5.03),circle(35.38,5.03),metal,10)
  terrace(hall,deck)
  // A glazed entrance portico and a stepped apron meet the pedestrian plaza.
  B(0,20,-16.9,53,.36,9.45,0xb3aea0,7)
  for(let i=0;i<3;i++)B(0,20.32+i*.17,-14+i*.41,24,.21,1.35,0xc9c1b6,14)
  B(0,20.86,-11.83,23.8,3.69,2.92,glass,17,.94)
  for(let i=-7;i<=7;i++)mullion(hall,i*1.64,20.8,-13.28,3.62,.15,-.13,metal)
  for(const i of [-10,-5,5,10]){
    B(i,20.7,-14.54,.31,4.11,.31,metal,10)
    R([i,24.6,-15.83],[i,26.31,-10.5],.069,dark,10)
  }
  B(0,24.45,-13.46,25.15,.43,5.77,light)
  B(0,24.41,-16.35,25,.11,.11,0xffe5ab,3,1.62)
  B(0,24.91,-12.22,17.4,2.92,.48,dark)
  for(const i of [-7,0,7])B(i,25.21,-11.1,.26,1.24,2.25,dark)
  signs.sign(hall,[8.5,25.03,-12.49],[-8.5,25.03,-12.49],2.67,'凌 霄 閣   THE PEAK TOWER',3)
  for(const i of [-22,-16,16,22]){
    B(i,20.36,-16.8,4.8,.53,1.63,0x83776a,14)
    B(i,20.89,-16.8,4.53,.48,1.41,hedge,19)
    B(i,20.84,-17.72,4.91,.12,.5,0xb18664)
    if(Math.abs(i)===16)palm(hall,i,20.89,-16.8)
  }
  const station=add(hall,id,'凌霄阁',city,mat)
  station.position.set(x,base,z);station.rotation.y=-.102
}

// Offset a run of the surveyed perimeter, sharing the corner at each return.
function rim(points){
  const normals=points.map(([x,z],i)=>{
    const [u,v]=points[(i+1)%points.length],length=Math.hypot(x-u,z-v)
    return [(z-v)/length,(u-x)/length]
  })
  return points.map(([x,z],i)=>{
    const [a,b]=normals[(i+points.length-1)%points.length],[c,d]=normals[i]
    const m=Math.max(.65,1+a*c+b*d)
    return (y,r=0)=>[x+(a+c)*r/m,y,z+(b+d)*r/m]
  })
}

function pave(g,path,y,color){
  panel(g,path,y,color,7)
  g.tiers(path.map(([x,z])=>[x,ground(x,z)-.7,z]),path.map(([x,z])=>[x,y,z]),0x837d71,14,0,false)
}

const yardLevel=394.76
function forecourt(g){
  const path=[[1170,-1572],[1199,-1569],[1246,-1563],[1249,-1579],[1240,-1590],[1222,-1603],
    [1214,-1610],[1191,-1605],[1170,-1585]]
  const y=394.82
  pave(g,path,y,0xb9b2a8)
  // Peak Road Garden's former fountain became a flush artificial lawn.
  // LCSD, Central & Western DWFMC Paper 10/2023, p. 11.
  const lawn=(r,h)=>ring(1214,y+h,-1593,r,r,32)
  g.tiers(lawn(6.64,0),lawn(6.64,.034),0x827a6b)
  g.tiers(lawn(6.28,.034),lawn(6.28,.063),0x26401e,19)
  for(const [x,z] of [[1208,-1583],[1208,-1600],[1224,-1593],[1236,-1586]]){
    g.box(x,y,z,4.65,.46,1.53,0x83786a,14)
    g.box(x,y+.46,z,4.4,.61,1.36,hedge,19)
    g.box(x,y+.44,z-.9,4.7,.124,.57,0x9b7151)
    g.box(x+3,y,z,.14,3.84,.14,dark,10)
    g.box(x+3,y+3.84,z,.49,.66,.49,0xffdb9e,3,1.9)
    g.box(x+3,y+4.5,z,.71,.12,.71,dark,10)
  }
  const apron=yardLevel
  pave(g,[[1255,-1546.3],[1262,-1546.3],[1267,-1549],[1268,-1556],[1266,-1566],
    [1255,-1578],[1246,-1579],[1246,-1553],[1251,-1551]],apron,0xa19888)
  for(const x of [1251,1262]){
    g.box(x,apron,-1554,1.6,.59,4.18,0x776e5e,14)
    g.box(x,apron+.59,-1554,1.48,.62,4.04,hedge,19)
    g.box(x,apron,-1557.2,.16,3.45,.16,dark,10)
    g.box(x,apron+3.45,-1557.2,.41,.57,.41,0xffdb9e,3,1.55)
    g.box(x,apron+4.02,-1557.2,.61,.09,.61,dark,10)
  }
}

function galleria(city,mat,signs){
  const id=156335591,g=new Batch(),points=unpack(summit.peak[id][1])
  // Reserve the top 2.99 m of the recorded height for the rooftop pavilion.
  const [low,top,levels]=elevations[id],base=low-3.48,roof=top-3.48-2.99
  const edge=rim(points),floor=(roof-base)/levels
  panel(g,points,roof,0xb2afa3,7)
  for(let i=0;i<edge.length;i++){
    const p=edge[i],q=edge[(i+1)%edge.length]
    const strip=(y,r,Y,R,color,kind=0,seed=0)=>g.face(p(y,r),q(y,r),q(Y,R),p(Y,R),color,kind,seed)
    // The first four edges form the atrium, then the plaza-facing shop fronts.
    if(i>=20){
      strip(base,0,roof,0,0xc0b9ac,14)
      for(let j=1;j<=levels;j++)strip(base+floor*j-.89,.03,base+floor*j,.03,dark,12)
      continue
    }
    const [x,z]=points[i],[u,v]=points[i+1],n=Math.ceil(Math.hypot(u-x,v-z)/1.72)
    const at=(t,y,r)=>{
      const [a,,b]=p(y,r),[c,,d]=q(y,r)
      return [a+(c-a)*t,y,b+(d-b)*t]
    }
    const column=(t,w,r,color,kind)=>g.rod(at(t,base,r),at(t,roof,r),w,color,kind)
    const atrium=i<4
    for(let j=0;j<levels;j++){
      const y=base+floor*j,Y=y+floor
      if(atrium){
        // A faceted glass entrance bows towards the forecourt.
        const bow=k=>k===0||k===levels?0:3.52*Math.sin(Math.PI*k/levels)
        const a=p(y,bow(j)),b=q(y,bow(j)),c=q(Y,bow(j+1)),d=p(Y,bow(j+1))
        // Alternate the diagonals to form the diamond-cut entrance glazing.
        const [l,r]=(i+j)%2?[b,d]:[a,c]
        const [u,v]=(i+j)%2?[a,c]:[b,d]
        g.face(l,u,r,null,0x598997,2,5.88+j)
        g.face(l,r,v,null,0x7392a0,2,11.21+j)
        g.rod(l,r,.19,light);g.rod(a,b,.068,metal)
        g.rod(a,d,.12,metal)
        if(i===0||i===3){
          const end=i===0?p:q
          const l=end(y,bow(j)),r=end(Y,bow(j+1))
          if(j>0)g.face(end(y),l,r,null,0x5d889b,2,3.52+j)
          if(j+1<levels)g.face(end(y),r,end(Y),null,0x4f7787,2,8.94+j)
          if(j+1<levels)g.rod(end(y),r,.135,light)
          if(j>0)g.rod(l,end(Y),.135,light)
        }
        if(i===3)g.rod(b,c,.17,light)
        continue
      }
      const ledge=j===levels-1?1.24:j%2?.92:.53
      if(j===0||j===3)strip(y,0,Y,0,glass,17,.64)
      else strip(y,0,Y,0,0x51717f,2,3.49+j*3.17+i*.172)
      strip(Y-1.05,0,Y-1.05,ledge,0x76614c)
      strip(Y-1.05,ledge,Y-.84,ledge,0xbd956d,10)
      strip(Y-.84,ledge,Y-.16,ledge,0xe5dcc6,14)
      strip(Y-.16,ledge,Y,ledge+.1,light)
      strip(Y,ledge+.1,Y,0,0xc2bdae)
      strip(Y-1.06,ledge-.1,Y-.99,ledge+.04,0xffda87,3,1.13)
      if(j===2||j===levels-1){
        strip(Y,.56,Y+.81,.56,hedge,19)
        strip(Y+.81,.56,Y+.81,.06,hedge,19)
        strip(Y+.81,.06,Y,.06,hedge,19)
        strip(Y,.66,Y+.42,.66,0xad9f88,14)
      }
    }
    if(!atrium){
      for(let k=1;k<n;k++)column(k/n,.1,.08,dark,10)
      column(0,.36,.27,0xd8ccb2,14)
      if(i===4){
        strip(base+3.74,.77,base+5.99,.77,0x433527)
        signs.sign(g,at(.022,base+3.84,.82),at(.978,base+3.84,.82),2.02,'PEAK GALLERIA',3,'山 頂 廣 場')
      }
    }
    if(atrium)strip(roof,0,roof,.92,light)
    strip(roof,.82,roof+.25,.82,light)
    strip(roof+1.15,.82,roof+1.24,.82,0x39454a,10)
    for(let k=0;k<n;k++){
      const t=k/n,u=(k+.06)/n
      g.face(at(t,roof,.82),at(u,roof,.82),at(u,roof+1.2,.82),at(t,roof+1.2,.82),dark,10)
    }
  }
  g.box(1190,roof,-1601,12.4,2.4,8.7,glass,2,17.91)
  g.box(1190,roof+2.4,-1601,14.8,.31,10.85,0xe9e2d6)
  for(let i=0;i<8;i++){
    g.box(1183+i*2,roof,-1596,.18,2.44,.19,metal,10)
    g.box(1190,roof+2.73,-1605+i*1.17,14.9,.26,.29,0xbba278)
  }
  for(const [x,z] of [[1183,-1594],[1196,-1592],[1206,-1616],[1223,-1624]]){
    g.box(x,roof,z,6.41,.49,1.91,0x978a79,14)
    g.box(x,roof+.49,z,6.18,.81,1.78,hedge,19)
  }
  add(g,id,'山顶广场',city,mat)
}

// This small hillside building has no recorded name or roof form. Keep the
// surveyed footprint and ridge height, with a stone plinth cut into the slope.
function hillside(city,mat){
  const id=1336791796,g=new Batch(),points=unpack(summit.peak[id][1])
  const [low,top]=elevations[id],base=low-3.48,roof=top-3.48
  const eaves=roof-1.57,edge=rim(points)
  const ridge=(i,j)=>{
    const [x,z]=points[i],[u,v]=points[j]
    return [(x+u)/2,roof,(z+v)/2]
  }
  const a=ridge(0,3),b=ridge(1,2)
  const bottom=Math.min(base,...points.map(([x,z])=>ground(x,z)-.5))
  for(let i=0;i<4;i++){
    const p=edge[i],q=edge[(i+1)%4]
    g.face(p(bottom),q(bottom),q(eaves-2.91),p(eaves-2.91),0x6a6359,14)
    g.face(p(eaves-2.91),q(eaves-2.91),q(eaves),p(eaves),0xd3b992,14)
    const point=(t,y)=>{
      const [x,,z]=p(y,.05),[u,,v]=q(y,.05)
      return [x+t*(u-x),y,z+t*(v-z)]
    }
    for(let j=0;j<3;j++){
      const l=(j+.19)/3,r=(j+.81)/3,y=eaves-(i===3&&j===1?2.91:2.26)
      g.face(point(l,y),point(r,y),point(r,eaves-.49),point(l,eaves-.49),glass,17,.53)
      g.rod(point(l,y),point(r,y),.085,light)
      g.rod(point((l+r)/2,y),point((l+r)/2,eaves-.49),.045,dark)
    }
    const l=p(eaves,.52),r=q(eaves,.52)
    if(i%2)g.face(l,r,i===1?b:a,null,0xb89e7c)
    else g.face(l,r,i===0?b:a,i===0?a:b,0x784a39)
    g.rod(l,r,.14,0x553d32)
    g.rod(p(bottom,.1),p(eaves,.1),.23,0x68564a)
    g.face(p(eaves-3,.91),q(eaves-3,.91),q(eaves-3),p(eaves-3),0xc7b18a)
    g.face(p(bottom,.91),q(bottom,.91),q(eaves-3,.91),p(eaves-3,.91),0x786c59,14)
  }
  g.rod(a,b,.19,0x774536)
  // Land the entry steps on the existing grade rather than above the path.
  const sill=eaves-3,landing=ground(1257.8,-1543)+.16
  for(let i=0;i<12;i++){
    const y=sill+(landing-sill)*i/11
    g.box(1257.8,391,-1535.6-i*.66,2.19,y-391,.67,0x9c8873,14)
  }
  for(const x of [1256.74,1258.86]){
    g.rod([x,sill,-1535.6],[x,sill+.91,-1535.6],.064,dark)
    g.rod([x,sill+.91,-1535.6],[x,landing+.91,-1543],.064,dark)
    g.rod([x,landing,-1543],[x,landing+.91,-1543],.064,dark)
  }
  g.box(1258.7,roof-1.58,-1532,.83,1.54,.81,0x89573a,14)
  // Continue the flight up the last steep rise to the three-way junction.
  for(let i=0;i<9;i++){
    const y=landing+(yardLevel-landing)*(i+1)/9
    g.box(1257.8,392,-1543.3-.37*i,2.76,y-392,.38,0xb5ad9e,7)
  }
  add(g,id,'',city,mat)
}

export function summitBuildings(city,mat,signs){
  tower(city,mat,signs)
  galleria(city,mat,signs)
  hillside(city,mat)
  const restaurant=new Batch(),id=185087340,points=unpack(summit.peak[id][1])
  const [low,top]=elevations[id],base=low-3.48,roof=top-3.48
  const row=y=>points.map(([X,Z])=>[X,y,Z])
  restaurant.tiers(row(base),row(roof),0x986d58,14,0,false)
  panel(restaurant,points,roof,0xa44330)
  for(let i=0;i<points.length;i++){
    const [X,Z]=points[i],[q,v]=points[(i+1)%points.length]
    if(Math.hypot(q-X,v-Z)<3)continue
    for(let y=base+3.01;y<roof;y+=3.972)restaurant.rod([X,y,Z],[q,y,v],.369,0x595e64)
    restaurant.rod([X,roof,Z],[q,roof,v],.226,0xe4e2d1)
  }
  add(restaurant,id,'太平山餐厅',city,mat)
  // Public paving has no building id, so picking it cannot open an unrelated card.
  const podium=new Batch()
  forecourt(podium)
  for(const [id,shape,b,t] of summit.podia.filter(p=>p[0]===1103118647)){
    const p=unpack(shape)
    podium.tiers(p.map(([x,z])=>[x,b-3.48,z]),p.map(([x,z])=>[x,t-3.48,z]),0x9e9388,14,0,false)
    panel(podium,p,t-3.48,0xc2bbae)
  }
  add(podium,null,'',city,mat)
}
