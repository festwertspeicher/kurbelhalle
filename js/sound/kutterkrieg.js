/* Kutterkrieg: Soundtrack und Effekte. Braucht js/sound/chip.js.
   track: bpm, Tonart (root/mode), Akkordfolge (prog), Bass, Schlagzeug (drums), Melodie (mel: Note:Länge in 16teln)
   sfx: Effekte nach Namen, aufgerufen im Spiel mit Snd.fx('Name') */
(()=>{const {N,arp,nz,thud,blip,no,ding,fan}=Chip.lib;
Chip.add('net',{
  track:{bpm:168,beats:3,root:'G',mode:'major',bass:'waltz',drums:'waltz',lead:{w:'p25',vib:true},arp:{stab:true},seed:116,
    // 32 Takte im 3/4: Schunkel-Auftakt 4 · Thema 8 · Sturm, aufgewühlt 8 · Thema 2. Teil 8 · Hafenglocke, offen auf D 4 (letzter Takt nur Kick)
    prog:[1,5,1,5,1,5,5,1,4,1,5,1,6,4,5,1,6,4,5,5,1,5,5,1,4,1,5,1,4,5,1,5],
    mute:{},kitAt:{31:'wkick'},
    mel:['r:12','r:12','r:12','r:6 D6:2 E6:2 F#6:2',
         'G6:6 F#6:2 D6:4','F#6:12','A6:6 G6:2 F#6:4','B6:12',
         'G6:2 E6:2 D6:2 C6:6','B5:12','D6:2 B5:2 A5:2 F#5:6','D5:12',
         'E6:2 D6:2 B5:2 G5:2 B5:2 E6:2','C6:2 B5:2 G5:2 E5:2 G5:2 C6:2','D6:2 C6:2 A5:2 F#5:2 A5:2 D6:2','B5:4 D6:4 G6:4',
         'G6:2 F#6:2 E6:2 B5:2 E6:2 G6:2','E6:2 D6:2 C6:2 G5:2 C6:2 E6:2','F#6:4 D6:4 A5:4','A6:6 G6:2 F#6:4',
         'G5:6 F#5:2 D5:4','F#5:12','A5:6 G5:2 F#5:4','B5:12',
         'E6:2 C6:2 B5:2 G5:6','G5:12','D6:6 C6:2 A5:4','G6:12',
         'C6:6 E6:6','D6:6 F#6:6','G6:2 r:2 G6:2 r:6','D6:2 r:2 D6:2 r:6']},
  sfx:{'Netz':[nz(.3,1500,'bandpass',.2,{ffe:500})],'Fang':arp([69,72,76,81],.06,'p25',.17),'Verheddert':[thud(.5),{w:'square',f:300,sl:200,d:.3,v:.12}]},
});
})();
