/* Drift-Flitzer: Soundtrack und Effekte. Braucht js/sound/chip.js.
   track: bpm, Tonart (root/mode), Akkordfolge (prog), Bass, Schlagzeug (drums), Melodie (mel: Note:Länge in 16teln)
   sfx: Effekte nach Namen, aufgerufen im Spiel mit Snd.fx('Name') */
(()=>{const {N,arp,nz,thud,blip,no,ding,fan}=Chip.lib;
Chip.add('drift',{
  kits:{
    dnb:['k.........k.....','....s..s....s...','hhh.h.hhh.h.h.ho'],
  },
  track:{bpm:172,root:'F#',mode:'harm',bass:'synco',bassW:'p25',drums:'dnb',lead:{w:'sawtooth',v:.1,det:.15,filt:'lowpass',ff:2600,vib:[5,.01],rel:.12},arp:{rate:2,v:.045,w:'p25'},echo:3,seed:22,
    // 32 Takte: Intro 4 (Beat + Bass) · Thema 8 · Mittelteil 8 (Riff mit hohem Schluss) · Breakdown 4 (ohne Schlagzeug) · Thema-Variation 8, Schluss offen auf C# (löst sich beim Intro auf F# auf)
    prog:[1,6,4,5,1,6,4,5,1,6,4,5,4,4,1,1,6,6,5,5,4,6,5,5,1,6,4,5,1,6,4,5],
    mute:{a:[0,1],d:[20,21,22,23]},
    mel:['r:16','r:16','r:16','r:16',
         'F#5:6 r:2 C#6:4 r:4','D6:6 r:2 A5:8','B5:6 r:2 F#5:4 D6:4','C#6:12 r:4',
         'F#6:4 r:2 F#6:2 C#6:8','D6:4 r:2 D6:2 A5:8','B5:4 r:2 D6:2 G5:8','F5:4 G#5:4 C#6:8',
         'B5:3 B5:3 D6:2 r:2 B5:2 C#6:4','D6:3 C#6:3 B5:2 F#5:8','A5:3 A5:3 C#6:2 r:2 A5:2 B5:4','C#6:3 B5:3 A5:2 F#5:8',
         'F#5:3 F#5:3 A5:2 r:2 F#5:2 A5:4','B5:3 A5:3 F#5:2 D6:8','C#6:3 C#6:3 F6:2 r:2 C#6:2 F6:4','B6:3 F6:3 C#6:2 G#5:8',
         'B5:16','A5:16','G#5:16','F5:8 G#5:8',
         'F#5:6 r:2 C#6:4 r:2 F#6:2','D6:6 r:2 A5:4 F#5:4','B5:6 r:2 D6:4 F#6:4','F6:12 r:4',
         'F#6:4 r:2 F#6:2 C#6:8','D6:4 r:2 D6:2 A5:4 B5:4','B5:4 r:2 D6:2 C#6:8','C#6:4 F6:4 G#6:4 F6:2 C#6:2']},
  sfx:{'Gas':[{w:'p25',f:70,sl:190,d:.45,v:.16}],'Rutschen':[nz(.35,2600,'bandpass',.22,{q:3})],'Kontrollpunkt':arp([72,76,79,84,88],.05),'Crash':[nz(.45,900,'lowpass',.45),thud(.6)]},
});
})();
