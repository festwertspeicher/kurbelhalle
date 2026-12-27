/* Kurbelhalle-Lobby: eine Verbindung zum Handrad, Spiele laufen eingebettet und bekommen die Zeilen weitergereicht */
const GALL=[
  {id:'drift',f:'driftflitzer',n:'DRIFT-FLITZER',st:'NACHTSTADT',p:'1–4',max:4,m:'pvp',len:'3 RUNDEN',col:'#ff4fd8',img:'drift',
   w:['LENKEN: DAS AUTO DREHT MIT','JEDER SPIELER SEIN RAD','JEDER SPIELER SEIN RAD'],b:'KNOPF HALTEN = GAS',sep:true,txt:['DREI RUNDEN DURCH DIE NACHTSTADT.','RÜCKWÄRTS? EINFACH UMDREHEN.']},
  {id:'mill',f:'rausschrubben',n:'RAUSSCHRUBBEN',st:'WERKHALLE DER 80ER',p:'1–3',m:'koop',len:'5 MIN',col:'#c9a24a',img:'mill',
   w:['X-ACHSE · KNOPF: SPINDEL','Y-ACHSE · KNOPF: ×1 / ×4','Z-ACHSE · KNOPF: Z SICHER'],b:'KNÖPFE: SPINDEL · SCHRITT · Z HOCH',txt:['DAS LOCHBILD NACH AUFTRAG FRÄSEN.','AUF DIE RICHTIGE TIEFE ACHTEN.']},
  {id:'tv',f:'aufsendung',n:'AUF SENDUNG!',st:'TIERDOKU LIVE',p:'1–3',m:'koop',len:'3 MIN',col:'#f2c230',img:'tv',
   w:['PAN: SCHWENKEN','TILT: NEIGEN','ZOOM: BRENNWEITE'],b:'KNOPF = AUFNAHME',txt:['DIE REGIE RUFT DIE EINSTELLUNG,','IHR SEID DIE KAMERA. QUOTE HALTEN!']},
  {id:'crane',f:'baustellenballett',n:'BAUSTELLENBALLETT',st:'BAUSTELLE ABENDLICHT',p:'1–3',m:'koop',len:'5 MIN',col:'#f2b321',img:'crane',
   w:['DREHWERK: SCHWENKEN','KATZE: REIN / RAUS','HUBWERK: HOCH / RUNTER'],b:'KNOPF = ANSCHLAGEN / LÖSEN',txt:['LASTEN NACH BAUPLAN AUF DIE ZIELFELDER.','NICHT PENDELN, NICHT ÜBER DIE KOLLEGEN.']},
  {id:'heli',f:'gipfelretter',n:'GIPFELRETTER',st:'ALPEN-RETTUNGSFLUG',p:'1–4',max:4,m:'pvp',len:'ENDLOS',col:'#4c9ad6',img:'heli',
   w:['ROTOR: KURBELN = STEIGEN','JEDER SPIELER SEIN RAD','JEDER SPIELER SEIN RAD'],b:'KNOPF = EINSTEIGEN',sep:true,txt:['DURCHS VERSCHNEITE TAL FLIEGEN,','OHNE ANZUSTOSSEN. WER KOMMT AM WEITESTEN?']},
  {id:'lock',f:'schleusenwaerter',n:'SCHLEUSENWÄRTER',st:'KACHEL-OPTIK',p:'1–3',m:'koop',len:'4 MIN',col:'#1f4fa3',img:'lock',
   w:['KAMMER 1: FÜLLEN / LEEREN','KAMMER 2: FÜLLEN / LEEREN','KAMMER 3: FÜLLEN / LEEREN'],b:'KNOPF = TOR AUF / ZU',txt:['BOOTE DURCH DIE SCHLEUSENTREPPE BRINGEN.','PEGEL ANGLEICHEN, DANN TOR ÖFFNEN.']},
  {id:'ast',f:'sternendrift',n:'STERNENDRIFT',st:'ASTEROIDENFELD',p:'1–4',max:4,m:'pvp',len:'3 MIN',col:'#c8a0ff',img:'ast',
   w:['SCHIFF DREHEN','JEDER SPIELER SEIN RAD','JEDER SPIELER SEIN RAD'],b:'KNOPF HALTEN = SCHUB',sep:true,txt:['STERNENSTAUB SAMMELN, ASTEROIDEN','AUSWEICHEN. IM ALL GIBT ES KEINE BREMSE.']},
  {id:'jump',f:'flammenhoelle',n:'FLAMMENHÖLLE',st:'TIERHEIM IN FLAMMEN',p:'1–4',max:4,m:'koop',len:'3 HERZEN',col:'#ffd77a',img:'jump',
   w:['SPRUNGTUCH VERSCHIEBEN','JEDER SPIELER SEIN TUCH','JEDER SPIELER SEIN TUCH'],b:'KNOPF = EINSTEIGEN',sep:true,txt:['TIERE MIT DEM SPRUNGTUCH ZUM RETTUNGS-','WAGEN TRAGEN. BOMBEN FALLEN LASSEN!']},
  {id:'net',f:'kutterkrieg',n:'KUTTERKRIEG',st:'SEEKARTE',p:'1–4',max:4,m:'pvp',len:'2:30 MIN',col:'#c9b88a',img:'net',
   w:['RUDER (BLEIBT STEHEN)','JEDER SPIELER SEIN RAD','JEDER SPIELER SEIN RAD'],b:'KNOPF = NETZ EINHOLEN',sep:true,txt:['SCHLEIFE MIT DEM NETZ = FANG. WER AM','MEISTEN FISCHE FÄNGT, GEWINNT.']},
  {id:'tram',f:'naechsterhalt',n:'NÄCHSTER HALT',st:'ALTSTADT',p:'1–3',m:'pvp',len:'4 MIN',col:'#e8b4a0',img:'tram',
   w:['FAHREN: VOR = GAS, ZURÜCK = BREMSEN','JEDER SPIELER SEINE BAHN','JEDER SPIELER SEINE BAHN'],b:'KNOPF = TÜREN AUF',sep:true,txt:['AM BAHNSTEIG HALTEN, FAHRGÄSTE EINSTEIGEN','LASSEN, ZUERST IN DEN HAUPTBAHNHOF.']},
  {id:'tri',f:'dreipong',n:'DREIPONG',st:'SCHWARZ-WEISS',p:'1–3',m:'pvp',len:'5 LEBEN',col:'#f0f0f0',img:'tri',
   w:['SCHLÄGER AN DER EIGENEN SEITE','JEDER SPIELER SEINE SEITE','JEDER SPIELER SEINE SEITE'],b:'KNOPF = SCHMETTERSCHLAG',sep:true,txt:['PONG IM DREIECK. SCHNELL KURBELN BEIM','TREFFER = EFFET. FEHLENDE SPIELT DER COMPUTER.']},
  {id:'port',f:'hafenkran',n:'HAFENKRAN',st:'HAFEN BEI NACHT',p:'1–3',m:'koop',len:'24 CONTAINER',col:'#e8b32a',img:'port',
   w:['BRÜCKE: AM KAI = BAY','KATZE: ÜBERS SCHIFF = REIHE','HUBWERK: HOCH / RUNTER'],b:'KNOPF = VERRIEGELN / LÖSEN',txt:['CONTAINER NACH BAY-PLAN AUFS SCHIFF.','SAUBER ABSETZEN, NICHT SCHIEF BELADEN.']},
  {id:'run',f:'huerdenhelden',n:'HÜRDENHELDEN',st:'DORFSPORTFEST',p:'1–3',m:'pvp',len:'110 M',col:'#f2c230',img:'run',
   w:['KURBELN = LAUFEN','JEDER SPIELER SEIN RAD','JEDER SPIELER SEIN RAD'],b:'KNOPF = SPRINGEN',sep:true,txt:['110 M HÜRDEN. RICHTIG ABSPRINGEN,','SONST LIEGT MAN AUF DER BAHN.']},
  {id:'gap',f:'trockenefuesse',n:'TROCKENE FÜSSE',st:'GRACHTEN',p:'1–3',m:'pvp',len:'3 MIN',col:'#d0705a',img:'gap',
   w:['BOOT VERSCHIEBEN','JEDER SPIELER SEINE BRÜCKE','JEDER SPIELER SEINE BRÜCKE'],b:'KNOPF = HUPE',sep:true,txt:['MIT DEM BOOT DIE LÜCKE IN DER BRÜCKE','SCHLIESSEN. NIEMAND SOLL NASS WERDEN.']},
];
// Aus der Spielwahl ausgeblendet (die Spiele bleiben erhalten und sind über spiele/<name>.html oder #<name> erreichbar)
const HIDDEN=['tv','crane','lock','port'];
const GLIST=GALL.filter(g=>!HIDDEN.includes(g.id));
const SOON=['GREIFER-GLÜCK','HÖHENRAUSCH','KLAUS','PETRI HEIL','GLÜCK AUF!','ROHRBRUCH'];
// Vorschaubilder liegen in bilder/vorschau/<datei>.png, die Spielseiten in spiele/<datei>.html
const IMGS={};for(const g of GALL){const im=new Image();im.src='bilder/vorschau/'+g.f+'.png';IMGS[g.id]=im;}

