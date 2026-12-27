/* Zeichen-Helfer: Rechtecke, Kreise, Linien, Pixel-Sprites, Text, Zufall, Avatare, Spielerfarben. */
const W=1000,H=562;
const RED='#E84A3C',YEL='#F2C230',BLU='#3C8CE8',GRN='#3FAE5A',PC=[RED,YEL,BLU,GRN];   // Spielerfarben Rad 1–4
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,u)=>a+(b-a)*clamp(u,0,1);
const ss=u=>{u=clamp(u,0,1);return u*u*(3-2*u);};
const R=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
function disc(c,cx,cy,r,col){c.fillStyle=col;cx=Math.round(cx);cy=Math.round(cy);for(let dy=-r;dy<=r;dy++){const w=Math.floor(Math.sqrt(Math.max(0,r*r-dy*dy+r*.5)));c.fillRect(cx-w,cy+dy,2*w+1,1);}}
function ring(c,cx,cy,r,th,col){c.fillStyle=col;cx=Math.round(cx);cy=Math.round(cy);const ri=r-th;for(let dy=-r;dy<=r;dy++){const wo=Math.floor(Math.sqrt(Math.max(0,r*r-dy*dy+r*.5)));if(Math.abs(dy)>ri){c.fillRect(cx-wo,cy+dy,2*wo+1,1);}else{const wi=Math.floor(Math.sqrt(Math.max(0,ri*ri-dy*dy+ri*.5)));const k=Math.max(1,wo-wi);c.fillRect(cx-wo,cy+dy,k,1);c.fillRect(cx+wi+1,cy+dy,k,1);}}}
function ln(c,x0,y0,x1,y1,s,col){c.fillStyle=col;const d=Math.hypot(x1-x0,y1-y0);const n=Math.max(1,Math.ceil(d/Math.max(1,s*.5)));for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;c.fillRect(Math.round(x-s/2),Math.round(y-s/2),s,s);}}
function spr(c,rows,pal,x,y,s){for(let j=0;j<rows.length;j++){const r=rows[j];for(let i=0;i<r.length;i++){const col=pal[r[i]];if(col){c.fillStyle=col;c.fillRect(Math.round(x+i*s),Math.round(y+j*s),s,s);}}}}
function rspr(c,rows,pal,cx,cy,ang,s,g=2){const h=rows.length,w=rows[0].length,hw=w*s/2,hh=h*s/2,rad=Math.ceil(Math.hypot(hw,hh));const ca=Math.cos(-ang),sa=Math.sin(-ang);cx=Math.round(cx/g)*g;cy=Math.round(cy/g)*g;for(let dy=-rad;dy<=rad;dy+=g){for(let dx=-rad;dx<=rad;dx+=g){const px=dx+g/2,py=dy+g/2;const u=px*ca-py*sa+hw,v=px*sa+py*ca+hh;const i=Math.floor(u/s),j=Math.floor(v/s);if(i<0||j<0||i>=w||j>=h)continue;const col=pal[rows[j][i]];if(!col)continue;c.fillStyle=col;c.fillRect(cx+dx,cy+dy,g,g);}}}
const mirror=rows=>rows.map(r=>r.split('').reverse().join(''));
const mono=(pal,col)=>{const o={};for(const k in pal)o[k]=col;return o;};
function rng(s){return()=>(s=(s*16807)%2147483647)/2147483647;}
function mk(w,h){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;return [cv,c];}
function T(c,s,x,y,size,col,font,align){c.font=`${size}px ${font||'Silkscreen'}, monospace`;c.fillStyle=col;c.textAlign=align||'left';c.textBaseline='top';c.fillText(s,Math.round(x),Math.round(y));}
const clock=s=>{const m=Math.floor(s/60),r=s%60;return String(m).padStart(2,'0')+':'+r.toFixed(1).padStart(4,'0').replace('.',',');};
const dec=(v,n)=>v.toFixed(n).replace('.',',');
function crank(c,cx,cy,an,col){ring(c,cx,cy,9,2,col);for(let s=0;s<4;s++){const a=an+s*Math.PI/2;ln(c,cx,cy,cx+Math.cos(a)*7,cy+Math.sin(a)*7,2,col);}disc(c,cx,cy,2,'#2a2a2a');}

