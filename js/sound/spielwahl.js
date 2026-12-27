/* Intro und Spielwahl: Soundtrack und Effekte. Braucht js/sound/chip.js.
   track: bpm, Tonart (root/mode), Akkordfolge (prog), Bass, Schlagzeug (drums), Melodie (mel: Note:Länge in 16teln)
   sfx: Effekte nach Namen, aufgerufen im Spiel mit Snd.fx('Name') */
(()=>{const {N,arp,nz,thud,blip,no,ding,fan}=Chip.lib;
Chip.add('intro',{
  kits:{
    lounge:['k.......k.......','....c.......c...','h.h.h.h.h.h.h.h.'],
  },
  track:{bpm:96,root:'C',mode:'major',prog:[4,3,2,5,1,6,2,5],bass:'walk',drums:'lounge',swing:.16,lead:{w:'triangle',v:.13,vib:[4.5,.008],rel:.3},arp:{rate:2,v:.045,w:'triangle',oct:4,sev:true,r:.12},echo:3,seed:1,
    mel:['A5:8 G5:4 E5:4','G5:12 r:4','F5:8 E5:4 D5:4','B4:12 r:4','E5:8 D5:4 B4:4','C5:12 r:4','D5:4 F5:4 A5:8','G5:12 r:4',
         'C6:8 B5:4 A5:4','G5:8 E5:8','A5:8 F5:4 D5:4','F5:12 r:4','E5:6 G5:2 B5:8','A5:12 r:4','F5:4 E5:4 D5:4 C5:4','D5:12 r:4']},
  sfx:{'Münze':arp([83,88],.07,'square',.18,.25),'Einsteigen':arp([60,64,67,72],.05),'Start':fan},
});
Chip.add('menu',{
  track:{bpm:96,root:'C',mode:'major',prog:[4,3,2,5,1,6,2,5],bass:'walk',drums:'lounge',swing:.16,lead:{w:'triangle',v:.13,vib:[4.5,.008],rel:.3},arp:{rate:2,v:.045,w:'triangle',oct:4,sev:true,r:.12},echo:3,seed:1,
    mel:['A5:8 G5:4 E5:4','G5:12 r:4','F5:8 E5:4 D5:4','B4:12 r:4','E5:8 D5:4 B4:4','C5:12 r:4','D5:4 F5:4 A5:8','G5:12 r:4',
         'C6:8 B5:4 A5:4','G5:8 E5:8','A5:8 F5:4 D5:4','F5:12 r:4','E5:6 G5:2 B5:8','A5:12 r:4','F5:4 E5:4 D5:4 C5:4','D5:12 r:4']},
  sfx:{'Blättern':[blip(660)],'Auswählen':arp([67,72,79],.06),'Zurück':[{w:'square',f:440,sl:220,d:.15,v:.15}]},
});
})();
