import * as T from 'three'
import {rng} from './mesh.js'

// Seamless tangent-space normal map with a roughness channel. Mipmaps reduce
// sparkle on distant masonry and on asphalt viewed at grazing angles.
export function detailMap(){
  const n=256,rand=rng(2718),h=Float32Array.from({length:n*n},()=>rand())
  const texels=new Uint8Array(n*n*4)
  const sample=(i,j)=>h[(i&255)+((j&255)<<8)]
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const f=(a,b)=>sample(a,b)+.55*sample(a>>1,b>>1)+.27*sample(a>>3,b>>3)
    const dx=f(x-1,y)-f(x+1,y),dy=f(x,y-1)-f(x,y+1),l=1/Math.hypot(dx,dy,1)
    const i=(y*n+x)*4
    texels.set([127+127*l*dx,127+127*l*dy,127+127*l,255*sample(x,y)],i)
  }
  const map=new T.DataTexture(texels,n,n,T.RGBAFormat)
  map.generateMipmaps=true;map.wrapS=map.wrapT=T.RepeatWrapping
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.anisotropy=4;map.needsUpdate=true
  return map
}

export const physical=`
uniform sampler2D detail;
const float pi=3.14159265;
vec3 fresnelSchlick(float cosine,vec3 f0){
  return f0+(1.-f0)*pow(1.-clamp(cosine,0.,1.),5.);
}
// Cook-Torrance microfacet BRDF with GGX NDF and Smith masking.
vec3 surfaceBRDF(vec3 albedo,vec3 Nn,vec3 V,vec3 L,float rough,float metal,float visibility){
  vec3 H=normalize(L+V);
  float NV=max(.01,dot(Nn,V)),NL=max(0.,dot(Nn,L));
  float NH=max(0.,dot(Nn,H));
  vec3 f0=mix(vec3(.04),albedo,metal);
  vec3 F=fresnelSchlick(dot(V,H),f0);
  float a2=rough*rough*rough*rough;
  float denom=NH*NH*(a2-1.)+1.;
  float D=a2/(pi*denom*denom+.00001);
  float k=(rough+1.)*(rough+1.)*.125;
  float G=(NV/(NV*(1.-k)+k))*(NL/(NL*(1.-k)+k));
  vec3 spec=D*G*F/(.0001+4.*NV*NL);
  vec3 diffuse=(1.-F)*(1.-metal)*albedo/pi;
  return (diffuse+spec)*visibility*NL;
}
// Trace an eye ray into the facade's virtual room. Local axes are the pane
// tangent, world up, and inward normal. Adjacent panes can share a partition.
vec3 interior(vec2 bay,vec3 view,vec3 n,float seed,float office,float darkness){
  vec3 tangent=normalize(vec3(n.z,.000001,-n.x));
  vec2 pane=fract(bay);
  vec3 o=vec3(fract(bay.x*.5),pane.y,.0001);
  vec3 d=normalize(vec3(-dot(tangent,view)*.79,-view.y,abs(dot(view,n))*.92));
  vec3 end=mix(vec3(0.),vec3(1.),step(vec3(0.),d));
  vec3 hit=(end-o)/(d+vec3(.00001));
  float dist=min(hit.x,min(hit.y,hit.z));
  vec3 p=clamp(o+max(.0,dist)*d,0.,1.);
  float back=step(hit.z,min(hit.x,hit.y));
  float ceilHit=step(.999,p.y),floorHit=step(p.y,.001);
  float corner=min(min(p.x,1.-p.x),min(p.y,1.-p.y));
  vec3 wall=mix(vec3(.52,.39,.28),vec3(.75,.80,.82),office)*(.72+seed*.43);
  wall*=.83-.26*p.z+.15*back;
  wall*=1.-back*.35*(1.-smoothstep(.0,.084,corner));
  float divider=1.-smoothstep(.016,.023,abs(fract(p.x*3.)-.5));
  wall*=1.-back*divider*.66;
  float frame=back*step(.25,p.x)*step(p.x,.73)*step(.32,p.y)*step(p.y,.76);
  wall*=1.-.39*frame;
  wall=mix(wall,vec3(.146,.136,.114),floorHit);
  float lamp=step(.21,fract(p.z*2.))*step(fract(p.z*2.),.79)*step(abs(p.x-.5),.28);
  wall=mix(wall,vec3(.58+.83*lamp),ceilHit);
  // A second plane gives the desk and chair parallax independent of the rear wall.
  vec3 q=o+d*(.42/max(d.z,.0001));
  if(dist*d.z>.42 && q.x>.13 && q.x<.88){
    if(q.y<.245)wall*=.33;
    if(abs(q.y-.245)<.021)wall*=.11;
    if(abs(q.x-.59)<.105&&abs(q.y-.357)<.073)wall=mix(vec3(.03),vec3(.21,.31,.47),seed);
  }
  float slat=step(.73,seed)*step(.46,pane.y)*step(.47,fract(pane.y*18.));
  wall=mix(wall,vec3(.32,.31,.285),slat);
  return wall*(1.-.51*darkness);
}
`


