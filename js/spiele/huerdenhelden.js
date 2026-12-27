Snd.track='run';
const cv=document.getElementById('g'),c=cv.getContext('2d');c.imageSmoothingEnabled=false;
const inp=new Input(cv,30);setupBar(inp,cv);fitCanvas(cv,document.querySelector('.stage'));
/* Hürdenhelden: 110 m Hürden für bis zu drei Läufer, jeder in seinem eigenen Bildausschnitt.
   Rad vorwärts kurbeln = laufen (je schneller gekurbelt, desto schneller), Knopf = springen. Die Sprungweite wächst mit dem Tempo.
   Wer zu früh oder zu spät springt, reißt die Hürde und stürzt. Es gibt keine Puste: Wer schneller kurbelt, läuft schneller.
   Die Hürden stehen bei jedem Lauf anders, aber für alle gleich. Gewertet wird die Zeit bis zur Ziellinie. */
const M=17,RX=300,BW=500,BH=85,G=78,DIST=110,VMAX=9.6,RATE=26,AIR=.44,ROUND=60;   // M: Pixel pro Meter im Bildausschnitt (doppelt gezeichnet)
const LH=170,GAP=6;
// ---------- Kulisse: Tribüne mit Zuschauern (gedeckte Farben, darüber leichtes Blau), Bandenwerbung ----------
const [buf,bc]=mk(BW,BH),CR=[0,1].map(arms=>{const [cvs,k]=mk(2000,112),rr=rng(31);R(k,0,0,2000,112,'#6b4426');
  for(let y=24;y<112;y+=18){R(k,0,y,2000,4,'#8a5a34');R(k,0,y+4,2000,2,'#4e301a');}for(let x=0;x<2000;x+=120)R(k,x,0,6,112,'#4e301a');
  const shirts=['#8e6a64','#a8996e','#6e7e98','#c4c0b6','#6e866a','#9c8266','#867a96'],skins=['#e8c4a0','#d4a47e','#a8785a','#7e5640'];
  for(let y=14;y<104;y+=18)for(let x=4;x<2000;x+=9){if(rr()<.12)continue;const up=arms&&rr()<.35,sh=shirts[Math.floor(rr()*shirts.length)],sk=skins[Math.floor(rr()*skins.length)];
    R(k,x,y,7,7,sh);R(k,x+1,y-6,5,6,sk);if(up){R(k,x-1,y-10,2,6,sk);R(k,x+6,y-10,2,6,sk);}}
  R(k,860,40,140,72,'#e8e4dc');for(let x=860;x<1000;x+=20)R(k,x,40,10,14,'#a8483c');R(k,870,60,120,8,'#3b2a20');R(k,880,70,100,40,'#8a6a4c');T(k,'WÜRSTCHEN',930,76,8,'#f4f1ea','Silkscreen','center');
  R(k,1500,0,6,112,'#5a5a5a');R(k,1490,50,26,12,'#8a8a8a');R(k,1486,52,6,8,'#3a3a3a');
  k.globalAlpha=.24;R(k,0,0,2000,112,'#8ab4e0');k.globalAlpha=1;   // leichtes Blau über der ganzen Tribüne
  return cvs;});
const [ADV,ad]=mk(2000,12);{const ads=['TSV KURBELHAUSEN','BÄCKEREI KORN','AUTOHAUS DREHMANN','KURBEL-LIMO','FRISEUR SCHNITTIG'],adc=[['#1f4fa3','#f4f1ea'],['#f2c230','#3b2a20'],['#f4f1ea','#c8382c'],['#c8382c','#f4f1ea'],['#4f8a4a','#f4f1ea']];
  for(let k=0;k<10;k++){const [bg,fg]=adc[k%5];R(ad,k*200,0,198,12,bg);T(ad,ads[k%5],k*200+99,2,8,fg,'Silkscreen','center');}}
