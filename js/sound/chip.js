/* Chip – kleine Chiptune-Engine für die Kurbelhalle (nur die Klangmaschine)
   Soundtracks und Effekte liegen pro Spiel in js/sound/<spiel>.js und melden sich mit Chip.add(...) an.
   Chip.play('jump') spielt den Soundtrack nahtlos in Schleife, Chip.stop() hält an,
   Chip.sfx('jump','Boing') spielt einen Effekt, Chip.list('jump') nennt die Effekte. */
const Chip=(()=>{
const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const pcOf=n=>{const m=/^([A-G])([#b]?)$/.exec(n);return PC[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0);};
const hz=m=>440*Math.pow(2,(m-69)/12);
const MODES={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],dorian:[0,2,3,5,7,9,10],mixo:[0,2,4,5,7,9,10],harm:[0,2,3,5,7,8,11],phryg:[0,1,3,5,7,8,10]};
const rng=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};
let ac=null,out,mus,fxb,noiseBuf,pw={},cur=null,tg=null,timer=null,step=0,nextT=0,TR=null;

function init(){
  if(ac){if(ac.state==='suspended')ac.resume();return true;}
  try{ac=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return false;}
  const comp=ac.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=4;
  out=ac.createGain();out.gain.value=.8;out.connect(comp);comp.connect(ac.destination);
  mus=ac.createGain();mus.gain.value=.45;mus.connect(out);fxb=ac.createGain();fxb.gain.value=.9;fxb.connect(out);
  const n=ac.sampleRate;noiseBuf=ac.createBuffer(1,n,ac.sampleRate);const d=noiseBuf.getChannelData(0);let v=0;
  for(let i=0;i<n;i++){if(i%2===0)v=Math.random()*2-1;d[i]=v;}
  for(const [k,duty] of [['p12',.125],['p25',.25]]){const N=40,re=new Float32Array(N),im=new Float32Array(N);
    for(let i=1;i<N;i++)re[i]=(2/(i*Math.PI))*Math.sin(i*Math.PI*duty);pw[k]=ac.createPeriodicWave(re,im);}
  document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend();else if(cur)ac.resume();});
  return true;}

// one note or noise burst; o = {w,v,a,dec,sus,r,sl,slt,vib,filt,ff,ffe,rate}
function voice(bus,t,f,d,o){
  const g=ac.createGain(),v=o.v??.2,a=o.a??.004,r=o.r??.04,end=t+Math.max(d,a+.005);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);
  if(o.dec)g.gain.setTargetAtTime(v*(o.sus??.4),t+a,o.dec);
  g.gain.setTargetAtTime(0,end,r/3);
  let src,head=g;
  if(o.filt){const fl=ac.createBiquadFilter();fl.type=o.filt;fl.frequency.setValueAtTime(o.ff,t);if(o.ffe)fl.frequency.exponentialRampToValueAtTime(o.ffe,end);fl.Q.value=o.q??1;fl.connect(g);head=fl;}
  if(o.w==='noise'){src=ac.createBufferSource();src.buffer=noiseBuf;src.loop=true;src.playbackRate.value=o.rate??1;}
  else{src=ac.createOscillator();if(pw[o.w])src.setPeriodicWave(pw[o.w]);else src.type=o.w||'square';
    src.frequency.setValueAtTime(f,t);if(o.sl)src.frequency.exponentialRampToValueAtTime(Math.max(20,o.sl),t+(o.slt??d));
    if(o.vib){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=o.vib[0];lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*o.vib[1],t+Math.min(.25,d));l.connect(lg);lg.connect(src.frequency);l.start(t);l.stop(end+r+.05);}}
  src.connect(head);g.connect(bus);src.start(t);src.stop(end+r+.05);src.onended=()=>{try{g.disconnect();}catch(e){}};}

