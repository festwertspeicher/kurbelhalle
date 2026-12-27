Snd.track='mill';
const cv=document.getElementById('g'),c=cv.getContext('2d');c.imageSmoothingEnabled=false;
const inp=new Input(cv,40);setupBar(inp,cv);fitCanvas(cv,document.querySelector('.stage'));
const PX=[70,610],PY=[40,440],HOME={x:340,y:470},ROUND=300,ZMM=4,TOL=1.6; // z in px, 4 px = 1 mm, Toleranz 0,4 mm
const [bgv,b]=mk(W,H),[cutv,cc]=mk(W,H),[chipv,ch]=mk(W,H);
// ---------- Werkstück und Auftrag ----------
const line=(x0,y0,x1,y1)=>{const n=Math.max(2,Math.ceil(Math.hypot(x1-x0,y1-y0)/3));const p=[];for(let i=0;i<=n;i++)p.push({x:x0+(x1-x0)*i/n,y:y0+(y1-y0)*i/n});return p;};
const circ=(cx,cy,rr)=>{const p=[];for(let i=0;i<12;i++){const a=i/12*Math.PI*2;p.push({x:cx+rr*Math.cos(a),y:cy+rr*Math.sin(a)});}return p;};
const poly=arr=>{let p=[];for(let i=0;i<arr.length-1;i++){const s=line(...arr[i],...arr[i+1]);if(i)s.shift();p=p.concat(s);}return p;};
const SEGS=[],g=22;
[[110+g,80,270-g,80],[270,80+g,270,240-g],[270-g,240,110+g,240],[110,240-g,110,80+g]].forEach(a=>SEGS.push({pts:line(...a),d:1,piece:0}));
for(let k=0;k<6;k++){const a=k*Math.PI/3-Math.PI/2;SEGS.push({pts:circ(450+72*Math.cos(a),160+72*Math.sin(a),4),d:3,piece:1});}
[1,2,3,2].forEach((d,k)=>SEGS.push({pts:line(120,300+k*32,300,300+k*32),d,piece:2}));
SEGS.push({pts:poly([[470,286],[570,420],[370,420],[470,286]]),d:2,piece:3});
const PIECES=[['QUADRAT GESTR.','1,0'],['LOCHKREIS 6×','3,0'],['NUTEN','1/2/3/2'],['DREIECK','2,0']];
const ALL=[];SEGS.forEach((s,si)=>s.pts.forEach(p=>{p.si=si;p.st=0;ALL.push(p);}));
(function(){const r=rng(5);
  R(b,0,0,700,H,'#56645b');for(let y=28;y<446;y+=64){R(b,0,y,700,10,'#36413a');R(b,0,y,700,2,'#6a7a70');}
  R(b,0,448,700,8,'#f2c230');for(let x=-8;x<700;x+=16)for(let k=0;k<8;k++)R(b,x+k,448+k,8,1,'#1b1b1b');
  R(b,40,176,30,128,'#3b4046');R(b,610,176,30,128,'#3b4046');[200,280].forEach(y=>{disc(b,55,y,5,'#20252a');disc(b,625,y,5,'#20252a');});
  R(b,70,40,540,400,'#a9b0b3');for(let i=0;i<600;i++)R(b,70+r()*510,41+r()*397,10+r()*30,1,r()<.5?'#b5bbbe':'#9ea5a8');
  R(b,70,40,540,2,'#c9ced0');R(b,70,438,540,2,'#7c8386');R(b,608,40,2,400,'#7c8386');
  T(b,'AUFTRAG 03 · LOCHBILD  ST37',72,12,12,'#e6dcb4');
  [['#58c46b','OK'],['#f2c230','ZU HOCH'],['#e84a3c','AUSSCHUSS']].forEach(([col,l],i)=>{R(b,400+i*96,14,10,10,col);T(b,l,416+i*96,13,10,'#e6dcb4');});
  SEGS.forEach(s=>{const col=['#f0d36a','#f0b46a','#f08a6a'][s.d-1];s.pts.forEach((p,i)=>{if(Math.floor(i/3)%2===0)R(b,p.x-1,p.y-1,2,2,col);});});
  [['1',190,160],['2',450,160],['3',96,346],['4',470,370]].forEach(([n,x,y])=>{disc(b,x,y,9,'#3b3324');T(b,n,x,y-5,10,'#e6dcb4','Silkscreen','center');});
  R(b,0,462,700,H-462,'#2b332e');T(b,'SEITENSCHNITT',16,470,12,'#8fa196');R(b,70,495,540,40,'#a9b0b3');R(b,70,495,540,2,'#c9ced0');
  R(b,712,16,276,530,'#1b1e1c');R(b,714,18,272,526,'#2c302d');R(b,714,18,272,2,'#3e4540');T(b,'MPG-3 HANDBEDIENGERÄT',726,26,12,'#c9a24a');R(b,726,48,248,134,'#07100a');
  R(b,726,392,248,146,'#e6dcb4');for(let y=420;y<536;y+=22)R(b,734,y,232,1,'#c4b98f');R(b,726,392,248,4,'#d4c89c');})();
