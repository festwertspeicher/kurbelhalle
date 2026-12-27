Snd.track='heli';
const HELI=[
"...........mmmm...........",
"t.........cccccccc........",
"tt......cccccccggggg......",
"ttt...cccccccccggwggg.....",
"ttttcccccxccccccggggggc...",
"..ttcccxxxcccccccccccccc..",
"....ccccxcccddddddddcccc..",
".....ccccccccccccccccccc..",
".......cccccccccccccccc...",
"..........k........k......",
"........kkkkkkkkkkkkkkkk..",
];
const FIR=["....s....","...gsg...","..ggggg..","...sgs...","..gsgsg..",".ggggggg.","..sgggs..",".gsgggsg.","ggggggggg","....b....","....b...."];
const COLS=[[RED,'#9e2f26'],[YEL,'#b88a16'],[BLU,'#24589c'],[GRN,'#22703a']];
const HOVER=60,G=360,KEYRATE=95;
const cv=document.getElementById('g'),c=cv.getContext('2d');c.imageSmoothingEnabled=false;
const inp=new Input(cv,KEYRATE);setupBar(inp,cv);fitCanvas(cv,document.querySelector('.stage'));
const hsh=n=>{n=Math.floor(n);return(((n*9301+49297)%233280)+233280)%233280/233280;};
// Schwierigkeit wächst mit der Strecke ab Levelstart (LX0): erst ein flaches, breites Tal,
// dann immer stärkere und schnellere Wechsel, steilere Hänge und ein engeres Tal.
let LX0=1e9;
const lv=x=>x-LX0,ramp=x=>clamp(lv(x)/6000,0,1),diff=x=>clamp((lv(x)-4000)/32000,0,1.6);
const W_={
  gap(x){const a=ramp(x),d=diff(x),v=280+a*((40+50*d)*Math.sin(x*.0042)+(15+35*d)*Math.sin(x*.011+1)+30*d*Math.sin(x*.024+2)),h=this.half(x);return clamp(v,h+46,H-74-h);},
  half(x){const a=ramp(x),d=diff(x);return Math.max(78,150-a*(15+45*d)-a*12*Math.sin(x*.003));},
  jag(x){return 3*Math.sin(x*.07)+2*Math.sin(x*.19+1)+1.5*Math.sin(x*.41);},
  ceil(x){return this.gap(x)-this.half(x)+this.jag(x);},
  floor(x){return this.gap(x)+this.half(x)+this.jag(x+999)*.6;},
};
// obstacles, generated lazily
const OB=[];let obSeed=1;
function genOb(){const r=rng(obSeed++*7919+13);let x=OB.length?OB[OB.length-1].x:LX0+500;const d=diff(x);if(OB.length)x+=lerp(760,300,d/1.6)+r()*120;
  const k=r(),fl=W_.gap(x)+W_.half(x),ce=W_.gap(x)-W_.half(x),room=fl-ce;
  const dd=diff(x);if(dd<.25&&k>=.38){OB.push({t:'spire',x,h:clamp(50+r()*30,40,room-110)});return;}   // am Anfang nur kleine Felsnadeln
  if(k<.38)OB.push({t:'spire',x,h:clamp(60+dd*30+r()*50,50,room-95)});
  else if(k<.7)OB.push({t:'cable',x,sag:clamp(70+r()*50,40,room-130),ph:r()});
  else{const e=clamp(dd/.8,0,1);OB.push({t:'mast',x,h:clamp(lerp(55,95,e)+r()*lerp(12,25,e),45,room-lerp(160,95,e))});}}
