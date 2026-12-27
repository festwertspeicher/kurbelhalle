Snd.track='drift';
const cv=document.getElementById('g'),c=cv.getContext('2d');c.imageSmoothingEnabled=false;
const inp=new Input(cv,22);setupBar(inp,cv);fitCanvas(cv,document.querySelector('.stage'));
const LAPS=3,TURN=Math.PI*2/50,ROAD=47,WALK=60;
const CC=[{c:RED,d:'#9e2f26',h:'#ff9a8a'},{c:YEL,d:'#b88a16',h:'#fff09a'},{c:BLU,d:'#24589c',h:'#9cc8ff'},{c:GRN,d:'#22703a',h:'#a6e8b4'}];
const S={mode:'lobby',t:0,overT:0,cars:[],cam:{x:600,y:400},count:0,clock:0,best:best('drift_best_ms'),parts:[],pops:[]};
const START=8;
function idxNear(x,y,from){const N=WD.N;let bi=from,bd=1e9;for(let k=-45;k<=45;k++){const i=((from+k)%N+N)%N,p=WD.pts[i],d=(p[0]-x)**2+(p[1]-y)**2;if(d<bd){bd=d;bi=i;}}return[bi,Math.sqrt(bd)];}
function idxGlobal(x,y){let bi=0,bd=1e9;for(let i=0;i<WD.N;i+=3){const p=WD.pts[i],d=(p[0]-x)**2+(p[1]-y)**2;if(d<bd){bd=d;bi=i;}}return idxNear(x,y,bi);}
function startGame(list){S.mode='count';S.count=3.2;S.clock=0;S.parts=[];S.pops=[];WD.tc.clearRect(0,0,WD.WW,WD.WH);
  S.cars=list.map((p,k)=>{const i=((START-6-k*10)%WD.N+WD.N)%WD.N,q=WD.pts[i],a=WD.ang[i],off=(k%2?14:-14);
    return{p,i:p.i,x:q[0]-Math.sin(a)*off,y:q[1]+Math.cos(a)*off,h:a,vx:0,vy:0,idx:i,prog:-(k*10+6),lap:0,done:false,time:0,off:0,ghost:0,lost:0,skidT:0,gasT:0};});
  S.cam={x:S.cars[0].x,y:S.cars[0].y};}
function respawn(car,lead){const i=((lead.idx-25)%WD.N+WD.N)%WD.N,q=WD.pts[i];car.x=q[0];car.y=q[1];car.h=WD.ang[i];car.vx=car.vy=0;
  let d=i-car.idx;if(d>WD.N/2)d-=WD.N;if(d<-WD.N/2)d+=WD.N;car.prog+=d;car.idx=i;car.ghost=1.6;car.lost=0;car.time+=3;Snd.fx('Crash');pop(car.x,car.y-30,'+3 S',PC[car.i]);}
