Snd.track='lock';
const XP=[200,420,640,860],REG=[[0,200],[220,420],[440,640],[660,860],[880,1000]],F=[270,330,390,450,500],TOP=[190,195,200,205],S0=215,S4=400;
const KEYRATE=45,KV=2.1,KG=40,THR=10,ROUND=240;
const cv=document.getElementById('g'),c=cv.getContext('2d');c.imageSmoothingEnabled=false;
const inp=new Input(cv,KEYRATE);setupBar(inp,cv);fitCanvas(cv,document.querySelector('.stage'));
const TYPES={
 haus:{n:'HAUSBOOT',len:54,sp:40,sens:1,s:3,rows:["..........f.......","..........f.......","....rrrrrrrrrr....","....wwbwwbwwbw....","....wwwwwwwwww....","hhhhhhhhhhhhhhhhh.",".hhhhhhhhhhhhhhhh.","..ddddddddddddd..."],pal:{f:'#c23b2c',r:'#c9452f',w:'#f4f6fb',b:'#2b55a8',h:'#2d5a3a',d:'#1e3f29'}},
 kanu:{n:'KANU',len:30,sp:55,sens:2.4,s:3,rows:["....y.....","...yyyl...","....y..l..","kkkkkkkkkk",".kkkkkkkk."],pal:{y:'#f07a22',l:'#8a5a2a',k:'#b8743f'}},
 fracht:{n:'FRACHTER',len:90,sp:28,sens:.6,s:3,rows:["..........................ww..","..........................wb..","....ccccccccccccccccc....wwww.","....cxccccxccccxccccc....wbbw.","hhhhhhhhhhhhhhhhhhhhhhhhhhhhhh",".hhhhhhhhhhhhhhhhhhhhhhhhhhhh.","..dddddddddddddddddddddddddd.."],pal:{w:'#f4f6fb',b:'#2b55a8',c:'#c8a23a',x:'#9a7a2a',h:'#3a3f55',d:'#262a3a'}},
};
const mir=rows=>rows.map(r=>r.split('').reverse().join(''));
let G;
function newGame(){G={mode:'play',t:0,lv:[S0,S0,275,335,S4],v:[0,0,0],open:[false,false,false,false],anim:[0,0,0,0],boats:[],res:[null,null,null,null,null],score:0,passed:0,vorrat:100,spawnT:1,spawnTop:true,pops:[],rate:[0,0,0],id:1,flash:[0,0,0],stuck:[0,0,0],stuckDir:[0,0,0],stuckT:20+Math.random()*20};}
let mode='title',titleT=0,overT=0,bestScore=best('schleuse');
function pop(x,y,txt,col){G.pops.push({x,y,txt,col:col||'#1f4fa3',l:1.6});}
function regionAt(x){for(let r=0;r<5;r++){if(x>=REG[r][0]-(r?20:0)&&x<REG[r][1])return r;}return 4;}
const conn=(a,b,k,dt,flows)=>{if(k<=0)return;const ya=G.lv[a],yb=G.lv[b],d=yb-ya;if(Math.abs(d)<.01)return;
  const hi=d>0?a:b,lo=d>0?b:a;if(hi===0&&G.vorrat<=0)return;let q=k*Math.sqrt(Math.abs(d))*dt;
  const lim=(hi===0||lo===4)?Math.abs(d):Math.abs(d)/2;q=Math.min(q,lim*.98);if(lo>=1&&lo<=3){const cap=Math.max(TOP[lo-1],TOP[Math.min(lo,3)])+6;q=Math.min(q,G.lv[lo]-cap);}if(hi>=1&&hi<=3)q=Math.min(q,F[hi]-6-G.lv[hi]);if(q<=0)return;
  if(hi>=1&&hi<=3)G.lv[hi]+=q;if(lo>=1&&lo<=3)G.lv[lo]-=q;if(hi===0)G.vorrat=Math.max(0,G.vorrat-q*.22);flows[Math.min(a,b)]+=q/dt;};
