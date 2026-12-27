/* Handrad-Test: zeigt Rohdaten, Drehrichtung und Knöpfe beider Handräder */
const COLS=['var(--red)','var(--yel)','var(--blu)'];
const W=[0,1,2].map(i=>({pos:0,last:0,btn:false,presses:0,ang:0,hist:[],seen:false}));
let port=null,writer=null,reader=null,lines=0,connected=false,identified='',hello=false,lastRx=0,ping=null,btnState='idle';
const $=id=>document.getElementById(id);
const logEl=$('log');

// --- Umgebung prüfen
function checks(){
  const c=[];
  const inFrame=(()=>{try{return window.self!==window.top;}catch(e){return true;}})();
  c.push(['serial' in navigator,'Web Serial vorhanden'+('serial' in navigator?'':' – nur Chrome oder Edge am Computer')]);
  c.push([window.isSecureContext,'Sicherer Kontext (lokale Datei, localhost oder https)']);
  c.push([!inFrame,inFrame?'Seite läuft in einem eingebetteten Rahmen – dort ist Web Serial meist gesperrt. Datei herunterladen und direkt öffnen.':'Seite läuft nicht eingebettet']);
  $('checks').innerHTML=c.map(([ok,t])=>`<div class="${ok?'good':'bad'}">${t}</div>`).join('');
}
checks();

// --- Räder aufbauen
$('wheels').innerHTML=W.map((w,i)=>`
  <section class="wheel" style="--c:${COLS[i]}" aria-label="Rad ${i+1}">
    <h2>Rad ${i+1} <small id="seen${i}">noch keine Daten</small></h2>
    <svg class="dial" viewBox="-60 -60 120 120" aria-hidden="true">
      <circle r="54" fill="#2c261f" stroke="#574b3d" stroke-width="3"/>
      ${Array.from({length:20},(_,k)=>{const a=k/20*Math.PI*2;return `<line x1="${Math.cos(a)*46}" y1="${Math.sin(a)*46}" x2="${Math.cos(a)*52}" y2="${Math.sin(a)*52}" stroke="#574b3d" stroke-width="2"/>`;}).join('')}
      <g id="g${i}"><line x1="0" y1="0" x2="0" y2="-42" stroke="${['#E84A3C','#F2C230','#3C8CE8'][i]}" stroke-width="6" stroke-linecap="round"/><circle cx="0" cy="-30" r="7" fill="${['#E84A3C','#F2C230','#3C8CE8'][i]}"/></g>
      <circle r="8" fill="#574b3d"/>
    </svg>
    <div class="nums">
      <span>Position (Rasten)</span><b id="p${i}">0</b>
      <span>Tempo: <strong id="v${i}">0</strong> Rasten/s · letzte Meldung <strong id="d${i}">–</strong></span>
      <div class="lamp"><i id="l${i}"></i><span>Taster · <span id="c${i}">0</span>× gedrückt</span></div>
    </div>
  </section>`).join('');

function log(txt,cls='in'){
  if(cls==='in'&&txt.startsWith('E')&&!$('showE').checked)return;
  const t=new Date(),ts=t.toLocaleTimeString('de-DE')+'.'+String(t.getMilliseconds()).padStart(3,'0');
  const d=document.createElement('div');d.className=cls;d.textContent=ts+'  '+txt;logEl.appendChild(d);
  while(logEl.childNodes.length>400)logEl.removeChild(logEl.firstChild);
  logEl.scrollTop=logEl.scrollHeight;}
$('clr').onclick=()=>{logEl.textContent='';};

function turn(i,d,src){if(i>2)return;const w=W[i];w.pos+=d;w.last=d;w.ang+=d*(360/40);w.hist.push([performance.now(),d]);
  if(!w.seen){w.seen=true;$('seen'+i).textContent=src==='key'?'Tastatur':'Daten kommen an';}
  $('p'+i).textContent=w.pos;$('d'+i).textContent=(d>0?'+':'')+d;}
function button(i,on,src){if(i>2)return;const w=W[i];if(on&&!w.btn)w.presses++;w.btn=on;$('l'+i).classList.toggle('on',on);$('c'+i).textContent=w.presses;
  if(!w.seen){w.seen=true;$('seen'+i).textContent=src==='key'?'Tastatur':'Daten kommen an';}}

function parse(line){
  if(!line)return;lines++;lastRx=performance.now();
  if(line.startsWith('HANDRAD')&&hello){if(btnState!=='ok')setBtn('ok');return;}
  log(line);
  const p=line.split(',');
  if(p[0]==='E'){for(let i=0;i<p.length-1;i++){const d=parseInt(p[i+1],10)||0;if(d)turn(i,d,'serial');}}
  else if(p[0]==='B'){button(parseInt(p[1],10),p[2]==='1','serial');}
  else if(p[0]==='HANDRAD'){hello=true;identified=`Controller erkannt: ${p[1]} Räder, Protokoll ${p[2]}`;log(identified,'sys');setBtn('ok');status();}
  else if(p[0]==='S'){const n=(p.length-1)/2;for(let i=0;i<n;i++){W[i].pos=parseInt(p[1+i],10)||0;$('p'+i).textContent=W[i].pos;button(i,p[1+n+i]==='1','serial');}}
  else log('  ↑ unbekannte Zeile – kommt dieser Text vom richtigen Sketch?','err');}

