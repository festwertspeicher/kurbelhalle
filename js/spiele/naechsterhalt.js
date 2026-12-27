Snd.track='tram';
const cv=document.getElementById('g'),c=cv.getContext('2d');c.imageSmoothingEnabled=false;
const inp=new Input(cv,30);setupBar(inp,cv);fitCanvas(cv,document.querySelector('.stage'));
/* Nächster Halt: bis zu drei Straßenbahnen, jede auf ihrer eigenen Strecke durch die Altstadt.
   Rad vorwärts = beschleunigen, loslassen = ausrollen (Bremsweg wächst mit dem Tempo), Rad rückwärts = bremsen bzw. im Stand langsam zurücksetzen.
   Knopf = Türen auf, aber nur, wenn die Bahn am Bahnsteig steht. Die Endstation ist der Hauptbahnhof: einfach einfahren = Ziel.
   Gewertet wird: erst die Fahrgäste an Bord, dann die Zeit bis zur Einfahrt. */
const M=9,TX=330,SH=172,VM=8,ACC=2.4,COAST=1.25,BRAKE=2.2,REV=.8,TOL=1.4,ROUND=240;   // M: Pixel pro Meter, TOL: so weit darf die Bahn neben der Haltemarke stehen
const STOPS=[{x:62,n:'MARKTPLATZ',np:3},{x:158,n:'RATHAUS',np:2},{x:262,n:'ZOO',np:4},{x:352,n:'OPER',np:3}],FIN=452,FIN_N='HAUPTBAHNHOF';   // FIN: hier ist die Bahn eingefahren
const TOTAL=STOPS.reduce((a,s)=>a+s.np,0),CW=5600,CO=400,DK=['#8a221a','#8a6610','#1a4078'];
// Altstadt-Kulisse je Strecke (andere Häuser, gleiche Haltestellen)
const CITY=[0,1,2].map(l=>{const [cvs,b]=mk(CW,140),r=rng(101+l*7),free=x=>!STOPS.some(s=>x>s.x*M-190+CO&&x<s.x*M+110+CO)&&x<FIN*M-260+CO;
  ['#b8d4e4','#c4dce8','#d2e2e8','#e2e4dc','#eee0c8'].forEach((col,i)=>R(b,0,i*14,CW,14,col));
  for(let k=0;k<10;k++){const x=k*560+r()*200,y=14+r()*24;[[0,0,10],[14,-4,13],[30,0,10]].forEach(([dx,dy,rr])=>disc(b,x+dx,y+dy,rr,'#ffffff'));}
  for(let x=0;x<CW;x+=4){const h=46+16*Math.sin(x*.004+l)+8*Math.sin(x*.013);R(b,x,120-h,4,h,'#aebccc');}
  const roofs=['#8a6a7a','#9a5a4a','#6a7a8a'],walls=[['#d6dde8','#c4cfe0'],['#ecd8c8','#e0c4b0'],['#dce8d4','#c8dcc0']][l];
  let x=0,alt=0;while(x<CW){const w=80+Math.floor(r()*50);if(!free(x)||!free(x+w)){x+=10;continue;}const h=64+Math.floor(r()*40),col=walls[alt++%2],y=140-h,rf=roofs[Math.floor(r()*3)];
    R(b,x,y,w,h,col);R(b,x,y,w,2,'#f4f0ea');R(b,x+w-2,y,2,h,'#00000022');
    if(r()<.5){for(let k=0;k<w;k+=6){const hh=Math.round(10*(1-Math.abs(k-w/2)/(w/2)));R(b,x+k,y-hh,6,hh,rf);}}else{R(b,x-2,y-5,w+4,5,rf);}
    for(let fy=y+10;fy<140-12;fy+=22)for(let fx=x+10;fx<x+w-14;fx+=20){R(b,fx,fy,10,14,'#5a6a88');R(b,fx,fy,10,2,'#7a8aa8');R(b,fx-1,fy+14,12,2,'#f4f0ea');}
    x+=w+2;}
  return cvs;});
