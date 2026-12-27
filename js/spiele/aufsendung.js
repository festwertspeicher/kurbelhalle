Snd.track='tv';
const cv=document.getElementById('g'),c=cv.getContext('2d');c.imageSmoothingEnabled=false;
const inp=new Input(cv,40);setupBar(inp,cv);fitCanvas(cv,document.querySelector('.stage'));
const MX=200,MY=52,MW=600,MH=450,PW=1600,PH=420,ROUND=180,TASKT=15;
const [panov,p]=mk(PW,PH),[wv,w]=mk(PW,PH),[bgv,b]=mk(W,H);
(function(){const r=rng(3);
  const bands=['#e57f45','#ea9050','#efa15b','#f3b366','#f6c574','#f8d488','#f9e0a2'];
  bands.forEach((col,i)=>{const y=i*42;R(p,0,y,PW,42,col);if(i>0)for(let x=0;x<PW;x+=4)R(p,x+((x/4)%2?2:0),y,2,2,bands[i-1]);});
  disc(p,1080,205,58,'#fbe6b0');disc(p,1080,205,48,'#fff3cf');
  for(let x=0;x<PW;x+=2){const h1=242+14*Math.sin(x*.005)+7*Math.sin(x*.019);R(p,x,h1,2,300-h1,'#cf8a55');}
  for(let x=0;x<PW;x+=2){const h2=266+9*Math.sin(x*.011+2)+4*Math.sin(x*.031);R(p,x,h2,2,300-h2,'#b06b43');}
  R(p,0,292,PW,128,'#c9a147');for(let y=300;y<420;y+=11)R(p,0,y,PW,2,'#bd953f');
  for(let i=0;i<1000;i++){const x=r()*PW,y=295+r()*125;R(p,x,y,2,4+r()*7,r()<.7?'#a57f31':'#dcb760');}
  const tree=(x,base,s)=>{ln(p,x,base,x+4*s,base-50*s,4,'#3a3021');ln(p,x+3*s,base-34*s,x-22*s,base-56*s,3,'#3a3021');ln(p,x+3*s,base-38*s,x+30*s,base-58*s,3,'#3a3021');
    const cx=x+4*s,cy=base-66*s,th=Math.round(16*s);for(let j=0;j<th;j+=2){const u=(j/th)*2-1,ww=62*s*Math.sqrt(Math.max(0,1-u*u));R(p,cx-ww,cy+j,2*ww,2,j<4*s?'#5e5a34':'#45452a');}};
  [[160,300,1],[520,296,.8],[900,302,1.2],[1300,298,.9],[1520,300,.7]].forEach(a=>tree(...a));
  R(b,0,0,W,H,'#221d27');for(let y=44;y<H;y+=40)for(let x=0;x<W;x+=40)R(b,x+2,y+2,36,36,'#262130');
  R(b,0,0,W,44,'#141118');R(b,0,42,W,2,'#3c3a44');R(b,MX-10,MY-8,MW+20,MH+16,'#2b2a31');
  R(b,10,52,180,500,'#1a161e');R(b,810,52,180,500,'#1a161e');R(b,200,512,600,44,'#1a161e');
  R(b,10,52,180,3,YEL);R(b,810,52,180,3,BLU);R(b,200,512,600,3,RED);
  T(b,'RAD 2 · TILT',100,62,12,YEL,'Silkscreen','center');T(b,'RAD 3 · ZOOM',900,62,12,BLU,'Silkscreen','center');})();
function chee(x,y,ph,run){const col='#e2b04c',dk='#3b2a1a',bl='#f4d896',amp=run?.9:.4;
  w.globalAlpha=.35;R(w,x-30,y+18,64,4,'#7a5a22');w.globalAlpha=1;
  [[-18,0],[-12,Math.PI],[16,Math.PI*.5],[22,Math.PI*1.5]].forEach(([lx,o])=>{const a=Math.sin(ph+o)*amp;ln(w,x+lx,y+4,x+lx+Math.sin(a)*13,y+4+Math.cos(a)*13,3,col);});
  const tl=y-2+Math.sin(ph)*3;ln(w,x-26,y-4,x-40,tl,3,col);ln(w,x-40,tl,x-50,y-9,3,dk);
  R(w,x-26,y-8,50,12,col);R(w,x-22,y+2,42,3,bl);[[-20,-6],[-12,-3],[-4,-7],[4,-4],[12,-7],[-16,0],[8,-1],[18,-4]].forEach(([sx,sy])=>R(w,x+sx,y+sy,2,2,dk));
  const hb=Math.round(Math.sin(ph*2)*(run?1:.3));R(w,x+22,y-13+hb,13,10,col);R(w,x+26,y-16+hb,3,3,col);R(w,x+31,y-11+hb,2,2,dk);R(w,x+30,y-9+hb,1,5,dk);R(w,x+33,y-6+hb,3,2,bl);}
