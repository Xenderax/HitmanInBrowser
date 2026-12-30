// detailed dumpsters, crates, gadgets, plants and soft contact shadows
function dPart(geo,c,x,h,y,parent=xg,metal=.25,glow){
  const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:c,roughness:.48,metalness:metal,emissive:glow||'#000',envMapIntensity:.5}));
  m.position.set(x,h,y);m.castShadow=m.receiveShadow=true;parent.add(m);return m;
}
const dBx=(w,h,d)=>new THREE.BoxGeometry(w,h,d),dCyl=(a,b,h,s)=>new THREE.CylinderGeometry(a,b,h,s),dOrb=r=>new THREE.SphereGeometry(r);
function dumpster(x,y){
  dPart(dBx(50,28,32),'#2f6b4a',x,19,y);dPart(dBx(55,4,37),'#21503a',x,34,y);
  for(const s of[-1,1]){dPart(dBx(26,3,37),'#14191b',x+s*13.5,38,y).rotation.x=-.1;dPart(dBx(4,4,26),'#9aa3a6',x+s*28,26,y,xg,.8);}
  for(const dx of[-19,-7,7,19])dPart(dBx(3,22,35),'#285d40',x+dx,18,y);
  for(const dx of[-19,19])for(const dy of[-13,13])dPart(dCyl(4.5,4.5,4),'#111',x+dx,4.5,y+dy).rotation.x=Math.PI/2;
  dPart(dBx(16,9,1),'#e8c34a',x,22,y+18);
}
function dPlant(x,y){
  dPart(dCyl(9,6,16),'#8a4b32',x,8,y);dPart(dCyl(10,10,3),'#a35c3f',x,16,y);
  for(let i=0;i<16;i++){
    const a=i*2.4,leaf=dPart(dOrb(6),i%2?'#2f7d46':'#3f9a55',x+Math.cos(a)*(3+i%4*2.5),22+i*1.4,y+Math.sin(a)*(3+i%4*2.5),xg,0);
    leaf.scale.set(1.5,.28,.7);leaf.rotation.set(0,-a,.5);
  }
}
const setup3=setup;
setup=()=>{
  setup3();
  const used=[];
  for(let i=0;i<10;i++){
    const p=spot(24,24,16,i%2);if(!p)break;
    const r=[p[0],p[1],130,130];used.push(r);bins.push(r);dPlant(p[0]+12,p[1]+12);
  }
  bins=bins.filter(b=>!used.includes(b));
  for(const c of crates2){
    for(const s of[-9,9]){dPart(dBx(3,23,27),'#c9b26a',s,0,0,c.m,.7);}
    dPart(dBx(7,7,3),'#e8d48a',0,2,14,c.m,.9,'#3a2d00');
  }
};
const use1=use;
use=()=>{
  const n=out.length;use1();if(out.length==n)return;
  const o=out[out.length-1],g=o.m;
  if(o.k==0){
    g.material.visible=false;g.children.forEach(c=>c.visible=false);
    dPart(dOrb(8),'#ffd21f',0,0,0,g,.05).scale.set(1.2,.8,1);dPart(dOrb(5),'#ffd21f',6,9,0,g,.05);
    dPart(dCyl(.5,2.5,6),'#ff7a1a',12,8,0,g).rotation.z=-Math.PI/2;
    for(const s of[-3,3])dPart(dOrb(1),'#111',9,11,s,g);
  }else if(o.k==1){
    dPart(new THREE.TorusGeometry(5,1.2,10,24,Math.PI),'#222',0,7,0,g,.6);
    for(const s of[-8,8])dPart(dBx(3,4,2),'#d8b95a',s,3,6,g,.9);
    dPart(dBx(27,2,11),'#2a1a10',0,0,0,g);
  }else if(o.k==2){
    dPart(dCyl(10,12,4),'#3b4044',0,-4,0,g,.7);dPart(dOrb(2.5),'#f33',0,0,0,g,0,'#f00');
  }
};
const shade2=(()=>{
  const c=document.createElement('canvas');c.width=c.height=64;
  const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'#000a');r.addColorStop(1,'#0000');
  g.fillStyle=r;g.fillRect(0,0,64,64);
  return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false});
})(),dDisc=new THREE.PlaneGeometry(34,34);
function dBlob(g){const m=new THREE.Mesh(dDisc,shade2);m.rotation.x=-Math.PI/2;m.position.y=.7;g.add(m);return g;}
const person0=person;person=o=>dBlob(person0(o));
dBlob(pm);
setup();