const cv=document.getElementById('lobby'),c=cv.getContext('2d');c.imageSmoothingEnabled=false;
const inp=new Input(cv,30);
const $=id=>document.getElementById(id);
const statusEl=$('status'),conBtn=$('con'),sndBtn=$('snd'),backBtn=$('back'),frameBox=$('game'),holdEl=$('hold');
inp.msg=t=>{statusEl.textContent=t;};
const LOOK={idle:['Handrad verbinden','',''],wait:['Verbinde …','#6a5a1a','#f2c230'],ok:['Handrad ✓ verbunden','#1f5a2a','#62c46b'],busy:['Port belegt','#6a1f1a','#e8584a'],noreply:['Keine Antwort','#6a3f12','#f0a040'],error:['Kein Web Serial','#6a1f1a','#e8584a']};
const updBoards=boardButtons(inp,conBtn);   // „+ Handrad“ (zweiter Micro) und „Tauschen“
inp.onState=st=>{const L=LOOK[st]||LOOK.idle;updBoards();conBtn.textContent=st==='ok'&&inp.boards.length>1?'2 Micros ✓ verbunden':L[0];conBtn.style.background=L[1];conBtn.style.borderColor=L[2];conBtn.title=st==='ok'?'Klicken trennt die Verbindung':'';send({kh:'state',st});};
conBtn.onclick=()=>inp.connect();

