// reflective materials, sharper shadows, lamps, anti-aliasing and colour grade
const cache=new WeakMap();
function pbr(){
  scene.traverse(o=>{
    if(o.isDirectionalLight&&o.castShadow&&o.shadow.mapSize.x<4096){o.shadow.mapSize.set(4096,4096);o.shadow.bias=-.0004;o.shadow.map?.dispose();o.shadow.map=null;}
    const m=o.material;if(!o.isMesh||!m||!m.isMeshLambertMaterial)return;
    let s=cache.get(m);
    if(!s){s=new THREE.MeshStandardMaterial({color:m.color,map:m.map,bumpMap:m.map,bumpScale:.5,emissive:m.emissive,side:m.side,transparent:m.transparent,opacity:m.opacity,depthWrite:m.depthWrite,roughness:m.map?.38:.62,metalness:.08,envMapIntensity:.45});s.color=m.color;s.emissive=m.emissive;cache.set(m,s);}
    o.material=s;
  });
}
if(!LQ){
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const es=new THREE.Scene();es.background=new THREE.Color('#6d7590');
  for(const[x,y,z,c]of[[0,5,0,'#fff4e0'],[6,1,2,'#ffb36b'],[-6,2,-3,'#8ab4ff']]){
    const m=new THREE.Mesh(new THREE.BoxGeometry(4,.5,4),new THREE.MeshBasicMaterial({color:c}));m.position.set(x,y,z);es.add(m);
  }
  scene.environment=new THREE.PMREMGenerator(renderer).fromScene(es,.04).texture;
}
const setup2=setup;
setup=()=>{
  setup2();
  for(const fx of[.2,.5,.8])for(const fy of[.3,.7]){
    const x=NX*CS*fx,y=NY*CS*fy,l=new THREE.PointLight('#ffb968',.55,380,2);
    l.position.set(x,68,y);xg.add(l);
    const bulb=prop(x,y,74,9,5,9,'#000');bulb.material.emissive.set('#ffd9a0');bulb.castShadow=false;
  }
};
const grade={uniforms:{tDiffuse:{value:null}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D tDiffuse;varying vec2 v;void main(){vec3 c=texture2D(tDiffuse,v).rgb;c=mix(c,c*c*(3.-2.*c),.35);c=mix(vec3(dot(c,vec3(.299,.587,.114))),c,1.12)*vec3(1.04,1.,.96);c*=1.-.35*pow(length(v-.5)*1.3,2.5);gl_FragColor=vec4(c,1.);}'};
let tick=0;const draw1=draw;
draw=()=>{
  if(!LQ&&tick++%30==0)pbr();
  pm.userData.s??=pm.scale.x;pm.scale.setScalar(P.bin?.001:pm.userData.s);
  draw1();
  if(LQ||!comp)return;
  if(!comp.fx){comp.fx=new THREE.ShaderPass(THREE.FXAAShader);comp.addPass(new THREE.ShaderPass(grade));comp.addPass(comp.fx);}
  const v=renderer.getSize(new THREE.Vector2()),r=renderer.getPixelRatio();
  comp.fx.uniforms.resolution.value.set(1/(v.x*r),1/(v.y*r));
};
setup();