function obsNear(x0,x1){if(LX0>1e8)return[];while(!OB.length||OB[OB.length-1].x<x1+600)genOb();return OB.filter(o=>o.x>x0-340&&o.x<x1+40);}
const cableY=(o,x)=>{const u=(x-o.x)/260,y0=W_.ceil(o.x)-6,y1=W_.ceil(o.x+260)-6;return lerp(y0,y1,u)+o.sag*Math.sin(Math.PI*u);};
const wireY=(o,x)=>{const fl=W_.floor(o.x)+2,top=fl-o.h,u=(x-o.x)/300;return top+8+36*Math.sin(Math.PI*u);};
// hikers
const hikers=[];let hikSeed=3;
function hikersNear(x0,x1){while(!hikers.length||hikers[hikers.length-1].x<x1+600){const r=rng(hikSeed++*104729);const x=(hikers.length?hikers[hikers.length-1].x:300)+1000+r()*900;hikers.push({x,saved:false,up:0});}return hikers.filter(h=>h.x>x0-60&&h.x<x1+60);}
// background
const sky=mk(W,H),L1=mk(2000,300),L2=mk(2000,300),L3=mk(2000,200);
(function(){const s=sky[1],r=rng(19);const cl=['#68b0ea','#74b7ec','#80bfee','#8dc6f0','#9acdf2','#a8d4f4','#b6dbf6','#c4e2f8','#d2e9fa','#dceff9'];
  cl.forEach((col,i)=>{const y=i*44;R(s,0,y,W,44,col);if(i>0)for(let x=0;x<W;x+=4)R(s,x+((x/4)%2?2:0),y,2,2,cl[i-1]);});R(s,0,440,W,122,'#dceff9');
  s.globalAlpha=.25;disc(s,790,96,70,'#ffffff');s.globalAlpha=.5;disc(s,790,96,44,'#fff8e0');s.globalAlpha=1;disc(s,790,96,28,'#fffbea');
  const ridge=(c2,hf,base,o)=>{let prev=hf(0);for(let x=0;x<2000;x+=2){const h=hf(x),top=base-h,sl=h-prev;prev=h;R(c2,x,top,2,300-top,sl>=0?o.light:o.dark);const sn=Math.max(0,h-o.snowAt);if(sn>0)R(c2,x,top,2,Math.min(sn*.6+3,40),sl>=0?'#f2f8fe':'#cfe2f4');}};
  ridge(L1[1],x=>150+70*Math.abs(Math.sin(x*.004))+40*Math.abs(Math.sin(x*.011+1))+12*Math.sin(x*.05),300,{light:'#b2d0f2',dark:'#9cc0ea',snowAt:170});
  ridge(L2[1],x=>110+55*Math.abs(Math.sin(x*.006+2))+30*Math.abs(Math.sin(x*.017))+8*Math.sin(x*.07),300,{light:'#8fb4e0',dark:'#79a2d4',snowAt:140});
  const c3=L3[1];for(let x=0;x<2000;x+=2){const h=40+18*Math.sin(x*.012)+10*Math.sin(x*.031);R(c3,x,200-h,2,h,'#6f94b4');}
  for(let x=0;x<2000;x+=9){const h=40+18*Math.sin(x*.012)+10*Math.sin(x*.031),th=14+hsh(x)*16;for(let j=0;j<th;j+=2){const w=Math.max(1,Math.round((j/th)*7));R(c3,x+4-w,200-h-th+j,w*2,2,'#5e84a6');}R(c3,x+3,200-h-th,2,2,'#e8f2f6');}})();
