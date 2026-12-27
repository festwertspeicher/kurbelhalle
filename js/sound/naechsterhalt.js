/* Nächster Halt: Soundtrack und Effekte. Braucht js/sound/chip.js.
   track: bpm, Tonart (root/mode), Akkordfolge (prog), Bass, Schlagzeug (drums), Melodie (mel: Note:Länge in 16teln)
   sfx: Effekte nach Namen, aufgerufen im Spiel mit Snd.fx('Name') */
(()=>{const {N,arp,nz,thud,blip,no,ding,fan}=Chip.lib;
Chip.add('tram',{
  kits:{
    steamrim:['k.......k.......','c.c.c.c.c.c.c.c.','......c.c.......'],   // Nächster Halt: Rimshot statt Dampf-Snare, im Dampflok-Muster,
  },
  track:{bpm:126,root:'D',mode:'major',bass:'pump',drums:'steamrim',fill:false,lead:{w:'p25',v:.13,vib:[5,.008]},seed:194,whistle:[[0,0],[11,10],[27,10]],dvol:{k:0.7,c:0.5,w:0.6},
    // 32 Takte: Abfahrt 4 · Thema 8 (Pfiff am Ende) · Sonntagsfahrt 8 · Thema 8 · Bimmel mit Echo 4 · Dampflok-Muster mit Rimshot statt Dampf-Snare
    prog:[1,4,5,1,1,4,5,1,1,4,5,1,4,1,4,5,6,2,4,5,1,4,5,1,1,4,5,1,1,5,1,5],
    mute:{d:[30,31]},kitAt:{0:'trim4',1:'trim8'},
    mel:['r:16','r:16','r:16','r:8 A3:2 B3:2 C#4:2 E4:2',
         'F#4:2 F#4:2 A4:2 F#4:2 D4:4 A3:4','B3:2 D4:2 G4:4 F#4:2 E4:2 D4:4','C#4:2 E4:2 A4:4 G4:2 F#4:2 E4:4','F#4:4 E4:2 D4:2 D4:4 r:4',
         'A4:2 A4:2 B4:2 A4:2 F#4:4 D4:4','G4:2 G4:2 B4:2 G4:2 D4:4 B3:4','E4:2 F#4:2 G4:2 A4:2 C#5:4 E4:4','D5:4 A4:2 F#4:2 r:8',
         'B4:8 D5:8','A4:16','B4:8 G4:8','A4:8 E4:8',
         'F#4:8 B4:8','E4:8 G4:8','D4:4 G4:4 B4:8','C#5:8 E4:8',
         'F#4:2 F#4:2 A4:2 F#4:2 D4:4 A3:4','B3:2 D4:2 G4:4 F#4:2 E4:2 D4:4','C#4:2 E4:2 A4:4 G4:2 F#4:2 E4:4','F#4:4 E4:2 D4:2 D4:4 r:4',
         'A4:2 A4:2 B4:2 A4:2 F#4:4 D4:4','G4:2 G4:2 B4:2 G4:2 D4:4 B3:4','E4:2 F#4:2 G4:2 A4:2 C#5:4 E4:4','D5:4 A4:2 F#4:2 r:8',
         'D5:4 A4:4 F#4:8','E4:4 C#4:4 A3:8','D5:2 r:2 D5:2 r:10','D4:2 r:2 D4:2 r:10']},
  sfx:{'Pfiff':[{w:'p25',f:880,sl:930,slt:.2,d:.7,v:.14,a:.04,r:.15,vib:[7,.01]},{w:'p25',f:1109,sl:1170,slt:.2,d:.7,v:.1,a:.04,r:.15,vib:[7,.01]}],'Dampf':[nz(.5,1400,'bandpass',.3,{ffe:400,a:.02,r:.2})],'Klingel':[...ding(96),...ding(96).map(x=>({...x,t:.2}))],'Türen':[nz(.35,800,'lowpass',.12),{w:'triangle',f:440,d:.08,v:.15,t:.35},{w:'triangle',f:350,d:.1,v:.15,t:.45}],'Bremse':[nz(.5,3600,'bandpass',.12,{q:6}),{w:'p12',f:2400,d:.5,v:.04,vib:[18,.01]}],'Einsteigen':[blip(990,'p12',.12)]},
});
})();
