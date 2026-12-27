Snd.track='gap';
const cv=document.getElementById('g'),c=cv.getContext('2d');c.imageSmoothingEnabled=false;
const inp=new Input(cv,40);setupBar(inp,cv);fitCanvas(cv,document.querySelector('.stage'));
const VB=200,BOATV=4,ROUND=180,HORN=1.0;
const PCOL=['#ffd0c0','#c8e4ff','#e4d4ff','#c8f0d4','#fff0b0','#ffd4ea'],SKIN=['#ffe4cc','#f6cca6','#dcaa84','#b8885e'];
const S={mode:'lobby',t:0,overT:0,br:[],peds:[],fall:[],spl:[],pops:[],best:best('gap_best')};
const BRIDGES={1:[1],2:[0,2],3:[0,1,2]};
function startGame(list){const bs=BRIDGES[list.length];
  S.br=list.map((p,k)=>({p,i:p.i,bi:bs[k],x:GAPS[bs[k]][0],v:0,wob:0,lives:3,score:0,sp:1.5+k*.7,horn:0,cool:0,out:false}));
  Object.assign(S,{mode:'play',t0:S.t,peds:[],fall:[],spl:[],pops:[]});}
function pop(x,y,txt,col){S.pops.push({x,y,txt,col,l:1.2});}
// Zeitfenster, in denen das Boot an einer Lücke liegen muss (aus der aktuellen Lage aller Fußgänger berechnet)
function windows(B,extra,now){const out=[];const peds=S.peds.filter(p=>p.br===B).concat(extra?[extra]:[]);
  peds.forEach(p=>{const st=Math.max(0,p.stop||0);GAPS[B.bi].forEach(g=>{const dist=(g-p.x)*p.dir;if(dist<-GW/2-8)return;
    out.push({g,a:now+st+Math.max(0,dist-GW/2-8)/p.v-.25,b:now+st+(dist+GW/2+8)/p.v+.25});});});return out;}
function feasible(B,extra,now){const iv=windows(B,extra,now).sort((p,q)=>p.a-q.a);
  for(const n of iv)if(Math.abs(n.g-B.x)>VB*Math.max(0,n.a-now)+12&&n.a-now<6)return false;          // erreichbar ab der jetzigen Bootsposition
  for(let i=0;i<iv.length;i++)for(let j=i+1;j<iv.length;j++){const o=iv[i],n=iv[j];if(o.g===n.g)continue;const free=n.a>o.b?n.a-o.b:o.a>n.b?o.a-n.b:-1;if(free<Math.abs(n.g-o.g)/VB)return false;}
  return true;}
function mkPed(B,now){for(let tr=0;tr<6;tr++){const d=Math.random()<.5?1:-1,p={br:B,x:d>0?-10:W+10,dir:d,v:38+Math.random()*22+Math.min(18,(now)/10),ph:Math.random()*6,col:PCOL[Math.floor(Math.random()*6)],sk:SKIN[Math.floor(Math.random()*4)],stop:0};
    if(feasible(B,p,now))return p;}return null;}