function gaz(x,y,ph,dir){const col='#b8743f',wh='#f2e6cc',dk='#3a2a1e';
  [[-8,0],[-4,Math.PI],[6,Math.PI*.5],[9,Math.PI*1.5]].forEach(([lx,o])=>{const a=Math.sin(ph+o)*.8;ln(w,x+lx*dir,y+2,x+lx*dir+Math.sin(a)*10,y+2+Math.cos(a)*10,2,col);});
  R(w,x-12,y-6,24,8,col);R(w,x-10,y,20,2,wh);ln(w,x+10*dir,y-4,x+15*dir,y-13,2,col);R(w,x+(dir>0?14:-21),y-16,7,4,col);ln(w,x+15*dir,y-16,x+12*dir,y-22,1,dk);R(w,x-(dir>0?14:-11),y-6,3,3,wh);}
const dash=(x,y,ww,hh,col)=>{for(let k=0;k<ww;k+=10){R(c,x+k,y,6,2,col);R(c,x+k,y+hh-2,6,2,col);}for(let k=0;k<hh;k+=10){R(c,x,y+k,2,6,col);R(c,x+ww-2,y+k,2,6,col);}};
// ---------- Tiere ----------
const A={cx:200,cv:30,cph:0,cmode:'walk',cT:4,gx:620,gv:20,gph:0,birds:Array.from({length:4},(_,k)=>({x:k*400,y:80+k*22,v:36+k*6}))};
function animals(dt){A.cT-=dt;if(A.cT<=0){const r=Math.random();A.cmode=r<.3?'stop':r<.55?'walk':r<.8?'trot':'sprint';A.cT=A.cmode==='sprint'?2.5:3+Math.random()*4;}
  const tv={stop:0,walk:30,trot:70,sprint:200}[A.cmode];A.cv=lerp(A.cv,tv,1-Math.exp(-dt*2));A.cx+=A.cv*dt;A.cph+=dt*(4+A.cv*.08);if(A.cx>PW+80)A.cx=-80;
  const flee=A.cmode==='sprint'&&Math.abs(A.gx-A.cx)<300;A.gv=lerp(A.gv,flee?120:22,1-Math.exp(-dt*1.5));A.gx+=A.gv*dt;A.gph+=dt*(6+A.gv*.05);if(A.gx>PW+120)A.gx=-160;
  A.birds.forEach(bd=>{bd.x+=bd.v*dt;if(bd.x>PW+40)bd.x=-40;});}
const CHY=346,HERD=[[0,0],[40,7],[80,14],[22,18],[64,-6]];
function subjRect(kind){if(kind==='chee')return{x:A.cx-50,y:CHY-22,w:90,h:40};if(kind==='head')return{x:A.cx+20,y:CHY-18,w:18,h:16};
  if(kind==='herd'){const xs=HERD.map(h=>A.gx+h[0]);return{x:Math.min(...xs)-16,y:330,w:Math.max(...xs)-Math.min(...xs)+36,h:40};}
  if(kind==='birds'){const bd=A.birds[1];return{x:bd.x-10,y:bd.y-8,w:20,h:12};}
  if(kind==='sun')return{x:1022,y:147,w:116,h:116};}
// Aufträge der Regie: Motiv, Lage im Bild und Größe (Anteil an der Bildbreite)
const TASKS=[
  {n:'MITZIEHER',call:'MITZIEHER AUF DEN GEPARD! BLICKRAUM NACH VORN.',k:'chee',fx:.36,fy:.6,s:[.18,.4]},
  {n:'TOTALE',call:'AUFZIEHEN, TOTALE! DIE GANZE HERDE INS BILD.',k:'herd',fx:.5,fy:.6,s:[.4,.85]},
  {n:'TELE',call:'RAN AN DEN KOPF, TELE! FORMATFÜLLEND.',k:'head',fx:.5,fy:.45,s:[.18,.4]},
  {n:'SONNE',call:'SCHNITT AUF DIE SONNE, SCHÖN MITTIG.',k:'sun',fx:.5,fy:.45,s:[.25,.6]},
  {n:'VÖGEL',call:'DA OBEN! DER VOGELSCHWARM, NAH RAN.',k:'birds',fx:.5,fy:.4,s:[.06,.2]}];