/* ---------- drums ---------- */
const DRUM={
  k:(b,t,v)=>voice(b,t,160,.1,{w:'triangle',v:.9*v,sl:42,slt:.1,r:.03}),
  s:(b,t,v)=>{voice(b,t,0,.09,{w:'noise',v:.5*v,filt:'bandpass',ff:1900,q:.7,r:.05});voice(b,t,190,.05,{w:'triangle',v:.4*v,sl:120});},
  h:(b,t,v)=>voice(b,t,0,.025,{w:'noise',v:.22*v,filt:'highpass',ff:7000,r:.02}),
  o:(b,t,v)=>voice(b,t,0,.12,{w:'noise',v:.18*v,filt:'highpass',ff:6000,r:.06}),
  c:(b,t,v)=>voice(b,t,0,.03,{w:'noise',v:.3*v,filt:'bandpass',ff:3200,q:2,r:.02,rate:.5}),
  u:(b,t,v)=>{voice(b,t,0,.11,{w:'noise',v:.55*v,filt:'bandpass',ff:1300,ffe:450,q:.8,r:.06,rate:.6});voice(b,t,95,.06,{w:'triangle',v:.35*v,sl:60});},
  x:(b,t,v)=>voice(b,t,0,.07,{w:'noise',v:.26*v,filt:'bandpass',ff:1600,ffe:700,q:.8,r:.04,rate:.6}),
  w:(b,t,v)=>{voice(b,t,880,.62,{w:'p25',v:.09*v,a:.04,r:.15,sl:930,slt:.2,vib:[7,.01]});voice(b,t,1109,.62,{w:'p25',v:.07*v,a:.04,r:.15,sl:1170,slt:.2,vib:[7,.01]});voice(b,t,0,.62,{w:'noise',v:.05*v,filt:'highpass',ff:5000,a:.04,r:.15});},
};
const KITS={
  rock:['k.......k.k.....','....s.......s...','h.h.h.h.h.h.h.h.'],
  four:['k...k...k...k...','....s.......s...','..h...h...h...h.'],
  drive:['k.........k.....','....s.......s..s','hhhhhhhhhhhhhhhh'],
  news:['k..k..k...k.....','....s.......s...','h.h.h.h.h.h.h.h.'],
  soft:['k.......k.......','................','....c.......c...'],
  waltz:['k...........','....h...h...',''],
  shanty:['k.....k.....','......s.....','h.h.h.h.h.h.'],
  none:[],
  steam:['k.......k.......','u.x.u.x.u.x.u.x.','......c.c.......'],
  dock:['k.....k.....','......s.....','c.c.c.c.c.c.'],
  ist3:['','','h..h....h.h...h.'],   // Sternendrift-Intro: stolpernde Hi-Hat (Takt 3),
  ist4:['','','..h..h.h.....h..'],   // (Takt 4),
  ikh3:['k......k........','','..h.h....h..h...'],   // Sternendrift-Intro: Kick und Hi-Hat holprig (Takt 3),
  ikh4:['','','h...h.h.....h..h'],   // (Takt 4, ohne Kick),
  irv3:['','......c......c..','h..h......h.h...'],   // Sternendrift-Intro: verstreute Rimshots (Takt 3),
  irv4:['','...c..........c.','h.....h..h......'],   // (Takt 4),
  mh8:['','','h.h.h.h.h.h.h.h.'],   // Rausschrubben-Intro: Spindel läuft an (Achtel-Hi-Hat),
  mh16:['','','hhhhhhhhhhhhhhhh'],   // (Sechzehntel),
  mk:['k...k...k...k...','','hhhhhhhhhhhhhhhh'],   // (Kick dazu),
  mks:['k...k...k...k...','..............s.','hhhhhhhhhhhhhhhh'],   // (Takt 4: eine synkopierte Snare auf der Und der 4 leitet ins Thema),
  mkso:['k...k...k...k...','..............s.','hhhhhhhhhhhho...'],   // (Variante: offene Hi-Hat auf der 4, dann Stille bis auf die Snare),
  mksk:['k...k...k...k.k.','..............s.','hhhhhhhhhhhhhhhh'],   // (Variante: zusätzliche Kick kurz vor der Snare),
  msn:['','..............s.',''],   // Rausschrubben-Schluss: nur die synkopierte Snare aus dem Intro,
  mks8:['','..............s.','h.h.h.h.h.h.h.h.'],   // (Achtel-Hi-Hat mit der Intro-Snare),
  mhalf:['k.......k.......','....c.......c...','h...h...h...h...'],   // Rausschrubben-Mittelteil: Maschinenpause,
  wtap:['','c...c...c...',''],   // Baustellenballett-Intro: der Dirigent klopft mit dem Taktstock aufs Pult,
  trim4:['','c...c...c...c...',''],   // Nächster Halt: Rimshot in Vierteln (Abfahrt/Einfahrt),
  trim8:['','c.c.c.c.c.c.c.c.',''],   // (in Achteln),
  steamrail:['k.......k.......','u.x.u.x.u.x.u.x.','c.c.c.c.c.c.c.c.'],   // Nächster Halt: leise Dampflok + Schienenstöße im Dampflok-Rhythmus,
  rails:['k...............','','c.c.....c.c.....'],   // Nächster Halt: leises Ta-tak der Schienenstöße statt Dampflok,
  shat:['','','h..h..h..h..'],   // Auf Sendung!: nur Hi-Hat-Ticken wie ein Kamera-Auslöser (12er-Raster),
  skh:['k.....k.....','','h..h..h..h..'],   // (Kick dazu),
  wkick:['k...........','',''],   // Kutterkrieg-Schluss: nur Kick (3/4),
  firek:['k.........k.....','','hhhhhhhhhhhhhhhh'],   // Flammenhölle-Schluss: Groove ohne Snare und ohne Wirbel,
  dnbk:['k.........k.....','','hhh.h.hhh.h.h.h.'],   // Drift-Flitzer-Schluss: ohne Snare und ohne Wirbel,
  tgroove:['k...k...k...k...','','h.h.h.h.h.h.h.h.'],   // Dreipong-Schluss: Groove ohne Snare,
  tkick4:['k...k...k...k...','',''],   // Dreipong-Schluss: nur Kick-Puls,
  tend:['k...............','',''],   // Dreipong-Schluss: nur ein Kick auf 1,
  chq:['','s.....s.....s.....s.....',''],   // Hürdenhelden (Triolenraster, 24 Schritte): Snare in Vierteln,
  ch8:['','s..s..s..s..s..s..s..s..',''],   // (Snare in Achteln),
  chroll:['','s.s.s.s.s.s.s.ssssssssss',''],   // (Snare-Wirbel, wird dichter),
  chgo:['k.......................','','o.......................'],   // (Kick + Becken auf der Eins: Startschuss / Schlussakkord),
  rbk8:['k.......k.......','..........c.....','h.h.h.h.h.h.h.h.'],   // Rohrbruch: Achtel-Hi-Hat, etwas Druck,
  rbknock:['','....c..c.......c',''],   // Rohrbruch: Rohr klopft (nur Rimshots),
  rbkick:['k...............','',''],   // Rohrbruch: nur Kick auf 1,
};