// ---------- Weiterleitung an das laufende Spiel ----------
let frame=null,frameReady=false,current=null,lastWheel=[0,0,0,0],btnSrc=['','','',''];
function send(m){if(frame&&frameReady)try{frame.contentWindow.postMessage(m,'*');}catch(e){}}
inp.onLine=l=>{send({kh:'line',line:l});const p=l.split(',');if(p[0]==='E')for(let i=0;i<4;i++){if(parseInt(p[i+1],10))lastWheel[i]=performance.now();}if(p[0]==='B')btnSrc[+p[1]]='rad';};
addEventListener('message',e=>{const m=e.data||{};if(!frame||e.source!==frame.contentWindow)return;
  if(m.kh==='ready'){frameReady=true;send({kh:'sound',on:soundOn});send({kh:'state',st:inp.state||'idle'});}
  if(m.kh==='exit')toLobby();});

// ---------- Ton ----------
let soundOn=false;
sndBtn.onclick=()=>{soundOn=!soundOn;sndBtn.textContent=soundOn?'Ton aus':'Ton an';sndBtn.setAttribute('aria-pressed',String(soundOn));
  if(current)send({kh:'sound',on:soundOn});else if(soundOn){Chip.init();Chip.play('intro');}else Chip.stop();};
$('fs').onclick=()=>{const el=document.documentElement;try{(el.requestFullscreen?el.requestFullscreen():Promise.reject()).catch(()=>inp.msg('Vollbild ist hier nicht möglich.'));}catch(e){}};

// ---------- Spiel starten / verlassen ----------
// Adresse merkt sich das Spiel (index.html#flammenhoelle): Neu laden öffnet es wieder, die Zurück-Taste des Browsers führt zur Spielwahl.
let pushed=false;
function startGame(g,fromHash){if(current===g)return;if(current)closeFrame();current=g;Chip.stop();frameReady=false;
  if(!fromHash){history.pushState(null,'','#'+g.f);pushed=true;}
  frame=document.createElement('iframe');frame.name='kurbelhalle-lobby';frame.title=g.n;frame.setAttribute('allow','autoplay; fullscreen');
  frame.src='spiele/'+g.f+'.html';
  frame.onload=()=>{try{frame.contentWindow.focus();}catch(e){}};
  frameBox.replaceChildren(frame);frameBox.hidden=false;cv.hidden=true;backBtn.hidden=false;
  inp.btn.fill(false);}