const strip=mk(1000,SH);
const S={mode:'lobby',t:0,overT:0,lanes:[],pops:[],best:best('tram_best')};
function startGame(list){S.lanes=list.map((p,k)=>({p,i:p.i,l:k,x:0,v:0,rate:0,mode:'drive',dw:0,at:-1,served:STOPS.map(()=>false),warned:STOPS.map(()=>false),pass:0,fin:null,brk:false,wa:0}));
  Object.assign(S,{mode:'play',t0:S.t,pops:[]});Snd.fx('Klingel');}
function pop(L,txt,col){S.pops=S.pops.filter(p=>p.L!==L);S.pops.push({L,txt,col,life:1.6});}
const nextStop=L=>STOPS.findIndex((s,k)=>!L.served[k]);
function lane(L,inn,dt){const d=inn.d[L.i];L.rate=lerp(L.rate,d/Math.max(dt,1e-3),1-Math.exp(-dt*8));
  if(L.mode==='done'){L.v=Math.max(0,L.v-BRAKE*dt);L.x+=L.v*dt;return;}
  if(L.mode==='door'){L.dw+=dt;const s=STOPS[L.at],n=Math.min(s.np,Math.floor(Math.max(0,L.dw-.4)/.55));
    if(n>L.boarded){L.boarded=n;Snd.fx('Einsteigen');}
    if(L.dw>.4+s.np*.55+.5){L.served[L.at]=true;L.pass+=s.np;L.mode='drive';pop(L,'ALLE DRIN · WEITER!','#3f8a4c');Snd.fx('Klingel');}return;}
  // Fahren: vorwärts kurbeln = Gas, nichts tun = ausrollen, rückwärts kurbeln = bremsen, im Stand rückwärts = langsam zurücksetzen
  const fw=L.rate>2,bw=L.rate<-2;
  if(fw){if(L.v<0)L.v=Math.min(0,L.v+3*dt);else L.v=Math.min(VM,L.v+ACC*clamp(L.rate/25,.25,1)*dt);L.brk=false;}
  else if(bw){if(L.v>.05)L.v=Math.max(0,L.v-BRAKE*dt);else L.v=Math.max(-REV,L.v-2*dt);}
  else{if(L.v>0){if(!L.brk&&L.v>3){L.brk=true;Snd.fx('Bremse');}L.v=Math.max(0,L.v-COAST*dt);}else L.v=Math.min(0,L.v+3*dt);}
  L.x=Math.max(0,L.x+L.v*dt);L.wa+=L.v*dt*M/8;
  STOPS.forEach((s,k)=>{if(!L.served[k]&&!L.warned[k]&&L.x>s.x+TOL+1){L.warned[k]=true;pop(L,'HALT VERPASST! ZURÜCKSETZEN','#c8382c');}
    if(L.warned[k]&&L.x<s.x+TOL)L.warned[k]=false;});
  if(inn.press[L.i]){const k=STOPS.findIndex((s,q)=>!L.served[q]&&Math.abs(L.x-s.x)<=TOL);
    if(k>=0&&Math.abs(L.v)<.08){L.v=0;L.mode='door';L.at=k;L.dw=0;L.boarded=0;Snd.fx('Türen');}
    else if(k>=0){pop(L,'ERST ANHALTEN','#c8382c');Snd.beep(220,.12,'square',.05);}
    else{const n=STOPS.findIndex((s,q)=>!L.served[q]&&Math.abs(L.x-s.x)<15);pop(L,n>=0?(L.x<STOPS[n].x?'NOCH EIN STÜCK VOR':'ETWAS ZURÜCK'):'HIER IST KEIN BAHNSTEIG','#c8382c');Snd.beep(220,.12,'square',.05);}}
  if(L.x>=FIN){L.mode='done';L.fin=S.t-S.t0;Snd.fx('Klingel');Snd.fx('Pfiff');pop(L,L.pass===TOTAL?'EINGEFAHREN! ALLE AN BORD':'EINGEFAHREN · '+(TOTAL-L.pass)+' VERGESSEN',L.pass===TOTAL?'#3f8a4c':'#c8382c');}}
