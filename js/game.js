/* Game rules: AI with pathfinding and routines, suspicion and disguises, doors and locks, items, body dragging, aiming, reloading, cover */
const lvl=d=>({suit:0,civ:0,staff:1,guard:2})[d];
const inR=(x,y,r)=>x>r[0]&&x<r[0]+r[2]&&y>r[1]&&y<r[1]+r[3];
let solid=[],sight=[],doors=[],safes=[],its=[],props=[],nav,navL;
const wallAt=(x,y)=>sight.some(r=>inR(x,y,r));
const hit=o=>solid.some(r=>o.x+9>r[0]&&o.x-9<r[0]+r[2]&&o.y+9>r[1]&&o.y-9<r[1]+r[3]);
const mv=(o,dx,dy)=>{o.x+=dx;if(hit(o))o.x-=dx;o.y+=dy;if(hit(o))o.y-=dy};
function rebuild(){sight=walls.concat(doors.filter(d=>!d.o).map(d=>d.r));solid=sight.concat(crates.map(c=>[c[0]-16,c[1]-16,32,32]))}
function clear(x1,y1,x2,y2){const n=Math.ceil(Math.hypot(x2-x1,y2-y1)/6);for(let i=1;i<=n;i++){const t=i/n;if(hit({x:x1+(x2-x1)*t,y:y1+(y2-y1)*t}))return false}return true}
function los(x1,y1,x2,y2){const n=Math.ceil(Math.hypot(x2-x1,y2-y1)/8);for(let i=1;i<n;i++){const t=i/n;if(wallAt(x1+(x2-x1)*t,y1+(y2-y1)*t))return false}return true}
function ray(x,y,a,m){const c=Math.cos(a),s=Math.sin(a);for(let d=8;d<m;d+=8)if(wallAt(x+c*d,y+s*d))return d;return m}
const ad=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const alive=n=>n.st!='down'&&n.st!='dead';
function see(n,t,range,fov=.75){if(t===P&&P.hid)return false;const d=dist(n,t);if(d>range)return false;if(d>34&&ad(n.a,Math.atan2(t.y-n.y,t.x-n.x))>fov)return false;return los(n.x,n.y,t.x,t.y)}
let lv,walls,crates,EX,P,npcs,flags,T,cam,state='menu',runT=0,seeT=0,fx,flash,tt,traps,pois,hz,rf,cur=0;
const zone=(x,y)=>lv.z.reduce((m,z)=>inR(x,y,z)?Math.max(m,z[4]):m,0);
const tg=()=>npcs.filter(n=>n.type=='target');
const effD=()=>P.blown[P.dis]?'suit':P.dis;
/* ---- navigation grid and A* ---- */
const CS=20,NX=70,NY=50;
function mkNav(){nav=new Uint8Array(NX*NY);navL=new Uint8Array(NX*NY);const cr=crates.map(c=>[c[0]-16,c[1]-16,32,32]),lk=doors.filter(d=>d.lock).map(d=>d.r),inf=(rs,x,y)=>rs.some(r=>x>r[0]-12&&x<r[0]+r[2]+12&&y>r[1]-12&&y<r[1]+r[3]+12);
for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x=i*CS+10,y=j*CS+10,k=j*NX+i;nav[k]=inf(walls,x,y)||inf(cr,x,y)?1:0;navL[k]=inf(lk,x,y)?1:0}}
const NI=(x,y)=>Math.max(0,Math.min(NX-1,x/CS|0))+Math.max(0,Math.min(NY-1,y/CS|0))*NX,bl=(i,civ)=>nav[i]||(civ&&navL[i]);
function fixC(i,civ){if(!bl(i,civ))return i;for(let r=1;r<4;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const a=i%NX+dx,b=(i/NX|0)+dy;if(a<0||b<0||a>=NX||b>=NY)continue;const k=b*NX+a;if(!bl(k,civ))return k}return i}
function findPath(x1,y1,x2,y2,civ){const s=fixC(NI(x1,y1),civ),g=fixC(NI(x2,y2),civ);if(s==g)return[[x2,y2]];
const gs=new Float32Array(NX*NY).fill(1e9),from=new Int32Array(NX*NY).fill(-1),closed=new Uint8Array(NX*NY),open=[s],gx=g%NX,gy=g/NX|0;gs[s]=0;
while(open.length){let bi=0,bf=1e9;for(let k=0;k<open.length;k++){const q=open[k],f=gs[q]+Math.hypot(q%NX-gx,(q/NX|0)-gy);if(f<bf){bf=f;bi=k}}
const c=open.splice(bi,1)[0];if(c==g)break;closed[c]=1;const cx=c%NX,cy2=c/NX|0;
for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const a=cx+dx,b=cy2+dy;if(a<0||b<0||a>=NX||b>=NY)continue;const k=b*NX+a;if(closed[k]||bl(k,civ))continue;
if(dx&&dy&&(bl(cy2*NX+a,civ)||bl(b*NX+cx,civ)))continue;const ng=gs[c]+(dx&&dy?1.41:1);if(ng<gs[k]){gs[k]=ng;from[k]=c;if(open.indexOf(k)<0)open.push(k)}}}
if(from[g]<0)return null;
const pts=[];for(let c=g;c!=s;c=from[c])pts.push([(c%NX)*CS+10,(c/NX|0)*CS+10]);pts.reverse();pts[pts.length-1]=[x2,y2];
const out=[];let px=x1,py=y1,i=0;while(i<pts.length){let j=pts.length-1;while(j>i&&!clear(px,py,pts[j][0],pts[j][1]))j--;out.push(pts[j]);px=pts[j][0];py=pts[j][1];i=j+1}return out}
/* ---- setup ---- */
function mk(type,rt,sp,name,o){o=o||{};return{type,name,x:rt[0][0],y:rt[0][1],a:0,rt,ri:1,st:'patrol',sus:0,w:0,sp,hid:0,strip:0,tx:0,ty:0,tm:0,cd:0,lost:0,stk:0,pz:0,key:o.key||0,enf:o.enf||0,sch:o.sch?o.sch.map(a=>[a[0],a[1]]):null,pa:null,pg:null,pt:0,pose:'',act:'',crch:0,cv:0,cvT:1}}
function reset(){lv=LV[cur];walls=BD.concat(lv.w);crates=lv.c;EX=lv.ex;
doors=lv.dr.map(a=>({r:[a[0],a[1],a[2],a[3]],lock:a[4],o:0,a:0,t:0,unl:0,bt:-9}));safes=lv.sf.map(a=>({x:a[0],y:a[1],o:0}));its=lv.it.map(a=>({k:a[0],x:a[1],y:a[2],g:0}));props=lv.pr;rebuild();mkNav();
P={x:lv.st[0],y:lv.st[1],a:-1,dis:'suit',hp:100+SV.arm*50,mhp:100+SV.arm*50,armed:0,cdw:0,cc:0,w:0,rf:SV.rifle,am:[12+12*SV.mag,3+3*SV.kn,6],ld:[0,0,0],rl:0,rlw:-1,item:null,key:0,drag:null,hid:0,pick:null,ill:0,blown:{},ads:0,ap:0,ak:0,run:false,mvx:0,mvy:0,mvm:0};
P.ld[0]=Math.min(CL[0],P.am[0]);P.ld[2]=Math.min(CL[2],P.am[2]);cam={x:P.x,y:P.y};cy=-.8;cp=.65;
flags={seen:0,kills:0,body:0};stats={shots:0,alerts:0};intro=3;shk=0;T=0;fx=[];flash=0;
npcs=lv.t.map(t=>mk('target',t[1],30,t[0],{sch:t[2]})).concat(lv.n.map(s=>mk(s[0],s[1],s[2],null,s[3])));
npcs.forEach(n=>{n.a=Math.atan2(n.rt[1][1]-n.y,n.rt[1][0]-n.x);const p=n.rt[0];if(p[3]){n.pose=p[3];n.act=p[3];n.w=p[2]||5;if(p[4]!=null)n.a=p[4]}});
traps=lv.tr.map(a=>({sx:a[0],sy:a[1],ix:a[2],iy:a[3],r:a[4],dl:a[5],nz:a[6],l:a[7],t:0,used:0}));
pois=lv.po.map(a=>({x:a[0],y:a[1],n:a[2],on:0}));hz=lv.hz;rf=lv.rf?{x:lv.rf[0],y:lv.rf[1]}:null;build()}
function found(m){try{const k=JSON.parse(localStorage.getItem('kd')||'[]');if(!k.includes(m)){k.push(m);localStorage.setItem('kd',JSON.stringify(k))}}catch(e){}}
function killT(n,m){sfx('kill');n.st='dead';n.how=m;found(m);toast(n.name+': '+m+(tg().every(t=>t.st=='dead')?'. All targets down. Reach the exit.':''))}
function slay(n,m){if(n.type=='target')killT(n,m);else{n.st='dead';flags.kills++}}
function boom(x,y,r,nz,l){shk=1;sfx('boom');fx.push({k:'c',x,y,t:.6});fx.push({k:'c',x,y,t:.4});hear(x,y,nz,8);
npcs.forEach(n=>{if(alive(n)&&Math.hypot(n.x-x,n.y-y)<r)slay(n,l)});
if(Math.hypot(P.x-x,P.y-y)<r){P.hp-=60;flash=.5}}
function wpn(){if(state!='play')return;let i=P.w;do{i=(i+1)%3}while(i==2&&!P.rf);P.w=i;P.rl=0;P.rlw=-1;toast('Weapon: '+WN[i])}
function reload(){if(state!='play'||P.rl>0||P.w==1||intro>0)return;const w=P.w;if(P.am[w]<=P.ld[w]){toast(P.am[w]<=0?'Out of ammo':'No spare ammo');return}if(P.ld[w]>=CL[w]){toast('Magazine full');return}P.rl=w==2?1.8:1.1;P.rlw=w;sfx('tick');toast('Reloading')}
function toast(s){const e=$('toast');e.textContent=s;e.style.opacity=1;clearTimeout(tt);tt=setTimeout(()=>e.style.opacity=0,2200)}
function alarm(n){
if(n.type=='guard'){n.st='alert';n.tx=P.x;n.ty=P.y;n.lost=0}else{n.st='flee';n.tm=6}
let nb='';if(P.dis!='suit'&&!P.blown[P.dis]){P.blown[P.dis]=1;nb='. Disguise compromised'}
flags.seen=1;toast((n.type=='guard'?'COVER BLOWN':'You were spotted')+nb);stats.alerts++;sfx('alert');bark(n,n.type=='guard'?'Intruder! Get him!':'Help!');
npcs.forEach(m=>{if(m!=n&&m.type=='guard'&&alive(m)&&m.st=='patrol'&&dist(m,n)<380){m.st='search';m.tx=P.x;m.ty=P.y;m.tm=10}})}
function hear(x,y,r,tm){npcs.forEach(m=>{if(alive(m)&&m.st=='patrol'&&m.type!='target'&&Math.hypot(m.x-x,m.y-y)<r){m.st='search';m.tx=x;m.ty=y;m.tm=tm}})}
function wit(v){npcs.forEach(m=>{if(m!=v&&alive(m)&&see(m,P,280,1.2))alarm(m)})}
function near(list,r){let b=null,bd=r;list.forEach(n=>{const d=dist(n,P);if(d<bd){bd=d;b=n}});return b}
const nearR=(o,r,m)=>Math.hypot(Math.max(r[0]-o.x,0,o.x-r[0]-r[2]),Math.max(r[1]-o.y,0,o.y-r[1]-r[3]))<m;
/* ---- player actions ---- */
function act(){if(state!='play'||intro>0)return;
if(P.pick){P.pick=null;toast('Stopped');return}
if(P.hid){P.hid=0;toast('You step out');return}
if(P.drag){toast('Drop the body first (B)');return}
const tr=traps.find(t=>t.sx&&!t.used&&Math.hypot(t.sx-P.x,t.sy-P.y)<40);
if(tr){tr.used=1;tr.t=tr.dl;toast('Sabotage set. Wait for a target to get close.');wit(null);return}
const po=pois.find(p=>!p.on&&Math.hypot(p.x-P.x,p.y-P.y)<40);
if(po){po.on=1;toast('Poisoned the '+po.n+'. A target must drink it.');wit(null);return}
if(rf&&!P.rf&&Math.hypot(rf.x-P.x,rf.y-P.y)<40){P.rf=1;P.w=2;toast('Sniper rifle taken. X or Tab switches weapons');return}
const it=its.find(i=>!i.g&&Math.hypot(i.x-P.x,i.y-P.y)<36);
if(it){if(P.item)its.push({k:P.item,x:P.x,y:P.y,g:0});P.item=it.k;it.g=1;toast('Picked up: '+ITM[it.k].n+(ITM[it.k].vis?' (conspicuous)':' (concealed)')+'. G throws it');return}
const dr=doors.find(d=>d.lock&&!d.unl&&!P.key&&nearR(P,d.r,34));
if(dr){P.pick={o:dr,k:'door',t:3};toast('Picking the lock...');return}
const sf=safes.find(s=>!s.o&&Math.hypot(s.x-P.x,s.y-P.y)<36);
if(sf){P.pick={o:sf,k:'safe',t:4};toast('Cracking the safe...');return}
const n=near(npcs.filter(alive),40);
if(n){if(n.sus>.45||n.st=='alert'||n.st=='flee'){toast('They noticed you');n.sus=1;return}
const back=ad(n.a,P.a)<1.1,h=hz.find(z=>inR(n.x,n.y,[z[0]-22,z[1]-22,z[2]+44,z[3]+44])),im=P.item?ITM[P.item]:null;
if(n.type=='target'){killT(n,h?h[4]:im?im.m:back?'Garrote':'Neck snap');if(h)n.hid=1}else{n.st='down';toast('Knocked out')}
if(im){hear(P.x,P.y,50,4);sfx('knife');if(im.br){P.item=null}}
wit(n);return}
const b=near(npcs.filter(m=>!alive(m)&&!m.hid),40);
if(b){let msg='';if(b.key&&!b.kt){b.kt=1;P.key=1;msg='Keycard taken. '}
if(b.type!='target'&&!b.strip&&b.type!=P.dis){P.dis=b.type;b.strip=1;msg+='Disguise: '+b.type}
toast(msg||'Nothing to take')}}
function hide(){if(state!='play')return;
if(P.hid){P.hid=0;toast('You step out');return}
if(P.drag){dragT();return}
const b=near(npcs.filter(m=>!alive(m)&&!m.hid),45),c=crates.find(c=>Math.hypot(c[0]-P.x,c[1]-P.y)<70);
if(b&&c){b.hid=1;b.x=c[0];b.y=c[1];toast('Body hidden');return}
if(c&&!P.pick){P.hid=1;toast('Hiding in the crate. Move to come out');return}
toast(b?'Stand next to a crate':'Nothing to hide in')}
function dragT(){if(state!='play'||intro>0||P.pick)return;
if(P.drag){const b=P.drag,c=crates.find(c=>Math.hypot(c[0]-b.x,c[1]-b.y)<60),h=hz.find(z=>inR(b.x,b.y,[z[0]-22,z[1]-22,z[2]+44,z[3]+44]));
if(h){b.hid=1;toast('Body disposed of')}else if(c){b.hid=1;b.x=c[0];b.y=c[1];toast('Body hidden')}else toast('Body dropped');P.drag=null;return}
const b=near(npcs.filter(m=>!alive(m)&&!m.hid),42);if(!b){toast('No body in reach');return}P.drag=b;toast('Dragging the body. B drops it, or hides it near a crate or water')}
function throwIt(){if(state!='play'||intro>0||P.pick||P.drag)return;if(!P.item){toast('Nothing to throw');return}
const k=P.item,im=ITM[k];P.item=null;let d=10,hn=null;
for(;d<230;d+=6){const x=P.x+Math.cos(P.a)*d,y=P.y+Math.sin(P.a)*d;if(wallAt(x,y)||crates.some(c=>Math.abs(x-c[0])<16&&Math.abs(y-c[1])<16))break;const n=npcs.find(m=>alive(m)&&Math.hypot(m.x-x,m.y-y)<12);if(n){hn=n;break}}
const lx=P.x+Math.cos(P.a)*(d-6),ly=P.y+Math.sin(P.a)*(d-6);fx.push({k:'s',x:P.x,y:P.y,x2:lx,y2:ly,t:.15});fx.push({k:'c',x:lx,y:ly,t:.5});
if(hn){if(hn.type=='target')killT(hn,'Thrown object');else{hn.st='down';toast('Knocked out')}}
hear(lx,ly,im.th,6);if(!im.br)its.push({k,x:lx,y:ly,g:0});else if(!hn)toast('The bottle shatters');
sfx(im.br?'coin':'knife');wit(hn)}
function fire(){if(state!='play'||P.cdw>0||intro>0||P.rl>0||P.pick||P.hid||P.drag)return;const wi=P.w,w=WP[wi],has=wi==1?P.am[1]:P.ld[wi];
if(has<=0){if(wi!=1&&P.am[wi]>0)reload();else{toast('Out of ammo');P.cdw=.5}return}
P.am[wi]--;if(wi!=1)P.ld[wi]--;stats.shots++;sfx(wi==2?'rifle':wi==1?'knife':'sil');P.cdw=w[3];P.armed=w[4];if(w[2])hear(P.x,P.y,w[2],6);
const spr=(P.ads?(wi==2?.004:.012):(wi==2?.07:.075))+(P.mvm?.025:0),a=(P.aa==null?P.a:P.aa)+(Math.random()*2-1)*spr,tn=P.ads?Math.tan(P.ap):0;
let h=null,e=w[1],br=null,hd=0;
for(let d=10;d<w[1];d+=6){const x=P.x+Math.cos(a)*d,y=P.y+Math.sin(a)*d,hh=38+d*tn;
if(hh<0){e=d;break}
if(wallAt(x,y)&&hh<80){e=d;break}
if(hh<30&&crates.some(c=>Math.abs(x-c[0])<16&&Math.abs(y-c[1])<16)){e=d;break}
br=traps.find(t=>!t.sx&&!t.used&&Math.hypot(t.ix-x,t.iy-y)<14&&hh<50);if(br){e=d;break}
const n=npcs.find(m=>alive(m)&&Math.hypot(m.x-x,m.y-y)<12&&hh<=(m.crch?36:56));if(n){h=n;hd=hh>(n.crch?28:44);e=d;break}}
fx.push({k:'s',x:P.x,y:P.y,x2:P.x+Math.cos(a)*e,y2:P.y+Math.sin(a)*e,t:.12,p:1});fx.push({k:'m',t:.07,w:wi});recoil=wi==2?1.7:wi==0?.8:.4;P.rc=1;
if(br){br.used=1;boom(br.ix,br.iy,br.r,br.nz,br.l)}else if(h){slay(h,w[5]);hitT=performance.now();if(hd&&h.type!='target')toast('Headshot')}
wit(h)}
function coin(){if(state!='play'||P.cc>0)return;P.cc=1;const d=Math.min(150,ray(P.x,P.y,P.a,150)-10),x=P.x+Math.cos(P.a)*d,y=P.y+Math.sin(P.a)*d;
fx.push({k:'c',x,y,t:.6});hear(x,y,230,5);toast('Distraction thrown');sfx('coin')}
/* ---- doors ---- */
function doorsUpd(dt){let ch=0;
doors.forEach(d=>{const r=d.r;let want=false;
if(nearR(P,r,26)){if(!d.lock||P.key||d.unl){want=true;if(d.lock&&!d.unl){d.unl=1;toast('Keycard accepted');sfx('tick')}}else if(T-d.bt>2.5){d.bt=T;toast('Locked. Pick the lock (E) or find a keycard.')}}
for(const n of npcs)if(alive(n)&&nearR(n,r,24)&&(!d.lock||n.type!='civ')){want=true;break}
if(want)d.t=1.2;else d.t-=dt;
const o=d.t>0?1:0;
if(o!=d.o){if(!o){const inside=q=>inR(q.x,q.y,[r[0]-12,r[1]-12,r[2]+24,r[3]+24]);if(inside(P)||npcs.some(n=>alive(n)&&inside(n))){d.t=.3;return}}d.o=o;ch=1}});
if(ch)rebuild()}
/* ---- NPC AI ---- */
function coverFor(n){let best=null,bd=1e9;crates.forEach(c=>{const dd=Math.hypot(c[0]-n.x,c[1]-n.y);if(dd>230)return;const ux=c[0]-P.x,uy=c[1]-P.y,m=Math.hypot(ux,uy)||1;if(m<70)return;const px=c[0]+ux/m*26,py=c[1]+uy/m*26;if(hit({x:px,y:py}))return;if(dd<bd){bd=dd;best=[px,py]}});return best}
function upN(n,dt){
if(!alive(n))return;
if(n.st!='patrol')n.pose='';
const d=dist(n,P),guard=n.type=='guard',range=guard?250:200,sp=see(n,P,range);
const eff=effD(),tre=zone(P.x,P.y)>lvl(eff),ill=P.armed>0||P.ill>0||!!P.drag||!!(P.item&&ITM[P.item].vis);
let r=0;if(sp){if(ill)r=1.2;else if(n.type!='civ'&&tre)r=P.run?1.8:1.2;else if(eff!='suit'&&n.type==eff&&(guard||n.type=='staff')){if(n.enf)r=1;else if(d<70)r=.22}
if(r)r*=1.2-d/range*.7}
n.sus=Math.max(0,Math.min(1,n.sus+(r?r*dt:-.4*dt)));if(n.sus>.3&&!n.b1){n.b1=1;bark(n,n.enf&&!ill&&!tre?"I don't know you...":guard?'Hey, you there!':'Who are you?')}else if(n.sus<.05)n.b1=0;
if(n.sus>=1&&n.st!='alert'&&n.st!='flee'){if(n.type=='target'){n.st='flee';n.tm=6}else alarm(n)}
const go=(x,y,s)=>{if(Math.hypot(x-n.x,y-n.y)<4)return 1;let tx=x,ty=y;n.pt-=dt;
if(!clear(n.x,n.y,x,y)){if((!n.pa||!n.pa.length||!n.pg||Math.hypot(n.pg[0]-x,n.pg[1]-y)>24)&&n.pt<=0){n.pg=[x,y];n.pa=findPath(n.x,n.y,x,y,n.type=='civ')||[];n.pt=.5}
while(n.pa&&n.pa.length&&Math.hypot(n.pa[0][0]-n.x,n.pa[0][1]-n.y)<8)n.pa.shift();if(n.pa&&n.pa.length){tx=n.pa[0][0];ty=n.pa[0][1]}}else n.pa=null;
const dx=tx-n.x,dy=ty-n.y,m=Math.hypot(dx,dy)||1,ox=n.x,oy=n.y;mv(n,dx/m*s*dt,dy/m*s*dt);n.a=Math.atan2(dy,dx);
if(Math.hypot(n.x-ox,n.y-oy)<s*dt*.3)n.stk+=dt;else n.stk=0;return 0};
if(n.st=='patrol'){
if(n.sch&&n.sch.length&&T>=n.sch[0][0]){const s=n.sch.shift();n.rt=s[1];n.ri=0;n.w=0;n.pose='';n.pa=null}
if(n.w>0){n.w-=dt;if(n.act){if(n.face!=null)n.a=n.face}else n.a+=Math.sin(T*1.5+n.x)*dt*.8}
else{n.pose='';n.act='';const p=n.rt[n.ri];if(go(p[0],p[1],n.sp)){n.w=p[2]!=null?p[2]:1+Math.random()*1.5;n.act=p[3]||'';n.face=p[4]!=null?p[4]:null;n.pose=n.act;if(n.face!=null)n.a=n.face;n.ri=(n.ri+1)%n.rt.length}}
if(n.stk>3){const p=n.rt[n.ri];n.x=p[0];n.y=p[1];n.stk=0}}
else if(n.st=='search'){n.tm-=dt;go(n.tx,n.ty,n.sp*1.7);if(n.tm<=0||n.stk>3){n.st='patrol';n.stk=0;n.pa=null;
let b=0,bd=1e9;n.rt.forEach((p,i)=>{const q=Math.hypot(p[0]-n.x,p[1]-n.y);if(q<bd){bd=q;b=i}});n.ri=b}}
else if(n.st=='flee'){n.tm-=dt;const a=Math.atan2(n.y-P.y,n.x-P.x);mv(n,Math.cos(a)*105*dt,Math.sin(a)*105*dt);n.a=a;if(n.tm<=0)n.st='patrol'}
else if(n.st=='alert'){
const shoot=()=>{n.cd-=dt;if(n.cd<=0&&d<300){n.cd=.8;if(Math.random()<.45){P.hp-=9;flash=.3;shk=.5}sfx('shot2');fx.push({k:'s',x:n.x,y:n.y,x2:P.x,y2:P.y,t:.08,r:1})}};
if(see(n,P,300,3.2)){n.lost=0;n.tx=P.x;n.ty=P.y;n.a=Math.atan2(P.y-n.y,P.x-n.x);
if(!n.cv||Math.hypot(n.cvp[0]-P.x,n.cvp[1]-P.y)>140){n.cv=d>110?coverFor(n):0;n.cvp=[P.x,P.y];n.cvT=1;if(n.cv)bark(n,'Taking cover!')}
if(n.cv){if(go(n.cv[0],n.cv[1],110)){n.cvT-=dt;if(n.cvT<=0){n.crch=!n.crch;n.cvT=n.crch?1.2+Math.random()*1.2:.9}if(!n.crch)shoot()}else n.crch=0}
else{n.crch=0;if(d>150)go(P.x,P.y,100);shoot()}}
else{n.crch=0;n.cv=0;n.lost+=dt;go(n.tx,n.ty,100);if(n.lost>7||n.stk>3){n.st='search';n.tm=6;n.stk=0}}}
if(n.st!='alert'){n.crch=0;n.cv=0}
if(n.type!='target'&&alive(n)&&n.st!='flee')npcs.forEach(b=>{if(!alive(b)&&!b.hid&&!b.found&&see(n,b,220,.9)){b.found=1;flags.body=1;toast('BODY DISCOVERED');bark(n,'Body! Somebody is dead!');
if(guard){n.st='search';n.tx=b.x;n.ty=b.y;n.tm=14}else{n.st='flee';n.tm=6}
npcs.forEach(m=>{if(m.type=='guard'&&alive(m)&&m.st=='patrol'&&dist(m,b)<420){m.st='search';m.tx=b.x;m.ty=b.y;m.tm=12}})}})}
const keys={};let joy=null,mouse={x:0,y:0,t:-9},mvA=-1;
function update(dt){
if(intro>0){intro-=dt;return}
shk=Math.max(0,shk-dt*2);T+=dt;P.armed=Math.max(0,P.armed-dt);P.cdw-=dt;P.cc-=dt;flash=Math.max(0,flash-dt);P.ill=Math.max(0,P.ill-dt);
if(P.rlw>=0){P.rl-=dt;if(P.rl<=0){P.ld[P.rlw]=Math.min(CL[P.rlw],P.am[P.rlw]);P.rlw=-1;P.rl=0;sfx('tick')}}
let mx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),my=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
if(joy){mx=joy.dx;my=joy.dy}
const m=Math.hypot(mx,my);P.run=false;P.mvm=0;
if(P.pick){if(m>.15){P.pick=null;toast('Interrupted')}else{P.pick.t-=dt;P.ill=.4;if(P.pick.t<=0){const o=P.pick.o;if(P.pick.k=='door'){o.unl=1;toast('Lock picked')}else{o.o=1;P.key=1;toast('Safe cracked. Keycard taken.')}P.pick=null;sfx('tick')}}}
else if(P.hid){if(m>.15){P.hid=0;toast('You step out')}}
else if(m>.15){P.run=!!(keys.shift||runT)&&!P.ads;const sp=(P.run?150:88)*Math.min(1,m)*(P.drag?.5:1)*(P.ads?.45:1),f=-my/m,r=mx/m,c=Math.cos(cy),sn=Math.sin(cy),dx=f*c-r*sn,dy=f*sn+r*c;mv(P,dx*sp*dt,dy*sp*dt);P.mvx=dx;P.mvy=dy;P.mvm=1}
P.a=cy;
if(P.drag){const b=P.drag,tx=P.x-P.mvx*22,ty=P.y-P.mvy*22;if(wallAt(tx,ty)){b.x=P.x;b.y=P.y}else{b.x+=(tx-b.x)*Math.min(1,dt*10);b.y+=(ty-b.y)*Math.min(1,dt*10)}b.a=Math.atan2(P.mvy,P.mvx||1)}
doorsUpd(dt);
npcs.forEach(n=>{upN(n,dt);if(n.pz>0&&alive(n)){n.pz-=dt;if(n.pz<=0)killT(n,'Poisoned')}});
pois.forEach(p=>{if(p.on)npcs.forEach(n=>{if(n.type=='target'&&alive(n)&&!n.pz&&Math.hypot(n.x-p.x,n.y-p.y)<30){n.pz=4;p.on=0;toast('A target drank the '+p.n)}})});
traps.forEach(t=>{if(t.t>0){t.t-=dt;if(t.t<=0)boom(t.ix,t.iy,t.r,t.nz,t.l)}});
fx.forEach(f=>f.t-=dt);fx=fx.filter(f=>f.t>0);
cam.x+=(P.x-cam.x)*Math.min(1,dt*6);cam.y+=(P.y-cam.y)*Math.min(1,dt*6);
if(P.hp<=0)end(0);
else if(tg().every(n=>n.st=='dead')&&Math.hypot(P.x-EX[0],P.y-EX[1])<36)end(1)}