// ---------- Zustand ----------
const S={mode:'lobby',t:0,overT:0,x:HOME.x,y:HOME.y,z:-20,sp:false,fast:false,depth:new Uint8Array(W),dmg:0,breaks:0,parts:[],pops:[],best:best('mill_best'),sndT:0,done:new Set(),score:0};
function reset(){Object.assign(S,{x:HOME.x,y:HOME.y,z:-20,sp:false,fast:false,depth:new Uint8Array(W),dmg:0,breaks:0,parts:[],pops:[],t0:S.t,sndT:0,done:new Set()});ALL.forEach(p=>p.st=0);SEGS.forEach(s=>s.fin=false);cc.clearRect(0,0,W,H);ch.clearRect(0,0,W,H);}
function pop(x,y,txt,col){S.pops.push({x,y,txt,col,l:1.4});}
function nearestSeg(x,y){let best=null,bd=1e9;for(const s of SEGS)for(const p of s.pts){const d=(p.x-x)**2+(p.y-y)**2;if(d<bd){bd=d;best=s;}}return[best,Math.sqrt(bd)];}
function stats(){let g2=0,s1=0,b3=0;ALL.forEach(p=>{if(p.st===2)g2++;else if(p.st===1)s1++;else if(p.st===3)b3++;});const done=g2+s1+b3;
  const prog=done/ALL.length,qual=done?Math.max(0,(g2+s1*.5)/done*100-S.dmg*.4-S.breaks*8):100;return{prog,qual:Math.round(clamp(qual,0,100)),g2,s1,b3};}
function finish(){S.mode='over';S.overT=0;const st=stats();S.score=Math.round(st.prog*st.qual*10);S.best=best('mill_best',S.score);Snd.fx('Form fertig');}
function update(dt,inn){S.t+=dt;if(inn.press.some(Boolean)||inn.d.some(v=>v))Snd.init();
  if(S.mode==='lobby'){kitTeam(inn,()=>{reset();S.mode='play';});return;}
  if(S.mode==='over'){S.overT+=dt;if(S.overT>1.5&&inn.press.some(Boolean))S.mode='lobby';return;}
  if(inn.press[0]){S.sp=!S.sp;Snd.beep(S.sp?520:260,.12,'square',.05);}
  if(inn.press[1]){S.fast=!S.fast;Snd.beep(S.fast?880:440,.06,'square',.04);}
  if(inn.press[2]){S.z=-20;Snd.beep(330,.1,'triangle',.06);}
  const k=S.fast?4:1;S.x=clamp(S.x+inn.d[0]*k,20,690);S.y=clamp(S.y-inn.d[1]*k,20,470);S.z=clamp(S.z+inn.d[2]*.3,-20,16);
  const onPlate=S.x>PX[0]&&S.x<PX[1]&&S.y>PY[0]&&S.y<PY[1],inMat=onPlate&&S.z>0;
  if(inMat&&!S.sp){S.breaks++;S.z=-20;Snd.fx('Zu tief');pop(S.x,S.y-24,'FRÄSER GEBROCHEN! SPINDEL AN?','#e84a3c');}
  const [seg,dist]=nearestSeg(S.x,S.y);S.seg=seg;S.dist=dist;
  if(inMat&&S.sp){
    const cols=['#8f979b','#80888c','#71797d','#626a6e'],lvl=clamp(Math.floor(S.z/ZMM),0,3);disc(cc,S.x,S.y,8,cols[lvl]);disc(cc,S.x,S.y,5,'#787f83');
    const ix=Math.round(S.x);for(let xx=ix-8;xx<=ix+8;xx++)if(xx>=70&&xx<610)S.depth[xx]=Math.max(S.depth[xx],Math.round(S.z*2));
    let hit=false;
    for(const p of ALL){if(Math.abs(p.x-S.x)>5||Math.abs(p.y-S.y)>5)continue;if(Math.hypot(p.x-S.x,p.y-S.y)>5)continue;hit=true;
      const tz=SEGS[p.si].d*ZMM,st=S.z>tz+TOL?3:S.z<tz-TOL?1:2;if(p.st===0||(p.st===1&&st===2)||st===3){if(p.st===0&&st)S.done.add(p.si);p.st=st;R(ch,p.x-1,p.y-1,3,3,['','#f2c230','#58c46b','#e84a3c'][st]);}}
    if(!hit&&dist>9){S.dmg+=dt*10;if(Math.random()<.3)R(ch,S.x-1+(Math.random()-.5)*10,S.y-1+(Math.random()-.5)*10,2,2,'#e84a3c');}
    if(Math.random()<.8)S.parts.push({x:S.x,y:S.y,vx:(Math.random()-.5)*280,vy:(Math.random()-.5)*280,l:.25+Math.random()*.4});
    S.sndT-=dt;if(S.sndT<=0){const tz=(seg?seg.d:2)*ZMM;Snd.fx(S.z<tz-TOL?'Zu hoch':S.z>tz+TOL?'Zu tief':'Richtige Höhe');S.sndT=.24;}
    // Teilstück fertig?
    if(seg&&!seg.fin&&seg.pts.every(p=>p.st>0)){seg.fin=true;Snd.fx('Form fertig');pop(seg.pts[0].x,seg.pts[0].y-20,'TEIL FERTIG','#58c46b');}
  }else S.sndT=0;
  S.parts=S.parts.filter(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt;if(p.l<=0){R(ch,p.x,p.y,2,2,['#e4e8ea','#c8ced1','#e8d9a8'][Math.floor(Math.random()*3)]);return false;}return true;});if(S.parts.length>300)S.parts.length=300;
  S.pops=S.pops.filter(p=>(p.l-=dt)>0);
  const st=stats();if(st.prog>=.97||S.t-S.t0>=ROUND)finish();}
