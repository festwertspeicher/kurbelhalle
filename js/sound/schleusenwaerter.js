/* Schleusenwärter: Soundtrack und Effekte. Braucht js/sound/chip.js.
   track: bpm, Tonart (root/mode), Akkordfolge (prog), Bass, Schlagzeug (drums), Melodie (mel: Note:Länge in 16teln)
   sfx: Effekte nach Namen, aufgerufen im Spiel mit Snd.fx('Name') */
(()=>{const {N,arp,nz,thud,blip,no,ding,fan}=Chip.lib;
Chip.add('lock',{
  track:{bpm:92,root:'F',mode:'major',bass:'walk',drums:'soft',lead:{w:'triangle',oct:5,v:.2},arp:{rate:2},echo:3,seed:94,
    // 32 Takte: Wasser steigt 4 · Thema mit Motiv-Echo 8 · Kurbeln 8 · Thema wiederholt 8 · Letzte Glocke 4 (Glockentöne in der Lage des Intros, zuletzt ohne Schlagzeug)
    prog:[1,6,2,5,1,6,2,5,1,6,2,5,1,4,1,5,1,4,2,5,1,6,2,5,1,6,2,5,1,6,2,5],
    mute:{d:[0,1,30,31],a:[0,1,2,3,30,31]},kitAt:{},
    mel:['F5:2 A5:2 C6:2 A5:2 r:8','F5:2 A5:2 D6:2 A5:2 r:8','G5:2 Bb5:2 D6:2 G6:2 r:8','G5:2 C6:2 E6:2 G6:2 Bb6:4 r:4',
         'C6:3 F6:3 E6:2 F6:8','D6:2 C6:2 D6:4 D6:8','D6:3 G6:3 F6:2 G6:8','E6:2 F6:2 E6:4 E6:8',
         'F6:2 E6:2 A6:2 G6:2 A6:2 G6:2 F6:4','A6:3 F6:3 D6:2 F6:8','Bb6:3 G6:3 D6:2 G6:8','G6:2 F6:2 E6:2 D6:2 C6:8',
         'F5:2 A5:2 C6:2 A5:2 F5:2 A5:2 C6:2 F6:2','Bb5:2 D6:2 F6:2 D6:2 Bb5:2 D6:2 F6:2 Bb6:2','A5:2 C6:2 F6:2 C6:2 A5:2 C6:2 F6:2 A6:2','G6:2 E6:2 C6:2 E6:2 G6:2 E6:2 C6:2 G5:2',
         'F6:2 C6:2 A5:2 C6:2 F6:2 C6:2 A6:2 F6:2','Bb6:2 F6:2 D6:2 F6:2 Bb6:2 F6:2 D6:2 Bb5:2','G6:2 D6:2 Bb5:2 D6:2 G6:2 Bb6:2 A6:2 G6:2','E6:2 G6:2 C7:2 G6:2 E6:2 C6:2 Bb5:2 G5:2',
         'C6:3 F6:3 E6:2 F6:8','D6:2 C6:2 D6:4 D6:8','D6:3 G6:3 F6:2 G6:8','E6:2 F6:2 E6:4 E6:8',
         'F6:2 E6:2 A6:2 G6:2 A6:2 G6:2 F6:4','A6:3 F6:3 D6:2 F6:8','Bb6:3 G6:3 D6:2 G6:8','G6:2 F6:2 E6:2 D6:2 C6:8',
         'C6:2 r:6 A5:2 r:6','F5:2 r:14','Bb5:2 r:6 G5:2 r:6','E5:2 r:2 G5:2 r:2 C6:2 r:6']},
  sfx:{'Tor':[{w:'triangle',f:90,sl:70,d:.8,v:.35},nz(.8,300,'lowpass',.15)],'Wasser':[nz(1.2,500,'lowpass',.2,{a:.4,ffe:900})],'Geschleust':[...ding(79),...ding(84).map(x=>({...x,t:.12}))],'Gekentert':[nz(.5,1200,'bandpass',.3),{w:'square',f:300,sl:80,d:.5,v:.12}]},
});
})();
