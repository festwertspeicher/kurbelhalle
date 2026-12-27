/* Rausschrubben: Soundtrack und Effekte. Braucht js/sound/chip.js.
   track: bpm, Tonart (root/mode), Akkordfolge (prog), Bass, Schlagzeug (drums), Melodie (mel: Note:Länge in 16teln)
   sfx: Effekte nach Namen, aufgerufen im Spiel mit Snd.fx('Name') */
(()=>{const {N,arp,nz,thud,blip,no,ding,fan}=Chip.lib;
Chip.add('mill',{
  track:{bpm:126,root:'D',mode:'dorian',bass:'synco',drums:'four',lead:{w:'p12',stacc:true},arp:{rate:1,v:.05},seed:33,
    // 32 Takte: Spindel läuft an mit Lauf hinauf 4 · Thema 8 · Bohrer 8 · Thema, erste Hälfte oktaviert 8 · Spindel läuft aus 4 (Intro rückwärts, nahtloser Neustart)
    prog:[1,4,1,7,1,4,1,7,1,4,1,7,1,1,4,4,1,1,7,7,1,4,1,7,1,4,1,7,1,4,1,7],
    mute:{a:[0,1,2,3,29,30,31]},kitAt:{0:'mh8',1:'mh16',2:'mk',3:'mks',29:'mk',30:'mh16',31:'mks8'},
    mel:['r:16','r:16','D5:2 D5:2 r:4 D5:2 D5:2 r:4','D5:2 D5:2 r:4 D5:1 E5:1 F5:1 G5:1 A5:1 B5:1 C6:1 D6:1',
         'F5:2 C5:2 D5:2 E5:2 A5:2 B5:2 D6:4','B5:6 C6:2 D6:8','D6:2 A5:2 B5:2 C6:2 F6:2 C6:2 F6:4','E6:6 D6:2 C6:8',
         'D6:2 B5:1 A5:1 G5:4 D5:2 C5:2 E5:2 D5:2','D5:4 D5:12','D5:2 E5:2 F5:2 G5:2 D6:2 E6:2 D6:4','C6:6 B5:2 D5:8',
         'D5:1 D5:1 D5:1 D5:1 F5:1 F5:1 F5:1 F5:1 A5:1 A5:1 A5:1 A5:1 D6:4','D6:1 D6:1 C6:1 C6:1 A5:1 A5:1 F5:1 F5:1 D5:4 r:4','D5:1 D5:1 D5:1 D5:1 G5:1 G5:1 G5:1 G5:1 B5:1 B5:1 B5:1 B5:1 D6:4','D6:1 D6:1 B5:1 B5:1 G5:1 G5:1 D5:1 D5:1 B4:4 r:4',
         'F5:1 F5:1 F5:1 F5:1 A5:1 A5:1 A5:1 A5:1 D6:1 D6:1 D6:1 D6:1 F6:4','F6:1 F6:1 D6:1 D6:1 A5:1 A5:1 F5:1 F5:1 D5:4 r:4','E5:1 E5:1 E5:1 E5:1 G5:1 G5:1 G5:1 G5:1 C6:1 C6:1 C6:1 C6:1 E6:4','E6:2 D6:2 C6:2 B5:2 A5:2 G5:2 E5:4',
         'F6:2 C6:2 D6:2 E6:2 A6:2 B6:2 D7:4','B6:6 C7:2 D7:8','D7:2 A6:2 B6:2 C7:2 F7:2 C7:2 F7:4','E7:6 D7:2 C7:8',
         'D6:2 B5:1 A5:1 G5:4 D5:2 C5:2 E5:2 D5:2','D5:4 D5:12','D5:2 E5:2 F5:2 G5:2 D6:2 E6:2 D6:4','C6:6 B5:2 D5:8',
         'D6:2 A5:2 F5:2 D5:2 A5:4 r:4','B5:2 G5:2 D5:2 G5:2 B5:4 r:4','D6:1 C6:1 B5:1 A5:1 G5:1 F5:1 E5:1 D5:1 r:8','D5:2 D5:2 r:4 D5:2 D5:2 r:4']},
  sfx:{'Zu hoch':[nz(.3,4000,'highpass',.12,{a:.03,r:.08}),{w:'p12',f:1150,d:.3,v:.05,vib:[30,.02],a:.03,r:.08}],
    'Richtige Höhe':[{w:'p25',f:72,d:.3,v:.16,a:.03,r:.08,vib:[18,.04]},{w:'triangle',f:144,d:.3,v:.16,a:.03,r:.08},nz(.3,500,'lowpass',.1,{a:.03,r:.08})],
    'Zu tief':[{w:'p12',f:3300,d:.3,v:.09,vib:[38,.04],a:.01,r:.06},{w:'square',f:1650,d:.3,v:.05,vib:[23,.05],a:.01,r:.06},nz(.3,2600,'bandpass',.4,{q:2,rate:.35,a:.01,r:.06})],
    'Form fertig':arp([72,79,84],.07)},
});
})();
