/* Synthesized music and sound effects (Web Audio) */
function aud(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();const mg=AC.createGain();mg.connect(AC.destination);MX={mg};
const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=420;const pg=AC.createGain();pg.gain.value=.07;f.connect(pg);pg.connect(mg);MX.f=f;MX.pg=pg;
MX.os=[55,82.4,110,164.8].map((fr,i)=>{const o=AC.createOscillator();o.type=i%2?'sine':'sawtooth';o.frequency.value=fr;o.connect(f);o.start();return o});
const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=.07;lg.gain.value=160;l.connect(lg);lg.connect(f.frequency);l.start();
const nb=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;MX.nb=nb}catch(e){AC=null}}
function noi(dur,hp,vol,lp){const s_=AC.createBufferSource();s_.buffer=MX.nb;s_.loop=true;const f=AC.createBiquadFilter();f.type=lp?'lowpass':'highpass';f.frequency.value=hp;const g_=AC.createGain(),t=AC.currentTime;g_.gain.setValueAtTime(vol,t);g_.gain.exponentialRampToValueAtTime(.001,t+dur);s_.connect(f);f.connect(g_);g_.connect(MX.mg);s_.start(t);s_.stop(t+dur)}
function tn(fr,dur,vol,type,to){const o=AC.createOscillator(),g_=AC.createGain(),t=AC.currentTime;o.type=type||'sine';o.frequency.setValueAtTime(fr,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);g_.gain.setValueAtTime(vol,t);g_.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g_);g_.connect(MX.mg);o.start(t);o.stop(t+dur)}
function sfx(k){if(!AC||muted)return;
if(k=='sil'){noi(.07,3000,.25);tn(160,.08,.2,'sine',60)}else if(k=='rifle'){noi(.35,600,.7);tn(90,.3,.5,'sine',35)}else if(k=='shot2'){noi(.12,1200,.5);tn(110,.12,.4,'square',50)}
else if(k=='boom'){noi(1.4,400,1,1);tn(70,1,.8,'sine',25)}else if(k=='coin'){tn(2400,.25,.15);tn(3100,.2,.1)}else if(k=='knife'){noi(.1,2500,.18)}
else if(k=='kill'){tn(120,.4,.35,'sine',50)}else if(k=='alert'){tn(440,.25,.2,'sawtooth',330);setTimeout(()=>AC&&tn(330,.35,.2,'sawtooth',220),180)}
else if(k=='win'){[392,494,587,784].forEach((f,i)=>setTimeout(()=>tn(f,.9,.18,'triangle'),i*160))}else if(k=='lose'){tn(196,1.4,.3,'sawtooth',70)}else if(k=='tick'){tn(900,.05,.1,'square')}}
function musUpd(){if(!AC)return;const pl=state=='play',hot=pl&&npcs.some(n=>n.st=='alert'),sus=pl?npcs.reduce((m,n)=>alive(n)?Math.max(m,n.sus):m,0):0,t=AC.currentTime;
MX.f.frequency.setTargetAtTime(hot?1500:sus>.3?800:420,t,.5);MX.pg.gain.setTargetAtTime(muted?0:hot?.2:sus>.3?.12:.07,t,.4);MX.os[3].frequency.setTargetAtTime(hot?174.6:164.8,t,.3)}