const flakes=Array.from({length:110},(_,i)=>[Math.random()*W,Math.random()*H,1+Math.floor(Math.random()*2),.5+Math.random()]);
function par(cvs,f,y,h,cam){const off=((Math.round(cam*f)%2000)+2000)%2000,w1=Math.min(W,2000-off);c.drawImage(cvs,off,0,w1,h,0,y,w1,h);if(w1<W)c.drawImage(cvs,0,0,W-w1,h,w1,y,W-w1,h);}
function drawWorld(cam,t){
  c.drawImage(sky[0],0,0);
  [[120,140,1],[560,90,1.3],[900,170,.8]].forEach(([x0,y0,s2],k)=>{const x=((x0-cam*.05-t*(6+k*3))%1300+1300)%1300-150;c.globalAlpha=.85;[[0,0,16],[20,-7,20],[44,0,16],[22,6,14]].forEach(([dx,dy,rr])=>disc(c,x+dx*s2,y0+dy*s2,Math.round(rr*s2),'#ffffff'));c.globalAlpha=1;});
  par(L1[0],.08,110,300,cam);par(L2[0],.18,170,300,cam);par(L3[0],.32,300,200,cam);c.globalAlpha=.28;R(c,0,330,W,232,'#d6eafa');c.globalAlpha=1;
  for(let sx=0;sx<W;sx+=2){const wx=cam+sx,cy=Math.round(W_.ceil(wx)),fy=Math.round(W_.floor(wx));
    R(c,sx,0,2,cy,'#3b414b');R(c,sx,cy-26,2,26,'#4a515d');R(c,sx,cy-10,2,10,'#5d6674');R(c,sx,cy-3,2,3,'#768090');
    for(let k=1;k<6;k++){const yy=cy-12-k*20+Math.round(5*Math.sin(wx*.013+k*2.1));if(yy>0)R(c,sx,yy,2,2,k%2?'#535a66':'#30353d');}
    const h1=hsh(wx/2);if(h1>.9){const L=3+Math.round((h1-.9)*90);for(let j=0;j<L;j+=2)R(c,sx,cy+j,2,2,j>L-3?'#ffffff':'#cfe6f5');}
    const sn=6+Math.round(3*Math.sin(wx*.02));R(c,sx,fy,2,H-fy,'#4c535e');R(c,sx,fy,2,sn,'#f4f8fb');R(c,sx,fy+sn,2,2,'#c4d4e2');
    for(let k=1;k<8;k++){const yy=fy+sn+8+k*20+Math.round(5*Math.sin(wx*.012+k*1.7));R(c,sx,yy,2,2,k%2?'#5f6774':'#363c45');}}
  for(let b=Math.floor(cam/38);b<(cam+W)/38+1;b++){const h=hsh(b*5+1);if(h<.5)continue;const sx=Math.round(b*38+h*20-cam),fy=W_.floor(b*38+h*20);spr(c,FIR,{g:'#24493a',s:'#eef5f8',b:'#4a3a2a'},sx-4.5*(h>.85?3:2),fy+4-11*(h>.85?3:2),h>.85?3:2);}
  obsNear(cam,cam+W).forEach(o=>{const sx=o.x-cam;
    if(o.t==='spire'){const fy=W_.floor(o.x)+2,HH=o.h;for(let j=0;j<HH;j+=2){const w=Math.round(38*(1-j/HH)**.9)+2,l=Math.round(sx-w/2);R(c,l,fy-j,w,2,'#4a5260');R(c,l,fy-j,Math.ceil(w*.4),2,'#6a7484');R(c,l+w-Math.ceil(w*.25),fy-j,Math.ceil(w*.25),2,'#323844');if(j>HH-16||(j%22<3&&j>20))R(c,l+1,fy-j,Math.max(2,w-2),2,'#f4f8fb');}}
    else if(o.t==='mast'){const fy=W_.floor(o.x)+2,HH=o.h,top=fy-HH;for(const sg of[-1,1]){const x0=sx+18*sg,y0=top+6,ex=x0+sg*300,ey=W_.floor(cam+ex)+60;for(let d=0;d<=300;d+=2){const u=d/300,xx=x0+sg*d,yy=Math.round(lerp(y0,ey,u)+20*Math.sin(Math.PI*u));if(yy>=W_.floor(cam+xx))break;R(c,xx,yy,2,1,'#2e3a4c');}}for(let y=top;y<fy;y+=2){const u=(y-top)/HH,hw=Math.round(5+9*u),band=Math.floor((y-top)/14)%2;R(c,sx-hw-1,y,3,2,band?'#f4f4f0':'#e8402a');R(c,sx+hw-2,y,3,2,band?'#f4f4f0':'#e8402a');}for(let y=top+6;y<fy-6;y+=14){const u=(y-top)/HH,hw=4+9*u,hw2=4+9*((y+14-top)/HH);ln(c,sx-hw,y,sx+hw2,y+14,2,'#8a2a20');ln(c,sx+hw,y,sx-hw2,y+14,2,'#8a2a20');}R(c,sx-20,top,40,3,'#e8402a');[-18,18].forEach(dx=>R(c,sx+dx-1,top+3,3,5,'#e8e8f0'));R(c,sx-2,top-8,4,6,'#e8402a');if(Math.floor(t*2)%2){c.globalAlpha=.5;disc(c,sx,top-10,7,'#ff5a4a');c.globalAlpha=1;disc(c,sx,top-10,3,'#ffd0c8');}}
    else{const cam0=cam,SAG=o.sag;{const y0=W_.ceil(o.x)-6,y1=W_.ceil(o.x+260)-6;for(const [xx,yy] of[[sx,y0],[sx+260,y1]]){R(c,xx-10,yy-14,20,12,'#5a5f66');disc(c,xx,yy-2,5,'#2a2a2a');}for(let x=0;x<=260;x+=2){const u=x/260,yy=Math.round(lerp(y0,y1,u)+SAG*Math.sin(Math.PI*u));R(c,sx+x,yy,2,1,'#2e3a4c');}const g=gondola(o,t),gx=g.x-cam0,gy=g.y;R(c,gx,gy-16,1,16,'#2e3a4c');R(c,gx-16,gy,32,24,'#e8402a');R(c,gx-16,gy,32,3,'#ff8a6a');R(c,gx-13,gy+5,26,9,'#bfe4f8');R(c,gx-1,gy+5,2,9,'#e8402a');R(c,gx-16,gy+21,32,3,'#9a2018');R(c,gx-8,gy-6,16,4,'#3a3a3a');}}});

}
const gondola=(o,t)=>{const u=((t*.18+o.ph)%1),x=o.x+u*260;return{x,y:cableY(o,x)+16};};
function drawHeli(x,y,col,dk,rpm,t,ang,alpha){c.globalAlpha=alpha;
  rspr(c,HELI,{m:'#3a3a3a',t:col,c:col,g:'#9fd4f2',w:'#ffffff',x:'#ffffff',d:dk,k:'#2a2a2a'},x,y,ang,3,1);
  const ph=t*rpm*.05,ca=Math.cos(ang),sa=Math.sin(ang),hx=x+sa*18,hy=y-ca*18;c.globalAlpha=alpha*.28;R(c,hx-50,hy-1,100,3,'#2a2a2a');c.globalAlpha=alpha;
  const wr=Math.round(48*Math.abs(Math.cos(ph)));R(c,hx-wr,hy-1,wr*2,2,'#1f1f1f');R(c,hx-2,hy-1,4,4,'#2a2a2a');
  const tx=x-ca*37,ty=y-sa*37-9,tr=Math.round(6*Math.abs(Math.sin(ph*1.7)))+1;c.globalAlpha=alpha*.35;disc(c,tx,ty,6,'#2a2a2a');c.globalAlpha=alpha;R(c,tx-1,ty-tr,2,tr*2,'#1f1f1f');c.globalAlpha=1;}