function pop(x,y,txt,col){S.pops.push({x,y,txt,col,l:1.2});}
function update(dt,inn){S.t+=dt;if(inn.press.some(Boolean)||inn.d.some(v=>v))Snd.init();
  if(S.mode==='lobby'){S.cam.x+=40*dt;if(S.cam.x>WD.WW-500)S.cam.x=500;kitJoin(inn,dt,startGame,4);return;}
  if(S.mode==='over'){S.overT+=dt;if(S.overT>1.5&&inn.press.some(Boolean)){S.mode='lobby';kitReset();}return;}
  if(S.mode==='count'){S.count-=dt;S.cars.forEach(car=>{car.h+=inn.d[car.i]*TURN;});if(S.count<=0){S.mode='race';Snd.fx('Kontrollpunkt');}return;}
  S.clock+=dt;const N=WD.N;
  S.cars.forEach(car=>{if(car.done)return;car.time+=dt;
    car.h+=inn.d[car.i]*TURN;
    const fx=Math.cos(car.h),fy=Math.sin(car.h);let vf=car.vx*fx+car.vy*fy,vl=-car.vx*fy+car.vy*fx;
    const [ni,dist]=idxNear(car.x,car.y,car.idx);let d=ni-car.idx;if(d>N/2)d-=N;if(d<-N/2)d+=N;car.prog+=d;car.idx=ni;
    const surf=dist<ROAD?0:dist<WALK?1:2;car.off=surf;
    const gas=inp.held(car.i);
    const acc=[300,210,140][surf],vmax=[330,190,110][surf],grip=[2.4,3.2,4.5][surf];
    if(gas){vf+=acc*dt;car.gasT-=dt;if(car.gasT<=0){Snd.fx('Gas');car.gasT=.45;}}else{vf*=1-dt*.9;car.gasT=0;}
    vf*=1-dt*(surf===2?1.6:.25);if(vf>vmax)vf=lerp(vf,vmax,dt*4);if(vf<-60)vf=-60;
    vl*=Math.exp(-grip*dt);
    if(Math.abs(vl)>70&&surf===0){car.skidT-=dt;const tc=WD.tc;tc.globalAlpha=.55;for(const sd of[-8,8])R(tc,car.x-fx*16-fy*sd-1,car.y-fy*16+fx*sd-1,3,3,'#050608');tc.globalAlpha=1;if(car.skidT<=0){Snd.fx('Rutschen');car.skidT=.5;}}
    car.vx=fx*vf-fy*vl;car.vy=fy*vf+fx*vl;
    car.x=clamp(car.x+car.vx*dt,30,WD.WW-30);car.y=clamp(car.y+car.vy*dt,30,WD.WH-30);
    if(car.ghost>0)car.ghost-=dt;
    const lap=Math.floor((car.prog)/N);if(lap>car.lap){car.lap=lap;if(lap>=LAPS){car.done=true;car.finish=car.time;Snd.fx('Kontrollpunkt');pop(car.x,car.y-30,'ZIEL!',PC[car.i]);}else{Snd.fx('Kontrollpunkt');pop(car.x,car.y-30,'RUNDE '+(lap+1),PC[car.i]);}}});
  // Autos schubsen sich
  for(let a=0;a<S.cars.length;a++)for(let b=a+1;b<S.cars.length;b++){const P=S.cars[a],Q=S.cars[b];if(P.ghost>0||Q.ghost>0)continue;const dx=Q.x-P.x,dy=Q.y-P.y,d=Math.hypot(dx,dy);
    if(d>0&&d<30){const nx=dx/d,ny=dy/d,rv=(Q.vx-P.vx)*nx+(Q.vy-P.vy)*ny;if(rv<0){P.vx+=rv*nx*.9;P.vy+=rv*ny*.9;Q.vx-=rv*nx*.9;Q.vy-=rv*ny*.9;Snd.fx('Crash');}const push=(30-d)/2;P.x-=nx*push;P.y-=ny*push;Q.x+=nx*push;Q.y+=ny*push;}}
  // Kamera folgt dem Feld; wer zu lange aus dem Bild ist, wird hinter dem Führenden neu eingesetzt
  const run=S.cars.filter(k=>!k.done),act=run.length?run:S.cars,lead=act.reduce((a,b)=>b.prog>a.prog?b:a);
  const mx=act.reduce((a,o)=>a+o.x,0)/act.length,my=act.reduce((a,o)=>a+o.y,0)/act.length;
  const tx=lead.x*.6+mx*.4+lead.vx*.35,ty=lead.y*.6+my*.4+lead.vy*.35;S.cam.x=lerp(S.cam.x,tx,1-Math.exp(-dt*4));S.cam.y=lerp(S.cam.y,ty,1-Math.exp(-dt*4));
  const ox=clamp(S.cam.x-W/2,0,WD.WW-W),oy=clamp(S.cam.y-H/2,0,WD.WH-H);
  run.forEach(car=>{if(car===lead)return;const out=car.x<ox-10||car.x>ox+W+10||car.y<oy-10||car.y>oy+H+10;car.lost=out?car.lost+dt:0;if(car.lost>1.2)respawn(car,lead);});
  S.parts=S.parts.filter(q=>(q.l-=dt)>0);S.pops=S.pops.filter(q=>(q.l-=dt)>0);
  if(S.cars.every(k=>k.done)){S.mode='over';S.overT=0;const bt=Math.min(...S.cars.map(k=>k.finish));const old=S.best;const nb=Math.round(bt*1000);if(!old||nb<old){try{localStorage.setItem('drift_best_ms',String(nb));}catch(e){}S.best=nb;}}}
function beam(x,y,h){c.globalCompositeOperation='lighter';c.fillStyle='#2a2414';const L=120,sp=.32,ca=Math.cos(h),sa=Math.sin(h);
  for(let gy=-L;gy<=L;gy+=4)for(let gx=-L;gx<=L;gx+=4){const u=gx*ca+gy*sa,v=-gx*sa+gy*ca;if(u<22||u>L)continue;if(Math.abs(v)>8+u*sp)continue;const f=1-(u-22)/(L-22);if(f>.55||((gx+gy)/4)%2===0)c.fillRect(Math.round(x+gx),Math.round(y+gy),4,4);}
  c.globalCompositeOperation='source-over';}