// Neighbouring depths contribute only contact occlusion and local light spill.
export const occlusion=`
varying vec2 vUv;
uniform sampler2D depthBuffer,src;
uniform vec2 clipPlanes,tanHalf;
float depthAt(vec2 uv){
  float depth=texture2D(depthBuffer,uv).x;
  return clipPlanes.x/(1.-depth*(1.-clipPlanes.x/clipPlanes.y));
}
vec3 reconstruct(vec2 uv,float z){
  return vec3(tanHalf*(uv*2.-1.),-1.)*z;
}
float contactAO(vec3 p,float z,float dither,out vec3 spill){
  spill=vec3(0.);
  vec3 dx=dFdx(p),dy=dFdy(p);
  // Take derivatives before branching. Beyond the falloff neither AO nor spill contributes.
  if(z>=1350.)return 1.;
  vec3 surface=cross(dx,dy);
  vec3 n=surface/max(1.e-9,length(surface));
  float radius=clamp(.026*z,.72,21.);
  vec2 reach=clamp(.5*radius/(tanHalf*z),vec2(.002),vec2(.052));
  float angle=6.2831853*dither;
  vec2 dir=vec2(cos(angle),sin(angle));
  float occ=0.;
  #ifdef REDUCED
    const int count=5;
  #else
    const int count=10;
  #endif
  for(int i=0;i<count;i++){
    float fraction=(float(i)+.63)/float(count);
    vec2 sampleUV=clamp(vUv+dir*reach*(fraction*fraction+.083),vec2(.001),vec2(.999));
    vec3 diff=reconstruct(sampleUV,depthAt(sampleUV))-p;
    float lengthD=length(diff);
    float angleTerm=dot(n,diff)/max(.0001,lengthD);
    float separation=1.-smoothstep(.025*radius,radius,lengthD);
    float weight=max(0.,angleTerm-.092)*separation;
    occ+=weight;
    #ifndef REDUCED
      vec3 bounced=texture2D(src,sampleUV).rgb;
      spill+=bounced*bounced*weight*.023;
    #endif
    dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
  }
  return clamp(1.-occ*(2.67/float(count)),.54,1.);
}
void main(){
  float z=depthAt(vUv);
  vec3 p=reconstruct(vUv,z);
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  vec3 spill;
  float ao=contactAO(p,z,jitter,spill);
  float proximity=1.-smoothstep(200.,1350.,z);
  gl_FragColor=vec4(min(spill,vec3(.042))*proximity,mix(1.,ao,proximity));
}
`
export const film=`
varying vec2 vUv;
uniform sampler2D src,glow,occlusionPass;
uniform float strength,dusk,night;
uniform vec2 pixel;
vec3 acesFit(vec3 x){
  return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);
}
void main(){
  vec3 c=texture2D(src,vUv).rgb;
  vec4 occluded=texture2D(occlusionPass,vUv)*.40;
  occluded+=texture2D(occlusionPass,vUv+pixel*vec2(.94,.94))*.15;
  occluded+=texture2D(occlusionPass,vUv-pixel*vec2(.94,.94))*.15;
  occluded+=texture2D(occlusionPass,vUv+pixel*vec2(-.94,.94))*.15;
  occluded+=texture2D(occlusionPass,vUv+pixel*vec2(.94,-.94))*.15;
  c=c*occluded.a+occluded.rgb;
  vec3 b=texture2D(glow,vUv).rgb;
  c+=b*strength;
  c*=1.058-.167*pow(length(vUv-.5)*1.45,2.);
  vec3 linear=pow(max(vec3(.0),c),vec3(2.2));
  vec3 rolloff=pow(acesFit(linear*(.945+.15*dusk)),vec3(1./2.2));
  c=mix(c/(1.+.08*c),rolloff,.47+.49*smoothstep(.69,1.25,max(c.x,max(c.y,c.z))));
  c+=.011*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5);
  gl_FragColor=vec4(c,1.);
}`
