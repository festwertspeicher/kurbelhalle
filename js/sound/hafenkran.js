/* Hafenkran: Soundtrack und Effekte. Braucht js/sound/chip.js.
   track: bpm, Tonart (root/mode), Akkordfolge (prog), Bass, Schlagzeug (drums), Melodie (mel: Note:Länge in 16teln)
   sfx: Effekte nach Namen, aufgerufen im Spiel mit Snd.fx('Name') */
(()=>{const {N,arp,nz,thud,blip,no,ding,fan}=Chip.lib;
Chip.add('port',{
  kits:{
    hafen:['k.......k.k.....','....c.......c...','..h...h...h...h.'],   // Hafenkran: Kick, metallischer Rimshot auf 2 und 4, Hi-Hat auf den Offbeats,
  },
  track:{bpm:104,root:'D',mode:'dorian',bass:'synco',drums:'hafen',fill:false,lead:{w:'p25',v:.12,rel:.1},arp:{rate:2,w:'p12',oct:4,v:.035},echo:3,seed:61,
    // 8 Takte (Entwurf): Thema Kranführer – komplett neuer Soundtrack, d-dorisch, 104 BPM
    prog:[1,1,7,7,4,4,5,1],
    mute:{},kitAt:{},
    mel:['D5:3 F5:3 A5:2 r:2 G5:2 F5:2 E5:2','D5:6 A4:2 C5:4 D5:4','C5:3 E5:3 G5:2 r:2 F5:2 E5:2 D5:2','C5:6 G4:2 A4:4 C5:4',
         'B4:3 D5:3 G5:2 r:2 A5:2 G5:2 F5:2','G5:6 D5:2 B4:4 D5:4','A4:3 C5:3 E5:2 r:2 A5:2 G5:2 E5:2','D5:12 r:4']},
  sfx:{'Greifen':[blip(300),{...blip(450),t:.06}],'Absetzen':[thud(.6),nz(.1,500,'lowpass',.25)],'Schiffshorn':[{w:'p25',f:98,d:.9,v:.22,a:.05,r:.2},{w:'p25',f:123,d:.9,v:.16,a:.05,r:.2}],'Schiff voll':fan,'Passt nicht':no,'Über Bord':[nz(.7,1300,'bandpass',.45,{ffe:250}),thud(.6),nz(.5,600,'lowpass',.3,{t:.35})]},
});
})();
