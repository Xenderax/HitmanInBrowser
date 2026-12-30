// rounded, smoother geometry for every model built after this file
{
  const Box=THREE.BoxGeometry;
  THREE.BoxGeometry=function(w=1,h=1,d=1,...seg){
    const min=Math.min(w,h,d);
    if(seg.length||min<=0||Math.max(w,h,d)>60||(w==1&&h==1&&d==1))return new Box(w,h,d,...seg);
    const r=min*.3,g=new Box(w,h,d,4,4,4),p=g.attributes.position,n=g.attributes.normal;
    const size=[w,h,d],v=new THREE.Vector3(),c=new THREE.Vector3(),half=new THREE.Vector3(w/2-r,h/2-r,d/2-r),neg=half.clone().negate();
    for(let i=0;i<p.count;i++){
      v.fromArray(size.map((s,k)=>{const a=p.array[i*3+k];return Math.abs(Math.abs(a)-s/4)<1e-4?Math.sign(a)*(s/2-r):a;}));
      c.copy(v).clamp(neg,half);v.sub(c).normalize();n.setXYZ(i,v.x,v.y,v.z);v.multiplyScalar(r).add(c);p.setXYZ(i,v.x,v.y,v.z);
    }
    return g;
  };
  const smooth=(k,i,min)=>{const G=THREE[k];THREE[k]=function(...a){if(a[i]===undefined||a[i]>=7)a[i]=Math.max(a[i]||0,min);return new G(...a);};};
  smooth('CylinderGeometry',3,28);smooth('SphereGeometry',1,36);smooth('SphereGeometry',2,24);
}
// detailed 1024px surfaces
const HD={};
paintTex=function(kind){
  let base=HD[kind];
  if(!base){
    const S=LQ?256:1024,cv=document.createElement('canvas');cv.width=cv.height=S;
    const g=cv.getContext('2d');g.scale(S/1024,S/1024);
    const R_=Math.random,fill=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
    const line=(c,w,pts)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();};
    const grain=n=>{for(let i=0;i<n;i++)fill(R_()<.5?'#0001':'#fff1',R_()*1024,R_()*1024,3,3);};
    if(kind=='wood'||kind=='parquet'){
      for(let y=0;y<1024;y+=128){
        const off=R_()*512;
        for(let x=-off;x<1024;x+=512){fill(`hsl(26,42%,${27+R_()*13}%)`,x,y,512,128);fill('#1a0e0699',x,y,4,128);}
        for(let k=0;k<16;k++){const a=y+R_()*128;line('#2a150833',1+R_()*2,[[0,a],[340,a+R_()*10-5],[680,a+R_()*10-5],[1024,a]]);}
        fill('#1a0e06aa',0,y,1024,4);
      }
    }else if(kind=='marble'){
      for(let x=0;x<1024;x+=512)for(let y=0;y<1024;y+=512){
        fill((x+y)%1024?'#cfc9bf':'#ece7dc',x,y,512,512);
        for(let k=0;k<9;k++){let a=x+R_()*512,b=y;const p=[];while(b<=y+512){p.push([a,b]);a+=R_()*70-35;b+=32;}line(k<2?'#6d665c88':'#8a827544',k<2?3:1.5,p);}
        line('#8f887c',5,[[x,y],[x+512,y],[x+512,y+512]]);
      }
    }else if(kind=='carpet'){
      fill('#6e1f2a',0,0,1024,1024);
      for(let x=0;x<=1024;x+=128)for(let y=0;y<=1024;y+=128){line('#c59a4a88',4,[[x,y-44],[x+44,y],[x,y+44],[x-44,y],[x,y-44]]);fill('#c59a4a',x-5,y-5,10,10);}
      grain(30000);
    }else if(kind=='plaster'){
      fill('#ddd3c2',0,0,1024,1024);grain(14000);
      fill('#5a3d2b',0,700,1024,324);fill('#c9a66b',0,690,1024,18);
      for(let x=30;x<1024;x+=256){line('#2e1d12',8,[[x,750],[x+196,750],[x+196,980],[x,980],[x,750]]);line('#8a6446',3,[[x+14,964],[x+14,766],[x+180,766]]);}
    }else{
      fill('#8d8f8c',0,0,1024,1024);
      for(let i=0;i<90;i++){g.fillStyle=R_()<.5?'#0000000d':'#ffffff0d';g.beginPath();g.arc(R_()*1024,R_()*1024,20+R_()*90,0,7);g.fill();}
      grain(18000);line('#5c5e5c',5,[[0,512],[1024,512]]);line('#5c5e5c',5,[[512,0],[512,1024]]);
    }
    base=HD[kind]=new THREE.CanvasTexture(cv);base.wrapS=base.wrapT=THREE.RepeatWrapping;base.anisotropy=8;
  }
  return base;
};
