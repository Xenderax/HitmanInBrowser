/* Procedural humanoid characters: jointed rig, faces, hair, costumes and animation. No external assets. */
const FEM=['Irina Vance','Lena Roux','Madame Okafor'],GC={};
const gm=(k,f)=>GC[k]||(GC[k]=f());
const CY=(a,b,h,s)=>gm('c'+[a,b,h,s],()=>new THREE.CylinderGeometry(a,b,h,s||8)),SP=(r,w,h)=>gm('s'+[r,w,h],()=>new THREE.SphereGeometry(r,w||10,h||8)),
BX=(w,h,d)=>gm('b'+[w,h,d],()=>new THREE.BoxGeometry(w,h,d)),CAP=()=>gm('cap',()=>new THREE.SphereGeometry(5.6,12,8,0,6.2832,0,1.2)),
TR=(r,t)=>gm('t'+[r,t],()=>new THREE.TorusGeometry(r,t,6,12));
const MT=c=>new THREE.MeshLambertMaterial({color:c});
const ME=(g,m,x,y,z,sx,sy,sz)=>{const q=new THREE.Mesh(g,m);q.position.set(x||0,y||0,z||0);if(sx!=null)q.scale.set(sx,sy==null?sx:sy,sz==null?sx:sz);q.castShadow=true;return q};
/* o: {role:'agent'|'guard'|'staff'|'civ'|'target', seed:int, f:true for female}. Faces +x, feet at y=0, about 52 units tall. */
function person(o){
const rnd=k=>{const x=Math.sin((o.seed||0)*127.1+k*311.7+1.3)*43758.5453;return x-Math.floor(x)},f=!!o.f,ag=o.role=='agent';
const SK=['#ecc9a6','#dcb28c','#c98f68','#9a6a48','#f2d7bd'],skin=ag?'#e9c7a4':SK[Math.floor(rnd(1)*5)];
const HC=['#1b1410','#3a2a1a','#6a4a2a','#b89a5a','#222'],hair=ag?'#1b1410':o.role=='target'&&!f?'#bdbdbd':HC[Math.floor(rnd(3)*5)];
const M={j:MT('#15161a'),lap:MT('#222'),p:MT('#15161a'),sh:MT('#eee'),sk:MT(skin),hr:MT(hair),shoe:MT('#0d0d0f'),hd:MT(skin),t:MT('#a01820'),dk:MT('#15181c'),wc:MT('#5a1c24'),wh:MT('#e8e8e8'),cp:MT('#18233f'),eye:MT('#15110e'),lip:MT('#7a3b34'),au:MT('#b8a050')};
const gp=new THREE.Group(),b=new THREE.Group(),hips=new THREE.Group(),sp=new THREE.Group(),head=new THREE.Group(),ac={};
hips.position.y=24.5;head.position.y=16.2;b.add(hips);hips.add(sp);sp.add(head);
/* pelvis, torso, shoulders, neck */
hips.add(ME(CY(5.9,5.5,5,12),M.p,0,-1.5,0,.66,1,1.12));
sp.add(ME(CY(5.7,6,5,12),M.j,0,1.2,0,.68,1,1.1),ME(CY(6.4,5.5,14,12),M.j,0,7.5,0,.66,1,f?.95:1.06),ME(SP(3.1,8,6),M.j,0,13.4,-6.6),ME(SP(3.1,8,6),M.j,0,13.4,6.6),ME(CY(1.9,2.1,3.2,8),M.sk,0,15.2,0));
/* head and face */
head.add(ME(SP(5.3,14,10),M.sk,0,5.5,0,.92,1.1,.9),ME(BX(1.7,1.9,1.5),M.sk,4.8,5,0),ME(SP(.6,6,5),M.eye,4.3,6.3,-1.9),ME(SP(.6,6,5),M.eye,4.3,6.3,1.9),
ME(BX(.3,.35,2.6),M.lip,4.5,3.3,0),ME(SP(1.1,6,5),M.sk,0,5.3,-4.8,.6,1,.8),ME(SP(1.1,6,5),M.sk,0,5.3,4.8,.6,1,.8));
{head.add(ME(BX(.5,.35,2),M.hr,4.4,7.7,-1.9),ME(BX(.5,.35,2),M.hr,4.4,7.7,1.9),ME(CAP(),M.hr,0,5.9,0,.97,1.12,.95),ME(SP(5.5,10,8),M.hr,-1.2,5.2,0,.8,1,.95));
if(f)head.add(ME(CY(3.8,2.6,9,8),M.hr,-3.2,1,0,.7,1,1.35))}
const gl=new THREE.Group();[-1.9,1.9].forEach(z=>{const r=ME(TR(1.3,.18),M.dk,4.9,6.3,z);r.rotation.y=Math.PI/2;gl.add(r)});gl.add(ME(BX(.3,.3,1.6),M.dk,4.9,6.5,0));head.add(gl);ac.glass=gl;
/* arms (shoulder > elbow > hand) */
const arm=z=>{const s=new THREE.Group(),e=new THREE.Group(),h=new THREE.Group();s.position.set(0,13.4,z);e.position.y=-9;h.position.y=-9;
s.add(ME(CY(2.5,2.1,9.4,8),M.j,0,-4.5,0));e.add(ME(CY(2.1,1.8,8.4,8),M.j,0,-4.1,0),ME(CY(1.95,1.95,1,8),M.sh,0,-8.3,0));h.add(ME(SP(1.9,8,6),M.hd,0,-.4,0,1,1.25,.8));
e.add(h);s.add(e);sp.add(s);return{s,e,h}};
const aL=arm(-7.1),aR=arm(7.1);
/* legs (hip > knee > foot) */
const leg=z=>{const t=new THREE.Group(),k=new THREE.Group(),ft=new THREE.Group();t.position.z=z;k.position.y=-11;ft.position.y=-10.5;
t.add(ME(CY(3.4,2.9,11,8),M.p,0,-5.5,0));k.add(ME(CY(2.8,2.2,10.5,8),M.p,0,-5.25,0));ft.add(ME(BX(9,3.2,4.4),M.shoe,1.9,-1.5,0));k.add(ft);t.add(k);hips.add(t);return{t,k}};
const lL=leg(-3.4),lR=leg(3.4);
/* held weapon */
const gun=new THREE.Group(),wm={};(ag?['pistol','sniper','knife']:o.role=='guard'?['rifle']:[]).forEach(k=>{wm[k]=weaponModel(k);wm[k].visible=false;gun.add(wm[k])});gun.visible=false;aR.h.add(gun);
/* costume pieces */
const add=(n,m,p)=>{m.visible=false;(p||sp).add(m);ac[n]=m;return m};
add('tie',ME(BX(.8,9,2),M.t,4.5,9.5,0));add('plk',ME(BX(.6,12,5),M.sh,4.15,8,0));
add('lap',(()=>{const g=new THREE.Group();g.add(ME(BX(.8,8,2.2),M.lap,4.2,9.5,-2.8),ME(BX(.8,8,2.2),M.lap,4.2,9.5,2.8));return g})());
add('col',(()=>{const t=ME(TR(2.3,.45),M.wh,0,15.4,0);t.rotation.x=Math.PI/2;return t})());
add('belt',(()=>{const g=new THREE.Group();g.add(ME(CY(5.7,5.7,1.3,12),M.dk,0,.1,0,.68,1,1.12),ME(BX(.5,1,1.6),M.au,4.0,.1,0));return g})());
add('hol',ME(BX(2,5,2.2),M.dk,0,-2.5,6.8),hips);add('rad',ME(BX(1.2,2.6,1.6),M.dk,1,13.6,-6));
add('vest',(()=>{const g=new THREE.Group();g.add(ME(BX(8.8,10,13.6),M.dk,0,8.5,0),ME(BX(1.6,3,3.4),M.dk,4.9,5,-3),ME(BX(1.6,3,3.4),M.dk,4.9,5,3));return g})());
add('cap',(()=>{const g=new THREE.Group();g.add(ME(CY(5.4,5.7,3.6,12),M.cp,0,10.7,0,.95,1,.93),ME(BX(3.2,.4,6),M.cp,4.4,9.5,0));return g})(),head);
add('wc',ME(BX(.8,9,8),M.wc,4,7.5,0));add('apr',ME(BX(.7,11,10),M.wh,4.4,-.5,0));add('bow',ME(BX(1.2,1.4,3.4),M.dk,4.1,13.2,0));
add('poc',ME(BX(.4,1.2,2),M.wh,3.9,10.8,-3.6));add('skirt',ME(CY(5.8,9,14,14),M.j,0,-9,0,.9,1,1),hips);
/* costumes */
const JP=['#4a5a7a','#6a3f4f','#3f6a55','#8a7a5a','#2f2f38','#7b7f86'],kk=Math.floor(rnd(2)*6),TP=f?['#7a1f3a','#1f4a5a','#2a2a2a']:['#e9e4d6','#2a3f5c','#5a2a46'],fm=['tie','plk','lap','col','belt'];
const cos=n=>{switch(n){
case'suit':return{j:'#34566a',p:'#222d3a',sh:'#dfe6ea',t:'#22b0a8',gl:'#222d3a',on:fm};
case'guard':return{j:'#34548f',p:'#253756',sh:'#c8d0de',on:['cap','vest','belt','hol','rad','col']};
case'staff':return{j:'#e8e4d6',p:'#1b1c20',sh:'#e8e4d6',on:['wc','apr','bow','col']};
case'civ':return f?{j:JP[kk],p:skin,sh:'#f0f0f0',sho:'#2a1a14',on:['skirt']}:{j:JP[kk],p:'#1a1b20',sh:'#f0f0f0',t:JP[(kk+2)%6],on:fm};
case'target':return f?{j:TP[kk%3],p:skin,sh:'#f0f0f0',sho:'#2a1a14',on:['skirt','glass']}:{j:TP[kk%3],p:'#15161a',sh:'#f6f6f6',t:'#c9a227',on:fm.concat('poc',rnd(5)>.5?['glass']:[])};
default:return{j:skin,p:'#e6e6e6',sh:skin,on:[]}}};
let cur='';
const dress=n=>{if(n==cur)return;cur=n;const c=cos(n);M.j.color.set(c.j);M.p.color.set(c.p);M.sh.color.set(c.sh);M.t.color.set(c.t||'#a01820');M.hd.color.set(c.gl||skin);M.shoe.color.set(c.sho||'#0d0d0f');M.lap.color.copy(M.j.color).multiplyScalar(1.4);
for(const k in ac)ac[k].visible=c.on.indexOf(k)>=0};
dress(ag?'suit':o.role);
gp.add(b);gp.userData={m:M.j,b,dress,gun,wm,aimK:0,rc:0,ads:0,wk:'',hips,sp,head,aL,aR,lL,lR,ph:0,px:0,py:0,init:0,t:0,fall:0,dead:0};return gp}
/* Pose the rig. Called every frame with the character's ground position (x,y), and whether a weapon is raised. */
function anim(gp,x,y,armed,pose){
const u=gp.userData;if(!u.init){u.init=1;u.px=x;u.py=y}
const d=Math.min(4,Math.hypot(x-u.px,y-u.py));u.px=x;u.py=y;u.t+=.016;
const mv=Math.min(1,d/1),run=Math.max(0,Math.min(1,(d-1.7)/1)),A=(.42+.3*run)*mv;u.ph+=d*.2;const sn=Math.sin(u.ph),cs=Math.cos(u.ph);
u.fall+=((u.dead?1:0)-u.fall)*.12;const w=u.fall,L=(a,s)=>a*(1-w)+s*w,kn=1.1*mv*(.8+.5*run),el=.2+.25*mv+.3*run;
let aLs=-sn*A*1.1,aRs=sn*A*1.1,eL=el,eR=el;if(armed&&!u.dead){aRs=1.5;eR=.1;aLs=1.25;eL=.35}
u.lL.t.rotation.z=L(sn*A,.25);u.lR.t.rotation.z=L(-sn*A,.1);
u.lL.k.rotation.z=L(-Math.max(0,cs)*kn,-.1);u.lR.k.rotation.z=L(-Math.max(0,-cs)*kn,-.05);
u.aL.s.rotation.z=L(aLs,.4);u.aR.s.rotation.z=L(aRs,.6);u.aL.e.rotation.z=L(eL,.3);u.aR.e.rotation.z=L(eR,.5);
u.sp.rotation.z=L(-(.05*mv+.14*run),0);u.sp.rotation.y=L(sn*.12*mv,0);u.sp.scale.y=1+.012*Math.sin(u.t*2.2);
u.hips.position.y=24.5+Math.abs(sn)*.7*mv;u.head.rotation.y=Math.sin(u.t*.7)*.15*(1-mv);u.head.rotation.z=0;
if(!u.dead&&pose){const t=u.t;
if(pose=='sit'){u.hips.position.y=14;u.lL.t.rotation.z=1.45;u.lR.t.rotation.z=1.45;u.lL.k.rotation.z=-1.5;u.lR.k.rotation.z=-1.5;u.aL.s.rotation.z=.5;u.aR.s.rotation.z=.5;u.aL.e.rotation.z=1;u.aR.e.rotation.z=1}
else if(pose=='chat'){u.aR.s.rotation.z=.6+.4*Math.sin(t*3.1);u.aR.e.rotation.z=1.2+.3*Math.sin(t*2.3);u.aL.s.rotation.z=.2;u.aL.e.rotation.z=.9;u.head.rotation.y=Math.sin(t*1.7)*.25}
else if(pose=='smoke'){const up=Math.sin(t*.6)>0?1:.15;u.aR.s.rotation.z=.5*up+.1;u.aR.e.rotation.z=2.3*up+.3;u.aL.s.rotation.z=-.1;u.aL.e.rotation.z=.4}
else if(pose=='crouch'){u.hips.position.y=15.5;u.lL.t.rotation.z=1.1;u.lR.t.rotation.z=1.1;u.lL.k.rotation.z=-2;u.lR.k.rotation.z=-2;u.sp.rotation.z=-.25}
else if(pose=='pull'){u.aL.s.rotation.z=-.9;u.aR.s.rotation.z=-.9;u.aL.e.rotation.z=.3;u.aR.e.rotation.z=.3;u.sp.rotation.z=-.2}}
u.aL.s.rotation.y=0;u.aR.s.rotation.y=0;
{const want=armed&&!u.dead&&(!pose||pose=='crouch')&&u.wk&&WPS[u.wk]?1:0;u.aimK+=(want-u.aimK)*.25;u.rc*=.8;if(u.aimK>.02)ikPose(u)}
for(const k in u.wm)u.wm[k].visible=k==u.wk;
u.b.rotation.z=w*Math.PI/2;u.b.position.y=w*5;u.gun.visible=!!armed&&!u.dead}
/* Two-bone arm IK: puts the hands on the weapon (targets are in the spine frame: x forward, y up, z sideways) and keeps the weapon level. */
const WPS={pistol:{hr:[12,10.5,3],ar:[14.2,19.2,1.9],lh:[.4,-.7,-1.5]},rifle:{hr:[8.5,10.5,3.2],ar:[8,18.2,2.3],lh:[10.5,.2,-2.3]},sniper:{hr:[8,11,3.2],ar:[7.5,18,2.5],lh:[10.5,-.1,-2.6]},knife:{hr:[12,12.5,3.6],ar:[12,12.5,3.6],lh:null}};
const lerp_=(a,b,t)=>a+(b-a)*t,Z_=new THREE.Vector3(0,0,1),Y_=new THREE.Vector3(0,1,0);
function armIK(a,tx,ty,tz,k){const vx=tx,vy=ty-13.4,vz=tz-a.s.position.z,hz=Math.hypot(vx,vz),r=Math.max(4,Math.min(17.4,Math.hypot(hz,vy))),A=9,B=9,
psi=Math.atan2(-vz,vx),thT=Math.atan2(hz,-vy),al=Math.acos(Math.max(-1,Math.min(1,(A*A+r*r-B*B)/(2*A*r)))),ph=Math.acos(Math.max(-1,Math.min(1,(A*A+B*B-r*r)/(2*A*B))));
a.s.rotation.y=lerp_(a.s.rotation.y,psi,k);a.s.rotation.z=lerp_(a.s.rotation.z,thT-al,k);a.e.rotation.z=lerp_(a.e.rotation.z,Math.PI-ph,k)}
function ikPose(u){const k=u.aimK,W=WPS[u.wk],ads=u.ads||0,rc=u.rc||0,rx=lerp_(W.hr[0],W.ar[0],ads)-rc*2.4,ry=lerp_(W.hr[1],W.ar[1],ads)+rc*1.1,rz=lerp_(W.hr[2],W.ar[2],ads);
armIK(u.aR,rx,ry,rz,k);
if(W.lh)armIK(u.aL,rx+W.lh[0],ry+W.lh[1],rz+W.lh[2],k);else{u.aL.s.rotation.z=lerp_(u.aL.s.rotation.z,-.2,k);u.aL.e.rotation.z=lerp_(u.aL.e.rotation.z,.4,k)}
const th=u.aR.s.rotation.z+u.aR.e.rotation.z,ps=u.aR.s.rotation.y;
u.gun.quaternion.setFromAxisAngle(Z_,-th).multiply(new THREE.Quaternion().setFromAxisAngle(Y_,-ps)).multiply(new THREE.Quaternion().setFromAxisAngle(Z_,Math.PI/2));
u.sp.rotation.z=lerp_(u.sp.rotation.z,-.04+rc*.1,k);u.head.rotation.y=lerp_(u.head.rotation.y,0,k)}

/* Held and floor items, built from primitives. Long axis runs along -y (the hand direction). */
