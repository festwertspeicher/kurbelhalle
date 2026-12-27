Snd.track='port';
const cv=document.getElementById('g'),c=cv.getContext('2d');c.imageSmoothingEnabled=false;
const inp=new Input(cv,40);setupBar(inp,cv);fitCanvas(cv,document.querySelector('.stage'));
/* Hafenkran: drei Leute steuern eine Containerbrücke von oben (Koop).
   Rad 1 = Brücke fährt am Kai entlang (wählt die Bay), Rad 2 = Katze fährt übers Schiff (wählt die Reihe), Rad 3 = Hubwerk (Spreader hoch/runter).
   Knopf (jeder) = verriegeln / entriegeln. Container in vier Farben stehen im Lager; der Bay-Plan zeigt im Querschnitt, welche Farbe wohin gehört.
   Die Höhe ergibt sich aus der Reihenfolge: ein Container steht auf dem Boden oder auf einem anderen. Falsche Farbe lässt sich nicht absetzen.
   Gewertet wird die Zeit, bis alle Container an Bord sind. Unsauber absetzen (zu hart oder pendelnd) = 5 s Strafe.
   Krängung: jeder Container zählt nach seinem Abstand zur Mitte. Ab 3° wackeln die Stapel (hohe schneller), über 6° gehen Container über Bord = verloren. */
const NB=8,PRE=4,NR=4,BX0=212,DY0=86,CW=64,RH=30,HI=4.2,WOB=3,LIM=6,KH=1.1,PEN=5,VHARD=1.8,PHARD=7;
const YX=[52,232,412,592],YY=386,YCW=46,YRH=24;   // Lager: vier Blöcke je 3 × 2
const CC=[['#c8382c','#9a2a20'],['#2f6fb8','#22528a'],['#e8b32a','#b8891a'],['#3f8a4c','#2c6236']],CH=['#e86a5c','#5a92d4','#f8d25a','#62aa6e'],CN=['ROT','BLAU','GELB','GRÜN'];
function cont(b,x,y,ci,w,h){const [a,d]=CC[ci],hi=CH[ci];x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);R(b,x,y,w,h,d);R(b,x+1,y+1,w-2,h-2,a);for(let k=x+3;k<x+w-3;k+=4){R(b,k,y+2,1,h-4,hi);R(b,k+2,y+2,1,h-4,d);}
  R(b,x,y,3,3,'#2a2a2a');R(b,x+w-3,y,3,3,'#2a2a2a');R(b,x,y+h-3,3,3,'#2a2a2a');R(b,x+w-3,y+h-3,3,3,'#2a2a2a');}
// ---------- Kulisse ----------
const [bgv,bg]=mk(W,H);(()=>{const b=bg,r=rng(17);
  R(b,0,0,W,300,'#0e2036');for(let i=0;i<900;i++)R(b,r()*W,r()*296,4+r()*12,1,r()<.5?'#16304e':'#0a1828');
  const hull=(inset,col)=>{for(let y=64+inset;y<=228-inset;y++){const d=Math.abs(y-146)/(82-inset),xe=BX0+NB*CW+92-inset-84*d*d,xs=104+inset;R(b,xs,y,xe-xs,1,col);}};
  hull(0,'#6a1f1c');hull(5,'#3d434c');
  for(let i=0;i<=NB;i++)R(b,BX0+i*CW-1,DY0,2,NR*RH,'#2a2f36');for(let j=0;j<=NR;j++)R(b,BX0,DY0+j*RH-1,NB*CW,2,'#2a2f36');
  // Deckshaus: Brückennock, Fensterband, Schornstein mit Reedereistreifen, Radar
  R(b,114,84,66,124,'#2a2f36');R(b,116,86,62,120,'#d9d6cf');R(b,116,86,62,3,'#f4f1ea');R(b,116,203,62,3,'#b8b4aa');R(b,108,96,8,100,'#c9c6bb');R(b,108,96,8,2,'#f4f1ea');
  for(let y=96;y<196;y+=12){R(b,122,y,50,6,'#1e2a38');for(let x=124;x<170;x+=8)R(b,x,y+1,5,4,(x+y)%3?'#ffd77a':'#ffe9b0');}
  R(b,98,118,10,56,'#1e2a38');R(b,99,120,8,52,'#5a8ab8');R(b,99,120,8,2,'#9ac4e8');
  R(b,150,128,22,40,'#2a2a2a');R(b,152,130,18,36,'#3a3a3a');R(b,152,140,18,6,'#c8382c');R(b,152,148,18,3,'#f4f1ea');R(b,155,132,12,4,'#1a1a1a');
  R(b,126,140,16,16,'#b8b4aa');ln(b,128,148,140,148,2,'#3a3f46');disc(b,134,148,2,'#e8e4da');
  T(b,'MS KURBELHAVEN',BX0+NB*CW/2,212,10,'#c9c6bb','Silkscreen','center');T(b,'BB',BX0-6,DY0+8,8,'#8a8f98','Silkscreen','right');T(b,'STB',BX0-6,DY0+NR*RH-16,8,'#8a8f98','Silkscreen','right');
  for(let i=0;i<NB;i++)T(b,'BAY '+String(i+1).padStart(2,'0'),BX0+i*CW+CW/2,DY0-12,8,i<PRE?'#4a5260':'#8a96a8','Silkscreen','center');
  R(b,0,300,W,262,'#55575c');for(let x=0;x<W;x+=80)R(b,x,300,1,262,'#4a4c51');for(let y=340;y<H;y+=60)R(b,0,y,W,1,'#4a4c51');
  R(b,0,296,W,5,'#d8c25a');for(let x=30;x<W;x+=120)R(b,x,302,8,8,'#2a2a2a');R(b,0,318,W,3,'#2a2a2a');R(b,0,372,W,3,'#2a2a2a');
  YX.forEach((x0,ci)=>{for(let k=0;k<3;k++)for(let q=0;q<2;q++){R(b,x0+k*YCW-1,YY+q*YRH-1,46,22,'#4a4c51');}R(b,x0-4,YY+2*YRH+2,3*YCW+4,3,CC[ci][0]);});
  b.globalAlpha=.10;[[160,380],[420,500],[700,380]].forEach(([x,y])=>disc(b,x,y,130,'#ffcf6a'));b.globalAlpha=1;
  [[160,470],[420,520],[700,470]].forEach(([x,y])=>{R(b,x-3,y-3,6,6,'#2a2a2a');disc(b,x,y,2,'#fff2c0');});})();
