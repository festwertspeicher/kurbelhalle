Snd.track='tri';
const cv=document.getElementById('g'),c=cv.getContext('2d');c.imageSmoothingEnabled=false;
const inp=new Input(cv,30);setupBar(inp,cv);fitCanvas(cv,document.querySelector('.stage'));
/* Dreipong: Pong im Dreieck. Jede Seite gehört einem Rad (fehlende Spieler übernimmt der Computer).
   Rad = Schläger an der eigenen Seite bewegen. Kurbeltempo beim Treffer = Effet (Kurvenball).
   Knopf = Schmetterschlag (einmal pro Ballwechsel): der nächste eigene Treffer fliegt deutlich schneller.
   Extras in der Mitte treffen: UMKEHR (die anderen lenken verkehrt), MAXI (eigener Schläger größer), DREH (Ball dreht stark) – MINI meiden (eigener Schläger kleiner).
   Jeder hat 5 Leben. Wer keine mehr hat, dessen Seite wird zur Wand. Der Letzte gewinnt. */
const BR=6,LIVES=5,STEP=.012,V0=270,VMAX=520,VSMASH=760,CPU_RATE=2.6,GRAY='#8a8a8a';
const [Acv,a]=mk(W,H),[Tcv,tc]=mk(W,H),[Hcv,hd]=mk(W,H);
const CX=500,CY=300,RR=292,CEN=[CX,CY];
const V=[0,1,2].map(k=>{const an=-Math.PI/2+k*2*Math.PI/3;return[CX+RR*Math.cos(an),CY+RR*Math.sin(an)];});
const SD=[0,1,2].map(k=>{const A=V[k],B=V[(k+1)%3],L=Math.hypot(B[0]-A[0],B[1]-A[1]),d=[(B[0]-A[0])/L,(B[1]-A[1])/L],mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2;let n=[CX-mx,CY-my];const nl=Math.hypot(...n);n=[n[0]/nl,n[1]/nl];return{A,B,L,d,n,mx,my};});
const S={mode:'lobby',t:0,overT:0,pad:[],ball:null,extras:[],pops:[],trail:[],ab:2,shake:0,glitch:0,last:-1,nextX:3,serve:0,out:[],wins:best('tri_wins')};
const label=k=>S.pad[k].human?'P'+(k+1):'CPU';
const colOf=k=>S.pad[k].human?PC[k]:GRAY;
function startGame(list){
  S.pad=[0,1,2].map(k=>{const p=list.find(q=>q.i===k);return{human:!!p,p,av:p?p.av:[9,10,6][k],u:.5,v:0,len:.22,lt:.22,inv:0,lenT:0,lives:LIVES,smash:false,used:false,hits:0,out:false};});
  Object.assign(S,{mode:'play',extras:[],pops:[],trail:[],out:[],last:-1,nextX:4,ab:2});serve(-1);}
function serve(k){const a=k<0?Math.random()*Math.PI*2:Math.atan2(-SD[k].n[1],-SD[k].n[0])+(Math.random()-.5)*.8;   // nach einem Tor zuerst auf die Seite, die den Punkt verloren hat
  S.ball={x:CX,y:CY,vx:Math.cos(a)*V0,vy:Math.sin(a)*V0,w:0};S.trail=[];S.serve=1.2;S.pad.forEach(p=>{p.used=false;p.smash=false;});}
