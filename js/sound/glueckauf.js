/* Glück auf!: Soundtrack und Effekte. Braucht js/sound/chip.js.
   track: bpm, Tonart (root/mode), Akkordfolge (prog), Bass, Schlagzeug (drums), Melodie (mel: Note:Länge in 16teln)
   sfx: Effekte nach Namen, aufgerufen im Spiel mit Snd.fx('Name') */
(()=>{const {N,arp,nz,thud,blip,no,ding,fan}=Chip.lib;
Chip.add('mine',{
  kits:{
    train:['k.......k.......','....s.......s...','h.hhh.hhh.hhh.hh'],
  },
  track:{bpm:112,root:'A',mode:'minor',prog:[1,4,5,1],bass:'root8',drums:'train',lead:{w:'p25'},seed:172},
  sfx:{'Weiche':[nz(.03,4000,'highpass',.3),blip(200,'square',.12)],'Richtig':ding(84),'Falsch':no,'Abfahrt':[{w:'p25',f:330,d:.12,v:.12},{w:'p25',f:440,d:.18,v:.12,t:.12}]},
});
})();