// ---------- Spielstand ----------
const S={mode:'lobby',t:0,overT:0,best:null};
function mkPlan(){const r=rng(1+Math.floor(Math.random()*1e6)),n=[],NT=NB-PRE;for(let i=0;i<NT;i++)n[i]=[0,0,0,0];
  // Anzahl je Zelle: Reihen 1/4 und 2/3 bekommen gleich viele Container, damit das volle Schiff gerade liegt
  const pair=(a,b,total)=>{const A=[],B=[];let left=total;for(let i=0;i<NT;i++){const v=1+Math.floor(r()*2);A.push(v);}let s=A.reduce((x,y)=>x+y,0);
    const Bv=A.slice().sort(()=>r()-.5);for(let i=0;i<NT;i++){n[i][a]=A[i];n[i][b]=Bv[i];}return s*2;};
  let tot=pair(0,3)+pair(1,2);
  // auf 24 auffüllen bzw. kürzen, paarweise gespiegelt
  let guard=0;while(tot!==24&&guard++<200){const i=Math.floor(r()*NT),j=Math.floor(r()*2),i2=Math.floor(r()*NT),jj=3-j;
    if(tot<24&&n[i][j]<3&&n[i2][jj]<3){n[i][j]++;n[i2][jj]++;tot+=2;}else if(tot>24&&n[i][j]>1&&n[i2][jj]>1){n[i][j]--;n[i2][jj]--;tot-=2;}}
  const cols=[];for(let k=0;k<4;k++)for(let q=0;q<6;q++)cols.push(k);for(let k=cols.length-1;k>0;k--){const q=Math.floor(r()*(k+1));[cols[k],cols[q]]=[cols[q],cols[k]];}
  let p=0;const task=n.map(row=>row.map(m=>Array.from({length:m},()=>cols[p++])));
  // schon beladene Bays: gespiegelt gleich hoch (Reihe 1 wie 4, 2 wie 3), damit sie die Krängung nicht verschieben
  const pre=[];for(let i=0;i<PRE;i++){const a=1+Math.floor(r()*3),b=1+Math.floor(r()*3),c2=()=>Math.floor(r()*4),mk2=m=>Array.from({length:m},c2);pre.push([mk2(a),mk2(b),mk2(b),mk2(a)]);}
  return pre.concat(task);}
function startGame(){const P=mkPlan();Object.assign(S,{mode:'play',t0:S.t,P,F:P.map((r,i)=>r.map(cl=>i<PRE?cl.length:0)),wob:P.map(r=>r.map(()=>0)),
  yard:YX.map(()=>[true,true,true,true,true,true]),x:300,y:300,h:HI,car:null,o:{x:0,y:0},ov:{x:0,y:0},lt:null,lv:null,wind:0,windT:2,heel:0,
  pen:0,landed:false,hv:0,pops:[],fly:[],lostT:0,done:0,shakeT:0,splash:[]});Snd.fx('Schiffshorn');}
