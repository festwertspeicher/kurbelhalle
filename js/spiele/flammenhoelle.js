Snd.track='jump';
const cv=document.getElementById('g'),c=cv.getContext('2d');c.imageSmoothingEnabled=false;
const inp=new Input(cv,40);setupBar(inp,cv);fitCanvas(cv,document.querySelector('.stage'));
const LAND=[210,290,370,450,530,610,690,770,850],SY=452,CATCH=30,NETV=4;
const VREF=300;
// Einrasten: das Sprungtuch steht immer auf einem Auffangpunkt; SNAP Radschritte = ein Punkt weiter,
// dazwischen gleitet es mit NETMV px/s (schneller als VREF, damit die Schaffbarkeit erhalten bleibt)
const SNAP=6,NETMV=560,WAITFIX=1.8,FALLD=36;   // WAITFIX: s vom Erscheinen bis zum Sprung · FALLD: px unter dem Tuch bis zum Aufprall
// Flugzeiten pro Sprung (s), langsamer als die Vorschau: Hunde am meisten gebremst, dafür etwas höherer Bogen
Object.entries({tur:[2.4,260],cat:[2.0,180],bomb:[1.9,170],dog:[1.75,135]}).forEach(([k,[T0,h]])=>{JT[k].T=T0;JT[k].h=h;});      // Referenztempo des Sprungtuchs (px/s): mit diesem Tempo ist jede Abfolge schaffbar
const WIN={tur:[132,230],cat:[132,320],dog:[132,410],bomb:[132,140]};
const [bgv,b]=mk(W,H);
(function(){const r=rng(91);
  ['#4a4654','#4f4b59','#54505e','#5a5562','#605a66','#665e68'].forEach((col,i)=>R(b,0,i*80,W,80,col));
  for(let x=180;x<W;){const w2=60+r()*80,h=240+r()*160;R(b,x,470-h,w2,h,'#3c3844');R(b,x,470-h,w2,3,'#46424e');for(let k=0;k<6;k++)if(r()<.5)R(b,x+8+r()*(w2-18),470-h+16+r()*(h-40),6,8,'#6a6050');x+=w2+3;}
  R(b,0,470,W,92,'#3a363e');R(b,0,470,W,4,'#55505a');for(let x=0;x<W;x+=40)R(b,x,520,20,3,'#5f5a62');
  R(b,20,60,150,410,'#8a3a2a');for(let y=60;y<470;y+=8){R(b,20,y,150,1,'#6a2a1e');for(let x=20+(y/8%2)*8;x<170;x+=16)R(b,x,y,1,8,'#6a2a1e');}
  R(b,14,50,162,12,'#4a2a1e');for(let j=0;j<4;j++)for(let k=0;k<2;k++){R(b,40+k*70,90+j*90,44,50,'#1a1014');R(b,40+k*70,90+j*90,44,3,'#c8a08a');}
  for(let j=0;j<4;j++)for(let k=0;k<2;k++){const x=40+k*70,y=140+j*90;R(b,x-6,y,56,6,'#d8b89a');R(b,x-6,y,56,2,'#f0d8bc');R(b,x-4,y+6,52,2,'#5a2418');}
  for(const x of[40,146])R(b,x,40,4,12,'#3a3a3a');R(b,28,12,134,32,'#f4f1ea');R(b,30,14,130,28,'#3f8a4c');T(b,'TIERHEIM',95,20,14,'#f4f1ea','Silkscreen','center');R(b,32,38,126,2,'#2f6a3a');
})();
// Zonen je nach Spielerzahl
// höchstens 4 Auffangpunkte pro Spieler; der Rettungswagen steht direkt hinter dem letzten Punkt
const ZONES={1:[[0,3]],2:[[0,3],[4,7]],3:[[0,2],[3,5],[6,8]],4:[[0,1],[2,3],[4,5],[6,8]]};
const NLAND={1:4,2:8,3:9,4:9};
// Rettungswagen: Kofferaufbau links, Fahrerhaus rechts, Blaulicht auf dem Dach (blinkt bei Alarm)
function ambulance(ax,on,dy=0){c.save();c.translate(0,dy);const wh='#f4f1ea',sh='#d6cfc0',rd='#d23a2c';
  R(c,ax,388,64,70,wh);R(c,ax,452,64,6,sh);R(c,ax+63,388,1,64,sh);
  c.fillStyle=wh;c.beginPath();c.moveTo(ax+64,404);c.lineTo(ax+84,404);c.lineTo(ax+95,422);c.lineTo(ax+95,458);c.lineTo(ax+64,458);c.closePath();c.fill();
  c.fillStyle='#8fcbe8';c.beginPath();c.moveTo(ax+70,409);c.lineTo(ax+82,409);c.lineTo(ax+90,422);c.lineTo(ax+70,422);c.closePath();c.fill();R(c,ax+72,411,2,8,'#c8ecf8');
  R(c,ax,434,96,5,rd);R(c,ax+64,452,32,6,sh);R(c,ax+69,428,5,2,'#9a948a');
  R(c,ax+19,398,24,24,'#fff');R(c,ax+19,406,24,8,rd);R(c,ax+27,398,8,24,rd);   // rotes Kreuz: 24 × 24
  R(c,ax-3,450,4,8,'#4a4a52');R(c,ax+93,448,5,10,'#4a4a52');R(c,ax+92,438,4,6,'#ffd77a');
  for(const wx of[ax+18,ax+76]){disc(c,wx,462-dy,10,'#1a1a1a');disc(c,wx,462-dy,4,'#9a9aa4');}
  if(on){c.globalAlpha=.25;disc(c,ax+23,385,11,'#ff5a4a');disc(c,ax+39,385,11,'#3c8ce8');c.globalAlpha=1;}
  R(c,ax+16,382,30,6,'#4a4a52');R(c,ax+17,383,13,4,on===1?'#ff6a5a':'#8a2a2a');R(c,ax+32,383,13,4,on===2?'#5aa8ff':'#2a3a6a');c.restore();}

