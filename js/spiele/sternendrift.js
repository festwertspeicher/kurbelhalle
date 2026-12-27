Snd.track='ast';
const KEYRATE=26,TURN=Math.PI*2/40;          // eine Raste = 9°
const THRUST=170,VMAX=210,FUEL_USE=.42,FUEL_GAIN=.2,ROUND=180;
const cv=document.getElementById('g'),c=cv.getContext('2d');c.imageSmoothingEnabled=false;
const inp=new Input(cv,KEYRATE);setupBar(inp,cv);fitCanvas(cv,document.querySelector('.stage'));
const DK=['#8a221a','#8a6610','#1a4078','#1e6a34'];
const SHIP=["......ww......",".....wccw.....","....kccccw....","....kcggck....","...kccggcck...","...kccccccck..","..kdcccccccdk.","..kdcccccccdk.",".kddkccccckddk","kddk.kfffk.kdd","kdk...kfk...kd"];

// ---------- Hintergrund: Sterne und wabernde Halbton-Nebel ----------
const stars=mk(W,H);(()=>{const b=stars[1],r=rng(13);for(let i=0;i<260;i++){const x=r()*W,y=r()*H,k=r();R(b,x,y,k>.9?2:1,k>.9?2:1,k>.95?'#ffe8a0':k>.8?'#a0c8ff':'#d8d0f0');}
  [[120,80],[880,200],[420,500]].forEach(([x,y])=>{R(b,x-4,y,9,1,'#ffffff');R(b,x,y-4,1,9,'#ffffff');R(b,x-1,y-1,3,3,'#ffffff');});})();
const NL=[{col:'#4a1a6a',g:10,blobs:[[260,190,170],[640,110,90]],sp:[6,2],ph:0},{col:'#7a2a86',g:8,blobs:[[300,210,110],[620,140,60],[180,330,70]],sp:[-4,3],ph:2},{col:'#122838',g:9,blobs:[[760,390,150],[900,260,80]],sp:[3,-2],ph:4},{col:'#173446',g:7,blobs:[[740,410,90],[560,470,60]],sp:[-5,-3],ph:1}];
const nebC=mk(W,H);let nebT=-1;
function neb(t){if(Math.abs(t-nebT)<.08){c.drawImage(nebC[0],0,0);return;}nebT=t;const n=nebC[1];n.clearRect(0,0,W,H);
  NL.forEach(L=>{n.fillStyle=L.col;const g=L.g,ox=Math.sin(t*.07+L.ph)*L.sp[0]*4,oy=Math.cos(t*.06+L.ph)*L.sp[1]*4;
    L.blobs.forEach(([bx,by,br],bi)=>{const cx=bx+ox+Math.sin(t*.2+bi+L.ph)*12,cy=by+oy+Math.cos(t*.17+bi*2+L.ph)*10,rx=br*1.6;
      for(let y=Math.floor((cy-br)/g)*g;y<cy+br;y+=g)for(let x=Math.floor((cx-rx)/g)*g;x<cx+rx;x+=g){const d=Math.hypot((x-cx)/1.6,y-cy)/br+.22*Math.sin(x*.035+y*.05+t*.4+L.ph)+.12*Math.sin(x*.09-y*.07-t*.3);if(d>=1)continue;const sz=Math.round((1-d)*g*.9);if(sz<1)continue;const o=(g-sz)>>1;n.fillRect(x+o,y+o,sz,sz);}});});
  c.drawImage(nebC[0],0,0);}

