import coating from './coating.glsl'
import {physical} from './optics.js'
// The scene uses display-referred colours with extra headroom for emissive lights.
export const vert=`
attribute vec3 paint;
attribute vec2 kind;
varying vec3 P,N,C;
varying vec2 U,K;
void main(){
  vec4 world=modelMatrix*vec4(position,1.);
  P=world.xyz;N=mat3(modelMatrix)*normal; C=paint; K=kind; U=uv;
  gl_Position=projectionMatrix*viewMatrix*world;
}`
const shared=`
uniform float t,night,dusk,daylight;
uniform vec3 zenith,horizon,sunDir,lightDir;
uniform sampler2D noiseTex;
float sat(float a){return clamp(a,0.,1.);}
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){return texture2D(noiseTex,p/256.).r;}
float fbm(vec2 p){
  return .5*noise(p)+.28*noise(p*2.03)+.145*noise(p*4.09)+.075*noise(p*8.13);
}
vec3 skyAt(vec3 dir){
  float h=max(0.,dir.y);
  vec3 color=mix(horizon,zenith,1.-exp(-h*(4.8+dusk*2.9-daylight*.95)));
  float glow=length((dir-sunDir)*vec3(.75,1.4,.75));
  color+=vec3(1.,.51,.18)*(.38*dusk+.1)*(1.-night)*exp(-glow*3.5);
  color+=vec3(1.7,1.35,.87)*(1.-night)*(exp(-glow*33.)*.9+1.-smoothstep(.011,.0125,length(dir-sunDir)));
  return color;
}
`
export const skyVert=`
varying vec3 ray;
void main(){
  ray=position;
  gl_Position=(projectionMatrix * vec4(mat3(viewMatrix)*position,1.)).xyww;
}`
export const skyFrag=shared+`
varying vec3 ray;
void main(){
  vec3 dir=normalize(ray);
  vec3 color=skyAt(dir);
  vec2 p=dir.xz/(max(.005,dir.y)+.065);
  vec2 wind=vec2(t*.005,0.);
  // Broader, sunlit cloud banks near the daytime horizon.
  p=mix(p,dir.xz*11./(max(.005,dir.y)+.63),daylight);
  float a=fbm(p*mix(vec2(.85,1.9),vec2(1.15),daylight)+wind+fbm(p*1.8)*.68);
  float b=fbm(p*mix(vec2(.32,.46),vec2(.49),daylight)+wind);
  float detail=fbm(p*mix(vec2(4.,19.),vec2(5.7),daylight)+wind*2.3);
  float cloud=smoothstep(.446,.74,a*.76+b*.24)*smoothstep(.009,.09,dir.y)*(.56+.44*dusk);
  cloud*=.66+.47*detail;
  vec3 cColor=mix(vec3(.99,.96,1.),vec3(1.,.52,.44),dusk);
  cColor=mix(cColor,vec3(.18,.23,.43),night);
  float density=a*.62+b*.29+detail*.09;
  float cumulus=smoothstep(.475,.69,density)*smoothstep(.025,.14,dir.y);
  vec3 sunlit=mix(vec3(.774,.849,.924),vec3(1.06,1.043,1.),smoothstep(.48,.67,density));
  color=mix(color,mix(cColor,sunlit,daylight),mix(cloud*(.45+.2*dusk),cumulus*.91,daylight));
  color=mix(color,mix(zenith,vec3(.19,.13,.34),dusk),smoothstep(.66,.89,a)*.49*smoothstep(.015,.18,dir.y));
  vec2 star=dir.xy*730.;
  float starId=hash(floor(star));
  float stars=step(.998,starId)*(1.-smoothstep(.06,.46,length(fract(star)-.5)));
  color+=stars*(night+dusk*.23)*smoothstep(.1,.38,dir.y)*(.56+.23*sin(starId*32768.+t*1.6));
  float moon=length(dir-normalize(vec3(-.373,.32,-1.)));
  color+=vec3(.78,.88,1.)*night*(1.-smoothstep(.012,.013,moon)+.34*exp(-moon*52.));
  gl_FragColor=vec4(color,1.);
}`
export const frag=shared+physical+`
varying vec3 P,N,C;
varying vec2 U,K;
uniform sampler2D atlas,foliage;
uniform vec4 vehicles;
uniform samplerCube localEnv;
uniform float hasEnv;

uniform float showTraffic;
uniform float mirror;
uniform sampler2D shade;
uniform mat4 sunVP;
uniform float bias;
float sunlight(vec3 p){
  vec3 v=(sunVP*vec4(p,1.)).xyz*.5+.5;
  if(max(abs(v.x-.5),abs(v.y-.5))>.499)return .88;
  float val=0.;
  for(int j=0;j<4;j++){
    vec2 off=(vec2(float(j/2),float(j-2*(j/2)))-.5)*.00043;
    val+=step(v.z-bias,texture2D(shade,v.xy+off).r);
  }
  return val*.25;
}
`+coating+`
float band(float p,float gap,float fw){
  float edge=abs(fract(p)-.5);
  return mix(1.-smoothstep(gap-fw*.38,gap+fw*.38+.001,edge),gap*2.,smoothstep(.48,1.5,fw));
}
// Atmospheric perspective in metres, also applied to the reflected skyline.
vec4 aerial(vec3 color,float dist){
  float haze=1.-exp(-dist*(.000041+.000000018*dist));
  return vec4(mix(color,vec3(.631,.754,.87),haze*daylight),1.);
}
void main(){
  if(mirror>.5 && P.y<-.05)discard;
  vec3 view=normalize(cameraPosition-P);
  float dist=length(cameraPosition-P);
  vec3 n=normalize(N);
  if(dot(n,view)<0.) n=-n;
  // Leaves and terrain have no specular coating or room shading.
  if(K.x>8.5 && K.x<9.5){
    vec4 tree=texture2D(foliage,U);
    if(tree.a<.42)discard;
    float sh=sunlight(P+n*bias*5600.);
    float light=sat(dot(n,lightDir))*sh;
    vec3 leaves=tree.rgb/max(tree.a,.57)*C/vec3(.36,.475,.282);
    vec3 color=leaves*(.58+.32*U.y+.19*sh+.23*daylight*light);
    color*=mix(vec3(1.),vec3(.21,.284,.316),sat(night+dusk*.54));
    gl_FragColor=aerial(color,dist);
    return;
  }
  bool metal=K.x>9.5&&K.x<10.5;
  bool pavement=K.x>6.5&&K.x<8.5;
  bool facade=K.x>.5&&K.x<2.5;
  vec2 coord=abs(n.y)>.72?P.xz:U;
  vec4 bump=texture2D(detail,coord*(pavement?.22:.326));
  vec3 tangent=normalize(cross(n,abs(n.y)>.72?vec3(0.,0.,1.):vec3(0.,1.,0.)));
  float micro=(pavement?.142:metal?.017:facade?.006:K.x>10.5&&K.x<13.5?.0017:.042)*(1.-smoothstep(45.,240.,dist));
  n=normalize(n+micro*(tangent*(bump.x*2.-1.)+cross(n,tangent)*(bump.y*2.-1.)));
  vec3 r=reflect(-view,n);
  float side=.5+.5*dot(n,normalize(vec3(.82,.7,.25)));
  float sh=sunlight(P+n*bias*5600.);
  float light=sat(dot(n,lightDir))*sh;
  if(K.x>3.5 && K.x<4.5){
    float g=fbm(P.xz/37.+P.y*.013);
    g+=.085*(noise(P.xz*.82)-.5);
    g+=.12*(noise(P.xz*5.)-.5);
    vec3 color=mix(vec3(.055,.134,.138),vec3(.243,.349,.246),g)*(.65+.24*light+.14*n.y);
    vec3 slope=mix(vec3(.173,.273,.172),vec3(.492,.553,.256),smoothstep(.17,.913,g));
    color=mix(color,slope*(.67+.31*light+.11*n.y),daylight);
    color*=.82+.29*noise(P.xz*.176)+.11*noise(P.xz*1.48);
    color=mix(color,vec3(.119,.162,.128)+g*.078,dusk*.84);
    color=mix(color,vec3(.022,.049,.056)+g*.037,night);
    color*=.64+.36*sh;
    color+=.055*(1.-daylight)*smoothstep(100.,630.,P.y)*vec3(.38,.66,.61);
    gl_FragColor=aerial(color,dist);
    return;
  }
  float s=K.y;
  float power=.17+.83*sat(night+dusk*.9);
  vec3 ambient=mix(vec3(.548,.61,.676),vec3(.295,.334,.529),dusk);
  ambient+=daylight*vec3(.149,.153,.142);
  vec3 base=C*(ambient*(.72+.21*side+.17*sh)+vec3(.61,.558,.46)*light+
                vec3(.14,.126,.09)*max(n.y,0.))*mix(vec3(1.),vec3(.96,.68,.64),dusk);
  base=mix(base,base*vec3(.16,.24,.41),night);
  vec3 L=lightDir;
  float wetness=pavement?smoothstep(.42,.8,noise(P.xz*.37))*(.14+.72*power):0.;
  float rough=clamp((metal?.26:pavement?.58-.36*wetness:facade?.35:.73)+.19*(bump.a-.5),.095,.93);
  float metallic=metal?.86:facade?.18:.012;
  vec3 albedo=pow(max(C,vec3(.001)),vec3(2.2));
  vec3 F=fresnelSchlick(abs(dot(view,n)),mix(vec3(.04),albedo,metallic));
  vec3 radiance=surfaceBRDF(albedo,n,view,L,rough,metallic,sh)*vec3(2.85,2.63,2.36);
  vec3 diffuse=albedo*(1.-metallic)*(.183+.086*max(n.y,0.)+.105*sh);
  vec3 indirect=pow(max(skyAt(r),vec3(0.)),vec3(2.2))*F*(1.-rough)*(.18+.36*sh);
  vec3 pbr=pow(min(vec3(3.5),diffuse+radiance+indirect),vec3(1./2.2));
  pbr*=mix(vec3(1.),vec3(.66,.49,.54),dusk);
  pbr*=mix(vec3(1.),vec3(.19,.248,.36),night);
  base=mix(base,pbr,metal?.89:pavement?.58:.4);
  base+=daylight*C*(.082-.155*light);
  vec3 color=base;
  float street=max(0.,1.-dist/158.);
  vec2 road=mat2(.9635,-.2678,.2678,.9635)*(P.xz-vec2(222.,-511.34));
  float pools=0.;
  if(street>0. && abs(road.y)<26.&&abs(road.x)<100.){
    float d=length(vec2(mod(road.x+70.,24.)-12.,abs(road.y)-6.75));
    pools=exp(-.066*d*d)*.43+exp(-.019*d*d)*.26;
    float lightA=length(vec2((road.x-vehicles.x+7.)*.34,road.y-1.31));
    float lightB=length(vec2((road.x-vehicles.z+5.2)*.39,road.y-5.26));
    pools+=showTraffic*.9*exp(-min(lightA,lightB)*1.6);
    pools+=.54*exp(-abs(road.y-11.5)*.42)*smoothstep(21.,32.,road.x);
  }
  if(K.x>.5 && K.x<2.5){
    // Procedural curtain walls. Office bays are clustered by room and storey.
    bool special=K.x>1.5;
    bool roundWindow=s>180.;
    bool stone=s>100.&&s<180.;
    bool home=!special&&!stone&&!roundWindow;
    float seed=fract(s*.731);
    float stripe=fract(s*.143);
    vec2 bay=U/vec2(special?1.44+seed*.76:2.16+1.1*seed,special?3.82+.37*stripe:3.03+.36*stripe);
    if(roundWindow)bay=U/vec2(2.52,3.36);
    vec2 fw=fwidth(bay);
    vec2 cell=floor(bay);
    float room=hash(vec2(floor((cell.x+floor(s))/3.),cell.y+s));
    float row=hash(vec2(s,cell.y+2.43));
    float pane=hash(cell+s);
    float occupied=hash(vec2(s,cell.y));
    float intensity=smoothstep(.471,.61,.42*room+.17*pane+.41*occupied+seed*.13-.081);
    intensity*=mix(.31,1.19,smoothstep(.14,.76,hash(vec2(s,19.))));
    if(abs(s-14.71)<.001){
      intensity=smoothstep(.41,.57,.41*room+.19*pane+.4*row)*.675;
      intensity+=.128*step(.426,row);
    }
    if(s>3.74&&s<4.02)intensity*=.26;
    intensity*=.24+.76*hash(vec2(cell.x*.04+s,cell.y));
    float glass=band(bay.x,special?.453:home?.355:.289,fw.x)*band(bay.y,special?.422:home?.298:.34,fw.y);
    if(roundWindow)glass=1.-smoothstep(.298-fw.x*.32,.31+fw.x*.32,length((fract(bay)-.5)*vec2(1.,1.23)));
    float casing=band(bay.x*2.,.471,fw.x*2.);
    if(!roundWindow)glass*=casing;
    float bands=band(bay.y,.435,fw.y);
    float fresnel=fresnelSchlick(abs(dot(n,view)),vec3(.042)).x;
    float glassRoughness=.094+.064*seed+.029*pane;
    vec3 highlight=surfaceBRDF(vec3(.018,.024,.028),n,view,L,glassRoughness,.03,sh);
    vec3 reflectDir=normalize(r+vec3(.02*(pane-.5),P.y*.00072-.045,0.));
    vec3 env=skyAt(reflectDir);
    float gleam=pow(sat(dot(reflectDir,sunDir)),22.);
    float glassSky=smoothstep(.0,.3,reflectDir.y+.037*sin(r.x*14.)+.025*noise(r.xz*100.)+.012*pane);
    float deep=texture2D(noiseTex,vec2(r.x*.18,r.y*.18)).x;
    vec3 block=mix(C*vec3(.135,.21,.27),C*vec3(.51,.548,.59),noise(vec2(floor(r.x*53.),floor(r.z*64.))));
    vec3 wall=mix(block,env*mix(vec3(.61,.74,.83),C,.65),glassSky*.88+.08);
    wall+=mix(C*.093,C*.195,sh)+vec3(.1,.124,.165)*fresnel;
    wall*=.67+.27*side+.22*deep;
    // Skylight reflected in the upper storeys, warmer direct light on the sunward face.
    float skyView=smoothstep(-.23,.45,reflectDir.y);
    wall=mix(wall,env*vec3(.59,.74,.847),daylight*(.068+.19*skyView));
    wall+=daylight*light*vec3(.115,.102,.08);
    wall+=gleam*vec3(.84,.51,.3)*(.43*dusk+.07);
    wall=mix(wall,vec3(.012,.032,.066)+C*.096+env*.09,night);
    if(hasEnv>.5&&dist<130.)wall=mix(wall,textureCube(localEnv,reflectDir).rgb*vec3(.75,.85,.88),.37);
    wall*=.72+.21*hash(vec2(cell.x,s))+.17*row;
    vec3 spandrel=special?mix(base,wall,.43):base;
    if(home){
      float stripeX=step(.84,hash(vec2(floor(bay.x*.46),s)));
      spandrel*=1.-.31*stripeX;
      spandrel+=.048*noise(P.xy*12.)-.024;
      spandrel*=.87+.13*band(bay.y,.46,fw.y);
    }
    wall+=min(vec3(.88),highlight)*(.97-night*.84);
    color=mix(spandrel,wall,glass);
    // Alternating sunlit and recessed reveals, sized in facade units.
    float dayKey=(1.-night)*(1.-dusk);
    float uShade=smoothstep(.078,.19,fract(bay.x));
    float vShade=1.-smoothstep(.75,.91,fract(bay.y));
    float nearBay=1.-smoothstep(.18,.87,max(fw.x,fw.y));
    color*=1.-dayKey*nearBay*(1.-uShade*vShade)*(home?.29:.129);
    color+=dayKey*glass*.064*vec3(.87,.955,.963)*sh;
    // Silver-blue mullions catch sunlight across the upper levels of Two IFC.
    if(abs(s-14.71)<.002){
      color+=dayKey*(vec3(.121,.164,.171)+vec3(.074,.086,.078)*side);
      color+=dayKey*vec3(.085,.076,.076)*(1.-band(U.y/4.18,.42,fw.y));
    }
    if(roundWindow)color=mix(color,vec3(.868,.86,.805)*(.753+sh*.22)*(1.-glass*.84),dayKey*.875);
    float sill=1.-band(bay.y,.482,fw.y);
    color+=base*sill*.27;
    if(home&&street>.0){
      vec2 st=fract(bay);
      float ac=step(.39,room)*step(.58,st.x)*step(st.x,.884)*step(.08,st.y)*step(st.y,.245);
      color=mix(color,vec3(.59,.57,.53)*(.8+.2*step(.6,fract(st.y*44.)))*(.79-.58*night),ac);
    }
    float office=step(.41,fract(s*.487));
    float warm=sat(seed*.65+room*.42+row*.49-.23);
    vec3 neon=mix(vec3(.38,.79,1.13),vec3(1.29,.73,.29),warm);
    neon=mix(neon,vec3(1.1,1.,.78),row*.49);
    float lamp=(.3+1.07*room)*intensity*(.68+.32*office);
    vec2 layer=fract(bay);
    float ceiling=smoothstep(.52,.83,layer.y);
    float blind=step(.67,pane)*smoothstep(.24,.3,layer.y)*.62;
    lamp*=.78+.32*ceiling-blind;
    vec3 rooms=vec3(1.);
    float proximity=1.-smoothstep(.035,.247,max(fw.x,fw.y));
    if(proximity>.002){
      vec3 look=interior(bay,view,n,pane,office,night*.36);
      float transmitted=(1.-fresnel)*glass*proximity;
      color=mix(color,look*(.43+.17*sh-.31*power),transmitted*.50);
      rooms=mix(rooms,look*1.655,proximity);
    }
    lamp=mix(lamp,.047+.079*seed,smoothstep(.84,2.62,fw.x));
    vec3 tone=mix(neon,mix(vec3(.8,.926,1.088),vec3(1.31,.91,.571),step(.52,seed)),.51);
    color+=rooms*glass*tone*lamp*pow(power,2.)*(special?1.25:1.08);
    color*=.82+.18*sh;
    color+=street*(.95-night*.75)*(.099*C+.056*sh);
    if(special){
      float fin=1.-band(U.x/4.5,.455,fwidth(U.x/4.5));
      color+=fin*mix(vec3(.29,.36,.4),C*.78,power)*(.42+.58*side);
    }
    color*=.73+.27*smoothstep(.0,47.,P.y);
  }else if(K.x>2.5 && K.x<3.5){
    color=C*(.28+.28*sh+s*power*power*1.03);
    if(C.g<.3&&C.r>.8&&length(P.xz-vec2(-4.7,.4))<34.)
      color=mix(vec3(.78,.794,.786)*(.82+.32*sh),color,smoothstep(.28,.89,power));
  }else if(K.x>4.5 && K.x<5.5){
    vec2 tile=vec2(mod(floor(s+.1),16.),floor((s+.1)/16.));
    vec4 sign=texture2D(atlas,(tile+mix(vec2(.006,.023),vec2(.994,.977),U))/vec2(16.,64.));
    color=mix(base,sign.rgb*(.67+.464*power),sign.a);
  }else if(K.x>5.5 && K.x<6.5){
    color=C*((.61+.44*power+.16*noise(U*.5))*(.78+.22*abs(n.z)))*(.87+.21*fract(U.y/2.5));
  }else if(K.x>6.5 && K.x<7.5){
    vec2 st=P.xz*vec2(.87,1.78);
    float grout=band(st.x,.485,fwidth(st.x))*band(st.y,.48,fwidth(st.y));
    vec2 pavement=road*vec2(1.92,2.914);
    pavement.x+=.5*mod(floor(pavement.y),2.);
    vec2 seams=fwidth(pavement);
    float joint=band(pavement.x,.491,seams.x)*band(pavement.y,.486,seams.y);
    float variations=hash(floor(pavement))*.16+noise(P.xz*36.)*.128+fbm(P.xz*.36)*.156;
    color=base*(.74+variations)*(.71+.29*joint);
    if(abs(n.y)<.68)color*=.81+.17*grout;
  }else if(K.x>19.5){
    vec2 block=floor(U/vec2(4.5,3.2));
    float lights=smoothstep(.73,.98,hash(block+s));
    lights=mix(lights,.107+.061*hash(vec2(s,21.)),smoothstep(.44,1.41,fwidth(U.x/4.5)));
    color=base*.893+vec3(.97,.74,.58)*power*lights*.55;
    float frontage=.79+.24*hash(vec2(s,441.));
    float stripe=1.-smoothstep(.06,.98,fwidth(U.y/3.3));
    float office=band(U.y/3.3,.275,fwidth(U.y/3.3))*band(U.x/2.35,.4,fwidth(U.x/2.35));
    color*=frontage*(.96-.34*office*stripe);
    color+=vec3(.086,.094,.104)*(1.-night)*(1.-dusk*.8);
    color*=.83+.19*hash(vec2(s,1.354));
  }else if(K.x>18.5){
    float leaf=fbm(P.xz*2.31+P.y*.62)+.135*noise(P.xz*21.4);
    color=base*(.72+leaf*.82);
    color*=.82+.23*sh;
  }else if(K.x>17.5){
    float ripples=noise(P.xz*1.79+vec2(t*.17,t*.32))*.63+noise(P.xz*4.32-vec2(.14*t,.21*t))*.37;
    vec3 tiles=mix(vec3(.052,.252,.284),vec3(.182,.493,.514),ripples);
    color=tiles*(.64+.29*sh+.12*light)*(.98-.69*night);
    color=mix(color,skyAt(r),.048+.35*pow(1.-abs(dot(n,view)),4.));
  }else if(K.x>16.5){
    vec3 room=interior(U/vec2(1.48,2.75),view,n,s,.18,.0);
    float on=smoothstep(.28,.33,s);
    vec3 env=reflectedStreet(r,power);
    color=mix(vec3(.077,.121,.171),env*vec3(.62,.709,.818),.65);
    if(hasEnv>.5)color=mix(color,env*.478,.48);
    color*=.53;
    color+=room*(.081+.72*on*power)*vec3(1.07,.855,.62);
    color*=.74+.26*band(U.x/.827,.481,fwidth(U.x/.827));
  }else if(K.x>13.5){
    if(K.x<14.5){
      float flakes=noise(U*119.)*.166+noise(U*44.)*.084+noise(U*3.)*.042;
      vec2 slab=U/vec2(1.16,.825);
      float joint=band(slab.x,.494,fwidth(slab.x))*band(slab.y,.494,fwidth(slab.y));
      color=base*(.915+flakes+.094*hash(floor(slab)))*(.67+.33*joint);
      color+=.019*F*sh;
    }else if(K.x<15.5){
      vec3 gloss=enamel(r,n,view,power,L,sh,light,side,base);
      color=mix(base,gloss,.37)+vec3(1.,.683,.348)*(.16+.11*power);
    }else{
      vec2 grid=U*vec2(4.,4.);
      float pane=band(grid.x,.447,fwidth(grid.x))*band(grid.y,.442,fwidth(grid.y));
      color=mix(base,enamel(r,n,view,power,L,sh,light,side,base)*vec3(.99,.81,.63),pane);
    }
  }else if(K.x>10.5){
    color=enamel(r,n,view,power,L,sh,light,side,base);
  }else if(metal){
    color+=F*skyAt(r)*.24;
  }else if(K.x>7.5){
    float grain=noise(P.xz*34.)*.08+noise(P.xz*2.)*.14;
    color=base*(.82+grain);
    color*=1.-.43*smoothstep(20.,95.,P.y);
    color+=.048*skyAt(r)*sat(1.-n.y*.55);
  }
  if(K.x<.5||K.x>6.5){
    float bounce=power*power*street;
    color+=vec3(.19,.12,.068)*bounce*max(n.y,.25);
    color+=vec3(1.,.671,.31)*pools*bounce*(.66+.3*noise(P.xz*5.))*max(n.y,.21);
    if(pavement&&street>.01&&abs(road.y)<22.){
      vec2 lightXZ=vec2(mod(road.x+70.,24.)-12.,abs(road.y)-6.77);
      vec3 lampDir=normalize(vec3(-lightXZ.x,7.,-lightXZ.y*sign(road.y)));
      vec3 W=vec3(.9635*lampDir.x-.2678*lampDir.z,lampDir.y,.2678*lampDir.x+.9635*lampDir.z);
      vec3 gleam=surfaceBRDF(albedo,n,view,W,rough,.021,1.);
      color+=sqrt(min(vec3(.42),gleam))*(.115+wetness)*vec3(1.,.73,.43)*pools*power;
      color*=1.-.27*exp(-abs(abs(road.y)-9.12)*3.68);
    }
    if(P.y<5.82&&showTraffic>.5&&abs(road.y)<11.5&&abs(road.x)<85.){
      float ao=1.;
      for(int i=0;i<4;i++){
        vec2 delta=vec2(road.x-vehicles[i],road.y-(i==0?1.31:i==1?-1.31:i==2?5.26:-5.68));
        float d=length(delta/(i<2?vec2(4.68,1.39):i==2?vec2(2.74,1.17):vec2(6.34,1.46)));
        ao*=smoothstep(.64,1.42,d)*.816+.184;
      }
      color*=ao;
    }
  }
  if(abs(P.x-1208.)<39. && abs(P.z+1555.)<17. && P.y>395.){
    float wash=exp(-abs(P.y-416.)*.133);
    if(K.x>13.5||metal)color+=vec3(.225,.12,.29)*power*wash;
    if(K.x>11.5&&K.x<12.5)color+=vec3(.311,.211,.086)*power*(.5+.5*step(.44,fract(P.y/3.378)));
  }
  gl_FragColor=aerial(color,dist);
}`