// hit test
function hits(x,y,t){const pts=[[x-16,y-8],[x+6,y-10],[x+26,y-4],[x-14,y+12],[x+8,y+13],[x+24,y+10],[x-30,y-2]];
  for(const [px,py] of pts){if(py<W_.ceil(px)+2||py>W_.floor(px)-1)return true;}
  for(const o of obsNear(x-80,x+80)){
    if(o.t==='spire'){for(const [px,py] of pts){const dx=Math.abs(px-o.x),fy=W_.floor(o.x)+2;if(dx<19&&py>fy-o.h*(1-dx/19))return true;}}
    else if(o.t==='mast'){const fy=W_.floor(o.x)+2,top=fy-o.h;for(const [px,py] of pts){if(Math.abs(px-o.x)<5+9*clamp((py-top)/o.h,0,1)+2&&py>top-10)return true;}}
    else{
      const g=gondola(o,t);for(const [px,py] of pts)if(px>g.x-17&&px<g.x+17&&py>g.y-2&&py<g.y+25)return true;}}
  return false;}
// state
const S={mode:'lobby',t:0,cam:0,sp:150,lobbyT:0,players:[0,1,2,3].map(i=>({i,joined:false,av:[0,4,1,2][i],avAcc:0,y:280,vy:0,spd:0,state:'fly',timer:0,lives:3,score:0,saved:0,inv:0,winch:0})),parts:[],pops:[],best:best('bergwacht'),overT:0};
function startGame(){S.mode='warm';S.cam=0;S.sp=110;S.t0=S.t;LX0=1e9;OB.length=0;obSeed=1;S.count=0;
  const act=S.players.filter(p=>p.joined);act.forEach((p,k)=>{p.hx=200+k*96;p.y=W_.gap(p.hx);p.vy=0;p.spd=HOVER;p.state='fly';p.lives=3;p.score=0;p.saved=0;p.inv=0;p.ready=0;p.wspd=0;});Snd.fx('Einsteigen');}