function update(dt,inn){S.t+=dt;if(inn.press.some(Boolean)||inn.d.some(v=>v))Snd.init();
  if(S.mode==='lobby'){kitJoin(inn,dt,startGame,3);return;}
  if(S.mode==='over'){S.overT+=dt;if(S.overT>1.5&&inn.press.some(Boolean)){S.mode='lobby';kitReset();}return;}
  S.lanes.forEach(L=>lane(L,inn,dt));S.pops=S.pops.filter(p=>(p.life-=dt)>0);
  if(S.lanes.every(L=>L.mode==='done')||S.t-S.t0>=ROUND){S.mode='over';S.overT=0;const ok=S.lanes.filter(L=>L.fin!=null&&L.pass===TOTAL).map(L=>L.fin);if(ok.length)S.best=bestTime(Math.min(...ok));}}
function bestTime(v){let b=null;try{b=parseFloat(localStorage.getItem('tram_best'))||null;if(b==null||v<b){localStorage.setItem('tram_best',String(v));b=v;}}catch(e){b=v;}return b;}
S.best=(()=>{try{return parseFloat(localStorage.getItem('tram_best'))||null;}catch(e){return null;}})();
// ---------- Zeichnen ----------
function person(b,x,y,ci,fade){const col=['#e86a3a','#4a8ad8','#9a6ac8','#3f9a5c'][ci];if(fade)b.globalAlpha=.5;R(b,x,y-16,8,10,col);R(b,x+1,y-23,6,7,'#e0a982');R(b,x+1,y-24,6,2,'#4a3020');R(b,x,y-6,3,6,'#2a2a3a');R(b,x+5,y-6,3,6,'#2a2a3a');R(b,x,y-16,8,1,'#ffffff55');b.globalAlpha=1;}
function tramDraw(c,x,y,col,dk,num,doorOpen,t,v,wa){const L=132,H=58;x=Math.round(x);
  c.globalAlpha=.3;R(c,x-L/2+6,y+2,L-12,4,'#000000');c.globalAlpha=1;const top=y-H-12;
  R(c,x-L/2+4,top,L-8,H,dk);R(c,x-L/2+2,top+3,L-4,H-3,col);R(c,x-L/2,top+8,L,H-14,col);
  R(c,x-L/2+2,top-4,L-4,6,'#e8e2d0');R(c,x-L/2+4,top-6,L-8,3,'#c8c2b0');R(c,x-L/2+2,top+12,L-4,22,'#f4ead2');
  for(let k=0;k<5;k++){const wx=x-L/2+10+k*21;R(c,wx,top+14,16,18,'#2a3a52');R(c,wx,top+14,16,3,'#6a8ab0');R(c,wx+2,top+17,3,10,'#9ac0e0');}
  const dx=x+L/2-30,dw=doorOpen?6:0;R(c,dx,top+12,20,H-14,'#3a3a4a');R(c,dx+1,top+14,9-dw,H-18,'#4a6080');R(c,dx+10+dw,top+14,9-dw,H-18,'#4a6080');
  R(c,x+L/2-4,top+14,4,16,'#2a3a52');R(c,x+L/2-2,top+40,3,4,'#fff2a0');R(c,x-L/2-1,top+40,3,4,v<-.05?'#ffffff':'#c8382c');
  R(c,x-L/2+6,top+38,L-40,3,'#ffffff55');T(c,String(num),x-L/2+14,top+40,10,'#f4ead2');R(c,x-L/2+2,y-16,L-4,4,'#2a2a2a');
  for(const bx of[x-L/2+26,x+L/2-26]){
    for(const ox of[-11,11]){const wx=bx+ox,wy=y-8;disc(c,wx,wy,8,'#25262c');ring(c,wx,wy,8,2,'#8c8e98');disc(c,wx,wy,5,'#383a42');R(c,wx-6,wy+7,12,1,'#c8cad2');
      const mx=Math.round(wx+Math.cos(wa)*4),my=Math.round(wy+Math.sin(wa)*4);R(c,mx-1,my-1,3,3,'#d8dae2');R(c,Math.round(wx-Math.cos(wa)*4)-1,Math.round(wy-Math.sin(wa)*4)-1,2,2,'#15161a');disc(c,wx,wy,1,'#9a9ca6');}
    R(c,bx-21,y-15,42,3,'#34353c');R(c,bx-21,y-15,42,1,'#56585f');for(const ox of[-11,11]){R(c,bx+ox-3,y-14,6,3,'#2a2b31');R(c,bx+ox-1,y-14,2,1,'#8c8e98');}
    for(let k=0;k<3;k++)R(c,bx-5+k,y-18+k,10-k*2,1,'#5a5c64');}
  R(c,x-L/2+2,y-20,L-4,12,dk);R(c,x-L/2+2,y-20,L-4,1,'rgba(255,255,255,.2)');R(c,x-L/2+2,y-9,L-4,1,'rgba(0,0,0,.35)');for(let k=x-L/2+10;k<x+L/2-8;k+=16)R(c,k,y-17,2,6,'rgba(0,0,0,.18)');
  const px=x-6;ln(c,px-12,top-6,px,top-24,2,'#3a3a3a');ln(c,px+12,top-6,px,top-24,2,'#3a3a3a');ln(c,px,top-24,px-8,40,2,'#3a3a3a');R(c,px-16,39,16,2,'#5a5a5a');
  if(Math.abs(v)>2&&Math.floor(t*12)%5===0){R(c,px-10,36,3,3,'#bff0ff');R(c,px-6,33,2,2,'#ffffff');}}
