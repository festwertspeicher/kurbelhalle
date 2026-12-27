/* Flammenhölle: Soundtrack und Effekte. Braucht js/sound/chip.js.
   track: bpm, Tonart (root/mode), Akkordfolge (prog), Bass, Schlagzeug (drums), Melodie (mel: Note:Länge in 16teln)
   sfx: Effekte nach Namen, aufgerufen im Spiel mit Snd.fx('Name') */
(()=>{const {N,arp,nz,thud,blip,no,ding,fan}=Chip.lib;
Chip.add('jump',{
  track:{bpm:170,root:'C',mode:'minor',bass:'root8',drums:'drive',lead:{w:'p25'},arp:{rate:1,v:.05},seed:150,
    // 32 Takte: Feuerglocke 4 (Bass, ab Takt 3 Kick) · Thema 8 · Sprungtuch, dann Sirene 8 · Brücke mit Anlauf 4 · Thema mit Schluss 8 (Groove übernimmt früher, keine Snare in Takt 31–32)
    prog:[1,7,6,5,1,7,6,5,1,7,6,5,1,7,6,5,1,1,5,5,6,7,1,5,1,7,6,5,1,7,6,5],
    mute:{d:[0,1],a:[0,1,2,3]},kitAt:{2:'tkick4',3:'tkick4',30:'firek',31:'firek'},
    mel:['C6:1 r:1 C6:1 r:1 C6:1 r:1 C6:1 r:1 r:8','Bb5:1 r:1 Bb5:1 r:1 Bb5:1 r:1 Bb5:1 r:1 r:8','C6:1 r:1 C6:1 r:1 C6:1 r:1 C6:1 r:1 r:8','D6:1 r:1 D6:1 r:1 D6:1 r:1 D6:1 r:1 D6:1 r:1 D6:1 r:1 D6:1 r:1 D6:1 r:1',
         'G5:2 F5:2 D5:2 Ab4:2 C5:2 Bb4:2 C5:4','Bb4:16','C5:2 Bb4:2 D5:2 Ab4:2 Ab4:2 D5:2 Eb5:4','D5:4 Bb4:12',
         'C5:2 F5:2 G5:4 C6:2 Bb5:2 C6:4','D6:6 C6:2 Bb5:8','C6:2 Bb5:2 G5:2 D5:2 Eb5:2 D5:2 Eb5:4','D5:4 C5:12',
         'C5:2 r:2 C6:2 r:2 G5:2 r:2 Eb6:4','Bb4:2 r:2 Bb5:2 r:2 F5:2 r:2 D6:4','Ab4:2 r:2 Ab5:2 r:2 Eb5:2 r:2 C6:4','G4:2 r:2 G5:2 r:2 D5:2 r:2 Bb5:4',
         'Eb6:4 C6:4 Eb6:4 C6:4','Eb6:4 C6:4 Eb6:4 C6:4','D6:4 Bb5:4 G5:4 Bb5:4','F6:4 D6:4 Bb5:4 G5:4',
         'Ab5:2 C6:2 Eb6:2 C6:2 Ab5:8','Bb5:2 D6:2 F6:2 D6:2 Bb5:8','C6:2 Eb6:2 G6:2 Eb6:2 C6:8','D6:2 Bb5:2 G5:2 D5:2 F5:2 G5:2 Ab5:2 F5:2',
         'G5:2 F5:2 D5:2 Ab4:2 C5:2 Bb4:2 C5:4','Bb4:16','C5:2 Bb4:2 D5:2 Ab4:2 Ab4:2 D5:2 Eb5:4','D5:4 Bb4:12',
         'C5:2 F5:2 G5:4 C6:2 Bb5:2 C6:4','D6:6 C6:2 Bb5:8','C6:2 r:2 G5:2 r:2 Eb5:2 r:6','D6:2 r:2 G5:2 r:2 D5:2 r:6']},
  sfx:{'Boing':[{w:'p25',f:220,sl:740,d:.18,v:.18}],'Gerettet':arp([72,76,79,84],.06),'Bombe':[nz(1,700,'lowpass',.6,{ffe:120}),{w:'triangle',f:110,sl:30,d:.8,v:.5}],'Aua':no},
});
})();
