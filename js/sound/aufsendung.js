/* Auf Sendung!: Soundtrack und Effekte. Braucht js/sound/chip.js.
   track: bpm, Tonart (root/mode), Akkordfolge (prog), Bass, Schlagzeug (drums), Melodie (mel: Note:Länge in 16teln)
   sfx: Effekte nach Namen, aufgerufen im Spiel mit Snd.fx('Name') */
(()=>{const {N,arp,nz,thud,blip,no,ding,fan}=Chip.lib;
Chip.add('tv',{
  kits:{
    savanna:['k.....k..k..','...c.....c..','h.hh.hh.hh.h'],
  },
  track:{bpm:100,beats:4,sub:3,root:'F',mode:'major',bass:'shanty',drums:'savanna',lead:{w:'triangle',v:.24,stacc:true},echo:3,seed:41,
    // 32 Takte im Shuffle: Savannenmorgen 4 · Thema (Takt 8 endet tief) 8 · Herde zieht vorbei mit Septime 8 · Thema wiederholt 8 · Sonnenuntergang 4
    prog:[1,4,1,5,1,4,1,5,1,4,1,5,1,4,1,5,1,4,5,5,1,4,1,5,1,4,1,5,1,4,1,5],
    mute:{d:[0,1,30,31]},kitAt:{},
    mel:['F4:1 A4:1 C5:1 F5:3 r:6','F4:1 Bb4:1 D5:1 F5:3 r:6','A4:1 C5:1 F5:1 A5:3 r:6','G4:1 C5:1 E5:1 G5:3 E5:3 C5:3',
         'C5:3 A4:3 C5:2 D5:1 C5:3','D5:3 F5:3 D5:2 C5:1 A4:3','C5:3 A4:3 G4:2 F4:1 G4:3','A4:3 G4:3 C4:6',
         'F5:2 F5:1 D5:3 C5:2 D5:1 F5:3','G5:3 F5:3 D5:3 C5:3','A4:2 C5:1 D5:3 C5:2 A4:1 G4:3','F4:12',
         'F4:1 A4:1 C5:1 F5:1 C5:1 A4:1 F4:1 A4:1 C5:1 F5:3','Bb4:1 D5:1 F5:1 Bb5:1 F5:1 D5:1 Bb4:1 D5:1 F5:1 Bb5:3','A4:1 C5:1 F5:1 A5:1 F5:1 C5:1 A4:1 C5:1 F5:1 A5:3','G4:1 C5:1 E5:1 G5:1 E5:1 C5:1 G4:1 C5:1 E5:1 G5:3',
         'F4:1 A4:1 C5:1 F5:1 C5:1 A4:1 F4:1 A4:1 C5:1 F5:3','Bb4:1 D5:1 F5:1 Bb5:1 F5:1 D5:1 Bb4:1 D5:1 F5:1 Bb5:3','G4:1 C5:1 E5:1 G5:1 E5:1 C5:1 G4:1 C5:1 E5:1 G5:3','E5:1 G5:1 Bb5:1 G5:1 E5:1 C5:1 Bb4:1 G4:1 E4:1 G4:3',
         'C5:3 A4:3 C5:2 D5:1 C5:3','D5:3 F5:3 D5:2 C5:1 A4:3','C5:3 A4:3 G4:2 F4:1 G4:3','A4:3 G4:3 C4:6',
         'F5:2 F5:1 D5:3 C5:2 D5:1 F5:3','G5:3 F5:3 D5:3 C5:3','A4:2 C5:1 D5:3 C5:2 A4:1 G4:3','F4:12',
         'F5:1 C5:1 A4:1 F4:3 r:6','F5:1 D5:1 Bb4:1 F4:3 r:6','A5:1 F5:1 C5:1 A4:3 r:6','G5:1 E5:1 C5:1 G4:3 r:6']},
  sfx:{'Auslöser':[nz(.03,5000,'highpass',.35),nz(.04,4000,'highpass',.25,{t:.07})],'Schnitt':[blip(1320,'p12')],'Treffer':arp([76,79,84],.06),'Verwackelt':no},
});
})();