function blit(d,src,off,sy,h,dy){const w1=Math.min(BW,2000-off);d.drawImage(src,off,sy,w1,h,0,dy,w1,h);if(w1<BW)d.drawImage(src,0,sy,BW-w1,h,w1,dy,BW-w1,h);}
// ---------- Läufer ----------
const SKIN=['#f0c8a0','#d9a47a','#a8744e','#7a4f30','#f4d6b8','#c08a60'],SKD=['#d0a47e','#b8845c','#86583a','#5a3820','#d8b494','#9e6c46'],HAIR=['#2a1f1a','#e8c23a','#8a4a1a','#e4e0d8','#1a1a2a','#c8582c'];
const DK=['#a8301f','#b08a10','#1f5aa8'];
// Kopf des gewählten Charakters, ohne Hut, mit Stirnband in der Spielerfarbe; die Bänder flattern nach hinten
function head(b,x,y,av,col,t,wind){const a=AV[((av%AV.length)+AV.length)%AV.length],sk=SKIN[a.sk],hr=HAIR[a.hr],P=(px,py,w,h,cl)=>R(b,x+px,y+py,w,h,cl);
  if(a.hair==='long'){P(2,7,2,9,hr);P(12,7,2,7,hr);}
  if(a.hair==='wild'){P(2,4,2,3,hr);P(5,3,2,3,hr);P(9,3,2,3,hr);P(12,4,2,3,hr);P(1,6,14,2,hr);P(1,8,2,3,hr);P(13,8,2,3,hr);}
  P(3,6,10,11,sk);P(2,10,1,3,sk);P(13,10,1,3,sk);P(3,16,10,1,SKD[a.sk]);
  if(a.hair==='short'||a.hair==='long'){P(3,5,10,3,hr);P(3,8,1,2,hr);}
  if(a.hair==='bald'){P(2,9,1,3,hr);P(13,9,1,3,hr);}
  P(2,8,12,2,col);P(3,8,10,1,'rgba(255,255,255,.35)');   // Stirnband
  const fl=Math.round(Math.sin(t*18)*1.2);P(0,9+fl,2,2,col);P(-2,10,2,2,col);P(-4,10-fl,2,1,col);
  P(6,11,2,2,'#1a1414');P(10,11,2,2,'#1a1414');P(6,11,1,1,'#ffffff');P(10,11,1,1,'#ffffff');P(8,13,2,1,SKD[a.sk]);P(7,15,3,1,'#8a3a2a');
  if(a.s==='hb'){P(6,14,5,1,hr);}if(a.s==='wal'){P(6,14,5,2,hr);}if(a.s==='voll'){P(3,13,10,4,hr);P(7,15,3,1,'#8a3a2a');}if(a.s==='spitz'){P(7,16,3,2,hr);}
  if(a.g==='round'){[5,9].forEach(gx=>{P(gx,10,4,1,'#1a1a1a');P(gx,13,4,1,'#1a1a1a');P(gx,10,1,4,'#1a1a1a');P(gx+3,10,1,4,'#1a1a1a');});}
  if(a.g==='sun'){P(5,10,3,3,'#1a1a1a');P(9,10,3,3,'#1a1a1a');P(8,11,1,1,'#1a1a1a');}
  if(a.g==='mono'){P(9,10,4,1,'#e8c23a');P(9,13,4,1,'#e8c23a');P(9,10,1,4,'#e8c23a');P(12,10,1,4,'#e8c23a');}}