function boatSpawn(top){const r=Math.random(),ty=r<.55?'haus':r<.8?'kanu':'fracht',T=TYPES[ty];const dir=top?1:-1;
  const same=G.boats.filter(b=>b.dir===dir&&regionAt(b.x)===(top?0:4));if(same.length>=3)return;
  G.boats.push({id:G.id++,ty,T,dir,x:top?-T.len:1000+T.len,pat:55,stress:0,state:'move',wait:false,bob:Math.random()*6});}
function stopBefore(b,g){return b.dir>0?XP[g]-b.T.len/2-4:XP[g]+20+b.T.len/2+4;}
function update(dt,inn){G.t+=dt;
  for(let i=0;i<3;i++){if(G.stuck[i]>0){if(inn.d[i]){const sd=Math.sign(inn.d[i]);if(sd!==G.stuckDir[i]){G.stuck[i]--;G.stuckDir[i]=sd;if(G.stuck[i]===0){pop(320+i*220,210,'SCHIEBER FREI','#3f8a4c');Snd.beep(900,.1);}}}}
    else{G.v[i]=clamp(G.v[i]+inn.d[i]*.015,-1,1);if(Math.abs(G.v[i])<.03&&inn.d[i]===0)G.v[i]=G.v[i];}}
  G.stuckT-=dt;if(G.stuckT<=0){const i=Math.floor(Math.random()*3);G.stuck[i]=6;G.stuckDir[i]=0;G.stuckT=35+Math.random()*30;pop(320+i*220,210,'TREIBHOLZ! VOR UND ZURÜCK KURBELN','#c8382c');Snd.noise(.3,.12);}
  for(let i=0;i<3;i++)if(inn.press[i])pressChamber(i);
  const flows=[0,0,0,0],before=G.lv.slice();
  for(let g=0;g<4;g++)if(G.open[g])conn(g,g+1,KG,dt,flows);
  for(let i=0;i<3;i++){if(G.stuck[i]>0)continue;const r=i+1,v=G.v[i];if(v>0)conn(r,r+1,Math.abs(v)*KV,dt,flows);else if(v<0)conn(r-1,r,Math.abs(v)*KV,dt,flows);}
  G.flows=flows;for(let i=0;i<3;i++)G.rate[i]=lerp(G.rate[i],Math.abs(G.lv[i+1]-before[i+1])/dt,.2);
  G.vorrat=Math.min(100,G.vorrat+.55*dt);
  for(let g=0;g<4;g++)G.anim[g]=lerp(G.anim[g],G.open[g]?1:0,.12);
  G.spawnT-=dt;if(G.spawnT<=0){boatSpawn(G.spawnTop);G.spawnTop=Math.random()<.5?!G.spawnTop:G.spawnTop;G.spawnT=Math.max(9,19-G.t/18)+Math.random()*4;}
  for(let r=1;r<=3;r++){const o=G.res[r];if(o!=null){const b=G.boats.find(q=>q.id===o);if(!b||(regionAt(b.x)!==r&&!(b.enter===r)))G.res[r]=null;}}
  G.boats.forEach(b=>{const T=b.T;let g,exitX=null;
    if(b.dir>0){g=XP.findIndex(xp=>xp+10>b.x);if(g<0)exitX=1000+T.len+10;}else{g=-1;for(let k=3;k>=0;k--)if(XP[k]+10<b.x){g=k;break;}if(g<0)exitX=-T.len-10;}
    let target;b.wait=false;
    if(exitX!=null)target=exitX;
    else{const nr=b.dir>0?g+1:g,can=G.open[g]&&(nr===0||nr===4||G.res[nr]==null||G.res[nr]===b.id);
      if(can){if(nr>=1&&nr<=3){G.res[nr]=b.id;b.enter=nr;}const g2=b.dir>0?g+1:g-1;target=(g2>=0&&g2<=3)?stopBefore(b,g2):(b.dir>0?1000+T.len+10:-T.len-10);}
      else{target=stopBefore(b,g);if(Math.abs(b.x-target)<2)b.wait=true;}}
    const ahead=G.boats.filter(q=>q!==b&&q.dir===b.dir&&(q.x-b.x)*b.dir>0&&regionAt(q.x)===regionAt(b.x)&&(regionAt(b.x)===0||regionAt(b.x)===4));
    ahead.forEach(q=>{const lim=q.x-b.dir*(q.T.len/2+T.len/2+10);if((target-lim)*b.dir>0){target=lim;if(Math.abs(b.x-target)<3)b.wait=true;}});
    const d=target-b.x,step=Math.sign(d)*Math.min(Math.abs(d),T.sp*dt*(Math.abs(d)<30?.5+Math.abs(d)/60:1));b.x+=step;
    const r=regionAt(b.x);if(b.wait&&(r===0||r===4)){b.pat-=dt;if(b.pat<=0){b.gone=true;G.score-=50;pop(b.x,lvlAt(b.x)-60,T.n+' FÄHRT WEG −50','#c8382c');Snd.beep(160,.4,'sawtooth',.06);}}
    if(r>=1&&r<=3){const rt=G.rate[r-1];if(rt>THR){b.stress+=(rt-THR)*T.sens*dt*.05;if(b.stress>1){b.stress=0;if(b.ty==='kanu'){b.gone=true;G.score-=60;pop(b.x,lvlAt(b.x)-50,'KANU GEKENTERT −60','#c8382c');}else{G.score-=40;pop(b.x,lvlAt(b.x)-50,'LADUNG NASS −40','#c8382c');}Snd.fx('Gekentert');}}else b.stress=Math.max(0,b.stress-dt*.2);}
    if((b.dir>0&&b.x>1000+T.len)||(b.dir<0&&b.x<-T.len)){b.gone=true;if(b.passedFrom){const bonus=Math.round(Math.max(0,b.pat)*2);G.score+=100+bonus;G.passed++;pop(b.dir>0?930:70,330,'GESCHLEUST +'+(100+bonus),'#3f8a4c');Snd.fx('Geschleust');}}
    if(r>=1&&r<=3)b.passedFrom=true;});
  G.boats=G.boats.filter(b=>!b.gone);
  G.pops=G.pops.filter(p=>(p.l-=dt)>0);for(let i=0;i<3;i++)G.flash[i]=Math.max(0,G.flash[i]-dt);
  if(G.t>=ROUND){mode='over';overT=0;bestScore=best('schleuse',G.score);}}
