/* Eingabe: Handrad über Web Serial (mit Handshake und automatischem Wiederverbinden), Tastatur, Touch.
   Läuft die Seite in der Lobby (iframe), kommen die Handrad-Zeilen per postMessage von dort. */
const EMBEDDED=(()=>{try{return window.parent!==window&&/kurbelhalle-lobby/.test(window.name);}catch(e){return false;}})();
/* Eingabe: Handräder über Web Serial (bis zu zwei Arduino Micros), Tastatur (halten = kurbeln), Touch (ziehen = kurbeln, tippen = Knopf)
   Beide Micros laufen mit derselben Firmware. Die Seite vergibt beim Verbinden die Board-ID:
   das erste verbundene Board ist Micro 1 (Rad 1–2), das zweite Micro 2 (Rad 3–4). „Tauschen“ dreht die Zuordnung um.
   Spiele sehen davon nichts: Sie bekommen ein Gerät mit bis zu vier Rädern (d[0..3], press[0..3]). */
const NW=4,WHEELS_PER_BOARD=2;
class Input{
  constructor(canvas,keyRate,onMsg){this.d=Array(NW).fill(0);this.btn=Array(NW).fill(false);this.press=Array(NW).fill(false);this.acc=Array(NW).fill(0);this.kh={};this.keyRate=keyRate;this.msg=onMsg||(()=>{});this.serial=false;this.any=false;this.boards=[];this.state='idle';
    const tk={q:[0,1],a:[0,-1],w:[1,1],s:[1,-1],e:[2,1],d:[2,-1],r:[3,1],f:[3,-1]},bk={'1':0,'2':1,'3':2,'4':3};this.tk=tk;
    addEventListener('keydown',e=>{const k=e.key.toLowerCase();this.any=true;if(tk[k]){this.kh[k]=true;e.preventDefault();}if(k in bk&&!e.repeat)this._b(bk[k],true);if(k===' '){e.preventDefault();if(!e.repeat)this._b(0,true);}});
    addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(tk[k])this.kh[k]=false;if(k in bk)this._b(bk[k],false);if(k===' ')this._b(0,false);});
    addEventListener('blur',()=>{this.kh={};this.btn=Array(NW).fill(false);});
    const pts={};const lane=e=>{const r=canvas.getBoundingClientRect();return clamp(Math.floor((e.clientX-r.left)/r.width*3),0,2);};
    canvas.addEventListener('pointerdown',e=>{this.any=true;canvas.setPointerCapture(e.pointerId);pts[e.pointerId]={i:lane(e),y:e.clientY,moved:0};});
    canvas.addEventListener('pointermove',e=>{const p=pts[e.pointerId];if(!p)return;const dy=p.y-e.clientY;p.y=e.clientY;p.moved+=Math.abs(dy);this.acc[p.i]+=dy*.6;});
    const up=e=>{const p=pts[e.pointerId];if(!p)return;if(p.moved<8){this._b(p.i,true);setTimeout(()=>this._b(p.i,false),120);}delete pts[e.pointerId];};
    canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
    this.embedded=EMBEDDED;
    if(EMBEDDED){addEventListener('message',e=>{const m=e.data||{};if(m.kh==='line')this._apply(m.line,0);else if(m.kh==='state'){this.serial=m.st==='ok';}});
      addEventListener('keydown',e=>{if(e.key==='Escape')parent.postMessage({kh:'exit'},'*');});}
    if('serial' in navigator&&navigator.serial.addEventListener)navigator.serial.addEventListener('disconnect',e=>{const B=this.boards.find(b=>b.port===e.target);if(B)this._closed(B,'USB-Kabel von Micro '+(B.id+1)+' abgezogen.');});}
  _b(i,p){if(i<0||i>=NW)return;if(p&&!this.btn[i])this.press[i]=true;this.btn[i]=p;}
  held(i){return this.btn[i];}
  frame(dt){for(const k in this.tk)if(this.kh[k]){const [i,s]=this.tk[k];this.acc[i]+=s*this.keyRate*dt;}
    for(let i=0;i<NW;i++){const w=Math.trunc(this.acc[i]);if(w){this.d[i]+=w;this.acc[i]-=w;}}
    const o={d:this.d.slice(),press:this.press.slice()};this.d.fill(0);this.press.fill(false);return o;}
  setState(st,txt){this.state=st;if(txt)this.msg(txt);if(this.onState)this.onState(st,txt);}
  // Gesamtzustand aus allen Boards: ok nur, wenn jedes verbundene Board geantwortet hat
  _sum(txt){const bs=this.boards;this.serial=bs.length>0;
    if(!bs.length){this.setState('idle',txt);return;}
    const st=bs.some(b=>b.silent)?'noreply':bs.every(b=>b.hello)?'ok':'wait';
    this.setState(st,txt||this.describe());}
  describe(){return this.boards.slice().sort((a,b)=>a.id-b.id).map(b=>'Micro '+(b.id+1)+': '+(b.hello?(b.wheels===1?'Rad '+(b.id*WHEELS_PER_BOARD+1):'Rad '+(b.id*WHEELS_PER_BOARD+1)+'–'+(b.id*WHEELS_PER_BOARD+b.wheels)):'wartet auf Antwort')).join(' · ');}
  // Klick auf den Hauptknopf: verbinden, oder (wenn schon verbunden) alle trennen
  async connect(){if(this.boards.length){await this.disconnect();return;}await this.addBoard();}
  // weiteres Board verbinden (zweiter Micro)
  async addBoard(){
    if(!('serial' in navigator)){this.setState('error','Web Serial gibt es hier nicht. Datei herunterladen und lokal in Chrome oder Edge öffnen.');return;}
    if(this.boards.length>=2){this.msg('Es sind schon zwei Micros verbunden.');return;}
    let port;
    try{port=await navigator.serial.requestPort();}
    catch(e){this.msg(e&&e.name==='NotFoundError'?'Kein Gerät gewählt.':(e&&e.name==='SecurityError'?'Web Serial ist hier gesperrt. Datei herunterladen und lokal öffnen.':'Auswahl fehlgeschlagen: '+(e&&e.message||e)));if(!this.boards.length)this.setState('idle');return;}
    if(this.boards.some(b=>b.port===port)){this.msg('Dieser Micro ist schon verbunden. Im Auswahlfenster den anderen COM-Port wählen.');return;}
    await this._open(port);}
  // Ohne Klick wieder verbinden: Ports, die der Browser für diese Seite schon freigegeben hat (getPorts),
  // werden beim Laden still geöffnet (höchstens zwei). Klappt, wenn Chrome die Freigabe gespeichert hat (z. B. http://localhost).
  async autoConnect(){if(this.boards.length||!('serial' in navigator)||EMBEDDED)return false;
    try{const ps=await navigator.serial.getPorts();if(!ps.length)return false;this.msg('Bekannte Handräder gefunden, verbinde …');for(const p of ps.slice(0,2))await this._open(p);return this.serial;}catch(e){return false;}}
  async _open(port){
    const used=this.boards.map(b=>b.id),id=[0,1].find(k=>!used.includes(k));   // Board-ID: erste freie Nummer
    this.setState('wait','Verbinde Micro '+(id+1)+' …');
    try{await port.open({baudRate:115200});}
    catch(e){if(!this.boards.length)this.setState('busy','Port belegt: Ist der serielle Monitor der Arduino-IDE oder ein anderes Fenster noch verbunden? Dort schließen und erneut verbinden.');else{this._sum();this.msg('Port belegt: Micro '+(id+1)+' ist in einem anderen Programm geöffnet.');}return;}
    const B={port,id,hello:false,silent:false,wheels:0,lastRx:performance.now(),writer:null,reader:null};
    try{B.writer=port.writable.getWriter();}catch(e){}
    this.boards.push(B);this.serial=true;
    this._read(B);
    setTimeout(()=>this._send(B,'?'),300);
    B.hs=setTimeout(()=>{if(!B.hello&&this.boards.includes(B)){B.silent=true;this._sum('Micro '+(B.id+1)+': Port offen, aber keine Antwort. Richtiger Port gewählt? Sketch hochgeladen?');}},2200);
    B.ping=setInterval(()=>{if(B.hello&&performance.now()-B.lastRx>5000&&!B.silent){B.silent=true;this._sum('Micro '+(B.id+1)+' antwortet nicht mehr.');}this._send(B,'?');},2500);
    this._sum();}
  async _read(B){const dec=new TextDecoder();let buf='';
    try{B.reader=B.port.readable.getReader();
      while(true){const {value,done}=await B.reader.read();if(done)break;buf+=dec.decode(value,{stream:true});
        let n;while((n=buf.indexOf('\n'))>=0){this._rx(B,buf.slice(0,n).trim());buf=buf.slice(n+1);}}}
    catch(e){}finally{try{B.reader.releaseLock();}catch(e){}this._closed(B,'Micro '+(B.id+1)+' getrennt.');}}
  _closed(B,t){const k=this.boards.indexOf(B);if(k<0)return;this.boards.splice(k,1);clearInterval(B.ping);clearTimeout(B.hs);try{B.writer&&B.writer.releaseLock();}catch(e){}try{B.port.close();}catch(e){}this._sum(t);}
  async _send(B,c){try{if(B.writer)await B.writer.write(new TextEncoder().encode(c+'\n'));}catch(e){}}
  async disconnect(){const bs=this.boards.splice(0);for(const B of bs){clearInterval(B.ping);clearTimeout(B.hs);try{B.reader&&await B.reader.cancel();}catch(e){}try{B.writer&&B.writer.releaseLock();}catch(e){}try{await B.port.close();}catch(e){}}this._sum('Getrennt.');}
  // Micro 1 und Micro 2 tauschen (falls die Räder andersherum am Automaten sitzen)
  swap(){if(this.boards.length<2)return;this.boards.forEach(b=>b.id=1-b.id);this.btn.fill(false);this._sum('Getauscht: Die Räder 1–2 und 3–4 haben die Plätze gewechselt.');}
  // Zeile von einem Board: in Spielnummern umrechnen (Board-ID × 2 + Rad)
  _rx(B,l){if(!l)return;B.lastRx=performance.now();const p=l.split(',');
    if(p[0]==='HANDRAD'){B.wheels=Math.min(WHEELS_PER_BOARD,parseInt(p[1],10)||0);const was=B.hello&&!B.silent;B.hello=true;B.silent=false;if(!was)this._sum();return;}
    if(B.silent){B.silent=false;this._sum();}
    const base=B.id*WHEELS_PER_BOARD;let out=null;
    if(p[0]==='E'){const v=Array(NW).fill(0);for(let k=0;k<WHEELS_PER_BOARD;k++)if(base+k<NW)v[base+k]=parseInt(p[k+1],10)||0;out='E,'+v.join(',');}
    else if(p[0]==='B'){const i=base+(parseInt(p[1],10)||0);if(i<NW)out='B,'+i+','+(p[2]==='1'?1:0);}
    if(!out)return;if(this.onLine)this.onLine(out);this._apply(out);}
  // Zeile in Spielnummern anwenden (auch für eingebettete Spiele, die sie von der Lobby bekommen)
  _apply(l){if(!l)return;const p=l.split(',');
    if(p[0]==='E'){for(let i=0;i<NW;i++)this.d[i]+=parseInt(p[i+1],10)||0;this.any=true;}
    else if(p[0]==='B'){this._b(parseInt(p[1],10),p[2]==='1');this.any=true;}}
}
// Knöpfe „+ Handrad“ und „Tauschen“ neben dem Verbinden-Knopf (Lobby und allein geöffnete Spielseiten)
function boardButtons(inp,conBtn){
  const mk=(txt,title,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.title=title;b.hidden=true;b.onclick=fn;conBtn.after(b);return b;};
  const swap=mk('Tauschen','Micro 1 und Micro 2 vertauschen (Rad 1–2 ⇄ Rad 3–4)',()=>inp.swap());
  const add=mk('+ Handrad','Zweiten Arduino Micro verbinden (Rad 3–4)',()=>inp.addBoard());
  return()=>{const n=inp.boards.length;add.hidden=!(n===1);swap.hidden=!(n===2);};}