// Glied: Oberteil und Unterteil, zweifarbig (Kante dunkler), Schuh mit Streifen
function limb(b,x0,y0,x1,y1,x2,y2,w,col,dk){ln(b,x0,y0,x1,y1,w,dk);ln(b,x1,y1,x2,y2,w,dk);ln(b,x0,y0-0.5,x1,y1-0.5,w-1,col);ln(b,x1,y1-0.5,x2,y2-0.5,w-1,col);}
function shoe(b,x,y,col,back){R(b,x-2,y-2,7,4,back?'#c8c8cc':'#f4f4f6');R(b,x-2,y+1,7,1,'#3a3a3a');R(b,x,y-1,3,1,col);}
function runner(b,x,y,pose,P,ph,u,t){const a=AV[((P.av%AV.length)+AV.length)%AV.length],sk=SKIN[a.sk],skd=SKD[a.sk],col=PC[P.i],dk=DK[P.i]||col,SH='#2a2c3a';
  b.globalAlpha=.35;R(b,x-12,y-1,26,3,'#5a1e14');b.globalAlpha=1;
  if(pose==='fall'){   // liegt flach auf der Bahn
    limb(b,x-6,y-5,x-16,y-4,x-26,y-4,4,sk,skd);shoe(b,x-28,y-3,col,true);limb(b,x-6,y-7,x-15,y-8,x-24,y-8,4,sk,skd);shoe(b,x-26,y-8,col);
    R(b,x-8,y-10,8,7,SH);R(b,x,y-11,14,9,col);R(b,x,y-11,14,2,dk);ln(b,x+6,y-3,x+16,y-1,3,skd);ln(b,x+4,y-9,x+12,y-16,3,sk);
    head(b,x+13,y-15,P.av,col,0,0);return;}
  if(pose==='up'){   // rappelt sich auf: ein Knie am Boden
    limb(b,x,y-12,x-10,y-3,x-18,y-3,4,sk,skd);shoe(b,x-19,y-2,col,true);limb(b,x,y-12,x+9,y-13,x+10,y-2,4,sk,skd);shoe(b,x+10,y-1,col);
    R(b,x-6,y-17,12,7,SH);R(b,x-5,y-31,12,15,col);R(b,x-5,y-31,12,2,dk);ln(b,x+3,y-28,x+11,y-16,3,sk);head(b,x-4,y-48,P.av,col,t,0);return;}
  let hipX=x,hipY=y-23;
  if(pose==='hurdle'){   // Hürdensitz: Schwungbein gestreckt nach vorn, Nachziehbein seitlich angewinkelt, Oberkörper weit vor
    const jump=Math.round(28*Math.sin(Math.PI*u)),ext=Math.sin(Math.PI*Math.min(1,u*1.35)),lean=4+9*Math.sin(Math.PI*u);hipY-=jump;
    limb(b,hipX,hipY,hipX-11,hipY+1,hipX-9-6*ext,hipY+8-5*ext,4,skd,skd);shoe(b,hipX-11-6*ext,hipY+8-5*ext,col,true);   // Nachziehbein
    ln(b,hipX+1,hipY-12,hipX-8-3*ext,hipY-4,3,skd);   // hinterer Arm
    R(b,hipX-6,hipY-5,12,7,SH);
    const sx=hipX+lean,sy=hipY-17+lean*.4;ln(b,hipX,hipY-3,sx,sy,9,dk);ln(b,hipX,hipY-4,sx,sy-1,7,col);R(b,Math.round((hipX+sx)/2)-2,Math.round((hipY+sy)/2)-4,6,5,'#f4f1ea');
    limb(b,hipX,hipY,hipX+10+3*ext,hipY-2-4*ext+6*(1-ext),hipX+18+4*ext,hipY-3-5*ext+12*(1-ext),4,sk,skd);shoe(b,hipX+19+4*ext,hipY-3-5*ext+12*(1-ext),col);   // Schwungbein
    ln(b,sx,sy+1,sx+13,sy+3+4*(1-ext),3,sk);   // vorderer Arm greift nach vorn
    head(b,sx-6,sy-18,P.av,col,t,1);return;}
  // Laufen: Beine im Wechsel, Knie hoch in der Schwungphase, Arme gegengleich
  if(pose==='stand'){   // steht an der Startlinie
    limb(b,hipX,hipY,hipX-3,hipY+11,hipX-3,y-2,4,skd,skd);shoe(b,hipX-3,y-1,col,true);ln(b,hipX+1,hipY-17,hipX-1,hipY-4,3,skd);
    R(b,hipX-6,hipY-5,12,7,SH);R(b,hipX-4,hipY-20,12,16,col);R(b,hipX-4,hipY-20,12,2,dk);R(b,hipX+6,hipY-18,2,14,dk);R(b,hipX-1,hipY-15,7,6,'#f4f1ea');T(b,String(P.i+1),hipX+1,hipY-16,8,'#2a2c3a');
    limb(b,hipX,hipY,hipX+3,hipY+11,hipX+3,y-2,4,sk,skd);shoe(b,hipX+3,y-1,col);ln(b,hipX+4,hipY-17,hipX+5,hipY-4,3,sk);head(b,hipX-4,hipY-37,P.av,col,t,0);return;}
  const leg=(o,front)=>{const s=Math.sin(ph+o),cc=Math.cos(ph+o),th=s*.85,bend=.15+1.35*Math.max(0,cc),L1=11,L2=11;
    const kx=hipX+Math.sin(th)*L1,ky=hipY+Math.cos(th)*L1,sa=th-bend,fx=kx+Math.sin(sa)*L2,fy=Math.min(y-2,ky+Math.cos(sa)*L2);
    limb(b,hipX,hipY,kx,ky,fx,fy,4,front?sk:skd,skd);shoe(b,fx,fy,col,!front);};
  const arm=(o,front)=>{const s=Math.sin(ph+o),sx=hipX+3,sy=hipY-17,ua=-s*.9,ex=sx+Math.sin(ua)*7,ey=sy+Math.cos(ua)*7,fa=ua+1.3,hx=ex+Math.sin(fa)*7,hy=ey+Math.cos(fa)*7*.6-3;
    limb(b,sx,sy,ex,ey,hx,hy,3,front?sk:skd,skd);};
  leg(Math.PI,false);arm(0,false);
  R(b,hipX-6,hipY-5,12,7,SH);R(b,hipX-6,hipY-5,12,1,'#3e4152');
  R(b,hipX-4,hipY-20,12,16,col);R(b,hipX-4,hipY-20,12,2,dk);R(b,hipX+6,hipY-18,2,14,dk);R(b,hipX-1,hipY-15,7,6,'#f4f1ea');T(b,String(P.i+1),hipX+1,hipY-16,8,'#2a2c3a');   // Trikot mit Startnummer
  leg(0,true);arm(Math.PI,true);
  head(b,hipX-4,hipY-37,P.av,col,t,0);}
