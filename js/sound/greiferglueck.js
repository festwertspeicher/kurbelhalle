/* Greifer-Glück: Soundtrack und Effekte. Braucht js/sound/chip.js.
   track: bpm, Tonart (root/mode), Akkordfolge (prog), Bass, Schlagzeug (drums), Melodie (mel: Note:Länge in 16teln)
   sfx: Effekte nach Namen, aufgerufen im Spiel mit Snd.fx('Name') */
(()=>{const {N,arp,nz,thud,blip,no,ding,fan}=Chip.lib;
Chip.add('claw',{
  kits:{
    march:['k.......k.......','....s.s.....s.ss','h...h...h...h...'],
  },
  track:{bpm:140,root:'C',mode:'major',prog:[1,1,5,5,5,5,1,1],bass:'oompah',drums:'march',lead:{w:'p25',v:.12,vib:[7,.015],det:.08},arp:{stab:true,w:'p12',oct:4,v:.06},seed:72,
    mel:['E5:2 D#5:2 E5:4 G5:4 E5:4','C5:2 B4:2 C5:4 E5:4 C5:4','D5:2 C#5:2 D5:4 F5:4 D5:4','B4:4 G4:4 B4:4 D5:4','F5:2 E5:2 F5:4 A5:4 F5:4','D5:2 C#5:2 D5:4 F5:4 B4:4','C5:4 E5:4 G5:4 C6:4','C6:4 G5:4 C5:4 r:4']},
  sfx:{'Greifer runter':[{w:'p12',f:700,sl:300,d:.4,v:.14}],'Gewonnen':arp([72,76,79,84,79,84,88],.07,'p25',.18),'Daneben':[{w:'square',f:420,sl:200,d:.3,v:.14},{w:'square',f:300,sl:140,d:.35,v:.14,t:.3}]},
});
})();
