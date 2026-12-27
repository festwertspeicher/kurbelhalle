/* Trockene Füße: Soundtrack und Effekte. Braucht js/sound/chip.js.
   track: bpm, Tonart (root/mode), Akkordfolge (prog), Bass, Schlagzeug (drums), Melodie (mel: Note:Länge in 16teln)
   sfx: Effekte nach Namen, aufgerufen im Spiel mit Snd.fx('Name') */
(()=>{const {N,arp,nz,thud,blip,no,ding,fan}=Chip.lib;
Chip.add('gap',{
  track:{bpm:138,beats:3,root:'Eb',mode:'major',bass:'waltz',drums:'waltz',lead:{w:'p12',vib:true},arp:{stab:true},seed:216,
    // 32 Takte im 3/4: Schunkel-Auftakt 4 · Thema 8 · Platsch rückwärts 8 · Thema wiederholt 8 · Hupe und Platsch 4 (letzter Takt nur Kick, endet offen auf B)
    prog:[1,6,2,5,1,6,2,5,1,4,5,1,6,6,2,2,4,4,5,5,1,6,2,5,1,4,5,1,1,5,6,5],
    mute:{},kitAt:{31:'wkick'},
    mel:['r:12','r:12','r:12','r:4 D5:2 Eb5:2 F5:4',
         'G5:4 Ab5:4 Bb5:4','G5:4 G5:8','F5:4 G5:4 Ab5:4','F5:4 D5:8',
         'Bb4:6 Eb5:2 Eb5:4','Eb5:12','D5:6 C5:2 D5:4','Eb5:12',
         'C6:4 G5:4 Eb5:4','C5:6 G5:6','C6:4 Ab5:4 F5:4','C5:6 F5:6',
         'Eb6:4 C6:4 Ab5:4','Eb5:6 Ab5:6','F6:4 D6:4 Bb5:4','F5:4 D5:4 Bb4:4',
         'G5:4 Ab5:4 Bb5:4','G5:4 G5:8','F5:4 G5:4 Ab5:4','F5:4 D5:8',
         'Bb4:6 Eb5:2 Eb5:4','Eb5:12','D5:6 C5:2 D5:4','Eb5:12',
         'Bb5:8 r:4','Bb5:8 r:4','G6:2 Eb6:2 C6:2 G5:2 Eb5:2 C5:2','Bb4:4 r:8']},
  sfx:{'Hupe':[{w:'p25',f:233,d:.35,v:.18,a:.02},{w:'p25',f:294,d:.35,v:.13,a:.02}],'Anlegen':[thud(.35),nz(.08,700,'lowpass',.15)],'Platsch':[nz(.4,1300,'bandpass',.35,{ffe:300}),{w:'square',f:700,sl:200,d:.3,v:.08}],'Drüber':[blip(1320,'p12',.1)]},
});
})();