// ---------- Asteroiden: kantig, Halbton-Schattierung, türkiser Randlicht ----------
const frames={};
function aSprite(A,fr){const key=A.seed+'_'+A.r+'_'+fr;if(frames[key])return frames[key];const S=A.r*2+8,[cvs,b]=mk(S,S),rr=rng(A.seed+1),NV=6+Math.floor(rr()*3),va=[],vr=[];
  for(let i=0;i<NV;i++){va.push((i+.15+rr()*.7)/NV*Math.PI*2);vr.push(.62+rr()*.4);}const fo=Array.from({length:NV},()=>rr()*.5-.25),rot=fr/8*Math.PI*2,P=2,TONES=['#585858','#80807e','#b0b0ac','#dcdcd8','#ffffff'],BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const pts=va.map((a,i)=>[Math.cos(a+rot)*A.r*vr[i],Math.sin(a+rot)*A.r*vr[i]]);
  const inside=(x,y)=>{let w=false;for(let i=0,j=NV-1;i<NV;j=i++){const [xi,yi]=pts[i],[xj,yj]=pts[j];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))w=!w;}return w;};
  const cr=Array.from({length:2+Math.floor(rr()*2)},()=>[rr()*1.0-.5,rr()*1.0-.5,.12+rr()*.12]);
  for(let y=0;y<S;y+=P)for(let x=0;x<S;x+=P){const dx=x+1-S/2,dy=y+1-S/2;if(!inside(dx,dy))continue;
    let an=Math.atan2(dy,dx)-rot;an=((an%(Math.PI*2))+Math.PI*2)%(Math.PI*2);let fi=0;for(let i=0;i<NV;i++)if(an>=va[i])fi=i;
    const ma=(va[fi]+(va[(fi+1)%NV]+(fi===NV-1?Math.PI*2:0)))/2+rot,d=Math.hypot(dx,dy)/A.r,nx=Math.cos(ma),ny=Math.sin(ma);
    let lit=(-nx*.7-ny*.7)*Math.min(1,d*1.4)+fo[fi]+(1-d)*.35+.15;
    const ca=Math.cos(rot),sa=Math.sin(rot);for(const [cx,cy,cs] of cr){const rx=(cx*ca-cy*sa)*A.r,ry=(cx*sa+cy*ca)*A.r,cd=Math.hypot(dx-rx,dy-ry)/(cs*A.r);if(cd<1)lit+=(cd<.75?-.55:.25)*((dx-rx)*-.7+(dy-ry)*-.7>0?1:-1)*-1-.2;}
    const v=clamp((lit+.6)/1.6,0,.999)*4,ti=Math.floor(v),f=v-ti,th=BAY[((y/P)%4)*4+((x/P)%4)]/16;let col=TONES[Math.min(4,f>th?ti+1:ti)];
    let edge=false;for(const [ox,oy] of[[3,3],[4,0],[0,4]])if(!inside(dx+ox,dy+oy))edge=true;if(edge&&nx+ny>.2&&lit<.5)col=((x+y)/P)%2?'#4ab0b8':'#2a7a88';
    R(b,x,y,P,P,col);}
  frames[key]=cvs;return cvs;}

// ---------- Zustand ----------
const S={mode:'lobby',t:0,lobbyT:0,overT:0,best:best('sternendrift'),astr:[],dust:[],parts:[],pops:[],spawnT:0,
  players:[0,1,2,3].map(i=>({i,joined:false,av:[0,4,1,2][i],avAcc:0}))};
function spawnA(sz,inside){for(let tries=0;tries<20;tries++){const e=Math.floor(Math.random()*4);let x=e===0?-40:e===1?W+40:Math.random()*W,y=e===2?-40:e===3?H+40:Math.random()*H;if(inside){x=Math.random()*W;y=40+Math.random()*(H-120);if(Math.hypot(x-W/2,y-H/2-40)<230)continue;}const sp=(4-sz)*14+16,a=Math.random()*6.28;
    S.astr.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:[0,12,20,32][sz],seed:Math.floor(Math.random()*1000),rot:Math.random()*6,vr:(Math.random()-.5)*.8});return;}}
function placeDust(d){for(let k=0;k<30;k++){d.x=50+Math.random()*(W-100);d.y=60+Math.random()*(H-150);if(S.astr.every(A=>Math.hypot(A.x-d.x,A.y-d.y)>A.r+30))break;}d.ph=Math.random()*6;}
function respawnPos(p){let bx=W/2,by=H/2,bd=-1;for(let k=0;k<40;k++){const x=120+Math.random()*(W-240),y=100+Math.random()*(H-240),d=Math.min(...S.astr.map(A=>Math.hypot(A.x-x,A.y-y)-A.r));if(d>bd){bd=d;bx=x;by=y;}}p.x=bx;p.y=by;}
function startGame(){S.mode='play';S.t0=S.t;S.astr=[];S.parts=[];S.pops=[];S.spawnT=18;
  for(let i=0;i<7;i++)spawnA(i<2?3:i<5?2:1,true);
  S.dust=Array.from({length:6},()=>{const d={};placeDust(d);return d;});
  const act=S.players.filter(p=>p.joined);act.forEach((p,k)=>{Object.assign(p,{x:W/2+(k-(act.length-1)/2)*120,y:H/2+40,vx:0,vy:0,a:-Math.PI/2,fuel:1,inv:2.5,lives:3,dust:0,state:'fly',thr:false,thrT:0,hitT:0});});
  S.astr=S.astr.filter(A=>act.every(p=>Math.hypot(A.x-p.x,A.y-p.y)>A.r+90));Snd.fx('Einsammeln');}
