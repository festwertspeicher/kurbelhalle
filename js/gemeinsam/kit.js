/* Gemeinsame Start- und Endbildschirme: Einsteigen, Figur wählen und bestätigen, Countdown, Ergebnis. */
/* Gemeinsame Start- und Endbildschirme: PvP (jeder steigt mit seinem Knopf ein) und Koop (Rollen je Rad) */
const KIT={players:[0,1,2,3].map(i=>({i,joined:false,av:[0,4,1,2][i],avAcc:0})),lobbyT:0,max:3};
const avName=a=>AV[((a%AV.length)+AV.length)%AV.length].n;
function kitReset(){KIT.players.forEach(p=>{p.joined=false;});KIT.lobbyT=0;}
// PvP: Knopf = einsteigen, Rad = Figur, Knopf nochmal = Figur bestätigen; sind alle bestätigt, startet ein 3-s-Countdown
// max: wie viele Spieler das Spiel kann (3 oder 4)
function kitJoin(inn,dt,onStart,max=3){KIT.max=max;
  KIT.players.forEach((p,i)=>{if(i>=max)return;if(inn.press[i]){if(!p.joined){p.joined=true;p.ok=false;Snd.beep(520+i*120,.1,'square',.05);}else if(!p.ok){p.ok=true;Snd.beep(780,.12,'square',.05);Snd.beep(1170,.12,'square',.04);}}
    if(p.joined&&!p.ok){p.avAcc+=inn.d[i];while(Math.abs(p.avAcc)>=8){p.av+=Math.sign(p.avAcc);p.avAcc-=8*Math.sign(p.avAcc);Snd.beep(900,.03,'square',.03);}}});
  const js=KIT.players.filter(p=>p.joined);if(js.length&&js.every(p=>p.ok)){KIT.lobbyT-=dt;if(KIT.lobbyT<=0)onStart(js);}else KIT.lobbyT=3;}
// Koop: ein beliebiger Knopf startet, alle drei Räder sind besetzt (allein: Tastatur oder alle Räder selbst)
function kitTeam(inn,onStart){if(inn.press.some(Boolean)){Snd.beep(660,.1,'square',.05);onStart();}}
function kitPanel(o){return{bg:o.bg||'#0e0d0b',panel:o.panel||'#1d1914',ink:o.ink||'#efe6cf',muted:o.muted||'#a59a82',accent:o.accent||'#f2c230'};}
function kitJoinDraw(t,o){const P=kitPanel(o);c.globalAlpha=.8;R(c,0,0,W,H,P.bg);c.globalAlpha=1;
  T(c,o.title,500,44,40,P.accent,'Silkscreen','center');(o.lines||[]).forEach((l,k)=>T(c,l,500,96+k*16,10,P.muted,'Silkscreen','center'));
  KIT.players.forEach((p,i)=>{if(i>=KIT.max)return;const x=kitCol(i),col=PC[i];R(c,x-100,150,200,250,P.panel);R(c,x-100,150,200,3,p.joined?col:'#3a352c');
    if(o.icon)o.icon(x,196,i,p.joined,t);T(c,'RAD '+(i+1),x,232,12,col,'Silkscreen','center');
    if(p.joined){R(c,x-30,254,60,64,P.bg);avatar(c,x-24,256,p.av,3);T(c,avName(p.av),x,326,10,P.ink,'Silkscreen','center');if(p.ok){T(c,'BESTÄTIGT',x,346,10,col,'Silkscreen','center');T(c,'WARTE AUF DIE ANDEREN',x,362,8,P.muted,'Silkscreen','center');}else{T(c,'RAD DREHEN = FIGUR',x,346,8,P.muted,'Silkscreen','center');T(c,'KNOPF = BESTÄTIGEN',x,362,8,col,'Silkscreen','center');}}
    else if(Math.floor(t*2)%2){T(c,'KNOPF '+(i+1),x,284,14,P.ink,'Silkscreen','center');T(c,'ZUM EINSTEIGEN',x,306,10,P.muted,'Silkscreen','center');}});
  const n=KIT.players.filter(p=>p.joined).length;R(c,280,420,440,40,P.panel);T(c,n?(KIT.players.filter(p=>p.joined).every(p=>p.ok)?n+' SPIELER · START IN '+Math.max(1,Math.ceil(KIT.lobbyT)):'KNOPF NOCHMAL = FIGUR BESTÄTIGEN'):'KNOPF DRÜCKEN ZUM EINSTEIGEN',500,433,14,P.accent,'Silkscreen','center');
  T(c,o.keys||(KIT.max>3?'TASTATUR: Q/A, W/S, E/D, R/F = RAD 1–4 · 1 / 2 / 3 / 4 = KNOPF':'TASTATUR: Q/A, W/S, E/D = RAD 1/2/3 · 1 / 2 / 3 = KNOPF'),500,486,8,P.muted,'Silkscreen','center');}