const S={mode:'lobby',t:0,overT:0,nl:9,ax:904,an:[],nets:[],hearts:3,score:0,saved:0,pops:[],hurt:[],boom:[],poof:[],debris:[],wreck:0,shake:0,spT:0,n:0,nextTy:'cat',hide:0,best:best('jump_best')};
function zoneOf(li){return S.nets.findIndex(N=>li>=N.z[0]&&li<=N.z[1]);}
function seg(a,k){if(k===0)return[[a.sx,a.sy-12],[LAND[0],SY]];const x0=LAND[k-1];if(k===S.nl)return[[x0,SY],[S.ax+42,420]];return[[x0,SY],[LAND[k],SY]];}
function pos(a){const [[x0,y0],[x1,y1]]=seg(a,a.k),u=a.u,h=a.k===0?a.T.h*.4:a.T.h;return[lerp(x0,x1,u),lerp(y0,y1,u)-4*h*u*(1-u)];}
// Landezeiten eines Tiers: Ereignis {z:Zone, x:Landepunkt, t:Zeitpunkt, bomb}
function events(a,now){const ev=[],T0=a.T.T;let t=now+(a.wait||0)+(1-a.u)*(a.k===0?T0*.7:T0);
  for(let li=a.k;li<S.nl;li++){ev.push({z:zoneOf(li),x:LAND[li],t,bomb:a.ty==='bomb'});if(a.ty==='bomb')break;t+=T0;}return ev;}
function feasible(extra,now){const all=S.nets.map((N,z)=>({z,x:N.x,t:now}));S.an.forEach(a=>all.push(...events(a,now)));all.push(...extra);
  for(let z=0;z<S.nets.length;z++){const E=all.filter(e=>e.z===z).sort((p,q)=>p.t-q.t);
    for(let i=1;i<E.length;i++){const A=E[i-1],B=E[i];
      if(A.bomb||B.bomb){if(Math.abs(A.x-B.x)<CATCH+12&&B.t-A.t<.45)return false;continue;}   // Bombe: Tuch muss weg können
      if(Math.abs(B.x-A.x)>VREF*(B.t-A.t)-4)return false;}}
  return true;}
function trySpawn(now){const ks=['tur','cat','dog'];const bombDue=S.n>=6&&S.n%9===8;
  const order=bombDue?['bomb']:ks.slice().sort(()=>Math.random()-.5);
  // Das Tier wartet auf dem Fenstersims, bis der Sprung schaffbar ist (Vorwarnung für die Spieler)
  for(const ty of order){const W0=WIN[ty],a={ty,T:JT[ty],k:0,u:0,sx:W0[0],sy:W0[1],wait:WAITFIX};if(feasible(events(a,now),now)){S.an.push(a);S.n++;return true;}}
  return false;}