function pop(x,y,txt,col,l=1){S.pops.push({x,y,txt,col,l,L:l});}
function boom(x,y,col){for(let k=0;k<26;k++){const a=Math.random()*6.28,v=40+Math.random()*140;S.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.6+Math.random()*.6,c:[col,'#ffa040','#fff2a0','#8a8a9a'][k%4]});}}

function update(dt,inn){S.t+=dt;
  if(inn.press.some(Boolean)||inn.d.some(v=>v))Snd.init();
  S.astr.forEach(A=>{A.x+=A.vx*dt;A.y+=A.vy*dt;A.rot+=A.vr*dt;const m=A.r+20;if(A.x<-m)A.x=W+m;if(A.x>W+m)A.x=-m;if(A.y<-m)A.y=H+m;if(A.y>H+m)A.y=-m;});
  if(S.mode==='lobby'){if(S.astr.length<9)spawnA(1+Math.floor(Math.random()*3),S.astr.length<5);
    S.players.forEach((p,i)=>{if(inn.press[i]){if(!p.joined){p.joined=true;p.ok=false;Snd.fx('Einsammeln');}else if(!p.ok){p.ok=true;Snd.beep(780,.12,'square',.05);Snd.beep(1170,.12,'square',.04);}}
      if(p.joined&&!p.ok){p.avAcc+=inn.d[i];while(Math.abs(p.avAcc)>=6){p.av+=Math.sign(p.avAcc);p.avAcc-=6*Math.sign(p.avAcc);Snd.beep(900,.03,'square',.03);}}});
    {const js=S.players.filter(p=>p.joined);if(js.length&&js.every(p=>p.ok)){S.lobbyT-=dt;if(S.lobbyT<=0)startGame();}else S.lobbyT=3;}return;}
  if(S.mode==='over'){S.overT+=dt;if(S.overT>1.5&&inn.press.some(Boolean)){S.mode='lobby';S.astr=[];S.players.forEach(p=>p.joined=false);}return;}
  const el=S.t-S.t0,act=S.players.filter(p=>p.joined);
  S.spawnT-=dt;if(S.spawnT<=0&&S.astr.length<15){spawnA(3);S.spawnT=Math.max(8,18-el/15);}
  act.forEach(p=>{if(p.state!=='fly')return;const i=p.i;
    p.a+=inn.d[i]*TURN;
    p.thr=inp.held(i)&&p.fuel>0.02;
    if(p.thr){p.vx+=Math.cos(p.a)*THRUST*dt;p.vy+=Math.sin(p.a)*THRUST*dt;p.fuel=Math.max(0,p.fuel-dt*FUEL_USE);p.thrT-=dt;if(p.thrT<=0){Snd.fx('Schub');p.thrT=.28;}}
    else{p.fuel=Math.min(1,p.fuel+dt*FUEL_GAIN);p.thrT=0;}
    const sp=Math.hypot(p.vx,p.vy);if(sp>VMAX){p.vx*=VMAX/sp;p.vy*=VMAX/sp;}p.vx*=1-dt*.04;p.vy*=1-dt*.04;
    p.x=(p.x+p.vx*dt+W)%W;p.y=(p.y+p.vy*dt+H)%H;
    if(p.inv>0)p.inv-=dt;
    else for(const A of S.astr)if(Math.hypot(A.x-p.x,A.y-p.y)<A.r+9){boom(p.x,p.y,PC[i]);Snd.fx('Stoß');pop(p.x,p.y-24,'P'+(i+1)+' GETROFFEN',PC[i],1.3);
      p.lives--;if(p.lives<=0){p.state='out';}else{respawnPos(p);p.vx=p.vy=0;p.inv=2.5;p.fuel=1;}break;}
    S.dust.forEach(d=>{if(Math.hypot(d.x-p.x,d.y-p.y)<16){p.dust++;Snd.fx('Einsammeln');pop(d.x,d.y-16,'+1','#ffe680',.8);placeDust(d);}});});
  // Schiffe prallen voneinander ab
  for(let a=0;a<act.length;a++)for(let b=a+1;b<act.length;b++){const P=act[a],Q=act[b];if(P.state!=='fly'||Q.state!=='fly')continue;const dx=Q.x-P.x,dy=Q.y-P.y,d=Math.hypot(dx,dy);
    if(d>0&&d<22){const nx=dx/d,ny=dy/d,rv=(Q.vx-P.vx)*nx+(Q.vy-P.vy)*ny;if(rv<0){P.vx+=rv*nx;P.vy+=rv*ny;Q.vx-=rv*nx;Q.vy-=rv*ny;Snd.beep(240,.06,'triangle',.06);}const push=(22-d)/2;P.x-=nx*push;P.y-=ny*push;Q.x+=nx*push;Q.y+=ny*push;}}
  S.parts=S.parts.filter(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt;q.l-=dt;return q.l>0;});S.pops=S.pops.filter(q=>(q.l-=dt)>0);
  if(act.every(p=>p.state==='out')||el>=ROUND){S.mode='over';S.overT=0;const top=Math.max(...act.map(p=>p.dust));const old=S.best;S.best=best('sternendrift',top);if(top>old&&old>0)Snd.fx('Einsammeln');}}