function lvlAt(x){const r=regionAt(x);return G.lv[r];}
function inGate(g){return G.boats.some(b=>Math.abs(b.x-(XP[g]+10))<b.T.len/2+12);}
function pressChamber(i){const r=i+1,L=i,Rg=i+1;Snd.init();
  if(G.open[L]||G.open[Rg]){const g=G.open[L]?L:Rg;if(inGate(g)){pop(XP[g]+10,TOP[g]-30,'BOOT IM TOR','#c8382c');Snd.beep(200,.12);return;}G.open[g]=false;Snd.beep(330,.1,'triangle');return;}
  const diff=g=>Math.abs(G.lv[g]-G.lv[g+1]);const ok=[L,Rg].filter(g=>diff(g)<=3);
  if(!ok.length){G.flash[i]=1.2;pop(320+i*220,TOP[Rg]-40,'PEGEL ANGLEICHEN','#c8382c');Snd.beep(180,.15,'square',.05);return;}
  let g=ok[0];if(ok.length>1){const w=G.boats.find(b=>b.wait&&Math.abs(b.x-(XP[ok[1]]+10))<120);if(w)g=ok[1];}
  G.open[g]=true;G.lv[g+1]=G.lv[g]=(g===0)?S0:(g===3?S4:(G.lv[g]+G.lv[g+1])/2);if(g===0)G.lv[1]=S0;if(g===3)G.lv[3]=S4;Snd.fx('Tor');setTimeout(()=>Snd.fx('Wasser'),300);}