const tfmt=s=>{const m=Math.floor(s/60),r=s-m*60;return m+':'+r.toFixed(1).padStart(4,'0').replace('.',',');};
function render(){const t=S.t,ox=Math.round(clamp(S.cam.x-W/2,0,WD.WW-W)),oy=Math.round(clamp(S.cam.y-H/2,0,WD.WH-H));
  c.drawImage(WD.wv,ox,oy,W,H,0,0,W,H);c.drawImage(WD.tv,ox,oy,W,H,0,0,W,H);
  if(S.mode!=='lobby'){
    S.cars.forEach(o=>beam(o.x-ox,o.y-oy,o.h));
    S.cars.forEach(o=>{const pal={k:'#0a0a0e',d:CC[o.i].d,c:CC[o.i].c,h:CC[o.i].h,g:'#a8d4f0',w:'#fff6c8'};rspr(c,CAR,mono(pal,'#05070b'),o.x-ox+5,o.y-oy+6,o.h,3);});
    S.cars.forEach(o=>{if(o.ghost>0&&Math.floor(t*10)%2)return;const pal={k:'#0a0a0e',d:CC[o.i].d,c:CC[o.i].c,h:CC[o.i].h,g:'#a8d4f0',w:'#fff6c8'};const x=o.x-ox,y=o.y-oy;rspr(c,CAR,pal,x,y,o.h,3);
      const ca=Math.cos(o.h),sa=Math.sin(o.h);for(const sd of[-7,7])R(c,x-ca*24-sa*sd-1,y-sa*24+ca*sd-1,3,3,inp.held(o.i)?'#ff8060':'#a0302a');
      R(c,x-10,y-34,20,12,'#0e1220cc');T(c,'P'+(o.i+1),x,y-32,8,PC[o.i],'Silkscreen','center');
      if(o.lost>0){c.globalAlpha=.6;ring(c,x,y,26,2,PC[o.i]);c.globalAlpha=1;}});
    S.pops.forEach(q=>T(c,q.txt,q.x-ox,q.y-oy-(1.2-q.l)*24,12,q.col,'Silkscreen','center'));
    const order=S.cars.slice().sort((a,b)=>(b.done-a.done)||(a.done&&b.done?a.finish-b.finish:b.prog-a.prog));
    S.cars.forEach((o,k)=>{const x=16+k*170,y=16,col=PC[o.i],pl=order.indexOf(o)+1;R(c,x,y,156,48,'#0e1220');R(c,x,y,156,2,col);R(c,x,y+46,156,2,col);
      T(c,pl+'.',x+8,y+8,16,col);R(c,x+30,y+6,22,22,'#1a1f30');avatar(c,x+31,y+5,o.p.av,1.4);
      T(c,o.done?'ZIEL':'RUNDE '+Math.min(LAPS,Math.max(1,o.lap+1))+'/'+LAPS,x+58,y+8,10,'#e6e8f0');T(c,o.done?tfmt(o.finish):(o.off===2?'IM GRAS!':o.off===1?'GEHWEG':''),x+58,y+26,10,o.off&&!o.done?'#f0a040':'#9fd8ff');});
    R(c,W-226,16,210,48,'#0e1220');R(c,W-226,16,210,2,'#ff4fd8');R(c,W-226,62,210,2,'#ff4fd8');T(c,'ZEIT',W-216,22,8,'#9fd8ff');T(c,tfmt(S.clock),W-30,32,20,'#3ff0c0','Silkscreen','right');
    R(c,W-218,H-143,208,133,'#0e1220');R(c,W-218,H-143,208,2,'#3ff0c0');c.drawImage(WD.mv,W-214,H-139);
    R(c,W-214+ox/12,H-139+oy/12,W/12,1,'#e6e8f0');R(c,W-214+ox/12,H-139+oy/12+H/12,W/12,1,'#e6e8f0');R(c,W-214+ox/12,H-139+oy/12,1,H/12,'#e6e8f0');R(c,W-214+ox/12+W/12,H-139+oy/12,1,H/12,'#e6e8f0');
    S.cars.forEach(o=>R(c,W-214+o.x/12-2,H-139+o.y/12-2,5,5,PC[o.i]));
    if(S.mode==='count'){const n=Math.ceil(S.count);R(c,380,200,240,90,'#0e1220e6');for(let k=0;k<3;k++)disc(c,440+k*60,232,18,k<3-n+1&&n<=3?'#e84a3c':'#2a3048');T(c,n>0?String(n):'LOS!',500,262,20,'#e6e8f0','Silkscreen','center');T(c,'RAD = LENKEN · KNOPF = GAS',500,300,10,'#9fd8ff','Silkscreen','center');}
  }
  if(S.mode==='lobby')kitJoinDraw(t,{title:'DRIFT-FLITZER',bg:'#0b0e16',panel:'#141a28',accent:'#ff4fd8',muted:'#9fd8ff',
    lines:['RAD = LENKEN (DAS AUTO DREHT SICH MIT DEM RAD) · KNOPF HALTEN = GAS',LAPS+' RUNDEN DURCH DIE NACHTSTADT · RÜCKWÄRTS = EINFACH UMDREHEN','WER ZU WEIT ZURÜCKFÄLLT, WIRD HINTER DEM FÜHRENDEN NEU EINGESETZT (+3 S)'],
    icon:(x,y,i,j,tt)=>rspr(c,CAR,{k:'#0a0a0e',d:j?CC[i].d:'#3a3f50',c:j?CC[i].c:'#5a6078',h:j?CC[i].h:'#7a80a0',g:'#a8d4f0',w:'#fff6c8'},x,y,tt*(j?1.4:.3),3)});
  if(S.mode==='over'){const rows=S.cars.slice().sort((a,b)=>a.finish-b.finish).map((o,k)=>({col:PC[o.i],av:o.p.av,name:(k+1)+'. P'+(o.i+1)+' · '+avName(o.p.av),value:tfmt(o.finish)}));
    kitOverDraw(t,{title:'ZIELFLAGGE!',bg:'#0b0e16',panel:'#141a28',accent:'#ff4fd8',muted:'#9fd8ff',rows,best:S.best?tfmt(S.best/1000):null},S.overT);}}
kitLoop(update,render);