// ---------- Zeichnen ----------
function shipDraw(p,t){if(p.state!=='fly')return;if(p.inv>0&&Math.floor(t*10)%2)return;
  if(p.thr)for(let k=0;k<6;k++){const d=18+k*5+Math.random()*4,sp=(Math.random()-.5)*6;const bx=p.x-Math.cos(p.a)*d-Math.sin(p.a)*sp,by=p.y-Math.sin(p.a)*d+Math.cos(p.a)*sp;R(c,bx-2,by-2,4,4,k<2?'#fff2a0':k<4?'#ffa040':'#e8401a');}
  rspr(c,SHIP,{w:'#f4f1ea',c:PC[p.i],g:'#9fe0ff',k:'#1a1428',d:DK[p.i],f:'#e8e8f0'},p.x,p.y,p.a+Math.PI/2,3,1);
  if(p.inv>0){c.globalAlpha=.35;ring(c,p.x,p.y,18,2,'#9fe0ff');c.globalAlpha=1;}}
function drawWorld(t){R(c,0,0,W,H,'#0b0820');neb(t);c.drawImage(stars[0],0,0);
  S.dust.forEach(d=>{const tw=Math.floor(t*6+d.ph)%3;c.globalAlpha=.25;disc(c,d.x,d.y,7,'#ffe680');c.globalAlpha=1;R(c,d.x-1,d.y-4,2,8,'#ffe680');R(c,d.x-4,d.y-1,8,2,'#ffe680');if(tw===0)R(c,d.x-1,d.y-1,2,2,'#ffffff');});
  S.astr.forEach(A=>{const fr=Math.floor(((A.rot%(Math.PI*2))+Math.PI*2)%(Math.PI*2)/(Math.PI*2)*8)%8,sp=aSprite(A,fr);c.drawImage(sp,Math.round(A.x-sp.width/2),Math.round(A.y-sp.height/2));});}
function hud(t){R(c,0,0,W,24,'#0b0820cc');T(c,'STERNENDRIFT',14,7,12,'#c8a0ff');
  if(S.mode==='play'){const left=Math.max(0,ROUND-(S.t-S.t0));T(c,clock(left).slice(0,5),W/2,6,12,'#efe6cf','Silkscreen','center');}
  T(c,'REKORD ✦ '+S.best,W-14,7,10,'#8a80b0','Silkscreen','right');
  if(S.mode!=='play')return;
  S.players.filter(p=>p.joined).forEach((p,k)=>{const x=16+k*240,y=H-44,i=p.i;R(c,x,y,226,36,'#0b0820dd');R(c,x,y,226,2,PC[i]);R(c,x+6,y+6,26,26,'#1a1430');avatar(c,x+7,y+5,p.av,1.6);
    T(c,'P'+(i+1),x+38,y+6,10,PC[i]);for(let n=0;n<3;n++)R(c,x+66+n*12,y+8,8,8,n<p.lives?PC[i]:'#2a2440');T(c,'✦ '+p.dust,x+218,y+6,10,'#ffe680','Silkscreen','right');
    T(c,'SCHUB',x+38,y+22,8,'#8a80b0');R(c,x+80,y+23,136,6,'#2a2440');R(c,x+80,y+23,Math.round(136*p.fuel),6,p.fuel>.3?'#9fe0ff':'#e84a3c');
    if(p.state==='out'){R(c,x,y,226,36,'#0b0820e6');T(c,'RAUS · ✦ '+p.dust,x+113,y+13,10,'#8a80b0','Silkscreen','center');}});}