const TOTAL=24;
function pop(x,y,txt,col){S.pops.push({x,y,txt,col,l:1.6});}
function cellAt(x,y){const i=Math.floor((x-BX0)/CW),j=Math.floor((y-DY0)/RH);return i>=0&&i<NB&&j>=0&&j<NR?[i,j]:null;}
function slotAt(x,y){for(let b=0;b<4;b++){const k=Math.floor((x-YX[b])/YCW),q=Math.floor((y-YY)/YRH);if(k>=0&&k<3&&q>=0&&q<2)return[b,q*3+k];}return null;}
// Was liegt unter der Katze, wie tief darf der Spreader, darf hier abgesetzt werden?
function under(){const ce=cellAt(S.x,S.y),sl=slotAt(S.x,S.y);
  if(ce){const [i,j]=ce,n=S.F[i][j],want=S.P[i][j][n];
    if(S.car){const ok=want!=null&&want===S.car.col;return{kind:'ship',ce,top:n,ok,floor:ok?n:n+.8,why:want==null?'REIHE IST VOLL':'FALSCHE FARBE · HIER '+CN[want]};}
    return{kind:'ship',ce,top:n,floor:n,ok:false};}
  if(sl){const [b,k]=sl,occ=S.yard[b][k];
    if(S.car){const ok=!occ&&b===S.car.col;return{kind:'yard',sl,top:occ?1:0,ok,floor:ok?0:(occ?1.8:.8),why:occ?'PLATZ BELEGT':'FALSCHER LAGERBLOCK'};}
    return{kind:'yard',sl,top:occ?1:0,floor:occ?1:0,ok:occ};}
  return{kind:'none',top:0,floor:S.car?.9:0,ok:false,why:'HIER NICHT ABSETZEN'};}
function heelTarget(){let m=0;for(let i=0;i<NB;i++)for(let j=0;j<NR;j++)m+=(j-1.5)*S.F[i][j];return m*KH;}
function topple(i,j,dirY){const n=S.F[i][j];if(n<1)return;const col=S.P[i][j][n-1];S.F[i][j]--;
  S.fly.push({x:BX0+i*CW+3,y:DY0+j*RH+3,col,dir:dirY,t0:S.t+S.fly.length*.16,i});}
function lose(){if(S.mode!=='play')return;S.mode='lost';S.lostT=S.t;Snd.fx('Über Bord');
  const dirY=S.heel>0?1:-1;const cells=[];for(let i=0;i<NB;i++)for(let j=0;j<NR;j++)if(S.F[i][j]>=2)cells.push([i,j]);
  cells.sort((a,b)=>S.F[b[0]][b[1]]-S.F[a[0]][a[1]]||(dirY>0?b[1]-a[1]:a[1]-b[1]));
  const lowSide=cells.filter(([i,j])=>dirY>0?j>=2:j<=1),list=(lowSide.length?lowSide:cells).slice(0,6);
  if(!list.length){for(let i=0;i<NB;i++){const j=dirY>0?3:0;if(S.F[i][j])list.push([i,j]);}}
  list.forEach(([i,j])=>topple(i,j,dirY));}