// ---------- drawing ----------
const bg=mk(W,H);(function(){const b=bg[1],r=rng(21);
  ['#dce6f5','#e3ebf7','#eaf0f9','#f1f5fb','#f5f8fc'].forEach((col,i)=>R(b,0,i*60,W,60,col));
  const cloud=(x,y,s)=>{[[0,0,18],[20,-8,22],[44,0,18],[24,6,16]].forEach(([dx,dy,rr])=>disc(b,x+dx*s,y+dy*s,Math.round(rr*s),'#fbfcff'));ln(b,x-14*s,y+16*s,x+60*s,y+16*s,2,'#2b55a8');ln(b,x+4*s,y+9*s,x+34*s,y+9*s,2,'#6f8fcc');};
  cloud(240,44,1);cloud(640,30,1.1);cloud(900,80,.8);
  const yb=x=>168+x*.2;for(let x=0;x<W;x+=2){const y=Math.round(yb(x));R(b,x,y,2,H-y,'#86b86a');R(b,x,y,2,2,'#a3cc86');}
  for(let k=1;k<12;k++)for(let x=0;x<W;x+=8){const y=Math.round(yb(x))+k*14;R(b,x,y,6,2,'#6f9f55');}
  for(let j=0;j<86;j++){const w=Math.round(32-j*.16);R(b,110-w/2,190-j,w,1,'#3a3f55');}R(b,104,176,12,14,'#1f2333');R(b,107,140,6,6,'#f4f6fb');R(b,96,98,28,8,'#2a2e40');R(b,100,92,20,6,'#2a2e40');
  const willow=x=>{const base=Math.round(yb(x));R(b,x-3,base-18,6,18,'#5a4a3a');disc(b,x,base-26,12,'#5c9a4a');disc(b,x-9,base-21,8,'#5c9a4a');disc(b,x+9,base-21,8,'#5c9a4a');disc(b,x-3,base-31,5,'#86b86a');};[300,760,960].forEach(willow);
  const brick=(x,y,w,h)=>{R(b,x,y,w,h,'#a8452f');let row=0;for(let yy=y;yy<y+h;yy+=6,row++){R(b,x,yy,w,1,'#d7b49a');for(let xx=x+(row%2)*5;xx<x+w;xx+=10)R(b,xx,yy,1,6,'#d7b49a');}};
  REG.forEach(([x0,x1],i)=>{R(b,x0,F[i],x1-x0,H-F[i],'#7a5a3a');R(b,x0,F[i],x1-x0,6,'#a8452f');R(b,x0,F[i]+6,x1-x0,1,'#d7b49a');});
  XP.forEach((xp,i)=>brick(xp,F[i],20,H-F[i]));
  for(let x=0;x<W;x+=30){R(b,x,532,30,30,'#f4f6fb');R(b,x,532,30,1,'#9fb8e0');R(b,x,532,1,30,'#9fb8e0');[[1,1],[25,1],[1,25],[25,25]].forEach(([dx,dy])=>R(b,x+dx,532+dy,4,4,'#1f4fa3'));R(b,x+13,545,4,4,'#1f4fa3');}})();
