/* Petri Heil: Soundtrack und Effekte. Braucht js/sound/chip.js.
   track: bpm, Tonart (root/mode), Akkordfolge (prog), Bass, Schlagzeug (drums), Melodie (mel: Note:Länge in 16teln)
   sfx: Effekte nach Namen, aufgerufen im Spiel mit Snd.fx('Name') */
(()=>{const {N,arp,nz,thud,blip,no,ding,fan}=Chip.lib;
Chip.add('fishg',{
  track:{bpm:84,root:'F',mode:'major',prog:[1,4,1,5],bass:'walk',drums:'soft',swing:.2,lead:{w:'triangle',v:.2},arp:{rate:2},seed:161},
  sfx:{'Auswerfen':[nz(.25,2500,'bandpass',.18,{ffe:800}),{w:'p12',f:500,sl:1200,d:.2,v:.06}],'Biss':[blip(1400,'triangle',.25),{...blip(1400,'triangle',.25),t:.1}],'Fang':arp([67,71,74,79,83],.06),'Platsch':[nz(.35,1000,'bandpass',.3,{ffe:400})]},
});
})();
