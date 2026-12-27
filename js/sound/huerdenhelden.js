/* Hürdenhelden: Soundtrack und Effekte. Braucht js/sound/chip.js.
   track: bpm, Tonart (root/mode), Akkordfolge (prog), Bass, Schlagzeug (drums), Melodie (mel: Note:Länge in 16teln)
   sfx: Effekte nach Namen, aufgerufen im Spiel mit Snd.fx('Name') */
(()=>{const {N,arp,nz,thud,blip,no,ding,fan}=Chip.lib;
Chip.add('run',{
  kits:{
    champ:['k...........k...........','s.....s..s.ss.....s.ss.s','o.......................'],   // Marsch im Triolenraster (24 Schritte): Pauke 1 und 3, Snare-Doppelschläge, Becken auf der Eins,
  },
  track:{bpm:96,beats:4,sub:6,root:'D',mode:'major',bass:'oompah',drums:'champ',lead:{w:'sawtooth',v:.12,det:-12,terz:true,filt:'lowpass',ff:3000,vib:[5.5,.01],rel:.07,a:.008},arp:{stab:true,w:'sawtooth',oct:4,v:.028,filt:'lowpass',ff:1500,a:.005},seed:105,
    // 32 Takte: Trommelwirbel 4 · Fanfare 8 · Hürdenlauf 8 · Fanfare 8 · Siegerehrung 4
    prog:[1,1,5,5,1,1,5,5,1,4,5,1,4,4,1,1,2,2,5,5,1,1,5,5,1,4,5,1,1,4,5,1],
    mute:{b:[0,1,2],a:[0,1,2,3]},kitAt:{0:'chq',1:'ch8',2:'chroll',31:'chgo'},
    mel:['r:24','r:24','r:24','r:18 A4:1 A4:1 A4:1 r:3',
         'D5:1 D5:1 D5:1 A5:5 r:1 A5:1 A5:1 A5:1 D6:9 r:3','D6:2 r:1 A5:2 r:1 F#5:2 r:1 A5:2 r:1 D5:6 r:6','E5:1 E5:1 E5:1 A5:5 r:1 C#6:1 C#6:1 C#6:1 E6:9 r:3','E6:2 r:1 C#6:2 r:1 A5:2 r:1 C#6:2 r:1 E6:6 r:6',
         'D5:1 D5:1 D5:1 r:3 F#5:1 F#5:1 F#5:1 r:3 A5:1 A5:1 A5:1 r:3 D6:3 r:3','G4:1 G4:1 G4:1 r:3 B4:1 B4:1 B4:1 r:3 D5:1 D5:1 D5:1 r:3 G5:3 r:3','A4:1 A4:1 A4:1 r:3 C#5:1 C#5:1 C#5:1 r:3 E5:1 E5:1 E5:1 r:3 A5:3 r:3','D5:2 F#5:1 A5:2 D6:1 F#6:12 r:6',
         'G4:2 B4:2 D5:2 G5:6 r:6 D5:6','B4:2 D5:2 G5:2 B5:6 r:6 G5:6','F#4:2 A4:2 D5:2 F#5:6 r:6 D5:6','A4:2 D5:2 F#5:2 A5:6 r:6 F#5:6',
         'E4:2 G4:2 B4:2 E5:6 r:6 B4:6','G4:2 B4:2 E5:2 G5:6 r:6 E5:6','A4:2 C#5:2 E5:2 A5:6 r:3 G5:3 E5:3 C#5:3','A4:1 A4:1 A4:1 C#5:1 C#5:1 C#5:1 E5:1 E5:1 E5:1 G5:1 G5:1 G5:1 A5:12',
         'D5:1 D5:1 D5:1 A5:5 r:1 A5:1 A5:1 A5:1 D6:9 r:3','D6:2 r:1 A5:2 r:1 F#5:2 r:1 A5:2 r:1 D5:6 r:6','E5:1 E5:1 E5:1 A5:5 r:1 C#6:1 C#6:1 C#6:1 E6:9 r:3','E6:2 r:1 C#6:2 r:1 A5:2 r:1 C#6:2 r:1 E6:6 r:6',
         'D5:1 D5:1 D5:1 r:3 F#5:1 F#5:1 F#5:1 r:3 A5:1 A5:1 A5:1 r:3 D6:3 r:3','G4:1 G4:1 G4:1 r:3 B4:1 B4:1 B4:1 r:3 D5:1 D5:1 D5:1 r:3 G5:3 r:3','A4:1 A4:1 A4:1 r:3 C#5:1 C#5:1 C#5:1 r:3 E5:1 E5:1 E5:1 r:3 A5:3 r:3','D5:2 F#5:1 A5:2 D6:1 F#6:12 r:6',
         'D6:6 A5:6 F#5:6 A5:6','G5:6 B5:6 D6:12','A5:6 C#6:6 E6:6 A5:6','D6:24']},
  sfx:{'Schritt':[nz(.02,3000,'highpass',.2)],'Sprung':[{w:'p25',f:300,sl:900,d:.14,v:.16}],'Sturz':[thud(.6),nz(.3,700,'lowpass',.35)],
    'Ziel':[[74,0,.07],[74,.11,.07],[74,.22,.07],[81,.33,.7],[78,.33,.7],[86,.33,.7]].map(([m,t,d])=>({w:'sawtooth',f:N(m),t,d,v:.13,a:.02,r:.15,filt:'lowpass',ff:2600,vib:d>.5?[5.5,.012]:null}))},
});
})();
