import colors from './colors.json'
import shops from './shops.json'
import * as T from 'three'

export {colors,shops}
const finish={
  42293714:[0xd5d2c8,0x969797,1,'怡和大厦'],
  32530560:[0x6699a8,0x658c8a,2,'交易广场一期'],
  148554953:[0x5b8789,0x728c85,2,'交易广场二期'],
  148554950:[0x5e98a4,0x678e8a,2,'交易广场三期'],
  148554945:[0x638293,0x718b8c,2,'国际金融中心一期'],
  107324767:[0x4b8094,0x8fa4b0,2,'友邦金融中心'],
  26434768:[0x9cccd6,0xb5c6cb,2,'The Henderson'],
  107336260:[0x2b5879,0x526f90,2,'力宝中心一座'],
  107336263:[0x294e6d,0x546576,2,'力宝中心二座'],
  107497703:[0xb8b7b1,0xaeb5b5,1,'新鸿基中心'],
  107497701:[0x8099a1,0xa3b5bb,2,'华润大厦'],
  693489169:[0xb08864,0x817267,1,'K11 ARTUS'],
  1044263638:[0xb89979,0x968165,1,'K11 MUSEA'],
  668219664:[0x837169,0x8f8887,2,'K11 Atelier'],
  42293788:[0xe1d4bd,0xc5bfb4,1,'置地太子'],
  295407326:[0xc5a69c,0x988579,1,'渣打银行大厦'],
  1272960455:[0x456883,0x708e9d,2,'长江集团中心二期']
}
const stone=[0xe2d6c6,0xb49f90,0xeddac2,0xa7b5bb,0xd7cabe,0xc5b5ae]
const central=[0x5a869b,0x304b68,0x68a7ad,0x425569,0x75a6c2,0x8a8883,0xa3a5a3,0x537981]
const wanChai=[0x777683,0x7d9ca1,0x86a4af,0x4f7789,0x909799,0xb59b86,0x657b89]
const tst=[0x999582,0x937260,0x627e8e,0xd5b892,0xa5b9bf,0x6a6a70,0x516d74]
const home=[0xdbccbc,0xe9cbba,0xcabbb5,0xcad7c6,0xe9d8b1,0xe0e1dc,0xd4b8a9,0xadc3bc,0xd3c8a7]
const roof=[0xaaa9a1,0x989389,0xc1c3c2,0xa3a29f,0xc0b6aa,0x9d9b91,0x868583]
const colorTag=v=>/^#[0-9a-f]{6}$/i.test(v)?parseInt(v.slice(1),16):({white:0xeeeeee,silver:0xc0c0c0,brown:0x94624c,red:0xc44835,grey:0x8a8b89,green:0x6a9e69,beige:0xd9c9aa,blue:0x286ba1,black:0x292929}[v])
export function paint(id,x,z,height,style,rand){
  const custom=finish[id]||(id>=295407457&&id<=295407522?[0xcca89c,0x9b8e87,1,'渣打银行大厦']:null)
  const [wall,top,material,cap]=colors[id]||[]
  const glass=material==='glass'||material==='mirror'||(!material&&(style===1||style===0&&height>58||height>160&&style!==2))
  const mode=custom?.[2]||(glass?2:1)
  const pick=xs=>xs[Math.floor(rand()*xs.length)]
  let facade=custom?.[0]||pick(glass?z>740?tst:x<-700?wanChai:central:style===3?stone:home)
  if(material==='brick')facade=0xba876f
  if(material==='concrete')facade=0xd2ccc5
  const value=colorTag(wall)
  const topColor=colorTag(top)||custom?.[1]||(cap==='metal'?0x9fb1bd:pick(roof))
  const seed=(id===42293714?202:mode===1&&(custom||style===3||style===1)?110:1)+rand()*61
  return {color:value??facade,roof:topColor,seed,mode,label:custom?.[3],origin:value!=null?'OSM 外墙色':custom?'单栋配色':material?'按 OSM 材质配色':'分区配色'}
}

