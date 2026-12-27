/* Klaus: Soundtrack und Effekte. Braucht js/sound/chip.js.
   track: bpm, Tonart (root/mode), Akkordfolge (prog), Bass, Schlagzeug (drums), Melodie (mel: Note:Länge in 16teln)
   sfx: Effekte nach Namen, aufgerufen im Spiel mit Snd.fx('Name') */
(()=>{const {N,arp,nz,thud,blip,no,ding,fan}=Chip.lib;
Chip.add('fork',{
  kits:{
    shuffle:['k.....k.k.......','....s.......s...','h.h.h.h.h.h.h.h.'],
  },
  track:{bpm:104,root:'E',mode:'dorian',prog:[1,1,4,4],bass:'synco',drums:'shuffle',swing:.18,lead:{w:'p25'},seed:138,   // Klaus: feste Melodie (Takt 1–2 Anfang, 5–6 hoher Teil)
    mel:['r:2 F#5:2 B5:2 C#6:4 B5:2 G5:4','E5:2 D5:2 E5:4 G5:8',
         'r:2 F#5:2 B5:2 C#6:4 B5:2 A5:4','G5:2 F#5:2 E5:4 C#5:8',
         'E5:2 A5:1 D6:1 E6:4 E6:2 G6:2 F#6:2 G6:2','E6:6 B5:2 B5:8',
         'r:2 A5:2 C#6:2 E6:4 F#6:2 E6:4','B5:2 C#6:2 A5:4 E5:8']},
  sfx:{'Rückwärts':[{w:'square',f:1050,d:.14,v:.12},{w:'square',f:1050,d:.14,v:.12,t:.3}],'Aufladen':[{w:'p25',f:200,sl:520,d:.25,v:.14}],'Rumms':[thud(.6),nz(.15,900,'lowpass',.3)],'Abgeliefert':arp([72,76,79],.06)},
});
})();