// Animation und Tempo
function frame(){const now=performance.now();
  W.forEach((w,i)=>{w.hist=w.hist.filter(([t])=>now-t<1000);const v=w.hist.reduce((a,[,d])=>a+d,0);$('v'+i).textContent=v;
    const g=$('g'+i);w.shown=(w.shown??0)+(w.ang-(w.shown??0))*.35;g.setAttribute('transform',`rotate(${w.shown.toFixed(1)})`);});
  requestAnimationFrame(frame);}
requestAnimationFrame(frame);

const LOOK={idle:['Handrad verbinden','',''],wait:['Verbinde …','#6a5a1a','#f2c230'],ok:['Handrad ✓ verbunden','#1f5a2a','#62c46b'],busy:['Port belegt – erneut versuchen','#6a1f1a','#e8584a'],noreply:['Keine Antwort','#6a3f12','#f0a040']};
function setBtn(st){btnState=st;const L=LOOK[st]||LOOK.idle,b=$('con');b.textContent=L[0];b.style.background=L[1];b.style.borderColor=L[2];b.style.color=L[1]?'#efe6cf':'';}
function status(){$('dot').classList.toggle('on',connected);$('st').textContent=connected?('verbunden'+(identified?' · '+identified:' · warte auf Antwort …')):'nicht verbunden';
  ['dis','q','r','s'].forEach(id=>$(id).disabled=!connected);$('con').disabled=connected;if(!connected&&btnState!=='busy')setBtn('idle');}

async function send(cmd,quiet){if(!writer)return;try{await writer.write(new TextEncoder().encode(cmd+'\n'));if(!quiet)log('→ '+cmd,'outl');}catch(e){log('Senden fehlgeschlagen: '+e.message,'err');}}

async function connect(){
  if(!('serial' in navigator)){log('Web Serial gibt es hier nicht. Bitte Chrome oder Edge am Computer nutzen.','err');return;}
  try{port=await navigator.serial.requestPort();}
  catch(e){log(e.name==='NotFoundError'?'Kein Gerät ausgewählt.':(e.name==='SecurityError'?'Web Serial ist hier gesperrt (eingebettete Seite?). Datei lokal öffnen.':'Auswahl fehlgeschlagen: '+e.message),'err');return;}
  const info=port.getInfo();log(`Gerät gewählt (USB ${info.usbVendorId?.toString(16)??'?'}:${info.usbProductId?.toString(16)??'?'})`,'sys');
  try{await port.open({baudRate:115200});}
  catch(e){setBtn('busy');log('Port belegt: '+e.message+' – ist der serielle Monitor der Arduino-IDE oder ein Spiel in einem anderen Fenster noch verbunden? Dort schließen und erneut verbinden.','err');return;}
  try{await port.setSignals({dataTerminalReady:true,requestToSend:true});}catch(e){}
  connected=true;identified='';hello=false;lastRx=performance.now();status();setBtn('wait');log('Port offen mit 115200 Baud.','sys');
  writer=port.writable.getWriter();
  setTimeout(()=>send('?'),400);
  setTimeout(()=>{if(connected&&!hello){setBtn('noreply');log(lines?'Daten kommen, aber keine Antwort auf „?“. Läuft der richtige Sketch?':'Nach 2 s noch keine einzige Zeile empfangen. Läuft der richtige Sketch? Richtiger Port gewählt?','err');}},2200);
  clearInterval(ping);ping=setInterval(()=>{if(!connected)return;if(hello&&performance.now()-lastRx>5000&&btnState==='ok'){setBtn('noreply');log('Handrad antwortet nicht mehr.','err');}send('?',true);},2500);
  readLoop();}

async function readLoop(){
  const dec=new TextDecoder();let buf='';
  try{
    reader=port.readable.getReader();
    while(true){const {value,done}=await reader.read();if(done)break;buf+=dec.decode(value,{stream:true});
      let n;while((n=buf.indexOf('\n'))>=0){parse(buf.slice(0,n).replace(/\r$/,'').trim());buf=buf.slice(n+1);}}
  }catch(e){log('Lesefehler: '+e.message,'err');}
  finally{try{reader&&reader.releaseLock();}catch(e){}}
  clearInterval(ping);if(connected){connected=false;status();log('Verbindung beendet.','sys');}}

async function disconnect(){connected=false;clearInterval(ping);status();
  try{reader&&await reader.cancel();}catch(e){}
  try{writer&&writer.releaseLock();}catch(e){}
  try{port&&await port.close();}catch(e){}
  writer=null;reader=null;port=null;log('Getrennt.','sys');}

$('con').onclick=connect;$('dis').onclick=disconnect;
$('q').onclick=()=>send('?');$('r').onclick=()=>{send('R');W.forEach((w,i)=>{w.pos=0;$('p'+i).textContent=0;});};$('s').onclick=()=>send('S');
if('serial' in navigator)navigator.serial.addEventListener('disconnect',e=>{if(e.target===port){log('USB-Gerät wurde abgezogen.','err');connected=false;status();}});

// Tastatur-Fallback
const TK={q:[0,1],a:[0,-1],w:[1,1],s:[1,-1],e:[2,1],d:[2,-1]},BK={'1':0,'2':1,'3':2};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();
  if(TK[k]){turn(TK[k][0],TK[k][1],'key');log(`Tastatur: Rad ${TK[k][0]+1} ${TK[k][1]>0?'+1':'-1'}`,'sys');}
  if(k in BK&&!e.repeat){button(BK[k],true,'key');log(`Tastatur: Taster ${BK[k]+1} gedrückt`,'sys');}});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k in BK)button(BK[k],false,'key');});
status();
