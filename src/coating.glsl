// Project a reflected view ray into a procedural street canyon. Glass and
// lacquer share the environment, with different roughness and reflectance.
vec3 reflectedStreet(vec3 r,float power){
  if(hasEnv>.5)return textureCube(localEnv,r).rgb;
  float edge=1./max(.04,max(abs(r.x),abs(r.z)));
  vec3 q=P+edge*26.*r;
  float u=abs(r.x)>abs(r.z)?q.z:q.x;
  vec2 grid=vec2(u*.43,q.y*.265);
  float block=floor(u/31.);
  float tower=43.+hash(vec2(block,47.))*112.;
  float windows=step(.09,fract(grid.x))*step(.17,fract(grid.y));
  float room=hash(floor(grid)+block);
  vec3 shell=mix(vec3(.14,.19,.23),vec3(.52,.55,.55),hash(vec2(block,12.)));
  vec3 glass=mix(vec3(.12,.223,.31),vec3(.42,.522,.618),room);
  vec3 color=mix(shell,glass,windows);
  color*=1.-power*.71;
  color+=windows*vec3(.93,.72,.52)*power*step(.83,room);
  color=mix(color,vec3(.12,.14,.15),1.-smoothstep(.0,3.,q.y));
  return mix(color,skyAt(r),smoothstep(tower-1.,tower+1.,q.y));
}
vec3 enamel(vec3 r,vec3 n,vec3 view,float power,vec3 L,float sh,float light,float side,vec3 base){
  float grazing=pow(1.-sat(dot(n,view)),4.);
  vec3 env=reflectedStreet(r,power);
  vec3 shine=surfaceBRDF(C*C,n,view,L,.185,.25,sh);
  vec3 color;
  if(K.x>11.5){
    color=C*.27*(1.-night*.73)+env*(.57+.32*grazing);
    color=mix(color,C*.37+env*.32+vec3(.059,.094,.128),daylight*.68);
    color+=vec3(.095,.073,.046)*power*smoothstep(.66,.87,fract(P.y*.97));
  }else{
    color=mix(C*(.59+.24*light+.11*side),base,.27)*(1.-power*.33);
    color+=env*(.156+.432*grazing)+min(.53,shine.r)*vec3(1.,.88,.72);
  }
  return color;
}