function drawScene(t){c.drawImage(bg[0],0,0);
  const hx=110,hy=102,ba=t*.9;for(let k=0;k<4;k++){const an=ba+k*Math.PI/2;ln(c,hx,hy,hx+Math.cos(an)*62,hy+Math.sin(an)*62,3,'#3a2a20');for(let d=16;d<62;d+=7){const px=hx+Math.cos(an)*d,py=hy+Math.sin(an)*d;ln(c,px,py,px+Math.cos(an+Math.PI/2)*10,py+Math.sin(an+Math.PI/2)*10,2,'#efe6cf');}}disc(c,hx,hy,4,'#1f2333');
  if(!G)return;
  // boats (behind water surface)
  G.boats.forEach(b=>{const T=b.T,rows=b.dir>0?T.rows:mir(T.rows),r=regionAt(b.x),lv=G.lv[r],rock=r>=1&&r<=3?Math.min(4,G.rate[r-1]/4):0,bob=Math.round(Math.sin(t*2+b.bob)*(1+rock));
    spr(c,rows,T.pal,b.x-T.len/2,lv-(rows.length-1)*T.s+bob,T.s);b.drawY=lv;});
  for(let r=0;r<5;r++){const [x0,x1]=REG[r],y=G.lv[r],fl=F[r],dp=fl-y;R(c,x0,y,x1-x0,dp,'#2f63b8');R(c,x0,y+dp*.55,x1-x0,dp*.45,'#2a58a8');R(c,x0,y,x1-x0,1,'#8fb0e6');
    const amp=r>=1&&r<=3?1+Math.min(3,G.rate[r-1]/5):1;for(let x=x0;x<x1-4;x+=6){const off=Math.round(Math.sin(x*.09+t*3+r)*amp);R(c,x,y+off,4,2,'#cfe0f8');}}
  G.boats.forEach(b=>{R(c,b.x-b.T.len/2,G.lv[regionAt(b.x)]+1,b.T.len,b.T.s,'rgba(47,99,184,.75)');});
  // neighbour level guides inside chambers
  for(let r=1;r<=3;r++){const [x0,x1]=REG[r];[[G.lv[r-1],'#ffffff'],[G.lv[r+1],'#f2c230']].forEach(([yy,col])=>{if(yy<F[r]-4&&yy>TOP[r-1])for(let x=x0+4;x<x1-4;x+=10)R(c,x,yy,5,1,col);});}
  for(let g=0;g<4;g++){const xp=XP[g],o=G.anim[g],top=TOP[g],fl=F[g];
    if(o>.5)R(c,xp,G.lv[g],20,fl-G.lv[g],'#2f63b8');
    const gw=Math.max(3,Math.round(20*(1-o)));R(c,xp,top,gw,fl-top,o>.5?'#5a3a20':'#7a5230');for(let y=top+6;y<fl;y+=8)R(c,xp,y,gw,1,'#5a3a20');R(c,xp,top+12,gw,3,'#3a3a3a');R(c,xp,fl-14,gw,3,'#3a3a3a');
    if(G.flows&&G.flows[g]>.5&&o<.5){R(c,xp,fl-12,20,8,'#1b2f5a');for(let k=0;k<3;k++)R(c,xp+((t*60+k*7)%20),fl-9,4,2,'#cfe0f8');}
    R(c,xp-4,top-6,28,6,'#d9d4c8');R(c,xp-4,top-6,28,1,'#ffffff');
    const d=Math.abs(G.lv[g]-G.lv[g+1]);if(!G.open[g]){R(c,xp-6,top-20,32,12,d<=3?'#3f8a4c':'#f4f6fb');T(c,d<=3?'OK':Math.round(d/4)+'',xp+10,top-18,8,d<=3?'#ffffff':'#1f4fa3','Silkscreen','center');}}
  // valve gauges
  for(let i=0;i<3;i++){const cx=320+i*220,cy=150,col=PC[i],v=G.v[i];R(c,cx-56,cy-38,112,62,'#f4f6fb');R(c,cx-56,cy-38,112,2,col);R(c,cx-56,cy+22,112,2,col);
    for(let a=-60;a<=60;a+=15){const an=(a-90)*Math.PI/180;R(c,cx+Math.cos(an)*30-1,cy+6+Math.sin(an)*30-1,2,2,a===0?'#1f4fa3':'#9fb8e0');}
    const an=(v*60-90)*Math.PI/180;ln(c,cx,cy+6,cx+Math.cos(an)*26,cy+6+Math.sin(an)*26,3,col);disc(c,cx,cy+6,3,'#1f4fa3');
    T(c,'RAD '+(i+1),cx,cy-34,10,col,'Silkscreen','center');T(c,'FÜLLEN',cx-50,cy+10,8,'#6f8fcc');T(c,'LEEREN',cx+50,cy+10,8,'#6f8fcc','Silkscreen','right');
    if(G.stuck[i]>0){R(c,cx-56,cy-38,112,62,'rgba(200,56,44,.85)');T(c,'VERKLEMMT',cx,cy-14,10,'#ffffff','Silkscreen','center');T(c,G.stuck[i]+'× WECHSELN',cx,cy+2,8,'#ffffff','Silkscreen','center');}
    if(G.flash[i]>0&&Math.floor(t*8)%2)R(c,cx-56,cy-38,112,3,'#c8382c');}
  G.boats.forEach(b=>{const r=regionAt(b.x);if((r===0||r===4)&&b.wait){const x=b.x-24,y=G.lv[r]-b.T.rows.length*b.T.s-12;R(c,x,y,48,5,'#1f4fa3');R(c,x+1,y+1,Math.round(46*clamp(b.pat/55,0,1)),3,b.pat>18?'#f2c230':'#e84a3c');}
    if(b.stress>.15){T(c,'!',b.x,G.lv[r]-b.T.rows.length*b.T.s-20,12,'#c8382c','Silkscreen','center');}});
  G.pops.forEach(p=>T(c,p.txt,p.x,p.y-(1.6-p.l)*24,10,p.col,'Silkscreen','center'));}