function update(dt,inn){S.t+=dt;if(inn.press.some(Boolean)||inn.d.some(v=>v))Snd.init();
  if(S.mode==='lobby'){kitTeam(inn,startGame);return;}
  if(S.mode==='over'){S.overT+=dt;if(S.overT>1.5&&inn.press.some(Boolean))S.mode='lobby';return;}
  S.pops=S.pops.filter(q=>(q.l-=dt)>0);S.shakeT=Math.max(0,S.shakeT-dt);
  if(S.mode==='lost'){S.heel+=((S.heel>0?1:-1)*7.5-S.heel)*dt*.8;if(S.t-S.lostT>3.6){S.mode='over';S.overT=0;S.won=false;}physics(dt);return;}
  if(S.mode==='won'){if(S.t-S.wonT>2.2){S.mode='over';S.overT=0;S.won=true;}physics(dt);return;}
  // Räder: Brücke, Katze, Hubwerk
  S.x=clamp(S.x+inn.d[0]*2.2,40,760);S.y=clamp(S.y+inn.d[1]*1.6,48,434);
  const u=under(),h0=S.h;S.h=clamp(S.h+inn.d[2]*.035,u.floor,HI);   // Rad vor = hoch, zurück = runter (wie beim Baukran)S.hv=dt>0?(h0-S.h)/dt:0;
  if(S.h<=u.floor+.001&&h0>u.floor+.001){   // gerade aufgesetzt
    if(S.car&&u.ok&&u.kind==='ship'){const sw=Math.hypot(S.o.x,S.o.y),hard=(h0-S.h)/dt>VHARD;
      if(hard||sw>PHARD){S.pen+=PEN;pop(S.x,S.y-30,(hard?'ZU HART':'PENDELT')+' · +'+PEN+' S','#ff6a5a');Snd.fx('Absetzen');S.shakeT=.25;}else Snd.beep(240,.06,'square',.04);}
    else if(S.car&&!u.ok){pop(S.x,S.y-30,u.why,'#ff6a5a');Snd.fx('Passt nicht');}}
  if(inn.press.some(Boolean)){
    if(S.car){if(u.ok&&S.h<=u.floor+.02){if(u.kind==='ship'){const [i,j]=u.ce;S.F[i][j]++;S.done++;S.wob[i][j]=Math.max(S.wob[i][j],.0);}else{const [b,k]=u.sl;S.yard[b][k]=true;}
        S.car=null;Snd.fx('Absetzen');if(S.done>=TOTAL){S.mode='won';S.wonT=S.t;S.fin=S.t-S.t0;Snd.fx('Schiff voll');Snd.fx('Schiffshorn');const tot=S.fin+S.pen;if(S.best==null||tot<S.best){S.best=tot;try{localStorage.setItem('port_best',String(tot));}catch(e){}}}}
      else{pop(S.x,S.y-30,!u.ok?(u.why||'HIER NICHT'):'SPREADER GANZ RUNTER','#ffe066');Snd.beep(200,.12,'square',.05);}}
    else{if(u.kind==='yard'&&u.ok&&S.h<=1.02){const [b,k]=u.sl;S.yard[b][k]=false;S.car={col:b};S.o.x*=.3;S.o.y*=.3;Snd.fx('Greifen');}
      else{pop(S.x,S.y-30,u.kind==='yard'&&u.ok?'SPREADER GANZ RUNTER':'HIER IST KEIN CONTAINER','#ffe066');Snd.beep(200,.12,'square',.05);}}}
  physics(dt);
  // Krängung und Wackeln
  S.heel+=(heelTarget()-S.heel)*dt*1.4;const ah=Math.abs(S.heel);
  for(let i=0;i<NB;i++)for(let j=0;j<NR;j++){const n=S.F[i][j];if(ah>WOB&&n>=2)S.wob[i][j]+=dt*(ah-WOB)*.09*n*n;else S.wob[i][j]=Math.max(0,S.wob[i][j]-dt*.4);if(S.wob[i][j]>=1){lose();return;}}
  if(ah>LIM){lose();return;}
  S.wobAny=ah>WOB;}
function physics(dt){S.windT-=dt;if(S.windT<=0){S.wind=(Math.random()-.5)*90;S.windT=2+Math.random()*4;}
  if(dt>0&&S.lt){const vx=(S.x-S.lt.x)/dt,vy=(S.y-S.lt.y)/dt;let ax=S.lv?(vx-S.lv.x)/dt:0,ay=S.lv?(vy-S.lv.y)/dt:0;S.lv={x:vx,y:vy};
    ax=clamp(ax,-300,300)+(S.car?S.wind*.12:0);ay=clamp(ay,-300,300);const K=3.4,C=.55;
    S.ov.x+=(-K*S.o.x-C*S.ov.x-ax)*dt;S.ov.y+=(-K*S.o.y-C*S.ov.y-ay)*dt;S.o.x+=S.ov.x*dt;S.o.y+=S.ov.y*dt;
    const u=S.mode==='play'?under():{floor:0};if(S.h<=u.floor+.05){S.o.x*=.85;S.o.y*=.85;S.ov.x*=.8;S.ov.y*=.8;}const m=Math.hypot(S.o.x,S.o.y);if(m>26){S.o.x*=26/m;S.o.y*=26/m;}}
  S.lt={x:S.x,y:S.y};}
