/* Procedural weapon and item models. Barrel points along local -Y, the top of the weapon is +X, sideways is Z. The grip sits at the origin. */
const wbx=(w,h,d)=>new THREE.BoxGeometry(w,h,d),wcy=(a,b,h,s)=>new THREE.CylinderGeometry(a,b,h,s||8);
function weaponModel(kind){
const g=new THREE.Group(),dk=MW('#2a2e34',.42,.35),pl=MW('#14161a',.7,.05),st=MW('#a3abb4',.3,.6),wd=MW('#5b3b22',.6,0),lens=new THREE.MeshBasicMaterial({color:'#4a8cff'}),muz=new THREE.Object3D();
const A=(geo,m,x,y,z,rz)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);if(rz)q.rotation.z=rz;q.castShadow=true;g.add(q);return q};
if(kind=='pistol'){A(wbx(2,9.5,1.6),dk,2.9,-4.2,0);A(wbx(.7,.8,1.2),pl,4.2,-.4,0);A(wbx(.7,.8,.5),pl,4.0,-8.2,0);A(wbx(1.4,8,1.3),pl,1.4,-3.6,0);A(wbx(5.2,2,1.5),pl,-1.2,-.6,0,-.2);A(wbx(.5,3.4,1.1),pl,.1,-3.3,0);A(wbx(.8,1.6,1.4),dk,-3.8,-1,0,-.2);
A(wcy(.55,.55,3,8),st,2.9,-11,0);A(wcy(1.15,1.15,10.5,12),dk,2.9,-17,0);A(wcy(.9,.9,.5,10),pl,2.9,-22.4,0);muz.position.set(2.9,-22.7,0)}
else if(kind=='rifle'){A(wbx(3.6,14,2.4),dk,2.6,-5,0);A(wbx(.9,13,1.4),pl,4.7,-5,0);A(wbx(3.4,11,2),pl,2.3,11,0);A(wbx(5.4,1.4,2.3),pl,1.9,16.8,0);A(wbx(5,2,1.7),pl,-1.8,-.4,0,-.22);A(wbx(7.4,2.4,1.9),pl,-3.8,-7,0,.12);
A(wbx(3.2,14,2.8),dk,2.3,-18.5,0);[-15,-18.5,-22].forEach(y=>A(wbx(.4,1,2.9),pl,3.95,y,0));A(wcy(.55,.55,10,8),st,2.5,-30.5,0);A(wcy(.85,.85,4,8),dk,2.5,-36.5,0);A(wcy(1.4,1.4,7,10),pl,6.2,-6,0);A(wcy(1.3,1.3,.3,10),lens,6.2,-9.6,0);A(wbx(1.6,5,1.4),pl,4.9,-6,0);A(wbx(2.6,.7,.6),pl,4.3,-30,0);
muz.position.set(2.5,-38.8,0);g.scale.setScalar(.58)}
else if(kind=='sniper'){A(wbx(3.8,17,2.3),wd,2.2,12.5,0);A(wbx(5.6,1.5,2.5),pl,1.8,21.5,0);A(wbx(1.6,7,2),wd,4.9,10,0);A(wbx(3.6,15,2.6),dk,2.7,-5.5,0);A(wcy(.75,.75,32,10),st,2.9,-29,0);A(wcy(1.1,1.1,5,10),dk,2.9,-47.5,0);
A(wcy(1.4,1.4,15,12),pl,6.6,-5.5,0);A(wcy(2.1,1.5,3.5,12),pl,6.6,-14.8,0);A(wcy(1.7,1.4,3,12),pl,6.6,3.5,0);A(wcy(1.9,1.9,.3,12),lens,6.6,-16.7,0);A(wbx(2.4,1.4,1.4),dk,4.8,-1,0);A(wbx(2.4,1.4,1.4),dk,4.8,-10,0);
A(wbx(.8,.8,3.2),st,4,.5,2.7);A(wbx(4.4,2,1.8),pl,-1.2,-6,0);A(wbx(.5,10,.4),pl,-.4,-22,-1.6);A(wbx(.5,10,.4),pl,-.4,-22,1.6);A(wbx(5,2,1.8),wd,-2,-.2,0,-.25);muz.position.set(2.9,-50.5,0);g.scale.setScalar(.56)}
else{A(wbx(.35,9.5,2.1),st,0,-6.2,0);A(wbx(.8,.8,4.2),dk,0,-1.6,0);A(wcy(.85,.85,6,8),pl,0,1.8,0);muz.position.set(0,-11,0)}
g.add(muz);g.userData.muz=muz;return g}
/* Improvised weapons and items. They hang from the hand along -Y. */
function itemMesh(k){const g=new THREE.Group(),a=(geo,m,x,y,z)=>{const q=new THREE.Mesh(geo,m);q.position.set(x||0,y||0,z||0);q.castShadow=true;g.add(q);return q},steel=MW('#8f969e',.35,.7),wd=MW('#6a4a2a',.65,0),blk=MW('#16171a',.7,.1);
if(k=='wrench'){a(wbx(1.4,10,.7),steel,0,-5,0);a(wbx(2.8,2.4,.8),steel,0,.4,0);a(wbx(3.6,2.6,.8),steel,0,-10.6,0);a(wbx(1,2.4,.8),steel,1.4,-12.2,0);a(wbx(1,2.4,.8),steel,-1.4,-12.2,0)}
else if(k=='bottle'){const gl=MS('#2f7a45',{roughness:.15,metalness:.1,transparent:true,opacity:.88});a(wcy(1.9,1.9,7,12),gl,0,-3.5,0);a(wcy(.7,1.9,2,12),gl,0,-8,0);a(wcy(.7,.7,3,8),gl,0,-10,0);a(wcy(1.95,1.95,2.6,12),MS('#e8dcc0'),0,-3,0)}
else if(k=='axe'){a(wcy(.7,.6,17,8),wd,0,-8.5,0);a(wbx(1.8,4.6,1.6),MW('#a02424',.5,.3),.2,-15.8,-.6);a(wbx(.7,5.4,4.2),steel,.6,-15.8,2.4)}
else if(k=='golf'){a(wcy(.28,.28,20,6),steel,0,-10,0);a(wcy(.5,.5,6,8),blk,0,-3,0);a(wbx(4.4,1.8,1.5),steel,1.8,-20.5,0);a(wbx(.4,1.6,1.5),MW('#d8dde2',.3,.8),3.9,-20.5,0)}
else if(k=='ext'){const rd=MW('#c02020',.4,.2);a(wcy(2.4,2.4,11,12),rd,0,-5.5,0);a(wcy(1.4,2.4,1.6,12),rd,0,-.2,0);a(wcy(.9,.9,2,8),blk,0,1.5,0);a(wbx(.8,2.6,3.2),blk,1.8,-1.2,0);a(wcy(.4,.4,6,6),blk,2.4,-4,0)}
else{a(wbx(.3,8.5,1.6),steel,0,-6,0);a(wcy(.8,.8,5,8),wd,0,-1.5,0)}
return g}