const S={mode:'lobby',t:0,overT:0,px:500,py:280,z:1.2,ti:0,tt:0,quote:3.0,shots:0,miss:0,score:0,best:best('tv_best'),ruhe:100,lastP:0,lastT:0,flash:0,pops:[],order:[]};
function nextTask(){S.ti=S.order.length?S.order.shift():Math.floor(Math.random()*TASKS.length);S.tt=TASKT;}
function startGame(){Object.assign(S,{mode:'play',t0:S.t,quote:3.0,shots:0,miss:0,score:0,ruhe:100,pops:[],order:[0,1,2,3,0,4,1,2,0,3,4,1,2]});nextTask();}
function cam(){const cw=480/S.z,ch=cw*.75;return{cw,ch,cx:clamp(S.px-cw/2,0,PW-cw),cy:clamp(S.py-ch/2,0,PH-ch)};}
function judge(){const T0=TASKS[S.ti],{cw,ch,cx,cy}=cam(),sc=MW/cw,r=subjRect(T0.k);
  const sx=MX+(r.x-cx)*sc,sy=MY+(r.y-cy)*sc,sw=r.w*sc,sh=r.h*sc,frac=sw/MW;
  const tw=MW*(T0.s[0]+T0.s[1])/2,thh=tw*r.h/r.w,gx=MX+MW*T0.fx-tw/2,gy=MY+MH*T0.fy-thh/2;
  const dx=(sx+sw/2)-(MX+MW*T0.fx),dy=(sy+sh/2)-(MY+MH*T0.fy),inside=sx>MX-4&&sx+sw<MX+MW+4&&sy>MY-4&&sy+sh<MY+MH+4;
  const pos=Math.abs(dx)<MW*.12&&Math.abs(dy)<MH*.16,size=frac>=T0.s[0]&&frac<=T0.s[1];
  const lost=sx+sw<MX||sx>MX+MW||sy+sh<MY||sy>MY+MH;
  let msg=lost?'MOTIV VERLOREN':!inside?'MOTIV ANGESCHNITTEN':!size?(frac<T0.s[0]?'NÄHER RAN (ZOOM)':'WEITER WEG (ZOOM)'):!pos?(Math.abs(dx)>MW*.12?(dx>0?'NACH RECHTS SCHWENKEN':'NACH LINKS SCHWENKEN'):(dy>0?'NACH UNTEN NEIGEN':'NACH OBEN NEIGEN')):'PERFEKT!';
  return{ok:pos&&size&&inside,lost,msg,box:[gx,gy,tw,thh],good:(pos?1:0)+(size?1:0)+(inside?1:0)};}
function pop(txt,col){S.pops.push({txt,col,l:1.5});}
function update(dt,inn){S.t+=dt;if(inn.press.some(Boolean)||inn.d.some(v=>v))Snd.init();animals(dt);
  if(S.mode==='lobby'){S.px=lerp(S.px,A.cx,dt*.8);kitTeam(inn,startGame);return;}
  if(S.mode==='over'){S.overT+=dt;if(S.overT>1.5&&inn.press.some(Boolean))S.mode='lobby';return;}
  const p0=S.px,t0=S.py;
  S.px=clamp(S.px+inn.d[0]*2.6/S.z,0,PW);S.py=clamp(S.py-inn.d[1]*1.8/S.z,0,PH);S.z=clamp(S.z*Math.exp(inn.d[2]*.012),1,4);
  const jerk=Math.abs((S.px-p0)/dt-S.lastP)+Math.abs((S.py-t0)/dt-S.lastT);S.lastP=(S.px-p0)/dt;S.lastT=(S.py-t0)/dt;S.ruhe=lerp(S.ruhe,clamp(100-jerk*.08,30,100),dt*1.5);
  const J=judge();S.J=J;
  S.quote=clamp(S.quote+dt*(J.ok?.12:J.lost?-.12:(J.good-2)*.03)*(S.ruhe/100),.5,9.9);
  S.tt-=dt;if(S.tt<=0){S.miss++;Snd.fx('Verwackelt');pop('ZU SPÄT! NÄCHSTER AUFTRAG','#e84a3c');nextTask();}
  if(inn.press.some(Boolean)){Snd.fx('Auslöser');S.flash=.25;
    if(J.ok){const pts=Math.round(300+S.tt*30+S.ruhe*2);S.score+=pts;S.shots++;S.quote=Math.min(9.9,S.quote+.4);pop('IM KASTEN! +'+pts,'#7fd17f');Snd.fx('Treffer');nextTask();}
    else{S.score=Math.max(0,S.score-60);pop(J.msg+' −60','#e84a3c');}}
  if(S.flash>0)S.flash-=dt;S.pops=S.pops.filter(q=>(q.l-=dt)>0);
  if(S.t-S.t0>=ROUND){S.mode='over';S.overT=0;S.score+=Math.round(S.quote*100);S.best=best('tv_best',S.score);}}