function update(dt,inn){S.t+=dt;if(inn.press.some(Boolean)||inn.d.some(v=>v))Snd.init();
  if(S.mode==='lobby'){kitJoin(inn,dt,startGame);return;}
  if(S.mode==='over'){S.overT+=dt;if(S.overT>1.5&&inn.press.some(Boolean)){S.mode='lobby';kitReset();}return;}
  const now=S.t-S.t0;
  S.br.forEach(B=>{if(B.out)return;const nx=clamp(B.x+inn.d[B.i]*BOATV,GAPS[B.bi][0]-80,GAPS[B.bi][1]+80);B.v=dt>0?(nx-B.x)/dt:0;B.x=nx;
    B.wob=Math.max(0,B.wob-dt*1.6);if(B.cool>0)B.cool-=dt;
    if(inn.press[B.i]&&B.cool<=0){B.cool=3;S.peds.forEach(p=>{if(p.br===B)p.stop=HORN;});Snd.fx('Hupe');pop(B.x,BY[B.bi]-30,'TUUT! STEHENBLEIBEN','#ffe08a');}
    B.sp-=dt;if(B.sp<=0){const p=mkPed(B,now);if(p){S.peds.push(p);B.sp=Math.max(1.3,3.4-now/60)*(.8+Math.random()*.4);}else B.sp=.25;}});
  S.peds.forEach(p=>{const B=p.br,Y=BY[B.bi];if(p.stop>0){p.stop-=dt;return;}p.x+=p.dir*p.v*dt;p.ph+=dt*10;
    const onGap=GAPS[B.bi].find(g=>Math.abs(p.x-g)<GW/2+4);
    if(onGap!=null&&Math.abs(B.x-onGap)<GW/2+6){if(!p.onB){p.onB=true;B.wob=1;Snd.fx('Anlegen');}}else p.onB=false;
    for(const g of GAPS[B.bi])if(Math.abs(p.x-g)<GW/2-6&&Math.abs(B.x-g)>10){p.dead=true;S.fall.push({x:p.x,y:Y,vy:-60,bi:B.bi,col:p.col,sk:p.sk,t:0});B.lives--;if(B.lives<=0){B.out=true;S.peds.forEach(q=>{if(q.br===B)q.dead=true;});}break;}
    if(p.x<-20||p.x>W+20){p.dead=true;B.score++;Snd.fx('Drüber');}});
  S.peds=S.peds.filter(p=>!p.dead);
  S.fall=S.fall.filter(f=>{f.t+=dt;f.vy+=420*dt;f.y+=f.vy*dt;const wl=BY[f.bi]+60;if(f.y>=wl&&!f.splash){f.splash=1;Snd.fx('Platsch');for(let k=0;k<10;k++)S.spl.push({x:f.x,y:wl,vx:(Math.random()-.5)*120,vy:-60-Math.random()*90,l:.6});pop(f.x,wl-60,'PLATSCH!','#ffe08a');}return f.t<3.5;});
  S.spl=S.spl.filter(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=400*dt;return(q.l-=dt)>0;});S.pops=S.pops.filter(p=>(p.l-=dt)>0);
  if(now>=ROUND||S.br.every(B=>B.out)){S.mode='over';S.overT=0;S.best=best('gap_best',Math.max(...S.br.map(B=>B.score)));}}