function hurdle(b,x,down){if(down){R(b,x+2,G-5,22,5,'#f4f1ea');for(let s=0;s<22;s+=6)R(b,x+2+s,G-5,3,5,'#1b1b1e');R(b,x-2,G-2,12,2,'#3a3a3a');return;}
  R(b,x-8,G-2,14,2,'#3a3a3a');R(b,x+1,G-24,3,22,'#d8d4cc');R(b,x+2,G-24,1,22,'#a8a49c');for(let s=0;s<10;s+=2)R(b,x-3+s,G-34,2,10,(s/2)%2?'#1b1b1e':'#f4f1ea');}
// ---------- Spiel ----------
const S={mode:'lobby',t:0,overT:0,L:[],HUR:[],best:null};
function course(){const r=rng(1+Math.floor(Math.random()*1e6)),HU=[];let m=11+r()*5;while(m<DIST-6){HU.push(m);m+=r()<.22?3.8+r()*.9:5+r()*9;}return HU;}
function startGame(list){S.HUR=course();S.L=list.map((p,k)=>({p,i:p.i,k,x:0,v:0,rate:0,st:'run',air:-1,jx:0,fallT:0,down:{},ph:0,fin:null,falls:0,pop:null,stepAcc:0}));
  Object.assign(S,{mode:'start',t0:S.t});}