function hint(){const w=G.boats.filter(b=>b.wait).sort((a,b)=>a.pat-b.pat)[0];if(!w)return G.boats.length?'BOOTE FAHREN …':'WARTEN AUF DAS NÄCHSTE BOOT';
  let g;if(w.dir>0)g=XP.findIndex(xp=>xp+10>w.x);else{g=-1;for(let k=3;k>=0;k--)if(XP[k]+10<w.x){g=k;break;}}if(g<0)return'';
  const nr=w.dir>0?g+1:g,fr=w.dir>0?g:g+1;
  if(G.open[g])return'KAMMER '+nr+' IST BELEGT';
  const d=G.lv[g]-G.lv[g+1];if(Math.abs(d)<=3){const ch=nr>=1&&nr<=3?nr:fr;return'KNOPF '+ch+' = TOR ÖFFNEN';}
  const other=nr>=1&&nr<=3?(w.dir>0?g+1:g-1):-1;if(other>=0&&other<=3&&G.open[other])return'ERST TOR '+(other+1)+' SCHLIESSEN (KNOPF '+nr+')';
  if(nr>=1&&nr<=3)return w.dir>0?('KAMMER '+nr+' FÜLLEN: RAD '+nr+' NACH LINKS'):('KAMMER '+nr+' LEEREN: RAD '+nr+' NACH RECHTS');
  return w.dir>0?('KAMMER '+fr+' LEEREN: RAD '+fr+' NACH RECHTS'):('KAMMER '+fr+' FÜLLEN: RAD '+fr+' NACH LINKS');}
function hud(){R(c,16,16,248,44,'#f4f6fb');R(c,16,16,248,2,'#1f4fa3');R(c,16,58,248,2,'#1f4fa3');T(c,'SCHLEUSENWÄRTER',28,22,14,'#1f4fa3');T(c,'ZEIT '+clock(Math.max(0,ROUND-G.t)).slice(0,5),28,42,10,'#6f8fcc');
  R(c,W-264,16,248,44,'#f4f6fb');R(c,W-264,16,248,2,'#1f4fa3');R(c,W-264,58,248,2,'#1f4fa3');T(c,'PUNKTE',W-252,22,8,'#6f8fcc');T(c,String(G.score),W-252,34,16,'#1f4fa3');T(c,'GESCHLEUST',W-120,22,8,'#6f8fcc');T(c,String(G.passed),W-120,34,16,'#1f4fa3');
  R(c,280,16,440,44,'#f4f6fb');R(c,280,16,440,2,'#1f4fa3');R(c,280,58,440,2,'#1f4fa3');T(c,'TIPP',292,22,8,'#6f8fcc');T(c,hint(),292,36,10,'#1f4fa3');
  R(c,230,538,540,20,'#f4f6fb');R(c,230,538,540,1,'#1f4fa3');T(c,'WASSERVORRAT',240,542,10,'#1f4fa3');R(c,370,542,380,12,'#dce6f5');R(c,370,542,Math.round(380*G.vorrat/100),12,G.vorrat>20?'#2f63b8':'#c8382c');}