function render(){const t=S.t;c.drawImage(gbgv,0,0);
  for(let k=0;k<20;k++){const y=120+((k*53)%420),x=((k*137+t*18)%1100)-50;c.globalAlpha=.4;R(c,x,y,12,1,'#8ad0d0');c.globalAlpha=1;}
  const used=S.mode==='play'?S.br.map(B=>B.bi):[];
  [0,1,2].forEach(bi=>{if(S.mode==='play'&&!used.includes(bi)){const Y=BY[bi];GAPS[bi].forEach(g=>{for(let k=-34;k<34;k+=8)R(c,g+k,Y-10,6,6,(k/8|0)%2?'#e84a3c':'#f4f1ea');});R(c,430,Y-36,140,18,'#2a1a2ae0');T(c,'BRÜCKE GESPERRT',500,Y-32,8,'#c8a0b0','Silkscreen','center');}});
  S.br.forEach(B=>{const Y=BY[B.bi],col=PC[B.i],dk=['#8a221a','#8a6610','#1a4078'][B.i],x=Math.round(B.x),dip=Math.round(B.wob*(2+Math.sin(t*22)*2)),bob=Math.round(Math.sin(t*2+B.bi))+dip;
    c.globalAlpha=.4;R(c,x-52,Y+58,104,3,'#0e3a42');c.globalAlpha=1;
    R(c,x-46,Y+38+bob,92,16,dk);R(c,x-48,Y+36+bob,96,6,col);R(c,x-42,Y+52+bob,84,4,dk);for(let k=0;k<3;k++)disc(c,x-30+k*30,Y+46+bob,3,'#e8e2d0');
    R(c,x-24,Y+6+dip,4,30+bob-dip,'#5a3a22');R(c,x+20,Y+6+dip,4,30+bob-dip,'#5a3a22');R(c,x-6,Y+14+bob,12,22,col);R(c,x-4,Y+16+bob,8,6,'#9fd4f2');
    R(c,x-GW/2-14,Y+dip,GW+28,6,'#9a6a3a');R(c,x-GW/2-14,Y+dip,GW+28,2,'#c8945a');for(let k=-GW/2-14;k<GW/2+14;k+=8)R(c,x+k,Y+2+dip,1,4,'#6a4422');
    for(let k=0;k<5;k++){R(c,x-50-k*8-((t*30)%8),Y+56+bob,5,1,'#bfe8e8');R(c,x+46+k*8+((t*30)%8),Y+56+bob,5,1,'#bfe8e8');}
    if(B.out){c.globalAlpha=.6;R(c,x-50,Y,100,60,'#2a1a2a');c.globalAlpha=1;}});
  S.peds.forEach(p=>{const Y=BY[p.br.bi];ped(c,p.x,Y+(p.onB?Math.round(p.br.wob*3):0),p.dir,p.ph,p.col,p.sk);if(p.stop>0&&Math.floor(t*6)%2)T(c,'!',p.x,Y-36,10,'#ffe08a','Silkscreen','center');});
  S.fall.forEach(f=>{const wl=BY[f.bi]+60;if(f.y<wl)ped(c,f.x,f.y,1,f.t*20,f.col,f.sk);else{const sx=f.x+(f.t-1)*20;ring(c,sx,wl+4,7,3,'#f4f1ea');R(c,sx-3,wl+1,6,2,'#d8382c');R(c,sx-3,wl-6,6,6,f.sk);}});
  S.spl.forEach(q=>R(c,q.x,q.y,3,3,'#bfe8e8'));
  S.br.forEach(B=>{const x=8,y=BY[B.bi]-60;R(c,x,y,170,30,'#2a1a2ae0');R(c,x,y,3,30,PC[B.i]);R(c,x+6,y+3,24,24,'#4a2e48');avatar(c,x+7,y+2,B.p.av,1.4);
    T(c,'P'+(B.i+1)+(B.out?' · RAUS':''),x+36,y+5,8,PC[B.i]);T(c,B.score+' DRÜBER',x+36,y+17,8,'#f4e8d8');for(let k=0;k<3;k++)R(c,x+130+k*10,y+18,7,7,k<B.lives?'#e84a3c':'#4a2e48');
    if(B.cool>0)R(c,x+130,y+6,Math.round(28*(1-B.cool/3)),3,'#ffe08a');});
  S.pops.forEach(p=>T(c,p.txt,p.x,p.y-(1.2-p.l)*20,10,p.col,'Silkscreen','center'));
  R(c,0,0,W,22,'#2a1a2a');T(c,'TROCKENE FÜSSE'+(S.mode==='play'?' · '+clock(Math.max(0,ROUND-(S.t-S.t0))).slice(0,5):''),14,6,12,'#ffd88a');T(c,'RAD = BOOT VERSCHIEBEN · KNOPF = HUPE, ALLE BLEIBEN KURZ STEHEN',W-14,7,8,'#c8a0b0','Silkscreen','right');
  if(S.mode==='lobby')kitJoinDraw(t,{title:'TROCKENE FÜSSE',bg:'#2a1a2a',panel:'#3a2438',accent:'#ffd88a',muted:'#c8a0b0',
    lines:['JEDER HAT EINE BRÜCKE MIT ZWEI LÜCKEN UND EIN BOOT, DAS DIE LÜCKE SCHLIESST.','RAD = BOOT VERSCHIEBEN · KNOPF = HUPE · 3 LEBEN · WER BRINGT DIE MEISTEN TROCKEN RÜBER?','ES KOMMEN NIE MEHR LEUTE, ALS EIN BOOT SCHAFFEN KANN.'],
    icon:(x,y,i,j,tt)=>ped(c,x,y+14,1,tt*8*(j?1:0),j?PCOL[i]:'#8a7a8a',SKIN[i])});
  if(S.mode==='over'){const rows=S.br.slice().sort((a,q)=>q.score-a.score).map((B,k)=>({col:PC[B.i],av:B.p.av,name:(k+1)+'. P'+(B.i+1)+' · '+avName(B.p.av),value:B.score+' TROCKEN DRÜBER · '+(3-Math.max(0,B.lives))+' NASS'}));
    kitOverDraw(t,{title:'FEIERABEND AN DER GRACHT',bg:'#2a1a2a',panel:'#3a2438',accent:'#ffd88a',muted:'#c8a0b0',rows,best:S.best},S.overT);}}
if(window.__kh_debug)window.__kh_debug({S,windows,VB});
kitLoop(update,render);