/* Ton: kleine Synth-Effekte, erst nach der ersten Eingabe */
const Snd={on:false,track:null,
  init(){if(typeof Chip!=='undefined')Chip.init();},
  set(on){this.on=on;if(typeof Chip==='undefined')return;if(on){Chip.init();if(this.track)Chip.play(this.track);}else Chip.stop();},
  fx(name){if(this.on&&this.track&&typeof Chip!=='undefined')Chip.sfx(this.track,name);},
  beep(f,d,type='square',v=.06){if(this.on&&typeof Chip!=='undefined')Chip.tone(f,d,type,v);},
  duck(l){if(typeof Chip!=='undefined'&&Chip.duck)Chip.duck(l);},
  noise(d,v=.15){if(this.on&&typeof Chip!=='undefined')Chip.hiss(d,v);}};
function fitCanvas(cv,stage){const f=()=>{const r=stage.getBoundingClientRect(),sc=Math.min(r.width/1000,r.height/562);cv.style.width=Math.floor(1000*sc)+'px';cv.style.height=Math.floor(562*sc)+'px';};addEventListener('resize',f);new ResizeObserver(f).observe(stage);f();}
function setupBar(inp,cv){const m=document.getElementById('msg');inp.msg=t=>{m.textContent=t;};
  if(EMBEDDED){const bar=document.querySelector('.bar');if(bar)bar.style.display='none';document.body.style.padding='0';
    addEventListener('message',e=>{const d=e.data||{};if(d.kh==='sound'){Snd.set(!!d.on);}});
    parent.postMessage({kh:'ready'},'*');return;}
  const cb=document.getElementById('con');cb.onclick=()=>inp.connect();const upd=boardButtons(inp,cb);
  const LOOK={idle:['Handrad verbinden','',''],wait:['Verbinde …','#6a5a1a','#f2c230'],ok:['Handrad ✓ (trennen)','#1f5a2a','#62c46b'],busy:['Port belegt','#6a1f1a','#e8584a'],noreply:['Keine Antwort','#6a3f12','#f0a040'],error:['Kein Web Serial','#6a1f1a','#e8584a']};
  inp.onState=st=>{const L=LOOK[st]||LOOK.idle;cb.textContent=st==='ok'&&inp.boards.length>1?'2 Micros ✓ (trennen)':L[0];cb.style.background=L[1];cb.style.borderColor=L[2];cb.title=st==='ok'?'Klicken trennt die Verbindung':'';upd();};
  const mb=document.getElementById('mute');mb.setAttribute('aria-pressed','false');mb.onclick=()=>{Snd.set(!Snd.on);mb.textContent=Snd.on?'Ton aus':'Ton an';mb.setAttribute('aria-pressed',String(Snd.on));};
  document.getElementById('fs').onclick=()=>{const el=document.documentElement;try{(el.requestFullscreen?el.requestFullscreen():Promise.reject()).catch(()=>inp.msg('Vollbild ist hier nicht möglich.'));}catch(e){inp.msg('Vollbild ist hier nicht möglich.');}};
  inp.autoConnect();}   // allein geöffnet: schon freigegebenes Handrad ohne Klick verbinden
function best(key,v){let b=0;try{b=+localStorage.getItem(key)||0;if(v!=null&&v>b){localStorage.setItem(key,String(v));b=v;}}catch(e){}return b;}