// ---------- Zeichnen ----------
function rot(b,cx,cy,ang,fn){b.save();b.translate(Math.round(cx),Math.round(cy));b.rotate(ang);fn();b.restore();}
function render(){const t=S.t;
  if(S.mode==='lobby'){c.drawImage(bgv,0,0);YX.forEach((x0,ci)=>{for(let k=0;k<6;k++)cont(c,x0+(k%3)*YCW,YY+Math.floor(k/3)*YRH,ci,44,20);});
    kitTeamDraw(t,{title:'HAFENKRAN',bg:'#0e1622',panel:'#1a2432',accent:'#e8b32a',muted:'#9aa6b6',best:S.best!=null?clock(S.best).slice(0,7):null,
      lines:['DREI LEUTE, EINE CONTAINERBRÜCKE: 24 CONTAINER NACH BAY-PLAN AUFS SCHIFF. FALSCHE FARBE PASST NICHT.','SCHNELL, ABER SAUBER ABSETZEN (+5 S STRAFE) · SCHIFF NICHT SCHIEF BELADEN: ÜBER 6° GEHT ES ÜBER BORD.'],
      roles:[['BRÜCKE','AM KAI ENTLANG = BAY'],['KATZE','ÜBERS SCHIFF = REIHE'],['HUBWERK','SPREADER HOCH / RUNTER']],btns:['VERRIEGELN / LÖSEN','VERRIEGELN / LÖSEN','VERRIEGELN / LÖSEN']});return;}
  const sh=S.shakeT>0?S.shakeT*12:0;c.save();if(sh)c.translate(Math.round(Math.sin(t*90)*sh),Math.round(Math.cos(t*70)*sh));
  c.drawImage(bgv,0,0);
  // Lager
  YX.forEach((x0,ci)=>{for(let k=0;k<6;k++)if(S.yard[ci][k])cont(c,x0+(k%3)*YCW,YY+Math.floor(k/3)*YRH,ci,44,20);});
  // Schiff: oberster Container je Zelle, Lagenzahl, Schatten; leere Zellen zeigen blass die nächste Farbe
  const ah=Math.abs(S.heel);
  for(let i=0;i<NB;i++)for(let j=0;j<NR;j++){const n=S.F[i][j],x=BX0+i*CW+3,y=DY0+j*RH+3,want=S.P[i][j][n];
    if(want!=null){c.globalAlpha=.22+(n===0?.08:0);R(c,x+2,y+2,CW-10,RH-10,CC[want][0]);c.globalAlpha=1;}
    if(!n)continue;const col=S.P[i][j][n-1],w=S.wob[i][j],jit=(ah>WOB&&n>=2)?Math.round(Math.sin(t*(20+w*30)+i*3+j)*(1+w*3)):0;
    c.globalAlpha=.35;R(c,x+n*2,y+n*2,CW-6,RH-6,'#000000');c.globalAlpha=1;cont(c,x+jit,y,col,CW-6,RH-6);
    if(n>1){c.globalAlpha=.12*(n-1);R(c,x+jit,y,CW-6,RH-6,'#ffffff');c.globalAlpha=1;}
    R(c,x+jit+CW-17,y+7,9,11,'#14161a');T(c,String(n),x+jit+CW-12.5,y+8,8,'#efe6cf','Silkscreen','center');
    if(want==null&&i>=PRE){R(c,x+jit+2,y+RH-11,8,3,'#7fd17f');}}
  // Ziel- bzw. Sperranzeige unter der Katze
  if(S.mode==='play'){const u=under();if(u.kind==='ship'&&S.car){const [i,j]=u.ce,x=BX0+i*CW,y=DY0+j*RH,col=u.ok?'#ffe066':'#e84a3c';
      if(u.ok||Math.floor(t*6)%2){R(c,x,y,CW,2,col);R(c,x,y+RH-2,CW,2,col);R(c,x,y,2,RH,col);R(c,x+CW-2,y,2,RH,col);if(!u.ok){ln(c,x+10,y+6,x+CW-10,y+RH-6,3,col);ln(c,x+CW-10,y+6,x+10,y+RH-6,3,col);}}}}
  // Container über Bord
  S.fly.forEach(F=>{const f=clamp((S.t-F.t0)/1.3,0,1),cx0=F.x+CW/2-3,cy0=F.y+RH/2-3,dir=F.dir,side=((F.i*13)%3)-1||1,wy=dir>0?264:40;
    if(f<=0){cont(c,F.x+Math.round(Math.sin(t*40+F.i)*3),F.y,F.col,CW-6,RH-6);return;}
    let cx,cy,ang,sc=1,al=1;
    if(f<.15){const u=f/.15;cx=cx0+Math.sin(t*40)*3*(1-u);cy=cy0+dir*u*4;ang=side*u*.25;sc=1+u*.08;}
    else if(f<.62){const u=(f-.15)/.47,uu=u*u,edge=dir>0?232:58;cx=cx0+side*uu*14;cy=lerp(cy0+dir*4,edge,uu);ang=side*(.25+uu*1.1);sc=1.08-uu*.12;}
    else if(f<.72){const u=(f-.62)/.1,edge=dir>0?232:58;cx=cx0+side*(14+u*6);cy=lerp(edge,wy,u*u);ang=side*(1.35+u*.5);sc=.96-u*.2;}
    else{const u=(f-.72)/.28;cx=cx0+side*(20+u*10);cy=wy+Math.sin(u*14)*2*(1-u)+u*4;ang=side*(1.85+Math.sin(u*9)*.15*(1-u));sc=.76-u*.1;al=Math.max(0,1-u*1.15);}
    if(f>=.62&&!F.hit){F.hit=1;S.shakeT=.3;}
    if(al>0){c.globalAlpha=al;rot(c,cx,cy,ang,()=>cont(c,-(CW-6)/2*sc,-(RH-6)/2*sc,F.col,(CW-6)*sc,(RH-6)*sc));c.globalAlpha=1;}
    if(f>.7){const u=clamp((f-.7)/.3,0,1),sx=cx0+side*20;c.globalAlpha=Math.max(.01,1-u);ring(c,sx,wy+4,Math.round(6+u*26),2,'#bfe4fa');ring(c,sx,wy+4,Math.round(2+u*14),1,'#ffffff');c.globalAlpha=1;
      const tt0=(f-.7)*1.25;for(let q=0;q<10;q++){const vx=Math.cos(q*2.4+F.i)*(40+q*6),vy=-120-((q*37+F.i*11)%60),px2=sx+vx*tt0,py2=wy+4+vy*tt0+260*tt0*tt0;if(py2<wy+8)R(c,px2,py2,q%3?2:3,q%3?2:3,q%2?'#ffffff':'#9fd0f0');}}});
  // Brücke, Katze, Spreader
  const px=S.x,ty=S.y,h=S.h,Lx=px+S.o.x,Ly=ty+S.o.y,sc=1+h/12,w2=Math.round(44*sc),h2=Math.round(20*sc);
  c.globalAlpha=.35;R(c,px+16,48,18,412,'#000000');if(S.car)R(c,Lx-w2/2+h*8,Ly-h2/2+h*10,w2,h2,'#000000');c.globalAlpha=1;
  [[-34,312],[18,312],[-34,366],[18,366]].forEach(([ox,oy])=>{R(c,px+ox,oy,16,14,'#3a3a3a');R(c,px+ox+2,oy+2,12,10,'#b8891a');});R(c,px-30,312,6,68,'#d8a81a');R(c,px+24,312,6,68,'#d8a81a');
  if(S.car)cont(c,Lx-w2/2,Ly-h2/2,S.car.col,w2,h2);
  else{const col=h<=under().floor+.02&&under().kind==='yard'&&under().ok?'#7fd17f':'#e8b32a';R(c,Lx-w2/2,Ly-h2/2,w2,2,col);R(c,Lx-w2/2,Ly+h2/2-2,w2,2,col);R(c,Lx-w2/2,Ly-h2/2,2,h2,col);R(c,Lx+w2/2-2,Ly-h2/2,2,h2,col);}
  for(const gx of[-9,6])R(c,px+gx,18,3,420,'#e8b32a');for(let y=22;y<436;y+=14)ln(c,px-7,y,px+7,y+7,1,'#b8891a');
  R(c,px-24,326,48,30,'#e8b32a');R(c,px-24,326,48,3,'#ffd65a');R(c,px-18,334,36,4,'#b8891a');
  // Katze mit Laufrädern, darunter die Kranführerkabine mit Glasfront und Licht
  R(c,px-18,ty-14,36,28,'#2a2a2a');R(c,px-17,ty-13,34,26,'#c8961a');R(c,px-17,ty-13,34,2,'#f2c44a');for(const [ox,oy] of[[-18,-12],[14,-12],[-18,8],[14,8]])R(c,px+ox,ty+oy,4,4,'#3a3a3a');
  R(c,px-8,ty-6,16,12,'#3a3f46');R(c,px-6,ty-4,12,8,'#22262b');
  const kx=px+12,ky=ty-2;R(c,kx-1,ky-9,20,20,'#1a1d22');R(c,kx,ky-8,18,18,'#e8e4da');R(c,kx,ky-8,18,2,'#ffffff');R(c,kx+2,ky-5,14,10,'#2a5a88');R(c,kx+3,ky-4,12,8,'#5a9ad0');ln(c,kx+4,ky+2,kx+9,ky-3,1,'#bfe4fa');R(c,kx+8,ky-4,1,8,'#2a5a88');
  R(c,kx+5,ky,4,4,'#3a3a3a');R(c,kx+5,ky-1,4,2,'#e0a982');R(c,kx+16,ky-8,2,2,Math.floor(t*2)%2?'#ffb03a':'#8a5a1a');c.globalAlpha=.15;disc(c,kx+9,ky+16,8,'#ffe9b0');c.globalAlpha=1;
  S.pops.forEach(q=>{const y=q.y-(1.6-q.l)*20;R(c,q.x-q.txt.length*4-6,y-3,q.txt.length*8+12,16,'#14161a');T(c,q.txt,q.x,y,10,q.col,'Silkscreen','center');});
  c.restore();
  // Anzeigen: Zeit, Strafe, Rest
  const run=S.mode==='play'?S.t-S.t0:(S.fin??(S.lostT-S.t0));
  R(c,16,16,250,46,'#14161a');R(c,16,16,250,2,'#e8b32a');R(c,16,60,250,2,'#e8b32a');T(c,'ZEIT',26,22,10,'#e8b32a');T(c,clock(run).slice(0,7),256,20,16,'#efe6cf','Silkscreen','right');
  T(c,'NOCH '+(TOTAL-S.done)+' CONTAINER',26,42,8,'#9aa6b6');T(c,'STRAFE +'+S.pen+' S',256,42,8,S.pen?'#ff7a6a':'#6a7280','Silkscreen','right');
  if(S.car){R(c,276,16,140,46,'#14161a');R(c,276,16,140,2,'#e8b32a');T(c,'AM HAKEN',286,22,8,'#9aa6b6');cont(c,286,36,S.car.col,40,18);T(c,CN[S.car.col],334,40,10,CC[S.car.col][0]);}
  // Bay-Plan: Querschnitt der Bay unter der Brücke
  const bi=clamp(Math.floor((px-BX0)/CW),0,NB-1),over=px>=BX0&&px<BX0+NB*CW,PX=764,PY=296,PW=228,PH=258;R(c,PX,PY,PW,PH,'#14161a');R(c,PX,PY,PW,2,'#e8b32a');
  T(c,'BAY-PLAN · BAY '+String(bi+1).padStart(2,'0'),PX+10,PY+8,10,over?'#e8b32a':'#6a7280');T(c,'QUERSCHNITT',PX+PW-10,PY+8,8,'#8a8f98','Silkscreen','right');
  const cx=PX+PW/2,cy=PY+176,rowU=S.y>=DY0-6&&S.y<DY0+NR*RH+6?clamp(Math.floor((S.y-DY0)/RH),0,3):-1;
  R(c,PX+2,cy+18,PW-4,PH-176-20,'#0e2036');for(let x=PX+6;x<PX+PW-6;x+=14)R(c,x,cy+18+((x/14|0)%2)*3,8,1,'#2a4a6e');
  T(c,'BB',PX+12,PY+26,8,'#8a8f98');T(c,'STB',PX+PW-12,PY+26,8,'#8a8f98','Silkscreen','right');
  for(let j=0;j<4;j++)T(c,'R'+(j+1),cx-51+j*34,PY+26,8,j===rowU&&over?'#e8b32a':'#6a7280','Silkscreen','center');
  c.save();c.translate(cx,cy+10);c.rotate(S.heel*Math.PI/180*2.2);
  for(let y=0;y<26;y++){const w=76-Math.round(Math.pow(y/26,2)*34);R(c,-w,y-10,w*2,1,y<3?'#8a2a24':'#6a1f1c');}R(c,-76,-12,152,3,'#3d434c');
  const plan=S.P[bi],Fb=S.F[bi];
  for(let j=0;j<4;j++){const colX=-68+j*34;for(let k=0;k<3;k++){const y=-34-k*22,want=plan[j][k];if(want==null)continue;const filled=k<Fb[j],w=S.wob[bi][j],jit=filled&&ah>WOB&&Fb[j]>=2?Math.round(Math.sin(t*(20+w*30)+j)*(1+w*3)):0;
    if(filled){const [a,d]=CC[want];R(c,colX+jit,y,32,20,d);R(c,colX+1+jit,y+1,30,18,a);for(let q=colX+3;q<colX+30;q+=4){R(c,q+jit,y+2,1,16,CH[want]);R(c,q+2+jit,y+2,1,16,d);}}
    else{const a=CC[want][0],next=k===Fb[j],bl=next&&S.car&&S.car.col===want&&Math.floor(t*3)%2;c.globalAlpha=bl?1:.75;for(let q=0;q<32;q+=4){R(c,colX+q,y,2,2,a);R(c,colX+q,y+18,2,2,a);}for(let q=0;q<20;q+=4){R(c,colX,y+q,2,2,a);R(c,colX+30,y+q,2,2,a);}c.globalAlpha=1;if(bl)R(c,colX+2,y+2,28,16,a);}}}
  // Spreader bzw. Container am Haken über der Reihe unter der Katze, in seiner Höhe
  if(over&&rowU>=0&&S.mode==='play'){const colX=-68+rowU*34,y=-34-(h)*22+2,u=under();R(c,colX+15,y-60,2,58,'#8a8f98');
    if(S.car){const [a,d]=CC[S.car.col];R(c,colX,y,32,20,d);R(c,colX+1,y+1,30,18,a);if(!u.ok&&Math.floor(t*6)%2){ln(c,colX+4,y+3,colX+28,y+17,3,'#ff3a2a');ln(c,colX+28,y+3,colX+4,y+17,3,'#ff3a2a');}}
    else{R(c,colX,y+16,32,3,'#e8b32a');R(c,colX,y+12,2,6,'#e8b32a');R(c,colX+30,y+12,2,6,'#e8b32a');}}
  c.restore();
  const hc=ah>LIM?'#ff3a2a':ah>WOB?'#ff6a5a':ah>1.5?'#ffe066':'#7fd17f';
  T(c,'GRENZE '+LIM+'° · WACKELN AB '+WOB+'°',PX+10,PY+PH-30,8,'#8a8f98');T(c,'KRÄNGUNG '+dec(ah,1)+'° '+(S.heel>=0?'STB':'BB'),PX+10,PY+PH-16,10,hc);
  if(ah>WOB&&S.mode==='play'&&Math.floor(t*4)%2)T(c,'STAPEL WACKELN!',PX+PW-10,PY+PH-16,10,'#ff6a5a','Silkscreen','right');
  // Hubwerk-Anzeige und Pendel
  const m=Math.hypot(S.o.x,S.o.y)*.05;R(c,16,H-46,236,32,'#14161a');T(c,'PENDEL '+dec(m,2)+' M',26,H-36,10,Math.hypot(S.o.x,S.o.y)>PHARD?'#ff6a5a':'#efe6cf');T(c,'HÖHE '+dec(h,1),246,H-36,10,'#9aa6b6','Silkscreen','right');
  if(S.mode==='lost'&&S.t-S.lostT>1.4){const u=ss(Math.min(1,(S.t-S.lostT-1.4)/.4)),y0=120-Math.round((1-u)*30);R(c,250,y0,500,84,'#14161a');R(c,250,y0,500,3,'#e84a3c');R(c,250,y0+81,500,3,'#e84a3c');
    T(c,'SPIEL VERLOREN',500,y0+12,24,'#ff6a5a','Silkscreen','center');T(c,'ZU STARKE KRÄNGUNG · CONTAINER ÜBER BORD',500,y0+50,10,'#efe6cf','Silkscreen','center');}
  if(S.mode==='won'){R(c,250,120,500,84,'#14161a');R(c,250,120,500,3,'#7fd17f');R(c,250,201,500,3,'#7fd17f');T(c,'SCHIFF BELADEN!',500,132,24,'#7fd17f','Silkscreen','center');T(c,clock(S.fin).slice(0,7)+' + '+S.pen+' S STRAFE',500,170,10,'#efe6cf','Silkscreen','center');}
  if(S.mode==='over'){if(S.won)kitOverDraw(t,{title:'SCHIFF BELADEN!',bg:'#0e1622',panel:'#1a2432',accent:'#e8b32a',muted:'#9aa6b6',stats:[['ZEIT',clock(S.fin).slice(0,7)],['STRAFE','+'+S.pen+' S'],['GESAMT',clock(S.fin+S.pen).slice(0,7)]],best:S.best!=null?clock(S.best).slice(0,7):null},S.overT);
    else kitOverDraw(t,{title:'SPIEL VERLOREN',sub:'DAS SCHIFF HAT ZU STARK GEKRÄNGT – CONTAINER ÜBER BORD',bg:'#0e1622',panel:'#1a2432',accent:'#ff6a5a',muted:'#9aa6b6',stats:[['GELADEN',S.done+'/'+TOTAL],['ZEIT',clock(S.lostT-S.t0).slice(0,7)]],best:S.best!=null?clock(S.best).slice(0,7):null},S.overT);}}
S.best=(()=>{try{return parseFloat(localStorage.getItem('port_best'))||null;}catch(e){return null;}})();
if(window.__kh_debug)window.__kh_debug({S,under,cellAt,slotAt});
kitLoop(update,render);
