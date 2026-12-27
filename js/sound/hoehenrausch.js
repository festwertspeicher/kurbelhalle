/* Höhenrausch: Soundtrack und Effekte. Braucht js/sound/chip.js.
   track: bpm, Tonart (root/mode), Akkordfolge (prog), Bass, Schlagzeug (drums), Melodie (mel: Note:Länge in 16teln)
   sfx: Effekte nach Namen, aufgerufen im Spiel mit Snd.fx('Name') */
(()=>{const {N,arp,nz,thud,blip,no,ding,fan}=Chip.lib;
Chip.add('towr',{
  track:{bpm:124,root:'D',mode:'harm',prog:[1,6,4,5],bass:'root8',drums:'four',lead:{w:'p25'},arp:{rate:1,v:.05},seed:83},
  sfx:{'Setzen':[thud(.5),blip(660,'p12',.1)],'Kippt':[{w:'square',f:900,sl:90,d:1,v:.14},nz(.6,800,'lowpass',.3,{t:.6})],'Neue Höhe':ding(88)},
});
})();
