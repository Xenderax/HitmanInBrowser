// stairs, upstairs guests, and the highlight sense (hold Q)
function stairH(x,y){const s=flights.find(s=>inR2(x,y,s.r));return s?80*Math.max(0,Math.min(1,1-s.t(x,y)/120)):80;}
const setup1=setup;
let bins=[];
const overlaps=(x,y,w,h)=>LV[cur].w.concat(BD,LV[cur].c.map(c=>[c[0]-16,c[1]-16,32,32]),LV[cur].dr,flights.map(f=>f.r),bins).some(a=>x<a[0]+a[2]&&x+w>a[0]&&y<a[1]+a[3]&&y+h>a[1]);
function spot(w,h,pad,rev){
  const X=NX*CS-w-60,Y=NY*CS-h-60;
  for(let i=60;i<=X;i+=40)for(let j=60;j<=Y;j+=40){const x=rev?X+60-i:i,y=rev?Y+60-j:j;if(!overlaps(x-pad,y-pad,w+2*pad,h+2*pad))return[x,y];}
}
setup=()=>{
  bins=[];setup1();P.bin=0;
  for(const rev of[0,1]){
    const p=spot(150,50,30,rev);if(!p)continue;
    const[X,Y]=p,f={r:[X,Y,150,50],t:x=>x-X,at:t=>[X+t,Y+25]};
    f.foot=(x,y)=>inR2(x,y,f.r)&&x-X>120;flights.push(f);
    for(let i=0;i<8;i++){const t=7.5+i*15,h=80*(1-t/120);prop(X+t,Y+25,h/2,15,h,50,'#c2a071');}
  }
  for(let i=0;i<3;i++){
    const p=spot(50,34,14,i%2);if(!p)break;
    const[X,Y]=p;bins.push([X,Y,50,34]);if(typeof dumpster=='function')dumpster(X+25,Y+17);
  }
  const W=NX*CS,H=NY*CS,cw=(W-40)/Math.round(W/340),ch=(H-40)/Math.round(H/300);
  const wall=(x,y,w,h)=>{
    const r=[x,y,w,h];
    if(flights.some(f=>x<f.r[0]+f.r[2]+40&&x+w>f.r[0]-40&&y<f.r[1]+f.r[3]+20&&y+h>f.r[1]-20)||hatches.some(o=>inR2(o.x,o.y,r,30))||pipes.some(o=>inR2(o[0],o[1],r,20)))return;
    parts.push(r);slab(r,110,62,'#e6dccb').material.map=getTex('plaster',1,1);
  };
  let n=0;
  for(let x=20;x<W-30;x+=cw)for(let y=20;y<H-30;y+=ch,n++){
    if(x>20){const l=(ch-90)/2;wall(x,y,12,l);wall(x,y+ch-l,12,l);}
    if(y>20){const l=(cw-90)/2;wall(x,y,l,12);wall(x+cw-l,y,l,12);}
    wall(x+cw*.72,y+ch*.72,60,32);
    const kind=n%3==1?'guard':'civ',gx=x+cw*.3,gy=y+ch*.3;
    const g={civ:kind=='civ',x:gx,y:gy,a:0,cd:0,i:0,rt:[[gx,gy],[x+cw*.62,y+ch*.55]],m:person({type:kind,role:kind,seed:n+2,f:n%2==0})};
    g.m.userData.dress(kind);up3.add(g.m);ups.push(g);
  }
  for(const[x,y]of pipes)slab([x-6,y-6,12,12],84,10,'#8d99a0');
};
const binNear=()=>bins.find(b=>Math.hypot(b[0]+25-P.x,b[1]+17-P.y)<55);
addEventListener('keydown',e=>{
  if(e.key.toLowerCase()!='e'||state!='play'||P.up||e.repeat||(!P.bin&&(!binNear()||(!P.drag&&npcs.some(n=>!alive(n)&&!n.hid&&Math.hypot(n.x-P.x,n.y-P.y)<40)))))return;
  e.stopImmediatePropagation();
  if(P.drag){P.drag.hid=1;P.drag=null;return toast('Body dumped');}
  P.bin=!P.bin;toast(P.bin?'Hiding. E to climb out':'Out of the dumpster');
},true);
const see1=see;see=(n,t,r,f)=>!(t===P&&P.bin)&&see1(n,t,r,f);
// stair rects are walkable but are not gallery floors
const shade=update;
update=dt=>{
  const at=(x,y)=>flights.find(f=>inR2(x,y,f.r)),x=P.x,y=P.y,a=at(x,y);
  shade(dt);
  if(P.bin){P.x=x;P.y=y;return;}
  const b=at(P.x,P.y);
  if(!P.up){if(a&&b===a&&a.foot(x,y)&&!a.foot(P.x,P.y)){if(P.drag){P.x=x;P.y=y;}else P.up=1;}}
  else if(a&&b===a&&!a.foot(x,y)&&a.foot(P.x,P.y))P.up=0;
  else if((a&&!b&&a.t(P.x)>0)||(b&&!a&&b.t(x)>0)){P.x=x;P.y=y;}
};
const sg=new THREE.Group(),unit=new THREE.BoxGeometry(1,1,1),smat={};scene.add(sg);
let sn=0;
function mark(x,y,z,w,h,d,c){
  let m=sg.children[sn];
  if(!m){m=new THREE.Mesh(unit);m.renderOrder=999;sg.add(m);}
  sn++;m.visible=true;m.position.set(x,z,y);m.scale.set(w,h,d);
  m.material=smat[c]??=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.5,depthTest:false,depthWrite:false});
}
function sense(){
  sn=0;for(const m of sg.children)m.visible=false;
  if(!keys.q)return;
  for(const n of npcs)if(!n.hid)mark(n.x,n.y,28,14,52,14,n.type=='target'?'#ff2030':'#ffffff');
  for(const g of ups)mark(g.x,g.y,108,14,52,14,'#ffffff');
  for(const[x,y]of pipes)mark(x,y,40,9,80,9,'#20d8ff');
  for(const s of flights){const[x,y,w,d]=s.r;mark(x+w/2,y+d/2,40,w,3,d,'#20d8ff');}
  for(const i of its)if(!i.g)mark(i.x,i.y,14,14,14,14,'#40ff60');
  for(const s of safes)if(!s.o)mark(s.x,s.y,16,18,22,18,'#40ff60');
  for(const[x,y]of bins)mark(x+25,y+17,20,50,40,34,'#40ff60');
  for(const c of crates2)if(!c.used)mark(c.x,c.y,90,28,24,28,'#40ff60');
}
const draw0=draw;draw=()=>{sense();draw0();};
setup();