function pop(x,y,txt,col){S.pops.push({x,y,txt,col:col||'#ffffff',l:1.3});}
const alive=()=>S.pad.filter(p=>!p.out);
function update(dt,inn){S.t+=dt;if(inn.press.some(Boolean)||inn.d.some(v=>v))Snd.init();
  if(S.mode==='lobby'){kitJoin(inn,dt,startGame,3);return;}
  if(S.mode==='over'){S.overT+=dt;if(S.overT>1.5&&inn.press.some(Boolean)){S.mode='lobby';kitReset();}return;}
  const b=S.ball,P=S.pad;
  // Schläger
  P.forEach((p,k)=>{if(p.out)return;const s=SD[k];let du=0;
    if(p.human&&!S.auto){du=inn.d[k]*STEP*(p.inv>0?-1:1);p.u=clamp(p.u+du,.1,.9);p.v=lerp(p.v,du/Math.max(dt,1e-3),1-Math.exp(-dt*10));
      if(inn.press[k]){if(!p.used){p.used=true;p.smash=true;Snd.beep(880,.08,'square',.05);pop(s.mx+s.n[0]*90,s.my+s.n[1]*90,label(k)+' HOLT AUS',colOf(k));}else{Snd.beep(200,.08,'square',.04);}}}
    else{let tu=((b.x-s.A[0])*s.d[0]+(b.y-s.A[1])*s.d[1])/s.L;tu=clamp(tu,.12,.88);if(p.inv>0)tu=1-tu;const tv=clamp((tu-p.u)*CPU_RATE,-1.2,1.2);p.v=lerp(p.v,tv,.2);p.u=clamp(p.u+p.v*dt,.1,.9);
      if(!p.used&&Math.random()<dt*.15){p.used=true;p.smash=true;}}
    if(p.inv>0)p.inv-=dt;if(p.lenT>0)p.lenT-=dt;else p.lt=.22;p.len=lerp(p.len,p.lt,.08);});
  if(S.serve>0){S.serve-=dt;fx(dt);return;}
  // Ball
  const sp=Math.hypot(b.vx,b.vy),ca=Math.cos(b.w*dt),sa=Math.sin(b.w*dt);[b.vx,b.vy]=[b.vx*ca-b.vy*sa,b.vx*sa+b.vy*ca];b.w*=.985;
  if(sp>VMAX){const f=Math.max(VMAX/sp,1-dt*.35);b.vx*=f;b.vy*=f;}
  b.x+=b.vx*dt;b.y+=b.vy*dt;
  for(let k=0;k<3;k++){const s=SD[k],sd=(b.x-s.A[0])*s.n[0]+(b.y-s.A[1])*s.n[1],vn=b.vx*s.n[0]+b.vy*s.n[1];
    if(sd<BR+8&&vn<0){const u=((b.x-s.A[0])*s.d[0]+(b.y-s.A[1])*s.d[1])/s.L,p=P[k],corner=u<.07||u>.93;
      if(p.out||corner||Math.abs(u-p.u)<p.len/2+.02){b.vx-=2*vn*s.n[0];b.vy-=2*vn*s.n[1];b.x+=s.n[0]*4;b.y+=s.n[1]*4;
        if(!p.out&&!corner){const v2=Math.hypot(b.vx,b.vy);let f=Math.min(1.06,VMAX/v2);
          if(p.smash){p.smash=false;f=VSMASH/v2;S.shake=8;S.ab=12;pop(s.mx+s.n[0]*70,s.my+s.n[1]*70,'SCHMETTERSCHLAG!',colOf(k));Snd.fx('Tor');}
          b.vx*=f;b.vy*=f;b.w=clamp(-p.v*4.5,-3.2,3.2);S.last=k;p.hits++;
          if(Math.abs(b.w)>1.2){S.ab=Math.max(S.ab,9);pop(s.mx+s.n[0]*60,s.my+s.n[1]*60,'EFFET!',colOf(k));Snd.fx('Spin');}else{S.ab=Math.max(S.ab,5);Snd.fx('Abprall');}}
        else Snd.beep(330,.04,'square',.04);}
      else if(sd<-10){goal(k);return;}}}
  // Extras
  S.nextX-=dt;if(S.nextX<=0&&S.extras.length<2){const kinds=[['UMKEHR',1],['MINI',0],['MAXI',1],['DREH',1]],q=kinds[Math.floor(Math.random()*4)],an=Math.random()*6.28;
    S.extras.push({k:q[0],good:q[1],x:CX+Math.cos(an)*60,y:CY+20+Math.sin(an)*40,vx:Math.cos(an+1)*14,vy:Math.sin(an+1)*14,ph:Math.random()*6});S.nextX=6;}
  S.extras=S.extras.filter(e=>{e.x+=e.vx*dt;e.y+=e.vy*dt;if(Math.hypot(e.x-CX,e.y-CY-20)>90){e.vx*=-1;e.vy*=-1;}
    if(Math.hypot(b.x-e.x,b.y-e.y)<BR+16){const who=S.last;S.ab=12;S.glitch=.2;Snd.fx('Extra');
      if(who<0){pop(e.x,e.y-30,'NIEMAND HAT GESCHOSSEN');return false;}
      if(e.k==='UMKEHR'){P.forEach((q,j)=>{if(j!==who&&!q.out)q.inv=5;});pop(e.x,e.y-30,label(who)+': UMKEHR FÜR DIE ANDEREN',colOf(who));}
      else if(e.k==='MINI'){P[who].lt=.11;P[who].lenT=6;pop(e.x,e.y-30,label(who)+': SCHLÄGER KLEINER',colOf(who));}
      else if(e.k==='MAXI'){P[who].lt=.34;P[who].lenT=6;pop(e.x,e.y-30,label(who)+': SCHLÄGER GRÖSSER',colOf(who));}
      else{b.w=(b.w>=0?1:-1)*3;pop(e.x,e.y-30,'DREHSCHUB',colOf(who));}
      return false;}return true;});
  S.trail.push([b.x,b.y]);if(S.trail.length>34)S.trail.shift();
  S.ab=lerp(S.ab,1+Math.min(2.5,Math.hypot(b.vx,b.vy)/220),.06);fx(dt);}