function startGame(list){const N=list.length,Z=ZONES[N];S.nl=NLAND[N];S.ax=Math.min(LAND[S.nl-1]+70,W-104);S.nets=list.map((p,k)=>{const z=Z[k];const idx=z[0]+Math.floor((z[1]-z[0])/2);return{p,i:p.i,z,idx,acc:0,idle:0,x:LAND[idx],sag:0};});
  Snd.duck(1);S.ducked=false;Object.assign(S,{mode:'play',t0:S.t,an:[],hearts:3,score:0,saved:0,pops:[],hurt:[],boom:[],poof:[],debris:[],wreck:0,shake:0,spT:1.2,n:0});}
function rescuers(x,y,col,sag){const sg=Math.round(sag*8);
  for(const sd of[-1,1]){const px=x+sd*34;R(c,px-5,y-4,10,16,col);R(c,px-4,y-14,8,9,'#e0a982');R(c,px-6,y-18,12,5,col);R(c,px-5,y+12,4,10,'#2a2a3a');R(c,px+1,y+12,4,10,'#2a2a3a');}
  for(let k=-28;k<=28;k+=2){const yy=y+2+Math.round(sg*(1-(k/28)**2));R(c,x+k,yy,2,3,Math.floor((k+28)/8)%2?'#f4f1ea':'#c8382c');}}
const HURTV=150,FACEL={cat:1};   // FACEL: Sprite schaut nach links und wird zum Laufen gespiegelt
function hurtDraw(h,t){const T0=JT[h.ty],w=T0.rows[0].length*T0.s,hh=T0.rows.length*T0.s,walk=h.t>1.1,fy=500;
  const bob=walk?Math.round(Math.abs(Math.sin(h.t*9))*3):0,y=walk?fy-hh-bob:SY+6;
  c.globalAlpha=.3;R(c,h.x-w/2,(walk?fy:SY+6+hh)-2,w,3,'#000');c.globalAlpha=1;
  c.save();c.translate(Math.round(h.x),0);if(FACEL[h.ty])c.scale(-1,1);if(!walk){c.translate(0,y+hh/2);c.rotate(Math.PI/2*.5);c.translate(0,-(y+hh/2));}
  spr(c,T0.rows,T0.pal,-w/2,y,T0.s);c.restore();
  const bx=h.x,by=y-30,blink=Math.floor(t*4)%2;
  if(h.mood==='cry'){for(let k=0;k<3;k++){const ph=(h.t*2+k/3)%1;R(c,bx+w/2-8+k*3,y+4+ph*16,2,3,'#7fc4e8');}if(walk){R(c,bx-26,by,52,18,'#f4f1ea');T(c,'BUHUU',bx,by+4,8,'#3c8ce8','Silkscreen','center');}}
  else if(h.mood==='mad'){R(c,bx-22,by,44,18,'#f4f1ea');T(c,blink?'HMPF!':'#@!',bx,by+4,8,'#e84a3c','Silkscreen','center');}
  else{R(c,bx-12,by,24,20,'#f4f1ea');T(c,blink?'?':'??',bx,by+3,12,'#3f8a4c','Silkscreen','center');}}
// Alarm: nur eine rot-blau leuchtende Umrandung (oben/unten und links/rechts im Wechsel)
const WRECKT=3.6;   // s Alarm, wenn eine Bombe im Rettungswagen landet
function alarmOn(){return S.hurt.length>0||S.wreck>0;}
function alarmDraw(t){if(!alarmOn())return;const on=Math.floor(t*3)%2,a=on?'#e83a2c':'#2f7ae0',b=on?'#2f7ae0':'#e83a2c',w=10;
  R(c,0,0,W,w,a);R(c,0,H-w,W,w,a);R(c,0,0,w,H,b);R(c,W-w,0,w,H,b);}