// Hauptbahnhof: steht im Vordergrund, die Bahn verschwindet beim Einfahren dahinter
function station(b,x0,t){const w=430;if(x0>1000||x0+w<0)return;
  const tx=x0+262;R(b,tx-2,0,64,32,'#6a4a3a');R(b,tx,0,60,32,'#d8b88a');disc(b,tx+30,15,10,'#f4ead2');ring(b,tx+30,15,10,2,'#5a3a2a');
  const hh=(t/6)%12,mm=(t*5)%60;ln(b,tx+30,15,tx+30+Math.cos(hh/12*6.283-1.571)*5,15+Math.sin(hh/12*6.283-1.571)*5,2,'#2a1a14');ln(b,tx+30,15,tx+30+Math.cos(mm/60*6.283-1.571)*8,15+Math.sin(mm/60*6.283-1.571)*8,1,'#2a1a14');
  R(b,x0-4,30,w+8,118,'#6a4a3a');R(b,x0,34,w,114,'#d8b88a');for(let y=42;y<146;y+=8)for(let x=x0+((y/8)%2)*10;x<x0+w;x+=20)R(b,x,y,18,1,'#c8a478');
  R(b,x0,34,w,3,'#f0dcb4');R(b,x0-6,28,w+12,5,'#8a5a3a');
  R(b,x0+18,38,214,16,'#2e4a3a');R(b,x0+18,38,214,2,'#f2c230');T(b,FIN_N,x0+125,42,10,'#f2c230','Silkscreen','center');
  // Einfahrt-Bogen links (dunkel), dahinter die Halle
  R(b,x0+8,64,180,84,'#2a2220');for(let k=0;k<14;k++){const u=k/13,hy=Math.round(Math.sin(u*Math.PI)*6);R(b,x0+8+k*13,64-hy,13,hy,'#2a2220');}
  R(b,x0+8,64,180,3,'#3a302c');for(let k=0;k<9;k++)R(b,x0+18+k*20,64,2,84,'#3a302c');
  for(let k=0;k<3;k++){const wx=x0+214+k*68;R(b,wx,58,46,62,'#4a6a8a');R(b,wx,58,46,4,'#8ab0d0');R(b,wx+22,58,2,62,'#d8b88a');R(b,wx,88,46,2,'#d8b88a');for(let q=0;q<6;q++){const hy=Math.round(Math.sin(q/5*Math.PI)*8);R(b,wx+q*8,50-hy+8,8,hy,'#4a6a8a');}}
  R(b,x0,140,w,8,'#a88a66');R(b,x0,140,w,2,'#c8a87e');
  // Ziellinie am Bogen
  for(let y=62;y<148;y+=8){R(b,x0+8,y,6,4,'#f4ead2');R(b,x0+8,y+4,6,4,'#1a1a1a');}}
