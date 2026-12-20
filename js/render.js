/* 3D graphics: lighting, shadows, character models, level building, minimap, HUD drawing */
const DC={suit:'#2b2d35',guard:'#27407a',staff:'#b88a2a',civ:'#7b7f86',target:'#6a2a52'},FC=['#2a2622','#1c2329','#2b2830'],WN=['Silverballer','Throwing knives','Sniper rifle'];
let cy=-.8,cp=.65,lvG,nm=[],cn=[],pm,gunM,aim,trM=[],poM=[],rfM,exG,wat=[],intro=0,shk=0,stats={shots:0,alerts:0},muted=0,mapT=0,lastMu=0,AC=null,MX=null;
const fxG=new THREE.Group(),cl=v=>Math.max(.12,Math.min(1.15,v));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
scene.add(fxG);scene.background=new THREE.Color('#0a0d14');scene.fog=new THREE.Fog('#0a0d14',350,1000);
scene.add(new THREE.AmbientLight(0x9aa0b4,.6));
const sun=new THREE.DirectionalLight(0xdde4ff,.6);sun.position.set(1100,800,950);sun.target.position.set(700,0,500);scene.add(sun,sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);{const c=sun.shadow.camera;c.left=-900;c.right=900;c.top=700;c.bottom=-700;c.near=100;c.far=2600;c.updateProjectionMatrix()}
const MB=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{})),bx=(w,h,d,c)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),MB(c));q.castShadow=q.receiveShadow=true;return q};
const tc=document.createElement('canvas');tc.width=tc.height=64;{const q=tc.getContext('2d');q.fillStyle='#fff';q.fillRect(0,0,64,64);q.fillStyle='#e2e2e2';q.fillRect(0,0,32,32);q.fillRect(32,32,32,32)}
const TX=new THREE.CanvasTexture(tc);TX.wrapS=TX.wrapT=THREE.RepeatWrapping;TX.repeat.set(WW/50,WH/50);
function bark(n,s_){n.bk={u:T+2.4,s:s_}}
function person(o){const gp=new THREE.Group(),b=new THREE.Group(),m=MB('#888'),pa=MB(o.pant||'#1a1b1f'),sk=MB('#d9b99b');
const me=(g_,mat,x,y,z)=>{const q=new THREE.Mesh(g_,mat);q.position.set(x,y,z);q.castShadow=true;return q};
const leg=z=>{const p=new THREE.Group();p.position.set(0,16,z);p.add(me(new THREE.CylinderGeometry(3.2,2.8,16,8),pa,0,-8,0));return p};
const arm=z=>{const p=new THREE.Group();p.position.set(0,34,z);p.add(me(new THREE.CylinderGeometry(2.6,2.3,17,8),m,0,-8,0),me(new THREE.SphereGeometry(2.4,6,6),sk,0,-17,0));return p};
const lL=leg(-3.5),lR=leg(3.5),aL=arm(-9.5),aR=arm(9.5);
b.add(me(new THREE.BoxGeometry(9,20,15),m,0,26,0),lL,lR,aL,aR,me(new THREE.SphereGeometry(5.5,12,10),sk,0,43,0),me(new THREE.BoxGeometry(3,3,3),sk,5.2,43,0));
if(o.hair)b.add(me(new THREE.SphereGeometry(5.8,12,8,0,6.3,0,1.6),MB(o.hair),0,43.5,0));
if(o.hat)b.add(me(new THREE.CylinderGeometry(5.6,6,4,10),MB(o.hat),0,48,0));
if(o.tie)b.add(me(new THREE.BoxGeometry(.6,14,5),MB('#e8e8e8'),4.6,28,0),me(new THREE.BoxGeometry(.8,12,2),MB('#c8202a'),5.1,27,0));
gp.add(b);gp.userData={m,b,lL,lR,aL,aR,ph:0,px:0,py:0,init:0};return gp}
function anim(gp,x,y,armed){const u=gp.userData;if(!u.init){u.init=1;u.px=x;u.py=y}const d=Math.hypot(x-u.px,y-u.py);u.px=x;u.py=y;u.ph+=d*.16;const w=Math.sin(u.ph)*Math.min(1,d/1.2)*.8;
u.lL.rotation.z=w;u.lR.rotation.z=-w;u.aL.rotation.z=-w;u.aR.rotation.z=armed?1.5:w}
function mkCone(){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(54),3));const ix=[];for(let i=1;i<17;i++)ix.push(0,i,i+1);geo.setIndex(ix);
const c=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false}));c.frustumCulled=false;return c}
function build(){
if(lvG){scene.remove(lvG);lvG.traverse(o=>{o.geometry&&o.geometry.dispose()})}
lvG=new THREE.Group();scene.add(lvG);wat=[];$('bk').innerHTML='';
const flr=new THREE.Mesh(new THREE.PlaneGeometry(WW,WH),MB(FC[cur],{map:TX}));flr.rotation.x=-Math.PI/2;flr.position.set(WW/2,0,WH/2);flr.receiveShadow=true;lvG.add(flr);
const flat=(x,y,w,h,c,op,yy)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x+w/2,yy,y+h/2);lvG.add(m);return m};
lv.z.forEach(z=>flat(z[0],z[1],z[2],z[3],z[4]>1?'#c02828':'#c8a030',z[4]>1?.22:.09,.4));
hz.forEach(h=>{const m=flat(h[0],h[1],h[2],h[3],/Drowned/.test(h[4])?'#1a5a8c':/Fell/.test(h[4])?'#06060a':'#e0561a',.9,.6);if(/Drowned/.test(h[4]))wat.push(m)});
walls.forEach(r=>{const m=bx(r[2],80,r[3],'#3b4048');m.position.set(r[0]+r[2]/2,40,r[1]+r[3]/2);lvG.add(m);const c=bx(r[2]+2,3,r[3]+2,'#1c2026');c.position.set(r[0]+r[2]/2,81,r[1]+r[3]/2);lvG.add(c)});
crates.forEach(c=>{const m=bx(32,28,32,'#6a4c2e');m.position.set(c[0],14,c[1]);lvG.add(m)});
const lamp=(x,z_,col,it,ds)=>{const L=new THREE.PointLight(col,it,ds);L.position.set(x,70,z_);lvG.add(L);const q=new THREE.Mesh(new THREE.SphereGeometry(4,8,6),new THREE.MeshBasicMaterial({color:col}));q.position.copy(L.position);lvG.add(q)};
lv.z.forEach(z=>lamp(z[0]+z[2]/2,z[1]+z[3]/2,z[4]>1?0xff7a55:0xffc880,.9,460));lamp(lv.st[0]+60,lv.st[1]-60,0x88aaff,.5,320);
exG=new THREE.Group();const er=new THREE.Mesh(new THREE.TorusGeometry(34,2,8,32),new THREE.MeshBasicMaterial({color:'#3fae6a'}));er.rotation.x=Math.PI/2;er.position.y=2;
const eb=new THREE.Mesh(new THREE.CylinderGeometry(32,32,160,20,1,true),new THREE.MeshBasicMaterial({color:'#3fae6a',transparent:true,opacity:.12,side:THREE.DoubleSide,depthWrite:false}));eb.position.y=80;exG.add(er,eb);exG.position.set(EX[0],0,EX[1]);lvG.add(exG);
const el=new THREE.PointLight(0x3fae6a,.8,220);el.position.set(EX[0],40,EX[1]);lvG.add(el);
trM=traps.map(t=>{let m;if(t.sx){m=bx(10,16,6,'#e8b53a');m.position.set(t.sx,8,t.sy)}else{m=new THREE.Mesh(new THREE.CylinderGeometry(9,9,24,12),MB('#d2541f'));m.castShadow=true;m.position.set(t.ix,12,t.iy)}lvG.add(m);
let q=null;if(t.sx){q=new THREE.Mesh(new THREE.OctahedronGeometry(9),MB('#caa24a'));q.position.set(t.ix,78,t.iy);lvG.add(q)}return[m,q]});
poM=pois.map(p=>{const m=new THREE.Mesh(new THREE.SphereGeometry(6,10,8),MB('#58c46a',{emissive:'#1d5a2a'}));m.position.set(p.x,10,p.y);lvG.add(m);return m});
rfM=null;if(rf){rfM=bx(26,4,5,'#9aa3ad');rfM.position.set(rf.x,4,rf.y);lvG.add(rfM)}
nm=npcs.map((n,i)=>{const g_=person({tie:n.type=='target',hat:n.type=='guard'?'#1c2a4a':0,hair:n.type=='guard'?0:n.type=='target'?'#bbb':['#3a2a1a','#222','#8a6a3a','#b0b0b0'][i%4],pant:n.type=='civ'?'#2a2d38':'#1a1b1f'}),u=g_.userData;lvG.add(g_);
u.ring=new THREE.Mesh(new THREE.RingGeometry(12,15,20),new THREE.MeshBasicMaterial({color:n.type=='target'?'#ff3a44':n.type=='guard'?'#5b8cff':n.type=='staff'?'#e8b53a':'#aaa',depthTest:false,transparent:true}));u.ring.rotation.x=-Math.PI/2;u.ring.position.y=2;u.ring.renderOrder=9;g_.add(u.ring);
u.sp=new THREE.Mesh(new THREE.SphereGeometry(4,8,6),new THREE.MeshBasicMaterial({color:'#e8b53a'}));u.sp.position.y=64;g_.add(u.sp);
u.k=null;if(n.type=='target'){u.k=new THREE.Mesh(new THREE.ConeGeometry(5,11,8),MB('#ff3a44',{emissive:'#a01018'}));u.k.rotation.x=Math.PI;u.k.position.y=78;g_.add(u.k)}
u.div=document.createElement('div');u.div.className='bk';$('bk').appendChild(u.div);return g_});
cn=npcs.map(()=>{const c=mkCone();lvG.add(c);return c});
pm=person({tie:1});lvG.add(pm);gunM=bx(2,10,2,'#222');gunM.position.set(0,-22,0);pm.userData.aR.add(gunM);
aim=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(1,0,0)]),new THREE.LineBasicMaterial({color:'#fff',transparent:true,opacity:.35}));aim.frustumCulled=false;lvG.add(aim)}
function mmDraw(ins){const c=$('mm'),q=c.getContext('2d'),k=c.width/WW;q.fillStyle='rgba(8,9,11,.82)';q.fillRect(0,0,c.width,c.height);
lv.z.forEach(z=>{q.fillStyle=z[4]>1?'rgba(200,40,40,.3)':'rgba(200,160,50,.12)';q.fillRect(z[0]*k,z[1]*k,z[2]*k,z[3]*k)});
hz.forEach(h=>{q.fillStyle='rgba(60,130,200,.55)';q.fillRect(h[0]*k,h[1]*k,h[2]*k,h[3]*k)});
q.fillStyle='#6b727c';walls.forEach(r=>q.fillRect(r[0]*k,r[1]*k,Math.max(2,r[2]*k),Math.max(2,r[3]*k)));
const dot=(x,y,col,r_)=>{q.fillStyle=col;q.beginPath();q.arc(x*k,y*k,r_,0,7);q.fill()};
dot(EX[0],EX[1],'#3fae6a',5);
if(mapT){traps.forEach(t=>{if(!t.used){if(t.sx)dot(t.sx,t.sy,'#e8b53a',4);else dot(t.ix,t.iy,'#d2541f',4)}});pois.forEach(p=>{if(!p.on)dot(p.x,p.y,'#58c46a',4)});if(rf&&!P.rf)dot(rf.x,rf.y,'#9aa3ad',4)}
npcs.forEach(n=>{if(n.hid||!(ins||mapT&&dist(n,P)<500||los(P.x,P.y,n.x,n.y)&&dist(n,P)<480))return;dot(n.x,n.y,!alive(n)?'#555':n.type=='target'?'#ff3a44':n.type=='guard'?'#5b8cff':n.type=='staff'?'#e8b53a':'#aaa',n.type=='target'?4:3)});
q.save();q.translate(P.x*k,P.y*k);q.rotate(P.a);q.fillStyle='#fff';q.beginPath();q.moveTo(7,0);q.lineTo(-5,-4);q.lineTo(-5,4);q.fill();q.restore()}
function draw(){
const ins=keys.q||seeT,cs=Math.cos(cy),sn=Math.sin(cy),rx=-sn,ry=cs,hd=135*Math.cos(cp),al=Math.max(30,Math.min(hd,ray(P.x,P.y,cy+Math.PI,hd+14)-14)),k=intro>0?Math.pow(Math.min(1,intro/3),2.2):0;
let cx=P.x-cs*al+rx*16,cyy=42+135*Math.sin(cp)*al/hd,cz=P.y-sn*al+ry*16,lx_=P.x+cs*90+rx*16,lz_=P.y+sn*90+ry*16;
cx+=(WW/2-cx)*k;cz+=(WH/2+380-cz)*k;cyy+=(820-cyy)*k;lx_+=(WW/2-lx_)*k;lz_+=(WH/2-lz_)*k;
const sh=shk*shk*5;camera.position.set(cx+(Math.random()-.5)*sh,cyy+(Math.random()-.5)*sh,cz+(Math.random()-.5)*sh);camera.lookAt(lx_,36*(1-k),lz_);
camera.fov+=((keys.shift||runT?68:62)-camera.fov)*.1;camera.updateProjectionMatrix();
const v3=new THREE.Vector3();
npcs.forEach((n,i)=>{const gp=nm[i],u=gp.userData,dead=!alive(n),vis=ins||los(P.x,P.y,n.x,n.y)&&dist(n,P)<620;gp.visible=!n.hid&&vis;
gp.position.set(n.x,0,n.y);gp.rotation.y=-n.a;anim(gp,n.x,n.y,0);u.b.rotation.z=dead?Math.PI/2:0;u.b.position.y=dead?8:0;
u.m.color.set(dead&&n.strip?'#cfc8bc':DC[n.type]);u.ring.visible=!!ins&&!n.hid;u.sp.visible=!dead&&n.sus>.02;u.sp.scale.setScalar(.5+n.sus);u.sp.material.color.set(n.sus>.7?'#c8202a':'#e8b53a');if(u.k)u.k.visible=!dead;
const c=cn[i];c.visible=!dead&&gp.visible;
if(c.visible){const rg=n.type=='guard'?250:200,ps=c.geometry.attributes.position;ps.setXYZ(0,n.x,1.5,n.y);
for(let j=0;j<=16;j++){const a=n.a-.75+j*.09375,d=ray(n.x,n.y,a,rg);ps.setXYZ(j+1,n.x+Math.cos(a)*d,1.5,n.y+Math.sin(a)*d)}ps.needsUpdate=true;
c.material.color.set(n.st=='alert'?'#c8202a':n.sus>.1?'#ffbe28':'#ffffff');c.material.opacity=n.st=='alert'?.28:n.sus>.1?.24:.09}
if(n.bk&&T<n.bk.u&&gp.visible){v3.set(n.x,68,n.y).project(camera);if(v3.z<1){u.div.style.display='block';u.div.textContent=n.bk.s;u.div.style.left=(v3.x*.5+.5)*W+'px';u.div.style.top=(-v3.y*.5+.5)*H+'px'}else u.div.style.display='none'}else u.div.style.display='none'});
pm.position.set(P.x,0,P.y);pm.rotation.y=-P.a;pm.userData.m.color.set(DC[P.dis]);anim(pm,P.x,P.y,P.armed>0);gunM.visible=P.armed>0;
aim.position.set(P.x,3,P.y);aim.rotation.y=-P.a;aim.scale.x=70;aim.visible=intro<=0;
traps.forEach((t,i)=>{trM[i][0].visible=!t.used;if(trM[i][1])trM[i][1].visible=!(t.used&&t.t<=0)});
pois.forEach((p,i)=>poM[i].visible=!p.on);if(rfM)rfM.visible=!P.rf;exG.rotation.y=T*.5;wat.forEach(m=>m.material.opacity=.82+Math.sin(T*2)*.08);
while(fxG.children.length){const o=fxG.children[0];fxG.remove(o);o.geometry.dispose()}
fx.forEach(f=>{let o;if(f.k=='s')o=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(f.x,32,f.y),new THREE.Vector3(f.x2,32,f.y2)]),new THREE.LineBasicMaterial({color:f.r?'#ff7a7a':'#ffffff'}));
else{const r=Math.max(4,(.6-f.t)*300);o=new THREE.Mesh(new THREE.RingGeometry(r-3,r,28),new THREE.MeshBasicMaterial({color:'#ffd9a0',transparent:true,opacity:f.t+.2,side:THREE.DoubleSide}));o.rotation.x=-Math.PI/2;o.position.set(f.x,4,f.y)}fxG.add(o)});
const d2=(x,y)=>Math.hypot(x-P.x,y-P.y);let ht='';
if(state=='play'&&intro<=0){traps.forEach(t=>{if(t.sx&&!t.used&&d2(t.sx,t.sy)<60)ht='E: sabotage ('+t.l+')';else if(!t.sx&&!t.used&&d2(t.ix,t.iy)<260)ht='Shoot the barrel to blow it up'});
pois.forEach(p=>{if(!p.on&&d2(p.x,p.y)<60)ht='E: poison the '+p.n});
if(rf&&!P.rf&&d2(rf.x,rf.y)<60)ht='E: take the sniper rifle';
const nn=near(npcs.filter(alive),40);if(nn){const h=hz.find(q=>inR(nn.x,nn.y,[q[0]-22,q[1]-22,q[2]+44,q[3]+44]));ht='E: '+(nn.type=='target'?(h?h[4]:ad(nn.a,P.a)<1.1?'garrote '+nn.name:'neck snap '+nn.name):'knock out')}}
$('hint').textContent=ht;const pl=state=='play';$('xh').style.display=pl&&intro<=0?'block':'none';$('fl').style.opacity=flash;
if(joy){$('jy').style.display=$('jk').style.display='block';$('jy').style.left=joy.x+'px';$('jy').style.top=joy.y+'px';$('jk').style.left=joy.x+joy.dx*50+'px';$('jk').style.top=joy.y+joy.dy*50+'px'}else $('jy').style.display=$('jk').style.display='none';
const li=intro>0&&state=='play';$('lbt').style.transform=li?'none':'translateY(-100%)';$('lbb').style.transform=li?'none':'translateY(100%)';
if($('tt').dataset.l!=cur){$('tt').dataset.l=cur;$('tt').innerHTML=lv.ti.toUpperCase()+'<i>'+lv.sub+'</i>'}$('tt').style.opacity=li&&intro>.5?1:0;
$('mm').className=mapT?'big':'';$('mm').style.display=pl?'block':'none';if(pl)mmDraw(ins);
const hot=npcs.some(n=>n.st=='alert'),z=zone(P.x,P.y),tr=z>lvl(P.dis),susM=npcs.reduce((m,n)=>alive(n)?Math.max(m,n.sus):m,0),
stt=hot?['SPOTTED','#ff5560']:tr?['TRESPASSING','#e8b53a']:susM>.2?['SUSPICIOUS','#e8b53a']:['UNDETECTED','#6ac98a'];
$('hud').style.display=$('eq').style.display=pl?'block':'none';
$('hud').innerHTML='<div class="pn"><b>TARGETS</b><br>'+tg().map(n=>n.st=='dead'?'<s>'+n.name+'</s> '+n.how:n.name).join('<br>')+'</div><div id="hp"><div id="hpf" style="width:'+Math.max(0,P.hp/P.mhp*100)+'%"></div></div>';
$('eq').innerHTML='<div class="pn"><b>'+WN[P.w]+'</b> '+P.am[P.w]+'<br>Disguise: '+P.dis+'<br><span style="color:'+stt[1]+'">'+stt[0]+'</span></div>';
$('bR').className=runT?'on':'';$('bS').className=seeT?'on':'';
if(performance.now()-lastMu>300){lastMu=performance.now();musUpd()}
renderer.render(scene,camera)}
function lock(){try{const r=cv.requestPointerLock&&cv.requestPointerLock();r&&r.catch&&r.catch(()=>{})}catch(e){}}
let SV={money:0,rifle:0,kn:0,mag:0,arm:0},shopMsg='',wasLocked=0;try{Object.assign(SV,JSON.parse(localStorage.getItem('sv')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('sv',JSON.stringify(SV))}catch(e){}},$$=n=>'$'+n.toLocaleString();
const BIO={'Viktor Lazarev':'Arms dealer. Hosts the party from the east study.','Irina Vance':'Financier. Walks the west garden by the fountain.','Captain Voss':'Smuggling boss. Works from the warehouse office.','Dmitri Kane':'Dock foreman. Patrols the pier edge.','Lena Roux':'Customs fixer. Oversees cargo in the east yard.','Senator Hale':'Corrupt senator. Takes air on the balcony.','Chef Wren':'Poisoner for hire. Rules the kitchen.','Madame Okafor':'Syndicate head. Swims in the VIP lounge.'};
const SHOP=[['rifle','Sniper rifle','Start every contract with the rifle (6 rounds)',12000,1],['kn','Throwing knives','+3 knives per contract',2000,3],['mag','Spare magazine','+12 pistol rounds per contract',1500,3],['arm','Kevlar vest','+50 health',4000,1]];