function title(t){drawScene(t);c.globalAlpha=.82;R(c,0,0,W,H,'#f4f6fb');c.globalAlpha=1;
  T(c,'SCHLEUSENWÄRTER',500,40,40,'#1f4fa3','Silkscreen','center');T(c,'BRINGE DIE BOOTE DURCH DIE SCHLEUSENTREPPE',500,96,12,'#6f8fcc','Silkscreen','center');
  const rows=[['RAD 1/2/3','SCHIEBER DER KAMMER: LINKS = FÜLLEN, RECHTS = LEEREN'],['KNOPF 1/2/3','TOR DER KAMMER ÖFFNEN ODER SCHLIESSEN'],['REGEL','EIN TOR GEHT NUR AUF, WENN DIE PEGEL GLEICH SIND'],['VORSICHT','ZU SCHNELL FÜLLEN SCHAUKELT BOOTE, KANUS KENTERN'],['WASSER','WAS OBEN ABFLIESST, FEHLT IM VORRAT'],['TREIBHOLZ','VERKLEMMTEN SCHIEBER VOR UND ZURÜCK KURBELN']];
  rows.forEach(([a,b],k)=>{const y=134+k*40;R(c,150,y,700,32,'#ffffff');R(c,150,y,4,32,'#1f4fa3');T(c,a,166,y+10,10,'#1f4fa3');T(c,b,300,y+10,10,'#3a4a6a');});
  for(let i=0;i<3;i++){R(c,250+i*200,386,180,40,'#ffffff');R(c,250+i*200,386,4,40,PC[i]);crank(c,272+i*200,406,t*2,PC[i]);T(c,'KAMMER '+(i+1),292+i*200,392,10,PC[i]);T(c,'RAD + KNOPF '+(i+1),292+i*200,408,8,'#3a4a6a');}
  T(c,'SOLO: ALLE DREI KAMMERN · ZU DRITT: JEDER EINE',500,444,10,'#6f8fcc','Silkscreen','center');T(c,'REKORD '+bestScore,500,466,10,'#6f8fcc','Silkscreen','center');
  if(Math.floor(t*2)%2)T(c,'KNOPF DRÜCKEN ZUM START',500,494,14,'#1f4fa3','Silkscreen','center');
  T(c,'TASTATUR: Q/A, W/S, E/D = RAD LINKS/RECHTS · 1 / 2 / 3 = KNOPF',500,516,8,'#6f8fcc','Silkscreen','center');}
function overScreen(t){drawScene(t);c.globalAlpha=.85;R(c,0,0,W,H,'#f4f6fb');c.globalAlpha=1;T(c,'FEIERABEND!',500,110,36,'#1f4fa3','Silkscreen','center');
  T(c,G.passed+' BOOTE GESCHLEUST',500,190,16,'#3a4a6a','Silkscreen','center');T(c,G.score+' PUNKTE',500,230,28,'#1f4fa3','Silkscreen','center');T(c,'REKORD '+bestScore,500,280,12,'#6f8fcc','Silkscreen','center');
  if(overT>1.5&&Math.floor(t*2)%2)T(c,'KNOPF DRÜCKEN FÜR EINE NEUE SCHICHT',500,340,12,'#1f4fa3','Silkscreen','center');}
let last=performance.now(),tt=0;
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;tt+=dt;const inn=inp.frame(dt);
  if(inn.press.some(Boolean))Snd.init();
  if(mode==='title'){if(!G){newGame();G.mode='demo';}title(tt);if(inn.press.some(Boolean)){newGame();mode='play';Snd.beep(660,.12);}}
  else if(mode==='play'){update(dt,inn);drawScene(tt);hud();}
  else{overT+=dt;overScreen(tt);if(overT>1.5&&inn.press.some(Boolean)){mode='title';G=null;}}
  requestAnimationFrame(loop);}
const fr=document.fonts?Promise.all([document.fonts.load('16px Silkscreen')]):Promise.resolve();Promise.race([fr,new Promise(r=>setTimeout(r,1500))]).catch(()=>{}).then(()=>requestAnimationFrame(loop));