function drawLane(L,y0,t){const b=strip[1],cam=L.x*M-TX-36,cx0=Math.round(cam)+CO;
  R(b,0,0,1000,140,'#b8d4e4');{const sx=clamp(cx0,0,CW-1000);b.drawImage(CITY[L.l],sx,0,1000,140,sx-cx0,0,1000,140);}
  R(b,0,118,1000,30,'#7a7268');for(let x=-((Math.round(cam)%6)+6)%6;x<1000;x+=6){const h=((Math.floor((x+cam)/6)*9301+49297)%233280)/233280;R(b,x,120+Math.round(h*24),3,2,h>.5?'#8a8278':'#6a625a');}
  for(let x=-((Math.round(cam)%14)+14)%14;x<1000;x+=14){R(b,x,139,9,9,'#5a4232');R(b,x,139,9,2,'#7a5a42');R(b,x+8,139,1,9,'#3a2a1e');}
  R(b,0,135,1000,4,'#9aa0a8');R(b,0,135,1000,1,'#e0e6ec');R(b,0,138,1000,1,'#5a6068');
  R(b,0,36,1000,2,'#2a2a2a');for(let m=Math.floor(cam/(25*M))*25;m*M-cam<1040;m+=25){const x=Math.round(m*M-cam);if(m*M>FIN*M-120)continue;R(b,x,30,4,88,'#4a5a4a');R(b,x,36,30,2,'#4a5a4a');R(b,x-2,26,8,6,'#3a4a3a');}
  STOPS.forEach(s=>{const x=Math.round(s.x*M-cam),z0=x-110,z1=x+38;if(z1<0||z0>1000)return;
    for(let xx=Math.max(0,z0);xx<Math.min(1000,z1);xx++){const wx=Math.round(xx+cam),m=((wx%14)+14)%14;R(b,xx,139,1,9,m<9?(m===0?'#c8c8c4':'#9a9a96'):'#6a6460');}
    R(b,z0,135,z1-z0,4,'#9aa0a8');R(b,z0,135,z1-z0,1,'#e0e6ec');R(b,z0,138,z1-z0,1,'#5a6068');});
  tramDraw(b,TX,136,PC[L.i],DK[L.i],L.i+1,L.mode==='door',t,L.v,L.wa);
  station(b,Math.round(FIN*M-cam)-60,t);
  R(b,0,146,1000,26,'#5e6e52');for(let x=-((Math.round(cam)%10)+10)%10;x<1000;x+=10){const h=((Math.floor((x+cam)/10)*7919+104729)%233280)/233280;R(b,x,148+Math.round(h*18),2,3,h>.5?'#6e7e5e':'#4e5e44');}R(b,0,146,1000,2,'#4a5a40');
  STOPS.forEach((s,k)=>{const x=Math.round(s.x*M-cam);if(x<-200||x>1200)return;const done=L.served[k],cur=L.mode==='door'&&L.at===k,z0=x-110,z1=x+38,PT=121;
    R(b,z0-2,PT,z1-z0+4,172-PT,'#241f1f');R(b,z0,PT,z1-z0,9,'#8e8682');for(let xx=z0;xx<z1;xx+=18){R(b,xx,PT,1,9,'#6e6662');R(b,xx+1,PT,16,1,'#a8a09c');}
    R(b,z0,PT,z1-z0,2,'#f0e8d8');R(b,z0,PT+2,z1-z0,1,'#c8c0b0');for(let xx=z0+2;xx<z1-2;xx+=4)R(b,xx,PT+5,2,2,'#f2c230');
    R(b,z0,PT+9,z1-z0,3,'#d8d0c0');R(b,z0,PT+12,z1-z0,1,'#5a5250');
    for(let yy=PT+13,row=0;yy<170;yy+=8,row++)for(let xx=z0+(row%2)*10;xx<z1;xx+=20){R(b,xx+1,yy+1,18,6,'#4a4242');R(b,xx+1,yy+1,18,1,'#5e5656');}
    R(b,z0,170,z1-z0,2,'#141010');R(b,z0-2,PT,2,172-PT,'#141010');R(b,z1,PT,2,172-PT,'#141010');
    const hx=z1+10;R(b,hx,92,3,30,'#4a4a52');disc(b,hx+1,88,9,'#f2c230');disc(b,hx+1,88,7,'#2e6a3e');T(b,'H',hx+1,84,8,'#f2c230','Silkscreen','center');
    R(b,hx+8,96,Math.max(48,s.n.length*7+8),12,'#2e6a3e');T(b,s.n,hx+12,98,8,'#f4ead2');
    const brd=cur?L.boarded:0;if(!done)for(let p=brd;p<s.np;p++)person(b,x-8-(p-brd)*13,128,(p+k)%4);
    if(cur&&brd<s.np){const u=(Math.max(0,L.dw-.4)%.55)/.55;person(b,Math.round(lerp(x-8,x-4,u)),Math.round(lerp(128,118,u)),(brd+k)%4,u>.7);}
    // Haltehilfe: Pfeil zur richtigen Stelle, wenn die Bahn in der Nähe ist
    if(!done&&!cur&&Math.abs(L.x-s.x)<8&&Math.abs(L.v)<3){const ok=Math.abs(L.x-s.x)<=TOL,col=ok?'#3f8a4c':'#f2c230';R(b,z0,PT-6,z1-z0,3,col);if(ok&&Math.floor(t*3)%2){R(b,TX-30,10,60,14,'#f4ead2');T(b,'KNOPF!',TX,13,8,'#3f8a4c','Silkscreen','center');}}});
  c.drawImage(strip[0],0,y0);
  // Anzeige links: Fahrer, Tempo
  R(c,10,y0+6,186,40,'#2a2630e6');R(c,10,y0+6,3,40,PC[L.i]);R(c,18,y0+10,32,32,'#f4ead2');avatar(c,19,y0+9,L.p.av,2);
  T(c,'LINIE '+(L.i+1),58,y0+10,10,PC[L.i]);crank(c,66,y0+34,t*L.v*1.5,PC[L.i]);T(c,Math.round(Math.abs(L.v)*3.6)+' KM/H'+(L.v<-.05?' ZURÜCK':''),80,y0+30,8,'#f4ead2');
  // Anzeige rechts: Fahrgäste
  const k0=nextStop(L),brd=L.mode==='door'?L.boarded:0,inn=L.pass+brd,bx=W-300,by=y0+6;
  R(c,bx,by,290,62,'#2a2630ee');R(c,bx,by,290,2,PC[L.i]);T(c,'FAHRGÄSTE',bx+10,by+6,8,'#c8c2d0');T(c,String(inn),bx+10,by+18,24,'#f4ead2');T(c,'/'+TOTAL,bx+10+String(inn).length*16+2,by+28,10,'#8a8498');
  let k=0;STOPS.forEach((s,st)=>{for(let q=0;q<s.np;q++){const ix=bx+84+(k%8)*25,iy=by+8+Math.floor(k/8)*26,isIn=L.served[st]||(L.mode==='door'&&L.at===st&&q<brd),isNext=st===k0&&!isIn,blink=isNext&&Math.floor(t*3)%2;
    const fc=isIn?PC[L.i]:isNext?(blink?'#f4d890':'#c8a85a'):'#4a4456';R(c,ix+4,iy,8,7,isIn?'#e0a982':fc);R(c,ix+2,iy+8,12,10,fc);R(c,ix+3,iy+18,4,4,fc);R(c,ix+9,iy+18,4,4,fc);if(isNext)R(c,ix,iy-2,16,1,'#f4d890');k++;}});
  const txt=L.mode==='done'?(L.pass===TOTAL?'IM ZIEL · '+clock(L.fin).slice(0,7):'IM ZIEL · '+(TOTAL-L.pass)+' VERGESSEN'):L.mode==='door'?(brd>=STOPS[L.at].np?'ALLE DRIN · WEITER!':'EINSTEIGEN …'):k0>=0?'› '+STOPS[k0].n+' · '+STOPS[k0].np+' WARTEN':'› '+FIN_N+' · EINFAHREN!';
  T(c,txt,bx+84,by+52,8,L.mode==='done'?(L.pass===TOTAL?'#7fd17f':'#e8a090'):'#f4d890');
  const pp=S.pops.find(p=>p.L===L);if(pp){R(c,360,y0+54,280,22,'#f4ead2');T(c,pp.txt,500,y0+60,10,pp.col,'Silkscreen','center');}}
