import {Vector3} from 'three'
import {sites} from './landmarks.js'
import {ground,osm} from './world.js'
const $=s=>document.querySelector(s)
const info=$('#info'),options=$('#options')
const pins=sites.map(([title],id)=>{
  const button=document.createElement('button')
  button.className='pin'
  button.textContent=title
  button.hidden=true
  button.onclick=()=>landmark(id)
  $('#pins').append(button);return button
})
function card(name,sub,height,body,url,link,detail){
  options.hidden=true;info.replaceChildren()
  const add=(tag,str)=>{
    const el=document.createElement(tag);el.textContent=str;info.append(el);return el
  }
  const close=add('button','×')
  close.className='close';close.setAttribute('aria-label','关闭资料')
  close.onclick=()=>{info.hidden=true}
  add('h2',name)
  if(sub)add('small',sub)
  add('b',height?Number(height.toFixed(1))+' m':'高度未标注')
  add('p',body)
  if(detail)add('p',detail)
  const a=add('a',link);a.href=url;a.target='_blank';a.rel='noopener'
  info.hidden=false
}
export function landmark(id){
  const [name,english,h,,,desc,url]=sites[id], [oid,,tag,levels]=osm.icons[id]
  const source=tag===h?'OSM 标注高度':'地标参考高度'
  card(name,english,h,desc,url,'查看资料来源',source+(levels?' · '+levels+' 层':'')+' · 专门建模')
}
export function building(b){
  const path=b.id>0?'way/':'relation/'
  card(b.name||'未命名楼宇','OSM · '+Math.abs(b.id),b.height,b.source+(b.lv?' · '+b.lv+' 层':'')+' · '+b.origin,
    'https://www.openstreetmap.org/'+path+Math.abs(b.id),'查看 OpenStreetMap 记录',b.gov?'官方建筑编号 '+b.gov[3]+' · 基底 '+b.gov[0]+' m · 顶部 '+b.gov[1]+' m（香港主水平基准）':'')
}
let messageTimer
export function toast(text){
  clearTimeout(messageTimer)
  $('#toast').textContent=text;$('#toast').hidden=false
  messageTimer=setTimeout(()=>$('#toast').hidden=true,2350)
}
export function placePins(camera){
  const occupied=[]
  for(const id of [0,1,7,3,5,2,6,4]){
    const b=pins[id];b.hidden=true
    if($('#labels').getAttribute('aria-pressed')!=='true'||!$('#cityLayer').checked)continue
    const [,,h,x,z]=sites[id]
    const p=new Vector3(x,h+ground(x,z)-h*.04,z).project(camera)
    if(Math.abs(p.x)>.93||p.z>1||p.z<0)continue
    const u=(p.x*.5+.5)*innerWidth,v=(.5-p.y*.5)*innerHeight-27
    if(v<65||v>innerHeight-165||u<8||u>innerWidth-8||v<128&&(u<259||u>innerWidth-218))continue
    if(occupied.some(([x,y])=>Math.abs(x-u)<136&&Math.abs(y-v)<58))continue
    occupied.push([u,v]);const fit=Math.max(67,Math.min(innerWidth-67,u))
    b.style.setProperty('--offset',(u-fit)+'px');b.style.left=fit+'px';b.style.top=v+'px';b.hidden=false
  }
}
export function toolbar(camera,layers,refresh,snap){
  $('#layers').onclick=()=>{options.hidden=!options.hidden;info.hidden=true}
  $('#options .close').onclick=()=>options.hidden=true
  $('#labels').onclick=e=>{
    const button=e.currentTarget
    button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'))
    placePins(camera)
  }
  for(const [key,list] of Object.entries(layers)){
    $('#'+key+'Layer').onchange=e=>{
      for(const obj of list)obj.visible=e.target.checked
      info.hidden=true;refresh()
    }
  }
  if(!document.fullscreenEnabled)$('#full').hidden=true
  $('#full').onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    }catch{toast('当前浏览器不支持全屏')}
  }
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape')options.hidden=info.hidden=true
  })
  $('#photo').onclick=snap
}
