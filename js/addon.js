MOOD.push(MOOD[0]);
LV.push({ti:'Glasshouse',sub:'Hotel reception, 1 target',d:'Victor Sable works the room. His office and the security wing are staff only.',
w:[[440,20,16,170],[440,260,16,140],[20,400,200,16],[300,400,156,16],[920,20,16,170],[920,260,16,140],[920,400,460,16],[920,560,16,180],[920,810,16,170],[920,560,180,16],[1180,560,200,16],[580,420,40,40],[800,420,40,40],[580,580,40,40],[800,580,40,40]],
c:[[100,100],[1000,100],[500,900]],ex:[80,880],st:[120,900],z:[[20,20,420,380,1],[936,20,444,380,2],[936,576,444,404,2]],
dr:[[920,190,16,70,1],[920,740,16,70,0]],sf:[[1320,80]],it:[['wrench',200,200],['bottle',700,160],['knife',350,120]],pr:[],
t:[['Victor Sable',[[720,160,8],[1150,760,8],[650,760,5]],[]]],
n:[['guard',[[860,200],[860,800],[420,800]],52,{key:1}],['guard',[[1050,850],[1300,650]],48],['guard',[[1050,300],[1300,300]],48,{enf:1}],['staff',[[200,200],[300,300]],40],['staff',[[320,150],[600,300],[550,750]],42],
['civ',[[550,200],[700,500]],34],['civ',[[650,300],[780,850]],36],['civ',[[500,600],[850,200]],34],['civ',[[700,700],[500,500]],36]],
tr:[[1150,700,1150,760,60,1.2,60,'Chandelier drop']],po:[[720,160,'cocktail']],hz:[],rf:[80,80]});
// one extra accident spot on every target's route
const ACC=['Loose balcony rail','Faulty floor lamp','Toppled statue','Tampered heater','Collapsing bookshelf','Gas leak','Overloaded speaker','Snapped cable','Exploding grill','Open trapdoor','Falling stage light','Rigged wine rack'];
let an=0;for(const l of LV)for(const t of l.t)for(const[x,y]of t[1].slice(0,2)){const m=ACC[an++%ACC.length];l.hz.push([x-20,y-20,40,40,m]);METH.push(m);}
const GAD=[['Explosive duck',2,'#ffd21f'],['Homing briefcase',1,'#5a3a22'],['Proximity mine',2,'#c33'],['Noisemaker',3,'#39c'],['Flashbang',2,'#ddd'],['Lethal dart',3,'#7d3'],['Sedative dart',4,'#a7f']];
METH.push(...GAD.map(g=>g[0]),'Drop takedown');
const xg=new THREE.Group();scene.add(xg);
let inv,sel=0,out=[],pipes=[];
function prop(x,y,z,w,h,d,c){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c}));m.position.set(x,z,y);m.castShadow=true;xg.add(m);return m;}
function setup(){
  inv=GAD.map(g=>g[1]);out=[];P.up=0;while(xg.children.length)xg.remove(xg.children[0]);
  pipes=LV[cur].w.filter(w=>Math.max(w[2],w[3])>90).map(w=>[w[0]+8,w[1]+8]);
  for(const[x,y]of pipes)prop(x,y,40,22,80,22,'#8d99a0');
  for(const h of LV[cur].hz)prop(h[0]+h[2]/2,h[1]+h[3]/2,1,26,2,26,'#e8a33a');
}
const onLedge=(x,y)=>onFloor(x,y);
const inWall=(x,y)=>LV[cur].w.concat(BD).some(w=>x>w[0]-14&&x<w[0]+w[2]+14&&y>w[1]-14&&y<w[1]+w[3]+14);
function climb(){
  if(!P.up){
    if(P.drag)return toast('Drop the body first');
    const p=pipes.find(p=>Math.hypot(p[0]-P.x,p[1]-P.y)<60);
    if(!p)return toast('Stand next to a grey pipe to climb');
    P.up=1;P.x=p[0];P.y=p[1];return toast('Upstairs. E: hatch, crate or takedown. J: drop down');
  }
  if(!pipes.some(p=>Math.hypot(p[0]-P.x,p[1]-P.y)<60))return toast('Use the stairs or a pipe');
  for(const r of[30,45,60])for(const da of[0,1.57,-1.57,3.14]){
    const x=P.x+Math.cos(cy+da)*r,y=P.y+Math.sin(cy+da)*r;
    if(hit({x,y}))continue;
    P.x=x;P.y=y;P.up=0;
    const v=npcs.find(n=>alive(n)&&Math.hypot(n.x-x,n.y-y)<55);
    if(v){v.type=='target'?slay(v,'Drop takedown'):v.st='down';}
    return;
  }
}
function use(){
  if(!inv[sel])return toast('None left');
  inv[sel]--;const name=GAD[sel][0],c=Math.cos(cy),s=Math.sin(cy);
  if(sel>4){
    const v=npcs.filter(n=>alive(n)&&see({x:P.x,y:P.y,a:cy},n,320,.12)).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];
    if(v)sel==5?slay(v,name):v.st='down';
    return toast(v?name+' hit':name+' missed');
  }
  if(sel==4){for(const n of npcs)if(alive(n)&&n.type!='target'&&Math.hypot(n.x-P.x,n.y-P.y)<130)n.st='down';hear(P.x,P.y,300,5);return toast('Flashbang!');}
  const o={k:sel,x:P.x+c*30,y:P.y+s*30};
  o.m=prop(o.x,o.y,8,sel==1?26:14,14,sel==1?10:14,GAD[sel][2]);
  if(!sel)prop(0,0,0,8,8,8,'#f80').position.set(5,10,0),o.m.add(xg.children.pop());
  out.push(o);toast(name+(sel==0?' placed. K detonates':sel==3?' placed. K to sound it':' deployed'));
}
const gone=o=>{xg.remove(o.m);out.splice(out.indexOf(o),1);};
function trigger(){
  for(const o of[...out]){
    if(o.k==0){gone(o);boom(o.x,o.y,100,500,GAD[0][0]);}
    else if(o.k==3)hear(o.x,o.y,380,9);
  }
}
let bag;
function inventory(){
  if(!bag){bag=document.createElement('div');bag.style.cssText='position:fixed;right:16px;top:70px;z-index:40;background:#0b1117ee;color:#fff;padding:14px 18px;font:14px sans-serif;display:none;white-space:pre;line-height:1.7';document.body.appendChild(bag);}
  bag.style.display=bag.style.display=='none'?'block':'none';
}
function listing(){
  if(bag&&bag.style.display!='none')bag.textContent=`INVENTORY\nWeapons: silenced pistol, knives, rifle if owned (X swaps)\nHeld: ${P.item?ITM[P.item].n:'nothing'}\nKeycard: ${P.key?'yes':'no'}\n\n`+GAD.map((g,i)=>`${i==sel?'▶':' '} ${i+1}  ${g[0]} × ${inv[i]}`).join('\n')+'\n\nT use   K detonate';
}
addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();if(state!='play'||e.repeat)return;
  if(k>='1'&&k<='7'){sel=k-1;toast(GAD[sel][0]+' × '+inv[sel]);}
  if(k=='t')use();if(k=='k')trigger();if(k=='j')climb();if(k=='i')inventory();
});
let witnessing=0;const wit0=wit;wit=v=>{witnessing=1;wit0(v);witnessing=0;};
const see0=see;
see=(n,t,r,f)=>{
  if(t===P&&((P.up&&stairH(P.x,P.y)>30)||(!witnessing&&n.st!='alert'&&!P.armed&&!P.drag&&!P.ill&&!(P.item&&ITM[P.item].vis)&&zone(P.x,P.y)<=lvl(effD())&&npcs.filter(m=>m.type=='civ'&&alive(m)&&Math.hypot(m.x-P.x,m.y-P.y)<70).length>2)))return false;
  return see0(n,t,r,f);
};
const reset0=reset;reset=(...a)=>{reset0(...a);setup();};
const update0=update;
update=dt=>{
  const x=P.x,y=P.y;update0(dt);
  if(P.up){
    const f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),r=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),c=Math.cos(cy),s=Math.sin(cy);
    P.x=x;P.y=y;const nx=x+(f*c-r*s)*70*dt,ny=y+(f*s+r*c)*70*dt;
    if(onLedge(nx,y))P.x=nx;if(onLedge(P.x,ny))P.y=ny;
  }
  for(const o of[...out]){
    if(o.k==1){
      const t=npcs.find(n=>n.type=='target'&&alive(n));if(!t)continue;
      const dx=t.x-o.x,dy=t.y-o.y,d=Math.hypot(dx,dy);
      if(d<20){slay(t,GAD[1][0]);gone(o);}else{o.x+=dx/d*170*dt;o.y+=dy/d*170*dt;o.m.position.set(o.x,45,o.y);o.m.rotation.y+=dt*6;}
    }else if(o.k==2&&npcs.some(n=>alive(n)&&Math.hypot(n.x-o.x,n.y-o.y)<35)){gone(o);boom(o.x,o.y,90,500,GAD[2][0]);}
  }
  // alarm: crowd runs, spare guards shield targets until the others lose you
  const hot=npcs.some(n=>!n.bg&&alive(n)&&n.type=='guard'&&n.st=='alert');
  for(const n of npcs)if(!hot||!alive(n)){if(n.bg){n.bg=0;n.st=alive(n)?'patrol':n.st;}}
  if(!hot)return;
  for(const n of npcs)if(alive(n)&&(n.type=='civ'||n.type=='staff')&&Math.hypot(n.x-P.x,n.y-P.y)<420){n.st='flee';n.tm=4;}
  for(const t of npcs.filter(n=>n.type=='target'&&alive(n))){
    t.st='flee';t.tm=2;
    const free=npcs.filter(n=>n.type=='guard'&&alive(n)&&!n.bg&&n.st!='alert').sort((a,b)=>Math.hypot(a.x-t.x,a.y-t.y)-Math.hypot(b.x-t.x,b.y-t.y));
    let have=npcs.filter(n=>n.bg===t).length;
    while(have<2&&free.length){free.shift().bg=t;have++;}
    npcs.filter(n=>n.bg===t&&alive(n)).forEach((g,i)=>{
      g.st='bg';g.sus=0;
      const dx=t.x+(i?22:-22)-g.x,dy=t.y+14-g.y,d=Math.hypot(dx,dy);
      if(d>8){g.a=Math.atan2(dy,dx);mv(g,dx/d*120*dt,dy/d*120*dt);}
    });
  }
};
let comp,size='';
draw=()=>{
  try{drawScene();}catch(e){showErr(e);}
  const h=P.up?stairH(P.x,P.y):0;pm.position.y=h;camera.position.y+=h*.875;
  listing();
  const v=renderer.getSize(new THREE.Vector2());
  if(!comp||size!=v.x+'x'+v.y){
    size=v.x+'x'+v.y;comp=new THREE.EffectComposer(renderer);
    comp.addPass(new THREE.RenderPass(scene,camera));comp.addPass(new THREE.UnrealBloomPass(v,.4,.5,.82));
  }
  comp.render();
};
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
reset();menu();
