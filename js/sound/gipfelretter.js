/* Gipfelretter: Soundtrack und Effekte. Braucht js/sound/chip.js.
   track: bpm, Tonart (root/mode), Akkordfolge (prog), Bass, Schlagzeug (drums), Melodie (mel: Note:Länge in 16teln)
   sfx: Effekte nach Namen, aufgerufen im Spiel mit Snd.fx('Name') */
(()=>{const {N,arp,nz,thud,blip,no,ding,fan}=Chip.lib;
Chip.add('heli',{
  kits:{
    rescue:['k.....k...k.....','....s.......s...','h.h.h.h.h.h.h.h.'],
  },
  track:{bpm:116,root:'D',mode:'minor',bass:'root8',drums:'rescue',lead:{w:'p25',vib:true},arp:{rate:1,v:.045},seed:116,
    // 32 Takte: Intro 4 · Thema 16 · Mittelteil 8 (Arpeggien-Aufbau, dann punktierte Hymne) · Schluss 4
    prog:[1,6,3,7,1,6,3,7,1,6,7,5,1,6,3,7,1,6,7,5,1,6,7,3,6,7,1,5,1,6,5,1],
    mute:{a:[0,1]},
    mel:['r:16','r:16','r:16','r:16',
         'D5:6 F5:2 A5:8','Bb5:6 A5:2 F5:4 D5:4','C5:6 F5:2 A5:6 G5:2','G5:12 E5:4',
         'D5:6 F5:2 A5:6 D6:2','D6:6 C6:2 Bb5:4 A5:4','G5:6 A5:2 Bb5:4 C6:4','A5:12 r:4',
         'A5:2 D6:2 A5:2 F5:2 D5:4 F5:4','Bb5:2 D6:2 Bb5:2 F5:2 D5:4 F5:4','A5:2 C6:2 A5:2 F5:2 C5:4 F5:4','G5:2 C6:2 G5:2 E5:2 C5:4 E5:4',
         'F5:4 E5:2 D5:2 A5:8','Bb5:4 A5:2 G5:2 F5:8','E5:4 F5:2 G5:2 C6:8','A5:8 E5:4 A4:4',
         'D5:2 F5:2 A5:2 F5:2 D5:2 F5:2 A5:4','D5:2 F5:2 Bb5:2 F5:2 D5:2 F5:2 Bb5:4','E5:2 G5:2 C6:2 G5:2 E5:2 G5:2 C6:4','F5:2 A5:2 C6:2 F6:2 A6:8',
         'F6:6 D6:2 Bb5:8','G6:6 E6:2 C6:8','A6:6 F6:2 D6:8','E6:6 C6:2 A5:8',
         'D5:6 F5:2 A5:8','Bb5:6 A5:2 F5:4 D5:4','G5:6 A5:2 F5:4 E5:4','D5:12 r:4']},
  sfx:{'Einsteigen':arp([67,72],.06),'Start':arp([60,64,67,72,76],.06),'Absturz':[nz(.7,1400,'lowpass',.45,{ffe:200}),{w:'triangle',f:320,sl:40,d:.7,v:.4}],'Rekord':fan},
});
})();
