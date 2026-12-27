/* Baustellenballett: Soundtrack und Effekte. Braucht js/sound/chip.js.
   track: bpm, Tonart (root/mode), Akkordfolge (prog), Bass, Schlagzeug (drums), Melodie (mel: Note:Länge in 16teln)
   sfx: Effekte nach Namen, aufgerufen im Spiel mit Snd.fx('Name') */
(()=>{const {N,arp,nz,thud,blip,no,ding,fan}=Chip.lib;
Chip.add('crane',{
  track:{bpm:150,beats:3,root:'G',mode:'major',bass:'waltz',drums:'waltz',lead:{w:'triangle',oct:4,v:.26,vib:[5,.01],rel:.15},arp:{stab:true,w:'triangle',oct:3,v:.08},seed:52,
    // 40 Takte im 3/4: Taktstock klopft 4 · Thema 16 (am Ende zwei Töne G – A hinauf in die Variation) · Thema sanft verziert 16 · Schluss ohne Melodie 4 (geht nahtlos ins Intro)
    prog:[1,5,1,5,1,5,5,1,4,1,5,1,1,5,5,1,4,1,5,1,1,5,5,1,4,1,5,1,1,5,5,1,4,1,5,1,1,5,1,5],
    mute:{a:[0]},kitAt:{0:'wtap'},
    mel:['r:12','r:12','r:12','r:4 F#4:2 G4:2 A4:4',
         'B4:3 A4:3 F#4:3 D4:3','D4:12','D4:3 G4:3 E4:3 A4:3','B4:12',
         'C5:4 B4:4 E4:4','G4:12','A4:4 G4:4 A4:4','D4:12',
         'D4:3 G4:3 E4:3 G4:3','A4:12','A4:3 G4:3 E4:3 A4:3','B4:12',
         'C5:4 B4:4 E4:4','G4:12','A4:3 G4:3 E4:3 A4:3','G4:8 G4:2 A4:2',
         'B4:3 A4:3 F#4:3 D4:3','D4:12','D4:3 G4:3 E4:3 A4:3','B4:6 G4:3 D5:3',
         'C5:4 B4:4 E4:4','G4:12','A4:4 G4:4 A4:4','D4:6 G4:3 B4:3',
         'D4:3 G4:3 E4:3 G4:3','A4:12','A4:3 G4:3 E4:3 A4:3','B4:6 D5:3 G5:3',
         'C5:4 B4:4 E4:4','G4:6 B4:3 D5:3','A4:3 G4:3 E4:3 A4:3','G4:12',
         'r:12','r:12','r:12','r:12']},
  sfx:{'Greifen':[blip(320),{...blip(480),t:.06}],'Absetzen':[thud(.6),nz(.08,600,'lowpass',.2)],'Gestapelt':ding(84),'Pendeln':[{w:'triangle',f:220,d:.6,v:.18,vib:[4,.08]}]},
});
})();