const pop=(L,txt,col)=>{L.pop={txt,col,l:1.4};};
function lane(L,inn,dt,go){const d=go?inn.d[L.i]:0;L.rate=lerp(L.rate,Math.max(0,d)/Math.max(dt,1e-3),1-Math.exp(-dt*7));if(L.pop&&(L.pop.l-=dt)<=0)L.pop=null;
  if(L.fin!=null){L.v=Math.max(0,L.v-4*dt);L.x+=L.v*dt;L.ph+=L.v*dt*1.25;return;}
  if(!go)return;
  if(L.st==='fall'){L.fallT-=dt;L.v=Math.max(0,L.v-14*dt);L.x+=L.v*dt;if(L.fallT<=0){L.st='up';L.fallT=.5;}return;}
  if(L.st==='up'){L.fallT-=dt;if(L.fallT<=0)L.st='run';return;}
  const tgt=VMAX*clamp(L.rate/RATE,0,2);   // kein Tempolimit: schneller kurbeln = schneller laufen
  if(L.air<0)L.v+=(tgt-L.v)*dt/(tgt>L.v?.9:1.6);
  const x0=L.x;L.x+=L.v*dt;L.ph+=L.v*dt*1.25;
  if(L.air<0&&L.v>.8){L.stepAcc+=L.v*dt;if(L.stepAcc>1.6){L.stepAcc=0;Snd.fx('Schritt');}}
  if(inn.press[L.i]&&L.air<0&&L.v>1){L.air=0;L.jx=L.x;Snd.fx('Sprung');}
  if(L.air>=0){L.air+=dt/AIR;if(L.air>=1)L.air=-1;}
  S.HUR.forEach((h,k)=>{if(L.down[k]!=null||!(x0<h+.15&&L.x>=h+.15))return;
    const ok=L.air>=.16&&L.air<=.86;if(ok)return;
    const why=L.air<0?(L.jx>0&&h-L.jx<L.v*AIR*1.8?'ZU FRÜH GESPRUNGEN':'NICHT GESPRUNGEN'):L.air<.16?'ZU SPÄT GESPRUNGEN':'ZU FRÜH GESPRUNGEN';
    L.down[k]=S.t;L.st='fall';L.fallT=1.1;L.air=-1;L.falls++;L.x=h+.4;Snd.fx('Sturz');pop(L,why+' · STURZ','#e84a3c');});
  if(L.x>=DIST&&L.fin==null){L.fin=S.t-S.tGo;L.air=-1;Snd.fx('Ziel');pop(L,'IM ZIEL '+dec(L.fin,2)+' S','#3f8a4c');}}
function update(dt,inn){S.t+=dt;if(inn.press.some(Boolean)||inn.d.some(v=>v))Snd.init();
  if(S.mode==='lobby'){kitJoin(inn,dt,startGame,3);return;}
  if(S.mode==='over'){S.overT+=dt;if(S.overT>1.5&&inn.press.some(Boolean)){S.mode='lobby';kitReset();}return;}
  const st=S.t-S.t0;if(S.mode==='start'&&st>=2.4){S.mode='play';S.tGo=S.t;Snd.fx('Sprung');}
  const go=S.mode==='play';S.L.forEach(L=>lane(L,inn,dt,go));
  if(go&&(S.L.every(L=>L.fin!=null)||S.t-S.tGo>=ROUND)&&!S.endT)S.endT=S.t;
  if(S.endT&&S.t-S.endT>1.6){S.endT=0;S.mode='over';S.overT=0;const fs=S.L.filter(L=>L.fin!=null).map(L=>L.fin);if(fs.length)S.best=bestTime(Math.min(...fs));}}
