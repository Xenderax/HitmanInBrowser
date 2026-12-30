/* Canvas, WebGL renderer, scene and camera setup. Errors are shown on screen instead of failing silently. */
var hitT=0,recoil=0;
function showErr(e){const m='Game error: '+((e&&e.stack)||e);let b=document.getElementById('err');if(!b){b=document.createElement('div');b.id='err';b.style.cssText='position:fixed;left:8px;right:8px;top:8px;z-index:99;background:#4a0d0d;color:#ffd0d0;padding:8px 10px;font:12px monospace;white-space:pre-wrap;max-height:40vh;overflow:auto;pointer-events:none';document.body.appendChild(b)}if(b.dataset.m!=m){b.dataset.m=m;b.textContent=m}}
addEventListener('error',ev=>showErr(ev.error||ev.message));
const cv=document.getElementById('c'),$=id=>document.getElementById(id);
let W,H,S;
let renderer;try{renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true})}catch(e){showErr('WebGL could not start in this browser. Try Chrome, Edge or Firefox with hardware acceleration enabled.\n'+e)}
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(62,1,1,1500);
function rs(){W=innerWidth;H=innerHeight;renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(W,H,false);camera.aspect=W/H;camera.updateProjectionMatrix()}
addEventListener('resize',rs);rs();
