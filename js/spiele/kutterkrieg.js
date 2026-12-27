Snd.track='net';
const cv=document.getElementById('g'),c=cv.getContext('2d');c.imageSmoothingEnabled=false;
const inp=new Input(cv,30);setupBar(inp,cv);fitCanvas(cv,document.querySelector('.stage'));
// RUD: Ruderweg pro Radschritt (≈ 3/4 Umdrehung von Mitte bis Anschlag), TANG: Verheddert-Dauer, FREE: Schonzeit danach
const ROUND=150,SPEED=72,RUD=.0135,TURNR=1.35,TANG=3,FREE=2,TRAIL=420,DK=['#7a221a','#8a6610','#1a4078','#1e6a34'];
const inPoly=(x,y,p)=>{let ins=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [xi,yi]=p[i],[xj,yj]=p[j];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))ins=!ins;}return ins;};
const HULL=["....kkkkkkkkkkkkkkkkk.......","..kkhhhhhhhhhhhhhhhhhkkk....",".khhssssssssssssshhhhhhhkk..","khsddddddddddddddsshhhhhhhk.","khsdnnndddmddwwwwwwshhhhhhhk","khsdnnndddmddwggggwshhhhhhhh","khsdnnndddmddwwwwwwshhhhhhhk","khsddddddddddddddsshhhhhhhk.",".khhssssssssssssshhhhhhhkk..","..kkhhhhhhhhhhhhhhhhhkkk....","....kkkkkkkkkkkkkkkkk......."];
const [bgv,b]=mk(W,H);
(function(){const r=rng(73);R(b,0,0,W,H,'#e9e2c8');for(let i=0;i<1600;i++)R(b,r()*W,r()*H,2,2,r()<.5?'#e2dac0':'#efe8d0');
  for(let k=0;k<7;k++){for(let x=0;x<W;x+=2){const y=60+k*72+18*Math.sin(x*.008+k)+10*Math.sin(x*.021+k*2);R(b,x,y,2,1,k<2?'#b8c8c8':'#a8bcc4');}}
  for(let i=0;i<70;i++)T(b,String(5+Math.floor(r()*40)),r()*W,r()*H,8,'#8aa0aa');
  for(let x=0;x<W;x+=100)R(b,x,0,1,H,'#c9c0a4');for(let y=0;y<H;y+=100)R(b,0,y,W,1,'#c9c0a4');
  const cx=900,cy=470;ring(b,cx,cy,40,1,'#6a6a5a');for(let k=0;k<16;k++){const a=k*Math.PI/8,l=k%4?20:40;ln(b,cx,cy,cx+Math.cos(a)*l,cy+Math.sin(a)*l,1,'#6a6a5a');}T(b,'N',cx,cy-56,10,'#6a6a5a','Silkscreen','center');
  R(b,0,0,W,4,'#3a3a2a');R(b,0,H-4,W,4,'#3a3a2a');R(b,0,0,4,H,'#3a3a2a');R(b,W-4,0,4,H,'#3a3a2a');T(b,'SEEKARTE · FANGGEBIET 7',20,H-22,8,'#6a6a5a');})();
const S={mode:'lobby',t:0,overT:0,boats:[],fish:[],areas:[],pops:[],best:best('net_best')};
function newFish(f){f=f||{};const sc=S.schools[Math.floor(Math.random()*S.schools.length)];f.x=clamp(sc.x+(Math.random()-.5)*120,40,960);f.y=clamp(sc.y+(Math.random()-.5)*90,80,520);f.a=Math.random()*6.3;f.s=.6+Math.random()*.6;f.caught=0;return f;}
function startGame(list){S.schools=[{x:300,y:200,vx:14,vy:8},{x:700,y:380,vx:-10,vy:12},{x:520,y:300,vx:8,vy:-12}];
  S.fish=Array.from({length:70},()=>newFish());const N=list.length,starts=N>3?[[200,130,0],[800,130,Math.PI/2],[800,470,Math.PI],[200,470,-Math.PI/2]]:[[200,150,0],[800,420,Math.PI],[500,500,-Math.PI/2]];   // zu viert: vier Ecken, alle im Uhrzeigersinn
  S.boats=list.map((p,k)=>{const st=starts[k];return{p,i:p.i,x:st[0],y:st[1],h:st[2],rud:0,trail:[],tang:0,free:0,catch:0,cool:0,best:0};});
  Object.assign(S,{mode:'play',t0:S.t,areas:[],pops:[]});}