// Rettungswagen nach Bombentreffer: wackelt, rußig, Flammen und Rauch, Trümmer fliegen
function wreckDraw(t){const on=alarmOn()?(Math.floor(t*3)%2?1:2):0,wr=S.wreck>0?S.wreck/WRECKT:0,dx=Math.round((S.shake||0)*Math.sin(t*60)*.5);
  const bp=S.bump>0?S.bump/.45:0,dy=Math.round(Math.sin(bp*Math.PI*4)*3*bp);ambulance(S.ax+dx,on,dy);
  if(wr>0){const ax=S.ax+dx;c.globalAlpha=.55*Math.min(1,wr*2);[[8,392,22,14],[36,420,26,18],[66,410,16,20],[4,436,30,12],[50,396,10,8]].forEach(([x,y,w,h])=>R(c,ax+x,y,w,h,'#2a2224'));c.globalAlpha=1;
    if(wr>.45)for(let k=0;k<4;k++){const fl=Math.abs(Math.sin(t*14+k*2));R(c,ax+12+k*18,384-fl*10,8,10+fl*10,k%2?'#ffd04a':'#f07a22');}
    for(let k=0;k<5;k++){const ph=(t*.7+k/5)%1;c.globalAlpha=(1-ph)*.6*Math.min(1,wr*1.5);disc(c,ax+20+k*12+Math.sin(t+k)*6,380-ph*110,6+ph*14,'#5a5258');}c.globalAlpha=1;}
  S.debris.forEach(q=>R(c,q.x-2,q.y-2,4,4,q.c));}
function pop(x,y,txt,col){S.pops.push({x,y,txt,col,l:1.4});}
function update(dt,inn){S.t+=dt;if(inn.press.some(Boolean)||inn.d.some(v=>v))Snd.init();
  if(S.mode==='lobby'){kitJoin(inn,dt,startGame,4);return;}
  if(S.mode==='over'){S.overT+=dt;if(S.overT>1.5&&inn.press.some(Boolean)){S.mode='lobby';kitReset();}return;}
  const now=S.t-S.t0;
  S.nets.forEach(N=>{const d=inn.d[N.i];
    if(d){if(Math.sign(d)!==Math.sign(N.acc))N.acc=0;N.acc+=d;N.idle=0;}else if((N.idle+=dt)>.35)N.acc=0;   // halbe Drehungen verfallen
    while(N.acc>=SNAP){N.acc-=SNAP;if(N.idx<N.z[1]){N.idx++;Snd.beep(520,.02,'square',.025);}else N.acc=0;}
    while(N.acc<=-SNAP){N.acc+=SNAP;if(N.idx>N.z[0]){N.idx--;Snd.beep(520,.02,'square',.025);}else N.acc=0;}
    const tx=LAND[N.idx],dx=tx-N.x;N.x+=Math.sign(dx)*Math.min(Math.abs(dx),NETMV*dt);N.sag=Math.max(0,N.sag-dt*4);});
  // neue Tiere: Takt wird schneller, aber nur, wenn die Abfolge schaffbar bleibt
  const cap=Math.min(2+S.nets.length*2,1+Math.floor(now/25));   // erst 1 Tier gleichzeitig, alle 25 s eins mehr
  if(S.wreck>0)S.wreck-=dt;
  const alarm=alarmOn(),halt=alarm||S.hearts<=0;
  if(alarm!==!!S.ducked){S.ducked=alarm;Snd.duck(alarm?.25:1);}   // Musik während des Alarms leiser
  if(alarm){S.sirT=(S.sirT||0)-dt;if(S.sirT<=0){S.sirT=.36;S.sirHi=!S.sirHi;Snd.beep(S.sirHi?880:620,.3,'square',.035);}}
  if(!halt)S.spT-=dt;if(S.spT<=0&&!halt){if(S.an.length>=cap)S.spT=.3;else{const base=Math.max(.9,3.6-now/60);S.spT=trySpawn(now)?base*(.8+Math.random()*.4):.2;}}
  if(S.hide>0)S.hide-=dt;
  S.an.forEach(a=>{if(a.dead)return;if(a.wait>0){if(halt)return;a.wait-=dt;if(a.wait<=0)Snd.fx('Boing');return;}a.u+=dt/(a.k===0?a.T.T*.7:a.T.T);if(a.u<1)return;const li=a.k;
    if(li>=S.nl){a.dead=true;if(a.ty==='bomb'){S.boom.push({x:S.ax+42,y:420,l:1.2,big:true});S.hearts=Math.max(0,S.hearts-1);Snd.fx('Bombe');S.wreck=WRECKT;S.shake=10;S.sirT=.5;
        for(let k=0;k<14;k++)S.debris.push({x:S.ax+30+Math.random()*30,y:410,vx:(Math.random()-.4)*260,vy:-120-Math.random()*220,l:1.4,c:['#f4f1ea','#d23a2c','#4a4a52','#8fcbe8'][k%4]});
        S.an.forEach(o=>{if(o!==a&&o.wait<=0&&!o.dead){o.dead=true;const [px,py]=pos(o);S.poof.push({x:px,y:py,l:.6});}});pop(S.ax+30,360,'BOMBE IM WAGEN! −1 HERZ','#e84a3c');}
      else{S.score+=100;S.saved++;Snd.fx('Gerettet');S.bump=.45;pop(S.ax+42,370,a.T.n+' GERETTET','#7fd17f');}return;}
    const z=zoneOf(li),N=S.nets[z],caught=N&&Math.abs(N.x-LAND[li])<=CATCH;
    if(a.ty==='bomb'){if(!caught){a.dead=true;S.boom.push({x:LAND[li],y:SY+4,l:.9,big:false});S.score+=20;Snd.fx('Bombe');pop(LAND[li],SY-50,'BUMM · AUSGEWICHEN +20','#ffd77a');return;}}
    else if(!caught){const [fx,fy]=pos(a);if(fy<SY+FALLD)return;a.dead=true;S.hurt.push({x:fx,ty:a.ty,t:0,mood:{dog:'cry',cat:'mad',tur:'huh'}[a.ty]});S.hearts=Math.max(0,S.hearts-1);S.sirT=0;
      S.an.forEach(o=>{if(o!==a&&o.wait<=0&&!o.dead){o.dead=true;const [px,py]=pos(o);S.poof.push({x:px,y:py,l:.6});}});/* Tiere in der Luft verschwinden */Snd.fx('Aua');pop(LAND[li],SY-40,'AUA! −1 HERZ','#ffd77a');return;}
    N.sag=1;S.score+=10;Snd.fx('Boing');a.k++;a.u=0;});
  S.an=S.an.filter(a=>!a.dead);
  S.boom=S.boom.filter(q=>(q.l-=dt)>0);S.poof=S.poof.filter(q=>(q.l-=dt)>0);S.debris=S.debris.filter(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=520*dt;if(q.y>488){q.y=488;q.vy*=-.3;q.vx*=.6;}return(q.l-=dt)>0;});S.shake=(S.shake||0)*Math.exp(-dt*5);if(S.bump>0)S.bump-=dt;S.hurt.forEach(h=>{h.t+=dt;if(h.t>1.1)h.x+=HURTV*dt;});S.hurt=S.hurt.filter(h=>h.x<W+60);S.pops=S.pops.filter(p=>(p.l-=dt)>0);
  if(S.hearts<=0&&!alarmOn()&&!S.boom.length&&!S.an.some(a=>a.wait<=0)){S.mode='over';S.overT=0;S.best=best('jump_best',S.score);}}