export const waterVert=`
varying vec3 wp;
void main(){wp=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}
`
export const waterFrag=shared+`
varying vec3 wp;
uniform vec2 res;
uniform sampler2D reflection;
uniform vec3 boats[2];
uniform float showBoats;
void main(){
  vec3 v=normalize(cameraPosition-wp);
  vec2 uv=gl_FragCoord.xy/res;
  uv.y=1.-uv.y;
  float d=length(cameraPosition-wp);
  vec2 p=wp.xz;
  vec2 wind=vec2(t*.35,t*.81);
  float swell=noise(p*vec2(.043,.096)+wind*.45);
  vec2 st=p*vec2(.21,.337)+swell*2.;
  float a=noise(st-wind);
  float b=noise(st*2.+wind*1.21);
  float c=noise(st*vec2(5.,3.)-wind*2.);
  // Suppress subpixel wave bands at distant and grazing angles.
  float span=max(length(dFdx(p)),length(dFdy(p)));
  float shoreView=smoothstep(65.,330.,cameraPosition.y);
  float aa=max(shoreView*.95,smoothstep(4.,42.,span)*.78);
  float waves=(swell-.5)*.28+(a-.5)*.62+(b-.5)*.39+(c-.5)*.21;
  waves*=mix(1.,.189,aa);
  vec2 offset=vec2((a-b)*.012+waves*.014,waves*.33);
  offset*=mix(.13,1.,smoothstep(0.,.135,v.y))*(1.-.89*smoothstep(.1,.31,v.y));
  vec2 sampleAt=vec2(uv.x,abs(uv.y+offset.y))+vec2(offset.x,0.);
  vec3 refl=texture2D(reflection,sampleAt).rgb;
  if(night+dusk>0.){
    vec3 columns=refl*refl;
    for(int i=-3;i<=3;i++){
      if(i==0)continue;
      vec2 p=sampleAt+vec2(.0011*float(i),float(i)*.026*(.36+.64*a));
      vec3 light=texture2D(reflection,p).rgb;
      columns+=light*light;
    }
    refl+=columns*(.086*night+.042*dusk);
  }
  refl=mix(refl,texture2D(reflection,sampleAt+vec2(.001,.011)*(b-.4)).rgb,.28);
  vec3 slope=normalize(vec3((a-b)*.073*(1.-aa),1.,waves*.187));
  float cosAngle=sat(dot(slope,v));
  float fresnel=.02037+.97963*pow(1.-cosAngle,5.);
  vec3 sunReflect=reflect(-v,slope);
  float glint=pow(sat(dot(sunReflect,sunDir)),430.);
  vec3 tint=mix(vec3(.042,.244,.378),vec3(.006,.022,.036),sat(night+dusk*.8));
  vec3 sea=mix(tint,refl*vec3(.94,.976,1.),(.22+.78*fresnel)*(.96+.23*waves)*(.51+.49*sat(night+dusk)));
  vec3 openWater=mix(vec3(.093,.277,.419),vec3(.019,.066,.106),sat(night+dusk*.88));
  openWater*=.81+.34*noise(p*.0036)+.13*(swell-.5);
  sea=mix(sea,openWater,shoreView*.81);
  vec3 harbour=mix(vec3(.113,.324,.406),vec3(.213,.424,.512),fresnel);
  harbour*=.852+.17*swell+.49*waves+.151*noise(p*.019);
  harbour=mix(harbour,refl*vec3(.775,.878,.917),(.08+.47*fresnel)*(1.-.69*shoreView));
  harbour=mix(harbour,vec3(.574,.714,.81),smoothstep(1200.,10900.,d)*.81);
  sea=mix(sea,harbour,daylight);
  sea+=vec3(1.6,1.09,.74)*glint*(1.-night)*smoothstep(.55,.99,refl.r);
  sea+=vec3(.056,.10,.14)*smoothstep(.15,.6,waves);
  float sparkle=pow(sat(1.-abs(sunDir.x+v.x)*2.3),6.)*smoothstep(.33,.59,waves);
  sea+=vec3(1.4,.69,.31)*sparkle*dusk;
  float wake=0.;
  if(showBoats>.5)for(int i=0;i<2;i++){
    vec3 boat=boats[i];
    float a=boat.z;
    vec2 u=mat2(cos(a),sin(a),-sin(a),cos(a))*(wp.xz-boat.xy);
    float l=22.;
    float trail=l-u.x;
    float width=abs(u.y)-max(0.,trail)*.177;
    float foam=exp(-abs(width-.74)*.95)*(1.-smoothstep(25.,l*4.7,trail))*smoothstep(.0,8.,trail);
    foam+=exp(-abs(u.y)*.245)*(1.-smoothstep(l*2.,l*5.,trail))*smoothstep(l*1.52,l*2.08,trail);
    wake+=foam*.81;
  }
  sea+=vec3(.44,.55,.64)*wake*(.17+smoothstep(.26,.75,b*.73+c*.27))*(1.-night*.52);
  gl_FragColor=vec4(sea,1.);
}`
export const screenVert=`
varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
`
export const glowFrag=`
varying vec2 vUv;
uniform sampler2D src;
uniform vec2 stepDir;
uniform float extract;
void main(){
  vec3 sum=vec3(0.);
  for(int i=-5;i<=5;i++){
    vec3 c=texture2D(src,vUv+float(i)*stepDir).rgb;
    if(extract>.5)c*=smoothstep(.64,1.13,max(c.r,max(c.g,c.b)));
    sum+=c*exp(-float(i*i)*.092);
  }
  gl_FragColor=vec4(sum*.174,1.);
}`
