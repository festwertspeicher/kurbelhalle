Snd.track='crane';
const cv=document.getElementById('g'),c=cv.getContext('2d');c.imageSmoothingEnabled=false;
const inp=new Input(cv,40);setupBar(inp,cv);fitCanvas(cv,document.querySelector('.stage'));
const BX=420,BY=300,JIB=400,ROUND=300,HI=80;
const [bgv,b]=mk(W,H),[dsv,ds]=mk(W,H);
const WORKERS=[[600,330,40,0,.5],[760,262,0,30,.7],[880,330,30,10,.4],[360,420,80,0,.3],[420,440,30,10,.6]];
const COLS=[[690,130],[690,300],[860,300]],WALL=[[800,90,140,10],[930,90,10,200],[800,90,10,90]];
const TGT={A:[740,212],B:[620,330],C:[790,345]};
(function(){const r=rng(9);const [sv,s]=mk(W,H);
  R(b,0,0,W,H,'#b5763f');for(let i=0;i<3200;i++)R(b,r()*W,r()*460,2,2,['#a66a39','#c4874f','#9c6236'][Math.floor(r()*3)]);
  for(let x=0;x<W;x+=6){R(b,x,404,4,3,'#a0653a');R(b,x,426,4,3,'#a0653a');}
  R(b,0,470,W,92,'#4f4a55');for(let x=10;x<W;x+=60)R(b,x,514,30,4,'#d8d2c4');R(b,0,462,W,3,'#8b8f96');for(let x=4;x<W;x+=24)if(x<120||x>330)R(b,x,456,3,12,'#6d7178');
  R(b,40,110,250,250,'#9b8f80');for(let i=0;i<1400;i++)R(b,40+r()*248,110+r()*248,2,2,['#8c8173','#aaa092','#7f7466'][Math.floor(r()*3)]);
  R(b,560,90,380,280,'#a29c94');for(let x=560;x<940;x+=40)R(b,x,90,1,280,'#938d86');for(let y=90;y<370;y+=40)R(b,560,y,380,1,'#938d86');
  for(let x=566;x<660;x+=8)R(b,x,96,1,268,'#8a4b2c');for(let y=96;y<364;y+=8)R(b,566,y,94,1,'#8a4b2c');
  ln(s,BX,BY,BX+380,BY+96,24,SH);COLS.forEach(([x,y])=>R(s,x+14,y+3,44,11,SH));R(s,810,98,140,14,SH);R(s,940,98,24,200,SH);R(s,810,98,24,90,SH);R(s,176,486,190,46,SH);R(s,36,480,90,46,SH);
  b.globalAlpha=.42;b.drawImage(sv,0,0);b.globalAlpha=1;
  COLS.forEach(([x,y])=>{R(b,x,y,14,14,'#7f7973');R(b,x,y,14,2,'#b4aea6');});WALL.forEach(([x,y,w2,h2])=>R(b,x,y,w2,h2,'#cdc6bb'));R(b,800,90,140,2,'#e6e0d6');
  for(const k in TGT){const [dx,dy]=TGT[k];for(let x=dx-30;x<dx+30;x+=8){const col=((x-dx)/8|0)%2?'#1b1b1b':'#f2c230';R(b,x,dy-22,8,4,col);R(b,x,dy+18,8,4,col);}
    for(let y=dy-22;y<dy+22;y+=8){const col=((y-dy)/8|0)%2?'#1b1b1b':'#f2c230';R(b,dx-32,y,4,8,col);R(b,dx+28,y,4,8,col);}T(b,k,dx-26,dy-18,10,'#1b1b1b');}
  R(b,30,474,90,46,'#3f6b47');R(b,36,480,78,34,'#22382a');R(b,30,474,90,3,'#5c8a63');
  R(b,150,486,150,46,'#5b5f66');R(b,150,486,150,2,'#7a7f88');R(b,300,488,40,42,'#2f5fa8');R(b,334,492,6,34,'#a8d4f0');R(b,302,490,30,4,'#4f7fc8');
  const plq=(x,y,txt)=>{const w2=txt.length*8+14;R(b,x,y,w2,16,'#1f1a1f');R(b,x,y,3,16,'#f2b321');T(b,txt,x+9,y+3,10,'#efe6cf');};
  plq(40,92,'LAGER');plq(560,72,'BAUSTELLE · STOCKWERK 2');plq(150,540,'ANLIEFERUNG');})();
