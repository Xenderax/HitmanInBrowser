/* Canvas, WebGL renderer, scene and camera setup */
const cv=document.getElementById('c'),$=id=>document.getElementById(id);
let W,H,S;
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true}),scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(62,1,1,1500);
function rs(){W=innerWidth;H=innerHeight;renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(W,H,false);camera.aspect=W/H;camera.updateProjectionMatrix()}
addEventListener('resize',rs);rs();