const BAND=[.6,1.6];   // mittlere Drehzahl: Anteil der Schwebe-Drehzahl
// Nur für den Countdown-Start: geglättete Drehzahl (wspd), damit kurze Schwankungen nicht zählen
function inBand(p){const v=p.wspd??p.spd;return v>=HOVER*BAND[0]&&v<=HOVER*BAND[1];}
function pop(x,y,txt,col){S.pops.push({x,y,txt,col,l:1.4});}
function update(dt,inn){S.t+=dt;
  if(inn.press.some(Boolean)||inn.d.some(v=>v))Snd.init();
  if(S.mode==='lobby'){S.cam+=120*dt;
    S.players.forEach((p,i)=>{if(inn.press[i]){if(!p.joined){p.joined=true;p.ok=false;Snd.fx('Einsteigen');}else if(!p.ok){p.ok=true;Snd.beep(780,.12,'square',.05);Snd.beep(1170,.12,'square',.04);}}
      if(p.joined&&!p.ok){p.avAcc+=inn.d[i];while(Math.abs(p.avAcc)>=10){p.av+=Math.sign(p.avAcc);p.avAcc-=10*Math.sign(p.avAcc);Snd.beep(900,.03,'square',.03);}}});
    {const js=S.players.filter(p=>p.joined);if(js.length&&js.every(p=>p.ok)){S.lobbyT-=dt;if(S.lobbyT<=0)startGame();}else S.lobbyT=3;}
    return;}
  if(S.mode==='over'){S.overT+=dt;S.cam+=60*dt;if(S.overT>1.5&&inn.press.some(Boolean)){S.mode='lobby';S.players.forEach(p=>{p.joined=false;});}return;}
  const act=S.players.filter(p=>p.joined),pre=S.mode==='warm'||S.mode==='count';
  if(S.mode==='warm'){act.forEach(p=>{p.ready=inBand(p)?Math.min(1.2,p.ready+dt):Math.max(0,p.ready-dt*.4);});if(act.every(p=>p.ready>=1.2)){S.mode='count';S.count=3;Snd.fx('Start');}}
  else if(S.mode==='count'){S.count-=dt;if(S.count<=0){S.mode='play';LX0=S.cam+W*.6;OB.length=0;obSeed=1;S.t0=S.t;act.forEach(p=>p.inv=2.5);Snd.fx('Rekord');}}
  S.sp=pre?110:lerp(115,230,diff(S.cam+300)/1.6);S.cam+=S.sp*dt;
  act.forEach(p=>{const i=p.i,wx=S.cam+p.hx;const raw=Math.abs(inn.d[i])/dt;p.spd=lerp(p.spd,raw,1-Math.exp(-dt*7));p.wspd=lerp(p.wspd??HOVER,raw,1-Math.exp(-dt*2));
    if(p.state==='fly'){const lift=G*Math.min(2.2,p.spd/HOVER);p.vy+=(G-lift)*dt;p.vy-=p.vy*.9*dt;p.vy=clamp(p.vy,-300,300);p.y+=p.vy*dt;
      if(pre){const gy=W_.gap(wx);if(p.y<gy-110){p.y=gy-110;p.vy=Math.max(0,p.vy);}if(p.y>gy+105){p.y=gy+105;p.vy=Math.min(0,p.vy);}return;}
      p.score+=S.sp*dt/10;
      if(p.inv>0)p.inv-=dt;else if(hits(wx,p.y,S.t)){p.state='crash';p.timer=0;p.lives--;S.shake=8;Snd.fx('Absturz');for(let k=0;k<24;k++)S.parts.push({x:wx,y:p.y,vx:(Math.random()-.5)*260,vy:-Math.random()*200,l:.8+Math.random()*.6,c:k%3?'#f2a21c':'#8a8f98'});pop(p.hx,p.y-40,'ABSTURZ',RED);}
}
    else if(p.state==='crash'){p.timer+=dt;p.vy+=G*1.4*dt;p.y=Math.min(p.y+p.vy*dt,W_.floor(wx)-10);if(p.timer>1.6){if(p.lives>0){p.state='fly';p.y=W_.gap(wx)-20;p.vy=-40;p.inv=2.2;p.spd=HOVER;}else p.state='out';}}});
  S.parts=S.parts.filter(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=300*dt;q.l-=dt;return q.l>0;});S.pops=S.pops.filter(q=>(q.l-=dt)>0);S.shake=(S.shake||0)*.88;
  if(act.length&&act.every(p=>p.state==='out')){S.mode='over';S.overT=0;const top=Math.max(...act.map(p=>Math.floor(p.score))),old=S.best;S.best=best('bergwacht',top);if(top>old&&old>0)Snd.fx('Rekord');else Snd.beep(220,.4,'triangle',.1);}
}
function hudPlayer(p,x,y){const col=COLS[p.i][0];R(c,x,y,230,46,'#1b2534');R(c,x,y,230,2,col);R(c,x+6,y+6,34,34,'#0f1520');avatar(c,x+7,y+6,p.av,2);
  crank(c,x+54,y+23,S.t*p.spd*.08,col);T(c,'P'+(p.i+1),x+68,y+6,10,col);for(let k=0;k<3;k++)R(c,x+96+k*10,y+7,7,7,k<p.lives?col:'#2a3446');
  T(c,String(Math.floor(p.score)),x+222,y+6,10,'#f4f8fb','Silkscreen','right');
  const segs=12,on=Math.round(segs*clamp(p.spd/(HOVER*2),0,1));for(let k=0;k<segs;k++){R(c,x+68+k*13,y+26,11,10,k<on?(k>=6?'#f2c230':col):'#2a3446');}R(c,x+68+6*13-2,y+22,2,18,'#f4f8fb');
  if(p.state==='out'){R(c,x,y,230,46,'#0f1520cc');T(c,'RAUS · '+Math.floor(p.score)+' M',x+115,y+18,10,'#9fb0c8','Silkscreen','center');}}
