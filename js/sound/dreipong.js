/* Dreipong: Soundtrack und Effekte. Braucht js/sound/chip.js.
   track: bpm, Tonart (root/mode), Akkordfolge (prog), Bass, Schlagzeug (drums), Melodie (mel: Note:Länge in 16teln)
   sfx: Effekte nach Namen, aufgerufen im Spiel mit Snd.fx('Name') */
(()=>{const {N,arp,nz,thud,blip,no,ding,fan}=Chip.lib;
Chip.add('tri',{
  track:{bpm:162,root:'E',mode:'phryg',bass:'root8',bassW:'p25',drums:'drive',lead:{w:'p12',v:.12,vib:[4.5,.022],rel:.35,det:.12},arp:{rate:1,v:.06},echo:6,seed:127,
    // 32 Takte: Rhythmus-Intro 4 · Thema 8 · Ballwechsel mit Schmetterball 8 · Thema Ping-Pong 8 · Echo-Fanfare mit Puls in den Neustart 4
    prog:[1,2,1,7,1,2,1,7,1,2,6,7,6,7,1,1,6,7,2,2,1,2,1,7,1,2,6,7,6,7,1,1],
    mute:{a:[0,1],ds:[30]},kitAt:{31:'tkick4'},
    mel:['r:16','r:16','r:16','r:16',
         'E5:12 B5:4','C6:8 B5:4 F5:4','E5:16','r:4 D6:4 C6:4 A5:4',
         'B5:12 G5:4','A5:8 F5:8','G5:6 E6:2 C6:8','D6:12 r:4',
         'C5:4 C6:4 G5:4 E6:4','D5:4 D6:4 A5:4 F6:4','E5:2 E6:2 B5:2 G6:2 E5:2 E6:2 B5:2 G6:2','E6:2 B5:2 G5:2 E5:2 r:4 B5:4',
         'C6:2 C5:2 E6:2 E5:2 G6:2 G5:2 E6:4','D6:2 D5:2 F6:2 F5:2 A6:2 A5:2 F6:4','F5:2 F6:2 A5:2 A6:2 C6:2 C7:2 A6:2 F6:2','C6:1 F6:1 C6:1 F6:1 C6:1 F6:1 C6:1 F6:1 r:4 F5:2 F6:2',
         'E5:2 r:2 E6:2 r:2 B5:2 r:2 G5:4','F5:2 r:2 F6:2 r:2 C6:2 r:2 A5:4','G5:2 r:2 G6:2 r:2 E6:2 r:2 B5:4','D6:2 r:2 D5:2 r:2 F5:2 A5:2 D6:4',
         'E5:2 r:2 B5:2 r:2 E6:2 r:6','F5:2 r:2 C6:2 r:2 F6:2 r:2 E6:2 D6:2','G5:8 C6:4 E6:4','F6:8 E6:8',
         'C6:2 C6:2 C6:2 E6:2 G6:6 G5:2','D6:2 D6:2 D6:2 F6:2 A6:6 A5:2','B6:4 G6:4 E6:4 B5:4','E6:2 r:2 E5:2 r:2 E5:2 E5:2 E5:2 E5:2']},
  sfx:{'Abprall':[blip(880,'square',.14)],'Spin':[{w:'p12',f:400,sl:1600,d:.12,v:.12}],'Extra':arp([84,88,91,96],.04,'p12',.15),'Tor':[{w:'square',f:600,sl:120,d:.45,v:.18},nz(.2,2000,'bandpass',.15)]},
});
})();