export const byBuilding=new Map()
for(const [id,x,z,label,type] of shops){
  if(!byBuilding.has(id))byBuilding.set(id,[])
  byBuilding.get(id).push({x,z,label,type})
}
const palette=[
  ['#063e42','#ffefb9'],['#981b22','#fff6da'],['#0a3155','#f8fafb'],['#151a22','#f5e2af'],
  ['#ffc551','#511f26'],['#ecede7','#253038'],['#157a7b','#fffbea'],['#243034','#e8eef2'],
  ['#9c1516','#ffffff'],['#fffff3','#be1610'],['#104476','#fff9e2'],['#131611','#ffae29'],
  ['#eeeae1','#171917'],['#14509e','#ffffff'],['#202224','#f8f6f0'],['#222640','#ffd237']
]
export function atlas(){
  const canvas=document.createElement('canvas'),slots=new Map()
  canvas.width=4096;canvas.height=4096
  const g=canvas.getContext('2d')
  const tex=new T.CanvasTexture(canvas);tex.anisotropy=4
  function write(title,style=3,second=''){
    const key=title+style+second
    if(slots.has(key))return slots.get(key)
    if(slots.size>=1024)return -1
    const id=slots.size;slots.set(key,id)
    const [back,ink]=palette[style%palette.length]
    const x=(id%16)*256,y=(63-Math.floor(id/16))*64
    g.save();g.translate(x,y);g.fillStyle=back;g.fillRect(0,0,256,64)
    g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle'
    g.font=(style===3?'500 ':'700 ')+(second?'29':'39')+'px "PingFang HK","Heiti TC",Arial,sans-serif'
    if(style===12){
      g.strokeStyle='#171917';g.lineWidth=3.8;g.strokeRect(4,4,248,56)
      g.font='700 20px Arial';g.fillText(title,128,20,230)
      g.font='700 21px "PingFang HK"';g.fillText(second,128,45,212);second=''
    }else if(style===13){
      g.strokeStyle='#fff';g.lineWidth=2.5;g.strokeRect(3,3,250,58)
      g.fillStyle='#db1e37';g.beginPath();g.ellipse(134,32,38,24,0,0,Math.PI*2);g.fill()
      g.strokeStyle='#fff';g.lineWidth=3.1
      g.beginPath();g.moveTo(134,13);g.lineTo(134,51)
      for(let j of [-1,1]){
        g.moveTo(120,32+14*j);g.bezierCurveTo(120,32+1*j,148,32+1*j,148,32+14*j)
        g.moveTo(120,32-14*j);g.bezierCurveTo(120,32-1*j,148,32-1*j,148,32-14*j)
      }
      g.stroke();g.fillStyle='#fff';g.font='700 39px Arial';g.fillText('➜',207,30,43)
      g.beginPath();g.arc(48,15,5.5,0,Math.PI*2);g.fill()
      g.lineCap='round';g.lineWidth=5;g.beginPath();g.moveTo(39,33);g.lineTo(47,24);g.lineTo(55,27);g.lineTo(61,34);g.moveTo(48,25);g.lineTo(45,38);g.lineTo(38,50);g.moveTo(45,36);g.lineTo(55,41);g.lineTo(57,50);g.stroke()
    }else if(style===14){
      g.font='500 37px Georgia';g.fillText(title,128,35,243)
    }else if(style===10){
      const gr=g.createLinearGradient(3,0,230,64)
      gr.addColorStop(0,'#c72642');gr.addColorStop(.27,'#9b3575');gr.addColorStop(1,'#005485')
      g.fillStyle=gr;g.fillRect(0,0,256,64)
      for(let i=0;i<30;i++){g.fillStyle='rgba(166,221,247,.34)';g.fillRect(i*9,27+17*Math.cos(i),6,41)}
      g.font='700 31px "PingFang HK"';g.fillStyle='#fff';g.fillText(title,128,33,237)
    }else g.fillText(title,128,second?21:34,235)
    if(second){g.font='600 16px Arial';g.fillText(second,128,47,223)}
    g.restore();tex.needsUpdate=true
    return id
  }
  function sign(bat,a,b,height,text,style=3,sub=''){
    const id=write(text,style,sub)
    if(id<0)return
    bat.face(a,b,[b[0],b[1]+height,b[2]],[a[0],a[1]+height,a[2]],0x161c28,5,id,[[0,0],[1,0],[1,1],[0,1]])
  }
  return {tex,sign,slots}
}