// Lasten: Paletten und Deckenplatten
const mkLoads=()=>[{id:0,k:'pal',x:176,y:506,n:'ZIEGEL'},{id:1,k:'pal',x:212,y:506,n:'ZIEGEL'},{id:2,k:'pal',x:254,y:506,n:'MÖRTEL'},{id:3,k:'plate',x:108,y:153,n:'DECKENPLATTE'},{id:4,k:'pal',x:86,y:266,n:'WANDSTEINE'}];
const JOBS=[[0,'A'],[1,'A'],[3,'B'],[2,'C'],[4,'B']];
function drawLoad(L,x,y,big){if(L.k==='pal'){spr(c,PALLET,PPAL,Math.round(x-15),Math.round(y-10),2);if(big){R(c,x-15,y-10,30,2,'rgba(255,255,255,.25)');}}
  else{R(c,x-40,y-11,80,22,'#bdb7ad');R(c,x-40,y-11,80,2,'#dcd6cc');R(c,x-40,y+9,80,2,'#8f8981');for(let k=-30;k<40;k+=12)R(c,x+k,y-9,1,18,'#a8a298');}}
const S={mode:'lobby',t:0,overT:0,a:Math.atan2(212-BY,740-BX),r:200,h:HI,o:{x:0,y:0},ov:{x:0,y:0},lt:null,lv:null,car:null,loads:mkLoads(),job:0,score:0,best:best('crane_best'),pops:[],danger:0,wind:0,windT:3,stack:{A:0,B:0,C:0},msg:''};
function startGame(){Object.assign(S,{mode:'play',t0:S.t,a:Math.atan2(212-BY,740-BX),r:200,h:HI,o:{x:0,y:0},ov:{x:0,y:0},lt:null,lv:null,car:null,loads:mkLoads(),job:0,score:0,pops:[],danger:0,stack:{A:0,B:0,C:0}});}
function pop(x,y,txt,col){S.pops.push({x,y,txt,col,l:1.6});}
function hook(){const Tx=BX+S.r*Math.cos(S.a),Ty=BY+S.r*Math.sin(S.a);return{Tx,Ty,Lx:Tx+S.o.x,Ly:Ty+S.o.y};}
function finish(){S.mode='over';S.overT=0;S.score=Math.round(S.score);S.best=best('crane_best',S.score);}
function update(dt,inn){S.t+=dt;if(inn.press.some(Boolean)||inn.d.some(v=>v))Snd.init();
  if(S.mode==='lobby'){kitTeam(inn,startGame);return;}
  if(S.mode==='over'){S.overT+=dt;if(S.overT>1.5&&inn.press.some(Boolean))S.mode='lobby';return;}
  S.a+=inn.d[0]*.012;S.r=clamp(S.r+inn.d[1]*1.6,60,JIB);S.h=clamp(S.h+inn.d[2]*.8,0,HI);
  S.windT-=dt;if(S.windT<=0){S.wind=(Math.random()-.5)*120;S.windT=2+Math.random()*4;}
  const {Tx,Ty}=hook();
  if(dt>0&&S.lt){const vx=(Tx-S.lt.x)/dt,vy=(Ty-S.lt.y)/dt;let ax=S.lv?(vx-S.lv.x)/dt:0,ay=S.lv?(vy-S.lv.y)/dt:0;S.lv={x:vx,y:vy};
    ax=clamp(ax,-400,400)+S.wind*.15;ay=clamp(ay,-400,400);const L=.6+(S.h/HI)*.4,K=3.2/L,C=.5;
    S.ov.x+=(-K*S.o.x-C*S.ov.x-ax)*dt;S.ov.y+=(-K*S.o.y-C*S.ov.y-ay)*dt;S.o.x+=S.ov.x*dt;S.o.y+=S.ov.y*dt;
    if(S.h<6&&!S.car){S.o.x*=.9;S.o.y*=.9;}const m=Math.hypot(S.o.x,S.o.y);if(m>40){S.o.x*=40/m;S.o.y*=40/m;}}
  S.lt={x:Tx,y:Ty};
  const {Lx,Ly}=hook(),sw=Math.hypot(S.o.x,S.o.y),job=JOBS[S.job];
  if(S.car){S.car.x=Lx;S.car.y=Ly;
    // Gefahr: Last tief über Kollegen oder gegen Stützen
    if(S.h<35){const near=WORKERS.some(([x0,y0,ax2,ay2,sp],i)=>{const x=x0+ax2*Math.sin(S.t*sp+i),y=y0+ay2*Math.cos(S.t*sp+i);return Math.hypot(x-Lx,y-Ly)<24;});
      if(near){S.danger+=dt;S.score=Math.max(0,S.score-dt*40);if(S.danger>.4){pop(Lx,Ly-30,'ACHTUNG, KOLLEGE!','#e84a3c');Snd.fx('Pendeln');S.danger=-1;}}}
    if(S.h<25&&COLS.some(([x,y])=>Math.abs(Lx-x-7)<22&&Math.abs(Ly-y-7)<18)){S.ov.x*=-1;S.ov.y*=-1;S.o.x*=.5;S.o.y*=.5;S.score=Math.max(0,S.score-30);pop(Lx,Ly-30,'RUMMS! −30','#e84a3c');Snd.fx('Absetzen');S.h=Math.min(HI,S.h+10);}}
  if(inn.press.some(Boolean)){
    if(!S.car){if(S.h>14){pop(Lx,Ly-24,'HAKEN ZU HOCH','#f2c230');Snd.beep(200,.12);}
      else{const L=S.loads.find(q=>!q.done&&Math.hypot(q.x-Lx,q.y-Ly)<18);
        if(!L){pop(Lx,Ly-24,'KEINE LAST AM HAKEN','#f2c230');Snd.beep(200,.12);}
        else if(job&&L.id!==job[0]){pop(Lx,Ly-24,'FALSCHE LAST – '+S.loads[job[0]].n,'#e84a3c');Snd.fx('Pendeln');}
        else{S.car=L;L.on=null;Snd.fx('Greifen');pop(Lx,Ly-24,'ANGESCHLAGEN','#efe6cf');}}}
    else{const L=S.car,[tx,ty]=TGT[job[1]],d=Math.hypot(Lx-tx,Ly-ty);
      if(S.h>=20){S.car=null;S.score=Math.max(0,S.score-100);pop(Lx,Ly-24,'ABGEWORFEN! −100','#e84a3c');Snd.fx('Absetzen');}
      else if(d<20&&sw<12){S.car=null;L.done=true;const st=S.stack[job[1]]++;L.x=tx-st*2;L.y=ty-st*3;const pts=Math.round(150+(20-d)*5+(12-sw)*5);S.score+=pts;Snd.fx('Gestapelt');pop(tx,ty-34,'SAUBER! +'+pts,'#7fd17f');S.job++;if(S.job>=JOBS.length){S.score+=Math.round(Math.max(0,ROUND-(S.t-S.t0))*3);finish();}}
      else{S.car=null;pop(Lx,Ly-24,d>=20?'DANEBEN – NEU ANSCHLAGEN':'PENDELT ZU STARK','#f2c230');Snd.fx('Absetzen');}}}
  S.pops=S.pops.filter(q=>(q.l-=dt)>0);if(S.danger<0)S.danger=Math.min(0,S.danger+dt);
  if(S.t-S.t0>=ROUND)finish();}