function render(){const t=S.t;w.drawImage(panov,0,0);
  A.birds.forEach((bd,k)=>{const f=Math.sin(t*8+k)>0?3:-2;ln(w,bd.x-6,bd.y-f,bd.x,bd.y,2,'#3a2a2a');ln(w,bd.x,bd.y,bd.x+6,bd.y-f,2,'#3a2a2a');});
  HERD.forEach((h,k)=>gaz(A.gx+h[0]+Math.sin(t*2+k)*4,336+h[1]*.4+k*2,A.gph+k,1));chee(A.cx,CHY,A.cph,A.cv>40);
  const {cw,ch,cx,cy}=cam();c.drawImage(bgv,0,0);c.imageSmoothingEnabled=false;c.drawImage(wv,cx,cy,cw,ch,MX,MY,MW,MH);
  c.globalAlpha=.2;R(c,MX+MW/3,MY,1,MH,'#ffffff');R(c,MX+2*MW/3,MY,1,MH,'#ffffff');R(c,MX,MY+MH/3,MW,1,'#ffffff');R(c,MX,MY+2*MH/3,MW,1,'#ffffff');c.globalAlpha=1;
  if(S.mode==='play'&&S.J){const J=S.J,[gx,gy,gw,gh]=J.box;dash(gx,gy,gw,gh,J.ok?'#7fd17f':'#ffffffaa');
    R(c,MX+MW-206,MY+14,192,20,J.ok?'#2f7a3a':J.lost?'#e84a3c':'#3a2f22');T(c,J.msg,MX+MW-110,MY+19,10,'#ffffff','Silkscreen','center');}
  R(c,MX+14,MY+14,70,18,'#e84a3c');T(c,'ON AIR',MX+49,MY+18,10,'#ffffff','Silkscreen','center');
  R(c,MX+20,MY+MH-76,300,28,'#1d2b6e');T(c,'TIERDOKU LIVE',MX+30,MY+MH-69,16,'#ffffff');R(c,MX+20,MY+MH-48,236,20,'#f2c230');T(c,'SAVANNE · ABENDLICHT',MX+26,MY+MH-43,10,'#1d2b6e');
  for(let y=MY;y<MY+MH;y+=3)R(c,MX,y,MW,1,'rgba(0,0,0,.15)');
  if(S.flash>0){c.globalAlpha=S.flash*3;R(c,MX,MY,MW,MH,'#ffffff');c.globalAlpha=1;}
  const rr=16,bz='#2b2a31';for(let j=0;j<rr;j++){const ww=rr-Math.round(Math.sqrt(rr*rr-(rr-j)*(rr-j)));if(ww<=0)continue;R(c,MX,MY+j,ww,1,bz);R(c,MX+MW-ww,MY+j,ww,1,bz);R(c,MX,MY+MH-1-j,ww,1,bz);R(c,MX+MW-ww,MY+MH-1-j,ww,1,bz);}
  if(S.mode==='play'){const T0=TASKS[S.ti];T(c,'REGIE >',16,8,10,'#aaa48e');T(c,T0.n,16,22,16,'#f2c230');T(c,T0.call,180,15,11,'#efe6cf');
    R(c,180,34,420,4,'#2b2a31');R(c,180,34,Math.round(420*S.tt/TASKT),4,S.tt<4?'#e84a3c':'#f2c230');
    T(c,'QUOTE',W-140,8,10,'#aaa48e');T(c,dec(S.quote,1)+' MIO',W-16,20,16,'#efe6cf','Silkscreen','right');R(c,W-156,10,10,10,Math.floor(t*2)%2?'#e84a3c':'#5a1e19');
    T(c,'SENDEZEIT '+clock(Math.max(0,ROUND-(S.t-S.t0))).slice(0,5)+' · '+S.score+' P',620,24,8,'#aaa48e');
    S.pops.forEach((q,k)=>T(c,q.txt,MX+MW/2,MY+60+k*18-(1.5-q.l)*10,12,q.col,'Silkscreen','center'));}
  // Skalen
  const panDeg=(cx+cw/2)*.06-48;crank(c,232,535,panDeg*.6,RED);T(c,'RAD 1 · PAN',262,520,10,RED);
  const rx0=262,rw=380;R(c,rx0,534,rw,16,'#0f0d12');for(let d=Math.floor(panDeg)-20;d<=panDeg+20;d++){const x=rx0+rw/2+(d-panDeg)*9;if(x<rx0||x>rx0+rw)continue;R(c,x,d%5?542:536,1,d%5?6:12,'#8c8494');if(d%10===0)T(c,d+'°',x+3,535,8,'#aaa48e');}
  R(c,rx0+rw/2-1,532,3,20,RED);T(c,'RUHE',712,520,10,'#aaa48e');T(c,Math.round(S.ruhe)+'%',790,534,14,S.ruhe<70?'#e84a3c':'#efe6cf','Silkscreen','right');
  const tiltDeg=-(cy+ch/2-260)*.06;crank(c,100,96,tiltDeg*3,YEL);R(c,70,118,60,330,'#0f0d12');
  for(let d=Math.floor(tiltDeg)-15;d<=tiltDeg+15;d++){const y=283-(d-tiltDeg)*10;if(y<120||y>446)continue;R(c,d%5?96:88,y,d%5?8:16,1,'#8c8494');if(d%5===0)T(c,(d>0?'+':'')+d+'°',36,y-4,8,'#aaa48e');}
  R(c,68,282,64,3,YEL);T(c,'KNOPF = AUFNAHME',100,470,8,'#aaa48e','Silkscreen','center');
  const mm=z=>Math.round(10+(z-1)*30),zy=z=>446-(z-1)/3*322;crank(c,900,96,S.z*6,BLU);R(c,870,118,60,330,'#0f0d12');
  for(let z=1;z<=4.01;z+=.25){const y=zy(z);R(c,z%1?896:888,y,z%1?8:16,1,'#8c8494');if(z%1===0)T(c,mm(z)+' MM',934,y-4,8,'#aaa48e');}
  R(c,868,zy(S.z)-1,64,3,BLU);T(c,mm(S.z)+' MM',900,470,12,'#efe6cf','Silkscreen','center');
  if(S.mode==='lobby')kitTeamDraw(t,{title:'AUF SENDUNG!',bg:'#141118',panel:'#221d27',accent:'#f2c230',muted:'#aaa48e',best:S.best,
    lines:['TIERDOKU LIVE AUS DER SAVANNE. DIE REGIE RUFT DIE EINSTELLUNG, IHR SEID DIE KAMERA.','MOTIV IN DEN GESTRICHELTEN RAHMEN BRINGEN UND AUSLÖSEN. RUHIGE BEWEGUNG HÄLT DIE QUOTE OBEN.'],
    roles:[['PAN','KAMERA SCHWENKEN'],['TILT','KAMERA NEIGEN'],['ZOOM','BRENNWEITE']],btns:['AUFNAHME','AUFNAHME','AUFNAHME']});
  if(S.mode==='over')kitOverDraw(t,{title:'SENDESCHLUSS',bg:'#141118',panel:'#221d27',accent:'#f2c230',muted:'#aaa48e',
    stats:[['IM KASTEN',S.shots+''],['VERPASST',S.miss+''],['QUOTE',dec(S.quote,1)+' MIO'],['PUNKTE',S.score+'']],best:S.best},S.overT);}
kitLoop(update,render);