function render(){const t=S.t;R(c,0,0,W,H,'#2a2630');
  if(S.mode==='play'||S.mode==='over'){const n=S.lanes.length,off=Math.round((3-n)*(SH+6)/2);S.lanes.forEach((L,k)=>drawLane(L,26+off+k*(SH+6),t));
    R(c,0,0,W,24,'#2a2630');T(c,'NÄCHSTER HALT · '+clock(Math.max(0,ROUND-(S.t-S.t0))).slice(0,5),14,7,12,'#f4d890');
    T(c,'KURBELN = FAHREN · LOSLASSEN = AUSROLLEN · ZURÜCK = BREMSEN · KNOPF = TÜREN AUF',W-14,9,8,'#c8c2d0','Silkscreen','right');}
  else{const L={p:{av:0},i:0,l:0,x:STOPS[0].x-30+((t*3)%30),v:3,mode:'drive',served:STOPS.map(()=>false),pass:0,wa:t*3,boarded:0};drawLane(L,195,t);}
  if(S.mode==='lobby')kitJoinDraw(t,{title:'NÄCHSTER HALT',bg:'#2a2630',panel:'#3a3442',accent:'#f4d890',ink:'#f4ead2',muted:'#c8c2d0',
    lines:['JEDE BAHN FÄHRT IHRE EIGENE STRECKE DURCH DIE ALTSTADT BIS ZUM HAUPTBAHNHOF.','RAD VOR = BESCHLEUNIGEN · LOSLASSEN = AUSROLLEN · RAD ZURÜCK = BREMSEN / ZURÜCKSETZEN','AM BAHNSTEIG HALTEN, KNOPF = TÜREN AUF · WER ALLE FAHRGÄSTE HAT UND ZUERST EINFÄHRT, GEWINNT'],
    icon:(x,y,i,j)=>{const col=j?PC[i]:'#6a6474';ln(c,x-14,y-16,x+14,y-16,1,'#c8c2d0');ln(c,x,y-16,x-4,y-8,1,'#c8c2d0');R(c,x-16,y-8,32,18,col);R(c,x-14,y-5,28,7,'#f4ead2');for(let q=0;q<3;q++)R(c,x-12+q*9,y-4,6,5,'#2a3a52');disc(c,x-9,y+11,3,'#1a1a1a');disc(c,x+9,y+11,3,'#1a1a1a');}});
  if(S.mode==='over'){const rank=S.lanes.slice().sort((a,b)=>(b.pass-a.pass)||((a.fin??1e9)-(b.fin??1e9))||(b.x-a.x));
    const rows=rank.map((L,k)=>({col:PC[L.i],av:L.p.av,name:(k+1)+'. LINIE '+(L.i+1)+' · '+avName(L.p.av),value:L.pass+'/'+TOTAL+' FAHRGÄSTE · '+(L.fin!=null?clock(L.fin).slice(0,7):'NICHT ANGEKOMMEN')}));
    const w=rank[0],ttl=S.lanes.length<2?(w.fin!=null?(w.pass===TOTAL?'EINGEFAHREN!':'ANGEKOMMEN!'):'ZEIT UM!'):'LINIE '+(w.i+1)+' GEWINNT!';
    kitOverDraw(t,{title:ttl,sub:'ERST ZÄHLEN DIE FAHRGÄSTE, DANN DIE ZEIT BIS ZUR EINFAHRT',bg:'#2a2630',panel:'#3a3442',accent:'#f4d890',ink:'#f4ead2',muted:'#c8c2d0',rows,best:S.best!=null?clock(S.best).slice(0,7)+' MIT ALLEN FAHRGÄSTEN':null},S.overT);}}
if(window.__kh_debug)window.__kh_debug({S,STOPS,FIN});
kitLoop(update,render);
