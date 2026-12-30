// animated CC0 models; the code-built ones stay as a fallback if loading fails
const lib={},KEYS='m_Suit m_Swat m_Casual m_Casual2 m_Worker w_Casual w_Formal w_Suit anim p_pistol p_knife p_bottle p_plant p_crate p_couch'.split(' ');
const clips={},V=()=>new THREE.Vector3();
function fit(src,size){
  const o=src.clone(),b=new THREE.Box3().setFromObject(o),d=b.getSize(V()),c=b.getCenter(V());
  o.position.x-=c.x;o.position.y-=b.min.y;o.position.z-=c.z;
  const g=new THREE.Group(),h=new THREE.Group();h.add(o);h.scale.setScalar(size/Math.max(d.x,d.y,d.z));
  if(d.z>d.x)h.rotation.y=Math.PI/2;g.add(h);return g;
}
const person1=person;
person=o=>{
  const g=person1(o),u=g.userData,d=u.dress;
  u.seed=Math.abs(o.seed|0);u.f=o.f;u.kit=o.role=='agent'?'suit':o.role;
  u.dress=k=>{u.kit=k;d(k);};return g;
};
function modelKey(u){
  if(u.kit=='civ'||u.kit=='under'){const l=u.f?['w_Casual','w_Formal','w_Suit']:['m_Casual','m_Casual2'];return l[u.seed%l.length];}
  if(u.kit=='target')return u.f?'w_Formal':'m_Suit';
  return{suit:'m_Suit',guard:'m_Swat',staff:u.f?'w_Suit':'m_Casual2'}[u.kit]||'m_Worker';
}
function skin(gp,u){
  const key=modelKey(u),id=key+u.kit;
  if(u.gl?.id==id)return u.gl;
  if(u.gl)gp.remove(u.gl.root);
  const src=lib[key],root=THREE.SkeletonUtils.clone(src.scene);
  root.scale.setScalar(src.s);root.rotation.order='YXZ';root.rotation.y=Math.PI/2;
  if(u.kit=='target')root.traverse(m=>{if(m.isMesh&&!/skin|hair|eye/i.test(m.material.name)){m.material=m.material.clone();m.material.color.lerp(new THREE.Color('#8c1024'),.6);}});
  gp.add(root);if(u.b)u.b.visible=false;
  return u.gl={id,root,s:src.s,mixer:new THREE.AnimationMixer(root),acts:{},cur:null};
}
const anim1=anim;
anim=(gp,x,y,armed,pose)=>{
  anim1(gp,x,y,armed,pose);
  if(!lib.ready||!gp.userData.kit)return;
  const u=gp.userData,now=performance.now(),dt=Math.min(.1,(now-(u.at||now-16))/1000)||.016;
  const v=Math.hypot(x-(u.px??x),y-(u.py??y))/dt;u.at=now;u.px=x;u.py=y;u.v=(u.v||0)*.8+Math.min(v,200)*.2;
  const m=skin(gp,u),dead=!!u.dead;
  const name=dead?'Idle_Neutral':u.v>85?(armed?'Run_Shoot':'Run'):u.v>6?'Walk':armed?'Idle_Gun_Pointing':pose=='chat'?'Interact':'Idle_Neutral';
  if(m.cur!=name&&clips[name]){
    const a=m.acts[name]??=m.mixer.clipAction(clips[name]);
    a.reset().fadeIn(.2).play();if(m.cur)m.acts[m.cur].fadeOut(.2);m.cur=name;
  }
  m.mixer.update(dead?0:dt);
  m.root.rotation.x=dead?-Math.PI/2:0;m.root.position.y=dead?4:0;
  m.root.scale.y=m.s*(pose=='crouch'?.75:1);
  u.guns??={};for(const g of Object.values(u.guns))g.visible=false;
  const wk=u.wk||'pistol',knife=/knife/i.test(wk);
  const gun=u.guns[wk]??=fit(lib[knife?'p_knife':'p_pistol'].scene,knife?10:/pistol/i.test(wk)?13:30);
  if(!gun.parent)gp.add(gun);
  if(u.seed==99&&u.hk!==P.item){if(u.hm)gp.remove(u.hm);u.hk=P.item;u.hm=P.item?itemMesh(P.item):null;if(u.hm)gp.add(u.hm);}
  gun.visible=!!armed&&!dead;
  if(u.hm)u.hm.visible=!gun.visible&&!dead;
  const show=gun.visible?gun:u.hm,hand=show&&(m.root.getObjectByName('WristR')||m.root.getObjectByName('Wrist.R'));
  if(hand){gp.updateWorldMatrix(true,true);show.position.copy(gp.worldToLocal(hand.getWorldPosition(V())));show.position.x+=4;}
};
const plant0=dPlant;
dPlant=(x,y)=>{if(!lib.ready)return plant0(x,y);const m=fit(lib.p_plant.scene,36);m.position.set(x,0,y);xg.add(m);};
const item0=itemMesh;
itemMesh=k=>{const n={knife:'p_knife',bottle:'p_bottle'}[k];return lib.ready&&n?fit(lib[n].scene,15):item0(k);};
const setup4=setup;
setup=()=>{
  setup4();if(!lib.ready)return;
  for(const c of crates2){
    c.m.material.visible=false;c.m.children.forEach(ch=>ch.visible=false);
    const m=fit(lib.p_crate.scene,28);m.position.y=-13;c.m.add(m);
  }
  for(const[x,y,w,h]of parts)if(w==60&&h==32){
    const block=up3.children.find(o=>o.position.x==x+30&&o.position.z==y+16&&o.position.y==110);
    if(block)block.visible=false;
    const m=fit(lib.p_couch.scene,60);m.position.set(x+30,79,y+16);up3.add(m);
  }
};
const loader=new THREE.GLTFLoader();
Promise.all(KEYS.map(k=>new Promise((ok,no)=>loader.load(`models/${k}.glb`,g=>{lib[k]=g;ok();},undefined,no)))).then(()=>{
  for(const c of lib.anim.animations)clips[c.name.split('|').pop()]=c;
  for(const k of KEYS){
    const g=lib[k];g.scene.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.frustumCulled=false;}});
    if(k[1]!='_'||k[0]=='p')continue;
    g.scene.updateMatrixWorld(true);let top=0;
    g.scene.traverse(b=>{if(b.isBone)top=Math.max(top,b.getWorldPosition(V()).y);});
    g.s=46/top;
  }
  lib.ready=1;
  if(state=='menu')reset();else setup();
}).catch(e=>{console.warn(e);toast('Online models could not load, using built-in ones');});
