/* Game rules: AI, suspicion, disguises, weapons, traps, kills, update loop */
const lvl=d=>({suit:0,civ:0,staff:1,guard:2})[d];
const inR=(x,y,r)=>x>r[0]&&x<r[0]+r[2]&&y>r[1]&&y<r[1]+r[3];
const wallAt=(x,y)=>walls.some(r=>inR(x,y,r));
const hit=o=>walls.some(r=>o.x+9>r[0]&&o.x-9<r[0]+r[2]&&o.y+9>r[1]&&o.y-9<r[1]+r[3]);
const mv=(o,dx,dy)=>{o.x+=dx;if(hit(o))o.x-=dx;o.y+=dy;if(hit(o))o.y-=dy};
function los(x1,y1,x2,y2){const n=Math.ceil(Math.hypot(x2-x1,y2-y1)/8);for(let i=1;i<n;i++){const t=i/n;if(wallAt(x1+(x2-x1)*t,y1+(y2-y1)*t))return false}return true}
function ray(x,y,a,m){const c=Math.cos(a),s=Math.sin(a);for(let d=8;d<m;d+=8)if(wallAt(x+c*d,y+s*d))return d;return m}
const ad=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const alive=n=>n.st!='down'&&n.st!='dead';
function see(n,t,range,fov=.75){const d=dist(n,t);if(d>range)return false;if(d>34&&ad(n.a,Math.atan2(t.y-n.y,t.x-n.x))>fov)return false;return los(n.x,n.y,t.x,t.y)}
let lv,walls,crates,EX,P,npcs,flags,T,cam,state='menu',runT=0,seeT=0,fx,flash,tt,traps,pois,hz,rf,cur=0;
const zone=(x,y)=>lv.z.reduce((m,z)=>inR(x,y,z)?Math.max(m,z[4]):m,0);
const tg=()=>npcs.filter(n=>n.type=='target');
function mk(type,rt,sp,name){return{type,name,x:rt[0][0],y:rt[0][1],a:0,rt,ri:1,st:'patrol',sus:0,w:0,sp,hid:0,strip:0,tx:0,ty:0,tm:0,cd:0,lost:0,stk:0,pz:0}}
function reset(){lv=LV[cur];walls=BD.concat(lv.w);crates=lv.c;EX=lv.ex;
P={x:lv.st[0],y:lv.st[1],a:-1,dis:'suit',hp:100+SV.arm*50,mhp:100+SV.arm*50,armed:0,cdw:0,cc:0,w:0,rf:SV.rifle,am:[12+12*SV.mag,3+3*SV.kn,6]};cam={x:P.x,y:P.y};cy=-.8;cp=.65;
flags={seen:0,kills:0,body:0};stats={shots:0,alerts:0};intro=3;shk=0;T=0;fx=[];flash=0;
npcs=lv.t.map(t=>mk('target',t[1],30,t[0])).concat(lv.n.map(s=>mk(s[0],s[1],s[2])));
npcs.forEach(n=>{n.a=Math.atan2(n.rt[1][1]-n.y,n.rt[1][0]-n.x)});
traps=lv.tr.map(a=>({sx:a[0],sy:a[1],ix:a[2],iy:a[3],r:a[4],dl:a[5],nz:a[6],l:a[7],t:0,used:0}));
pois=lv.po.map(a=>({x:a[0],y:a[1],n:a[2],on:0}));hz=lv.hz;rf=lv.rf?{x:lv.rf[0],y:lv.rf[1]}:null;build()}
function found(m){try{const k=JSON.parse(localStorage.getItem('kd')||'[]');if(!k.includes(m)){k.push(m);localStorage.setItem('kd',JSON.stringify(k))}}catch(e){}}
function killT(n,m){sfx('kill');n.st='dead';n.how=m;found(m);toast(n.name+': '+m+(tg().every(t=>t.st=='dead')?'. All targets down. Reach the exit.':''))}
function slay(n,m){if(n.type=='target')killT(n,m);else{n.st='dead';flags.kills++}}
function boom(x,y,r,nz,l){shk=1;sfx('boom');fx.push({k:'c',x,y,t:.6});fx.push({k:'c',x,y,t:.4});hear(x,y,nz,8);
npcs.forEach(n=>{if(alive(n)&&Math.hypot(n.x-x,n.y-y)<r)slay(n,l)});
if(Math.hypot(P.x-x,P.y-y)<r){P.hp-=60;flash=.5}}
function wpn(){if(state!='play')return;let i=P.w;do{i=(i+1)%3}while(i==2&&!P.rf);P.w=i;toast('Weapon: '+WP[i][0])}
function toast(s){const e=$('toast');e.textContent=s;e.style.opacity=1;clearTimeout(tt);tt=setTimeout(()=>e.style.opacity=0,2200)}
function alarm(n){
if(n.type=='guard'){n.st='alert';n.tx=P.x;n.ty=P.y;n.lost=0}else{n.st='flee';n.tm=6}
flags.seen=1;toast(n.type=='guard'?'COVER BLOWN':'You were spotted');stats.alerts++;sfx('alert');bark(n,n.type=='guard'?'Intruder! Get him!':'Help!');
npcs.forEach(m=>{if(m!=n&&m.type=='guard'&&alive(m)&&m.st=='patrol'&&dist(m,n)<380){m.st='search';m.tx=P.x;m.ty=P.y;m.tm=10}})}
function hear(x,y,r,tm){npcs.forEach(m=>{if(alive(m)&&m.st=='patrol'&&m.type!='target'&&Math.hypot(m.x-x,m.y-y)<r){m.st='search';m.tx=x;m.ty=y;m.tm=tm}})}
function wit(v){npcs.forEach(m=>{if(m!=v&&alive(m)&&see(m,P,280,1.2))alarm(m)})}
function near(list,r){let b=null,bd=r;list.forEach(n=>{const d=dist(n,P);if(d<bd){bd=d;b=n}});return b}
function act(){if(state!='play'||intro>0)return;
const tr=traps.find(t=>t.sx&&!t.used&&Math.hypot(t.sx-P.x,t.sy-P.y)<40);
if(tr){tr.used=1;tr.t=tr.dl;toast('Sabotage set. Wait for a target to get close.');wit(null);return}
const po=pois.find(p=>!p.on&&Math.hypot(p.x-P.x,p.y-P.y)<40);
if(po){po.on=1;toast('Poisoned the '+po.n+'. A target must drink it.');wit(null);return}
if(rf&&!P.rf&&Math.hypot(rf.x-P.x,rf.y-P.y)<40){P.rf=1;P.w=2;toast('Sniper rifle taken. X or Tab switches weapons');return}
const n=near(npcs.filter(alive),40);
if(n){if(n.sus>.45||n.st=='alert'||n.st=='flee'){toast('They noticed you');n.sus=1;return}
const back=ad(n.a,P.a)<1.1,h=hz.find(z=>inR(n.x,n.y,[z[0]-22,z[1]-22,z[2]+44,z[3]+44]));
if(n.type=='target'){killT(n,h?h[4]:back?'Garrote':'Neck snap');if(h)n.hid=1}else{n.st='down';toast('Knocked out')}
wit(n);return}
const b=near(npcs.filter(m=>!alive(m)&&!m.hid),40);
if(b){if(b.type!='target'&&!b.strip&&b.type!=P.dis){P.dis=b.type;b.strip=1;toast('Disguise: '+b.type)}else toast('Nothing to take')}}
function hide(){if(state!='play')return;const b=near(npcs.filter(m=>!alive(m)&&!m.hid),45);
if(!b){toast('No body in reach');return}
const c=crates.find(c=>Math.hypot(c[0]-P.x,c[1]-P.y)<70);
if(!c){toast('Stand next to a crate');return}b.hid=1;b.x=c[0];b.y=c[1];toast('Body hidden')}
function fire(){if(state!='play'||P.cdw>0||intro>0)return;const w=WP[P.w];if(P.am[P.w]<=0){toast('Out of ammo');P.cdw=.5;return}P.am[P.w]--;stats.shots++;sfx(P.w==2?'rifle':P.w==1?'knife':'sil');P.cdw=w[3];P.armed=w[4];if(w[2])hear(P.x,P.y,w[2],6);
let h=null,e=w[1],br=null;
for(let d=10;d<w[1];d+=6){const x=P.x+Math.cos(P.a)*d,y=P.y+Math.sin(P.a)*d;if(wallAt(x,y)){e=d;break}
br=traps.find(t=>!t.sx&&!t.used&&Math.hypot(t.ix-x,t.iy-y)<14);if(br){e=d;break}
const n=npcs.find(m=>alive(m)&&Math.hypot(m.x-x,m.y-y)<12);if(n){h=n;e=d;break}}
fx.push({k:'s',x:P.x,y:P.y,x2:P.x+Math.cos(P.a)*e,y2:P.y+Math.sin(P.a)*e,t:.12});
if(br){br.used=1;boom(br.ix,br.iy,br.r,br.nz,br.l)}else if(h)slay(h,w[5]);
wit(h)}
function coin(){if(state!='play'||P.cc>0)return;P.cc=1;const d=Math.min(150,ray(P.x,P.y,P.a,150)-10),x=P.x+Math.cos(P.a)*d,y=P.y+Math.sin(P.a)*d;
fx.push({k:'c',x,y,t:.6});hear(x,y,230,5);toast('Distraction thrown');sfx('coin')}
function upN(n,dt){
if(!alive(n))return;
const d=dist(n,P),guard=n.type=='guard',range=guard?250:200,sp=see(n,P,range);
const bad=P.armed>0||(n.type!='civ'&&zone(P.x,P.y)>lvl(P.dis));
let r=0;if(sp){if(bad)r=1.2;else if(n.type==P.dis&&(guard||n.type=='staff')&&d<80)r=.35;r*=1.2-d/range*.7}
n.sus=Math.max(0,Math.min(1,n.sus+(r?r*dt:-.4*dt)));if(n.sus>.3&&!n.b1){n.b1=1;bark(n,guard?'Hey, you there!':'Who are you?')}else if(n.sus<.05)n.b1=0;
if(n.sus>=1&&n.st!='alert'&&n.st!='flee'){if(n.type=='target'){n.st='flee';n.tm=6}else alarm(n)}
const go=(x,y,s)=>{const dx=x-n.x,dy=y-n.y,m=Math.hypot(dx,dy);if(m<4)return 1;const ox=n.x,oy=n.y;mv(n,dx/m*s*dt,dy/m*s*dt);n.a=Math.atan2(dy,dx);
if(Math.hypot(n.x-ox,n.y-oy)<s*dt*.3)n.stk+=dt;else n.stk=0;return 0};
if(n.st=='patrol'){
if(n.w>0){n.w-=dt;n.a+=Math.sin(T*1.5+n.x)*dt*.8}
else{const p=n.rt[n.ri];if(go(p[0],p[1],n.sp)){n.w=1+Math.random()*1.5;n.ri=(n.ri+1)%n.rt.length}}
if(n.stk>3){const p=n.rt[n.ri];n.x=p[0];n.y=p[1];n.stk=0}}
else if(n.st=='search'){n.tm-=dt;go(n.tx,n.ty,n.sp*1.7);if(n.tm<=0||n.stk>3){n.st='patrol';n.stk=0;
let b=0,bd=1e9;n.rt.forEach((p,i)=>{const q=Math.hypot(p[0]-n.x,p[1]-n.y);if(q<bd){bd=q;b=i}});n.ri=b}}
else if(n.st=='flee'){n.tm-=dt;const a=Math.atan2(n.y-P.y,n.x-P.x);mv(n,Math.cos(a)*105*dt,Math.sin(a)*105*dt);n.a=a;if(n.tm<=0)n.st='patrol'}
else if(n.st=='alert'){
if(see(n,P,300,3.2)){n.lost=0;n.tx=P.x;n.ty=P.y;n.a=Math.atan2(P.y-n.y,P.x-n.x);if(d>150)go(P.x,P.y,100);
n.cd-=dt;if(n.cd<=0&&d<300){n.cd=.8;if(Math.random()<.45){P.hp-=9;flash=.3;shk=.5}sfx('shot2');fx.push({k:'s',x:n.x,y:n.y,x2:P.x,y2:P.y,t:.08,r:1})}}
else{n.lost+=dt;go(n.tx,n.ty,100);if(n.lost>7||n.stk>3){n.st='search';n.tm=6;n.stk=0}}}
if(n.type!='target'&&alive(n)&&n.st!='flee')npcs.forEach(b=>{if(!alive(b)&&!b.hid&&!b.found&&see(n,b,220,.9)){b.found=1;flags.body=1;toast('BODY DISCOVERED');bark(n,'Body! Somebody is dead!');
if(guard){n.st='search';n.tx=b.x;n.ty=b.y;n.tm=14}else{n.st='flee';n.tm=6}
npcs.forEach(m=>{if(m.type=='guard'&&alive(m)&&m.st=='patrol'&&dist(m,b)<420){m.st='search';m.tx=b.x;m.ty=b.y;m.tm=12}})}})}
const keys={};let joy=null,mouse={x:0,y:0,t:-9},mvA=-1;
function update(dt){
if(intro>0){intro-=dt;return}
shk=Math.max(0,shk-dt*2);T+=dt;P.armed=Math.max(0,P.armed-dt);P.cdw-=dt;P.cc-=dt;flash=Math.max(0,flash-dt);
let mx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),my=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
if(joy){mx=joy.dx;my=joy.dy}
const m=Math.hypot(mx,my);
if(m>.15){const sp=((keys.shift||runT)?150:88)*Math.min(1,m),f=-my/m,r=mx/m,c=Math.cos(cy),sn=Math.sin(cy);mv(P,(f*c-r*sn)*sp*dt,(f*sn+r*c)*sp*dt)}
P.a=cy;
npcs.forEach(n=>{upN(n,dt);if(n.pz>0&&alive(n)){n.pz-=dt;if(n.pz<=0)killT(n,'Poisoned')}});
pois.forEach(p=>{if(p.on)npcs.forEach(n=>{if(n.type=='target'&&alive(n)&&!n.pz&&Math.hypot(n.x-p.x,n.y-p.y)<30){n.pz=4;p.on=0;toast('A target drank the '+p.n)}})});
traps.forEach(t=>{if(t.t>0){t.t-=dt;if(t.t<=0)boom(t.ix,t.iy,t.r,t.nz,t.l)}});
fx.forEach(f=>f.t-=dt);fx=fx.filter(f=>f.t>0);
cam.x+=(P.x-cam.x)*Math.min(1,dt*6);cam.y+=(P.y-cam.y)*Math.min(1,dt*6);
if(P.hp<=0)end(0);
else if(tg().every(n=>n.st=='dead')&&Math.hypot(P.x-EX[0],P.y-EX[1])<36)end(1)}