function render(){const t=S.t;c.drawImage(bgv,0,0);
  c.globalAlpha=.14;disc(c,95,250,190,'#ff8a3a');c.globalAlpha=1;
  for(let k=0;k<7;k++){const y=40-((t*26+k*36)%150),x=172+k*8+Math.sin(t+k)*10;c.globalAlpha=.3;disc(c,x,y,12+k%3*5,'#2a2630');c.globalAlpha=1;}
  [[135,141,3.2],[63,321,2.8],[63,141,2.2]].forEach(([x,y,s2],k)=>flame(c,x,y,s2,t,k));
  if(S.mode==='play'){
    S.an.forEach(a=>{if(a.wait>0)return;for(let u=0;u<=1;u+=.06){const [x,y]=pos({...a,u});R(c,x-1,y-1,2,2,'#ffffff22');}});
    S.an.forEach(a=>{const T0=a.T;if(a.wait>0){const [wx,wy]=[a.sx,a.sy],hop=a.wait<.5?Math.round(Math.abs(Math.sin(t*12))*3):0,hh=T0.rows.length*T0.s,up=clamp((WAITFIX-a.wait)/.35,0,1);
        c.save();c.beginPath();c.rect(wx-50,wy-90,100,90);c.clip();spr(c,T0.rows,T0.pal,wx-T0.rows[0].length*T0.s/2,wy-hh-hop+Math.round((1-up)*hh),T0.s);c.restore();if(a.wait<1&&Math.floor(t*6)%2)T(c,'!',wx+22,wy-40,14,'#ffd77a','Silkscreen','center');return;}
      const [x,y]=pos(a);if(a.ty==='bomb'){const bl=Math.floor(t*6)%2;c.globalAlpha=bl?.35:.15;disc(c,x,y-6,26,'#e84a3c');c.globalAlpha=1;rspr(c,T0.rows,T0.pal,x,y-10,Math.sin(a.u*Math.PI*2)*.25,T0.s,1);const sp=Math.floor(t*14)%3;disc(c,x+8,y-32,4+sp,sp?'#ffd04a':'#ffffff');}
      else rspr(c,T0.rows,T0.pal,x,y-10,a.k===0&&a.u<.15?0:a.u*Math.PI*2,T0.s,1);});
    S.boom.forEach(q=>{const u=1-q.l/(q.big?1.2:.9),rr=Math.round((q.big?60:34)*Math.sqrt(u));disc(c,q.x,q.y-rr*.4,rr,u<.3?'#ffd04a':'#f07a22');disc(c,q.x,q.y-rr*.4,Math.round(rr*.6),u<.5?'#fff2a0':'#6a5a6a');});
    wreckDraw(t);S.hurt.forEach(h=>hurtDraw(h,t));LAND.slice(0,S.nl).forEach((x,i)=>{const z=zoneOf(i);R(c,x-2,SY+22,4,4,z>=0?PC[S.nets[z].i]+'88':'#ffffff44');});
    S.nets.forEach(N=>{const col=PC[N.i];rescuers(N.x,SY,col,N.sag);
      const zx=(LAND[N.z[0]]+LAND[N.z[1]])/2,zw=LAND[N.z[1]]-LAND[N.z[0]]+80;R(c,zx-zw/2,524,zw-4,30,'#2a262e');R(c,zx-zw/2,524,3,30,col);R(c,zx-zw/2+6,527,24,24,'#1a1418');avatar(c,zx-zw/2+7,526,N.p.av,1.4);T(c,'P'+(N.i+1)+' · '+(N.z[1]-N.z[0]+1)+' POSITIONEN',zx-zw/2+36,534,8,col);});
    R(c,380,14,240,40,'#2a262ecc');T(c,'FLAMMENHÖLLE',390,20,12,'#ffd77a');T(c,'PUNKTE '+S.score+' · '+S.saved+' GERETTET',390,38,8,'#f4f1ea');for(let k=0;k<3;k++)R(c,582+k*12,22,9,8,k<3-S.hearts?'#e84a3c':'#6e6676');
    
    S.poof.forEach(q=>{const u=1-q.l/.6;c.globalAlpha=1-u;for(let k=0;k<6;k++){const a=k*1.05;disc(c,q.x+Math.cos(a)*u*26,q.y-8+Math.sin(a)*u*20,Math.round(9-u*5),'#e8e2ea');}c.globalAlpha=1;});
    alarmDraw(t);
    S.pops.forEach(p=>T(c,p.txt,p.x,p.y-(1.4-p.l)*24,10,p.col,'Silkscreen','center'));}
  if(S.mode==='lobby')kitJoinDraw(t,{title:'FLAMMENHÖLLE',bg:'#2a262e',panel:'#3a343f',accent:'#ffd77a',muted:'#c8b8c8',
    lines:['DAS TIERHEIM BRENNT! FANGT DIE TIERE MIT DEM SPRUNGTUCH UND REICHT SIE WEITER BIS ZUM RETTUNGSWAGEN.','RAD = SPRUNGTUCH VON PUNKT ZU PUNKT · BOMBEN FALLEN LASSEN · MITEINANDER, 3 HERZEN FÜR ALLE','JEDES TUCH HAT HÖCHSTENS 4 AUFFANGPUNKTE, DER WAGEN STEHT DAHINTER. DIE TIERE KOMMEN NIE SCHNELLER, ALS MAN SCHAFFEN KANN.'],
    icon:(x,y,i,j,tt)=>rescuers(x,y+4,j?PC[i]:'#6a6070',j?Math.max(0,Math.sin(tt*5+i)):0)});
  if(S.mode==='over')kitOverDraw(t,{title:'EINSATZ BEENDET',bg:'#2a262e',panel:'#3a343f',accent:'#ffd77a',muted:'#c8b8c8',stats:[['GERETTET',S.saved+''],['PUNKTE',S.score+'']],best:S.best},S.overT);}
if(window.__kh_debug)window.__kh_debug({S,events,LAND,CATCH,VREF,JT});
kitLoop(update,render);
