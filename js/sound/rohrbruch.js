/* Rohrbruch: Soundtrack und Effekte. Braucht js/sound/chip.js.
   track: bpm, Tonart (root/mode), Akkordfolge (prog), Bass, Schlagzeug (drums), Melodie (mel: Note:Länge in 16teln)
   sfx: Effekte nach Namen, aufgerufen im Spiel mit Snd.fx('Name') */
(()=>{const {N,arp,nz,thud,blip,no,ding,fan}=Chip.lib;
Chip.add('drip',{
  kits:{
    rbk:['k.......k.......','..........c.....','......h.......h.'],   // Rohrbruch: dunkel und karg – Kick, ein einzelner Rimshot wie ein Tropfen, zwei leise Hi-Hats,
  },
  track:{bpm:88,root:'E',mode:'harm',bass:'pedal',drums:'rbk',fill:false,lead:{w:'p12',v:.11,rel:.2},echo:3,seed:183,
    // 32 Takte: Leerer Keller 4 · Nur Tropfen 8 · Stille vor dem Knall 8 · Nur Tropfen 8 · Tropfen verebben 4 – dunkel und karg
    prog:[1,1,1,5,1,1,6,5,1,1,4,5,6,6,4,4,6,6,5,5,1,1,6,5,1,1,4,5,1,6,1,1],
    mute:{b:[12,13,14,15],d:[31]},kitAt:{0:'rbkick',1:'rbkick',2:'rbkick',12:'rbkick',13:'rbkick',14:'rbkick',15:'rbkick',30:'rbkick'},
    mel:['r:12 E5:2 r:2','r:16','r:6 B4:2 r:8','r:12 D#5:2 r:2',
         'B4:2 r:6 E5:2 r:6','r:8 G4:2 r:6','C5:2 r:6 E5:2 r:6','r:4 D#5:2 r:2 F#4:2 r:6',
         'B4:2 r:6 E5:2 r:2 G5:2 r:2','r:8 F#5:2 r:6','A4:2 r:6 C5:2 r:6','B4:2 r:2 D#5:2 r:2 F#5:4 r:4',
         'r:16','E5:2 r:14','r:16','D#5:2 r:14',
         'r:16','C5:2 r:14','B4:2 r:6 B4:2 r:6','B4:2 r:2 B4:2 r:2 B4:2 r:2 B4:2 r:2',
         'B4:2 r:6 E5:2 r:6','r:8 G4:2 r:6','C5:2 r:6 E5:2 r:6','r:4 D#5:2 r:2 F#4:2 r:6',
         'B4:2 r:6 E5:2 r:2 G5:2 r:2','r:8 F#5:2 r:6','A4:2 r:6 C5:2 r:6','B4:2 r:2 D#5:2 r:2 F#5:4 r:4',
         'E5:2 r:6 B4:2 r:6','r:8 G4:2 r:6','r:12 E4:2 r:2','r:16']},
  sfx:{'Tropfen':[{w:'triangle',f:820,sl:1650,slt:.05,d:.06,v:.035,a:.002,r:.05},{w:'triangle',f:1650,sl:1900,d:.03,v:.011,t:.06,r:.04}],'Eimer leer':[{w:'triangle',f:300,sl:520,d:.25,v:.3},nz(.25,600,'lowpass',.15)],'Platsch':[nz(.25,1400,'bandpass',.25)],'Funken':[nz(.06,5200,'highpass',.22),nz(.04,4200,'highpass',.16,{t:.07}),nz(.05,6000,'highpass',.12,{t:.15})],'Kurzschluss':[nz(.08,6000,'highpass',.7),thud(.9),nz(.7,900,'lowpass',.55,{ffe:120}),{w:'square',f:120,sl:40,d:.4,v:.25}]},
});
})();