/* ---------- composer ---------- */
const R16=[[[0,4],[4,2],[6,2],[8,4],[12,4]],[[0,2],[2,2],[4,4],[8,2],[10,2],[12,4]],[[0,6],[6,2],[8,4],[12,2],[14,2]],
  [[0,3],[3,3],[6,2],[8,8]],[[0,2],[2,2],[4,2],[6,2],[8,2],[10,2],[12,4]],[[0,4],[4,4],[8,8]],[[2,2],[4,2],[6,4],[10,2],[12,4]],
  [[0,2],[2,1],[3,1],[4,4],[8,2],[10,2],[12,2],[14,2]]];
const R16end=[[[0,4],[4,4],[8,8]],[[0,2],[2,2],[4,4],[8,8]],[[0,6],[6,2],[8,8]],[[0,4],[4,12]]];
const R12=[[[0,4],[4,4],[8,4]],[[0,6],[6,2],[8,4]],[[0,2],[2,2],[4,2],[6,6]],[[0,8],[8,2],[10,2]],[[0,3],[3,3],[6,3],[9,3]],[[0,4],[4,2],[6,2],[8,4]]];
const R12end=[[[0,12]],[[0,6],[6,6]],[[0,4],[4,8]],[[0,8],[8,4]]];

function compose(S){
  const r=rng(S.seed*7919+1),beats=S.beats||4,sub=S.sub||4,spb=beats*sub,sc=MODES[S.mode],pc=pcOf(S.root);
  const prog=S.prog,bars=S.mel?S.mel.length:prog.length*2,len=bars*spb,ev=[];
  const P=(i,oct)=>12*(oct+1)+pc+sc[((i%7)+7)%7]+12*Math.floor(i/7);
  const chordIdx=b=>prog[b%prog.length]-1;
  const tones=c=>[c,c+2,c+4];
  const add=(s,ch,m,l,o)=>ev.push({s,ch,m,l,o});
  // bass
  const bo=S.bassOct??2,BV={w:S.bassW||'triangle',v:S.bassW?.2:.42,r:.03};
  for(let b=0;b<bars;b++){const c=chordIdx(b),R=P(c,bo),F=P(c+4,bo),O=R+12,s0=b*spb,st=S.bass;
    if(st==='root8')for(let k=0;k<spb;k+=2)add(s0+k,'b',k%8===6?O:R,1.6,BV);
    else if(st==='pump')for(let k=0;k<spb;k+=2)add(s0+k,'b',(k/2)%2?O:R,1.5,BV);
    else if(st==='walk'){const nx=P(chordIdx(b+1),bo);const seq=[R,P(c+2,bo),F,nx+(r()<.5?1:-1)];for(let q=0;q<beats;q++)add(s0+q*sub,'b',seq[q%4],sub*.85,BV);}
    else if(st==='synco')[0,3,6,10,12].forEach((k,j)=>{if(k<spb)add(s0+k,'b',j===2?F:j===4?O:R,2,BV);});
    else if(st==='oompah')for(let q=0;q<beats;q++){if(q%2===0)add(s0+q*sub,'b',q%4===0?R:F,sub*.6,BV);}
    else if(st==='waltz')add(s0,'b',R,sub*1.6,BV);
    else if(st==='shanty'){add(s0,'b',R,4,BV);add(s0+6,'b',F,4,BV);}
    else if(st==='pedal')add(s0,'b',R,spb-1,{...BV,v:.38,r:.2});}
  // harmony: arpeggio or stabs
  if(S.arp){const A=S.arp,ao=A.oct??4,AV={w:A.w||'p12',v:A.v??.07,r:A.r??.03,filt:A.filt,ff:A.ff,a:A.a};
    for(let b=0;b<bars;b++){const c=chordIdx(b),tn=A.sev?[c,c+2,c+4,c+6]:tones(c),s0=b*spb;
      if(A.stab){for(let q=1;q<beats;q++)tn.forEach(i=>add(s0+q*sub,'a',P(i,ao),sub*.45,{...AV,v:(A.v??.07)*.7}));}
      else{const rate=A.rate||1,seq=A.sev?[0,1,2,3,2,1]:A.up===false?[0,2,1,2]:[0,1,2,1+2];for(let k=0,j=0;k<spb;k+=rate,j++){const ti=seq[j%seq.length];add(s0+k,'a',A.sev?P(tn[ti],ao):P(tn[ti%3]+(ti>2?7:0),ao),rate*.8,AV);}}}}
  // drums
  // kitAt: {Takt: 'muster'} spielt in einzelnen Takten ein anderes Schlagzeugmuster (dort ohne Wirbel)
  const kit=KITS[S.drums]||[];
  for(let b=0;b<bars;b++){const alt=S.kitAt&&S.kitAt[b]!=null,kt=alt?(KITS[S.kitAt[b]]||[]):kit;kt.forEach((row,ri)=>{for(let k=0;k<Math.min(row.length,spb);k++){let ch=row[k];if(ch==='.')continue;
      add(b*spb+k,'d',ch,0,{v:(ch==='h'&&k%2?.6:1)*(S.dvol&&S.dvol[ch]!=null?S.dvol[ch]:1)});}   // dvol: Lautstärke je Schlaginstrument, z. B. {u:.4,x:.4}
    if(!alt&&ri===0&&b%4===3&&S.drums!=='none'&&S.fill!==false)for(let k=spb-4;k<spb;k++)if(k%2===0||spb===16)add(b*spb+k,'d','s',0,{v:.5+.15*(k-spb+4)});});}
  if(S.whistle)S.whistle.forEach(([b,st])=>add(b*spb+st,'d','w',0,{v:S.dvol&&S.dvol.w!=null?S.dvol.w:1}));
  // melody
  const L=S.lead||{},lo=L.oct??5,LV={w:L.w||'p25',v:L.v??.13,r:L.stacc?.02:(L.rel??.05),dec:L.stacc?.05:.25,sus:L.stacc?.2:.6,vib:L.vib?(L.vib===true?[5.5,.012]:L.vib):null,filt:L.filt,ff:L.ff,a:L.a};   // a = Einschwingzeit (Bläser)
  if(S.mel){S.mel.forEach((bar,bi)=>{let s=0;bar.trim().split(/\s+/).forEach(tok=>{const [nm,ls]=tok.split(':'),len=+ls;
    if(nm!=='r'){const mm=/^([A-G][#b]?)(-?\d)$/.exec(nm),m2=12*(+mm[2]+1)+pcOf(mm[1]);add(bi*spb+s,'l',m2,len*(L.stacc?.45:.92),LV);if(L.det)add(bi*spb+s,'l',m2+L.det,len*.92,{...LV,v:LV.v*.6});if(L.terz){const pcs=sc.map(x=>(x+pc)%12),k=pcs.indexOf(m2%12);if(k>=0)add(bi*spb+s,'l',m2-((pcs[k]-pcs[(k+5)%7]+12)%12),len*.92,{...LV,v:LV.v*.7});}   // terz: zweite Stimme eine Terz tiefer in der Tonleiter
      if(S.echo)add(bi*spb+s+S.echo,'e',m2,len*.6,{...LV,v:LV.v*.32,vib:null});}
    s+=len;});});}else{
  const RT=spb===12?R12:R16,RE=spb===12?R12end:R16end;
  const mkMotif=()=>({r1:RT[Math.floor(r()*RT.length)],r2:RE[Math.floor(r()*RE.length)],dirs:Array.from({length:16},()=>{const x=r();const lp=S.leaps?.35:.15;return x<lp?(r()<.5?3:-3):x<.5?1:x<.85?-1:(r()<.5?2:-2);})});
  const A=mkMotif(),B=mkMotif();const phrases=bars/2,plan=[];
  for(let p=0;p<phrases;p++)plan.push(phrases>=8?['A','A','B','B','A','A','B','A'][p%8]:['A','A','B','A'][p%4]);
  let cur=2+Math.floor(r()*3);
  plan.forEach((m,p)=>{const M=m==='A'?A:B,vary=p%2===1;let di=0;
    [M.r1,M.r2].forEach((rh,bi)=>{const b=p*2+bi,c=chordIdx(b),tn=tones(c);
      rh.forEach(([s,l],ni)=>{let dir=M.dirs[di++%16];if(vary&&bi===1&&ni>0)dir=-dir;
        let cand=cur+dir;if(cand>9)cand-=4;if(cand<-2)cand+=4;
        const strong=s%(sub*2)===0||ni===rh.length-1;
        if(strong){let best=cand,bd=99;for(let i=cand-3;i<=cand+3;i++)if(tn.some(t=>((i-t)%7+7)%7===0)&&Math.abs(i-cand)<bd){bd=Math.abs(i-cand);best=i;}cand=best;}
        if(p===phrases-1&&bi===1&&ni===rh.length-1){cand=Math.round(cand/7)*7;}
        cur=cand;const m2=P(cand,lo);add(b*spb+s,'l',m2,l*(L.stacc?.45:.92),LV);if(L.det)add(b*spb+s,'l',m2+L.det,l*.92,{...LV,v:LV.v*.6});
        if(S.echo)add(b*spb+s+S.echo,'e',m2,l*.6,{...LV,v:LV.v*.32,vib:null});});});});
  }
  // mute: einzelne Takte ohne Schlagzeug (d), Begleitung (a), Bass (b) – z. B. für Intro und Breakdown;
  // 'd' + Trommel (z. B. dk = nur die Kick, ds = nur die Snare) schaltet einzelne Trommeln ab
  if(S.mute)for(const ch in S.mute){const off=new Set(S.mute[ch]),c0=ch[0],dr=ch.slice(1);for(let i=ev.length-1;i>=0;i--){const e=ev[i];if(e.ch===c0&&(!dr||e.m===dr)&&off.has(Math.floor(e.s/spb)))ev.splice(i,1);}}
  // extra: eigene Schlagzeug-Muster für einzelne Takte (Takt -> Zeilen), z. B. eine Snare im Intro; gilt auch in stummgeschalteten Takten
  if(S.extra)for(const b in S.extra)S.extra[b].forEach(row=>{for(let k=0;k<Math.min(row.length,spb);k++){const ch=row[k];if(ch!=='.')add(+b*spb+k,'d',ch,0,{v:ch==='h'&&k%2?.6:1});}});
  ev.sort((a,b)=>a.s-b.s);
  return{ev,len,stepDur:60/S.bpm/sub,swing:S.swing||0,sub,loop0:(S.loop||0)*spb};}
// Schritt -> Position im Lied: erster Durchlauf ganz, danach ab loop0 (z. B. Intro nur einmal)
function pos(c,n){return n<c.len?n:c.loop0+(n-c.len)%(c.len-c.loop0);}

/* ---------- soundtracks ---------- */
const TRACKS={},SFX={};   // werden von den Sounddateien der Spiele per Chip.add(...) gefüllt
const cache={};

function schedStep(i,t){
  for(const e of TR.byStep[i]){
    if(e.ch==='d')DRUM[e.m](tg,t,e.o.v);
    else voice(tg,t,hz(e.m),e.l*TR.stepDur,e.o);}}
function tick(){
  if(!ac||!TR)return;
  if(nextT<ac.currentTime-.25)nextT=ac.currentTime+.05; // nach Pause neu ansetzen
  while(nextT<ac.currentTime+.18){
    const i=pos(TR,step),sw=(i%2===1)?TR.swing*TR.stepDur:0;
    schedStep(i,nextT+sw);nextT+=TR.stepDur;step++;}}
// from = Startschritt (z. B. Takt × Schritte pro Takt), sonst von vorn
function play(key,from){
  if(!init())return;if(ac.state==='suspended')ac.resume();
  if(cur===key&&timer&&from==null)return;stop();
  if(!TRACKS[key])return;
  if(!cache[key]){const c=compose(TRACKS[key]);c.byStep=Array.from({length:c.len},()=>[]);c.ev.forEach(e=>c.byStep[e.s%c.len].push(e));cache[key]=c;}
  TR=cache[key];cur=key;tg=ac.createGain();tg.gain.value=1;tg.connect(mus);
  step=from||0;nextT=ac.currentTime+.06;tick();timer=setInterval(tick,25);}
function stop(){
  if(timer){clearInterval(timer);timer=null;}
  if(tg&&ac){const g=tg;g.gain.setTargetAtTime(0,ac.currentTime,.05);setTimeout(()=>{try{g.disconnect();}catch(e){}},400);}
  tg=null;cur=null;TR=null;}

/* ---------- effects ---------- */
const N=m=>hz(m);
const arp=(notes,dt,w='p25',v=.2,len)=>notes.map((m,i)=>({f:N(m),t:i*dt,d:len??dt*.9,w,v}));
const nz=(d,ff,filt='lowpass',v=.3,extra={})=>({w:'noise',d,ff,filt,v,f:0,...extra});
const thud=(v=.5)=>({w:'triangle',f:140,sl:40,d:.18,v});
const blip=(f=880,w='square',v=.18)=>({w,f,d:.05,v});
const no=[{w:'square',f:220,sl:150,d:.18,v:.16},{w:'square',f:165,sl:110,d:.28,v:.16,t:.18}];
const ding=(m=84)=>[{w:'p12',f:N(m),d:.5,v:.18,dec:.12,sus:.2,r:.3},{w:'triangle',f:N(m+12),d:.4,v:.12,dec:.1,sus:.1,r:.3}];
const fan=arp([60,64,67,72,67,72,76,79],.07,'p25',.18);

const last={};
/* Ein Spiel meldet seinen Sound an: Chip.add('jump', {track:{…}, sfx:{…}, kits:{…}})
   track = Soundtrack (siehe compose), sfx = Effekte nach Namen, kits = eigene Schlagzeug-Muster */
function add(key,o){if(o.kits)Object.assign(KITS,o.kits);if(o.track){TRACKS[key]=o.track;delete cache[key];}if(o.sfx)SFX[key]=Object.assign(SFX[key]||{},o.sfx);}
function sfx(game,name){
  if(!init())return;const def=(SFX[game]||{})[name];if(!def)return;
  const k=game+name,now=ac.currentTime;if(last[k]&&now-last[k]<.08)return;last[k]=now;
  for(const p of def){if(!p)continue;voice(fxb,now+.01+(p.t||0),p.f||0,p.d,p);}}
// einfacher Ton für bestehende Spiele
function tone(f,d,w='square',v=.06){if(!init())return;voice(fxb,ac.currentTime+.005,f,d,{w,v:v*2.5,r:.03});}
function hiss(d,v=.15){if(!init())return;voice(fxb,ac.currentTime+.005,0,d,{w:'noise',v:v*1.6,filt:'lowpass',ff:2500,ffe:400,r:.05});}
// Test: Soundtrack offline rendern (liefert Spitze und RMS)
async function _render(key,secs=8){const sr=22050,oc=new OfflineAudioContext(1,sr*secs,sr);const save=ac;ac=oc;
  const comp=oc.createDynamicsCompressor();out=oc.createGain();out.gain.value=.8;out.connect(comp);comp.connect(oc.destination);mus=oc.createGain();mus.gain.value=.45;mus.connect(out);
  const n=sr;noiseBuf=oc.createBuffer(1,n,sr);const d=noiseBuf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  for(const [k,duty] of [['p12',.125],['p25',.25]]){const N=40,re=new Float32Array(N),im=new Float32Array(N);for(let i=1;i<N;i++)re[i]=(2/(i*Math.PI))*Math.sin(i*Math.PI*duty);pw[k]=oc.createPeriodicWave(re,im);}
  const c=compose(TRACKS[key]);c.byStep=Array.from({length:c.len},()=>[]);c.ev.forEach(e=>c.byStep[e.s%c.len].push(e));TR=c;tg=oc.createGain();tg.connect(mus);
  for(let i=0,t=0;t<secs-.5;i++,t+=c.stepDur)schedStep(pos(c,i),t+(pos(c,i)%2?c.swing*c.stepDur:0));
  const buf=await oc.startRendering();const a=buf.getChannelData(0);let pk=0,ss=0;for(const x of a){pk=Math.max(pk,Math.abs(x));ss+=x*x;}
  ac=save;TR=null;tg=null;pw={};return{pk,rms:Math.sqrt(ss/a.length),loopSec:c.len*c.stepDur,events:c.ev.length,data:Array.from(a.filter((_,i)=>i%2===0))};}
function duck(l){if(ac&&mus)mus.gain.setTargetAtTime(.45*l,ac.currentTime,.15);}   // Musik leiser (l=0..1), z. B. während eines Alarms
return{add,lib:{N,arp,nz,thud,blip,no,ding,fan},_render,init,play,stop,sfx,tone,hiss,duck,list:g=>Object.keys(SFX[g]||{}),get tracks(){return Object.keys(TRACKS);},get playing(){return cur;}};
})();
if(typeof window!=='undefined')window.Chip=Chip;
