const JT={
 tur:{h:250,T:1.9,s:3,rows:["...ssss.....","..sqqsqs....",".sqssssqs.hh","ssssssssshkh","llbbbbbbbll.",".l.l...l.l.."],pal:{s:'#3f8a4c',q:'#8ac85a',h:'#a8c86a',k:'#1a1414',b:'#d8c88a',l:'#a8c86a'},n:'SCHILDKRÖTE'},
 cat:{h:165,T:1.4,s:3,rows:["e..e........","eeee.......t","egeg......t.","eeeebbbbbbt.",".eebsbsbbb..","..bbbbbbbb..","..l.l...l.l."],pal:{e:'#f08a2a',g:'#2a8a3a',b:'#f08a2a',s:'#c85a1a',t:'#c85a1a',l:'#c85a1a'},n:'KATZE'},
 bomb:{h:165,T:1.4,s:4,rows:["......f..",".....f...","....ss...","..kkkkk..",".kkhhkkk.","kkkhkkkkk","kkkkkkkkk","kkkkkkkkk",".kkkkkkk.","..kkkkk.."],pal:{f:'#d8b07a',s:'#9a9aa4',k:'#15151c',h:'#9a9ab4'},n:'BOMBE'},
 dog:{h:100,T:1.0,s:3,rows:["t..........dd...","t.........dddbb.",".t.......bbbbbbb",".t.......bbbkbbw","..bbbbbbrbbbbbwn",".bbbbbbbrbbbbww.",".bbbbbbbbbbbbb..",".bwwwwwwwwwbb...","..ll.ll...ll.ll.","..LL.LL...LL.LL."],pal:{t:'#a8642a',d:'#5a3418',b:'#a8642a',k:'#1a1414',w:'#f4ead8',n:'#1a1414',r:'#e84a3c',l:'#8a4e20',L:'#5a3418'},n:'HUND'},
};
function flame(c,x,y,s,t,k){const P=Math.max(4,Math.round(s*1.7)),tf=Math.floor(t*8),rnd=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233+tf*3.7+k*5.1)*43758.5453;return v-Math.floor(v);};
  const Hc=Math.round(s*4),hm=Math.round(s*1.15),x0=Math.round(x/P)*P,y0=Math.round(y/P)*P;
  for(let j=0;j<Hc+2;j++){const u=j/Hc,half=Math.round(hm*(u<.25?.75+u:Math.max(0,(1-u)*1.3)));
    for(let i=-half-1;i<=half+1;i++){const ai=Math.abs(i),r=rnd(i,j);let on=ai<=half;if(ai===half&&r<.35)on=false;if(ai===half+1&&r>.82&&u<.8)on=true;if(j>=Hc&&!(ai<=1&&r>.55))on=false;if(!on)continue;
      const e=half?ai/half:0;const col=e<.3&&u<.32&&r>.25?'#ffd040':e<.62&&u<.7?(r>.78?'#ffc030':'#ff8a1e'):(r>.7&&u>.35?'#a82418':'#e8501c');R(c,x0+i*P-P/2,y0-(j+1)*P,P,P,col);}}
  for(let e=0;e<2;e++){const r=rnd(e+20,9);if(r>.45){R(c,x0+Math.round((r-.7)*6)*P-P/2,y0-(Hc+2+Math.round(r*3))*P,P,P,r>.8?'#ffe680':'#ff9a22');}}}