function pop(x,y,txt,col){S.pops.push({x,y,txt,col,l:1.4});}
function update(dt,inn){S.t+=dt;if(inn.press.some(Boolean)||inn.d.some(v=>v))Snd.init();
  if(S.mode==='lobby'){kitJoin(inn,dt,startGame,4);return;}
  if(S.mode==='over'){S.overT+=dt;if(S.overT>1.5&&inn.press.some(Boolean)){S.mode='lobby';kitReset();}return;}
  S.schools.forEach(sc=>{sc.x+=sc.vx*dt;sc.y+=sc.vy*dt;if(sc.x<150||sc.x>850)sc.vx*=-1;if(sc.y<130||sc.y>470)sc.vy*=-1;});
  S.fish.forEach(f=>{if(f.caught>0){f.caught-=dt;if(f.caught<=0)newFish(f);return;}f.a+=(Math.random()-.5)*.3;f.x+=Math.cos(f.a)*20*f.s*dt;f.y+=Math.sin(f.a)*20*f.s*dt;f.x=clamp(f.x,40,960);f.y=clamp(f.y,70,520);});
  S.boats.forEach(B=>{if(B.cool>0)B.cool-=dt;if(B.free>0&&B.tang<=0)B.free-=dt;
    // Rad = Ruder: Ruderlage bleibt stehen, das Boot fährt weiche Kurven
    B.rud=clamp(B.rud+inn.d[B.i]*RUD,-1,1);
    if(inn.press[B.i]&&B.cool<=0&&B.tang<=0){B.trail=[];B.cool=1.5;Snd.fx('Netz');pop(B.x,B.y-30,'NETZ EINGEHOLT',PC[B.i]);}
    if(B.tang>0){B.tang-=dt;if(B.tang<=0){B.tang=0;B.free=FREE;Snd.beep(660,.08,'square',.04);}return;}
    const ef=Math.abs(B.rud)<.08?0:B.rud-Math.sign(B.rud)*.08;B.h+=ef/.92*TURNR*dt;B.x+=Math.cos(B.h)*SPEED*dt;B.y+=Math.sin(B.h)*SPEED*dt;
    if(B.x<24||B.x>W-24){B.h=Math.PI-B.h;B.x=clamp(B.x,24,W-24);}if(B.y<60||B.y>H-24){B.h=-B.h;B.y=clamp(B.y,60,H-24);}
    const lp=B.trail[B.trail.length-1];if(!lp||Math.hypot(lp[0]-B.x,lp[1]-B.y)>4){B.trail.push([B.x,B.y]);if(B.trail.length>TRAIL)B.trail.shift();}
    if(B.free<=0)for(const O of S.boats){const tr=O.trail,lim=O===B?tr.length-25:tr.length;let hit=-1;for(let k=0;k<lim;k+=2)if(Math.abs(tr[k][0]-B.x)<5&&Math.abs(tr[k][1]-B.y)<5){hit=k;break;}
      if(hit<0)continue;
      if(O===B){if(tr.length-hit>40){const pts=tr.slice(hit);let n=0;S.fish.forEach(f=>{if(f.caught<=0&&inPoly(f.x,f.y,pts)){f.caught=1.5;n++;}});B.catch+=n;B.best=Math.max(B.best,n);S.areas.push({pts,i:B.i,l:1.6});pop(B.x,B.y,n?'FANG +'+n:'LEER!',PC[B.i]);Snd.fx(n?'Fang':'Netz');B.trail=[];}}
      else{B.tang=TANG;B.trail=[];Snd.fx('Verheddert');pop(B.x,B.y,'VERHEDDERT!','#1a1a1a');}
      break;}});
  // Boote rammen sich: beide verheddern
  for(let a=0;a<S.boats.length;a++)for(let q=a+1;q<S.boats.length;q++){const P=S.boats[a],Q=S.boats[q];if(P.tang>0||Q.tang>0||P.free>0||Q.free>0)continue;if(Math.hypot(P.x-Q.x,P.y-Q.y)<22){P.tang=Q.tang=TANG;const a=Math.atan2(Q.y-P.y,Q.x-P.x);P.h=a+Math.PI;Q.h=a;P.rud=Q.rud=0;P.trail=[];Q.trail=[];Snd.fx('Verheddert');pop((P.x+Q.x)/2,(P.y+Q.y)/2,'ZUSAMMENSTOSS!','#1a1a1a');}}
  S.areas=S.areas.filter(a=>(a.l-=dt)>0);S.pops=S.pops.filter(p=>(p.l-=dt)>0);
  if(S.t-S.t0>=ROUND){S.mode='over';S.overT=0;S.best=best('net_best',Math.max(...S.boats.map(B=>B.catch)));}}
