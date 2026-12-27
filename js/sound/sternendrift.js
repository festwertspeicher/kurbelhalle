/* Sternendrift: Soundtrack und Effekte. Braucht js/sound/chip.js.
   track: bpm, Tonart (root/mode), Akkordfolge (prog), Bass, Schlagzeug (drums), Melodie (mel: Note:Länge in 16teln)
   sfx: Effekte nach Namen, aufgerufen im Spiel mit Snd.fx('Name') */
(()=>{const {N,arp,nz,thud,blip,no,ding,fan}=Chip.lib;
Chip.add('ast',{
  kits:{
    space:['k...............','........c.......','..............h.'],
  },
  track:{bpm:84,root:'C#',mode:'minor',bass:'pedal',drums:'space',lead:{w:'triangle',oct:7,v:.17,vib:[4,.016],rel:.6,det:.1},arp:{rate:1,v:.05},echo:4,seed:205,
    // 32 Takte: Intro 4 (ab Takt 3 stolpernde Hi-Hat) · Thema 8 · Gegenstimme 8 (tiefer, ruhig) · Thema stufenweise in den Ausklang 8 · Glocken-Ausklang 4
    prog:[1,6,1,7,1,6,1,7,1,6,1,7,6,7,1,1,6,7,4,5,1,6,1,7,1,6,1,7,1,6,1,1],
    mute:{d:[0,1,30,31]},kitAt:{2:'ist3',3:'ist4'},   // Intro ohne Wirbel, Ausklang ohne Schlagzeug
    mel:['r:16','r:16','r:16','r:16',
         'G#7:3 B7:3 C#8:2 G#7:8','E7:2 F#7:2 G#7:4 C#8:8','C#8:3 E8:3 B7:2 E7:8','D#7:2 C#7:2 B6:4 B6:8',
         'C#7:3 F#7:3 E7:2 E7:8','C#7:4 E7:4 E7:8','E7:3 G#7:3 A7:2 E7:8','D#7:2 C#7:2 B6:4 C#7:8',
         'C#7:4 B6:4 A6:8','D#7:4 C#7:4 B6:8','G#6:8 E6:8','C#7:16',
         'E7:4 C#7:4 A6:8','F#7:4 D#7:4 B6:8','C#7:8 A6:8','D#7:8 G#7:8',
         'G#7:3 B7:3 C#8:2 G#7:8','E7:2 F#7:2 G#7:4 C#8:8','C#8:3 E8:3 B7:2 E7:8','D#7:2 C#7:2 B6:4 B6:8',
         'C#7:3 F#7:3 E7:2 E7:8','C#7:4 E7:4 E7:8','E7:3 G#7:3 A7:2 G#7:8','F#7:2 E7:2 D#7:4 C#7:8',
         'C#8:4 G#7:4 E7:4 C#7:4','A7:4 E7:4 C#7:4 A6:4','G#6:8 C#7:8','C#7:16']},
  sfx:{'Schub':[nz(.3,900,'lowpass',.25)],'Stoß':[thud(.6),nz(.12,1200,'lowpass',.2)],'Einsammeln':arp([84,91],.05,'p12',.16)},
});
})();