// Spaltenmitte der Figurenwahl: 3 Spalten im Abstand 250, 4 Spalten im Abstand 240
function kitCol(i){const n=KIT.max;return Math.round(500+(i-(n-1)/2)*(n>3?240:250));}
function kitTeamDraw(t,o){const P=kitPanel(o);c.globalAlpha=.82;R(c,0,0,W,H,P.bg);c.globalAlpha=1;
  T(c,o.title,500,40,40,P.accent,'Silkscreen','center');(o.lines||[]).forEach((l,k)=>T(c,l,500,92+k*16,10,P.muted,'Silkscreen','center'));
  o.roles.forEach(([a,b],i)=>{const x=170+i*330,col=PC[i];R(c,x-150,160,300,170,P.panel);R(c,x-150,160,300,3,col);crank(c,x,206,t*(1+i*.3),col);
    T(c,'RAD '+(i+1),x,234,12,col,'Silkscreen','center');T(c,a,x,258,14,P.ink,'Silkscreen','center');T(c,b,x,284,8,P.muted,'Silkscreen','center');if(o.btns)T(c,'KNOPF: '+o.btns[i],x,304,8,col,'Silkscreen','center');});
  T(c,'MITEINANDER · KOOP · ALLEIN GEHT ES MIT ALLEN DREI RÄDERN',500,352,10,'#3fb08f','Silkscreen','center');
  if(o.best!=null)T(c,'REKORD '+o.best,500,376,10,P.muted,'Silkscreen','center');
  R(c,300,410,400,40,P.panel);if(Math.floor(t*2)%2)T(c,'BELIEBIGER KNOPF = START',500,423,14,P.accent,'Silkscreen','center');
  T(c,o.keys||'TASTATUR: Q/A, W/S, E/D = RAD 1/2/3 · 1 / 2 / 3 = KNOPF',500,476,8,P.muted,'Silkscreen','center');}
function kitOverDraw(t,o,overT){const P=kitPanel(o);c.globalAlpha=.85;R(c,0,0,W,H,P.bg);c.globalAlpha=1;T(c,o.title,500,70,32,P.accent,'Silkscreen','center');
  if(o.sub)T(c,o.sub,500,112,12,P.muted,'Silkscreen','center');
  const rs=o.rows||[],sp=rs.length>3?64:84,rh=sp-14;   // bei 4 Spielern enger
  rs.forEach((r,k)=>{const y=(rs.length>3?136:150)+k*sp;R(c,240,y,520,rh,P.panel);R(c,240,y,4,rh,r.col);if(r.av!=null){R(c,254,y+(rh-58)/2,48,58,P.bg);avatar(c,256,y+(rh-58)/2,r.av,3);}
    T(c,r.name,316,y+rh/2-21,12,r.col);T(c,r.value,316,y+rh/2+1,16,P.ink);});
  (o.stats||[]).forEach(([k,v],j)=>{const x=200+j*(600/o.stats.length),w=600/o.stats.length-12;R(c,x,160,w,90,P.panel);T(c,k,x+w/2,176,10,P.muted,'Silkscreen','center');T(c,v,x+w/2,204,24,P.ink,'Silkscreen','center');});
  if(o.best!=null)T(c,'REKORD '+o.best,500,420,12,P.accent,'Silkscreen','center');
  if(overT>1.5&&Math.floor(t*2)%2)T(c,o.prompt||'KNOPF DRÜCKEN FÜR EINE NEUE RUNDE',500,460,12,P.ink,'Silkscreen','center');}
function kitLoop(update,render){let last=performance.now();
  function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;const inn=inp.frame(dt);update(dt,inn);render();requestAnimationFrame(loop);}
  const fr=document.fonts?Promise.all([document.fonts.load('16px Silkscreen')]):Promise.resolve();Promise.race([fr,new Promise(r=>setTimeout(r,1500))]).catch(()=>{}).then(()=>requestAnimationFrame(loop));}