function render(){const t=S.t;c.drawImage(bgv,0,0);
  S.areas.forEach(a=>{c.globalAlpha=Math.min(.35,a.l*.3);c.fillStyle=PC[a.i];c.beginPath();a.pts.forEach(([x,y],k)=>k?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();c.globalAlpha=1;});
  S.fish.forEach(f=>{if(f.caught>0)return;const d=Math.cos(f.a)>0?1:-1;R(c,f.x-3,f.y-1,6,3,'#5a7a8a');R(c,f.x-3-d*3,f.y-2,2,5,'#5a7a8a');R(c,f.x+d*2,f.y-1,1,1,'#1a1a1a');});
  S.boats.forEach(B=>{const tr=B.trail,col=PC[B.i],dk=DK[B.i];
    for(let k=1;k<tr.length;k++)ln(c,tr[k-1][0],tr[k-1][1],tr[k][0],tr[k][1],5,dk);for(let k=1;k<tr.length;k++)ln(c,tr[k-1][0],tr[k-1][1],tr[k][0],tr[k][1],3,col);
    for(let k=2;k<tr.length;k+=3){const [x0,y0]=tr[k-2],[x1,y1]=tr[k],a=Math.atan2(y1-y0,x1-x0),nx=-Math.sin(a),ny=Math.cos(a);ln(c,tr[k][0]-nx*4,tr[k][1]-ny*4,tr[k][0]+nx*4,tr[k][1]+ny*4,1,dk);}
    for(let k=4;k<tr.length;k+=8){const [x,y]=tr[k];disc(c,x,y,4,dk);disc(c,x,y,3,(k/8|0)%2?'#f4f1ea':'#1a1a1a');}
    if(tr.length&&B.tang<=0){const [lx,ly]=tr[tr.length-1],sx=B.x-Math.cos(B.h)*22,sy=B.y-Math.sin(B.h)*22;ln(c,sx,sy,lx,ly,1,'#2a2a2a');}});
  S.boats.forEach(B=>{const ca=Math.cos(B.h),sa=Math.sin(B.h),nx=-sa,ny=ca;if(B.tang<=0){for(let k=1;k<14;k++){const d=20+k*5,sp=3+k*1.8;c.globalAlpha=(1-k/14)*.8;for(const sd of[-1,1])R(c,B.x-ca*d+nx*sp*sd-1,B.y-sa*d+ny*sp*sd-1,3,2,'#ffffff');}c.globalAlpha=1;}
    if(B.free>0&&B.tang<=0&&Math.floor(t*10)%2)return;const ang=B.h+(B.tang>0?Math.sin(t*14)*.4:0);c.globalAlpha=.25;rspr(c,HULL,mono({k:1,h:1,s:1,d:1,n:1,m:1,w:1,g:1},'#3a3a2a'),B.x+3,B.y+4,ang,2,1);c.globalAlpha=1;
    rspr(c,HULL,{k:'#1a1a1a',h:PC[B.i],s:DK[B.i],d:'#c8a06a',n:'#3f6a4a',m:'#3a2a1a',w:'#f4f1ea',g:'#7fc4e8'},B.x,B.y,ang,2,1);
    if(B.tang>0){if(Math.floor(t*6)%2)ring(c,B.x,B.y,22,2,'#1a1a1a');T(c,'?! '+Math.ceil(B.tang),B.x,B.y-36,12,'#1a1a1a','Silkscreen','center');}});
  S.pops.forEach(p=>{R(c,p.x-64,p.y-36-(1.4-p.l)*20,128,16,'#f4f1ea');T(c,p.txt,p.x,p.y-33-(1.4-p.l)*20,10,p.col,'Silkscreen','center');});
  if(S.mode==='play'){R(c,16,12,330,46,'#f4f1ea');R(c,16,12,330,2,'#3a3a2a');T(c,'KUTTERKRIEG · '+clock(Math.max(0,ROUND-(S.t-S.t0))).slice(0,5),26,18,14,'#3a3a2a');T(c,'NETZ IST MAUER · SCHLEIFE SCHLIESSEN = FANG',26,38,8,'#6a6a5a');
    const lead=S.boats.length>1?Math.max(...S.boats.map(B=>B.catch)):-1;
    S.boats.forEach((B,k)=>{const x=W-16-(S.boats.length-k)*120;if(B.catch===lead&&lead>0){R(c,x+86,16,18,6,'#f2c230');R(c,x+86,12,4,4,'#f2c230');R(c,x+93,10,4,6,'#f2c230');R(c,x+100,12,4,4,'#f2c230');}R(c,x,12,112,46,'#f4f1ea');R(c,x,12,112,3,PC[B.i]);R(c,x+6,20,30,32,'#e9e2c8');avatar(c,x+7,19,B.p.av,1.7);T(c,'P'+(B.i+1),x+42,20,10,PC[B.i]);T(c,B.catch+' FISCHE',x+42,36,8,'#3a3a2a');
      R(c,x+42,48,64,4,'#c9c0a4');R(c,x+71,47,5,6,'#a8a28c');R(c,x+73+Math.round(B.rud*30)-1,46,3,8,PC[B.i]);});}
  if(S.mode==='lobby')kitJoinDraw(t,{title:'KUTTERKRIEG',bg:'#e9e2c8',panel:'#f4f1ea',accent:'#3a3a2a',ink:'#3a3a2a',muted:'#6a6a5a',
    lines:['JEDER KUTTER ZIEHT SEIN NETZ HINTER SICH HER – UND EIN NETZ IST EINE MAUER.','RAD = RUDER (BLEIBT STEHEN) · SCHLEIFE MIT DEM EIGENEN NETZ = ALLE FISCHE DARIN','FREMDES NETZ = VERHEDDERT · KNOPF = NETZ EINHOLEN · WER AM MEISTEN FISCHE FÄNGT, GEWINNT'],
    icon:(x,y,i,j,tt)=>rspr(c,HULL,{k:'#1a1a1a',h:j?PC[i]:'#a8a28c',s:j?DK[i]:'#8a8470',d:'#c8a06a',n:'#3f6a4a',m:'#3a2a1a',w:'#f4f1ea',g:'#7fc4e8'},x,y,tt*.8,2,1)});
  if(S.mode==='over'){const rows=S.boats.slice().sort((a,q)=>q.catch-a.catch).map((B,k)=>({col:PC[B.i],av:B.p.av,name:(k+1)+'. P'+(B.i+1)+' · '+avName(B.p.av),value:B.catch+' FISCHE · BESTER ZUG '+B.best}));
    const top=Math.max(...S.boats.map(B=>B.catch)),win=S.boats.filter(B=>B.catch===top),ttl=S.boats.length<2?'EINLAUFEN! '+top+' FISCHE':win.length>1?'UNENTSCHIEDEN!':'P'+(win[0].i+1)+' GEWINNT!';
    kitOverDraw(t,{title:ttl,sub:S.boats.length>1?'GEWONNEN HAT, WER AM MEISTEN FISCHE GEFANGEN HAT':null,bg:'#e9e2c8',panel:'#f4f1ea',accent:'#3a3a2a',ink:'#3a3a2a',muted:'#6a6a5a',rows,best:S.best+' FISCHE'},S.overT);}}
if(window.__kh_debug)window.__kh_debug({S});
kitLoop(update,render);
