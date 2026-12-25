import * as T from 'three'
import {film,occlusion} from './optics.js'
import {screenVert,glowFrag} from './shaders.js'

// A depth atlas is updated only when sunlight or the framing changes.
export function lighting(renderer,scene,sky,sea,U){
  const shadowSize=innerWidth<760?1536:3072
  const map=new T.WebGLRenderTarget(shadowSize,shadowSize,{format:T.RedFormat})
  map.depthTexture=new T.DepthTexture(shadowSize,shadowSize,T.UnsignedIntType)
  const depth=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide})
  // Nearby foliage needs the same cutout in the shadow atlas as in the colour pass.
  const cutout=new T.ShaderMaterial({
    colorWrite:false,side:T.DoubleSide,uniforms:{foliage:U.foliage},
    vertexShader:`attribute vec2 kind; varying vec3 leaf;
      void main(){
        leaf=vec3(uv,kind.x);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`uniform sampler2D foliage; varying vec3 leaf;
      void main(){
        if(abs(leaf.z-9.)<.5 && texture2D(foliage,leaf.xy).a<.42)discard;
        gl_FragColor=vec4(0.);
      }`
  })
  const sun=new T.OrthographicCamera(-1,1,1,-1,5,10000)
  const matrix=new T.Matrix4()
  Object.assign(U,{shade:{value:map.depthTexture},sunVP:{value:matrix},bias:{value:.0002}})
  const focus=new T.Vector3()
  return function refresh(index){
    const close=index===4||index===5||index===6
    const radius=close?135:index===3?3550:2350
    focus.set(...(index===4?[237,18,-506]:index===5?[1490,488,-1082]:index===6?[1207,407,-1556]:[20,116,index===2?1850:120]))
    sun.position.copy(focus).addScaledVector(U.lightDir.value,4200)
    sun.left=sun.bottom=-radius;sun.top=sun.right=radius
    sun.lookAt(focus);sun.updateProjectionMatrix();sun.updateMatrixWorld()
    matrix.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse)
    U.bias.value=radius/shadowSize*.00032;U.shade.value=null
    sky.visible=sea.visible=false
    scene.overrideMaterial=close?cutout:depth
    renderer.setRenderTarget(map);renderer.render(scene,sun);renderer.setRenderTarget(null)
    scene.overrideMaterial=null;sky.visible=sea.visible=true;U.shade.value=map.depthTexture
  }
}
export function pipeline(renderer,compose,U,camera){
  const mobile=matchMedia('(pointer:coarse)').matches
  const hdr=renderer.extensions.has('EXT_color_buffer_float')&&!mobile
  const format={type:hdr?T.HalfFloatType:T.UnsignedByteType}
  const main=new T.WebGLRenderTarget(1,1,{...format,samples:0})
  main.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
  const occlusionPass=new T.WebGLRenderTarget(1,1,{...format,depthBuffer:false})
  const temp=new T.WebGLRenderTarget(1,1,{...format,depthBuffer:false})
  const glow=temp.clone()
  const ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const pass=new T.Mesh(new T.PlaneGeometry(2,2))
  pass.frustumCulled=false
  const uniforms={...U,pixel:{value:new T.Vector2()},
    occlusionPass:{value:occlusionPass.texture},depthBuffer:{value:main.depthTexture},clipPlanes:{value:new T.Vector2()},tanHalf:{value:new T.Vector2()},src:{value:main.texture},glow:{value:glow.texture},strength:{value:1},extract:{value:1},stepDir:{value:new T.Vector2()}}
  const material=fragmentShader=>new T.ShaderMaterial({vertexShader:screenVert,fragmentShader,uniforms,depthTest:false,depthWrite:false})
  const blur=material(glowFrag),finish=material(film),contact=material(occlusion)
  if(mobile)contact.defines.REDUCED=1
  return function draw(res,strength,refresh,street){
    const {x:w,y:h}=res
    main.setSize(w,h)
    const x=Math.ceil(w/4),y=Math.ceil(h/4)
    temp.setSize(x,y);glow.setSize(x,y)
    compose(main,refresh,street)
    occlusionPass.setSize(Math.ceil(w/(mobile?3:2)),Math.ceil(h/(mobile?3:2)))
    const angle=Math.tan(camera.fov*Math.PI/360)
    uniforms.tanHalf.value.set(camera.aspect*angle,angle)
    uniforms.clipPlanes.value.set(camera.near,camera.far)
    uniforms.pixel.value.set(1/w,1/h)
    pass.material=contact;renderer.setRenderTarget(occlusionPass);renderer.render(pass,ortho)
    pass.material=blur;uniforms.src.value=main.texture;uniforms.extract.value=1
    uniforms.stepDir.value.set(1/x,0);renderer.setRenderTarget(temp);renderer.render(pass,ortho)
    uniforms.src.value=temp.texture;uniforms.extract.value=0
    uniforms.stepDir.value.set(0,1/y);renderer.setRenderTarget(glow);renderer.render(pass,ortho)
    pass.material=finish;uniforms.src.value=main.texture;uniforms.strength.value=strength
    renderer.setRenderTarget(null);renderer.render(pass,ortho)
  }
}

// Render static streets only after the view or light changes. Preserve per-pixel
// depth so hulls, windows and water still occlude moving objects correctly.
export function layered(renderer,scene,cam,mirror,water,ref,U){
  const mobile=matchMedia('(pointer:coarse)').matches
  const make=msaa=>{
    const target=new T.WebGLRenderTarget(1,1,{
      type:msaa&&renderer.extensions.has('EXT_color_buffer_float')&&!mobile?T.HalfFloatType:T.UnsignedByteType,
      samples:msaa&&!mobile?2:0,
      depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)
    })
    target.texture.minFilter=target.texture.magFilter=T.NearestFilter
    return target
  }
  const back=make(true),reverse=make(false)
  const copy=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{source:{value:null},z:{value:null}},vertexShader:screenVert,
    fragmentShader:`varying vec2 vUv;uniform sampler2D source,z;
      void main(){gl_FragColor=texture2D(source,vUv);gl_FragDepth=texture2D(z,vUv).r;}`,
    depthFunc:T.AlwaysDepth
  }))
  const ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
  function pass(camera,dest,cache,refresh){
    if(refresh){
      camera.layers.set(0)
      cache.setSize(dest.width,dest.height)
      renderer.setRenderTarget(cache);renderer.render(scene,camera)
    }
    renderer.setRenderTarget(dest)
    copy.material.uniforms.source.value=cache.texture
    copy.material.uniforms.z.value=cache.depthTexture
    renderer.render(copy,ortho)
    camera.layers.set(1)
    renderer.autoClear=false;renderer.render(scene,camera);renderer.autoClear=true
    camera.layers.set(0)
  }
  return (dest,refresh,street)=>{
    if(street){
      const moving=U.showTraffic.value;U.showTraffic.value=0
      water.visible=false
      pass(cam,dest,back,refresh)
      U.showTraffic.value=moving;water.visible=true
      return
    }
    U.mirror.value=1;water.visible=false
    pass(mirror,ref,reverse,refresh)
    U.mirror.value=0;water.visible=true
    pass(cam,dest,back,refresh)
  }
}