function bestTime(v){let b=null;try{b=parseFloat(localStorage.getItem('run_best'))||null;if(b==null||v<b){localStorage.setItem('run_best',String(v));b=v;}}catch(e){b=v;}return b;}
S.best=(()=>{try{return parseFloat(localStorage.getItem('run_best'))||null;}catch(e){return null;}})();
// ---------- Zeichnen ----------
function drawLane(L,y0,t){const b=bc,camM=L.x-RX/M,cp=camM*M,sx=m=>Math.round((m-camM)*M);
  const cheer=L.fin!=null||(Math.floor(t*4+L.k)%2&&L.x>20);blit(b,CR[cheer?1:0],((Math.round(cp*.4)%2000)+2000)%2000,50,38,0);
  blit(b,ADV,((Math.round(cp*.8)%2000)+2000)%2000,0,12,38);
  R(b,0,50,BW,6,'#5fae4a');R(b,0,56,BW,29,'#b4442f');
  const stp=12,base=Math.floor(cp/stp);for(let k=-1;k<BW/stp+2;k++){const wi=base+k,h=((wi*9301+49297)%233280)/233280,x=wi*stp-cp;R(b,x+h*8,60+h*20,2,2,'#a63c28');R(b,x+((h*7)%1)*10,64+((h*13)%1)*18,2,2,'#c2553c');}
  R(b,0,56,BW,2,'#f4f1ea');R(b,0,83,BW,2,'#f4f1ea');
  for(let m=0;m<=DIST;m+=10){const x=sx(m);if(x<-30||x>BW+30)continue;R(b,x,56,1,5,'#f4f1ea');T(b,m+' M',x+2,50,8,'#2f5a28');}
  {const x=sx(0);if(x>-6&&x<BW)R(b,x,58,3,25,'#f4f1ea');}
  {const x=sx(DIST);if(x>-12&&x<BW+12)for(let y=58;y<83;y+=4)for(let k=0;k<2;k++)R(b,x+k*4,y,4,4,((y/4|0)+k)%2?'#1b1b1e':'#f4f1ea');}
  S.HUR.forEach((h,k)=>{const x=sx(h);if(x>-30&&x<BW+30)hurdle(b,x,L.down[k]!=null);});
  let pose=L.v<.3&&L.x<1?'stand':'run',u=0;if(L.st==='fall')pose='fall';else if(L.st==='up')pose='up';else if(L.air>=0){pose='hurdle';u=L.air;}
  runner(b,RX,G,pose,L.p,L.ph,u,t);
  if(L.st==='fall'){for(let k=0;k<5;k++){const a=t*3+k*1.3;R(b,RX-20+((a*9)%40),G-4-((a*5)%8),2,2,'#d8a090');}}
  c.drawImage(buf,0,0,BW,BH,0,y0,1000,LH);
  // Anzeige links: Kopf, Tempo, Puste
  const px=12,py=y0+8;R(c,px,py,190,34,'#3a1712e6');R(c,px,py,3,34,PC[L.i]);R(c,px+8,py+3,28,28,'#f4f1ea');head(c,px+10,py+1,L.p.av,PC[L.i],t,0);
  T(c,'P'+(L.i+1),px+42,py+5,10,PC[L.i]);crank(c,px+76,py+17,t*L.v*2.2,PC[L.i]);T(c,dec(L.v,1)+' M/S',px+92,py+11,12,'#f4f1ea');
  const passed=S.HUR.filter(h=>h<L.x).length;R(c,W-180,py,168,34,'#3a1712e6');T(c,Math.min(DIST,Math.floor(L.x))+' M',W-170,py+11,12,'#f4f1ea');T(c,'HÜRDE '+passed+'/'+S.HUR.length,W-20,py+12,10,'#f2c230','Silkscreen','right');
  if(L.pop){R(c,360,y0+44,280,30,L.pop.col);T(c,L.pop.txt,500,y0+53,12,'#ffffff','Silkscreen','center');}
  else if(L.fin!=null){R(c,380,y0+56,240,36,'#f4f1ea');T(c,'IM ZIEL  '+dec(L.fin,2)+' S',500,y0+67,14,'#3a1712','Silkscreen','center');}}
