// upper floors: one gallery above each target's first route stop, at ledge height
METH.push('Dropped from above');
let up3,flights=[],floors=[],parts=[],hatches=[],crates2=[],ups=[];
const inR2=(x,y,r,p=0)=>x>r[0]-p&&x<r[0]+r[2]+p&&y>r[1]-p&&y<r[1]+r[3]+p;
const clearUp=(a,b)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/8);for(let i=1;i<n;i++)if(parts.some(w=>inR2(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,w)))return false;return true;};
const onFloor=(x,y)=>(floors.some(f=>inR2(x,y,f))||flights.some(s=>inR2(x,y,s.r)))&&!parts.some(w=>inR2(x,y,w,8));
function slab(r,h,t,c,op){
  const m=prop(r[0]+r[2]/2,r[1]+r[3]/2,h,r[2],t,r[3],c);
  if(op){m.material.transparent=true;m.material.opacity=op;m.material.depthWrite=false;m.castShadow=false;}
  up3.add(m);return m;
}
const setup0=setup;
setup=()=>{
  setup0();flights=[];parts=[];hatches=[];crates2=[];ups=[];
  if(up3)scene.remove(up3);up3=new THREE.Group();scene.add(up3);
  const W=NX*CS,H=NY*CS;floors=[[20,20,W-40,H-40]];
  slab(floors[0],76,6,'#d8c3a5').material.map=getTex('wood',W/200,H/200);
  for(const t of LV[cur].t){
    const[px,py]=t[1][0];hatches.push({x:px,y:py});slab([px-18,py-18,36,36],81,3,'#d33');
    const m=prop(px+90,py+60,90,26,22,26,'#3a8f52');up3.add(m);crates2.push({x:px+90,y:py+60,m});
  }
};
const update1=update;
update=dt=>{
  update1(dt);
  const high=!!P.up&&stairH(P.x,P.y)>70;up3.visible=high;lvG.visible=!high;
  for(const g of ups){
    const u=g.m.userData;
    if(!g.down){
      const dx=P.x-g.x,dy=P.y-g.y,d=Math.hypot(dx,dy),off=Math.atan2(dy,dx)-g.a;
      if(!P.up)g.hot=0;else if(!g.civ&&d<200&&Math.cos(off)>.55&&clearUp(g,P))g.hot=1;
      const[tx,ty]=g.hot?[P.x,P.y]:g.civ&&ups.some(o=>o.hot&&!o.down)?[2*g.x-P.x,2*g.y-P.y]:g.rt[g.i],mx=tx-g.x,my=ty-g.y,m=Math.hypot(mx,my);
      if(m<(g.hot?30:5)){if(!g.hot)g.i^=1;}
      else{const s=(g.hot?105:40)*dt/m;g.a=Math.atan2(my,mx);if(onFloor(g.x+mx*s,g.y+my*s)){g.x+=mx*s;g.y+=my*s;}else if(!g.hot)g.i^=1;}
      g.cd-=dt;
      if(g.hot&&d<36&&g.cd<=0){g.cd=.9;P.hp-=25;flash=.3;sfx('knife');}
    }
    g.m.position.set(g.x,79,g.y);g.m.rotation.y=-g.a;u.dead=!!g.down;anim(g.m,g.x,g.y,false,'');
    if(u.ring)u.ring.visible=false;
    if(u.sus){u.sus.visible=!g.down&&!!g.hot;u.sus.material.color.set('#c8202a');}
  }
};
// capture E while upstairs so it cannot reach people on the floor below
addEventListener('keydown',e=>{
  if(e.key.toLowerCase()!='e'||state!='play'||!P.up)return;
  e.stopImmediatePropagation();if(e.repeat)return;
  const by=(o,r)=>Math.hypot(o.x-P.x,o.y-P.y)<r;
  const g=ups.find(g=>!g.down&&by(g,45)),c=crates2.find(c=>!c.used&&by(c,50)),h=hatches.find(h=>!h.used&&by(h,40));
  if(g){g.down=1;sfx('knife');return toast(g.civ?'Guest subdued':'Guard subdued');}
  if(h){
    const t=npcs.find(n=>n.type=='target'&&alive(n)&&Math.hypot(n.x-h.x,n.y-h.y)<80);
    if(!t)return toast('Wait for your target to pass under the hatch');
    h.used=1;return slay(t,'Dropped from above');
  }
  if(c){c.used=1;c.m.visible=false;inv=GAD.map(g=>g[1]);P.key=1;return toast('Gadgets refilled and keycard taken');}
},true);
setup();