function render(){const t=S.t,sh=S.shake||0;c.save();if(sh>.3)c.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);
  drawWorld(S.cam,t);
  if(S.mode!=='lobby'&&S.mode!=='over'){S.players.filter(p=>p.joined&&p.state!=='out').forEach(p=>{const wx=S.cam+p.hx,fy=W_.floor(wx),gd=fy-p.y;
      if(gd<200&&p.state==='fly'){c.globalAlpha=clamp(.5-gd/400,.05,.4);R(c,p.hx-24*(1-gd/400),fy+1,48*(1-gd/400),3,'#3a4a5a');c.globalAlpha=1;}
      if(gd<110&&p.state==='fly')for(let k=0;k<12;k++){const ph=(t*2+k*.37)%1,dx=(k%2?1:-1)*(10+ph*60);R(c,p.hx+dx,fy-2-ph*18*(1-ph)*4,2,2,'#ffffff');}
      const ang=p.state==='crash'?p.timer*5:clamp(p.vy*.0035,-.22,.22)+.06,al=p.inv>0?(Math.floor(t*10)%2?1:.3):1;
      if(p.state==='crash')for(let k=0;k<6;k++){c.globalAlpha=.5;disc(c,p.hx-k*9,p.y-k*6-p.timer*20,3+k,'#8a8f98');c.globalAlpha=1;}
      drawHeli(p.hx,p.y,COLS[p.i][0],COLS[p.i][1],120+p.spd*4,t,ang,al);});
    S.parts.forEach(q=>R(c,q.x-S.cam-2,q.y-2,4,4,q.c));S.pops.forEach(q=>T(c,q.txt,q.x,q.y-(1.4-q.l)*30,12,q.col,'Silkscreen','center'));}
  for(const f of flakes){const x=((f[0]-t*40*f[3]-S.cam*.1*f[3])%W+W)%W,y=((f[1]+t*30*f[3])%H+H)%H;R(c,x,y,f[2],f[2],'#ffffff');}
  c.restore();
  R(c,0,0,W,34,'#1b2534');R(c,0,32,W,2,'#e84a3c');R(c,12,7,20,20,'#e84a3c');R(c,19,10,6,14,'#ffffff');R(c,15,14,14,6,'#ffffff');T(c,'GIPFELRETTER',40,6,14,'#f4f8fb');T(c,'DURCHS TAL',40,21,8,'#9fb0c8');
  T(c,'REKORD '+S.best+' M',W-16,6,10,'#9fb0c8','Silkscreen','right');
  if(S.mode==='play'){T(c,Math.max(0,Math.floor(lv(S.cam)/10))+' M',W-16,18,12,'#f2c230','Silkscreen','right');const lvl=1+Math.floor(diff(S.cam+300)*5);T(c,'STUFE '+lvl,W-120,18,10,'#9fb0c8','Silkscreen','right');}
  if(S.mode!=='lobby'&&S.mode!=='over')S.players.filter(p=>p.joined).forEach((p,k)=>hudPlayer(p,16+k*242,H-56));
  if(S.mode==='warm'){R(c,250,60,500,70,'#1b2534e6');R(c,250,60,500,2,'#f2c230');T(c,'ALLE AUF MITTLERE DREHZAHL!',500,72,16,'#f2c230','Silkscreen','center');T(c,'GLEICHMÄSSIG KURBELN, BIS JEDER ZEIGER IM GRÜNEN BEREICH BLEIBT',500,98,8,'#9fb0c8','Silkscreen','center');
    S.players.filter(p=>p.joined).forEach(p=>{const x=p.hx,y=p.y-52,w=70;R(c,x-w/2,y,w,10,'#1b2534');R(c,x-w/2+w*(BAND[0]/2),y,w*((BAND[1]-BAND[0])/2),10,'#2f7a3a');const m=clamp((p.wspd??p.spd)/(HOVER*2),0,1);R(c,x-w/2+m*w-1,y-3,3,16,'#ffffff');
      R(c,x-w/2,y+12,Math.round(w*p.ready/1.2),3,COLS[p.i][0]);if(p.ready>=1.2)T(c,'BEREIT',x,y-14,8,'#7fd17f','Silkscreen','center');});}
  if(S.mode==='count'){R(c,400,70,200,80,'#1b2534e6');T(c,String(Math.max(1,Math.ceil(S.count))),500,84,40,'#f2c230','Silkscreen','center');T(c,'DREHZAHL HALTEN!',500,132,8,'#9fb0c8','Silkscreen','center');}
  if(S.mode==='lobby')lobby(t);
  if(S.mode==='over')over(t);}