const AV=[
 {n:'BARON',h:'zyl',s:'hb',g:'mono',sk:0,hr:0,hair:'short'},
 {n:'SHERIFF',h:'cow',s:'wal',g:'',sk:2,hr:2,hair:'short'},
 {n:'KÜNSTLERIN',h:'bas',s:'',g:'round',sk:4,hr:5,hair:'long'},
 {n:'POLIER',h:'helm',s:'voll',g:'',sk:1,hr:0,hair:'short'},
 {n:'KOCH',h:'koch',s:'hb',g:'',sk:0,hr:3,hair:'short'},
 {n:'KÖNIGIN',h:'krone',s:'',g:'',sk:3,hr:4,hair:'long'},
 {n:'TÜFTLER',h:'prop',s:'',g:'round',sk:4,hr:1,hair:'short'},
 {n:'SCHAFFNER',h:'schieb',s:'wal',g:'',sk:1,hr:3,hair:'short'},
 {n:'KAPITÄN',h:'kap',s:'voll',g:'',sk:0,hr:3,hair:'short'},
 {n:'OPA',h:'',s:'wal',g:'round',sk:4,hr:3,hair:'bald'},
 {n:'PROFESSOR',h:'',s:'spitz',g:'round',sk:0,hr:3,hair:'wild'},
 {n:'RENNFAHRERIN',h:'renn',s:'',g:'sun',sk:2,hr:2,hair:'long'},
];
function avatar(c,x,y,i,u){const a=AV[((i%AV.length)+AV.length)%AV.length];
  const skins=['#f0c8a0','#d9a47a','#a8744e','#7a4f30','#f4d6b8','#c08a60'],nose=['#d8a880','#c08860','#8a5a38','#5f3a20','#dcb698','#a8704a'],hairs=['#2a1f1a','#e8c23a','#8a4a1a','#e4e0d8','#1a1a2a','#c8582c'];
  const sk=skins[a.sk],hr=hairs[a.hr],P=(px,py,w,h,col)=>R(c,x+px*u,y+py*u,w*u,h*u,col);
  if(a.hair==='long'){P(2,7,2,10,hr);P(12,7,2,10,hr);}
  P(3,7,10,10,sk);P(2,10,1,3,sk);P(13,10,1,3,sk);
  if(a.hair==='short'){P(3,6,10,2,hr);P(3,8,1,2,hr);P(12,8,1,2,hr);}
  if(a.hair==='long'){P(3,6,10,2,hr);P(3,8,2,1,hr);P(11,8,2,1,hr);}
  if(a.hair==='bald'){P(2,9,1,3,hr);P(13,9,1,3,hr);P(5,7,2,1,'#ffffff40');}
  if(a.hair==='wild'){P(2,5,2,3,hr);P(5,4,2,3,hr);P(9,4,2,3,hr);P(12,5,2,3,hr);P(2,7,12,2,hr);P(1,8,2,3,hr);P(13,8,2,3,hr);}
  P(5,10,2,2,'#1a1414');P(9,10,2,2,'#1a1414');P(5,10,1,1,'#ffffff');P(9,10,1,1,'#ffffff');P(7,12,2,2,nose[a.sk]);P(6,15,4,1,'#8a3a2a');P(4,13,1,1,'#e88a8a');P(11,13,1,1,'#e88a8a');
  const K='#1a1a1a';
  if(a.s==='hb'){P(5,14,6,1,hr);P(4,13,1,1,hr);P(11,13,1,1,hr);P(3,12,1,1,hr);P(12,12,1,1,hr);}
  if(a.s==='wal'){P(5,14,6,2,hr);P(4,15,1,1,hr);P(11,15,1,1,hr);}
  if(a.s==='voll'){P(3,13,10,4,hr);P(4,17,8,1,hr);P(6,15,4,1,'#8a3a2a');P(7,12,2,2,nose[a.sk]);}
  if(a.s==='spitz'){P(6,14,4,1,hr);P(7,16,2,3,hr);}
  if(a.g==='round'){[4,8].forEach(gx=>{P(gx,9,4,1,K);P(gx,12,4,1,K);P(gx,9,1,4,K);P(gx+3,9,1,4,K);});P(7,10,1,1,K);}
  if(a.g==='sun'){P(4,9,4,3,K);P(8,9,4,3,K);P(5,10,1,1,'#6a7a9a');P(9,10,1,1,'#6a7a9a');}
  if(a.g==='mono'){const G='#e8c23a';P(8,9,4,1,G);P(8,12,4,1,G);P(8,9,1,4,G);P(11,9,1,4,G);P(12,13,1,1,G);P(13,14,1,2,G);}
  if(a.h==='zyl'){P(4,0,8,6,K);P(4,4,8,1,'#c8382c');P(2,6,12,1,K);P(5,1,1,3,'#3a3a3a');}
  if(a.h==='cow'){P(5,2,6,4,'#8a5a2a');P(7,2,2,1,'#6a4020');P(5,5,6,1,'#3a2410');P(0,6,16,1,'#6a4020');P(0,5,2,1,'#6a4020');P(14,5,2,1,'#6a4020');}
  if(a.h==='bas'){P(3,4,11,3,'#c8382c');P(12,5,3,2,'#c8382c');P(8,3,1,1,'#c8382c');}
  if(a.h==='helm'){P(3,3,10,4,'#f2c230');P(2,6,12,1,'#d8a81a');P(7,2,2,5,'#d8a81a');}
  if(a.h==='koch'){P(4,0,8,4,'#f4f6fb');P(3,1,10,3,'#f4f6fb');P(4,4,8,3,'#e2e4e8');P(6,1,1,2,'#d0d2d6');P(9,1,1,2,'#d0d2d6');}
  if(a.h==='krone'){P(4,3,8,3,'#f2c230');P(4,1,1,2,'#f2c230');P(7,1,2,2,'#f2c230');P(11,1,1,2,'#f2c230');P(7,4,2,1,'#c8382c');P(5,4,1,1,'#3c8ce8');P(10,4,1,1,'#3f8a4c');}
  if(a.h==='prop'){P(3,4,5,3,'#e84a3c');P(8,4,5,3,'#3c8ce8');P(5,3,3,1,'#f2c230');P(8,3,3,1,'#3f8a4c');P(7,1,2,2,'#8a8a8a');P(3,0,10,1,'#c8c8c8');}
  if(a.h==='schieb'){P(3,4,10,3,'#2a3a6a');P(9,6,6,1,'#1a2448');P(4,4,8,1,'#3a4a7a');}
  if(a.h==='kap'){P(3,3,10,4,'#f4f6fb');P(3,6,10,1,K);P(1,7,8,1,K);P(7,4,2,1,'#f2c230');}
  if(a.h==='renn'){P(2,4,12,5,'#c8382c');P(2,9,2,6,'#c8382c');P(12,9,2,6,'#c8382c');P(7,4,2,5,'#f4f6fb');P(2,8,12,1,'#8a2018');}
}