function render(){const t=S.t;R(c,0,0,W,H,'#1d0c09');
  if(S.mode!=='lobby'){const n=S.L.length,off=Math.round((3-n)*(LH+GAP)/2);S.L.forEach((L,k)=>drawLane(L,34+off+k*(LH+GAP),t));
    R(c,0,0,W,34,'#3a1712');R(c,0,32,W,2,'#f2c230');T(c,'HÜRDENHELDEN · 110 M HÜRDEN',16,10,12,'#f2c230');
    const rt=S.mode==='start'?0:S.t-S.tGo;T(c,'ZEIT '+dec(Math.min(rt,ROUND),2),W-16,9,16,'#f4f1ea','Silkscreen','right');
    T(c,'KURBELN = LAUFEN · KNOPF = SPRINGEN',500,12,8,'#c8b0a8','Silkscreen','center');
    if(S.mode==='start'){const st=S.t-S.t0;R(c,320,256,360,50,'#3a1712');T(c,st<1.2?'AUF DIE PLÄTZE ...':'FERTIG ...',500,272,16,'#f4f1ea','Silkscreen','center');}
    else if(S.t-S.tGo<.7&&S.mode==='play'){R(c,380,256,240,50,'#f2c230');T(c,'PENG!',500,268,24,'#3a1712','Silkscreen','center');}}
  else{const L={p:{av:0,i:0},i:0,k:0,x:(t*8.5)%118-4,v:8.5,st:'run',air:-1,ph:t*10.6,down:{},fin:null,pop:null};if(!S.HUR.length)S.HUR=course();
    const nx=S.HUR.find(h=>h>L.x-.6);if(nx!=null){const u=(L.x-(nx-2.2))/3.7;if(u>=0&&u<1)L.air=u;}drawLane(L,196,t);}
  if(S.mode==='lobby')kitJoinDraw(t,{title:'HÜRDENHELDEN',bg:'#1d0c09',panel:'#3a1712',accent:'#f2c230',ink:'#f4f1ea',muted:'#c8b0a8',
    lines:['110 M HÜRDEN AUF DEM DORFSPORTFEST · JEDER LÄUFT IN SEINEM EIGENEN BILD','RAD VORWÄRTS KURBELN = LAUFEN · KNOPF = SPRINGEN, DIE WEITE WÄCHST MIT DEM TEMPO','ZU FRÜH ODER ZU SPÄT GESPRUNGEN = STURZ · WER SCHNELLER KURBELT, GEWINNT'],
    icon:(x,y,i,j)=>{const col=j?PC[i]:'#6a5450';R(c,x-1,y-14,3,22,'#d8d4cc');for(let s=0;s<14;s+=2)R(c,x-7+s,y-20,2,8,(s/2)%2?'#1b1b1e':col);R(c,x-12,y+8,24,2,'#3a3a3a');}});
  if(S.mode==='over'){const rank=S.L.slice().sort((a,b)=>((a.fin??1e9)-(b.fin??1e9))||(b.x-a.x));
    const rows=rank.map((L,k)=>({col:PC[L.i],av:L.p.av,name:(k+1)+'. P'+(L.i+1)+' · '+avName(L.p.av),value:(L.fin!=null?dec(L.fin,2)+' S':Math.floor(L.x)+' M')+' · '+(L.falls?L.falls+'× GESTÜRZT':'FEHLERFREI')}));
    const w=rank[0],ttl=S.L.length<2?(w.fin!=null?'IM ZIEL!':'ZEIT UM!'):'P'+(w.i+1)+' GEWINNT!';
    kitOverDraw(t,{title:ttl,sub:'GEWERTET WIRD DIE ZEIT BIS ZUR ZIELLINIE',bg:'#1d0c09',panel:'#3a1712',accent:'#f2c230',ink:'#f4f1ea',muted:'#c8b0a8',rows,best:S.best!=null?dec(S.best,2)+' S':null},S.overT);}}
if(window.__kh_debug)window.__kh_debug({S});
kitLoop(update,render);