function lobby(t){c.globalAlpha=.72;R(c,0,34,W,H-34,'#0f1520');c.globalAlpha=1;
  T(c,'GIPFELRETTER',500,62,40,'#f4f8fb','Silkscreen','center');T(c,'KURBELN = ROTOR HOCH = STEIGEN · NICHT KURBELN = SINKEN',500,110,10,'#9fb0c8','Silkscreen','center');T(c,'ZIEL: NICHT ABSTÜRZEN · FELS, MASTEN, GONDELN SIND GEFÄHRLICH · SEILE NICHT',500,126,10,'#9fb0c8','Silkscreen','center');T(c,'ERST ALLE AUF MITTLERE DREHZAHL, DANN COUNTDOWN · DAS TAL WIRD IMMER WILDER',500,142,8,'#f2c230','Silkscreen','center');
  S.players.forEach((p,i)=>{const x=Math.round(500+(i-1.5)*240),col=COLS[i][0];R(c,x-100,160,200,240,'#1b2534');R(c,x-100,160,200,3,p.joined?col:'#3a4658');
    drawHeli(x,206,p.joined?col:'#5a6270',p.joined?COLS[i][1]:'#3a4050',p.joined?300:0,t,.04,1);T(c,'RAD '+(i+1),x,240,12,col,'Silkscreen','center');
    if(p.joined){R(c,x-30,262,60,64,'#0f1520');avatar(c,x-24,264,p.av,3);T(c,AV[((p.av%AV.length)+AV.length)%AV.length].n,x,334,10,'#f4f8fb','Silkscreen','center');if(p.ok){T(c,'BESTÄTIGT',x,352,10,col,'Silkscreen','center');T(c,'WARTE AUF DIE ANDEREN',x,368,8,'#9fb0c8','Silkscreen','center');}else{T(c,'RAD DREHEN = FIGUR',x,352,8,'#9fb0c8','Silkscreen','center');T(c,'KNOPF = BESTÄTIGEN',x,368,8,col,'Silkscreen','center');}}
    else if(Math.floor(t*2)%2){T(c,'KNOPF '+(i+1),x,290,14,'#f4f8fb','Silkscreen','center');T(c,'ZUM EINSTEIGEN',x,312,10,'#9fb0c8','Silkscreen','center');}});
  const n=S.players.filter(p=>p.joined).length;R(c,280,420,440,40,'#1b2534');T(c,n?(S.players.filter(p=>p.joined).every(p=>p.ok)?n+' SPIELER · START IN '+Math.max(1,Math.ceil(S.lobbyT)):'KNOPF NOCHMAL = FIGUR BESTÄTIGEN'):'KNOPF DRÜCKEN ZUM EINSTEIGEN',500,433,14,'#f2c230','Silkscreen','center');
  T(c,'TASTATUR: Q / W / E / R HALTEN = KURBELN · 1 / 2 / 3 / 4 = KNOPF · TOUCH: IN DER DRITTEL-SPALTE ZIEHEN / TIPPEN',500,486,8,'#9fb0c8','Silkscreen','center');}