function closeFrame(){frameReady=false;frameBox.replaceChildren();frame=null;}
function toLobby(fromHash){if(!current)return;if(!fromHash&&location.hash){if(pushed){pushed=false;history.back();return;}history.replaceState(null,'',location.pathname+location.search);}current=null;frameReady=false;frameBox.replaceChildren();frameBox.hidden=true;frame=null;cv.hidden=false;backBtn.hidden=true;holdT=0;holdEl.hidden=true;
  inp.btn.fill(false);cv.focus();if(soundOn){Chip.init();Chip.play('intro');}}
backBtn.onclick=()=>toLobby();
function fromHash(){const h=decodeURIComponent(location.hash.slice(1)),g=GALL.find(x=>x.f===h||x.id===h);if(g)startGame(g,true);else toLobby(true);}
addEventListener('popstate',fromHash);addEventListener('hashchange',fromHash);
if(location.hash)setTimeout(fromHash,0);
inp.autoConnect();   // schon freigegebenes Handrad ohne Klick verbinden
addEventListener('keydown',e=>{if(e.key==='Escape'&&current)toLobby();});

// ---------- Lobby-Bedienung ----------
let sel=0,selPos=0,wheelAcc=0,holdT=0,t=0;
const STEP=25;   // 25 Schritte = Vierteldrehung pro Spiel
addEventListener('keydown',e=>{if(current)return;if(e.key==='ArrowRight'){sel=(sel+1)%GLIST.length;Chip.sfx('menu','Blättern');}if(e.key==='ArrowLeft'){sel=(sel+GLIST.length-1)%GLIST.length;Chip.sfx('menu','Blättern');}if(e.key==='Enter'){Chip.sfx('menu','Auswählen');startGame(GLIST[sel]);}});
cv.addEventListener('click',e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*1000,y=(e.clientY-r.top)/r.height*562;if(y<60||y>250)return;
  const d=Math.round((x-500)/230);const i=sel+d;if(i>=0&&i<GLIST.length){if(i===sel)startGame(GLIST[sel]);else sel=i;}});

// Logo der Kurbelhalle: Messing-Handrad mit vier Knöpfen in den Spielerfarben, daneben der Schriftzug
function logo(x,y,t){const cx=x+18,cy=y+18,a=t*.6;
  ring(c,cx+1,cy+2,14,4,'#2a2214');ring(c,cx,cy,14,4,'#c9a24a');ring(c,cx,cy,11,1,'#7a6128');
  for(let s=0;s<4;s++){const b=a+s*Math.PI/2;ln(c,cx,cy,cx+Math.cos(b)*11,cy+Math.sin(b)*11,2,'#a8862e');}
  disc(c,cx,cy,4,'#e8c060');disc(c,cx,cy,2,'#7a6128');
  PC.forEach((col,k)=>{const b=a+Math.PI/4+k*Math.PI/2;disc(c,Math.round(cx+Math.cos(b)*14),Math.round(cy+Math.sin(b)*14),3,col);});
  T(c,'KURBELHALLE',x+44,y+4,22,'#3a2c12');T(c,'KURBELHALLE',x+42,y+2,22,'#e8c060');
  T(c,'SPIELHALLE FÜR HANDRÄDER',x+44,y+28,8,'#a59a82');}
function tile(g,x,y,w,h,on){R(c,x+6,y+6,w,h,'#0a0907');R(c,x-3,y-3,w+6,h+6,on?'#c9a24a':'#3a352c');R(c,x,y,w,h,'#000');
  const im=IMGS[g.id];if(im.complete&&im.naturalWidth)c.drawImage(im,0,0,im.naturalWidth,im.naturalHeight,x,y,w,h);
  if(!on){c.globalAlpha=.5;R(c,x,y,w,h,'#000');c.globalAlpha=1;}}