function wheel(x,y,ang,col,lab,btn,lit){T(c,lab,x,y-58,16,col,'Silkscreen','center');disc(c,x,y,34,'#c9a24a');ring(c,x,y,34,2,'#6b5420');disc(c,x,y,26,'#a88536');
  for(let k=0;k<20;k++){const a=ang+k*Math.PI/10;R(c,x+Math.cos(a)*30-1,y+Math.sin(a)*30-1,3,3,'#6b5420');}disc(c,x,y,8,'#e3c77a');disc(c,x+Math.cos(ang)*19,y+Math.sin(ang)*19,5,'#1b1e1c');
  R(c,x-16,y+46,32,14,lit?col:'#3a3f3b');T(c,btn,x,y+66,10,'#efe6cf','Silkscreen','center');}
function render(){const t=S.t;c.drawImage(bgv,0,0);c.drawImage(cutv,0,0);c.drawImage(chipv,0,0);
  S.parts.forEach(p=>R(c,p.x,p.y,2,2,'#f4f6f7'));
  const zd=S.z,lift=clamp(-zd/20,0,1)*3,tx=S.x,ty=S.y;
  c.globalAlpha=.35;disc(c,tx+7+lift*3,ty+9+lift*3,14,'#1d2326');c.globalAlpha=1;
  disc(c,tx,ty,Math.round(14+lift),'#3a3f44');ring(c,tx,ty,Math.round(14+lift),3,'#1f2326');disc(c,tx,ty,Math.round(9+lift),'#d6dbde');
  const sa=S.sp?t*22:0;for(let k=0;k<3;k++){const a=sa+k*2.094;ln(c,tx,ty,tx+Math.cos(a)*(8+lift),ty+Math.sin(a)*(8+lift),2,'#7c8489');}disc(c,tx,ty,2,'#2a2f33');
  // Seitenschnitt mit Zielmarken
  for(let x=70;x<610;x++)if(S.depth[x])R(c,x,495,1,S.depth[x],'#2b332e');
  const seg=S.seg,tz=seg?seg.d*ZMM:null;
  if(seg&&S.dist<40){const y0=495+seg.d*8;for(let x=72;x<608;x+=6){R(c,x,y0-4,3,1,'#f2c230');R(c,x,y0,3,1,'#58c46b');R(c,x,y0+4,3,1,'#e84a3c');}}
  {const gx=614,gy=468,cy=gy+42,Sg=17.5;R(c,gx,gy,84,86,'#1b211e');R(c,gx+6,gy+4,12,cy-7-gy-4,'#f2c230');R(c,gx+6,cy-7,12,14,'#58c46b');R(c,gx+6,cy+7,12,gy+80-cy-7,'#e84a3c');
    T(c,'ZU HOCH',gx+22,gy+8,8,'#f2c230');T(c,'OPTIMAL',gx+22,cy-4,8,'#58c46b');T(c,'ZU TIEF',gx+22,gy+68,8,'#e84a3c');
    if(S.z>-2&&seg&&S.dist<40){const my=Math.round(clamp(cy+(S.z-tz)/ZMM*Sg,gy+4,gy+80));R(c,gx+1,my-1,22,3,'#ffffff');R(c,gx+1,my-3,3,7,'#ffffff');}else T(c,'Z SICHER',gx+42,gy+38,8,'#8fa196','Silkscreen','center');}
  R(c,tx-12,466,24,10,'#3a3f44');const cl=Math.max(2,495+zd*2-476);R(c,tx-6,476,12,cl,'#d6dbde');R(c,tx-6,476,3,cl,'#ffffff');
  // Handbediengerät
  const X=(tx-340)*.25,Y=(240-ty)*.25,Z=-zd/ZMM;const f=v=>(v<0?'-':'+')+Math.abs(v).toFixed(2).padStart(6,'0').replace('.',',');
  [['X',X,RED],['Y',Y,YEL],['Z',Z,BLU]].forEach(([l,v,col],i)=>{T(c,l,742,58+i*40,30,col,'VT323');T(c,f(v),962,54+i*40,38,'#62f08c','VT323','right');});
  T(c,'MM',962,160,12,'#2f7a46','Silkscreen','right');for(let y=48;y<182;y+=3)R(c,726,y,248,1,'rgba(0,0,0,.35)');
  disc(c,734,201,5,S.sp?'#62f08c':'#2a3a2e');T(c,S.sp?'SPINDEL 12000':'SPINDEL AUS',746,194,12,'#efe6cf');T(c,S.fast?'SCHRITT ×4':'SCHRITT ×1',974,194,12,S.fast?'#7fd1ff':'#efe6cf','Silkscreen','right');
  wheel(768,290,tx*.08,RED,'X','SPINDEL',S.sp);wheel(850,290,ty*.08,YEL,'Y','×1/×4',S.fast);wheel(932,290,zd*.35,BLU,'Z','Z SICHER',S.z<=-20);
  const st=stats(),ink='#3b3324';T(c,'AUFTRAG 03 · LOCHBILD',736,398,22,ink,'VT323');
  const cur=seg&&S.dist<40?seg.piece:-1;
  PIECES.forEach(([nm,d],k)=>{const y=420+k*22,segs=SEGS.filter(s=>s.piece===k),ok=segs.every(s=>s.fin);if(k===cur)R(c,728,y+2,244,20,'#f2c230');T(c,(k===cur?'> ':'  ')+(k+1)+' '+nm,736,y,22,ok?'#8a7f60':ink,'VT323');T(c,d+' MM',962,y,22,ok?'#8a7f60':ink,'VT323','right');if(ok)R(c,736,y+12,120,1,'#8a7f60');});
  if(S.mode==='play'){T(c,'ZEIT '+clock(Math.max(0,ROUND-(S.t-S.t0))).slice(0,5)+'  '+Math.round(st.prog*100)+'% · Q '+st.qual,736,510,22,ink,'VT323');}
  S.pops.forEach(p=>T(c,p.txt,p.x,p.y-(1.4-p.l)*20,10,p.col,'Silkscreen','center'));
  if(S.mode==='lobby')kitTeamDraw(t,{title:'RAUSSCHRUBBEN',bg:'#1b1e1c',panel:'#2c302d',accent:'#c9a24a',muted:'#8fa196',best:S.best,
    lines:['FRÄST DAS LOCHBILD NACH AUFTRAG: GESTRICHELTE LINIEN NACHFAHREN, AUF DIE RICHTIGE TIEFE EINTAUCHEN.','VOR JEDEM TEILSTÜCK Z HOCH, VERFAHREN, NEU EINTAUCHEN. OHNE SPINDEL BRICHT DER FRÄSER.'],
    roles:[['X-ACHSE','LINKS / RECHTS'],['Y-ACHSE','VOR / ZURÜCK'],['Z-ACHSE','RUNTER = TIEFER']],btns:['SPINDEL AN/AUS','SCHRITT ×1 / ×4','Z SICHER (HOCH)']});
  if(S.mode==='over'){const s2=stats();kitOverDraw(t,{title:s2.prog>=.97?'TEIL FERTIG!':'FEIERABEND',bg:'#1b1e1c',panel:'#2c302d',accent:'#c9a24a',muted:'#8fa196',
    stats:[['GEFRÄST',Math.round(s2.prog*100)+'%'],['QUALITÄT',s2.qual+'%'],['PUNKTE',String(S.score)]],sub:s2.qual>=80?'GEPRÜFT · MASSHALTIG':'NACHARBEIT NÖTIG',best:S.best},S.overT);}}
kitLoop(update,render);