function render(){const t=S.t,{Tx,Ty,Lx,Ly}=hook(),a=S.a,ca=Math.cos(a),sa=Math.sin(a),nx=-sa,ny=ca,P=(d,o)=>[BX+ca*d+nx*o,BY+sa*d+ny*o],h=S.h;
  c.drawImage(bgv,0,0);ds.clearRect(0,0,W,H);
  const SO=[260,66];{const [x0,y0]=P(-130,0),[x1,y1]=P(JIB,0);ln(ds,x0+SO[0],y0+SO[1],x1+SO[0],y1+SO[1],8,SH);}
  if(S.car)R(ds,Lx-15+h*1.2,Ly-10+h*.3,30,20,SH);
  const wp=WORKERS.map(([x0,y0,ax,ay,sp],i)=>[x0+ax*Math.sin(t*sp+i),y0+ay*Math.cos(t*sp+i)]);wp.forEach(([x,y])=>R(ds,x+4,y+2,8,8,SH));
  c.globalAlpha=.42;c.drawImage(dsv,0,0);c.globalAlpha=1;
  S.loads.filter(q=>q!==S.car).sort((p1,p2)=>p1.y-p2.y).forEach(q=>drawLoad(q,q.x,q.y));
  const job=JOBS[S.job];if(S.mode==='play'&&job){const L=S.loads[job[0]],[tx,ty]=TGT[job[1]];const blink=Math.floor(t*3)%2;
    if(!S.car&&blink)ring(c,L.x,L.y,20,2,'#7fd17f');if(S.car&&blink)ring(c,tx,ty,24,2,'#7fd17f');}
  wp.forEach(([x,y],i)=>spr(c,WORKER,{h:i%2?'#f4f6fb':'#f2c230',v:'#e86a2a'},x-4,y-4,2));
  if(S.car){drawLoad(S.car,Lx,Ly-Math.round(h*.05),true);R(c,Lx-1,Ly-11-Math.round(h*.05),3,3,'#f2c230');}
  else{disc(c,Lx,Ly,3+Math.round(h/40),'#2a2224');R(c,Lx-1,Ly+2,3,3,'#8a8a8a');}
  ln(c,Tx,Ty,Lx,Ly-(S.car?10:0),1,'#2a2224');
  for(const o of[-6,6]){const [x0,y0]=P(-130,o),[x1,y1]=P(0,o);ln(c,x0,y0,x1,y1,3,'#d99a1c');}
  for(let d=-130;d<0;d+=10){const [x0,y0]=P(d,-6),[x1,y1]=P(d,6);ln(c,x0,y0,x1,y1,2,'#b47c12');}
  rspr(c,['gggg','gggg','gggg'],{g:'#8c8a86'},...P(-114,0),a,6);
  for(const o of[-5,5]){const [x0,y0]=P(0,o),[x1,y1]=P(JIB,o);ln(c,x0,y0,x1,y1,2,'#f2b321');}
  for(let d=0;d<JIB;d+=14){const [x0,y0]=P(d,-5),[x1,y1]=P(d+7,5),[x2,y2]=P(d+14,-5);ln(c,x0,y0,x1,y1,2,'#d99a1c');ln(c,x1,y1,x2,y2,2,'#d99a1c');}
  rspr(c,['kkkk','kkkk'],{k:'#2b2b2b'},Tx,Ty,a,4);
  R(c,BX-17,BY-17,34,34,'#f2b321');ln(c,BX-15,BY-15,BX+15,BY+15,2,'#a86f0e');ln(c,BX+15,BY-15,BX-15,BY+15,2,'#a86f0e');disc(c,BX,BY,9,'#3a3a3a');
  rspr(c,['wwwwwww','wbbbbbw','wbbbbbw','wwwwwww'],{w:'#e8e4da',b:'#5fa0d0'},...P(6,16),a,3);
  c.globalAlpha=.09;R(c,0,0,W,H,'#ff6a1a');c.globalAlpha=1;
  S.pops.forEach(q=>T(c,q.txt,q.x,q.y-(1.6-q.l)*20,10,q.col,'Silkscreen','center'));
  // Anzeigen
  R(c,16,16,196,58,'#1f1a1f');R(c,16,16,196,2,'#f2b321');R(c,16,72,196,2,'#f2b321');R(c,30,26,3,40,'#cfcfcf');
  const wv=Math.abs(S.wind)/60;for(let k=0;k<5;k++)R(c,33+k*10*Math.sign(S.wind||1),30+Math.round(Math.sin(t*4+k)*k*.6*wv),10,8-k,k%2?'#f4f6fb':'#e84a3c');
  T(c,'WIND '+Math.round(Math.abs(S.wind)/12)+' M/S',94,28,12,'#efe6cf');T(c,S.mode==='play'?clock(Math.max(0,ROUND-(S.t-S.t0))).slice(0,5)+' · '+Math.round(S.score)+' P':'',94,48,10,'#f2b321');
  R(c,W-236,16,220,24+JOBS.length*20,'#1f1a1f');R(c,W-236,16,220,2,'#f2b321');T(c,'BAUPLAN · STOCKWERK 2',W-226,24,10,'#f2b321');
  JOBS.forEach(([li,tk],k)=>{const y=44+k*20,done=k<S.job,cur=k===S.job,col=done?'#7f9a7f':cur?'#efe6cf':'#7a737a';if(cur)R(c,W-232,y-3,212,18,'#3a2f22');T(c,(cur?'> ':'  ')+S.loads[li].n,W-226,y,10,col);T(c,'→ '+tk,W-26,y,10,col,'Silkscreen','right');if(done)R(c,W-210,y+5,90,1,col);});
  R(c,954,170,28,280,'#1f1a1f');T(c,'HAKEN',968,156,10,'#efe6cf','Silkscreen','center');for(let y=180;y<450;y+=27)R(c,958,y,8,2,'#6d6a70');
  R(c,958,440-14/HI*260,20,2,'#7fd17f');const my=440-(h/HI)*260;R(c,956,my,24,5,h<14?'#7fd17f':'#f2b321');
  const m=Math.hypot(S.o.x,S.o.y)*.05;R(c,380,482,220,52,'#2a2630');T(c,S.car?'LAST: '+S.car.n:'HAKEN LEER',388,488,10,'#efe6cf');T(c,'PENDEL '+dec(m,2)+' M',388,504,10,m>.6?'#e84a3c':'#aaa48e');
  T(c,'HAKEN '+dec(h/20,1)+' M',388,518,10,'#aaa48e');
  if(S.mode==='lobby')kitTeamDraw(t,{title:'BAUSTELLENBALLETT',bg:'#1f1a1f',panel:'#2a2630',accent:'#f2b321',muted:'#aaa48e',best:S.best,
    lines:['DREI LEUTE, EIN KRAN: LASTEN NACH BAUPLAN VOM LKW UND AUS DEM LAGER AUF DIE ZIELFELDER A, B, C.','HAKEN GANZ RUNTER ZUM ANSCHLAGEN UND ABSETZEN. NICHT PENDELN LASSEN, NICHT ÜBER DIE KOLLEGEN.'],
    roles:[['DREHWERK','AUSLEGER SCHWENKEN'],['KATZE','HAKEN REIN / RAUS'],['HUBWERK','HAKEN HOCH / RUNTER']],btns:['ANSCHLAGEN / LÖSEN','ANSCHLAGEN / LÖSEN','ANSCHLAGEN / LÖSEN']});
  if(S.mode==='over')kitOverDraw(t,{title:S.job>=JOBS.length?'RICHTFEST!':'FEIERABEND',bg:'#1f1a1f',panel:'#2a2630',accent:'#f2b321',muted:'#aaa48e',
    stats:[['LASTEN',S.job+'/'+JOBS.length],['PUNKTE',Math.round(S.score)+'']],best:S.best},S.overT);}
kitLoop(update,render);