function over(t){c.globalAlpha=.75;R(c,0,34,W,H-34,'#0f1520');c.globalAlpha=1;T(c,'EINSATZ BEENDET',500,90,32,'#f4f8fb','Silkscreen','center');
  const act=S.players.filter(p=>p.joined).sort((a,b)=>b.score-a.score);
  const sp=act.length>3?64:84,rh=sp-14;act.forEach((p,k)=>{const y=(act.length>3?140:160)+k*sp,col=COLS[p.i][0];R(c,260,y,480,rh,'#1b2534');R(c,260,y,4,rh,col);R(c,274,y+(rh-58)/2,48,58,'#0f1520');avatar(c,276,y+(rh-58)/2,p.av,3);
    T(c,(k+1)+'. P'+(p.i+1)+' · '+AV[((p.av%AV.length)+AV.length)%AV.length].n,336,y+rh/2-21,12,col);T(c,Math.floor(p.score)+' PUNKTE',336,y+rh/2+1,16,'#f4f8fb');});
  T(c,'REKORD '+S.best,500,430,12,'#f2c230','Silkscreen','center');if(S.overT>1.5&&Math.floor(t*2)%2)T(c,'KNOPF DRÜCKEN FÜR NEUEN EINSATZ',500,470,12,'#f4f8fb','Silkscreen','center');}
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;const inn=inp.frame(dt);update(dt,inn);render();requestAnimationFrame(loop);}
const fr=document.fonts?Promise.all([document.fonts.load('16px Silkscreen')]):Promise.resolve();Promise.race([fr,new Promise(r=>setTimeout(r,1500))]).catch(()=>{}).then(()=>requestAnimationFrame(loop));
