// upstairs or in a dumpster, actions must not reach people and objects on the ground floor
const away=()=>(!!P.up&&stairH(P.x,P.y)>30)||!!P.bin;
const block=f=>(...a)=>away()?toast('Not while upstairs or hiding'):f(...a);
throwIt=block(throwIt);coin=block(coin);hide=block(hide);dragT=block(dragT);use=block(use);
const fire0=fire;
fire=()=>{
  if(P.bin)return;
  const w=P.w;
  if(!away()||!(w==1?P.am[1]:P.ld[w]))return fire0();
  if(state!='play'||P.cdw>0||intro>0||P.rl>0)return;
  P.am[w]--;if(w!=1)P.ld[w]--;P.cdw=WP[w][3];P.armed=WP[w][4];P.rc=1;sfx(w==2?'rifle':w==1?'knife':'sil');
  const g=ups.filter(g=>!g.down&&dist(g,P)<WP[w][1]&&ad(Math.atan2(g.y-P.y,g.x-P.x),P.a)<.1&&clearUp(P,g)).sort((a,b)=>dist(a,P)-dist(b,P))[0];
  if(g){g.down=1;toast(g.civ?'Guest down':'Guard down');}
};
const end0=end;end=w=>{if(!(w&&away()))end0(w);};