function fx(dt){S.pops=S.pops.filter(p=>(p.l-=dt)>0);S.shake*=.85;S.glitch-=dt;}
function goal(k){const p=S.pad[k],s=SD[k];p.lives--;S.shake=12;S.glitch=.4;S.ab=14;Snd.fx('Tor');
  if(p.lives<=0){p.out=true;S.out.push(k);pop(s.mx+s.n[0]*80,s.my+s.n[1]*80,label(k)+' IST RAUS!',colOf(k));}else pop(s.mx+s.n[0]*80,s.my+s.n[1]*80,label(k)+' −1',colOf(k));
  const hum=S.pad.filter(q=>q.human&&!q.out).length,al=alive().length;
  // Ende: nur noch einer übrig – oder kein Mensch mehr im Spiel
  if(al<=1||hum===0){S.mode='over';S.overT=0;S.trail=[];const w=S.pad.findIndex(q=>!q.out);if(w>=0&&S.pad[w].human)S.wins=best('tri_wins',best('tri_wins')+1);return;}
  serve(k);}
// ---------- Zeichnen ----------
function icon(e,t){const x=e.x,y=e.y,r=16;ring(a,x,y,r,2,'#ffffff');const sh=Math.sin(t*4+e.ph)>0;
  if(e.k==='UMKEHR'){ln(a,x-8,y-4,x+8,y-4,2,'#ffffff');ln(a,x+8,y-4,x+4,y-8,2,'#ffffff');ln(a,x-8,y+4,x+8,y+4,2,'#ffffff');ln(a,x-8,y+4,x-4,y+8,2,'#ffffff');}
  else if(e.k==='MINI'){R(a,x-3,y-3,6,6,'#ffffff');ln(a,x-10,y,x-6,y,2,'#ffffff');ln(a,x+6,y,x+10,y,2,'#ffffff');}
  else if(e.k==='MAXI'){R(a,x-7,y-2,14,4,'#ffffff');ln(a,x-10,y-6,x-10,y+6,2,'#ffffff');ln(a,x+10,y-6,x+10,y+6,2,'#ffffff');}
  else{disc(a,x-5,y,3,'#ffffff');disc(a,x+5,y,3,'#ffffff');disc(a,x,y-6,3,'#ffffff');}
  T(hd,e.k,x,y+r+4,8,sh?'#ffffff':'#9a9a9a','Silkscreen','center');T(hd,e.good?'ABSCHIESSEN':'MEIDEN',x,y+r+14,8,e.good?'#6a6a6a':'#a85a5a','Silkscreen','center');}
