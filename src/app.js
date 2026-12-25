import * as T from 'three'
import {buildings,groundModel,osm} from './world.js'
import {icons} from './landmarks.js'
import {rng} from './mesh.js'
import {detailMap} from './optics.js'
import {toolbar,placePins,toast,landmark,building} from './controls.js'
import {fleet} from './vessels.js'
import {leaves,trees} from './green.js'
import {showRefs} from './reference.js'
import {skyline,mass} from './distant.js'
import {summitBuildings} from './station.js'
import {estate} from './villas.js'
import {central} from './street.js'
import {colors,shops,atlas} from './finishes.js'
import {lighting,pipeline,layered} from './finish.js'
import * as gl from './shaders.js'
const $=sel=>document.querySelector(sel)
// Depth and MSAA live in the scene targets. The canvas only receives a fullscreen pass.
const canvas=$('#view'),renderer=new T.WebGLRenderer({canvas,depth:false,powerPreference:'high-performance'})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.6,26500),mirrorCam=camera.clone()
const V=(...args)=>new T.Vector3(...args)
const random=rng(3280)
const tex=new T.DataTexture(Uint8Array.from({length:65536},()=>random()*256),256,256,T.RedFormat)
tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
const target=new T.WebGLRenderTarget(960,540)
const signs=atlas()
const params={localEnv:null,hasEnv:0,detail:detailMap(),noiseTex:tex,foliage:leaves(),showTraffic:1,showBoats:1,vehicles:new T.Vector4(),boats:[V(),V()],atlas:signs.tex,t:0,night:0,dusk:0,daylight:0,zenith:V(),horizon:V(),sunDir:V(),lightDir:V(),mirror:0,res:new T.Vector2(),reflection:target.texture}
const U=Object.fromEntries(Object.entries(params).map(([k,value])=>[k,{value}]))
const shader=(vertexShader,fragmentShader)=>new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:U,side:T.DoubleSide})
const mat=shader(gl.vert,gl.frag)
const sky=new T.Mesh(new T.BoxGeometry(2,2,2),shader(gl.skyVert,gl.skyFrag))
sky.frustumCulled=false;sky.material.depthWrite=false;sky.renderOrder=10;scene.add(sky)
const water=new T.Mesh(new T.PlaneGeometry(42000,42000).rotateX(-Math.PI/2),shader(gl.waterVert,gl.waterFrag))
water.layers.set(1);scene.add(water)
// Capture geometry in the scene, with no photography or external map input.
const probeTex=new T.WebGLCubeRenderTarget(192,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
const probeCamera=new T.CubeCamera(.42,790,probeTex)
function reflections(){
  U.hasEnv.value=0;U.localEnv.value=null
  if((key<4||key>6)||playing)return
  probeCamera.position.copy(camera.position)
  water.visible=false
  probeCamera.update(renderer,scene)
  water.visible=true
  U.localEnv.value=probeTex.texture;U.hasEnv.value=1
}
const relight=lighting(renderer,scene,sky,water,U),draw=pipeline(renderer,layered(renderer,scene,camera,mirrorCam,water,target,U),U,camera)
let lightDirty=true,playing=false,last=0,capture=false
const playButton=$('#play')
const playIcon=playButton.innerHTML
function playback(next){
  playing=next
  if(!playing){dirty=true;lightDirty=true}
  playButton.setAttribute('aria-label',next?'暂停播放':'播放一日光影')
  playButton.title=playButton.getAttribute('aria-label')
  playButton.innerHTML=next?'<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke-width="4"/></svg>':playIcon
}
playButton.onclick=()=>playback(!playing)
const modes=[
 ['维港全景',[-1096,13,788],[69,141,-450],31],
 ['中环',[-445,154,672],[230,171,-266],53],
 ['西九龙',[-186,28,622],[19,152,1996],37],
 ['太平山',[1534,418,-796],[20,79,497],31],
 ['德辅道中',[216.2,7.30,-501.03],[257,10.1,-496.4],50],
 ['山顶别墅',[1430,565,-1035],[1494,487,-1081],49],
 ['凌霄阁',[1270,432,-1636],[1207,407,-1556],41]
]
let key=0,yaw=0,pitch=0,fov=34,time=18.6,dirty=true
const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x))
const mobile=matchMedia('(pointer:coarse)').matches
let lastFrame=0
function resize(){
  const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio,Math.max(1,Math.sqrt((mobile?1430000:3210000)/(w*h))),2)
  renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);renderer.getDrawingBufferSize(params.res)
  target.setSize(Math.floor(params.res.x*.52),Math.floor(params.res.y*.52))
  camera.aspect=w/h;dirty=true
}
function setView(i){
  showRefs(i,modes[i][0]);lightDirty=true;key=i;entered=performance.now()*.001;const [,eye,focus,angle]=modes[i],direction=V(...focus).sub(V(...eye)).normalize()
  camera.position.set(...eye);fov=angle;yaw=Math.atan2(direction.x,-direction.z);pitch=Math.asin(direction.y)
  if(camera.aspect<1.13){
    if(i===0){yaw=.848;pitch=.107;fov=Math.max(38,Math.atan(.258/camera.aspect)*360/Math.PI)}
    if(i===1){yaw=.68;fov=55}
    if(i===4){yaw=1.553;pitch=.083;fov=69}
    if(i===5)fov=68
  }
  $('#info').hidden=$('#options').hidden=true
  document.querySelectorAll('#looks button').forEach((b,j)=>{b.classList.toggle('on',i===j);b.setAttribute('aria-pressed',String(i===j))});dirty=true
}
modes.forEach(([name],i)=>{
  let b=document.createElement('button');b.textContent=name;b.onclick=()=>setView(i);$('#looks').append(b)
})
function light(value){
  lightDirty=true;time=+value;$('#hour').value=time
  const m=Math.round(time*60)
  $('#hm').textContent=String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
  document.querySelectorAll('[data-h]').forEach(b=>{
    const active=+b.dataset.h===time
    b.classList.toggle('on',active);b.setAttribute('aria-pressed',String(active))
  })
  const hr=Math.max(time,25-time)
  const night=clamp((hr-18.25)/1.5),dusk=clamp(1-Math.abs(hr-18.55)/1.64)
  const daylight=1-T.MathUtils.smoothstep(hr,16.6,18.45)
  U.night.value=night;U.dusk.value=dusk;U.daylight.value=daylight
  const set=(v,day,clear,sunset,dark)=>v.set(...day).lerp(V(...clear),daylight).lerp(V(...sunset),dusk).lerp(V(...dark),night)
  set(params.zenith,[.096,.351,.625],[.084,.353,.656],[.097,.153,.314],[.003,.011,.037])
  set(params.horizon,[.462,.675,.855],[.747,.856,.943],[1.36,.691,.348],[.167,.172,.211])
  // Sweep continuously across noon. Keep the low-angle fill used at twilight.
  const arc=(time-12.85)*.27
  params.sunDir.set(time<12?-.97:.84,(18.95-hr)*.148,-.42).normalize()
  params.sunDir.lerp(V(Math.sin(arc),Math.cos(arc),.31),daylight).normalize()
  params.lightDir.copy(params.sunDir)
  params.lightDir.y=Math.max(.28,params.lightDir.y)
  params.lightDir.z+=.76*(1-daylight)
  params.lightDir.normalize()
  dirty=true
}
$('#hour').oninput=e=>{playback(false);light(e.target.value)}
document.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{playback(false);light(b.dataset.h)})
const fingers=new Map()
let press,span=0,startFov=0
const fingerGap=()=>{const [a,b]=fingers.values();return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId,e)
  if(fingers.size===2){span=fingerGap();startFov=fov;press=null}
  else press=[e.clientX,e.clientY,yaw,pitch]
}
canvas.onpointermove=e=>{
  if(!fingers.has(e.pointerId))return
  fingers.set(e.pointerId,e)
  if(fingers.size===2){fov=clamp(startFov*span/fingerGap(),8,92);dirty=true;return}
  if(!press)return
  const dx=e.clientX-press[0],dy=e.clientY-press[1],gain=fov*.018/innerHeight
  yaw=press[2]-dx*gain;pitch=clamp(press[3]+dy*gain,-1.4,1.4);dirty=true
}
canvas.onpointercancel=e=>{fingers.delete(e.pointerId);press=null}
canvas.onpointerup=e=>{
  fingers.delete(e.pointerId)
  if(press&&Math.hypot(e.clientX-press[0],e.clientY-press[1])<6)select(e)
  press=null
}
canvas.ondblclick=()=>setView(key)
canvas.onwheel=e=>{e.preventDefault();fov=clamp(fov*Math.exp(e.deltaY*.001),7,92);dirty=true}
let landmarks,city,geography,roadScene,boats,entered=0
function select(e){
  $('#options').hidden=true
  if(!$('#cityLayer').checked)return
  const ray=new T.Raycaster();ray.layers.enable(1);ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},camera)
  const hit=ray.intersectObjects([...landmarks.models,...city.children],true)[0]
  const info=$('#info');info.hidden=true
  if(!hit)return
  const {id,ranges}=hit.object.userData
  if(id!=null)return landmark(id)
  const b=ranges?.find(r=>r.to>hit.faceIndex)
  if(b)building(b)
}
function frame(ms){
  if(document.hidden){requestAnimationFrame(frame);return}
  const t=ms*.001
  if(!dirty&&!capture&&!playing&&ms-lastFrame<(mobile?32:21)){
    requestAnimationFrame(frame);return
  }
  lastFrame=ms
  if(playing&&t-last>.118){
    const next=(Math.round(time*20)+2)/20
    light(next>24?5:next);last=t
  }
  U.t.value=t
  const elapsed=Math.max(0,t-entered)
  if(U.showTraffic.value)roadScene.advance(elapsed,key===4)
  if(U.showBoats.value)boats.advance(elapsed)
  if(lightDirty){
    roadScene.group.visible=key===4&&$('#roadsLayer').checked
    relight(key);reflections();lightDirty=false
  }
  if(dirty){
    camera.fov=Math.min(fov,2*Math.atan(Math.tan(50*Math.PI/180)/camera.aspect)*180/Math.PI);camera.near=key===4?.11:.65;camera.updateProjectionMatrix()
    camera.rotation.order='YXZ';camera.rotation.set(pitch,-yaw,0,'YXZ')

    mirrorCam.copy(camera);mirrorCam.rotation.x=-pitch;mirrorCam.position.y*=-1
  }
  landmarks.rotor.rotation.z=t*.031
  draw(params.res,.12+U.dusk.value*.29+U.night.value*.43,dirty,key===4)
  if(dirty)placePins(camera)
  dirty=false
  if(capture){
    capture=false
    canvas.toBlob(blob=>{
      if(!blob)return toast('保存失败，请再试一次')
      const a=document.createElement('a')
      a.download='维港-'+modes[key][0]+'-'+$('#hm').textContent.replace(':','')+'.png'
      a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000)
      toast('已生成不含界面的风景照')
    })
  }
  requestAnimationFrame(frame)
}
async function init(){
  resize();setView(0);light(time);window.onresize=()=>{const a=camera.aspect;resize();if((a<1.13)!==(camera.aspect<1.13))setView(key)}
  geography=groundModel(scene,mat)
  landmarks=icons(scene,mat);landmarks.rotor.layers.set(1)
  boats=fleet(scene,mat,signs)
  roadScene=central(scene,mat,signs)
  const green=trees(mat,scene,roadScene.group)
  // Reserve atlas slots for the Peak before filling the remaining tiles with shops.
  const peak=new T.Group()
  summitBuildings(peak,mat,signs)
  city=buildings(scene,mat,signs)
  city.add(peak)
  const woods=estate(mat,city,scene)
  const distant=skyline(mat);scene.add(distant)
  toolbar(camera,{city:[...landmarks.models,city,distant],green:[green,woods],boats:boats.boats,roads:[geography.roads,roadScene.group]},
    ()=>{dirty=true;lightDirty=true;U.showBoats.value=$('#boatsLayer').checked?1:0;U.showTraffic.value=$('#roadsLayer').checked?1:0},()=>capture=true)
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();toast('正在恢复三维画面…')})
  canvas.addEventListener('webglcontextrestored',()=>{dirty=true;lightDirty=true})
  frame(0);$('#loading').remove()
}
init().catch(e=>{$('#loading').textContent=e.message;console.error(e)})


// The hosted page exposes the database as a regular URL. Keep downloads
// available offline too, without making a second network request.
if(location.protocol==='file:'){
  const data=JSON.stringify({...osm,colors,shops,background:mass})
  $('#data').href=URL.createObjectURL(new Blob([data],{type:'application/json'}))
}
