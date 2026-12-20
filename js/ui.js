/* Menus, briefing, equipment shop, debrief, pause, input and main loop */
function end(win){if(state!='play')return;state='end';document.exitPointerLock&&document.exitPointerLock();
const k=flags.kills,sa=win&&!flags.seen&&!k&&!flags.body,rat=!win?'Failed':sa?'Silent Assassin':k>=4?'Mass Murderer':flags.seen||k?'Sloppy':'Professional';
let pay=0;if(win){pay=Math.max(0,4000*lv.t.length+(sa?20000:0)-5000*k-(flags.seen?3000:0));SV.money+=pay;save();
try{const r=JSON.parse(localStorage.getItem('rk')||'{}'),O=['Sloppy','Mass Murderer','Professional','Silent Assassin'];if(!r[cur]||O.indexOf(rat)>O.indexOf(r[cur]))r[cur]=rat;localStorage.setItem('rk',JSON.stringify(r))}catch(e){}}
sfx(win?'win':'lose');$('ov').style.display='flex';
$('ovc').innerHTML=win?'<h1>'+rat.toUpperCase()+'</h1><h2>'+(sa?'No witnesses. No bodies. No trace.':'Every target is dead.')+'</h2><div class="tg">'+tg().map(n=>'<b>'+n.name+'</b><span>'+n.how+'</span>').join('')+'</div><p>Shots fired: '+stats.shots+'<br>Alerts raised: '+stats.alerts+'<br>Non-target kills: '+k+'<br>Body discovered: '+(flags.body?'yes':'no')+'<br>Spotted: '+(flags.seen?'yes':'no')+'<br>Time: '+Math.round(T)+'s</p><p>Payment: <b>'+$$(pay)+'</b><br>Funds: '+$$(SV.money)+'</p>':'<h1>MISSION FAILED</h1><h2>Agent 47 is down.</h2>';
$('ovc').innerHTML+='<button class="bt" data-a="go">'+(win?'Replay':'Try again')+'</button><button class="bt" data-a="menu">Contracts</button>'}
function start(){aud();reset();state='play';$('ov').style.display='none';lock()}
function menu(){state='menu';document.exitPointerLock&&document.exitPointerLock();let kd=[],rk={};try{kd=JSON.parse(localStorage.getItem('kd')||'[]');rk=JSON.parse(localStorage.getItem('rk')||'{}')}catch(e){}
$('ov').style.display='flex';
$('ovc').innerHTML='<h1>AGENT 47</h1><h2>Choose a contract. Funds: '+$$(SV.money)+'</h2>'+LV.map((l,i)=>'<button class="cd" data-i="'+i+'">'+l.ti+'<span>'+l.sub+(rk[i]?' | best: '+rk[i]:'')+'</span></button>').join('')+'<button class="bt" data-a="shop">Equipment</button><p class="cx">Kill methods found: '+kd.length+'/'+METH.length+'</p><p class="cl">'+METH.map(m=>'<i'+(kd.includes(m)?' class="f"':'')+'>'+m+'</i>').join('')+'</p>'}
function shop(){state='menu';$('ovc').innerHTML='<h1>EQUIPMENT</h1><h2>Funds: '+$$(SV.money)+'</h2>'+(shopMsg?'<p>'+shopMsg+'</p>':'')+SHOP.map((x,i)=>'<button class="cd" data-b="'+i+'">'+x[1]+' '+$$(x[3])+'<span>'+x[2]+' | owned '+SV[x[0]]+'/'+x[4]+'</span></button>').join('')+'<button class="bt" data-a="menu">Back</button>'}
function brief(){reset();const l=LV[cur],op=l.tr.map(t=>t[0]?'Sabotage: '+t[7]:'Shoot: '+t[7]).concat(l.hz.map(h=>'Accident: '+h[4]),l.po.map(p=>'Poison: '+p[2]),l.rf?['Sniper rifle hidden on the map']:[]);
$('ovc').innerHTML='<h1>'+l.ti+'</h1><h2>Contract '+(cur+1)+' | '+l.sub+'</h2><p>'+l.d+'</p>'+l.t.map(t=>'<div class="tg"><b>'+t[0]+'</b><span>'+(BIO[t[0]]||'')+'</span></div>').join('')+'<p><b>Intel</b></p><p class="it">'+op.join('<br>')+'</p><p><b>Equipment</b></p><p class="it">Silverballer ('+(12+12*SV.mag)+' rounds), fiber wire, '+(3+3*SV.kn)+' throwing knives'+(SV.rifle?', sniper rifle':'')+(SV.arm?', Kevlar vest':'')+'.</p><p class="it">Guards see through suits in restricted areas. Knock out staff or guards, take their clothes (ACT near the body) and hide bodies in crates (HIDE). Accidents leave no killer.</p><p class="it">WASD move, Shift run, mouse look (click to capture), click or Space fire, E act, H hide body, C coin, X or Tab weapon, hold Q to see through walls, M map, N sound, Esc pause. Touch: left stick moves, drag the right side to look.</p><button class="bt" data-a="go">Begin contract</button><button class="bt" data-a="menu">Back</button>'}
function pause(){if(state!='play')return;state='pause';document.exitPointerLock&&document.exitPointerLock();$('ov').style.display='flex';$('ovc').innerHTML='<h1>PAUSED</h1><h2>'+lv.ti+'</h2><button class="bt" data-a="resume">Resume</button><button class="bt" data-a="go">Restart</button><button class="bt" data-a="menu">Abort to contracts</button>'}
function resume(){if(state!='pause')return;state='play';$('ov').style.display='none';lock()}
$('ovc').onclick=e=>{const b=e.target.closest('[data-i],[data-a],[data-b]');if(!b)return;aud();
if(b.dataset.i!=null){cur=+b.dataset.i;brief()}
else if(b.dataset.b!=null){const x=SHOP[+b.dataset.b];if(SV[x[0]]>=x[4])shopMsg='Fully stocked.';else if(SV.money<x[3])shopMsg='Not enough funds.';else{SV.money-=x[3];SV[x[0]]++;save();shopMsg='Purchased: '+x[1]+'.';sfx('tick')}shop()}
else{const a=b.dataset.a;if(a=='go')start();else if(a=='resume')resume();else if(a=='shop'){shopMsg='';shop()}else menu()}};
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement==cv)wasLocked=1;else{if(wasLocked&&state=='play')pause();wasLocked=0}});
reset();menu();
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=1;if(k=='tab')e.preventDefault();if(state=='pause'&&(k=='escape'||k=='p'))return resume();if(state!='play')return;if(k=='escape'||k=='p')return pause();if(k=='m')mapT^=1;if(k=='n'){muted^=1;toast(muted?'Sound off':'Sound on')}if(k=='e')act();if(k=='h')hide();if(k==' '||k=='f'){e.preventDefault();fire()}if(k=='c')coin();if(k=='x'||k=='tab')wpn()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);
let lookId=null,lx=0,ly=0,drag=0;
cv.addEventListener('pointerdown',e=>{aud();if(e.pointerType=='touch'){if(!joy&&e.clientX<W*.5)joy={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};else if(lookId==null){lookId=e.pointerId;lx=e.clientX;ly=e.clientY}}
else if(state=='play'){if(document.pointerLockElement==cv)fire();else{drag=1;lock()}}});
addEventListener('pointermove',e=>{if(joy&&e.pointerId==joy.id){joy.dx=Math.max(-1,Math.min(1,(e.clientX-joy.x)/50));joy.dy=Math.max(-1,Math.min(1,(e.clientY-joy.y)/50))}
if(e.pointerId==lookId){cy+=(e.clientX-lx)*.006;cp=cl(cp+(e.clientY-ly)*.004);lx=e.clientX;ly=e.clientY}
if(e.pointerType=='mouse'&&state=='play'&&(document.pointerLockElement==cv||drag)){cy+=e.movementX*.0028;cp=cl(cp+e.movementY*.0025)}});
const up=e=>{if(joy&&e.pointerId==joy.id)joy=null;if(e.pointerId==lookId)lookId=null;drag=0};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
[['bF',()=>fire()],['bC',()=>coin()],['bA',()=>act()],['bH',()=>hide()],['bW',()=>wpn()],['bM',()=>{if(state=='play')mapT^=1}],['bP',()=>pause()],['bR',()=>runT^=1],['bS',()=>seeT^=1]].forEach(([i,f])=>$(i).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();f()}));
let last=performance.now();
(function loop(t){const dt=Math.min(.05,(t-last)/1000);last=t;if(state=='play')update(dt);draw();requestAnimationFrame(loop)})(last);