function field(t,demo){const P=S.pad,b=S.ball;a.clearRect(0,0,W,H);hd.clearRect(0,0,W,H);
  T(a,'DREIPONG',CX,CY+30,40,'#1c1c1c','Silkscreen','center');
  for(let k=0;k<3;k++){const s=SD[k],out=P[k]&&P[k].out;for(let u=0;u<=1;u+=.012){const x=s.A[0]+s.d[0]*s.L*u,y=s.A[1]+s.d[1]*s.L*u,corner=u<.07||u>.93;
    R(a,x-1,y-1,corner||out?3:2,corner||out?3:2,corner||out?'#ffffff':(Math.floor(u/.012)%2?'#5a5a5a':'#9a9a9a'));}}
  V.forEach(([x,y])=>{disc(a,x,y,6,'#ffffff');disc(a,x,y,3,'#000000');});
  if(demo)return;
  for(let k=0;k<3;k++){const s=SD[k],p=P[k],col=colOf(k),lx=s.mx-s.n[0]*60,ly=s.my-s.n[1]*60;
    if(!p.out){const o=10,u0=p.u-p.len/2,u1=p.u+p.len/2,x0=s.A[0]+s.d[0]*s.L*u0+s.n[0]*o,y0=s.A[1]+s.d[1]*s.L*u0+s.n[1]*o,x1=s.A[0]+s.d[0]*s.L*u1+s.n[0]*o,y1=s.A[1]+s.d[1]*s.L*u1+s.n[1]*o;
      ln(a,x0,y0,x1,y1,p.smash?9:7,'#ffffff');if(p.smash&&Math.floor(t*8)%2)ln(hd,x0+s.n[0]*12,y0+s.n[1]*12,x1+s.n[0]*12,y1+s.n[1]*12,2,col);
      if(p.inv>0&&Math.floor(t*6)%2){T(hd,'⇄',(x0+x1)/2+s.n[0]*22,(y0+y1)/2+s.n[1]*22-5,12,'#ffffff','Silkscreen','center');}
      for(let u=.08;u<=.92;u+=.024){const x=s.A[0]+s.d[0]*s.L*u-s.n[0]*5,y=s.A[1]+s.d[1]*s.L*u-s.n[1]*5;R(hd,x-1,y-1,3,3,col);}}
    R(hd,lx-24,ly-34,48,56,p.out?'#3a3a3a':col);R(hd,lx-21,ly-31,42,50,'#000000');avatar(hd,lx-16,ly-31,p.av,2);if(p.out){hd.globalAlpha=.6;R(hd,lx-21,ly-31,42,50,'#000000');hd.globalAlpha=1;T(hd,'RAUS',lx,ly-8,10,'#ffffff','Silkscreen','center');}
    T(hd,label(k),lx,ly+24,10,col,'Silkscreen','center');for(let i=0;i<LIVES;i++)R(hd,lx-24+i*10,ly+38,7,7,i<p.lives?col:'#2a2a2a');
    if(!p.out){crank(hd,lx+38,ly-24,t*p.v*10,col);R(hd,lx+30,ly-6,16,8,p.used?'#2a2a2a':col);T(hd,'S',lx+38,ly-6,8,p.used?'#5a5a5a':'#000000','Silkscreen','center');}}
  S.extras.forEach(e=>icon(e,t));
  S.trail.forEach(([x,y],i)=>{const g=Math.round(40+200*i/S.trail.length);R(a,x-2,y-2,4,4,`rgb(${g},${g},${g})`);});
  if(!(S.serve>0&&Math.floor(t*6)%2===0)){disc(a,b.x,b.y,BR,'#ffffff');if(Math.abs(b.w)>.6){const an=t*b.w*3;ln(a,b.x,b.y,b.x+Math.cos(an)*5,b.y+Math.sin(an)*5,2,'#000000');}}
  if(S.serve>0)T(hd,'AUFSCHLAG',CX,CY-60,12,'#ffffff','Silkscreen','center');
  S.pops.forEach(p=>{hd.globalAlpha=Math.min(1,p.l*2);T(hd,p.txt,p.x,p.y-(1.3-p.l)*20,12,p.col,'Silkscreen','center');hd.globalAlpha=1;});
  T(hd,'EFFET '+(b.w>=0?'+':'')+dec(b.w,1),20,H-30,10,'#9a9a9a');T(hd,'TEMPO '+Math.round(Math.hypot(b.vx,b.vy)),20,H-16,10,'#9a9a9a');
  T(hd,'DREIPONG',20,16,12,'#ffffff');T(hd,'RAD = SCHLÄGER · TEMPO BEIM TREFFER = EFFET · KNOPF = SCHMETTERSCHLAG',W-20,16,8,'#6a6a6a','Silkscreen','right');}
