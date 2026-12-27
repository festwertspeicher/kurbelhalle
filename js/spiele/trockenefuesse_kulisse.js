/* Grachten-Kulisse mit drei Brücken (aus der Vorschau) */
const BY=[150,300,450],GAPS=[[300,640],[360,700],[300,640]],GW=60;let inGapF;
const [gbgv,gb]=mk(W,H);
(function(){const b=gb,r=rng(77);
    ['#5a3a6a','#7a466a','#a85a62','#d0705a','#e8905a','#f2b06a'].forEach((col,i)=>{R(b,0,i*18,W,18,col);if(i)for(let x=0;x<W;x+=4)R(b,x+((x/4)%2?2:0),i*18,2,2,['#5a3a6a','#7a466a','#a85a62','#d0705a','#e8905a'][i-1]);});
    disc(b,700,96,26,'#ffd88a');disc(b,700,96,20,'#fff0c0');
    let x=0;while(x<W){const w=34+Math.floor(r()*22),h=40+Math.floor(r()*34);R(b,x,110-h,w,h,'#3a2438');const gt=r();if(gt<.4){for(let k=0;k<w/2;k+=2)R(b,x+k,110-h-k*.8,w-2*k,2,'#3a2438');}else if(gt<.7){R(b,x+w/2-6,110-h-14,12,14,'#3a2438');}for(let fy=110-h+8;fy<104;fy+=12)for(let fx=x+5;fx<x+w-6;fx+=10)if(r()<.45)R(b,fx,fy,4,6,'#ffcf6a');x+=w;}
    for(let y=108;y<H;y+=2){const u=(y-108)/(H-108);R(b,0,y,W,2,u<.3?'#1e5058':u<.6?'#1a4850':'#163e46');}
    for(let i=0;i<300;i++){const y=112+r()*(H-120),x=r()*W;R(b,x,y,6+r()*14,1,r()<.3?'#e8905a':'#2a6a72');}
    b.globalAlpha=.25;for(let y=112;y<H;y+=3){const w=Math.max(0,40-(y-112)*.06);R(b,700-w/2+Math.sin(y*.3)*6,y,w,2,'#ffd88a');}b.globalAlpha=1;
    R(b,0,108,W,4,'#6a5a4a');
    JAGC={};const jag=(bi,gi,side,y)=>{const k=bi+'_'+gi+'_'+side;if(!JAGC[k]){const rj=rng(bi*31+gi*7+side*3+5);JAGC[k]=Array.from({length:24},(_,i)=>Math.round(rj()*10-(i<3?6:0)));}return JAGC[k][Math.floor(clamp(y,0,47)/2)];};
    const inGap=(bi,x,y)=>GAPS[bi].some((g,gi)=>{const L=g-GW/2-jag(bi,gi,0,y),Rr=g+GW/2+jag(bi,gi,1,y);return x>=L&&x<Rr;});inGapF=inGap;
    BY.forEach((Y,bi)=>{const gs=GAPS[bi];
      for(let x=0;x<W;x+=2){const near=gs.some(g=>Math.abs(x-g)<GW/2+14);if(!near){R(b,x,Y,2,44,'#c8a07a');continue;}for(let y=0;y<44;y+=2){if(inGap(bi,x,y))continue;const edge=inGap(bi,x-2,y)||inGap(bi,x+2,y);R(b,x,Y+y,2,2,edge?'#8a6a4a':'#c8a07a');}}
      for(let x=0;x<W;x+=2){if(inGap(bi,x,0)||inGap(bi,x,4))continue;R(b,x,Y,2,4,'#e8c8a0');R(b,x,Y+4,2,2,'#a8805a');}
      let row=0;for(let y=Y+8;y<Y+44;y+=7,row++)for(let x=(row%2)*10;x<W;x+=20){if(inGap(bi,x,y-Y)||inGap(bi,x+20,y-Y))continue;R(b,x,y,20,1,'#a8805a');R(b,x,y,1,7,'#a8805a');}
      for(let px=60;px<W;px+=140){if(gs.some(g=>Math.abs(px-g)<GW/2+50))continue;for(let a=0;a<Math.PI;a+=.03){const ax=px+Math.cos(a)*42,ay=Y+44-Math.sin(a)*24;R(b,ax,ay,2,Y+46-ay,'#163e46');}R(b,px-44,Y+44,6,4,'#8a6a4a');}
      for(let x=0;x<W;x+=12){if(gs.some((g,gi)=>x>g-GW/2-jag(bi,gi,0,0)-14&&x<g+GW/2+jag(bi,gi,1,0)+12))continue;R(b,x,Y-14,3,14,'#6a4a32');}for(let x=0;x<W;x+=2){if(gs.some((g,gi)=>x>g-GW/2-jag(bi,gi,0,0)-14&&x<g+GW/2+jag(bi,gi,1,0)+12))continue;R(b,x,Y-15,2,3,'#8a6a42');}
      gs.forEach((g,gi)=>{for(let y=0;y<44;y+=2){for(const sd of[0,1]){const ex=sd?g+GW/2+jag(bi,gi,1,y):g-GW/2-jag(bi,gi,0,y)-2;if(r()<.4)R(b,ex+(sd?2:-2),Y+y,2,2,'#6a4a32');}}
        for(const sd of[-1,1]){const ex=sd<0?g-GW/2-jag(bi,gi,0,0):g+GW/2+jag(bi,gi,1,0);R(b,ex-sd*4-1,Y+44,3,5,'#a8805a');R(b,ex-sd*8,Y+50,4,3,'#8a6a4a');}
        for(let k=0;k<5;k++)R(b,g-12+r()*24,Y+60+r()*6,4,2,'#c8a07a');});
      for(let lx=120;lx<W;lx+=260){if(gs.some(g=>Math.abs(lx-g)<GW))continue;R(b,lx,Y-46,3,46,'#2a2a2a');R(b,lx-4,Y-52,11,8,'#2a2a2a');R(b,lx-2,Y-50,7,4,'#ffe08a');b.globalAlpha=.18;disc(b,lx+1,Y-48,14,'#ffe08a');b.globalAlpha=1;}});
    })();
function ped(c,x,y,dir,ph,col,sk){const leg=Math.round(Math.sin(ph)*3);x=Math.round(x);y=Math.round(y);
    const shape=(ox,oy,o)=>{const C=v=>o||v;R(c,x-3+ox,y-22+oy,6,6,C(sk));R(c,x-4+ox,y-24+oy,8,3,C('#8a6a4a'));R(c,x-4+ox,y-16+oy,8,9,C(col));R(c,x-3+ox,y-7+oy,3,7+leg,C('#9a9ab4'));R(c,x+1+ox,y-7+oy,3,7-leg,C('#9a9ab4'));R(c,x+(dir>0?3:-5)+ox,y-14+oy,2,5,C(sk));};
    shape(0,0,null);}