function lobby(t){c.globalAlpha=.7;R(c,0,24,W,H-24,'#0b0820');c.globalAlpha=1;
  T(c,'STERNENDRIFT',500,56,40,'#c8a0ff','Silkscreen','center');
  T(c,'RAD = SCHIFF DREHEN · KNOPF HALTEN = SCHUB · KEINE BREMSE, KEINE WAFFEN',500,104,10,'#8a80b0','Silkscreen','center');
  T(c,'STERNENSTAUB SAMMELN, ASTEROIDEN AUSWEICHEN · 3 LEBEN · 3 MINUTEN',500,120,10,'#8a80b0','Silkscreen','center');
  S.players.forEach((p,i)=>{const x=Math.round(500+(i-1.5)*240),col=PC[i];R(c,x-100,150,200,250,'#120c2a');R(c,x-100,150,200,3,p.joined?col:'#3a3458');
    rspr(c,SHIP,{w:'#f4f1ea',c:p.joined?col:'#5a5470',g:'#9fe0ff',k:'#1a1428',d:p.joined?DK[i]:'#3a3450',f:'#e8e8f0'},x,196,t*(p.joined?1.2:.3),3,1);
    T(c,'RAD '+(i+1),x,232,12,col,'Silkscreen','center');
    if(p.joined){R(c,x-30,254,60,64,'#0b0820');avatar(c,x-24,256,p.av,3);T(c,AV[((p.av%AV.length)+AV.length)%AV.length].n,x,326,10,'#efe6cf','Silkscreen','center');if(p.ok){T(c,'BESTÄTIGT',x,346,10,col,'Silkscreen','center');T(c,'WARTE AUF DIE ANDEREN',x,362,8,'#8a80b0','Silkscreen','center');}else{T(c,'RAD DREHEN = FIGUR',x,346,8,'#8a80b0','Silkscreen','center');T(c,'KNOPF = BESTÄTIGEN',x,362,8,col,'Silkscreen','center');}}
    else if(Math.floor(t*2)%2){T(c,'KNOPF '+(i+1),x,284,14,'#efe6cf','Silkscreen','center');T(c,'ZUM EINSTEIGEN',x,306,10,'#8a80b0','Silkscreen','center');}});
  const n=S.players.filter(p=>p.joined).length;R(c,280,420,440,40,'#120c2a');T(c,n?(S.players.filter(p=>p.joined).every(p=>p.ok)?n+' SPIELER · START IN '+Math.max(1,Math.ceil(S.lobbyT)):'KNOPF NOCHMAL = FIGUR BESTÄTIGEN'):'KNOPF DRÜCKEN ZUM EINSTEIGEN',500,433,14,'#ffe680','Silkscreen','center');
  T(c,'TASTATUR: Q/A, W/S, E/D, R/F = DREHEN · 1 / 2 / 3 / 4 HALTEN = SCHUB · TOUCH: IN DER DRITTEL-SPALTE ZIEHEN / TIPPEN',500,486,8,'#8a80b0','Silkscreen','center');}
function over(t){c.globalAlpha=.75;R(c,0,24,W,H-24,'#0b0820');c.globalAlpha=1;T(c,'FLUG BEENDET',500,80,32,'#c8a0ff','Silkscreen','center');
  const act=S.players.filter(p=>p.joined).sort((a,b)=>b.dust-a.dust);
  const sp=act.length>3?64:84,rh=sp-14;act.forEach((p,k)=>{const y=(act.length>3?130:150)+k*sp,col=PC[p.i];R(c,260,y,480,rh,'#120c2a');R(c,260,y,4,rh,col);R(c,274,y+(rh-58)/2,48,58,'#0b0820');avatar(c,276,y+(rh-58)/2,p.av,3);
    T(c,(k+1)+'. P'+(p.i+1)+' · '+AV[((p.av%AV.length)+AV.length)%AV.length].n,336,y+rh/2-21,12,col);T(c,'✦ '+p.dust+' STERNENSTAUB',336,y+rh/2+1,16,'#efe6cf');});
  T(c,'REKORD ✦ '+S.best,500,420,12,'#ffe680','Silkscreen','center');if(S.overT>1.5&&Math.floor(t*2)%2)T(c,'KNOPF DRÜCKEN FÜR EINEN NEUEN FLUG',500,460,12,'#efe6cf','Silkscreen','center');}
function render(){const t=S.t;drawWorld(t);
  if(S.mode==='play'){S.players.filter(p=>p.joined).forEach(p=>shipDraw(p,t));S.parts.forEach(q=>R(c,q.x-1,q.y-1,3,3,q.c));S.pops.forEach(q=>T(c,q.txt,q.x,q.y-(q.L-q.l)*20,10,q.col,'Silkscreen','center'));}
  hud(t);if(S.mode==='lobby')lobby(t);if(S.mode==='over')over(t);}
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;const inn=inp.frame(dt);update(dt,inn);render();requestAnimationFrame(loop);}
const fr=document.fonts?Promise.all([document.fonts.load('16px Silkscreen')]):Promise.resolve();Promise.race([fr,new Promise(r=>setTimeout(r,1500))]).catch(()=>{}).then(()=>requestAnimationFrame(loop));