// Schwarz-Weiß mit Farbsaum: rot/grün/blau leicht verschoben, Scanlines, Rauschen, Vignette
function composite(){R(c,0,0,W,H,'#000000');const sx=(Math.random()-.5)*S.shake,sy=(Math.random()-.5)*S.shake,dd=Math.round(S.ab);
  c.globalCompositeOperation='lighter';
  const comp=(src,d)=>[['#ff0000',-d,0],['#00ff00',0,0],['#0000ff',d,Math.round(d*.4)]].forEach(([col,dx,dy])=>{tc.globalCompositeOperation='source-over';tc.fillStyle='#000000';tc.fillRect(0,0,W,H);tc.drawImage(src,0,0);tc.globalCompositeOperation='multiply';tc.fillStyle=col;tc.fillRect(0,0,W,H);tc.globalCompositeOperation='source-over';c.drawImage(Tcv,dx+sx,dy+sy);});
  comp(Acv,dd);comp(Hcv,1);
  c.globalAlpha=.45;c.filter='blur(6px)';c.drawImage(Acv,sx,sy);c.filter='none';c.globalAlpha=1;c.globalCompositeOperation='source-over';
  if(S.glitch>0)for(let k=0;k<6;k++){const y=Math.floor(Math.random()*H),h=4+Math.floor(Math.random()*18),o=Math.round((Math.random()-.5)*40);c.drawImage(cv,0,y,W,h,o,y,W,h);}
  c.globalAlpha=.22;for(let y=0;y<H;y+=3)R(c,0,y,W,1,'#000000');c.globalAlpha=1;
  c.globalAlpha=.08;for(let k=0;k<260;k++)R(c,Math.random()*W,Math.random()*H,1,1,'#ffffff');c.globalAlpha=1;
  const g=c.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.95);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.75)');c.fillStyle=g;c.fillRect(0,0,W,H);}
function render(){const t=S.t;
  if(S.mode==='lobby'){field(t,true);composite();
    kitJoinDraw(t,{title:'DREIPONG',bg:'#000000',panel:'#161616',accent:'#ffffff',ink:'#f0f0f0',muted:'#9a9a9a',
      lines:['PONG IM DREIECK: JEDER VERTEIDIGT SEINE SEITE. FEHLENDE SPIELER ÜBERNIMMT DER COMPUTER.','RAD = SCHLÄGER · SCHNELL KURBELN BEIM TREFFER = EFFET (KURVENBALL) · KNOPF = SCHMETTERSCHLAG (1× PRO BALLWECHSEL)','EXTRAS ABSCHIESSEN: UMKEHR, MAXI, DREH · MINI MEIDEN · 5 LEBEN · WER ÜBRIG BLEIBT, GEWINNT'],
      icon:(x,y,i,j,tt)=>{ln(c,x-16,y+6,x+16,y+6,5,j?PC[i]:'#5a5a5a');disc(c,x+Math.sin(tt*3+i)*10,y-8,4,'#ffffff');}});return;}
  field(t,false);composite();
  if(S.mode==='over'){const order=[...S.out].reverse(),rest=[0,1,2].filter(k=>!S.out.includes(k)),rank=[...rest,...order];
    const rows=rank.map((k,n)=>{const p=S.pad[k];return{col:colOf(k),av:p.av,name:(n+1)+'. '+(p.human?'P'+(k+1)+' · '+avName(p.av):'COMPUTER'),value:(p.out?'RAUS':p.lives+' LEBEN ÜBRIG')+' · '+p.hits+' TREFFER'};});
    const w=S.pad[rank[0]],ttl=w.human?'P'+(rank[0]+1)+' GEWINNT!':S.pad.some(p=>p.human&&!p.out)?'GEWONNEN!':'DER COMPUTER GEWINNT';
    kitOverDraw(t,{title:ttl,sub:'WER ZULETZT NOCH LEBEN HAT, GEWINNT',bg:'#000000',panel:'#161616',accent:'#ffffff',ink:'#f0f0f0',muted:'#9a9a9a',rows,best:S.wins?S.wins+' SIEGE AN DIESEM AUTOMATEN':null},S.overT);}}
S.ball={x:CX,y:CY,vx:0,vy:0,w:0};
if(window.__kh_debug)window.__kh_debug({S,SD});
kitLoop(update,render);
