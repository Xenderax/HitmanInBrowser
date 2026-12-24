/* Third-person camera: smoothed follow, over-the-shoulder offset (Y swaps shoulder), wheel zoom, wall collision, wall fade, recoil, bob, scope sway and crosshair-accurate aim. */
const CAM={init:0,sd:1,sdK:1,D:135,last:0,ax:0,az:0,bobP:0};
addEventListener('wheel',e=>{if(state=='play'&&!P.ads)CAM.D=Math.max(90,Math.min(190,CAM.D+(e.deltaY>0?10:-10)))},{passive:true});
function fadeWalls(cx,cy_,cz){const px=P.x,pz=P.y,dx=px-cx,dz=pz-cz;
wm.forEach(w=>{const r=w.r,x0=r[0]-3,x1=r[0]+r[2]+3,z0=r[1]-3,z1=r[1]+r[3]+3;let t0=0,t1=1,ok=true;
[[-dx,cx-x0],[dx,x1-cx],[-dz,cz-z0],[dz,z1-cz]].forEach(pq=>{const p=pq[0],q=pq[1];if(Math.abs(p)<1e-9){if(q<0)ok=false}else{const t=q/p;if(p<0){if(t>t0)t0=t}else if(t<t1)t1=t}});
const hit=ok&&t0<t1&&(cy_+(40-cy_)*t1)<w.h,tg=hit?.16:1;w.ms.forEach(m=>{m.opacity+=(tg-m.opacity)*.25;m.depthWrite=m.opacity>.97})})}
function camUpdate(k){
const now=performance.now(),dt=Math.min(.05,Math.max(.001,(now-CAM.last)/1000||.016));CAM.last=now;
if(!CAM.init||k>.5){CAM.ax=P.x;CAM.az=P.y;CAM.init=1}else{const f=1-Math.exp(-dt*(P.ads?30:15));CAM.ax+=(P.x-CAM.ax)*f;CAM.az+=(P.y-CAM.az)*f}
CAM.sdK+=(CAM.sd-CAM.sdK)*(1-Math.exp(-dt*9));P.ak+=((P.ads?1:0)-P.ak)*(1-Math.exp(-dt*14));recoil*=Math.exp(-dt*9);
const cs=Math.cos(cy),sn=Math.sin(cy),rx=-sn,ry=cs,A=P.ak,mvK=P.mvm?1:0,run=(keys.shift||runT)&&mvK?1:0;
const bd=CAM.D*Math.cos(cp)*(1-A)+58*A,h0=(46+CAM.D*Math.sin(cp))*(1-A)+52*A,so=(20*(1-A)+15*A)*CAM.sdK;
let ox=-cs*bd+rx*so,oz=-sn*bd+ry*so;const ds=Math.hypot(ox,oz)||1,hit=ray(P.x,P.y,Math.atan2(oz,ox),ds+18),al=Math.min(ds,Math.max(14,hit-16)),f=al/ds;ox*=f;oz*=f;
let cx=CAM.ax+ox,cz=CAM.az+oz,cyy=46+(h0-46)*(.35+.65*f),lx=CAM.ax+cs*100+rx*so*f,lz=CAM.az+sn*100+ry*so*f,ly=36;
if(A>.002)ly+=(38+Math.tan(P.ap||0)*100-ly)*A;
CAM.bobP+=dt*(run?11:7)*mvK;cyy+=Math.sin(CAM.bobP)*(run?1.1:.5)*mvK*(1-A);cyy+=recoil*.8;ly+=recoil*4;
if(A>.5&&P.w==2){lx+=Math.sin(now*.0011)*.9*A;lz+=Math.cos(now*.0009)*.9*A;ly+=Math.sin(now*.0013)*.7*A}
cx+=(WW/2-cx)*k;cz+=(WH/2+380-cz)*k;cyy+=(820-cyy)*k;lx+=(WW/2-lx)*k;lz+=(WH/2-lz)*k;ly*=1-k;
const sh=shk*shk*5;camera.position.set(cx+(Math.random()-.5)*sh,cyy+(Math.random()-.5)*sh,cz+(Math.random()-.5)*sh);camera.lookAt(lx,ly,lz);
camera.fov+=((P.ads?(P.w==2?22:46):62+run*7+mvK*2)-camera.fov)*(1-Math.exp(-dt*10));camera.updateProjectionMatrix();camera.updateMatrixWorld();
fadeWalls(cx,cyy,cz);
/* crosshair aim: bullets converge on the point the crosshair rests on */
const dv=new THREE.Vector3();camera.getWorldDirection(dv);let t=dv.y<-.015?(36-camera.position.y)/dv.y:600;t=Math.max(24,Math.min(900,t));
const dd=Math.hypot(camera.position.x+dv.x*t-P.x,camera.position.z+dv.z*t-P.y),ddc=P.ads?Math.max(50,Math.min(900,dd)):Math.max(140,Math.min(420,dd));
P.aa=k>0?null:cy+Math.atan2(so*f,ddc);P.ad=ddc}