function draw(dt){t+=dt;const W0=1000,H0=562;
  R(c,0,0,W0,H0,'#16130f');for(let y=0;y<H0;y+=4)R(c,0,y,W0,1,'#191510');
  R(c,0,0,W0,44,'#0e0d0b');R(c,0,42,W0,2,'#7a6128');logo(18,4,t);
  selPos=lerp(selPos,sel,1-Math.exp(-dt*10));
  R(c,0,236,W0,4,'#2a251d');
  GLIST.map((g,i)=>[g,i]).sort((a,b)=>Math.abs(b[1]-selPos)-Math.abs(a[1]-selPos)).forEach(([g,i])=>{const d=i-selPos,on=Math.abs(d)<.3,sc=on?1.25:1-Math.min(.3,Math.abs(d)*.12),w=Math.round(240*sc),h=Math.round(w*.5625);
    const x=Math.round(500+d*250-w/2),y=Math.round(224-h-(on?4+Math.round(2*Math.sin(t*4)):0));tile(g,x,y,w,h,on);if(on)T(c,'◀ '+g.n+' ▶',500,y+h+12,10,'#efe6cf','Silkscreen','center');});
  const g=GLIST[sel];
  // Infos
  R(c,24,272,460,206,'#221d17');R(c,24,272,460,2,'#c9a24a');T(c,g.n,40,286,22,'#efe6cf');T(c,g.st,40,314,10,'#c9a24a');
  g.txt.forEach((l,k)=>T(c,l,40,336+k*16,10,'#a59a82'));
  [['SPIELER',g.p],['DAUER',g.len]].forEach(([k,v],j)=>{const x=40+j*140;R(c,x,382,128,40,'#16130f');T(c,k,x+10,388,8,'#a59a82');T(c,v,x+10,402,14,'#efe6cf');});
  {const pv=g.m==='pvp',mc=pv?'#e0823c':'#3fb08f';R(c,320,382,148,40,'#16130f');R(c,320,382,4,40,mc);T(c,pv?'GEGENEINANDER':'MITEINANDER',332,388,8,mc);T(c,pv?'PVP':'KOOP',332,402,14,'#efe6cf');}
  T(c,g.b,40,440,10,'#f2c230');T(c,'IM SPIEL: ESC ODER ZWEI KNÖPFE 2 S HALTEN = ZURÜCK',40,458,8,'#a59a82');
  // Räder live
  R(c,504,272,472,206,'#221d17');R(c,504,272,472,2,'#c9a24a');T(c,'RÄDER',520,286,10,'#a59a82');const nr=g.max||3;   // Spiele für 4 Spieler zeigen vier Räder
  T(c,inp.state==='ok'?(inp.boards.length>1?'2 MICROS VERBUNDEN':'HANDRAD VERBUNDEN'):(nr>3?'TASTATUR: Q/A W/S E/D R/F · 1–4':'TASTATUR: Q/A W/S E/D · 1 2 3'),960,286,8,inp.state==='ok'?'#62c46b':'#a59a82','Silkscreen','right');
  for(let i=0;i<nr;i++){const rh=nr>3?38:48,y=nr>3?300+i*43:306+i*56,col=PC[i],act=performance.now()-lastWheel[i]<300||Math.abs(wheelVis[i])>0.05;R(c,520,y,440,rh,'#16130f');R(c,520,y,3,rh,col);
    crank(c,546,y+rh/2,wheelAng[i],act?col:'#5a5245');T(c,'RAD '+(i+1),566,y+rh/2-16,10,col);T(c,g.sep&&i>0?g.w[1]:g.w[i],566,y+rh/2+2,8,'#efe6cf');
    R(c,920,y+rh/2-11,22,22,inp.btn[i]?col:'#3a3328');if(inp.btn[i]){c.globalAlpha=.3;disc(c,931,y+rh/2,16,col);c.globalAlpha=1;}}
}
const wheelAng=[0,0,0,0],wheelVis=[0,0,0,0];

let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;const inn=inp.frame(dt);
  if(!current){
    for(let i=0;i<4;i++){wheelAng[i]+=inn.d[i]*.25;wheelVis[i]=lerp(wheelVis[i],inn.d[i],.3);}
    wheelAcc+=inn.d.reduce((a,b)=>a+b,0);
    while(wheelAcc>=STEP){wheelAcc-=STEP;if(sel<GLIST.length-1){sel++;Chip.sfx('menu','Blättern');}}
    while(wheelAcc<=-STEP){wheelAcc+=STEP;if(sel>0){sel--;Chip.sfx('menu','Blättern');}}
    if(inn.press.some(Boolean)){Chip.sfx('menu','Auswählen');startGame(GLIST[sel]);}
    draw(dt);
  }else{
    // zwei Knöpfe gleichzeitig 2 s halten = zurück zur Lobby
    const n=inp.btn.filter(Boolean).length;
    if(n>=2){holdT+=dt;holdEl.hidden=false;holdEl.style.setProperty('--p',Math.min(1,holdT/2));if(holdT>=2)toLobby();}else{holdT=0;holdEl.hidden=true;}
  }
  requestAnimationFrame(loop);}
const fr=document.fonts?Promise.all([document.fonts.load('16px Silkscreen')]):Promise.resolve();Promise.race([fr,new Promise(r=>setTimeout(r,1500))]).catch(()=>{}).then(()=>requestAnimationFrame(loop));
