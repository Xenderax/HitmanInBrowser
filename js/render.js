/* 3D graphics: lighting, shadows, character models, level building, minimap, HUD drawing */
const DC={suit:'#2b2d35',guard:'#27407a',staff:'#b88a2a',civ:'#7b7f86',target:'#6a2a52'},FC=['#6a5e50','#4f5d69','#625b6c'],WN=['Suppressed pistol','Throwing knives','Sniper rifle'];
let cy=-.8,cp=.65,lvG,nm=[],cn=[],pm,gunM,aim,trM=[],poM=[],rfM,exG,wat=[],doorM=[],safeM=[],itM=[],heldM={},intro=0,shk=0,stats={shots:0,alerts:0},muted=0,mapT=0,lastMu=0,AC=null,MX=null;
const fxG=new THREE.Group(),cl=v=>Math.max(.12,Math.min(1.15,v));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
scene.add(fxG);scene.background=new THREE.Color('#141a26');scene.fog=new THREE.Fog('#141a26',500,2400);
scene.add(new THREE.AmbientLight(0xaab2c8,1));
const sun=new THREE.DirectionalLight(0xfff2e0,.8);sun.position.set(1100,800,950);sun.target.position.set(700,0,500);scene.add(sun,sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);{const c=sun.shadow.camera;c.left=-900;c.right=900;c.top=700;c.bottom=-700;c.near=100;c.far=2600;c.updateProjectionMatrix()}
const MB=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{})),bx=(w,h,d,c)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),MB(c));q.castShadow=q.receiveShadow=true;return q};
const tc=document.createElement('canvas');tc.width=tc.height=64;{const q=tc.getContext('2d');q.fillStyle='#fff';q.fillRect(0,0,64,64);q.fillStyle='#e2e2e2';q.fillRect(0,0,32,32);q.fillRect(32,32,32,32)}
const TX=new THREE.CanvasTexture(tc);TX.wrapS=TX.wrapT=THREE.RepeatWrapping;TX.repeat.set(WW/50,WH/50);
function bark(n,s_){n.bk={u:T+2.4,s:s_}}
function mkCone(){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(54),3));const ix=[];for(let i=1;i<17;i++)ix.push(0,i,i+1);geo.setIndex(ix);
const c=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false}));c.frustumCulled=false;return c}
function build(){
if(lvG){scene.remove(lvG);lvG.traverse(o=>{o.geometry&&o.geometry.dispose()})}
lvG=new THREE.Group();scene.add(lvG);wat=[];$('bk').innerHTML='';
const flr=new THREE.Mesh(new THREE.PlaneGeometry(WW,WH),MB(FC[cur],{map:TX}));flr.rotation.x=-Math.PI/2;flr.position.set(WW/2,0,WH/2);flr.receiveShadow=true;lvG.add(flr);
const flat=(x,y,w,h,c,op,yy)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x+w/2,yy,y+h/2);lvG.add(m);return m};
lv.z.forEach(z=>flat(z[0],z[1],z[2],z[3],z[4]>1?'#c02828':'#c8a030',z[4]>1?.22:.09,.4));
hz.forEach(h=>{const m=flat(h[0],h[1],h[2],h[3],/Drowned/.test(h[4])?'#1a5a8c':/Fell/.test(h[4])?'#06060a':'#e0561a',.9,.6);if(/Drowned/.test(h[4]))wat.push(m)});
walls.forEach(r=>{const m=bx(r[2],80,r[3],'#7d8591');m.position.set(r[0]+r[2]/2,40,r[1]+r[3]/2);lvG.add(m);const c=bx(r[2]+2,3,r[3]+2,'#3a4048');c.position.set(r[0]+r[2]/2,81,r[1]+r[3]/2);lvG.add(c)});
crates.forEach(c=>{const m=bx(32,28,32,'#8f6a40');m.position.set(c[0],14,c[1]);lvG.add(m)});
doorM=doors.map(d=>{const r=d.r,g_=new THREE.Group(),m=bx(r[2],70,r[3],d.lock?'#6a2a2a':'#7a5a38');m.position.y=35;g_.add(m);
const lt=new THREE.Mesh(new THREE.SphereGeometry(2.5,6,5),new THREE.MeshBasicMaterial({color:'#ff3030'}));lt.position.y=76;g_.add(lt);g_.position.set(r[0]+r[2]/2,0,r[1]+r[3]/2);lvG.add(g_);return{g:g_,lt,h:r[2]>r[3]}});
safeM=safes.map(s=>{const g_=new THREE.Group();g_.add(bx(14,16,14,'#555'));const dl=new THREE.Mesh(new THREE.CylinderGeometry(2.5,2.5,1,10),MB('#ccc'));dl.rotation.z=Math.PI/2;dl.position.set(7.5,0,0);g_.add(dl);g_.position.set(s.x,8,s.y);lvG.add(g_);return g_});
props.forEach(p=>{const g_=new THREE.Group(),s_=bx(12,3,28,'#5a4128');s_.position.y=9;const bk_=bx(2,10,28,'#4a3420');bk_.position.set(-5,14,0);const l1=bx(2,9,2,'#2a2a2a'),l2=bx(2,9,2,'#2a2a2a');l1.position.set(0,4.5,-11);l2.position.set(0,4.5,11);g_.add(s_,bk_,l1,l2);g_.position.set(p[0],0,p[1]);g_.rotation.y=-p[3];lvG.add(g_)});
itM=its.map(i=>{const g_=itemMesh(i.k);g_.rotation.z=Math.PI/2;g_.position.set(i.x,3,i.y);lvG.add(g_);return g_});
const lamp=(x,z_,col,it,ds)=>{const L=new THREE.PointLight(col,it,ds);L.position.set(x,70,z_);lvG.add(L);const q=new THREE.Mesh(new THREE.SphereGeometry(4,8,6),new THREE.MeshBasicMaterial({color:col}));q.position.copy(L.position);lvG.add(q)};
lv.z.forEach(z=>lamp(z[0]+z[2]/2,z[1]+z[3]/2,z[4]>1?0xff7a55:0xffc880,.9,460));lamp(lv.st[0]+60,lv.st[1]-60,0x88aaff,.5,320);
exG=new THREE.Group();const er=new THREE.Mesh(new THREE.TorusGeometry(34,2,8,32),new THREE.MeshBasicMaterial({color:'#3fae6a'}));er.rotation.x=Math.PI/2;er.position.y=2;
const eb=new THREE.Mesh(new THREE.CylinderGeometry(32,32,160,20,1,true),new THREE.MeshBasicMaterial({color:'#3fae6a',transparent:true,opacity:.12,side:THREE.DoubleSide,depthWrite:false}));eb.position.y=80;exG.add(er,eb);exG.position.set(EX[0],0,EX[1]);lvG.add(exG);
const el=new THREE.PointLight(0x3fae6a,.8,220);el.position.set(EX[0],40,EX[1]);lvG.add(el);
trM=traps.map(t=>{let m;if(t.sx){m=bx(10,16,6,'#e8b53a');m.position.set(t.sx,8,t.sy)}else{m=new THREE.Mesh(new THREE.CylinderGeometry(9,9,24,12),MB('#d2541f'));m.castShadow=true;m.position.set(t.ix,12,t.iy)}lvG.add(m);
let q=null;if(t.sx){q=new THREE.Mesh(new THREE.OctahedronGeometry(9),MB('#caa24a'));q.position.set(t.ix,78,t.iy);lvG.add(q)}return[m,q]});
poM=pois.map(p=>{const m=new THREE.Mesh(new THREE.SphereGeometry(6,10,8),MB('#58c46a',{emissive:'#1d5a2a'}));m.position.set(p.x,10,p.y);lvG.add(m);return m});
rfM=null;if(rf){rfM=bx(26,4,5,'#9aa3ad');rfM.position.set(rf.x,4,rf.y);lvG.add(rfM)}
nm=npcs.map((n,i)=>{const g_=person({role:n.type,seed:i,f:FEM.includes(n.name)||n.type!='target'&&n.type!='guard'&&i%2==1}),u=g_.userData;lvG.add(g_);
u.ring=new THREE.Mesh(new THREE.RingGeometry(12,15,20),new THREE.MeshBasicMaterial({color:n.type=='target'?'#ff3a44':n.enf?'#ffffff':n.type=='guard'?'#5b8cff':n.type=='staff'?'#e8b53a':'#aaa',depthTest:false,transparent:true}));u.ring.rotation.x=-Math.PI/2;u.ring.position.y=2;u.ring.renderOrder=9;g_.add(u.ring);
u.sp=new THREE.Mesh(new THREE.SphereGeometry(4,8,6),new THREE.MeshBasicMaterial({color:'#e8b53a'}));u.sp.position.y=64;g_.add(u.sp);
u.k=null;if(n.type=='target'){u.k=new THREE.Mesh(new THREE.ConeGeometry(5,11,8),MB('#ff3a44',{emissive:'#a01018'}));u.k.rotation.x=Math.PI;u.k.position.y=78;g_.add(u.k)}
u.div=document.createElement('div');u.div.className='bk';$('bk').appendChild(u.div);return g_});
cn=npcs.map(()=>{const c=mkCone();lvG.add(c);return c});
pm=person({role:'agent',seed:99});lvG.add(pm);heldM={};Object.keys(ITM).forEach(k=>{const m=itemMesh(k);m.visible=false;m.position.y=-1;pm.userData.aR.h.add(m);heldM[k]=m});
aim=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(1,0,0)]),new THREE.LineBasicMaterial({color:'#fff',transparent:true,opacity:.35}));aim.frustumCulled=false;lvG.add(aim)}
function mmDraw(ins){const c=$('mm'),q=c.getContext('2d'),k=c.width/WW;q.fillStyle='rgba(8,9,11,.82)';q.fillRect(0,0,c.width,c.height);
lv.z.forEach(z=>{q.fillStyle=z[4]>1?'rgba(200,40,40,.3)':'rgba(200,160,50,.12)';q.fillRect(z[0]*k,z[1]*k,z[2]*k,z[3]*k)});
hz.forEach(h=>{q.fillStyle='rgba(60,130,200,.55)';q.fillRect(h[0]*k,h[1]*k,h[2]*k,h[3]*k)});
q.fillStyle='#6b727c';walls.forEach(r=>q.fillRect(r[0]*k,r[1]*k,Math.max(2,r[2]*k),Math.max(2,r[3]*k)));
doors.forEach(d=>{q.fillStyle=d.lock&&!d.unl?'#c8202a':'#c8a030';q.fillRect(d.r[0]*k,d.r[1]*k,Math.max(3,d.r[2]*k),Math.max(3,d.r[3]*k))});
const dot=(x,y,col,r_)=>{q.fillStyle=col;q.beginPath();q.arc(x*k,y*k,r_,0,7);q.fill()};
dot(EX[0],EX[1],'#3fae6a',5);
if(mapT){traps.forEach(t=>{if(!t.used){if(t.sx)dot(t.sx,t.sy,'#e8b53a',4);else dot(t.ix,t.iy,'#d2541f',4)}});pois.forEach(p=>{if(!p.on)dot(p.x,p.y,'#58c46a',4)});if(rf&&!P.rf)dot(rf.x,rf.y,'#9aa3ad',4);its.forEach(i=>{if(!i.g)dot(i.x,i.y,'#cfcfcf',3)});safes.forEach(s=>{if(!s.o)dot(s.x,s.y,'#e0e0e0',4)})}
npcs.forEach(n=>{if(n.hid||!(ins||mapT&&dist(n,P)<500||los(P.x,P.y,n.x,n.y)&&dist(n,P)<480))return;dot(n.x,n.y,!alive(n)?'#555':n.type=='target'?'#ff3a44':n.enf?'#ffffff':n.type=='guard'?'#5b8cff':n.type=='staff'?'#e8b53a':'#aaa',n.type=='target'?4:3)});
q.save();q.translate(P.x*k,P.y*k);q.rotate(P.a);q.fillStyle='#fff';q.beginPath();q.moveTo(7,0);q.lineTo(-5,-4);q.lineTo(-5,4);q.fill();q.restore()}
function draw(){try{drawScene()}catch(e){showErr(e)}renderer.render(scene,camera)}
function drawScene(){
const ins=keys.q||seeT,cs=Math.cos(cy),sn=Math.sin(cy),rx=-sn,ry=cs,hd=135*Math.cos(cp),al=Math.max(22,Math.min(hd,ray(P.x,P.y,cy+Math.PI,hd+30)-28)),k=intro>0?Math.pow(Math.min(1,intro/3),2.2):0;
let cx=P.x-cs*al+rx*16,cyy=42+135*Math.sin(cp)*al/hd,cz=P.y-sn*al+ry*16,lx_=P.x+cs*90+rx*16,lz_=P.y+sn*90+ry*16;
P.ak+=((P.ads?1:0)-P.ak)*.2;let ly_=36;if(P.ak>.002){const A_=P.ak,bd=Math.max(24,Math.min(48,ray(P.x,P.y,cy+Math.PI,62)-14));cx+=(P.x-cs*bd+rx*14-cx)*A_;cz+=(P.y-sn*bd+ry*14-cz)*A_;cyy+=(50-cyy)*A_;lx_+=(P.x+cs*100+rx*14-lx_)*A_;lz_+=(P.y+sn*100+ry*14-lz_)*A_;ly_+=(38+Math.tan(P.ap)*100-ly_)*A_}
cx+=(WW/2-cx)*k;cz+=(WH/2+380-cz)*k;cyy+=(820-cyy)*k;lx_+=(WW/2-lx_)*k;lz_+=(WH/2-lz_)*k;
const sh=shk*shk*5;camera.position.set(cx+(Math.random()-.5)*sh,cyy+(Math.random()-.5)*sh,cz+(Math.random()-.5)*sh);camera.lookAt(lx_,ly_*(1-k),lz_);
camera.fov+=((P.ads?(P.w==2?22:44):keys.shift||runT?68:62)-camera.fov)*.15;camera.updateProjectionMatrix();
const v3=new THREE.Vector3();
npcs.forEach((n,i)=>{const gp=nm[i],u=gp.userData,dead=!alive(n),vis=ins||los(P.x,P.y,n.x,n.y)&&dist(n,P)<620;gp.visible=!n.hid&&vis;
gp.position.set(n.x,0,n.y);gp.rotation.y=-n.a;u.dead=dead;anim(gp,n.x,n.y,n.type=='guard'&&n.st=='alert',n.crch?'crouch':n.pose||'');
u.dress(dead&&n.strip?'under':n.type);u.ring.visible=!!ins&&!n.hid;u.sp.visible=!dead&&n.sus>.02;u.sp.scale.setScalar(.5+n.sus);u.sp.material.color.set(n.sus>.7?'#c8202a':'#e8b53a');if(u.k)u.k.visible=!dead;
const c=cn[i];c.visible=!dead&&gp.visible;
if(c.visible){const rg=n.type=='guard'?250:200,ps=c.geometry.attributes.position;ps.setXYZ(0,n.x,1.5,n.y);
for(let j=0;j<=16;j++){const a=n.a-.75+j*.09375,d=ray(n.x,n.y,a,rg);ps.setXYZ(j+1,n.x+Math.cos(a)*d,1.5,n.y+Math.sin(a)*d)}ps.needsUpdate=true;
c.material.color.set(n.st=='alert'?'#c8202a':n.sus>.1?'#ffbe28':'#ffffff');c.material.opacity=n.st=='alert'?.28:n.sus>.1?.24:.09}
if(n.bk&&T<n.bk.u&&gp.visible){v3.set(n.x,68,n.y).project(camera);if(v3.z<1){u.div.style.display='block';u.div.textContent=n.bk.s;u.div.style.left=(v3.x*.5+.5)*W+'px';u.div.style.top=(-v3.y*.5+.5)*H+'px'}else u.div.style.display='none'}else u.div.style.display='none'});
pm.position.set(P.x,0,P.y);pm.rotation.y=-P.a;pm.userData.dress(P.dis);pm.visible=!P.hid;anim(pm,P.x,P.y,P.armed>0||!!P.ads,P.drag?'pull':'');Object.keys(heldM).forEach(k=>heldM[k].visible=P.item==k&&!(P.armed>0||P.ads));
aim.position.set(P.x,3,P.y);aim.rotation.y=-P.a;aim.scale.x=70;aim.visible=intro<=0;
traps.forEach((t,i)=>{trM[i][0].visible=!t.used;if(trM[i][1])trM[i][1].visible=!(t.used&&t.t<=0)});
pois.forEach((p,i)=>poM[i].visible=!p.on);
doors.forEach((d,i)=>{const dm=doorM[i],r=d.r,sc=1-.88*d.a;d.a+=((d.o?1:0)-d.a)*.18;if(dm.h){dm.g.scale.set(sc,1,1);dm.g.position.x=r[0]+r[2]/2-r[2]*(1-sc)/2}else{dm.g.scale.set(1,1,sc);dm.g.position.z=r[1]+r[3]/2-r[3]*(1-sc)/2}dm.lt.visible=!!d.lock&&!d.unl&&!P.key});
safes.forEach((s,i)=>safeM[i].children[0].material.color.set(s.o?'#2c2c2c':'#555'));
while(itM.length<its.length){const i=its[itM.length],g_=itemMesh(i.k);g_.rotation.z=Math.PI/2;lvG.add(g_);itM.push(g_)}
its.forEach((i,k)=>{itM[k].visible=!i.g;itM[k].position.set(i.x,3,i.y)});if(rfM)rfM.visible=!P.rf;exG.rotation.y=T*.5;wat.forEach(m=>m.material.opacity=.82+Math.sin(T*2)*.08);
while(fxG.children.length){const o=fxG.children[0];fxG.remove(o);o.geometry.dispose()}
fx.forEach(f=>{let o;if(f.k=='s')o=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(f.x,32,f.y),new THREE.Vector3(f.x2,32,f.y2)]),new THREE.LineBasicMaterial({color:f.r?'#ff7a7a':'#ffffff'}));
else{const r=Math.max(4,(.6-f.t)*300);o=new THREE.Mesh(new THREE.RingGeometry(r-3,r,28),new THREE.MeshBasicMaterial({color:'#ffd9a0',transparent:true,opacity:f.t+.2,side:THREE.DoubleSide}));o.rotation.x=-Math.PI/2;o.position.set(f.x,4,f.y)}fxG.add(o)});
const d2=(x,y)=>Math.hypot(x-P.x,y-P.y);let ht='';
if(state=='play'&&intro<=0){
if(P.pick)ht='Picking... '+Math.max(0,P.pick.t).toFixed(1)+'s (move to cancel)';
else if(P.hid)ht='Hiding. Move to come out';
else if(P.drag)ht='B: drop or hide the body (near a crate or water)';
else{
traps.forEach(t=>{if(t.sx&&!t.used&&d2(t.sx,t.sy)<60)ht='E: sabotage ('+t.l+')';else if(!t.sx&&!t.used&&d2(t.ix,t.iy)<260)ht='Shoot the barrel to blow it up'});
pois.forEach(p=>{if(!p.on&&d2(p.x,p.y)<60)ht='E: poison the '+p.n});
if(rf&&!P.rf&&d2(rf.x,rf.y)<60)ht='E: take the sniper rifle';
const it=its.find(i=>!i.g&&d2(i.x,i.y)<36);if(it)ht='E: pick up the '+ITM[it.k].n.toLowerCase()+(ITM[it.k].vis?' (conspicuous)':'');
const dr=doors.find(d=>d.lock&&!d.unl&&!P.key&&nearR(P,d.r,34));if(dr)ht='E: pick the lock (or find a keycard)';
const sf=safes.find(s=>!s.o&&d2(s.x,s.y)<36);if(sf)ht='E: crack the safe';
const nn=near(npcs.filter(alive),40);
if(nn){const h=hz.find(q=>inR(nn.x,nn.y,[q[0]-22,q[1]-22,q[2]+44,q[3]+44]));ht='E: '+(nn.type=='target'?(h?h[4]:P.item?ITM[P.item].m.toLowerCase():ad(nn.a,P.a)<1.1?'garrote '+nn.name:'neck snap '+nn.name):'knock out')}
else{const bd=near(npcs.filter(m=>!alive(m)&&!m.hid),42);if(bd)ht='B: drag body | E: take clothes'+(bd.key&&!bd.kt?' and keycard':'')}}}
$('hint').textContent=ht;$('ctl').innerHTML=ctlOn?'<h3>CONTROLS</h3>'+CTLH:'';$('ctl').style.display=ctlOn&&state=='play'?'block':'none';$('ck').style.display=state=='play'&&!ctlOn?'block':'none';const pl=state=='play';$('xh').style.display=pl&&intro<=0?'block':'none';$('fl').style.opacity=flash;
if(joy){$('jy').style.display=$('jk').style.display='block';$('jy').style.left=joy.x+'px';$('jy').style.top=joy.y+'px';$('jk').style.left=joy.x+joy.dx*50+'px';$('jk').style.top=joy.y+joy.dy*50+'px'}else $('jy').style.display=$('jk').style.display='none';
const li=intro>0&&state=='play';$('lbt').style.transform=li?'none':'translateY(-100%)';$('lbb').style.transform=li?'none':'translateY(100%)';
if($('tt').dataset.l!=cur){$('tt').dataset.l=cur;$('tt').innerHTML=lv.ti.toUpperCase()+'<i>'+lv.sub+'</i>'}$('tt').style.opacity=li&&intro>.5?1:0;
$('mm').className=mapT?'big':'';$('mm').style.display=pl?'block':'none';if(pl)mmDraw(ins);
const hot=npcs.some(n=>n.st=='alert'),z=zone(P.x,P.y),tr=z>lvl(effD()),susM=npcs.reduce((m,n)=>alive(n)?Math.max(m,n.sus):m,0),
stt=hot?['SPOTTED','#ff5560']:tr?['TRESPASSING','#e8b53a']:susM>.2?['SUSPICIOUS','#e8b53a']:['UNDETECTED','#6ac98a'];
$('hud').style.display=$('eq').style.display=pl?'block':'none';
$('hud').innerHTML='<div class="pn"><b>TARGETS</b><br>'+tg().map(n=>n.st=='dead'?'<s>'+n.name+'</s> '+n.how:n.name).join('<br>')+'</div><div id="hp"><div id="hpf" style="width:'+Math.max(0,P.hp/P.mhp*100)+'%"></div></div>';
const am=P.w==1?P.am[1]:P.ld[P.w]+' / '+(P.am[P.w]-P.ld[P.w]),itn=P.item?ITM[P.item].n:'';
$('eq').innerHTML='<div class="pn"><b>'+WN[P.w]+'</b> '+am+(P.rl>0?' <i>reloading</i>':'')+'<br>Disguise: '+P.dis+(P.blown[P.dis]?' <span style="color:#ff5560">(blown)</span>':'')+(itn?'<br>Item: '+itn+' (G throw)':'')+(P.key?'<br>Keycard':'')+(P.drag?'<br>Dragging a body':'')+'<br><span style="color:'+stt[1]+'">'+stt[0]+'</span></div>';
$('xh').className=P.ads?'a':'';
$('bR').className=runT?'on':'';$('bS').className=seeT?'on':'';
if(performance.now()-lastMu>300){lastMu=performance.now();musUpd()}
}
function lock(){try{const r=cv.requestPointerLock&&cv.requestPointerLock();r&&r.catch&&r.catch(()=>{})}catch(e){}}
