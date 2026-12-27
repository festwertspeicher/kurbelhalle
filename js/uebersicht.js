/* Spielübersicht: Szenen-Vorschauen und Ton-Knöpfe je Spiel */
(()=>{
const W=1000,H=562;
const RED='#E84A3C',YEL='#F2C230',BLU='#3C8CE8',PC=[RED,YEL,BLU];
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

/* ================= 1 DRIFT-FLITZER ================= */
const CAR=[
"..kkkk....kkkk..",
".dddddddddddddd.",
"dcccccccgggcccch",
"dchhhhccgggccccw",
"dchhhhccgggccccw",
"dcccccccgggcccch",
".dddddddddddddd.",
"..kkkk....kkkk..",
];
const BOOK=["sbbbbbbbbbbp","sbyyyyyybbbp","sbbbbbbbbbbp","sbboooobbbbp","sbboooobbbbp","sbbbbbbbbbbp","sbbbbbbbbbbp"];
const drift={
  WW:2400,WH:1500,
  init(){
    const WW=this.WW,WH=this.WH;
    [this.wv,this.w]=mk(WW,WH);[this.tv,this.tc]=mk(WW,WH);[this.mv,this.mm]=mk(200,125);
    const w=this.w,r=rng(13);
    const P=[[250,250],[550,180],[800,330],[1000,180],[1250,260],[1450,160],[1750,220],[2050,160],[2200,380],[2000,560],[2180,760],[2000,950],[1750,820],[1550,980],[1750,1150],[2150,1180],[2180,1360],[1850,1370],[1500,1280],[1200,1390],[900,1290],[650,1390],[350,1340],[200,1100],[420,950],[250,750],[450,600],[300,450]];
    const cr=(p0,p1,p2,p3,u)=>{const u2=u*u,u3=u2*u;return .5*((2*p1)+(-p0+p2)*u+(2*p0-5*p1+4*p2-p3)*u2+(-p0+3*p1-3*p2+p3)*u3);};
    const raw=[],n=P.length;
    for(let i=0;i<n;i++){const a=P[(i-1+n)%n],b=P[i],c2=P[(i+1)%n],d=P[(i+2)%n];for(let k=0;k<40;k++){const u=k/40;raw.push([cr(a[0],b[0],c2[0],d[0],u),cr(a[1],b[1],c2[1],d[1],u)]);}}
    const pts=[];let cx=raw[0][0],cy=raw[0][1],need=3;pts.push([cx,cy]);
    for(let i=1;i<=raw.length;i++){const q=raw[i%raw.length];let sx=cx,sy=cy,seg=Math.hypot(q[0]-sx,q[1]-sy);
      while(seg>=need){const f=need/seg;sx+=(q[0]-sx)*f;sy+=(q[1]-sy)*f;pts.push([sx,sy]);seg=Math.hypot(q[0]-sx,q[1]-sy);need=3;}
      need-=seg;cx=q[0];cy=q[1];}
    this.pts=pts;this.N=pts.length;this.L=this.N*3;
    this.ang=pts.map((p,i)=>{const q=pts[(i+1)%this.N],o=pts[(i-1+this.N)%this.N];return Math.atan2(q[1]-o[1],q[0]-o[0]);});
    // Nachtstadt: dunkler Grund mit Körnung
    R(w,0,0,WW,WH,'#0d1018');
    for(let i=0;i<9000;i++)R(w,r()*WW,r()*WH,2,2,r()<.5?'#11151f':'#0a0d14');
    const far=(x,y,d)=>{for(let i=0;i<this.N;i+=5){const p=pts[i];if(Math.abs(p[0]-x)<d&&Math.abs(p[1]-y)<d&&Math.hypot(p[0]-x,p[1]-y)<d)return false;}return true;};
    const farRect=(x,y,bw,bh,d)=>{if(x<20||y<20||x+bw>WW-20||y+bh>WH-20)return false;for(const fx of[0,.5,1])for(const fy of[0,.5,1])if(!far(x+bw*fx,y+bh*fy,d))return false;return true;};
    const glows=[];
    const glow=(x,y,rad,col,st=.9)=>glows.push([x,y,rad,col,st]);
    // Häuserblocks: dunkle Dächer, Oberlichter, Lüfter, Wassertanks, Neonschilder
    const roofs=['#1b2030','#20263a','#181c28','#242a3e','#1e2433'];
    const roof=(x,y,bw,bh)=>{const col=roofs[Math.floor(r()*roofs.length)];R(w,x+6,y+6,bw,bh,'#05070b');
      R(w,x,y,bw,bh,col);R(w,x,y,bw,2,'#2f3650');R(w,x,y,2,bh,'#2a3048');R(w,x,y+bh-2,bw,2,'#11141e');R(w,x+bw-2,y,2,bh,'#11141e');
      const k=r();
      if(k<.18){for(let yy=y+6;yy<y+bh-8;yy+=10)for(let xx=x+6;xx<x+bw-8;xx+=10)if(r()<.22){const lc=r()<.8?'#ffd27a':'#8ad8ff';R(w,xx,yy,5,4,lc);if(r()<.3)glow(xx+2,yy+2,10,lc==='#ffd27a'?'#1a1206':'#06141c',.6);}}
      else if(k<.5){for(let i=0;i<2+Math.floor(r()*3);i++){const ax=x+4+r()*(bw-16),ay=y+4+r()*(bh-14);R(w,ax+2,ay+2,10,8,'#0a0c12');R(w,ax,ay,10,8,'#3a4258');R(w,ax+2,ay+2,6,4,'#262c3c');R(w,ax+3,ay+3,1,1,'#7a86a8');}}
      else if(k<.68&&bw>34&&bh>34){const tx=x+bw/2,ty=y+bh/2,rr=Math.round(Math.min(bw,bh)/4);disc(w,tx+4,ty+4,rr,'#05070b');disc(w,tx,ty,rr,'#3a2e2c');ring(w,tx,ty,rr,2,'#5a4640');R(w,tx-1,ty-rr,2,rr*2,'#2c2220');}
      else if(k<.82&&bw>30){const nc=r()<.5?'#ff4fd8':'#3ff0c0',sw=Math.round(Math.min(bw-10,24+r()*22)),sy=Math.round(y+bh/2-4);R(w,x+5,sy,sw,8,'#07080d');
        for(let i=0;i<sw-4;i+=3)if(r()<.8)R(w,x+7+i,sy+2,2,4,nc);glow(x+5+sw/2,sy+4,sw*.8+10,nc==='#ff4fd8'?'#24081f':'#06241c',1);}
      for(let xx=x+3;xx<x+bw-3;xx+=5)if(r()<.12)R(w,xx,y+bh,2,2,r()<.85?'#e8b860':'#7ac8ff');};
    for(let gy=30;gy<WH-110;gy+=150)for(let gx=30;gx<WW-130;gx+=168){
      const bw=136+Math.floor(r()*20)-10,bh=118+Math.floor(r()*16)-8,x=Math.round(gx+r()*10),y=Math.round(gy+r()*10);
      if(!farRect(x,y,bw,bh,74))continue;
      R(w,x-2,y-2,bw+4,bh+4,'#2a2f3c');R(w,x,y,bw,bh,'#1a1d26');for(let k=x+12;k<x+bw;k+=12)R(w,k,y,1,bh,'#1f232d');for(let k=y+12;k<y+bh;k+=12)R(w,x,k,bw,1,'#1f232d');
      const kind=r();
      if(kind<.14){R(w,x+6,y+6,bw-12,bh-12,'#112219');R(w,x+bw/2-3,y+6,6,bh-12,'#2a2e36');
        for(let i=0;i<5;i++){const tx=x+16+r()*(bw-32),ty=y+16+r()*(bh-32);disc(w,tx+4,ty+4,10,'#05070b');disc(w,tx,ty,10,'#163522');disc(w,tx-3,ty-3,4,'#22503a');}
        for(const ly of[y+20,y+bh-20]){R(w,x+bw/2-1,ly-1,3,3,'#fff2c0');glow(x+bw/2,ly,22,'#16100a');}}
      else if(kind<.28){R(w,x+6,y+6,bw-12,bh-12,'#141720');for(let k=x+10;k<x+bw-10;k+=16){R(w,k,y+8,1,32,'#3a3f50');R(w,k,y+bh-40,1,32,'#3a3f50');}
        for(let i=0;i<5;i++){const px=x+12+Math.floor(r()*((bw-28)/16))*16,py=r()<.5?y+12:y+bh-36;R(w,px+2,py+2,10,22,'#05070b');R(w,px,py,10,22,['#4a5068','#5a4a6a','#2f5a5a','#b8bcc8','#3a3e4a'][Math.floor(r()*5)]);R(w,px+2,py+6,6,6,'#2a3448');}
        glow(x+bw/2,y+bh/2,40,'#0e0c10');}
      else{let bx=x+6;while(bx<x+bw-24){const wd=Math.min(x+bw-6-bx,32+Math.floor(r()*48));if(r()<.25){roof(bx,y+6,wd,(bh-16)/2);roof(bx,y+10+(bh-16)/2,wd,(bh-16)/2);}else roof(bx,y+6,wd,bh-12);bx+=wd+4;}}
    }
    // Straße: Gehweg, Bordstein, nasser Asphalt, Markierungen
    for(let i=0;i<this.N;i+=2){const p=pts[i];disc(w,p[0],p[1],60,'#262a35');}
    for(let i=0;i<this.N;i+=2){const p=pts[i];disc(w,p[0],p[1],50,'#3a3f4c');}
    for(let i=0;i<this.N;i+=2){const p=pts[i];disc(w,p[0],p[1],47,'#1a1c23');}
    for(let i=0;i<3200;i++){const p=pts[Math.floor(r()*this.N)],a=r()*6.28,d=r()*44;R(w,p[0]+Math.cos(a)*d,p[1]+Math.sin(a)*d,2,2,r()<.5?'#15171d':'#21242c');}
    for(let i=0;i<26;i++){const p=pts[Math.floor(r()*this.N)],a=r()*6.28,d=r()*30,px=p[0]+Math.cos(a)*d,py=p[1]+Math.sin(a)*d,pw=14+r()*18;for(let k=0;k<5;k++)R(w,px-pw/2+k*2,py-2+k,pw-k*4,2,'#232836');R(w,px-pw/4,py,pw/3,1,'#3a4258');}
    const perp=i=>{const a=this.ang[i];return[-Math.sin(a),Math.cos(a),Math.cos(a),Math.sin(a)];};
    for(let i=0;i<this.N;i++){const p=pts[i],[nx,ny]=perp(i);R(w,p[0]+nx*42-1,p[1]+ny*42-1,2,2,'#8a8f9c');R(w,p[0]-nx*42-1,p[1]-ny*42-1,2,2,'#8a8f9c');if(Math.floor(i/6)%2===0)R(w,p[0]-2,p[1]-1,4,3,'#7c818e');}
    [.2,.47,.71,.9].forEach(f=>{const i=Math.floor(this.N*f),p=pts[i],[nx,ny,dx,dy]=perp(i);for(let o=-36;o<=36;o+=12)ln(w,p[0]+nx*o-dx*11,p[1]+ny*o-dy*11,p[0]+nx*o+dx*11,p[1]+ny*o+dy*11,6,'#6a6f7c');});
    {const i=8,p=pts[i],[nx,ny,dx,dy]=perp(i);for(let o=-44,k=0;o<44;o+=8,k++)for(let row=0;row<2;row++)R(w,p[0]+nx*o+dx*row*8-4,p[1]+ny*o+dy*row*8-4,8,8,((k+row)%2)?'#d8dce6':'#0b0c10');}
    // Hindernisse: Baken orange-weiß, Pylonen, Tonnen, Nachtbus
    const pylon=(x,y)=>{R(w,x-5,y-3,16,16,'#05070b');R(w,x-8,y-8,16,16,'#202430');disc(w,x,y,7,'#f07a22');ring(w,x,y,5,1,'#f4f1ea');disc(w,x,y,2,'#ffb070');};
    const bin=(x,y)=>{disc(w,x+4,y+5,10,'#05070b');disc(w,x,y,10,'#2c3446');ring(w,x,y,10,2,'#1a1f2c');R(w,x-7,y-1,14,2,'#1a1f2c');};
    const dump=(x,y)=>{R(w,x+4,y+4,30,18,'#05070b');R(w,x,y,30,18,'#2f5a4a');R(w,x,y,30,3,'#3f7a62');R(w,x+2,y+8,26,1,'#1f3a30');};
    const BAR=['rrwwrrwwrrwwrrww','rrwwrrwwrrwwrrww'],BUS=['kyyyyyyyyyyyyyyyyyyk','yyggyggyggyggyggyyyw','yyggyggyggyggyggyyyw','kyyyyyyyyyyyyyyyyyyk'];
    const turn=i=>{let d=this.ang[(i+8)%this.N]-this.ang[(i-8+this.N)%this.N];while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d;};
    this.turnAt=turn;
    for(let i=0;i<this.N;i+=12){const tn=turn(i),p=pts[i],[nx,ny]=perp(i),side=tn>0?-1:1;
      if(Math.abs(tn)>.3){if(i%24===0)rspr(w,BAR,{r:'#f07a22',w:'#d8dce6'},p[0]+nx*side*68,p[1]+ny*side*68,this.ang[i],3);}
      else if(Math.abs(tn)>.14)pylon(p[0]+nx*side*68,p[1]+ny*side*68);
      else if(i%72===0){const sd=r()<.5?-1:1,o=sd*(80+r()*14),x=p[0]+nx*o,y=p[1]+ny*o,k=r();if(k<.4)bin(x,y);else if(k<.75)dump(x-15,y-9);else rspr(w,BUS,{k:'#0c0e14',y:'#34405e',g:'#ffe6a0',w:'#ffffff'},x,y,this.ang[i],4);}}
    // Straßenlaternen mit warmem Lichtkegel
    for(let i=0,s=1;i<this.N;i+=30,s=-s){const p=pts[i],[nx,ny]=perp(i),x=p[0]+nx*s*56,y=p[1]+ny*s*56;R(w,x-2,y-2,5,5,'#3a4050');R(w,x-1,y-1,3,3,'#fff2c0');glow(x-nx*s*14,y-ny*s*14,46,'#22160a');}
    // Licht additiv und gerastert
    w.globalCompositeOperation='lighter';
    for(const [gx,gy,rad,col,st] of glows){w.fillStyle=col;for(let dy=-rad;dy<=rad;dy+=2)for(let dx=-rad;dx<=rad;dx+=2){const d=Math.hypot(dx,dy)/rad;if(d>1)continue;const pr=(1-d)*st;if(pr>.66||(pr>.33&&((dx+dy)/2)%2===0)||(pr>.1&&(dx/2)%2===0&&(dy/2)%2===0))w.fillRect(Math.round(gx+dx),Math.round(gy+dy),2,2);}}
    w.globalCompositeOperation='source-over';
    const mm=this.mm;R(mm,0,0,200,125,'#0b0e16');for(let i=0;i<this.N;i+=4){const p=pts[i];R(mm,p[0]/12-1,p[1]/12-1,3,3,'#5a6078');}
    this.cars=[{c:RED,d:'#9e2f26',h:'#ff9a8a',s0:90,v:186,dr:.62,lane:-14},{c:YEL,d:'#b88a16',h:'#fff09a',s0:30,v:184,dr:.34,lane:14},{c:BLU,d:'#24589c',h:'#9cc8ff',s0:-30,v:182,dr:.46,lane:0}];
    this.cam=null;this.lastClear=0;
  },
  P(s){const i=((Math.floor(s/3)%this.N)+this.N)%this.N;return{x:this.pts[i][0],y:this.pts[i][1],a:this.ang[i],i};},
  beam(c,x,y,h){c.globalCompositeOperation='lighter';c.fillStyle='#2a2414';const L=120,sp=.32,ca=Math.cos(h),sa=Math.sin(h);
    for(let gy=-L;gy<=L;gy+=4)for(let gx=-L;gx<=L;gx+=4){const u=gx*ca+gy*sa,v=-gx*sa+gy*ca;if(u<22||u>L)continue;if(Math.abs(v)>8+u*sp)continue;const f=1-(u-22)/(L-22);if(f>.55||((gx+gy)/4)%2===0)c.fillRect(Math.round(x+gx),Math.round(y+gy),4,4);}
    c.globalCompositeOperation='source-over';},
  draw(c,t){
    if(t-this.lastClear>40||t<this.lastClear){this.tc.clearRect(0,0,this.WW,this.WH);this.lastClear=t;}
    const st=this.cars.map((k,i)=>{const s=k.s0+k.v*t+22*Math.sin(t*.6+i*2);const p=this.P(s);const tn=clamp(this.turnAt(p.i)/.45,-1,1);
      const dr=k.dr*tn,h=p.a+dr,off=k.lane+12*tn;const x=p.x+Math.sin(p.a)*off,y=p.y-Math.cos(p.a)*off;return{k,i,s,p,tn,dr,h,x,y};});
    const tc=this.tc;tc.globalAlpha=.55;
    st.forEach(o=>{if(Math.abs(o.tn)>.5&&Math.abs(o.dr)>.18){for(const sd of[-8,8]){R(tc,o.x-Math.cos(o.h)*16-Math.sin(o.h)*sd-1,o.y-Math.sin(o.h)*16+Math.cos(o.h)*sd-1,3,3,'#050608');}}});
    tc.globalAlpha=1;
    const lead=st.reduce((a,b)=>b.s>a.s?b:a),mx=st.reduce((a,o)=>a+o.x,0)/3,my=st.reduce((a,o)=>a+o.y,0)/3;
    const tx=lead.x*.6+mx*.4+Math.cos(lead.p.a)*90,ty=lead.y*.6+my*.4+Math.sin(lead.p.a)*60;
    if(!this.cam)this.cam={x:tx,y:ty};this.cam.x=lerp(this.cam.x,tx,.08);this.cam.y=lerp(this.cam.y,ty,.08);
    const ox=Math.round(clamp(this.cam.x-W/2,0,this.WW-W)),oy=Math.round(clamp(this.cam.y-H/2,0,this.WH-H));
    c.drawImage(this.wv,ox,oy,W,H,0,0,W,H);c.drawImage(this.tv,ox,oy,W,H,0,0,W,H);
    st.forEach(o=>this.beam(c,o.x-ox,o.y-oy,o.h));
    st.forEach(o=>{const pal={k:'#0a0a0e',d:o.k.d,c:o.k.c,h:o.k.h,g:'#a8d4f0',w:'#fff6c8'};rspr(c,CAR,mono(pal,'#05070b'),o.x-ox+5,o.y-oy+6,o.h,3);});
    st.forEach(o=>{const pal={k:'#0a0a0e',d:o.k.d,c:o.k.c,h:o.k.h,g:'#a8d4f0',w:'#fff6c8'};const x=o.x-ox,y=o.y-oy;rspr(c,CAR,pal,x,y,o.h,3);
      const ca=Math.cos(o.h),sa=Math.sin(o.h);for(const sd of[-7,7])R(c,x-ca*24-sa*sd-1,y-sa*24+ca*sd-1,3,3,'#ff5040');
      const pa=o.p.a+o.dr*1.8,sx=x+Math.cos(pa)*30,sy=y+Math.sin(pa)*30,ex=x+Math.cos(pa)*44,ey=y+Math.sin(pa)*44;
      ln(c,sx,sy,ex,ey,3,o.k.c);ln(c,ex,ey,ex-Math.cos(pa-.6)*8,ey-Math.sin(pa-.6)*8,3,o.k.c);ln(c,ex,ey,ex-Math.cos(pa+.6)*8,ey-Math.sin(pa+.6)*8,3,o.k.c);});
    st.forEach((o,i)=>{const x=16+i*170,y=16,col=o.k.c;R(c,x,y,156,48,'#0e1220');R(c,x,y,156,2,col);R(c,x,y+46,156,2,col);R(c,x,y,2,48,col);R(c,x+154,y,2,48,col);
      T(c,'P'+(i+1),x+9,y+8,16,col);T(c,'RUNDE '+(1+Math.floor(Math.max(0,o.s)/this.L)%3)+'/3',x+46,y+8,12,'#e6e8f0');
      T(c,'DRIFT '+String(Math.floor(400+t*(i===0?61:i===2?44:29))%9999).padStart(4,'0'),x+46,y+26,12,'#9fd8ff');
      const bo=(Math.sin(t*.7+i*1.7)+1)/2;R(c,x+9,y+30,28,8,'#1c2234');R(c,x+9,y+30,Math.round(28*bo),8,col);});
    R(c,W-226,16,210,48,'#0e1220');R(c,W-226,16,210,2,'#ff4fd8');R(c,W-226,62,210,2,'#ff4fd8');
    T(c,'LEVEL 2 · MITTEL',W-30,22,12,'#e6e8f0','Silkscreen','right');T(c,clock(t%180),W-30,38,20,'#3ff0c0','Silkscreen','right');
    R(c,W-218,H-143,208,133,'#0e1220');R(c,W-218,H-143,208,2,'#3ff0c0');c.drawImage(this.mv,W-214,H-139);
    R(c,W-214+ox/12,H-139+oy/12,W/12,1,'#e6e8f0');R(c,W-214+ox/12,H-139+oy/12+H/12,W/12,1,'#e6e8f0');R(c,W-214+ox/12,H-139+oy/12,1,H/12,'#e6e8f0');R(c,W-214+ox/12+W/12,H-139+oy/12,1,H/12,'#e6e8f0');
    st.forEach(o=>R(c,W-214+o.x/12-2,H-139+o.y/12-2,5,5,o.k.c));
  }
};

/* ================= 2 RAUSSCHRUBBEN ================= */
const mill={
  cx:340,cy:240,
  init(){
    [this.bg,this.b]=mk(W,H);[this.mv,this.m]=mk(W,H);[this.kv,this.k]=mk(W,H);[this.cv,this.cc]=mk(W,H);
    const b=this.b,r=rng(5);
    R(b,0,0,700,H,'#56645b');
    for(let y=28;y<446;y+=64){R(b,0,y,700,10,'#36413a');R(b,0,y,700,2,'#6a7a70');}
    R(b,0,448,700,8,'#f2c230');for(let x=-8;x<700;x+=16)for(let k=0;k<8;k++)R(b,x+k,448+k,8,1,'#1b1b1b');
    R(b,40,176,30,128,'#3b4046');R(b,610,176,30,128,'#3b4046');[200,280].forEach(y=>{disc(b,55,y,5,'#20252a');disc(b,625,y,5,'#20252a');});
    R(b,70,40,540,400,'#a9b0b3');
    for(let i=0;i<600;i++)R(b,70+r()*510,41+r()*397,10+r()*30,1,r()<.5?'#b5bbbe':'#9ea5a8');
    R(b,70,40,540,2,'#c9ced0');R(b,70,438,540,2,'#7c8386');R(b,608,40,2,400,'#7c8386');
    T(b,'LEVEL 2 · LOCHBILD  ST37',72,12,12,'#e6dcb4');
    [['#58c46b','OK'],['#f2c230','KNAPP'],['#e84a3c','AUSSCHUSS']].forEach(([col,l],i)=>{R(b,440+i*88,14,10,10,col);T(b,l,456+i*88,13,10,'#e6dcb4');});
    const line=(x0,y0,x1,y1)=>{const n=Math.max(2,Math.ceil(Math.hypot(x1-x0,y1-y0)/1.5));const p=[];for(let i=0;i<=n;i++)p.push({x:x0+(x1-x0)*i/n,y:y0+(y1-y0)*i/n});return p;};
    const circ=(cx,cy,rr)=>{const n=Math.max(16,Math.ceil(2*Math.PI*rr/1.5));const p=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;p.push({x:cx+rr*Math.cos(a),y:cy+rr*Math.sin(a)});}return p;};
    const poly=arr=>{let p=[];for(let i=0;i<arr.length-1;i++){const s=line(...arr[i],...arr[i+1]);if(i)s.shift();p=p.concat(s);}return p;};
    const segs=[],g=22;
    [[110+g,80,270-g,80],[270,80+g,270,240-g],[270-g,240,110+g,240],[110,240-g,110,80+g]].forEach(a=>segs.push({pts:line(...a),d:1,piece:0}));
    for(let k=0;k<6;k++){const a=k*Math.PI/3-Math.PI/2;segs.push({pts:circ(450+72*Math.cos(a),160+72*Math.sin(a),4),d:3,piece:1});}
    [1,2,3,2].forEach((d,k)=>segs.push({pts:line(120,300+k*32,300,300+k*32),d,piece:2}));
    segs.push({pts:poly([[470,286],[570,420],[370,420],[470,286]]),d:2,piece:3});
    this.segs=segs;
    segs.forEach(s=>{const col=['#f0d36a','#f0b46a','#f08a6a'][s.d-1];s.pts.forEach((p,i)=>{if(Math.floor(i/5)%2===0)R(b,p.x-1,p.y-1,2,2,col);});
      if(s.piece===1)ring(b,s.pts[0].x-4,s.pts[0].y,12,1,'#f08a6a');});
    [['1',190,160],['2',450,160],['3',96,346],['4',470,370]].forEach(([n,x,y])=>{disc(b,x,y,9,'#3b3324');T(b,n,x,y-5,10,'#e6dcb4','Silkscreen','center');});
    const TL=[];let cur={x:340,y:470};
    segs.forEach((s,i)=>{const a=s.pts[0],dist=Math.hypot(a.x-cur.x,a.y-cur.y);TL.push({k:'move',from:{x:cur.x,y:cur.y},to:{x:a.x,y:a.y},dur:Math.max(.25,dist/380),i});
      TL.push({k:'down',dur:.45,i});TL.push({k:'cut',dur:s.pts.length*1.5/120,i});TL.push({k:'up',dur:.3,i});cur=s.pts[s.pts.length-1];});
    TL.push({k:'move',from:{x:cur.x,y:cur.y},to:{x:340,y:470},dur:1,i:-1});TL.push({k:'done',dur:3.5,i:-1});
    let acc=0;TL.forEach(p=>{p.t0=acc;acc+=p.dur;});this.TL=TL;this.TT=acc;
    R(b,0,462,700,H-462,'#2b332e');T(b,'SEITENSCHNITT',16,470,12,'#8fa196');R(b,70,495,540,40,'#a9b0b3');R(b,70,495,540,2,'#c9ced0');
    
    R(b,712,16,276,530,'#1b1e1c');R(b,714,18,272,526,'#2c302d');R(b,714,18,272,2,'#3e4540');
    T(b,'MPG-3 HANDBEDIENGERÄT',726,26,12,'#c9a24a');
    R(b,726,48,248,134,'#07100a');
    R(b,726,392,248,146,'#e6dcb4');for(let y=420;y<536;y+=22)R(b,734,y,232,1,'#c4b98f');R(b,726,392,248,4,'#d4c89c');
    this.reset();
  },
  reset(){this.m.clearRect(0,0,W,H);this.k.clearRect(0,0,W,H);this.cc.clearRect(0,0,W,H);this.depth=new Uint8Array(W);this.sp=0;this.sj=0;this.good=0;this.tot=0;this.parts=[];},
  dev(i,j){let d=1.0*Math.sin(j*.05+i)+.7*Math.sin(j*.13+i*2);if(i===12&&j>30&&j<90)d+=4.4*Math.sin((j-30)/60*Math.PI);if(i===14&&j>150&&j<200)d+=2.8*Math.sin((j-150)/50*Math.PI);return d;},
  ptAt(i,j){const s=this.segs[i],p=s.pts[j],q=s.pts[Math.min(s.pts.length-1,j+1)],o=s.pts[Math.max(0,j-1)];const dx=q.x-o.x,dy=q.y-o.y,l=Math.hypot(dx,dy)||1,d=this.dev(i,j);return{x:p.x-dy/l*d,y:p.y+dx/l*d,d};},
  stamp(i,j){const s=this.segs[i],q=this.ptAt(i,j),cols=['#8f979b','#80888c','#71797d'];disc(this.m,q.x,q.y,8,cols[s.d-1]);disc(this.m,q.x,q.y,5,cols[s.d-1]==='#71797d'?'#666e72':'#787f83');
    if(j%3===0){const a=Math.abs(q.d),p=s.pts[j];R(this.k,p.x-1,p.y-1,3,3,a<2.6?'#58c46b':a<4?'#f2c230':'#e84a3c');this.tot++;if(a<2.6)this.good++;}
    const ix=Math.round(q.x);for(let xx=ix-8;xx<=ix+8;xx++)if(xx>=70&&xx<610)this.depth[xx]=Math.max(this.depth[xx],Math.max(1,Math.round((s.d*4+this.dz(i,j))*2)));},
  dz(i,j){let d=.5*Math.sin(j*.09+i*1.3);if(i===5&&j>2&&j<16)d-=3.2*Math.sin((j-2)/14*Math.PI);if(i===13&&j>60&&j<118)d+=3.4*Math.sin((j-60)/58*Math.PI);if(i===2&&j>20&&j<70)d-=2.4*Math.sin((j-20)/50*Math.PI);return d;},
  wheel(c,x,y,ang,col,lab,btn,lit){
    T(c,lab,x,y-58,16,col,'Silkscreen','center');disc(c,x,y,34,'#c9a24a');ring(c,x,y,34,2,'#6b5420');disc(c,x,y,26,'#a88536');
    for(let k=0;k<20;k++){const a=ang+k*Math.PI/10;R(c,x+Math.cos(a)*30-1,y+Math.sin(a)*30-1,3,3,'#6b5420');}
    disc(c,x,y,8,'#e3c77a');disc(c,x+Math.cos(ang)*19,y+Math.sin(ang)*19,5,'#1b1e1c');
    R(c,x-16,y+46,32,14,lit?col:'#3a3f3b');R(c,x-16,y+46,32,3,lit?'#ffffff60':'#4a504c');T(c,btn,x,y+66,10,'#efe6cf','Silkscreen','center');
  },
  draw(c,t){
    const dt=clamp(t-(this.pt??t),0,.05);this.pt=t;
    const tt=t%this.TT;if(this.ltt!=null&&tt<this.ltt)this.reset();this.ltt=tt;
    const TL=this.TL;let pi=TL.findIndex(p=>tt>=p.t0&&tt<p.t0+p.dur);if(pi<0)pi=TL.length-1;
    const ph=TL[pi],u=clamp((tt-ph.t0)/ph.dur,0,1);
    while(this.sp<pi){const q=TL[this.sp];if(q.k==='cut'){const n=this.segs[q.i].pts.length;for(let j=this.sj;j<n;j++)this.stamp(q.i,j);}this.sp++;this.sj=0;}
    let tx,ty,zd,cutting=false,moving=false;
    if(ph.k==='cut'){const n=this.segs[ph.i].pts.length,upto=Math.min(n-1,Math.floor(u*n));for(let j=this.sj;j<=upto;j++)this.stamp(ph.i,j);this.sj=upto+1;const q=this.ptAt(ph.i,upto);tx=q.x;ty=q.y;this.zdev=this.dz(ph.i,upto);zd=this.segs[ph.i].d*4+this.zdev;cutting=true;}
    else if(ph.k==='move'){const v=ss(u);tx=lerp(ph.from.x,ph.to.x,v);ty=lerp(ph.from.y,ph.to.y,v);zd=-20;moving=true;}
    else if(ph.k==='down'){const p=this.segs[ph.i].pts[0];tx=p.x;ty=p.y;zd=lerp(-20,this.segs[ph.i].d*4,ss(u));}
    else if(ph.k==='up'){const s=this.segs[ph.i],p=s.pts[s.pts.length-1];tx=p.x;ty=p.y;zd=lerp(s.d*4,-20,ss(u));}
    else{tx=340;ty=470;zd=-20;}
    const done=ph.k==='done'||(ph.k==='move'&&ph.i<0);this.zcut=cutting;this.done=done;this.tgt=(ph.i>=0&&ph.k!=='move')?this.segs[ph.i].d:null;
    if(cutting)for(let k=0;k<2;k++)this.parts.push({x:tx,y:ty,vx:(Math.random()-.5)*280,vy:(Math.random()-.5)*280,l:.25+Math.random()*.5});
    const cols=['#e4e8ea','#c8ced1','#e8d9a8'];
    this.parts=this.parts.filter(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt;if(p.l<=0){R(this.cc,p.x,p.y,2,2,cols[Math.floor(Math.random()*3)]);return false;}return true;});
    if(this.parts.length>400)this.parts.length=400;
    c.drawImage(this.bg,0,0);c.drawImage(this.mv,0,0);c.drawImage(this.kv,0,0);c.drawImage(this.cv,0,0);
    this.parts.forEach(p=>R(c,p.x,p.y,2,2,'#f4f6f7'));
    if(moving){const to=ph.to;const d=Math.hypot(to.x-tx,to.y-ty),n=Math.floor(d/8);for(let k=1;k<n;k++)R(c,tx+(to.x-tx)*k/n-1,ty+(to.y-ty)*k/n-1,2,2,'#7fd1ff');ring(c,to.x,to.y,10,1,'#7fd1ff');}
    const lift=clamp(-zd/20,0,1)*3;
    c.globalAlpha=.35;disc(c,tx+7+lift*3,ty+9+lift*3,14,'#1d2326');c.globalAlpha=1;
    disc(c,tx,ty,Math.round(14+lift),'#3a3f44');ring(c,tx,ty,Math.round(14+lift),3,'#1f2326');disc(c,tx,ty,Math.round(9+lift),'#d6dbde');
    const sa=done?0:t*22;for(let k=0;k<3;k++){const a=sa+k*2.094;ln(c,tx,ty,tx+Math.cos(a)*(8+lift),ty+Math.sin(a)*(8+lift),2,'#7c8489');}disc(c,tx,ty,2,'#2a2f33');
    for(let x=70;x<610;x++)if(this.depth[x])R(c,x,495,1,this.depth[x],'#2b332e');
    if(this.tgt){const y0=495+this.tgt*8;for(let x=72;x<608;x+=6){R(c,x,y0-4,3,1,'#f2c230');R(c,x,y0,3,1,'#58c46b');R(c,x,y0+4,3,1,'#e84a3c');}}
    {const gx=614,gy=468,cy=gy+42,S=17.5;R(c,gx,gy,84,86,'#1b211e');R(c,gx+6,gy+4,12,cy-7-gy-4,'#f2c230');R(c,gx+6,cy-7,12,14,'#58c46b');R(c,gx+6,cy+7,12,gy+80-cy-7,'#e84a3c');
      T(c,'ZU HOCH',gx+22,gy+8,8,'#f2c230');T(c,'OPTIMAL',gx+22,cy-4,8,'#58c46b');T(c,'ZU TIEF',gx+22,gy+68,8,'#e84a3c');
      if(this.zcut){const my=Math.round(clamp(cy+this.zdev/4*S,gy+4,gy+80));R(c,gx+1,my-1,22,3,'#ffffff');R(c,gx+1,my-3,3,7,'#ffffff');}else T(c,'Z SICHER',gx+42,gy+38,8,'#8fa196','Silkscreen','center');}
    R(c,tx-12,466,24,10,'#3a3f44');const cl=Math.max(2,495+zd*2-476);R(c,tx-6,476,12,cl,'#d6dbde');R(c,tx-6,476,3,cl,'#ffffff');
    const X=(tx-this.cx)*.25,Y=(this.cy-ty)*.25,Z=-zd*.25;
    const f=v=>(v<0?'-':'+')+Math.abs(v).toFixed(2).padStart(6,'0').replace('.',',');
    [['X',X,RED],['Y',Y,YEL],['Z',Z,BLU]].forEach(([l,v,col],i)=>{T(c,l,742,58+i*40,30,col,'VT323');T(c,f(v),962,54+i*40,38,'#62f08c','VT323','right');});
    T(c,'MM',962,160,12,'#2f7a46','Silkscreen','right');
    for(let y=48;y<182;y+=3)R(c,726,y,248,1,'rgba(0,0,0,.35)');
    disc(c,734,201,5,done?'#2a3a2e':'#62f08c');T(c,done?'SPINDEL AUS':'SPINDEL 12000',746,194,12,'#efe6cf');T(c,moving?'EILGANG':'SCHRITT ×1',974,194,12,moving?'#7fd1ff':'#efe6cf','Silkscreen','right');
    this.wheel(c,768,290,(tx-this.cx)*.08,RED,'X','SPINDEL',!done);
    this.wheel(c,850,290,(ty-this.cy)*.08,YEL,'Y','×1/×10',false);
    this.wheel(c,932,290,zd*.35,BLU,'Z','Z SICHER',moving);
    const ink='#3b3324',curPiece=ph.i>=0?this.segs[ph.i].piece:4;
    T(c,'AUFTRAG 03 · LOCHBILD',736,398,22,ink,'VT323');
    [['QUADRAT GESTR.','1,0'],['LOCHKREIS 6×','3,0'],['NUTEN','1/2/3/2'],['DREIECK','2,0']].forEach(([nm,d],k)=>{const y=420+k*22,on=k===curPiece,ok=k<curPiece;
      if(on)R(c,728,y+2,244,20,'#f2c230');T(c,(on?'> ':ok?'  ':'  ')+(k+1)+' '+nm,736,y,22,ok?'#8a7f60':ink,'VT323');T(c,d+' MM',962,y,22,ok?'#8a7f60':ink,'VT323','right');if(ok)R(c,736,y+12,120,1,'#8a7f60');});
    const pct=this.tot?Math.round(this.good/this.tot*100):100;T(c,'ZEIT '+clock(Math.min(tt,this.TT-3.5))+'   '+pct+' %',736,510,22,ink,'VT323');
    if(done){R(c,872,396,96,22,'#c0392b');R(c,874,398,92,18,'#e6dcb4');T(c,'GEPRÜFT',920,401,12,'#c0392b','Silkscreen','center');}
  }
};

/* ================= 3 AUF SENDUNG ================= */
const tv={
  MX:200,MY:52,MW:600,MH:450,
  TASKS:[['MITZIEHER','GEPARD IM LINKEN DRITTEL HALTEN',2.0],['TOTALE','GANZE HERDE INS BILD',1.0],['TELE','GEPARD FORMATFÜLLEND',3.4]],
  init(){
    [this.pano,this.p]=mk(1600,420);[this.wv,this.w]=mk(1600,420);[this.bg,this.b]=mk(W,H);
    const p=this.p,r=rng(3);
    const bands=['#e57f45','#ea9050','#efa15b','#f3b366','#f6c574','#f8d488','#f9e0a2'];
    bands.forEach((col,i)=>{const y=i*42;R(p,0,y,1600,42,col);if(i>0)for(let x=0;x<1600;x+=4)R(p,x+((x/4)%2?2:0),y,2,2,bands[i-1]);});
    disc(p,1080,205,58,'#fbe6b0');disc(p,1080,205,48,'#fff3cf');
    for(let x=0;x<1600;x+=2){const h1=242+14*Math.sin(x*.005)+7*Math.sin(x*.019);R(p,x,h1,2,300-h1,'#cf8a55');}
    for(let x=0;x<1600;x+=2){const h2=266+9*Math.sin(x*.011+2)+4*Math.sin(x*.031);R(p,x,h2,2,300-h2,'#b06b43');}
    R(p,0,292,1600,128,'#c9a147');for(let y=300;y<420;y+=11)R(p,0,y,1600,2,'#bd953f');
    for(let i=0;i<1000;i++){const x=r()*1600,y=295+r()*125;R(p,x,y,2,4+r()*7,r()<.7?'#a57f31':'#dcb760');}
    const tree=(x,base,s)=>{ln(p,x,base,x+4*s,base-50*s,4,'#3a3021');ln(p,x+3*s,base-34*s,x-22*s,base-56*s,3,'#3a3021');ln(p,x+3*s,base-38*s,x+30*s,base-58*s,3,'#3a3021');
      const cx=x+4*s,cy=base-66*s,th=Math.round(16*s);for(let j=0;j<th;j+=2){const u=(j/th)*2-1,ww=62*s*Math.sqrt(Math.max(0,1-u*u));R(p,cx-ww,cy+j,2*ww,2,j<4*s?'#5e5a34':'#45452a');}};
    [[160,300,1],[520,296,.8],[900,302,1.2],[1300,298,.9],[1520,300,.7]].forEach(a=>tree(...a));
    const b=this.b;R(b,0,0,W,H,'#221d27');for(let y=44;y<H;y+=40)for(let x=0;x<W;x+=40)R(b,x+2,y+2,36,36,'#262130');
    R(b,0,0,W,44,'#141118');R(b,0,42,W,2,'#3c3a44');
    R(b,this.MX-10,this.MY-8,this.MW+20,this.MH+16,'#2b2a31');R(b,this.MX-10,this.MY-8,this.MW+20,2,'#3c3a44');
    R(b,10,52,180,500,'#1a161e');R(b,810,52,180,500,'#1a161e');R(b,200,512,600,44,'#1a161e');
    R(b,10,52,180,3,YEL);R(b,810,52,180,3,BLU);R(b,200,512,600,3,RED);
    T(b,'RAD 2 · TILT',100,62,12,YEL,'Silkscreen','center');T(b,'RAD 3 · ZOOM',900,62,12,BLU,'Silkscreen','center');
    this.st=null;
  },
  chee(w,x,y,ph){const col='#e2b04c',dk='#3b2a1a',bl='#f4d896';
    w.globalAlpha=.35;R(w,x-30,y+18,64,4,'#7a5a22');w.globalAlpha=1;
    [[-18,0],[-12,Math.PI],[16,Math.PI*.5],[22,Math.PI*1.5]].forEach(([lx,o])=>{const a=Math.sin(ph+o)*.9;ln(w,x+lx,y+4,x+lx+Math.sin(a)*13,y+4+Math.cos(a)*13,3,col);});
    const tl=y-2+Math.sin(ph)*3;ln(w,x-26,y-4,x-40,tl,3,col);ln(w,x-40,tl,x-50,y-9,3,dk);
    R(w,x-26,y-8,50,12,col);R(w,x-22,y+2,42,3,bl);
    [[-20,-6],[-12,-3],[-4,-7],[4,-4],[12,-7],[-16,0],[8,-1],[18,-4]].forEach(([sx,sy])=>R(w,x+sx,y+sy,2,2,dk));
    const hb=Math.round(Math.sin(ph*2));R(w,x+22,y-13+hb,13,10,col);R(w,x+26,y-16+hb,3,3,col);R(w,x+31,y-11+hb,2,2,dk);R(w,x+30,y-9+hb,1,5,dk);R(w,x+33,y-6+hb,3,2,bl);},
  gaz(w,x,y,ph){const col='#b8743f',wh='#f2e6cc',dk='#3a2a1e';
    [[-8,0],[-4,Math.PI],[6,Math.PI*.5],[9,Math.PI*1.5]].forEach(([lx,o])=>{const a=Math.sin(ph+o)*.8;ln(w,x+lx,y+2,x+lx+Math.sin(a)*10,y+2+Math.cos(a)*10,2,col);});
    R(w,x-12,y-6,24,8,col);R(w,x-10,y,20,2,wh);ln(w,x+10,y-4,x+15,y-13,2,col);R(w,x+14,y-16,7,4,col);ln(w,x+15,y-16,x+12,y-22,1,dk);R(w,x-14,y-6,3,3,wh);},
  dash(c,x,y,w,h,col){for(let k=0;k<w;k+=10){R(c,x+k,y,6,2,col);R(c,x+k,y+h-2,6,2,col);}for(let k=0;k<h;k+=10){R(c,x,y+k,2,6,col);R(c,x+w-2,y+k,2,6,col);}},
  draw(c,t){
    const w=this.w;w.drawImage(this.pano,0,0);
    const chX=((t*150)%2000)-200,chY=346;
    for(let g=0;g<3;g++)this.gaz(w,chX+120+g*40+Math.sin(t*2+g)*6,336+g*7,t*15+g);
    this.chee(w,chX,chY,t*16);
    for(let k=0;k<4;k++){const bx=(t*40+k*300)%1700-50,by=80+k*22+Math.sin(t*2+k)*4,f=Math.sin(t*8+k)>0?3:-2;ln(w,bx-6,by-f,bx,by,2,'#3a2a2a');ln(w,bx,by,bx+6,by-f,2,'#3a2a2a');}
    const ti=Math.floor(t/6)%3,tp=(t%6)/6,task=this.TASKS[ti],zt=task[2];
    if(!this.st)this.st={z:zt,px:chX,py:300,vp:0,vt:0,vz:0,rp:94,rt:90,rz:88};
    const S=this.st;
    const ez=ti===2?.5*Math.sin(t*1.3):0;
    const nz=lerp(S.z,zt+ez*.3,.03);S.vz=nz-S.z;S.z=nz;
    const cw=480/S.z,chh=cw*.75;
    const errP=ti===2?cw*.42*Math.sin(t*1.1):cw*.05*Math.sin(t*.9),errT=ti===2?chh*.12*Math.sin(t*.8):chh*.04*Math.sin(t*.7);
    const tgx=chX+cw*.17+errP,tgy=chY-chh*.12+errT;
    const npx=lerp(S.px,tgx,.12),npy=lerp(S.py,tgy,.1);
    const vp=npx-S.px,vt=npy-S.py;const jerkP=Math.abs(vp-S.vp),jerkT=Math.abs(vt-S.vt);S.vp=vp;S.vt=vt;S.px=npx;S.py=npy;
    S.rp=lerp(S.rp,clamp(100-jerkP*40,40,99),.02);S.rt=lerp(S.rt,clamp(100-jerkT*60,40,99),.02);S.rz=lerp(S.rz,clamp(100-Math.abs(S.z-zt)*30,40,99),.02);
    const cx=clamp(S.px-cw/2,0,1600-cw),cy=clamp(S.py-chh/2,0,420-chh);
    c.drawImage(this.bg,0,0);
    const MX=this.MX,MY=this.MY,MW=this.MW,MH=this.MH,sc=MW/cw;
    c.imageSmoothingEnabled=false;c.drawImage(this.wv,cx,cy,cw,chh,MX,MY,MW,MH);
    // target frame vs subject
    const tsw=90*MW/(480/zt),tsh=40*MW/(480/zt),gx=MX+MW*.33-tsw/2,gy=MY+MH*.62-tsh/2;
    const bx0=MX+(chX-50-cx)*sc,by0=MY+(chY-22-cy)*sc,bw=90*sc,bh=40*sc;
    const ok=Math.abs((bx0+bw/2)-(gx+tsw/2))<tsw*.35&&Math.abs((by0+bh/2)-(gy+tsh/2))<tsh*.6&&Math.abs(bw-tsw)<tsw*.4;
    this.dash(c,gx,gy,tsw,tsh,ok?'#7fd17f':'#ffffffaa');
    c.globalAlpha=.2;R(c,MX+MW/3,MY,1,MH,'#ffffff');R(c,MX+2*MW/3,MY,1,MH,'#ffffff');R(c,MX,MY+MH/3,MW,1,'#ffffff');R(c,MX,MY+2*MH/3,MW,1,'#ffffff');c.globalAlpha=1;
    const outside=bx0+bw<MX+20||bx0>MX+MW-20;
    if(!ok){R(c,MX+MW-170,MY+14,156,20,outside?'#e84a3c':'#3a2f22');T(c,outside?'MOTIV VERLOREN':'BILD KORRIGIEREN',MX+MW-92,MY+19,10,'#ffffff','Silkscreen','center');}
    R(c,MX+14,MY+14,70,18,'#e84a3c');T(c,'ON AIR',MX+49,MY+18,10,'#ffffff','Silkscreen','center');
    R(c,MX+20,MY+MH-76,300,28,'#1d2b6e');T(c,'TIERDOKU LIVE',MX+30,MY+MH-69,16,'#ffffff');R(c,MX+20,MY+MH-48,236,20,'#f2c230');T(c,'SAVANNE · GEPARD AUF DER JAGD',MX+26,MY+MH-43,10,'#1d2b6e');
    for(let y=MY;y<MY+MH;y+=3)R(c,MX,y,MW,1,'rgba(0,0,0,.15)');
    const rr=16,bz='#2b2a31';for(let j=0;j<rr;j++){const ww=rr-Math.round(Math.sqrt(rr*rr-(rr-j)*(rr-j)));if(ww<=0)continue;R(c,MX,MY+j,ww,1,bz);R(c,MX+MW-ww,MY+j,ww,1,bz);R(c,MX,MY+MH-1-j,ww,1,bz);R(c,MX+MW-ww,MY+MH-1-j,ww,1,bz);}
    // top bar
    T(c,'REGIE >',16,8,10,'#aaa48e');T(c,task[0],16,22,16,'#f2c230');
    const calls=['MITZIEHER AUF DEN GEPARD! BLICKRAUM NACH RECHTS.','AUFZIEHEN, TOTALE! DIE GANZE HERDE.','RAN AN DEN KOPF, TELE! RUHIG BLEIBEN.'];
    const typed=calls[ti].slice(0,Math.floor((t%6)*22));T(c,typed+(Math.floor(t*3)%2?'_':''),180,15,12,'#efe6cf');
    R(c,180,34,420,4,'#2b2a31');R(c,180,34,Math.round(420*(1-tp)),4,tp>.75?'#e84a3c':'#f2c230');
    const q=3.2+(S.rp+S.rt+S.rz)/300*1.6+(ok?.2:-.3);T(c,'QUOTE',W-120,8,10,'#aaa48e');T(c,dec(q,1)+' MIO',W-16,20,16,'#efe6cf','Silkscreen','right');
    R(c,W-136,10,10,10,Math.floor(t*2)%2?'#e84a3c':'#5a1e19');
    // pan strip (bottom)
    const panDeg=(cx+cw/2)*.06-48;
    R(c,212,522,40,26,'#2b2a31');crank(c,232,535,panDeg*.6,RED);T(c,'RAD 1 · PAN',262,520,10,RED);
    const rx0=262,rw=380;R(c,rx0,534,rw,16,'#0f0d12');
    for(let d=Math.floor(panDeg)-20;d<=panDeg+20;d++){const x=rx0+rw/2+(d-panDeg)*9;if(x<rx0||x>rx0+rw)continue;R(c,x,d%5?542:536,1,d%5?6:12,'#8c8494');if(d%10===0)T(c,d+'°',x+3,535,8,'#aaa48e');}
    R(c,rx0+rw/2-1,532,3,20,RED);
    T(c,'RUHE',712,520,10,'#aaa48e');T(c,Math.round(S.rp)+'%',790,534,14,S.rp<70?'#e84a3c':'#efe6cf','Silkscreen','right');
    // tilt column (left)
    const tiltDeg=-(cy+chh/2-260)*.06;
    crank(c,100,96,tiltDeg*3,YEL);R(c,70,118,60,330,'#0f0d12');
    for(let d=Math.floor(tiltDeg)-15;d<=tiltDeg+15;d++){const y=283-(d-tiltDeg)*10;if(y<120||y>446)continue;R(c,d%5?96:88,y,d%5?8:16,1,'#8c8494');if(d%5===0)T(c,(d>0?'+':'')+d+'°',36,y-4,8,'#aaa48e');}
    R(c,68,282,64,3,YEL);
    T(c,'RUHE',100,466,10,'#aaa48e','Silkscreen','center');T(c,Math.round(S.rt)+'%',100,482,14,S.rt<70?'#e84a3c':'#efe6cf','Silkscreen','center');
    // zoom column (right)
    const mm=z=>Math.round(10+(z-1)*30);
    crank(c,900,96,S.z*6,BLU);R(c,870,118,60,330,'#0f0d12');
    const zy=z=>446-(z-1)/3*322;
    for(let z=1;z<=4.01;z+=.25){const y=zy(z);R(c,z%1?896:888,y,z%1?8:16,1,'#8c8494');if(z%1===0)T(c,mm(z)+' MM',934,y-4,8,'#aaa48e');}
    R(c,872,zy(zt)-6,56,12,'#3c8ce844');R(c,868,zy(S.z)-1,64,3,BLU);T(c,'ZIEL',838,zy(zt)-4,8,BLU);
    T(c,'TIMING',900,466,10,'#aaa48e','Silkscreen','center');T(c,Math.round(S.rz)+'%',900,482,14,S.rz<70?'#e84a3c':'#efe6cf','Silkscreen','center');
    T(c,mm(S.z)+' MM',900,510,12,'#efe6cf','Silkscreen','center');
  }
};

/* ================= 4 BAUSTELLENBALLETT ================= */
const PALLET=[
"wwwwwwwwwwwwwww",
"wbbbbmbbbbmbbbw",
"wbbbbmbbbbmbbbw",
"wmmmmmmmmmmmmmw",
"wbbmbbbbmbbbbbw",
"wbbmbbbbmbbbbbw",
"wmmmmmmmmmmmmmw",
"wbbbbmbbbbmbbbw",
"wbbbbmbbbbmbbbw",
"wwwwwwwwwwwwwww",
];
const PPAL={w:'#9c6b3c',b:'#b4442f',m:'#d9b39a'};
const WORKER=['.hh.','hhhh','vvvv','.vv.'];
const SH='#3c1f4a';
const crane={
  BX:420,BY:300,PICK:[255,506],DROP:[740,212],
  init(){
    [this.bg,this.b]=mk(W,H);const b=this.b,r=rng(9);const [sv,s]=mk(W,H);[this.dsv,this.ds]=mk(W,H);
    R(b,0,0,W,H,'#b5763f');
    for(let i=0;i<3200;i++)R(b,r()*W,r()*460,2,2,['#a66a39','#c4874f','#9c6236'][Math.floor(r()*3)]);
    for(let x=0;x<W;x+=6){R(b,x,404,4,3,'#a0653a');R(b,x,426,4,3,'#a0653a');}
    R(b,0,470,W,92,'#4f4a55');for(let x=10;x<W;x+=60)R(b,x,514,30,4,'#d8d2c4');
    R(b,0,462,W,3,'#8b8f96');for(let x=4;x<W;x+=24)if(x<120||x>330)R(b,x,456,3,12,'#6d7178');
    // lager (gravel)
    R(b,40,110,250,250,'#9b8f80');for(let i=0;i<1400;i++)R(b,40+r()*248,110+r()*248,2,2,['#8c8173','#aaa092','#7f7466'][Math.floor(r()*3)]);
    [[60,130],[170,130],[60,240],[170,240]].forEach(([x,y],k)=>{for(let xx=x;xx<x+100;xx+=10){R(b,xx,y,6,2,'#f4f1ea');R(b,xx,y+96,6,2,'#f4f1ea');}for(let yy=y;yy<y+98;yy+=10){R(b,x,yy,2,6,'#f4f1ea');R(b,x+98,yy,2,6,'#f4f1ea');}T(b,String(k+1),x+6,y+6,12,'#f4f1ea');});
    // slab
    R(b,560,90,380,280,'#a29c94');
    for(let x=560;x<940;x+=40)R(b,x,90,1,280,'#938d86');for(let y=90;y<370;y+=40)R(b,560,y,380,1,'#938d86');
    for(let x=566;x<660;x+=8)R(b,x,96,1,268,'#8a4b2c');for(let y=96;y<364;y+=8)R(b,566,y,94,1,'#8a4b2c');
    ln(s,this.BX,this.BY,this.BX+380,this.BY+96,24,SH);
    const cols=[[690,130],[690,300],[860,300]];cols.forEach(([x,y])=>R(s,x+14,y+3,44,11,SH));
    R(s,810,98,140,14,SH);R(s,940,98,24,200,SH);R(s,810,98,24,90,SH);
    R(s,72,148,82,24,SH);R(s,72,262,40,34,SH);R(s,176,486,190,46,SH);R(s,36,480,90,46,SH);
    b.globalAlpha=.42;b.drawImage(sv,0,0);b.globalAlpha=1;
    cols.forEach(([x,y])=>{R(b,x,y,14,14,'#7f7973');R(b,x,y,14,2,'#b4aea6');});
    R(b,800,90,140,10,'#cdc6bb');R(b,930,90,10,200,'#cdc6bb');R(b,800,90,10,90,'#cdc6bb');R(b,800,90,140,2,'#e6e0d6');
    // beam bearings + ghost beam
    R(b,918,140,12,14,'#5f6872');R(b,918,262,12,14,'#5f6872');for(let y=154;y<262;y+=10)R(b,921,y,6,5,'#f2c230');T(b,'TRÄGER',900,196,10,'#3b3324','Silkscreen','right');
    // lager contents
    for(let k=0;k<2;k++){R(b,66-k*2,142-k*3,84,22,'#bdb7ad');R(b,66-k*2,142-k*3,84,2,'#dcd6cc');R(b,66-k*2,162-k*3,84,2,'#8f8981');}T(b,'2',130,170,12,'#1f1a1f');
    for(let k=0;k<3;k++)spr(b,PALLET,PPAL,72-k*2,256-k*3,2);T(b,'3',108,284,12,'#1f1a1f');
    // drop target
    const [dx,dy]=this.DROP;for(let x=dx-30;x<dx+30;x+=8){const col=((x-dx)/8|0)%2?'#1b1b1b':'#f2c230';R(b,x,dy-22,8,4,col);R(b,x,dy+18,8,4,col);}
    for(let y=dy-22;y<dy+22;y+=8){const col=((y-dy)/8|0)%2?'#1b1b1b':'#f2c230';R(b,dx-32,y,4,8,col);R(b,dx+28,y,4,8,col);}
    // container
    R(b,30,474,90,46,'#3f6b47');R(b,36,480,78,34,'#22382a');R(b,30,474,90,3,'#5c8a63');for(let x=40;x<114;x+=12)R(b,x,484,6,4,'#6d6a70');
    // truck
    R(b,150,486,150,46,'#5b5f66');R(b,150,486,150,2,'#7a7f88');R(b,300,488,40,42,'#2f5fa8');R(b,334,492,6,34,'#a8d4f0');R(b,302,490,30,4,'#4f7fc8');
    spr(b,PALLET,PPAL,160,496,2);spr(b,PALLET,PPAL,196,496,2);
    // zone labels
    const plq=(x,y,txt)=>{const w=txt.length*8+14;R(b,x,y,w,16,'#1f1a1f');R(b,x,y,3,16,'#f2b321');T(b,txt,x+9,y+3,10,'#efe6cf');};
    plq(40,92,'LAGER');plq(560,72,'BAUSTELLE · STOCKWERK 2');plq(150,540,'ANLIEFERUNG');plq(30,540,'LEERGUT');
    this.o={x:0,y:0};this.ov={x:0,y:0};this.lt=null;this.lv=null;
    this.workers=[[600,330,40,0,.5],[760,262,0,30,.7],[880,330,30,10,.4],[360,420,80,0,.3],[420,440,30,10,.6]];
    const pol=([x,y])=>[Math.atan2(y-this.BY,x-this.BX),Math.hypot(x-this.BX,y-this.BY)];
    [this.aT,this.rT]=pol(this.PICK);[this.aZ,this.rZ]=pol(this.DROP);
  },
  pose(tt){const A=this.aT,RT=this.rT,Z=this.aZ,RZ=this.rZ,HI=78;
    if(tt<3){const u=ss(tt/3);return{a:lerp(Z,A,u),r:lerp(RZ,RT,u),h:HI,car:false,placed:false,ph:'ZUM LKW'};}
    if(tt<4)return{a:A,r:RT,h:lerp(HI,10,ss(tt-3)),car:false,placed:false,ph:'HAKEN SENKEN'};
    if(tt<4.6)return{a:A,r:RT,h:10,car:tt>4.3,placed:false,ph:'ANSCHLAGEN'};
    if(tt<5.6)return{a:A,r:RT,h:lerp(10,HI,ss(tt-4.6)),car:true,placed:false,ph:'ANHEBEN'};
    if(tt<11){const u=ss((tt-5.6)/5.4);return{a:lerp(A,Z,u),r:lerp(RT,RZ,u),h:HI,car:true,placed:false,ph:'SCHWENKEN'};}
    if(tt<12)return{a:Z,r:RZ,h:lerp(HI,18,ss(tt-11)),car:true,placed:false,ph:'ABSETZEN'};
    if(tt<12.6)return{a:Z,r:RZ,h:18,car:tt<12.3,placed:tt>=12.3,ph:'LÖSEN'};
    if(tt<13.6)return{a:Z,r:RZ,h:lerp(18,HI,ss(tt-12.6)),car:false,placed:true,ph:'HAKEN HOCH'};
    return{a:Z,r:RZ,h:HI,car:false,placed:true,ph:'NÄCHSTE LAST'};},
  draw(c,t){
    const dt=clamp(t-(this.pt??t),0,.05);this.pt=t;
    const tt=t%17,ps=this.pose(tt),bx=this.BX,by=this.BY,a=ps.a,rr=ps.r;
    const ca=Math.cos(a),sa=Math.sin(a),Tx=bx+rr*ca,Ty=by+rr*sa;
    if(dt>0&&this.lt){const vx=(Tx-this.lt.x)/dt,vy=(Ty-this.lt.y)/dt;let ax=this.lv?(vx-this.lv.x)/dt:0,ay=this.lv?(vy-this.lv.y)/dt:0;this.lv={x:vx,y:vy};
      ax=clamp(ax,-400,400)+5*Math.sin(t*1.7);ay=clamp(ay,-400,400);
      const K=3.2,C=.6;this.ov.x+=(-K*this.o.x-C*this.ov.x-ax)*dt;this.ov.y+=(-K*this.o.y-C*this.ov.y-ay)*dt;this.o.x+=this.ov.x*dt;this.o.y+=this.ov.y*dt;
      const damp=ps.h<20?.8:1;this.o.x*=damp;this.o.y*=damp;const m=Math.hypot(this.o.x,this.o.y);if(m>30){this.o.x*=30/m;this.o.y*=30/m;}}
    this.lt={x:Tx,y:Ty};
    const Lx=Tx+this.o.x,Ly=Ty+this.o.y,h=ps.h;
    const nx=-sa,ny=ca,jl=400,cj=130,P=(d,o)=>[bx+ca*d+nx*o,by+sa*d+ny*o];
    c.drawImage(this.bg,0,0);
    const ds=this.ds;ds.clearRect(0,0,W,H);
    const SO=[260,66];{const [x0,y0]=P(-cj,0),[x1,y1]=P(jl,0);ln(ds,x0+SO[0],y0+SO[1],x1+SO[0],y1+SO[1],8,SH);}
    if(ps.car)R(ds,Lx-15+h*1.2,Ly-10+h*.3,30,20,SH);
    const wp=this.workers.map(([x0,y0,ax,ay,sp],i)=>[x0+ax*Math.sin(t*sp+i),y0+ay*Math.cos(t*sp+i)]);
    wp.forEach(([x,y])=>R(ds,x+4,y+2,8,8,SH));
    c.globalAlpha=.42;c.drawImage(this.dsv,0,0);c.globalAlpha=1;
    // truck pallet (picked one) and target stack
    if(!ps.car&&!ps.placed)spr(c,PALLET,PPAL,this.PICK[0]-15,this.PICK[1]-10,2);
    const [dx,dy]=this.DROP;spr(c,PALLET,PPAL,dx-15,dy-10,2);if(ps.placed)spr(c,PALLET,PPAL,dx-17,dy-13,2);
    R(c,dx+36,dy-8,64,16,'#1f1a1f');T(c,'STAPEL '+(ps.placed?2:1)+'/3',dx+40,dy-5,10,'#efe6cf');
    wp.forEach(([x,y],i)=>spr(c,WORKER,{h:i%2?'#f4f6fb':'#f2c230',v:'#e86a2a'},x-4,y-4,2));
    if(ps.car){const sc=h>40?2:2;spr(c,PALLET,PPAL,Lx-15,Ly-10-Math.round(h*.05),sc);R(c,Lx-1,Ly-11-Math.round(h*.05),3,3,'#f2c230');}
    else{disc(c,Lx,Ly,3,'#2a2224');R(c,Lx-1,Ly+2,3,3,'#8a8a8a');}
    ln(c,Tx,Ty,Lx,Ly-(ps.car?10:0),1,'#2a2224');
    for(const o of[-6,6]){const [x0,y0]=P(-cj,o),[x1,y1]=P(0,o);ln(c,x0,y0,x1,y1,3,'#d99a1c');}
    for(let d=-cj;d<0;d+=10){const [x0,y0]=P(d,-6),[x1,y1]=P(d,6);ln(c,x0,y0,x1,y1,2,'#b47c12');}
    rspr(c,['gggg','gggg','gggg'],{g:'#8c8a86'},...P(-cj+16,0),a,6);
    for(const o of[-5,5]){const [x0,y0]=P(0,o),[x1,y1]=P(jl,o);ln(c,x0,y0,x1,y1,2,'#f2b321');}
    for(let d=0;d<jl;d+=14){const [x0,y0]=P(d,-5),[x1,y1]=P(d+7,5),[x2,y2]=P(d+14,-5);ln(c,x0,y0,x1,y1,2,'#d99a1c');ln(c,x1,y1,x2,y2,2,'#d99a1c');}
    rspr(c,['kkkk','kkkk'],{k:'#2b2b2b'},Tx,Ty,a,4);
    R(c,bx-17,by-17,34,34,'#f2b321');ln(c,bx-15,by-15,bx+15,by+15,2,'#a86f0e');ln(c,bx+15,by-15,bx-15,by+15,2,'#a86f0e');disc(c,bx,by,9,'#3a3a3a');
    rspr(c,['wwwwwww','wbbbbbw','wbbbbbw','wwwwwww'],{w:'#e8e4da',b:'#5fa0d0'},...P(6,16),a,3);
    c.globalAlpha=.09;R(c,0,0,W,H,'#ff6a1a');c.globalAlpha=1;
    // HUD
    R(c,16,16,196,58,'#1f1a1f');R(c,16,16,196,2,'#f2b321');R(c,16,72,196,2,'#f2b321');
    R(c,30,26,3,40,'#cfcfcf');for(let k=0;k<5;k++)R(c,33+k*10,30+Math.round(Math.sin(t*4+k)*k*.6),10,8-k,k%2?'#f4f6fb':'#e84a3c');
    T(c,'WIND 4 M/S',94,28,12,'#efe6cf');T(c,ps.ph,94,48,10,'#f2b321');
    const bp=[['TRÄGER','2/2',1],['DECKENPLATTEN','4/4',1],['ZIEGEL',(ps.placed?2:1)+'/3',0],['WANDSTEINE','0/6',-1]];
    R(c,W-236,16,220,112,'#1f1a1f');R(c,W-236,16,220,2,'#f2b321');R(c,W-236,126,220,2,'#f2b321');T(c,'BAUPLAN · STOCKWERK 2',W-226,24,10,'#f2b321');
    bp.forEach(([n,v,s],k)=>{const y=44+k*20,col=s>0?'#7f9a7f':s===0?'#efe6cf':'#7a737a';if(s===0)R(c,W-232,y-3,212,18,'#3a2f22');T(c,(s===0?'> ':'  ')+n,W-226,y,10,col);T(c,v,W-26,y,10,col,'Silkscreen','right');if(s>0)R(c,W-210,y+5,90,1,col);});
    R(c,954,150,28,280,'#1f1a1f');T(c,'HAKEN',968,136,10,'#efe6cf','Silkscreen','center');
    for(let y=160;y<430;y+=27)R(c,958,y,8,2,'#6d6a70');const my=420-(h/80)*260;R(c,956,my,24,5,'#f2b321');
    const m=Math.hypot(this.o.x,this.o.y)*.05;
    R(c,380,482,200,52,'#2a2630');T(c,'LKW 2 · NOCH 2 LASTEN',388,488,10,'#efe6cf');R(c,388,504,120,6,'#1f1a1f');R(c,388,504,Math.round(120*(1-(t%60)/60)),6,'#f2b321');T(c,'PENDEL '+dec(m,2)+' M',388,516,10,'#aaa48e');
    if(Math.floor(t*3)%2)R(c,318,486,6,6,'#f2a21c');
  }
};

/* ================= 4A HAFEN VON OBEN ================= */
const CONT_COLS=[['#c8382c','#9a2a20'],['#2f6fb8','#22528a'],['#e8b32a','#b8891a'],['#3f8a4c','#2c6236'],['#e8e4da','#b8b4aa'],['#e07a2a','#b05a1a'],['#7a4fa0','#5a3a7a']];
const CONT_HI=['#e86a5c','#5a92d4','#f8d25a','#62aa6e','#f8f6f0','#f49a4a','#9a72c0'];
function cont(c,x,y,ci,w=40,h=16){const [a,d]=CONT_COLS[ci%CONT_COLS.length],hi=CONT_HI[ci%CONT_HI.length];x=Math.round(x);y=Math.round(y);R(c,x,y,w,h,d);R(c,x+1,y+1,w-2,h-2,a);for(let k=x+3;k<x+w-3;k+=4){R(c,k,y+2,1,h-4,hi);R(c,k+2,y+2,1,h-4,d);}/* Trapezblech: heller Grat, dunkle Flanke */R(c,x,y,3,3,'#2a2a2a');R(c,x+w-3,y,3,3,'#2a2a2a');R(c,x,y+h-3,3,3,'#2a2a2a');R(c,x+w-3,y+h-3,3,3,'#2a2a2a');}
const port={
  // Hafenkran: Brücke fährt am Kai = Bay (Spalte), Katze übers Schiff = Reihe, Hubwerk = Höhe ergibt sich aus der Stapelreihenfolge.
  // Vier Containerfarben, der Bay-Plan zeigt den Querschnitt der Bay unter der Brücke. Falsche Farbe lässt sich nicht absetzen.
  BX0:212,DY0:100,NB:8,CW:56,RH:24,
  init(){
    [this.bg,this.b]=mk(W,H);[this.dsv,this.ds]=mk(W,H);const b=this.b,r=rng(17);
    R(b,0,0,W,300,'#0e2036');for(let i=0;i<900;i++)R(b,r()*W,r()*296,4+r()*12,1,r()<.5?'#16304e':'#0a1828');
    const hull=(inset,col)=>{for(let y=70+inset;y<=230-inset;y++){const d=Math.abs(y-150)/(80-inset),xe=this.BX0+this.NB*this.CW+96-inset-80*d*d,xs=110+inset;R(b,xs,y,xe-xs,1,col);}};
    hull(0,'#6a1f1c');hull(5,'#3d434c');
    for(let i=0;i<=this.NB;i++)R(b,this.BX0+i*this.CW-1,this.DY0,2,4*this.RH,'#2a2f36');for(let j=0;j<=4;j++)R(b,this.BX0,this.DY0+j*this.RH-1,this.NB*this.CW,2,'#2a2f36');
    // Deckshaus: Brückennock, Fensterband, Schornstein mit Reedereistreifen, Radar
    R(b,116,86,66,124,'#2a2f36');R(b,118,88,62,120,'#d9d6cf');R(b,118,88,62,3,'#f4f1ea');R(b,118,205,62,3,'#b8b4aa');R(b,110,98,8,100,'#c9c6bb');R(b,110,98,8,2,'#f4f1ea');
    for(let y=98;y<198;y+=12){R(b,124,y,50,6,'#1e2a38');for(let x=126;x<172;x+=8)R(b,x,y+1,5,4,(x+y)%3?'#ffd77a':'#ffe9b0');}
    R(b,100,120,10,56,'#1e2a38');R(b,101,122,8,52,'#5a8ab8');R(b,101,122,8,2,'#9ac4e8');
    R(b,152,130,22,40,'#2a2a2a');R(b,154,132,18,36,'#3a3a3a');R(b,154,142,18,6,'#c8382c');R(b,154,150,18,3,'#f4f1ea');R(b,157,134,12,4,'#1a1a1a');
    R(b,128,142,16,16,'#b8b4aa');ln(b,130,150,142,150,2,'#3a3f46');disc(b,136,150,2,'#e8e4da');
    T(b,'MS KURBELHAVEN',this.BX0+this.NB*this.CW/2,214,10,'#c9c6bb','Silkscreen','center');T(b,'BB',184,96,8,'#8a8f98','Silkscreen','right');T(b,'STB',184,186,8,'#8a8f98','Silkscreen','right');
    for(let i=0;i<this.NB;i++)T(b,String(i+1).padStart(2,'0'),this.BX0+i*this.CW+22,this.DY0-12,8,'#6a7280','Silkscreen','center');
    R(b,0,300,W,262,'#55575c');for(let x=0;x<W;x+=80)R(b,x,300,1,262,'#4a4c51');for(let y=340;y<H;y+=60)R(b,0,y,W,1,'#4a4c51');
    R(b,0,296,W,5,'#d8c25a');for(let x=30;x<W;x+=120)R(b,x,302,8,8,'#2a2a2a');R(b,0,318,W,3,'#2a2a2a');R(b,0,372,W,3,'#2a2a2a');
    // Lager: je Farbe ein Block
    this.YARD=[[60,0],[230,1],[400,2],[570,3]];
    this.YARD.forEach(([x0,ci])=>{for(let col=0;col<3;col++)for(let row=0;row<2;row++){if(row===0&&col===2&&ci===2)continue;cont(b,x0+col*46,388+row*22,ci,42,18);}});   // 6 je Farbe, alle in Reichweite der Katze
    b.globalAlpha=.10;[[160,380],[420,500],[700,380]].forEach(([x,y])=>disc(b,x,y,130,'#ffcf6a'));b.globalAlpha=1;
    [[160,380],[420,500],[700,380]].forEach(([x,y])=>{R(b,x-3,y-3,6,6,'#2a2a2a');disc(b,x,y,2,'#fff2c0');});
    // Bestückungstabelle: je Bay und Reihe die Farben von unten nach oben; F = schon geladen
    this.P=[];this.F0=[];const rp=rng(5);
    for(let i=0;i<this.NB;i++){this.P[i]=[];this.F0[i]=[];for(let j=0;j<4;j++){this.P[i][j]=[];this.F0[i][j]=0;}}
    for(let i=0;i<4;i++){const a=1+Math.floor(rp()*3),b2=1+Math.floor(rp()*3),c2=()=>Math.floor(rp()*4);[a,b2,b2,a].forEach((m,j)=>{this.P[i][j]=Array.from({length:m},c2);this.F0[i][j]=m;});}   // Bays 1–4 schon beladen, gespiegelt gleich hoch
    this.TB=6;this.P[6]=[[0,0,3],[1,0],[3,2,0],[1,1,2]];this.F0[6]=[2,1,1,2];   // Demo-Bay 07: Gelb gehört oben auf Reihe 4, Reihe 2 will Rot
    this.P[5]=[[2,1],[3],[0,2],[2,1,3]];this.F0[5]=[1,0,2,3];this.P[7]=[[0],[1],[2,0],[1,3,3]];this.F0[7]=[0,0,0,2];this.F0[4]=[3,2,3,3];this.P[4]=[[0,1,2],[3,3],[1,2,0],[2,2,1]];
    this.o={x:0,y:0};this.ov={x:0,y:0};this.lt=null;this.lv=null;},
  bx(i){return this.BX0+i*this.CW+22;},ry(j){return this.DY0+j*this.RH+12;},
  pose(tt){const HI=70,yx=this.YARD[2][0]+46+21,yy=388+9,WX=this.bx(this.TB),WY=this.ry(1),TX=this.bx(this.TB),TY=this.ry(3);
    if(tt<2.5){const u=ss(tt/2.5);return{x:lerp(TX,yx,u),y:lerp(TY,yy,u),h:HI,car:false,placed:false,ph:'ZUM LAGER: GELB'};}
    if(tt<3.3)return{x:yx,y:yy,h:lerp(HI,4,ss((tt-2.5)/.8)),car:false,placed:false,ph:'SPREADER SENKEN'};
    if(tt<3.8)return{x:yx,y:yy,h:4,car:tt>3.55,placed:false,ph:'VERRIEGELN'};
    if(tt<4.6)return{x:yx,y:yy,h:lerp(4,HI,ss((tt-3.8)/.8)),car:true,placed:false,ph:'ANHEBEN'};
    if(tt<8){const u=ss((tt-4.6)/3.4);return{x:lerp(yx,WX,u),y:lerp(yy,WY,u),h:HI,car:true,placed:false,ph:'ÜBERS SCHIFF · BAY 07'};}
    if(tt<9.8)return{x:WX,y:WY,h:lerp(HI,48,ss((tt-8)/.6)),car:true,placed:false,wrong:tt>8.4,ph:'FALSCHE FARBE · PASST NICHT'};
    if(tt<11){const u=ss((tt-9.8)/1.2);return{x:WX,y:lerp(WY,TY,u),h:lerp(48,HI,u),car:true,placed:false,ph:'ANDERE REIHE'};}
    if(tt<11.8)return{x:TX,y:TY,h:lerp(HI,8,ss((tt-11)/.8)),car:true,placed:false,ph:'IN DIE ZELLE'};
    if(tt<12.3)return{x:TX,y:TY,h:8,car:tt<12.05,placed:tt>=12.05,ph:'ENTRIEGELN'};
    if(tt<13)return{x:TX,y:TY,h:lerp(8,HI,ss((tt-12.3)/.7)),car:false,placed:true,ph:'SPREADER HOCH'};
    if(tt<14)return{x:TX,y:TY,h:HI,car:false,placed:true,ph:'SCHIFF KRÄNGT NACH STB'};
    // zweiter Container: Grün, wieder auf die Steuerbordseite – das kippt das Schiff über die Grenze
    const gx=this.YARD[3][0]+92+21,gy=388+9,T2X=this.bx(7),T2Y=this.ry(3),o={placed:true,cc:3,tgt:[7,3]};
    if(tt<16.5){const u=ss((tt-14)/2.5);return{...o,x:lerp(TX,gx,u),y:lerp(TY,gy,u),h:HI,car:false,ph:'ZUM LAGER: GRÜN'};}
    if(tt<17.3)return{...o,x:gx,y:gy,h:lerp(HI,4,ss((tt-16.5)/.8)),car:false,ph:'SPREADER SENKEN'};
    if(tt<17.8)return{...o,x:gx,y:gy,h:4,car:tt>17.55,ph:'VERRIEGELN'};
    if(tt<18.6)return{...o,x:gx,y:gy,h:lerp(4,HI,ss((tt-17.8)/.8)),car:true,ph:'ANHEBEN'};
    if(tt<21.8){const u=ss((tt-18.6)/3.2);return{...o,x:lerp(gx,T2X,u),y:lerp(gy,T2Y,u),h:HI,car:true,ph:'NOCH EINER NACH STB …'};}
    if(tt<22.6)return{...o,x:T2X,y:T2Y,h:lerp(HI,8,ss((tt-21.8)/.8)),car:true,ph:'IN DIE ZELLE'};
    if(tt<23.1)return{...o,x:T2X,y:T2Y,h:8,car:tt<22.85,placed2:tt>=22.85,ph:'ENTRIEGELN'};
    if(tt<23.8)return{...o,x:T2X,y:T2Y,h:lerp(8,HI,ss((tt-23.1)/.7)),car:false,placed2:true,ph:'SPREADER HOCH'};
    return{...o,x:T2X,y:T2Y,h:HI,car:false,placed2:true,ph:tt<24.6?'KRÄNGUNG ZU GROSS!':'CONTAINER ÜBER BORD'};},
  draw(c,t){
    const dt=clamp(t-(this.pt??t),0,.05);this.pt=t;
    const tt=t%30,ps=this.pose(tt),px=ps.x,ty=ps.y,h=ps.h,CC=CONT_COLS;
    if(dt>0&&this.lt){const vx=(px-this.lt.x)/dt,vy=(ty-this.lt.y)/dt;let ax=this.lv?(vx-this.lv.x)/dt:0,ay=this.lv?(vy-this.lv.y)/dt:0;this.lv={x:vx,y:vy};
      ax=clamp(ax,-300,300)+6*Math.sin(t*1.5);ay=clamp(ay,-300,300);const K=3.4,C=.6;
      this.ov.x+=(-K*this.o.x-C*this.ov.x-ax)*dt;this.ov.y+=(-K*this.o.y-C*this.ov.y-ay)*dt;this.o.x+=this.ov.x*dt;this.o.y+=this.ov.y*dt;
      const damp=h<12?.8:1;this.o.x*=damp;this.o.y*=damp;const m=Math.hypot(this.o.x,this.o.y);if(m>24){this.o.x*=24/m;this.o.y*=24/m;}}
    this.lt={x:px,y:ty};
    const Lx=px+this.o.x,Ly=ty+this.o.y;
    // Ladezustand dieser Runde
    const F=this.F0.map(a=>a.slice());if(ps.placed)F[this.TB][3]++;if(ps.placed2)F[7][3]++;
    let mom=0;for(let i=0;i<this.NB;i++)for(let j=0;j<4;j++)mom+=(j-1.5)*F[i][j];
    const lean=ps.placed?ss(Math.min(1,(tt-12.05)/1.5)):0,lean2=ps.placed2?ss(Math.min(1,(tt-22.85)/1.8)):0,fall=clamp((tt-24.4)/2.4,0,1),
      heel=1.4+lean*2.6+lean2*4.6-fall*1.6+Math.sin(t*1.3)*.25*(1+lean2*2),wob=Math.abs(heel)>3,side=heel>0?3:0,LIM=6;
    const falls=(i,j)=>fall>0&&j>=2&&F[i][j]>=3;   // über der Grenze kippen die dritten Lagen auf der Steuerbordseite über Bord   // Vorschau: vorher leicht nach STB, der gelbe Container oben auf Reihe 4 kippt das Schiff über 3°
    // Umkippen gestaffelt: erst die äußere Reihe, Bay für Bay wie Dominosteine; jeder Container hat seinen eigenen Zeitpunkt
    const fDel=(i,j)=>(3-j)*.45+((i*7)%5)*.09,fLoc=(i,j)=>clamp((tt-24.4-fDel(i,j))/1.25,0,1);
    let shake=0;if(fall>0)for(let i=0;i<this.NB;i++)for(let j=2;j<4;j++)if(falls(i,j)){const f=fLoc(i,j);if(f>.62&&f<.78)shake=Math.max(shake,1-(f-.62)/.16);}
    c.save();if(shake)c.translate(Math.round(Math.sin(t*90)*4*shake),Math.round(Math.cos(t*70)*3*shake));
    c.drawImage(this.bg,0,0);
    if(!ps.car&&tt<3.55)cont(c,this.YARD[2][0]+92,388,2,42,18);if(tt>17.55)R(c,this.YARD[3][0]+92,388,42,18,'#55575c');
    // Schiff von oben: oberster Container je Zelle, höhere Stapel heller, mit längerem Schatten und Lagenzahl
    const flying=[];
    for(let i=0;i<this.NB;i++)for(let j=0;j<4;j++){let n=F[i][j];if(!n)continue;const x=this.BX0+i*this.CW+2,y=this.DY0+j*this.RH+2;if(falls(i,j)){flying.push([x,y,this.P[i][j][2],i,j]);n=2;}const col=this.P[i][j][n-1];
      const jit=wob&&n>=3&&(j===side||j===side+(side?-1:1))?Math.round(Math.sin(t*28+i)*(heel>LIM?3:1.5)):0;
      c.globalAlpha=.35;R(c,x+n*2,y+n*2,52,20,'#000000');c.globalAlpha=1;cont(c,x+jit,y,col,52,20);
      if(n>1){c.globalAlpha=.12*(n-1);R(c,x+jit,y,52,20,'#ffffff');c.globalAlpha=1;}
      R(c,x+jit+43,y+6,8,9,'#14161a');T(c,String(n),x+jit+47,y+6,8,'#efe6cf','Silkscreen','center');}
    // Container über Bord: kippeln, kippen weg, rutschen drehend über die Bordwand, schlagen ins Hafenbecken, treiben kurz und versinken
    flying.forEach(([x,y,col,i,j])=>{const f=fLoc(i,j),dir=((i*13+j)%3)-1||1,cx0=x+26,cy0=y+10;
      if(f<=0){const w=Math.round(Math.sin(t*40+i)*3);cont(c,x+w,y,col,52,20);return;}
      let cx,cy,ang,sc=1,al=1;
      if(f<.15){const u=f/.15;cx=cx0+Math.sin(t*40+i)*3*(1-u);cy=cy0+u*4;ang=dir*u*.25;sc=1+u*.08;}   // kippelt, hebt auf einer Seite ab
      else if(f<.62){const u=(f-.15)/.47,uu=u*u;cx=cx0+dir*uu*14;cy=lerp(cy0+4,236,uu);ang=dir*(.25+uu*1.1);sc=1.08-uu*.12;}   // rutscht immer schneller, dreht sich
      else if(f<.72){const u=(f-.62)/.1;cx=cx0+dir*14+dir*u*6;cy=lerp(236,266,u*u);ang=dir*(1.35+u*.5);sc=.96-u*.2;}   // fällt von der Bordwand ins Wasser
      else{const u=(f-.72)/.28;cx=cx0+dir*(20+u*10);cy=266+Math.sin(u*14)*2*(1-u)+u*4;ang=dir*(1.85+Math.sin(u*9)*.15*(1-u));sc=.76-u*.1;al=Math.max(0,1-u*1.15);}   // treibt, schaukelt, versinkt
      if(al>0){c.save();c.globalAlpha=f<.62?.3:0;c.translate(Math.round(cx+4),Math.round(cy+4));c.rotate(ang);R(c,-26*sc,-10*sc,52*sc,20*sc,'#000000');c.restore();
        c.save();c.globalAlpha=al;c.translate(Math.round(cx),Math.round(cy));c.rotate(ang);cont(c,-26*sc,-10*sc,col,Math.round(52*sc),Math.round(20*sc));c.restore();c.globalAlpha=1;}
      if(f>.7){const u=clamp((f-.7)/.3,0,1),sx=cx0+dir*20;   // Aufschlag: Wellenringe und Spritzer
        c.globalAlpha=Math.max(.01,1-u);ring(c,sx,268,Math.round(6+u*26),2,'#bfe4fa');ring(c,sx,268,Math.round(2+u*14),1,'#ffffff');c.globalAlpha=1;
        const tt0=(f-.7)*1.25;for(let q=0;q<10;q++){const vx=Math.cos(q*2.4+i)*(40+q*6),vy=-120-((q*37+i*11)%60),px2=sx+vx*tt0,py2=268+vy*tt0+260*tt0*tt0;if(py2<272)R(c,px2,py2,q%3?2:3,q%3?2:3,q%2?'#ffffff':'#9fd0f0');}
        if(u>.5)for(let q=0;q<3;q++){const bu=((u*2+q*.33)%1);c.globalAlpha=1-bu;R(c,sx-6+q*6,270-bu*6,2,2,'#bfe4fa');c.globalAlpha=1;}}});
    // Zielzelle (nur wenn die Farbe passt) bzw. rotes Kreuz bei falscher Farbe
    const bi=clamp(Math.floor((px-this.BX0)/this.CW),0,this.NB-1),overShip=ty<this.DY0+4*this.RH+8;
    if(ps.wrong&&Math.floor(t*6)%2){const x=this.BX0+this.TB*this.CW,y=this.DY0+this.RH,w=this.CW;R(c,x,y,w,2,'#e84a3c');R(c,x,y+22,w,2,'#e84a3c');R(c,x,y,2,24,'#e84a3c');R(c,x+w-2,y,2,24,'#e84a3c');ln(c,x+8,y+4,x+w-8,y+20,3,'#e84a3c');ln(c,x+w-8,y+4,x+8,y+20,3,'#e84a3c');}
    if(ps.car&&!ps.wrong&&Math.floor(t*3)%2){const [ti,tj]=ps.tgt||[this.TB,3],x=this.BX0+ti*this.CW,y=this.DY0+tj*this.RH;R(c,x,y,this.CW,2,'#ffe066');R(c,x,y+22,this.CW,2,'#ffe066');R(c,x,y,2,24,'#ffe066');R(c,x+this.CW-2,y,2,24,'#ffe066');}
    const ds=this.ds;ds.clearRect(0,0,W,H);R(ds,px-8+24,18+30,18,412,'#000000');if(ps.car)R(ds,Lx-20+h*.6,Ly-9+h*.9,42,18,'#000000');c.globalAlpha=.35;c.drawImage(this.dsv,0,0);c.globalAlpha=1;
    [[-34,312],[18,312],[-34,366],[18,366]].forEach(([ox,oy])=>{R(c,px+ox,oy,16,14,'#3a3a3a');R(c,px+ox+2,oy+2,12,10,'#b8891a');});
    R(c,px-30,312,6,68,'#d8a81a');R(c,px+24,312,6,68,'#d8a81a');
    const sc=1+h/260,w2=Math.round(42*sc),h2=Math.round(18*sc);
    if(ps.car)cont(c,Lx-w2/2,Ly-h2/2,ps.cc??2,w2,h2);
    else{R(c,Lx-w2/2,Ly-h2/2,w2,2,'#e8b32a');R(c,Lx-w2/2,Ly+h2/2-2,w2,2,'#e8b32a');R(c,Lx-w2/2,Ly-h2/2,2,h2,'#e8b32a');R(c,Lx+w2/2-2,Ly-h2/2,2,h2,'#e8b32a');}
    for(const gx of[-9,6])R(c,px+gx,18,3,412,'#e8b32a');for(let y=22;y<430;y+=14)ln(c,px-7,y,px+7,y+7,1,'#b8891a');
    R(c,px-24,326,48,30,'#e8b32a');R(c,px-24,326,48,3,'#ffd65a');R(c,px-18,334,36,4,'#b8891a');
    // Katze mit Laufrädern, darunter die Kranführerkabine mit Glasfront und Licht
    R(c,px-18,ty-14,36,28,'#2a2a2a');R(c,px-17,ty-13,34,26,'#c8961a');R(c,px-17,ty-13,34,2,'#f2c44a');for(const [ox,oy] of[[-18,-12],[14,-12],[-18,8],[14,8]])R(c,px+ox,ty+oy,4,4,'#3a3a3a');
    R(c,px-8,ty-6,16,12,'#3a3f46');R(c,px-6,ty-4,12,8,'#22262b');
    {const kx=px+12,ky=ty-2;R(c,kx-1,ky-9,20,20,'#1a1d22');R(c,kx,ky-8,18,18,'#e8e4da');R(c,kx,ky-8,18,2,'#ffffff');R(c,kx+2,ky-5,14,10,'#2a5a88');R(c,kx+3,ky-4,12,8,'#5a9ad0');ln(c,kx+4,ky+2,kx+9,ky-3,1,'#bfe4fa');R(c,kx+8,ky-4,1,8,'#2a5a88');
    R(c,kx+5,ky,4,4,'#3a3a3a');R(c,kx+5,ky-1,4,2,'#e0a982');R(c,kx+16,ky-8,2,2,Math.floor(t*2)%2?'#ffb03a':'#8a5a1a');c.globalAlpha=.15;disc(c,kx+9,ky+16,8,'#ffe9b0');c.globalAlpha=1;}
    // HUD oben links
    R(c,16,16,280,46,'#14161a');R(c,16,16,280,2,'#e8b32a');R(c,16,60,280,2,'#e8b32a');T(c,'CONTAINERBRÜCKE 2',26,22,12,'#e8b32a');T(c,ps.ph,26,40,10,ps.wrong?'#ff7a6a':'#efe6cf');
    R(c,W-196,16,180,46,'#14161a');R(c,W-196,16,180,2,'#e8b32a');R(c,W-196,60,180,2,'#e8b32a');T(c,'ZEIT',W-186,22,10,'#e8b32a');T(c,clock(83+tt).slice(0,7),W-26,20,16,'#efe6cf','Silkscreen','right');T(c,'STRAFE +5 S',W-26,42,8,'#ff7a6a','Silkscreen','right');T(c,'NOCH '+(ps.placed?17:18)+' CONTAINER',W-186,42,8,'#8a8f98');
    // Bay-Plan: Querschnitt der Bay unter der Brücke, kippt mit der Krängung
    const PX=760,PY=300,PW=230,PH=250;R(c,PX,PY,PW,PH,'#14161a');R(c,PX,PY,PW,2,'#e8b32a');
    T(c,'BAY-PLAN · BAY '+String(bi+1).padStart(2,'0'),PX+10,PY+8,10,'#e8b32a');T(c,'QUERSCHNITT',PX+PW-10,PY+8,8,'#8a8f98','Silkscreen','right');
    const cx=PX+PW/2,cy=PY+168;R(c,PX+2,cy+18,PW-4,PH-170-20,'#0e2036');for(let x=PX+6;x<PX+PW-6;x+=14)R(c,x,cy+18+((x/14|0)%2)*3,8,1,'#2a4a6e');
    c.save();c.translate(cx,cy+10);c.rotate(heel*Math.PI/180*2.2);
    for(let y=0;y<26;y++){const w=76-Math.round(Math.pow(y/26,2)*34);R(c,-w,y-10,w*2,1,y<3?'#8a2a24':'#6a1f1c');}R(c,-76,-12,152,3,'#3d434c');
    const plan=this.P[bi],Fb=F[bi],carry=ps.car?(ps.cc??2):-1;
    for(let j=0;j<4;j++){const colX=-68+j*34;for(let k=0;k<3;k++){const y=-34-k*22;const want=plan[j][k];if(want==null){continue;}
      const filled=k<Fb[j],jit=wob&&k===2&&filled&&(j===side||j===side+(side?-1:1))?Math.round(Math.sin(t*28+j)*(heel>LIM?3:2)):0;
      if(filled&&k===2&&falls(bi,j)){const f=fLoc(bi,j);if(f<=0){}else{if(f>=1)continue;const u=f*f,[a,d]=CC[want];c.save();c.globalAlpha=f>.75?Math.max(.01,(1-f)/.25):1;c.translate(colX+16+u*80,y+10+u*64+Math.sin(f*Math.PI)*-14);c.rotate(f*2.6);R(c,-16,-10,32,20,d);R(c,-15,-9,30,18,a);for(let q=-12;q<14;q+=4)R(c,q,-8,1,16,d);c.restore();continue;}}
      if(filled){const [a,d]=CC[want],hi=CONT_HI[want];R(c,colX+jit,y,32,20,d);R(c,colX+1+jit,y+1,30,18,a);for(let q=colX+3;q<colX+30;q+=4){R(c,q+jit,y+2,1,16,hi);R(c,q+2+jit,y+2,1,16,d);}}
      else{const [a]=CC[want],next=k===Fb[j],bl=next&&carry===want&&Math.floor(t*3)%2,bad=next&&ps.wrong&&j===1&&bi===this.TB;
        c.globalAlpha=bl?1:.75;for(let q=0;q<32;q+=4){R(c,colX+q,y,2,2,a);R(c,colX+q,y+18,2,2,a);}for(let q=0;q<20;q+=4){R(c,colX,y+q,2,2,a);R(c,colX+30,y+q,2,2,a);}c.globalAlpha=1;
        if(bl){R(c,colX+2,y+2,28,16,a);}
        if(bad&&Math.floor(t*6)%2){ln(c,colX+4,y+3,colX+28,y+17,3,'#e84a3c');ln(c,colX+28,y+3,colX+4,y+17,3,'#e84a3c');}}}}
    c.restore();
    for(let j=2;j<4;j++)if(falls(bi,j)){const f=fLoc(bi,j);if(f>.7&&f<1){const u=(f-.7)/.3,sx=Math.min(PX+PW-20,cx+40+j*14);c.globalAlpha=1-u;for(let q=0;q<8;q++){const tt0=u*.4,px2=sx+Math.cos(q*.8)*q*5*u*2,py2=cy+20-(90-q*8)*tt0+300*tt0*tt0;R(c,px2,py2,2,2,q%2?'#ffffff':'#9fd0f0');}ring(c,sx,cy+22,Math.round(4+u*16),1,'#bfe4fa');c.globalAlpha=1;}}
    T(c,'BB',PX+12,PY+26,8,'#8a8f98');T(c,'STB',PX+PW-12,PY+26,8,'#8a8f98','Silkscreen','right');
    for(let j=0;j<4;j++)T(c,'R'+(j+1),cx-52+j*34,PY+26,8,j===Math.round((ty-this.DY0-12)/this.RH)&&overShip?'#e8b32a':'#6a7280','Silkscreen','center');
    const hc=Math.abs(heel)>LIM?'#ff3a2a':Math.abs(heel)>3?'#ff6a5a':Math.abs(heel)>1.5?'#ffe066':'#7fd17f';
    T(c,'KRÄNGUNG '+dec(Math.abs(heel),1)+'° '+(heel>=0?'STB':'BB'),PX+10,PY+PH-16,10,hc);T(c,'GRENZE '+LIM+'°',PX+10,PY+PH-30,8,'#8a8f98');
    if(wob&&fall===0&&Math.floor(t*4)%2)T(c,heel>LIM?'GLEICH KIPPT ES!':'STAPEL WACKELN!',PX+PW-10,PY+PH-16,10,'#ff6a5a','Silkscreen','right');
    // Spiel verloren: Banner über dem Schiff
    if(fall>0&&tt<25){c.globalAlpha=Math.max(.01,.28-(tt-24.4)*.45);R(c,0,0,W,300,'#ff3a2a');c.globalAlpha=1;}
    if(tt>27){const u=ss(Math.min(1,(tt-27)/.4));R(c,250,120-Math.round((1-u)*30),500,84,'#14161a');R(c,250,120-Math.round((1-u)*30),500,3,'#e84a3c');R(c,250,201-Math.round((1-u)*30),500,3,'#e84a3c');
      T(c,'SPIEL VERLOREN',500,132-Math.round((1-u)*30),24,'#ff6a5a','Silkscreen','center');T(c,'KRÄNGUNG ÜBER '+LIM+'° · CONTAINER ÜBER BORD',500,170-Math.round((1-u)*30),10,'#efe6cf','Silkscreen','center');}
    // Pendel
    const m=Math.hypot(this.o.x,this.o.y)*.05;R(c,16,H-46,200,32,'#14161a');T(c,'PENDEL '+dec(m,2)+' M  ·  WIND 6',26,H-36,10,'#efe6cf');
    c.restore();
  }
};

/* ================= 4B KIRMES-GREIFAUTOMAT ================= */
const claw={
  X0:225,Z0:.1,TX:600,TZ:.5,
  WISH:{k:1,col:'#8ec8f0',face:'round',eye:'sleepy',acc:'bow',ac:'#e04060'},
  // Plüschtier: k 0 Bär, 1 Hase, 2 Ente, 3 Katze, 4 Frosch · face round/wide/tall · eye dot/big/sleepy/happy · acc bow/tie/heart
  plushRaw(c,x,y,r,S){const col=S.col,hi='rgba(255,255,255,.35)',dk='rgba(0,0,0,.22)',K='#1a1414';x=Math.round(x);y=Math.round(y);
    for(let k=0;k<4;k++){const w=Math.round(r*(1.1-k*.18));c.fillStyle='rgba(20,0,16,.32)';c.fillRect(x-w,y+Math.round(r*.78)+k,w*2,1);}
    const hy=Math.round(y-r*.55),hr=Math.round(r*.62);
    if(S.k===0){disc(c,x-r*.55,hy-r*.45,Math.round(r*.28),col);disc(c,x+r*.55,hy-r*.45,Math.round(r*.28),col);disc(c,x-r*.55,hy-r*.45,Math.round(r*.13),dk);disc(c,x+r*.55,hy-r*.45,Math.round(r*.13),dk);}
    if(S.k===1){R(c,x-r*.5,hy-r*1.5,r*.24,r*1.0,col);R(c,x+r*.26,hy-r*1.5,r*.24,r*1.0,col);R(c,x-r*.44,hy-r*1.4,r*.1,r*.75,dk);R(c,x+r*.32,hy-r*1.4,r*.1,r*.75,dk);}
    if(S.k===3){for(let j=0;j<Math.round(r*.5);j++){const w=Math.max(1,Math.round(j*.55));R(c,x-r*.55-w/2+j*.2,hy-r*.95+j,w,1,col);R(c,x+r*.55-w/2-j*.2,hy-r*.95+j,w,1,col);}}
    if(S.k===4){disc(c,x-r*.3,hy-r*.5,Math.round(r*.24),col);disc(c,x+r*.3,hy-r*.5,Math.round(r*.24),col);}
    disc(c,x,y,r,col);
    if(S.face==='wide'){disc(c,x-r*.2,hy,Math.round(hr*.9),col);disc(c,x+r*.2,hy,Math.round(hr*.9),col);}
    else if(S.face==='tall'){disc(c,x,hy-r*.12,hr,col);disc(c,x,hy+r*.08,Math.round(hr*.9),col);}
    else disc(c,x,hy,hr,col);
    disc(c,x-r*.25,hy-r*.25,Math.round(r*.18),hi);disc(c,x-r*.35,y,Math.round(r*.32),hi);
    if(S.k===2){R(c,x-1,hy-hr-4,2,5,col);R(c,x+1,hy-hr-6,2,6,col);}
    const ex=Math.round(r*.24),ey=Math.round(S.k===4?hy-r*.5:hy-r*.08);
    for(const sd of[-1,1]){const px=x+sd*ex;
      if(S.eye==='big'){disc(c,px,ey,Math.max(3,Math.round(r*.15)),'#ffffff');R(c,px-1,ey-1,3,3,K);}
      else if(S.eye==='sleepy'){R(c,px-3,ey,6,2,K);R(c,px+(sd>0?2:-4),ey+2,2,1,K);}
      else if(S.eye==='happy'){R(c,px-3,ey,2,2,K);R(c,px-1,ey-2,2,2,K);R(c,px+1,ey,2,2,K);}
      else R(c,px-1,ey-1,3,3,K);}
    if(S.k===2)R(c,x-r*.18,hy+r*.12,r*.36,r*.18,'#f08a2a');
    else if(S.k===4)R(c,x-r*.25,hy+r*.18,r*.5,2,'#2a4a2a');
    else{disc(c,x,hy+r*.14,Math.max(2,Math.round(r*.1)),'#f4b8c8');if(S.k===3){R(c,x-r*.55,hy+r*.12,r*.3,1,K);R(c,x+r*.25,hy+r*.12,r*.3,1,K);}}
    if(S.acc==='bow'){const bx=x+Math.round(r*(S.k===1?.1:.38)),by=Math.round(hy-hr*.85);R(c,bx-7,by-3,6,7,S.ac);R(c,bx+2,by-3,6,7,S.ac);R(c,bx-1,by-1,3,4,'#7a1a30');}
    if(S.acc==='tie'){const by=Math.round(y-r*.12);R(c,x-7,by-3,6,6,S.ac);R(c,x+2,by-3,6,6,S.ac);R(c,x-1,by-1,3,3,'#2a1a2a');}
    if(S.acc==='heart'){const by=Math.round(y+r*.2);R(c,x-4,by,3,3,S.ac);R(c,x+1,by,3,3,S.ac);R(c,x-3,by+3,6,2,S.ac);R(c,x-1,by+5,2,1,S.ac);}},
  plush(c,x,y,r,S){r=Math.round(r);const key=JSON.stringify(S)+r;this.cache=this.cache||{};let e=this.cache[key];
    if(!e){const sz=r*5;const [cv,cc]=mk(sz,sz);this.plushRaw(cc,sz/2,sz*.62,r,S);e=this.cache[key]=[cv,sz/2,Math.round(sz*.62)];}
    c.drawImage(e[0],Math.round(x-e[1]),Math.round(y-e[2]));},
  py(d){return 500-d*80;},pr(d){return 24*(1-.22*d);},
  init(){
    [this.bg,this.b]=mk(W,H);const b=this.b,r=rng(8);
    R(b,0,0,W,H,'#1c0f2a');for(let i=0;i<300;i++)R(b,r()*W,r()*H,2,2,'#26143a');
    R(b,130,62,740,478,'#2a2a34');R(b,134,66,732,470,'#c9c6d6');R(b,138,70,724,462,'#8a879a');R(b,144,76,712,450,'#2a2a34');
    ['#6a2460','#7a2a6c','#8a3078','#9a3686','#aa3c94','#ba42a2','#c848ae','#d44eb8'].forEach((col,i)=>R(b,150,82+i*45,700,45,col));
    for(let i=0;i<46;i++){const x=160+r()*680,y=90+r()*240;R(b,x,y,2,6,'#ffd6f0');R(b,x-2,y+2,6,2,'#ffd6f0');}
    R(b,150,400,700,120,'#4a1844');for(let y=400;y<520;y+=8)R(b,150,y,700,1,'#521c4c');
    b.globalAlpha=.25;R(b,160,330,130,190,'#bfe9ff');b.globalAlpha=1;R(b,160,330,4,190,'#bfe9ff');R(b,286,330,4,190,'#bfe9ff');R(b,160,330,130,4,'#bfe9ff');
    R(b,176,540,98,18,'#3a1040');T(b,'AUSGABE',225,544,10,'#ffd6f0','Silkscreen','center');
    R(b,180,6,640,50,'#3a1040');R(b,184,10,632,42,'#16081c');
    R(b,150,94,700,8,'#9a9aa8');R(b,150,94,700,2,'#d9d9e4');
    // Stapel: Zufall plus ähnliche Lockvögel zum gewünschten Hasen
    const cols=['#e8a8c8','#8ec8f0','#f2d44a','#b8e0a0','#f0b080','#c8a8f0','#f4f1ea','#9ad0b8','#d8c0a0'];
    const faces=['round','wide','tall'],eyes=['dot','big','sleepy','happy'],accs=[null,null,'bow','tie','heart'],acs=['#e04060','#4a7ad8','#3fb08f','#f2d44a'];
    const pl=[];
    for(let i=0;i<30;i++){let S;do{S={k:Math.floor(r()*5),col:cols[Math.floor(r()*cols.length)],face:faces[Math.floor(r()*3)],eye:eyes[Math.floor(r()*4)],acc:accs[Math.floor(r()*5)],ac:acs[Math.floor(r()*4)]};}while(JSON.stringify(S)===JSON.stringify(this.WISH));
      let x,d;do{x=310+r()*530;d=r();}while(Math.abs(x-this.TX)<44&&Math.abs(d-this.TZ)<.3);pl.push({x,d,S,a:r()<.45?(r()-.5)*.7:0});}
    const W0=this.WISH;[[{...W0,acc:null},380,.2],[{...W0,col:'#e8a8c8'},720,.75],[{...W0,k:0},500,.85],[{...W0,eye:'big'},780,.3],[{...W0,ac:'#4a7ad8'},660,.15]].forEach(([S,x,d])=>pl.push({x,d,S}));
    pl.push({x:this.TX,d:this.TZ,S:W0,target:true,a:.3});
    this.pl=pl.sort((a,q)=>q.d-a.d);
    this.bulbs=[];for(let x=140;x<=860;x+=24){this.bulbs.push([x,66]);this.bulbs.push([x,536]);}for(let y=90;y<=516;y+=24){this.bulbs.push([134,y]);this.bulbs.push([866,y]);}
  },
  state(tt,win){const X0=this.X0,Z0=this.Z0,TX=this.TX,TZ=this.TZ,TOP=130,LOW=Math.round(this.py(TZ)-this.pr(TZ)*1.3-22);
    if(tt<3){const u=ss(tt/3);return{x:lerp(X0,TX,u),z:lerp(Z0,TZ,u),y:TOP,op:1,car:false,ph:'POSITION SUCHEN'};}
    if(tt<4.5)return{x:TX,z:TZ,y:lerp(TOP,LOW,ss((tt-3)/1.5)),op:1,car:false,ph:'SEIL AB'};
    if(tt<5.2)return{x:TX,z:TZ,y:LOW,op:1-ss((tt-4.5)/.7),car:tt>5,ph:'GREIFEN'};
    if(tt<6.5)return{x:TX,z:TZ,y:lerp(LOW,TOP+10,ss((tt-5.2)/1.3)),op:.25,car:true,ph:'SEIL AUF'};
    if(tt<10){const u=ss((tt-6.5)/3.5);return{x:lerp(TX,X0,u),z:lerp(TZ,Z0,u),y:TOP+10,op:.25,car:win||tt<8.2,ph:'ZUR AUSGABE'};}
    if(tt<10.8)return{x:X0,z:Z0,y:TOP+10,op:ss((tt-10)/.8),car:false,ph:win?'LOSLASSEN':'DANEBEN'};
    return{x:X0,z:Z0,y:TOP,op:1,car:false,ph:win?'GEWONNEN!':'NOCHMAL?'};},
  kid(c,t,mood){const cx=934,fy=552,sh=mood==='cry'?Math.round(Math.sin(t*18)):0,K='#1a1414',sk='#f2c8a0',hair='#6a3a1a';
    R(c,cx-20,fy-4,40,4,'rgba(0,0,0,.35)');
    R(c,cx-12,fy-12,10,8,'#3a2a2a');R(c,cx+2,fy-12,10,8,'#3a2a2a');R(c,cx-10,fy-42,7,32,sk);R(c,cx+3,fy-42,7,32,sk);
    R(c,cx-16,fy-62+sh,32,22,'#3a4a6a');
    R(c,cx-18,fy-110+sh,36,52,'#3fb08f');R(c,cx-18,fy-110+sh,36,3,'#62d0ae');R(c,cx-4,fy-92+sh,8,8,'#f2d44a');R(c,cx-6,fy-90+sh,12,4,'#f2d44a');
    const hx=cx,hy=fy-132+sh;
    disc(c,hx-22,hy-4,7,hair);disc(c,hx+22,hy-4,7,hair);R(c,hx-25,hy-2,6,3,'#e04060');R(c,hx+19,hy-2,6,3,'#e04060');
    disc(c,hx,hy,20,sk);R(c,hx-20,hy-20,40,10,hair);R(c,hx-20,hy-12,6,8,hair);R(c,hx+14,hy-12,6,8,hair);disc(c,hx,hy-16,12,hair);
    if(mood==='happy'){
      R(c,hx-11,hy-2,3,2,K);R(c,hx-9,hy-4,3,2,K);R(c,hx-7,hy-2,3,2,K);R(c,hx+5,hy-2,3,2,K);R(c,hx+7,hy-4,3,2,K);R(c,hx+9,hy-2,3,2,K);
      R(c,hx-7,hy+7,14,2,K);R(c,hx-5,hy+9,10,3,'#c0404a');disc(c,hx-13,hy+5,3,'#f0909a');disc(c,hx+13,hy+5,3,'#f0909a');
      R(c,cx-30,fy-104,12,8,sk);R(c,cx+18,fy-104,12,8,sk);this.plush(c,cx,fy-82,18,this.WISH);
      for(let k=0;k<3;k++){const u=(t*.6+k/3)%1,x=cx-20+k*20+Math.sin(t*2+k)*6,y=hy-30-u*60;c.globalAlpha=1-u;R(c,x-3,y,3,3,'#ff5ab4');R(c,x+1,y,3,3,'#ff5ab4');R(c,x-2,y+3,5,2,'#ff5ab4');R(c,x,y+5,1,1,'#ff5ab4');c.globalAlpha=1;}
      return;}
    R(c,hx-12,hy-3,7,2,K);R(c,hx-10,hy-5,3,2,K);R(c,hx+5,hy-3,7,2,K);R(c,hx+7,hy-5,3,2,K);
    R(c,hx-14,hy-8,6,2,hair);R(c,hx+8,hy-8,6,2,hair);
    const mo=mood==='cry'?4+Math.round(2*Math.abs(Math.sin(t*9))):2;R(c,hx-6,hy+6,12,mo+2,'#5a1a20');R(c,hx-4,hy+6+mo,8,2,'#e07080');
    disc(c,hx-13,hy+4,3,'#f0a0a0');disc(c,hx+13,hy+4,3,'#f0a0a0');
    if(mood==='cry'){
      for(const sd of[-1,1])for(let k=0;k<4;k++){const u=(t*1.6+k*.25+(sd>0?.12:0))%1,x=hx+sd*(10+u*10),y=hy-1+u*26;R(c,x-1,y,3,3,'#8ad8ff');R(c,x,y+3,1,1,'#8ad8ff');}
      R(c,cx-30,fy-108+sh,10,30,sk);R(c,hx-14,hy-6,8,8,sk);
      R(c,cx+20,fy-104+sh,8,30,sk);
      if(Math.floor(t*1.5)%3===0)T(c,'BUHUU!',902,fy-178,10,'#8ad8ff','Silkscreen','center');}
    else{R(c,cx-26,fy-104,8,30,sk);R(c,cx+18,fy-104,8,30,sk);}},
  bubble(c,t){const bx=934,by=232;
    [[950,368,5],[946,346,8],[940,318,11]].forEach(([x,y,r0])=>{disc(c,x,y,r0+2,'#1c0f2a');disc(c,x,y,r0,'#f4f1ea');});
    for(const [dx,dy,rr] of[[-34,-10,30],[0,-26,34],[34,-10,30],[-20,22,28],[20,22,28]])disc(c,bx+dx,by+dy,rr+3,'#1c0f2a');
    for(const [dx,dy,rr] of[[-34,-10,30],[0,-26,34],[34,-10,30],[-20,22,28],[20,22,28]])disc(c,bx+dx,by+dy,rr,'#f4f1ea');
    this.plush(c,bx,by+18+Math.round(Math.sin(t*3)*2),22,this.WISH);
    T(c,'ICH WILL',bx,by-48,8,'#7a1050','Silkscreen','center');T(c,'DEN HIER!',bx,by-38,8,'#7a1050','Silkscreen','center');},
  draw(c,t){
    const cyc=Math.floor(t/13),tt=t%13,win=cyc%2===1,s=this.state(tt,win);
    c.drawImage(this.bg,0,0);
    const sw=(tt>5.2&&tt<10)?Math.round(9*Math.sin(t*5.5)*(1-ss((tt-9)/1))):0;
    let swA=0;if(tt<3)swA=.1*Math.sin(t*5)*ss(tt/2);else if(tt<4.6)swA=.1*Math.sin(t*5)*Math.exp(-(tt-3)*1.4);
    let tw=0;if(!win&&tt>4.2&&tt<6.6){tw=.36*ss((tt-4.2)/.4);if(tt>5.2)tw*=Math.exp(-(tt-5.2)*1.6)*Math.cos((tt-5.2)*8);}else if(win&&tt>4.3&&tt<5)tw=.05*Math.sin((tt-4.3)*20)*(5-tt);
    const sc=1-.2*s.z,cx=s.x,cy=s.y,hx=Math.round(cx+sw*.5+(cy-108)*Math.sin(swA)*.5),hy=cy,ang=swA+tw+sw*.015;this.tw=tw;
    // Schatten des Greifers liegt auf dem Stapel: nur er zeigt die Tiefe
    const tgtGone=tt>=5.2;
    const pz=this.py(s.z),prz=this.pr(s.z),hgt=clamp(((pz-prz*1.3)-(hy+24*sc))/260,0,1),shW=Math.round((20+18*hgt)*sc),shA=.62-.3*hgt;
    const drawQ=(cc,q)=>{if(q.a){cc.save();cc.translate(Math.round(q.x),Math.round(this.py(q.d)));cc.rotate(q.a);this.plush(cc,0,0,this.pr(q.d),q.S);cc.restore();}else this.plush(cc,q.x,this.py(q.d),this.pr(q.d),q.S);};
    if(!this.mkv){[this.mkv,this.mkc]=mk(W,H);[this.shv,this.shc]=mk(W,H);}
    const mc=this.mkc,sh=this.shc;mc.clearRect(0,0,W,H);sh.clearRect(0,0,W,H);
    const vis=this.pl.filter(q=>!(q.target&&tgtGone));
    vis.forEach(q=>{if(Math.abs(q.d-s.z)<.24)drawQ(mc,q);});
    // Schattensäule senkrecht unter dem Greifer, nur dort sichtbar, wo Tiere sind
    for(let y=Math.round(pz-prz*2.6);y<pz+prz;y+=2){const u=(y-(pz-prz*.8))/(prz*1.9),w=Math.round(shW*Math.sqrt(Math.max(0,1-u*u*.35)));sh.fillStyle='#0a0008';sh.fillRect(Math.round(hx-w),y,w*2,2);}
    sh.globalCompositeOperation='destination-in';sh.drawImage(this.mkv,0,0);sh.globalCompositeOperation='source-over';
    // Bodenschatten (liegt hinter allen Tieren)
    c.globalAlpha=shA*.6;for(let k=-2;k<=2;k++){const w=Math.round(shW*Math.sqrt(1-(k/3)**2));R(c,hx-w,Math.round(pz+prz*.9+k*2),w*2,2,'#0a0008');}c.globalAlpha=1;
    let shDone=false;
    for(const q of vis){if(!shDone&&q.d<s.z-.06){c.globalAlpha=shA;c.drawImage(this.shv,0,0);c.globalAlpha=1;shDone=true;}drawQ(c,q);}
    if(!shDone){c.globalAlpha=shA;c.drawImage(this.shv,0,0);c.globalAlpha=1;}
    const tr=this.pr(this.TZ);
    if(!s.car&&!win&&tt>=8.2){const ft=Math.min(1,(tt-8.2)/.6),u8=ss((8.2-6.5)/3.5),slipX=lerp(this.TX,this.X0,u8),z8=lerp(this.TZ,this.Z0,u8),yy=lerp(this.y8??(s.y+42),this.py(z8),ft*ft);this.plush(c,slipX,yy,this.pr(z8),this.WISH);}
    else if(!s.car&&win&&tt>=10&&tt<10.8){const ft=Math.min(1,(tt-10)/.5);this.plush(c,this.X0,lerp(s.y+42,480,ft*ft),tr,this.WISH);}
    R(c,cx-22,88,44,18,'#d9d9e4');R(c,cx-22,88,44,3,'#ffffff');R(c,cx-6,104,12,4,'#8a879a');
    ln(c,cx,108,hx,cy-12,1,'#e8e8f0');
    c.save();c.translate(hx,hy);c.rotate(ang);c.translate(-hx,-hy);
    if(s.car){this.y8=hy+38;this.plush(c,hx+sw*.5,hy+36,tr,this.WISH);}
    R(c,hx-10*sc,hy-14*sc,20*sc,12*sc,'#c9c9d6');R(c,hx-10*sc,hy-14*sc,20*sc,2,'#ffffff');
    const op=s.op;
    for(const sd of[-1,1]){const kx=hx+sd*(8+10*op)*sc,ky=hy+12*sc,tx2=hx+sd*(4+6*op)*sc,ty2=hy+24*sc;ln(c,hx+sd*6*sc,hy-2,kx,ky,3,'#b8b8c8');ln(c,kx,ky,tx2,ty2,3,'#b8b8c8');}
    ln(c,hx,hy-2,hx,hy+16*sc,2,'#8a879a');c.restore();
    c.globalAlpha=.07;for(let k=0;k<5;k++){const x0=200+k*150;for(let y=82;y<520;y+=2)R(c,x0+(y-82)*.35,y,22,2,'#ffffff');}c.globalAlpha=1;
    this.bulbs.forEach(([x,y],k)=>disc(c,x,y,4,(k+Math.floor(t*8))%3===0?'#ffe38a':'#6a4a2a'));
    T(c,'GREIFER-GLÜCK',502,15,32,'#7a1050','Silkscreen','center');T(c,'GREIFER-GLÜCK',500,13,32,Math.floor(t*2)%4?'#ff5ab4':'#ffd6f0','Silkscreen','center');
    R(c,14,80,110,170,'#26143a');R(c,14,80,110,2,'#ff5ab4');
    T(c,'MÜNZEN',24,92,10,'#ffd6f0');T(c,String(3-cyc%3),24,108,28,'#ffe38a');T(c,'ZEIT',24,150,10,'#ffd6f0');T(c,'0:'+String(Math.max(0,30-Math.floor(tt*2))).padStart(2,'0'),24,166,20,'#efe6cf');
    T(c,'PREISE',24,206,10,'#ffd6f0');T(c,String(2+Math.floor((cyc+1)/2)),24,222,20,'#efe6cf');
    [['RAD 1','L / R',RED,s.x*.06],['RAD 2','VOR / ZURÜCK',YEL,s.z*12],['RAD 3','SEIL',BLU,s.y*.06]].forEach(([a,l,col,an],k)=>{const y=262+k*42;R(c,14,y,110,36,'#26143a');crank(c,30,y+18,an,col);T(c,a,46,y+6,10,col);T(c,l,46,y+20,8,'#efe6cf');});
    R(c,14,392,110,40,'#26143a');T(c,'KNOPF 3',22,398,10,BLU);T(c,'KLAUE ZU',22,414,8,'#efe6cf');
    const happy=win&&tt>=10.8;
    if(!happy)this.bubble(c,t);
    this.kid(c,t,happy?'happy':(!win&&tt>=8.2)||tt<3?'cry':'sad');
    R(c,300,536,400,22,'#16081c');T(c,s.ph,500,540,14,s.ph==='GEWONNEN!'?'#ffe38a':'#ffd6f0','Silkscreen','center');
    if(win&&tt>10.8&&Math.floor(t*4)%2){R(c,370,240,260,50,'#ffe38a');T(c,'GEWONNEN!',500,252,24,'#7a1050','Silkscreen','center');}
  }
};

/* ================= 4C HÖHENRAUSCH ================= */
const towr={
  FH:26,PW:140,PD:60,TOPY:360,
  init(){
    [this.sv,this.s]=mk(W,H);const s=this.s,r=rng(12);
    const bands=['#1d1b44','#252352','#2f2a5e','#3d336a','#4e3a76','#64427e','#7e4a80','#9a547c','#b86076','#d07070','#e2846c','#f09c70'];
    bands.forEach((col,i)=>{const y=Math.round(i*H/bands.length);R(s,0,y,W,Math.ceil(H/bands.length)+1,col);if(i>0)for(let x=0;x<W;x+=4)R(s,x+((x/4)%2?2:0),y,2,2,bands[i-1]);});
    for(let i=0;i<90;i++){const y=r()*220;R(s,r()*W,y,2,2,y<120?'#f4f1ea':'#bdb4d8');}
    disc(s,860,600,90,'#f7c07a');disc(s,860,600,74,'#ffd89a');
    for(let x=0;x<W;x+=6){const hh=4+Math.floor(r()*18);R(s,x,H-hh,6,hh,'#4a2f52');if(r()<.4)R(s,x+2,H-hh+2,2,2,'#ffd77a');}
    this.offs=Array.from({length:60},()=>Math.round(r()*10-5));this.lit=Array.from({length:60*12},()=>r()<.3);
  },
  box(c,cx,top,th,col,side,hi,win){const fw=this.PW*Math.abs(Math.cos(th)),sw=this.PD*Math.abs(Math.sin(th)),tot=fw+sw,left=cx-tot/2,h=this.FH-2;
    const fx=Math.sin(th)>=0?left:left+sw,sx=Math.sin(th)>=0?left+fw:left;
    R(c,fx,top,fw,h,col);R(c,sx,top,sw,h,side);R(c,left,top,tot,2,hi);
    if(win&&fw>30){for(let k=0;k<6;k++){const wx=fx+8+k*(fw-16)/6;R(c,wx,top+7,Math.max(2,(fw-16)/6-6),9,win[k]?'#ffd77a':'#3a3a5a');}}},
  draw(c,t){
    c.drawImage(this.sv,0,0);
    const cyc=Math.floor(t/8)%8,tt=t%8,base=12+cyc,placed=tt>5.2,n=base+(placed?1:0);
    const f=tt>5.4?lerp(base,base+1,ss((tt-5.4)/2.4)):base;
    const sway=(5+cyc*1.2)*Math.sin(t*1.1);
    const cl=[[120,300,1],[620,380,1.4],[380,460,.9]];cl.forEach(([x0,y0,s2],k)=>{const x=((x0-t*(12+k*6))%1200+1200)%1200-100,y=y0+(f-12)*6;[[0,0,22],[24,-8,28],[52,0,22]].forEach(([dx,dy,rr])=>disc(c,x+dx*s2,y+dy*s2,Math.round(rr*s2),k===1?'#f4c0c8':'#f8d8e0'));});
    c.globalAlpha=.25;for(let k=0;k<10+cyc*3;k++){const y=(k*53)%440+40,x=((k*197-t*(160+cyc*30))%1100+1100)%1100-50;R(c,x,y,30+cyc*4,1,'#ffffff');}c.globalAlpha=1;
    const sy=i=>this.TOPY+(f-i)*this.FH;
    for(let i=1;i<=n;i++){const y=sy(i);if(y>H||y<-30)continue;const fr=i/n,dxi=this.offs[i%60]+sway*fr*fr;const w=this.lit.slice((i%60)*6,(i%60)*6+6);
      this.box(c,500+dxi,y,0,i===n&&placed?'#ded6c8':'#cfc6b8','#9a9286','#ece6da',w);}
    const topDx=this.offs[(base+1)%60]+sway;
    const jy=40;R(c,0,jy,W,3,'#e8b32a');R(c,0,jy+12,W,3,'#e8b32a');for(let x=0;x<W;x+=16){ln(c,x,jy+1,x+8,jy+13,2,'#b8891a');ln(c,x+8,jy+13,x+16,jy+1,2,'#b8891a');}
    let tx,hy,th,car;
    if(tt<3){const u=ss(tt/3);tx=lerp(840,500+topDx,u);hy=150;th=.9*(1-u)+.15*Math.sin(t*3)*(1-u);car=true;}
    else if(tt<5){const u=ss((tt-3)/2);tx=500+topDx;hy=lerp(150,this.TOPY-this.FH,u);th=.05*Math.sin(t*4)*(1-u);car=true;}
    else if(tt<5.4){tx=500+topDx;hy=this.TOPY-this.FH;th=0;car=tt<5.2;}
    else{const u=ss((tt-5.4)/2.6);tx=lerp(500+topDx,840,u);hy=lerp(this.TOPY-this.FH-30,150,u);th=0;car=false;}
    const swing=car&&tt<5?Math.round(12*Math.sin(t*2.3)*(1-ss((tt-2)/3))):0,hx=tx+swing;
    R(c,tx-14,jy-6,28,26,'#3a3f46');ln(c,tx,jy+20,hx,hy-6,1,'#2a2224');R(c,hx-4,hy-8,8,6,'#e8b32a');
    if(car)this.box(c,hx,hy,th,'#e8dcc8','#b0a694','#fff4e0',null);
    const m=n*3;R(c,16,16,150,64,'#1d1b44');R(c,16,16,150,2,'#f09c70');T(c,'HÖHE',26,24,10,'#bdb4d8');T(c,m+' M',26,40,28,'#f4f1ea');
    R(c,16,96,42,380,'#1d1b4488');for(let i=Math.floor(f)-6;i<=f+8;i++){const y=sy(i);if(y<100||y>470)continue;R(c,40,y,14,1,'#bdb4d8');if(i%5===0)T(c,(i*3)+'',20,y-4,8,'#bdb4d8');}
    R(c,W-196,16,180,64,'#1d1b44');R(c,W-196,16,180,2,'#f09c70');T(c,'WIND '+(4+cyc)+' M/S',W-186,24,12,'#f4f1ea');T(c,'TURM SCHWANKT '+dec(Math.abs(sway)*.05,2)+' M',W-186,46,10,'#bdb4d8');
    [['RAD 1','KATZE',RED,tx*.05],['RAD 2','HUB',YEL,hy*.08],['RAD 3','DREHEN '+Math.round(th*57.3)+'°',BLU,th*6]].forEach(([a,l,col,an],k)=>{const x=W-196,y=H-150+k*44;R(c,x,y,180,38,'#1d1b44');crank(c,x+18,y+19,an,col);T(c,a,x+36,y+7,10,col);T(c,l,x+36,y+21,10,'#f4f1ea');});
    if(placed&&tt<7&&Math.floor(t*5)%2){R(c,380,250,240,40,'#f09c70');T(c,'PERFEKT! ×'+(cyc+1),500,262,16,'#1d1b44','Silkscreen','center');}
    R(c,16,H-40,260,24,'#1d1b44');T(c,'STOCKWERK '+n+'  ·  KOMBO '+(cyc+1),26,H-34,10,'#f4f1ea');
  }
};

/* ================= 5 SCHLEUSENWÄRTER ================= */
const BOAT=[
"..........f.......",
"..........f.......",
"....rrrrrrrrrr....",
"....wwbwwbwwbw....",
"....wwwwwwwwww....",
"hhhhhhhhhhhhhhhhh.",
".hhhhhhhhhhhhhhhh.",
"..ddddddddddddd...",
];
const BPAL={f:'#c23b2c',r:'#c9452f',w:'#f4f6fb',b:'#2b55a8',h:'#2d5a3a',d:'#1e3f29'};
const BPAL2={f:'#c23b2c',r:'#2b55a8',w:'#f4f6fb',b:'#1f4fa3',h:'#7a5230',d:'#5a3a20'};
const lock={
  S:[215,275,335,400],F:[270,330,390,450,500],XP:[200,420,640,860],TOP:[190,195,255,320],
  REG:[[0,200],[220,420],[440,640],[660,860],[880,1000]],
  yb(x){return 168+x*.2;},
  floorAt(x){return x<200?270:x<420?330:x<640?390:x<860?450:500;},
  brick(b,x,y,w,h){R(b,x,y,w,h,'#a8452f');let row=0;for(let yy=y;yy<y+h;yy+=6,row++){R(b,x,yy,w,1,'#d7b49a');for(let xx=x+(row%2)*5;xx<x+w;xx+=10)R(b,xx,yy,1,6,'#d7b49a');}},
  init(){
    [this.bg,this.b]=mk(W,H);const b=this.b,r=rng(21);
    ['#dce6f5','#e3ebf7','#eaf0f9','#f1f5fb','#f5f8fc'].forEach((col,i)=>R(b,0,i*60,W,60,col));
    const cloud=(x,y,s)=>{[[0,0,18],[20,-8,22],[44,0,18],[24,6,16]].forEach(([dx,dy,rr])=>disc(b,x+dx*s,y+dy*s,Math.round(rr*s),'#fbfcff'));ln(b,x-14*s,y+16*s,x+60*s,y+16*s,2,'#2b55a8');ln(b,x+4*s,y+9*s,x+34*s,y+9*s,2,'#6f8fcc');ln(b,x+12*s,y-16*s,x+30*s,y-26*s,2,'#6f8fcc');};
    cloud(270,60,1);cloud(620,40,1.2);cloud(880,96,.8);
    for(let x=0;x<W;x+=2){const y=Math.round(this.yb(x));R(b,x,y,2,H-y,'#86b86a');R(b,x,y,2,2,'#a3cc86');}
    for(let k=1;k<12;k++)for(let x=0;x<W;x+=8){const y=Math.round(this.yb(x))+k*14;R(b,x,y,6,2,'#6f9f55');}
    for(let j=0;j<86;j++){const w=Math.round(32-j*.16);R(b,110-w/2,190-j,w,1,'#3a3f55');}
    R(b,104,176,12,14,'#1f2333');R(b,107,140,6,6,'#f4f6fb');R(b,96,98,28,8,'#2a2e40');R(b,100,92,20,6,'#2a2e40');
    this.brick(b,522,250,36,26);for(let j=0;j<16;j++){const w=44-j*3;if(w>0)R(b,540-w/2,250-j,w,1,'#7a2a20');}
    R(b,528,258,8,8,'#f4f6fb');R(b,531,258,2,8,'#1f4fa3');R(b,528,261,8,2,'#1f4fa3');R(b,544,262,8,14,'#3b2a20');
    const willow=x=>{const base=Math.round(this.yb(x));R(b,x-3,base-18,6,18,'#5a4a3a');disc(b,x,base-26,12,'#5c9a4a');disc(b,x-9,base-21,8,'#5c9a4a');disc(b,x+9,base-21,8,'#5c9a4a');disc(b,x-3,base-31,5,'#86b86a');};
    [300,760,960].forEach(willow);
    this.REG.forEach(([x0,x1],i)=>{R(b,x0,this.F[i],x1-x0,H-this.F[i],'#7a5a3a');R(b,x0,this.F[i],x1-x0,6,'#a8452f');R(b,x0,this.F[i]+6,x1-x0,1,'#d7b49a');});
    for(let i=0;i<1100;i++){const x=r()*W,y=270+r()*292;if(y>this.floorAt(x)+10)R(b,x,y,3,2,r()<.5?'#6a4c30':'#8e6c48');}
    for(let k=0;k<4;k++)for(let x=0;x<W;x+=2){const y=this.floorAt(x)+24+k*22;if(y<532)R(b,x,y,2,1,'#6a4c30');}
    this.XP.forEach((xp,i)=>this.brick(b,xp,this.F[i],20,H-this.F[i]));
    for(let x=0;x<W;x+=30){R(b,x,532,30,30,'#f4f6fb');R(b,x,532,30,1,'#9fb8e0');R(b,x,532,1,30,'#9fb8e0');
      [[1,1],[25,1],[1,25],[25,25]].forEach(([dx,dy])=>R(b,x+dx,532+dy,4,4,'#1f4fa3'));R(b,x+13,545,4,4,'#1f4fa3');R(b,x+11,547,8,1,'#6f8fcc');R(b,x+15,543,1,8,'#6f8fcc');}
  },
  state(tt){const S=this.S,L=[S[0],S[1],S[2]];
    if(tt>=5)L[0]=lerp(S[0],S[1],(tt-5)/3);if(tt>=12)L[1]=lerp(S[1],S[2],(tt-12)/3);if(tt>=19)L[2]=lerp(S[2],S[3],(tt-19)/3);
    let refill=false;if(tt>=25){const u=tt-25;L[0]=lerp(S[1],S[0],u);L[1]=lerp(S[2],S[1],u);L[2]=lerp(S[3],S[2],u);refill=true;}
    const win=(a,b)=>tt<a?0:tt<a+1?tt-a:tt<b?1:tt<b+1?1-(tt-b):0;
    const o=[tt<4?1:tt<5?1-(tt-4):0,win(8,11),win(15,18),win(22,25)];
    const seg=[[0,-40],[2,120],[4,320],[9,320],[11,540],[16,540],[18,760],[23,760],[25,1080],[26,1080]];let bx=1080;
    for(let k=0;k<seg.length-1;k++)if(tt>=seg[k][0]&&tt<seg[k+1][0]){bx=lerp(seg[k][1],seg[k+1][1],(tt-seg[k][0])/(seg[k+1][0]-seg[k][0]));break;}
    let drain=-1;if(tt>=5&&tt<8)drain=0;else if(tt>=12&&tt<15)drain=1;else if(tt>=19&&tt<22)drain=2;
    const msg=tt<4?'BOOT EINFAHREN':tt<5?'TOR 1 SCHLIESSEN':tt<8?'KAMMER 1 SENKEN':tt<9?'TOR 2 ÖFFNEN':tt<12?'BOOT IN KAMMER 2':tt<15?'KAMMER 2 SENKEN':tt<19?'BOOT IN KAMMER 3':tt<22?'KAMMER 3 SENKEN':tt<25?'AUSFAHRT FREI':'KAMMERN FÜLLEN';
    return{L,o,bx,drain,refill,msg};},
  draw(c,t){
    c.drawImage(this.bg,0,0);
    const tt=t%26,st=this.state(tt),S=this.S,lv=[S[0],st.L[0],st.L[1],st.L[2],S[3]];
    const hx=110,hy=102,ba=t*.9;
    for(let k=0;k<4;k++){const an=ba+k*Math.PI/2,ex=hx+Math.cos(an)*62,ey=hy+Math.sin(an)*62;ln(c,hx,hy,ex,ey,3,'#3a2a20');
      for(let d=16;d<62;d+=7){const px=hx+Math.cos(an)*d,py=hy+Math.sin(an)*d;ln(c,px,py,px+Math.cos(an+Math.PI/2)*10,py+Math.sin(an+Math.PI/2)*10,2,'#efe6cf');}}
    disc(c,hx,hy,4,'#1f2333');
    const lvlAt=x=>x<210?lv[0]:x<430?lv[1]:x<650?lv[2]:x<870?lv[3]:lv[4];
    const wx=tt<6?-80:lerp(-60,70,(tt-6)/2);spr(c,BOAT,BPAL2,wx-27,lv[0]-18+Math.round(Math.sin(t*2+1)),3);
    spr(c,mirror(BOAT),BPAL2,960-27,S[3]-18+Math.round(Math.sin(t*2)),3);
    const bx=st.bx,bl=lvlAt(bx);spr(c,BOAT,BPAL,bx-27,bl-18+Math.round(Math.sin(t*2)),3);
    this.REG.forEach(([x0,x1],i)=>{const y=lv[i],F=this.F[i],dpt=F-y;R(c,x0,y,x1-x0,dpt,'#2f63b8');R(c,x0,y+dpt*.55,x1-x0,dpt*.45,'#2a58a8');R(c,x0,y,x1-x0,1,'#8fb0e6');
      const amp=(st.drain===i-1||(st.refill&&i>0&&i<4))?2:1;for(let x=x0;x<x1-4;x+=6){const off=Math.round(Math.sin(x*.09+t*3+i)*amp);R(c,x,y+off,4,2,'#cfe0f8');}});
    R(c,bx-27,bl+1,54,8,'rgba(47,99,184,.78)');R(c,960-27,S[3]+1,54,8,'rgba(47,99,184,.78)');R(c,wx-27,lv[0]+1,54,8,'rgba(47,99,184,.78)');
    this.XP.forEach((xp,i)=>{const o=st.o[i],top=this.TOP[i],F=this.F[i];
      if(o>.5)R(c,xp,lv[i],20,F-lv[i],'#2f63b8');
      const gw=Math.max(3,Math.round(20*(1-o)));R(c,xp,top,gw,F-top,o>.5?'#5a3a20':'#7a5230');for(let y=top+6;y<F;y+=8)R(c,xp,y,gw,1,'#5a3a20');
      R(c,xp,top+12,gw,3,'#3a3a3a');R(c,xp,F-14,gw,3,'#3a3a3a');
      const flow=(i>=1&&st.drain===i-1)||(st.refill&&i<3);
      if(flow&&o<.5){R(c,xp,F-12,20,8,'#1b2f5a');for(let k=0;k<3;k++){const fx=xp+((t*60+k*7)%20);R(c,fx,F-9,4,2,'#cfe0f8');}
        for(let k=0;k<4;k++){const sx=xp+24+((t*50+k*12)%40);R(c,sx,F-10+Math.sin(t*6+k)*3,5,2,'#cfe0f8');}}
      R(c,xp-4,top-6,28,6,'#d9d4c8');R(c,xp-4,top-6,28,1,'#ffffff');
      if(i>=1){const k=i-1,cx=xp+10,cy=top-17,act=st.drain===k||st.refill;R(c,cx-1,cy,2,11,'#3a3a3a');crank(c,cx,cy,act?t*6:0,PC[k]);T(c,'RAD '+(k+1),cx,cy-24,10,PC[k],'Silkscreen','center');}});
    const pat=clamp(1-tt/26,0,1);R(c,935,S[3]-44,50,6,'#1f4fa3');R(c,936,S[3]-43,Math.round(48*pat),4,pat>.35?'#f2c230':'#e84a3c');T(c,'GEDULD',960,S[3]-58,10,'#1f4fa3','Silkscreen','center');
    R(c,16,16,260,44,'#f4f6fb');R(c,16,16,260,2,'#1f4fa3');R(c,16,58,260,2,'#1f4fa3');T(c,'SCHLEUSENTREPPE',28,22,14,'#1f4fa3');T(c,'FRÜHLING · LEVEL 2',28,42,10,'#6f8fcc');
    R(c,W-276,16,260,44,'#f4f6fb');R(c,W-276,16,260,2,'#1f4fa3');R(c,W-276,58,260,2,'#1f4fa3');T(c,'NÄCHSTER SCHRITT',W-264,22,10,'#6f8fcc');T(c,st.msg,W-264,36,14,'#1f4fa3');
    R(c,230,538,540,20,'#f4f6fb');R(c,230,538,540,1,'#1f4fa3');
    T(c,'GESCHLEUST '+(7+Math.floor(t/26))+'    WARTEZEIT 0:42    WASSER 82 %',500,542,12,'#1f4fa3','Silkscreen','center');
  }
};

/* ================= 6 HÜRDENHELDEN ================= */
// Hürdenhelden-Läufer (wie im Spiel): Kopf des Charakters mit Stirnband, Trikot mit Startnummer
const RUNKIT=(()=>{
const SKIN=['#f0c8a0','#d9a47a','#a8744e','#7a4f30','#f4d6b8','#c08a60'],SKD=['#d0a47e','#b8845c','#86583a','#5a3820','#d8b494','#9e6c46'],HAIR=['#2a1f1a','#e8c23a','#8a4a1a','#e4e0d8','#1a1a2a','#c8582c'];
const DK=['#a8301f','#b08a10','#1f5aa8'];
// Kopf des gewählten Charakters, ohne Hut, mit Stirnband in der Spielerfarbe; die Bänder flattern nach hinten
function head(b,x,y,av,col,t,wind){const a=AV[((av%AV.length)+AV.length)%AV.length],sk=SKIN[a.sk],hr=HAIR[a.hr],P=(px,py,w,h,cl)=>R(b,x+px,y+py,w,h,cl);
  if(a.hair==='long'){P(2,7,2,9,hr);P(12,7,2,7,hr);}
  if(a.hair==='wild'){P(2,4,2,3,hr);P(5,3,2,3,hr);P(9,3,2,3,hr);P(12,4,2,3,hr);P(1,6,14,2,hr);P(1,8,2,3,hr);P(13,8,2,3,hr);}
  P(3,6,10,11,sk);P(2,10,1,3,sk);P(13,10,1,3,sk);P(3,16,10,1,SKD[a.sk]);
  if(a.hair==='short'||a.hair==='long'){P(3,5,10,3,hr);P(3,8,1,2,hr);}
  if(a.hair==='bald'){P(2,9,1,3,hr);P(13,9,1,3,hr);}
  P(2,8,12,2,col);P(3,8,10,1,'rgba(255,255,255,.35)');   // Stirnband
  const fl=Math.round(Math.sin(t*18)*1.2);P(0,9+fl,2,2,col);P(-2,10,2,2,col);P(-4,10-fl,2,1,col);
  P(6,11,2,2,'#1a1414');P(10,11,2,2,'#1a1414');P(6,11,1,1,'#ffffff');P(10,11,1,1,'#ffffff');P(8,13,2,1,SKD[a.sk]);P(7,15,3,1,'#8a3a2a');
  if(a.s==='hb'){P(6,14,5,1,hr);}if(a.s==='wal'){P(6,14,5,2,hr);}if(a.s==='voll'){P(3,13,10,4,hr);P(7,15,3,1,'#8a3a2a');}if(a.s==='spitz'){P(7,16,3,2,hr);}
  if(a.g==='round'){[5,9].forEach(gx=>{P(gx,10,4,1,'#1a1a1a');P(gx,13,4,1,'#1a1a1a');P(gx,10,1,4,'#1a1a1a');P(gx+3,10,1,4,'#1a1a1a');});}
  if(a.g==='sun'){P(5,10,3,3,'#1a1a1a');P(9,10,3,3,'#1a1a1a');P(8,11,1,1,'#1a1a1a');}
  if(a.g==='mono'){P(9,10,4,1,'#e8c23a');P(9,13,4,1,'#e8c23a');P(9,10,1,4,'#e8c23a');P(12,10,1,4,'#e8c23a');}}
// Glied: Oberteil und Unterteil, zweifarbig (Kante dunkler), Schuh mit Streifen
function limb(b,x0,y0,x1,y1,x2,y2,w,col,dk){ln(b,x0,y0,x1,y1,w,dk);ln(b,x1,y1,x2,y2,w,dk);ln(b,x0,y0-0.5,x1,y1-0.5,w-1,col);ln(b,x1,y1-0.5,x2,y2-0.5,w-1,col);}
function shoe(b,x,y,col,back){R(b,x-2,y-2,7,4,back?'#c8c8cc':'#f4f4f6');R(b,x-2,y+1,7,1,'#3a3a3a');R(b,x,y-1,3,1,col);}
function runner(b,x,y,pose,P,ph,u,t){const a=AV[((P.av%AV.length)+AV.length)%AV.length],sk=SKIN[a.sk],skd=SKD[a.sk],col=PC[P.i],dk=DK[P.i]||col,SH='#2a2c3a';
  b.globalAlpha=.35;R(b,x-12,y-1,26,3,'#5a1e14');b.globalAlpha=1;
  if(pose==='fall'){   // liegt flach auf der Bahn
    limb(b,x-6,y-5,x-16,y-4,x-26,y-4,4,sk,skd);shoe(b,x-28,y-3,col,true);limb(b,x-6,y-7,x-15,y-8,x-24,y-8,4,sk,skd);shoe(b,x-26,y-8,col);
    R(b,x-8,y-10,8,7,SH);R(b,x,y-11,14,9,col);R(b,x,y-11,14,2,dk);ln(b,x+6,y-3,x+16,y-1,3,skd);ln(b,x+4,y-9,x+12,y-16,3,sk);
    head(b,x+13,y-15,P.av,col,0,0);return;}
  if(pose==='up'){   // rappelt sich auf: ein Knie am Boden
    limb(b,x,y-12,x-10,y-3,x-18,y-3,4,sk,skd);shoe(b,x-19,y-2,col,true);limb(b,x,y-12,x+9,y-13,x+10,y-2,4,sk,skd);shoe(b,x+10,y-1,col);
    R(b,x-6,y-17,12,7,SH);R(b,x-5,y-31,12,15,col);R(b,x-5,y-31,12,2,dk);ln(b,x+3,y-28,x+11,y-16,3,sk);head(b,x-4,y-48,P.av,col,t,0);return;}
  let hipX=x,hipY=y-23;
  if(pose==='hurdle'){   // Hürdensitz: Schwungbein gestreckt nach vorn, Nachziehbein seitlich angewinkelt, Oberkörper weit vor
    const jump=Math.round(28*Math.sin(Math.PI*u)),ext=Math.sin(Math.PI*Math.min(1,u*1.35)),lean=4+9*Math.sin(Math.PI*u);hipY-=jump;
    limb(b,hipX,hipY,hipX-11,hipY+1,hipX-9-6*ext,hipY+8-5*ext,4,skd,skd);shoe(b,hipX-11-6*ext,hipY+8-5*ext,col,true);   // Nachziehbein
    ln(b,hipX+1,hipY-12,hipX-8-3*ext,hipY-4,3,skd);   // hinterer Arm
    R(b,hipX-6,hipY-5,12,7,SH);
    const sx=hipX+lean,sy=hipY-17+lean*.4;ln(b,hipX,hipY-3,sx,sy,9,dk);ln(b,hipX,hipY-4,sx,sy-1,7,col);R(b,Math.round((hipX+sx)/2)-2,Math.round((hipY+sy)/2)-4,6,5,'#f4f1ea');
    limb(b,hipX,hipY,hipX+10+3*ext,hipY-2-4*ext+6*(1-ext),hipX+18+4*ext,hipY-3-5*ext+12*(1-ext),4,sk,skd);shoe(b,hipX+19+4*ext,hipY-3-5*ext+12*(1-ext),col);   // Schwungbein
    ln(b,sx,sy+1,sx+13,sy+3+4*(1-ext),3,sk);   // vorderer Arm greift nach vorn
    head(b,sx-6,sy-18,P.av,col,t,1);return;}
  // Laufen: Beine im Wechsel, Knie hoch in der Schwungphase, Arme gegengleich
  if(pose==='stand'){   // steht an der Startlinie
    limb(b,hipX,hipY,hipX-3,hipY+11,hipX-3,y-2,4,skd,skd);shoe(b,hipX-3,y-1,col,true);ln(b,hipX+1,hipY-17,hipX-1,hipY-4,3,skd);
    R(b,hipX-6,hipY-5,12,7,SH);R(b,hipX-4,hipY-20,12,16,col);R(b,hipX-4,hipY-20,12,2,dk);R(b,hipX+6,hipY-18,2,14,dk);R(b,hipX-1,hipY-15,7,6,'#f4f1ea');T(b,String(P.i+1),hipX+1,hipY-16,8,'#2a2c3a');
    limb(b,hipX,hipY,hipX+3,hipY+11,hipX+3,y-2,4,sk,skd);shoe(b,hipX+3,y-1,col);ln(b,hipX+4,hipY-17,hipX+5,hipY-4,3,sk);head(b,hipX-4,hipY-37,P.av,col,t,0);return;}
  const leg=(o,front)=>{const s=Math.sin(ph+o),cc=Math.cos(ph+o),th=s*.85,bend=.15+1.35*Math.max(0,cc),L1=11,L2=11;
    const kx=hipX+Math.sin(th)*L1,ky=hipY+Math.cos(th)*L1,sa=th-bend,fx=kx+Math.sin(sa)*L2,fy=Math.min(y-2,ky+Math.cos(sa)*L2);
    limb(b,hipX,hipY,kx,ky,fx,fy,4,front?sk:skd,skd);shoe(b,fx,fy,col,!front);};
  const arm=(o,front)=>{const s=Math.sin(ph+o),sx=hipX+3,sy=hipY-17,ua=-s*.9,ex=sx+Math.sin(ua)*7,ey=sy+Math.cos(ua)*7,fa=ua+1.3,hx=ex+Math.sin(fa)*7,hy=ey+Math.cos(fa)*7*.6-3;
    limb(b,sx,sy,ex,ey,hx,hy,3,front?sk:skd,skd);};
  leg(Math.PI,false);arm(0,false);
  R(b,hipX-6,hipY-5,12,7,SH);R(b,hipX-6,hipY-5,12,1,'#3e4152');
  R(b,hipX-4,hipY-20,12,16,col);R(b,hipX-4,hipY-20,12,2,dk);R(b,hipX+6,hipY-18,2,14,dk);R(b,hipX-1,hipY-15,7,6,'#f4f1ea');T(b,String(P.i+1),hipX+1,hipY-16,8,'#2a2c3a');   // Trikot mit Startnummer
  leg(0,true);arm(Math.PI,true);
  head(b,hipX-4,hipY-37,P.av,col,t,0);}
return{runner,head};})();
const run={
  M:17,RX:300,BW:500,BH:85,VMAX:[8.9,8.6,8.15],DT:1/60,CYC:24,
  init(){
    [this.bf,this.bc]=mk(this.BW,this.BH);[this.cr1,this.k1]=mk(2000,112);[this.cr2,this.k2]=mk(2000,112);[this.adv,this.ad]=mk(2000,12);
    const crowd=(k,arms)=>{const rr=rng(31);R(k,0,0,2000,112,'#6b4426');for(let y=24;y<112;y+=18){R(k,0,y,2000,4,'#8a5a34');R(k,0,y+4,2000,2,'#4e301a');}
      for(let x=0;x<2000;x+=120)R(k,x,0,6,112,'#4e301a');
      const shirts=['#8e6a64','#a8996e','#6e7e98','#c4c0b6','#6e866a','#9c8266','#867a96'],skins=['#e8c4a0','#d4a47e','#a8785a','#7e5640'];
      for(let y=14;y<104;y+=18)for(let x=4;x<2000;x+=9){if(rr()<.12)continue;const up=arms&&rr()<.35;const sh=shirts[Math.floor(rr()*shirts.length)],sk=skins[Math.floor(rr()*skins.length)];
        R(k,x,y,7,7,sh);R(k,x+1,y-6,5,6,sk);if(up){R(k,x-1,y-10,2,6,sk);R(k,x+6,y-10,2,6,sk);}}
      R(k,860,40,140,72,'#e8e4dc');for(let x=860;x<1000;x+=20)R(k,x,40,10,14,'#a8483c');R(k,870,60,120,8,'#3b2a20');R(k,880,70,100,40,'#8a6a4c');T(k,'WÜRSTCHEN',930,76,8,'#f4f1ea','Silkscreen','center');
      R(k,1500,0,6,112,'#5a5a5a');R(k,1490,50,26,12,'#8a8a8a');R(k,1486,52,6,8,'#3a3a3a');k.globalAlpha=.24;R(k,0,0,2000,112,'#8ab4e0');k.globalAlpha=1;};
    crowd(this.k1,false);crowd(this.k2,true);
    const ads=['TSV KURBELHAUSEN','BÄCKEREI KORN','AUTOHAUS DREHMANN','KURBEL-LIMO','FRISEUR SCHNITTIG'],adc=[['#1f4fa3','#f4f1ea'],['#f2c230','#3b2a20'],['#f4f1ea','#c8382c'],['#c8382c','#f4f1ea'],['#4f8a4a','#f4f1ea']];
    for(let k=0;k<10;k++){const [bg,fg]=adc[k%5];R(this.ad,k*200,0,198,12,bg);T(this.ad,ads[k%5],k*200+99,2,8,fg,'Silkscreen','center');}
    const r=rng(77),HU=[];let m=11+r()*5;while(m<104){HU.push(m);m+=r()<.22?3.6+r()*1.0:5+r()*10;}
    this.HUR=HU;this.FAIL=[[],[5],[1,4,7].filter(k=>k<HU.length)];
    this.sim=[0,1,2].map(l=>this.simulate(l));
  },
  simulate(l){const dt=this.DT,vm=this.VMAX[l],fails=this.FAIL[l],out=[],knock={};let x=0,v=0,st=0,timer=0,fin=null;const done=new Set();
    for(let i=0;i<this.CYC*60;i++){
      if(st===1){timer-=dt;if(timer<=0){st=2;timer=.4;}}
      else if(st===2){timer-=dt;if(timer<=0)st=0;}
      else if(x<116){v+=(vm-v)*dt/1.0;x+=v*dt;
        for(const k of fails){if(!done.has(k)&&x>=this.HUR[k]-.3){done.add(k);knock[k]=i;st=1;timer=1.2;v=0;x=this.HUR[k]+.2;}}}
      else v=0;
      if(x>=110&&fin==null)fin=i*dt;
      out.push([x,st,v]);}
    return{out,fin,knock,fails};},
  blit(d,src,off,sy,h,dy){const w1=Math.min(this.BW,2000-off);d.drawImage(src,off,sy,w1,h,0,dy,w1,h);if(w1<this.BW)d.drawImage(src,0,sy,this.BW-w1,h,w1,dy,this.BW-w1,h);},
  lane(l,fr,rt,t){
    const S=this.sim[l],[xm,st]=S.out[fr],b=this.bc,M=this.M,BW=this.BW,camM=xm-this.RX/M,cp=camM*M,sx=m=>Math.round((m-camM)*M),G=78;
    const off=((Math.round(cp*.4)%2000)+2000)%2000;this.blit(b,(Math.floor(t*4+l)%2&&xm>20)?this.cr2:this.cr1,off,50,38,0);
    const ao=((Math.round(cp*.8)%2000)+2000)%2000;this.blit(b,this.adv,ao,0,12,38);
    R(b,0,50,BW,6,'#5fae4a');R(b,0,56,BW,29,'#b4442f');
    const stp=12,base=Math.floor(cp/stp);for(let k=-1;k<BW/stp+2;k++){const wi=base+k,h=((wi*9301+49297)%233280)/233280,x=wi*stp-cp;R(b,x+h*8,60+h*20,2,2,'#a63c28');R(b,x+((h*7)%1)*10,64+((h*13)%1)*18,2,2,'#c2553c');}
    R(b,0,56,BW,2,'#f4f1ea');R(b,0,83,BW,2,'#f4f1ea');
    for(let m=0;m<=110;m+=10){const x=sx(m);if(x<-30||x>BW+30)continue;R(b,x,56,1,5,'#f4f1ea');T(b,m+' M',x+2,50,8,'#2f5a28');}
    {const x=sx(0);if(x>-6&&x<BW)R(b,x,58,3,25,'#f4f1ea');}
    {const x=sx(110);if(x>-12&&x<BW+12)for(let y=58;y<83;y+=4)for(let k=0;k<2;k++)R(b,x+k*4,y,4,4,((y/4|0)+k)%2?'#1b1b1e':'#f4f1ea');}
    this.HUR.forEach((hm,k)=>{const x=sx(hm);if(x<-30||x>BW+30)return;const down=S.knock[k]!=null&&fr>=S.knock[k];
      if(down){R(b,x+2,G-5,22,5,'#f4f1ea');for(let s=0;s<22;s+=6)R(b,x+2+s,G-5,3,5,'#1b1b1e');R(b,x-2,G-2,12,2,'#3a3a3a');}
      else{R(b,x-8,G-2,14,2,'#3a3a3a');R(b,x+1,G-24,3,22,'#d8d4cc');for(let s=0;s<10;s+=2)R(b,x-3+s,G-34,2,10,(s/2)%2?'#1b1b1e':'#f4f1ea');}});
    let pose='run',u=0;
    if(st===1)pose='fall';else if(st===2)pose='up';
    else for(let k=0;k<this.HUR.length;k++){if(S.fails.includes(k))continue;const uu=(xm-(this.HUR[k]-2.0))/3.4;if(uu>0&&uu<1){pose='hurdle';u=uu;break;}}
    const moving=rt>0&&xm<115.9;RUNKIT.runner(b,this.RX,G,moving||st?pose:'stand',{av:[0,4,1][l],i:l},xm*1.25,u,t);
    if(st===1){for(let k=0;k<5;k++){const a=t*3+k*1.3;R(b,this.RX-20+((a*9)%40),G-4-((a*5)%8),2,2,'#d8a090');}}
    return{xm,st};
  },
  draw(c,t){
    const race=t%this.CYC,rt=Math.max(0,race-1.5),fr=Math.min(this.CYC*60-1,Math.floor(rt*60));
    R(c,0,0,W,H,'#1d0c09');c.imageSmoothingEnabled=false;
    let lead=0;
    [0,1,2].forEach(l=>{const {xm,st}=this.lane(l,fr,rt,t),S=this.sim[l],y0=34+l*176;c.drawImage(this.bf,0,0,this.BW,this.BH,0,y0,1000,170);
      const px=12,py=y0+8,v=S.out[fr][2];R(c,px,py,184,30,'#3a1712');R(c,px,py,3,30,PC[l]);T(c,'P'+(l+1),px+10,py+9,12,PC[l]);
      crank(c,px+52,py+15,t*v*2.2,PC[l]);T(c,dec(v,1)+' M/S',px+68,py+9,12,'#f4f1ea');
      
      const passed=this.HUR.filter(h=>h<xm).length;R(c,W-166,py,154,30,'#3a1712');T(c,Math.floor(xm)+' M',W-156,py+9,12,'#f4f1ea');T(c,'HÜRDE '+passed+'/'+this.HUR.length,W-20,py+9,10,'#f2c230','Silkscreen','right');
      if(st===1){R(c,370,y0+40,260,34,'#e84a3c');T(c,'GESTÜRZT · ZEITSTRAFE',500,y0+51,12,'#ffffff','Silkscreen','center');}
      if(S.fin!=null&&rt>=S.fin){R(c,380,y0+60,240,40,'#f4f1ea');T(c,'IM ZIEL  '+dec(S.fin,2)+' S',500,y0+73,14,'#3a1712','Silkscreen','center');}
      if(S.fin!=null&&rt>=S.fin)lead=Math.max(lead,1);});
    R(c,0,0,W,34,'#3a1712');R(c,0,32,W,2,'#f2c230');T(c,'HÜRDENHELDEN · 110 M HÜRDEN · ZUFALLSSTRECKE',16,10,12,'#f2c230');
    const f0=this.sim[0].fin;T(c,'ZEIT '+dec(f0!=null&&rt>f0?f0:rt,2),W-16,9,16,'#f4f1ea','Silkscreen','right');
    if(race<1.5){R(c,320,226,360,50,'#3a1712');T(c,race<.8?'AUF DIE PLÄTZE ...':'FERTIG ...',500,242,16,'#f4f1ea','Silkscreen','center');}
    else if(race<2.1){R(c,380,226,240,50,'#f2c230');T(c,'PENG!',500,238,24,'#3a1712','Silkscreen','center');}
  }
};

/* ================= 7 GIPFELRETTER (HELIKOPTER) ================= */
const HELI=[
"...........mmmm...........",
"t.........cccccccc........",
"tt......cccccccggggg......",
"ttt...cccccccccggwggg.....",
"ttttcccccxccccccggggggc...",
"..ttcccxxxcccccccccccccc..",
"....ccccxcccddddddddcccc..",
".....ccccccccccccccccccc..",
".......cccccccccccccccc...",
"..........k........k......",
"........kkkkkkkkkkkkkkkk..",
];
const FIR=["....s....","...gsg...","..ggggg..","...sgs...","..gsgsg..",".ggggggg.","..sgggs..",".gsgggsg.","ggggggggg","....b....","....b...."];
const heli={
  SP:170,
  gap(x){return 274+76*Math.sin(x*.0042)+42*Math.sin(x*.011+1);},
  half(x){return 124-16*Math.sin(x*.003);},
  hsh(n){n=Math.floor(n);return(((n*9301+49297)%233280)+233280)%233280/233280;},
  jag(x){return 3*Math.sin(x*.07)+2*Math.sin(x*.19+1)+1.5*Math.sin(x*.41);},
  obs(k){const r=this.hsh(k*7+3);return{x:700+k*440,type:r<.4?'spire':r<.72?'cable':'mast'};},
  pathY(x){let y=this.gap(x);const k0=Math.max(0,Math.floor((x-700)/440)-1);for(let k=k0;k<k0+3;k++){const o=this.obs(k);if(o.type==='cable')y+=54*Math.exp(-(((x-o.x-130)/120)**2));else y-=60*Math.exp(-(((x-o.x)/95)**2));}return y;},
  init(){
    [this.sky,this.s]=mk(W,H);[this.l1,this.a]=mk(2000,300);[this.l2,this.bb]=mk(2000,300);[this.l3,this.cc]=mk(2000,200);
    const s=this.s,r=rng(19);
    const sky=['#68b0ea','#74b7ec','#80bfee','#8dc6f0','#9acdf2','#a8d4f4','#b6dbf6','#c4e2f8','#d2e9fa','#dcEff9'.toLowerCase()];
    sky.forEach((col,i)=>{const y=i*44;R(s,0,y,W,44,col);if(i>0)for(let x=0;x<W;x+=4)R(s,x+((x/4)%2?2:0),y,2,2,sky[i-1]);});
    R(s,0,440,W,122,'#dceff9');
    s.globalAlpha=.25;disc(s,790,96,70,'#ffffff');s.globalAlpha=.5;disc(s,790,96,44,'#fff8e0');s.globalAlpha=1;disc(s,790,96,28,'#fffbea');
    const ridge=(c,hf,base,cols)=>{let prev=hf(0);for(let x=0;x<2000;x+=2){const h=hf(x),top=base-h,sl=h-prev;prev=h;
      R(c,x,top,2,300-top,sl>=0?cols.light:cols.dark);const snow=Math.max(0,h-cols.snowAt);if(snow>0)R(c,x,top,2,Math.min(snow*.6+3,40),sl>=0?'#f2f8fe':'#cfe2f4');
      if(this.hsh(x*3.1)>.93)R(c,x,top+8+this.hsh(x)*30,2,6,cols.dark);}};
    ridge(this.a,x=>150+70*Math.abs(Math.sin(x*.004))+40*Math.abs(Math.sin(x*.011+1))+12*Math.sin(x*.05),300,{light:'#b2d0f2',dark:'#9cc0ea',snowAt:170});
    ridge(this.bb,x=>110+55*Math.abs(Math.sin(x*.006+2))+30*Math.abs(Math.sin(x*.017))+8*Math.sin(x*.07),300,{light:'#8fb4e0',dark:'#79a2d4',snowAt:140});
    const c3=this.cc;for(let x=0;x<2000;x+=2){const h=40+18*Math.sin(x*.012)+10*Math.sin(x*.031);R(c3,x,200-h,2,h,'#6f94b4');}
    for(let x=0;x<2000;x+=9){const h=40+18*Math.sin(x*.012)+10*Math.sin(x*.031),th=14+this.hsh(x)*16;for(let j=0;j<th;j+=2){const w=Math.max(1,Math.round((j/th)*7));R(c3,x+4-w,200-h-th+j,w*2,2,'#5e84a6');}R(c3,x+3,200-h-th,2,2,'#e8f2f6');}
    this.flakes=Array.from({length:110},(_,i)=>[r()*W,r()*H,1+Math.floor(r()*2),.5+r()]);
  },
  fl(wx){return Math.round(this.gap(wx)+this.half(wx)+this.jag(wx+999)*.6);},
  peak(hk){this._pk=this._pk||{};if(this._pk[hk])return this._pk[hk];let best={x:-1e9,y:0};
    for(let x=hk*2100+1100;x<hk*2100+1900;x+=4){const k=Math.round((x-700)/440);if(Math.abs(x-(700+k*440))<110)continue;const y=this.fl(x);
      if(y<=this.fl(x-30)&&y<=this.fl(x+30)&&y<=this.fl(x-70)&&y<=this.fl(x+70)&&(best.x<-1e8||y<best.y))best={x,y};}
    return this._pk[hk]=best;},
  wire(c,cam,x0,y0,sg){const ex=x0+sg*300,ey=this.fl(cam+ex)+60;for(let d=0;d<=300;d+=2){const u=d/300,xx=x0+sg*d,yy=Math.round(lerp(y0,ey,u)+20*Math.sin(Math.PI*u));if(yy>=this.fl(cam+xx))break;R(c,xx,yy,2,1,'#2e3a4c');}},
  drawFir(c,x,fy,sc){spr(c,FIR,{g:'#24493a',s:'#eef5f8',b:'#4a3a2a'},x-4.5*sc,fy-11*sc,sc);},
  heli(c,x,y,col,dk,rpm,t,ang,alpha){
    c.globalAlpha=alpha;
    rspr(c,HELI,{m:'#3a3a3a',t:col,c:col,g:'#9fd4f2',w:'#ffffff',x:'#ffffff',d:dk,k:'#2a2a2a'},x,y,ang,3,1);
    const ph=t*rpm*.05,ca=Math.cos(ang),sa=Math.sin(ang),hx=x+sa*18,hy=y-ca*18;
    c.globalAlpha=alpha*.28;R(c,hx-50,hy-1,100,3,'#2a2a2a');c.globalAlpha=alpha;
    const wr=Math.round(48*Math.abs(Math.cos(ph)));R(c,hx-wr,hy-1,wr*2,2,'#1f1f1f');R(c,hx-2,hy-1,4,4,'#2a2a2a');
    const tx=x-ca*37,ty=y-sa*37-9,tr=Math.round(6*Math.abs(Math.sin(ph*1.7)))+1;c.globalAlpha=alpha*.35;disc(c,tx,ty,6,'#2a2a2a');c.globalAlpha=alpha;R(c,tx-1,ty-tr,2,tr*2,'#1f1f1f');
    c.globalAlpha=1;},
  draw(c,t){
    const cam=t*this.SP;c.drawImage(this.sky,0,0);
    const par=(cv,f,y,h)=>{const off=((Math.round(cam*f)%2000)+2000)%2000,w1=Math.min(W,2000-off);c.drawImage(cv,off,0,w1,h,0,y,w1,h);if(w1<W)c.drawImage(cv,0,0,W-w1,h,w1,y,W-w1,h);};
    [[120,140,1],[560,90,1.3],[900,170,.8]].forEach(([x0,y0,s2],k)=>{const x=((x0-cam*.05-t*(6+k*3))%1300+1300)%1300-150;c.globalAlpha=.85;[[0,0,16],[20,-7,20],[44,0,16],[22,6,14]].forEach(([dx,dy,rr])=>disc(c,x+dx*s2,y0+dy*s2,Math.round(rr*s2),'#ffffff'));c.globalAlpha=1;});
    par(this.l1,.08,110,300);par(this.l2,.18,170,300);par(this.l3,.32,300,200);
    c.globalAlpha=.28;R(c,0,330,W,232,'#d6eafa');c.globalAlpha=1;
    const floors=[];
    for(let sx=0;sx<W;sx+=2){const wx=cam+sx,g=this.gap(wx),hf=this.half(wx),cy=Math.round(g-hf+this.jag(wx)),fy=Math.round(g+hf+this.jag(wx+999)*.6);floors.push(fy);
      R(c,sx,0,2,cy,'#3b414b');R(c,sx,cy-26,2,26,'#4a515d');R(c,sx,cy-10,2,10,'#5d6674');R(c,sx,cy-3,2,3,'#768090');
      const h1=this.hsh(wx/2);if(h1<.08)R(c,sx,cy-40-h1*200,2,3,'#2f343c');
      if(h1>.9){const L=3+Math.round((h1-.9)*90);for(let j=0;j<L;j+=2)R(c,sx,cy+j,2,2,j>L-3?'#ffffff':'#cfe6f5');}
      const sn=6+Math.round(3*Math.sin(wx*.02));R(c,sx,fy,2,H-fy,'#4c535e');R(c,sx,fy+sn+10,2,H,'#3f4651');
      R(c,sx,fy,2,sn,'#f4f8fb');R(c,sx,fy+sn,2,2,'#c4d4e2');R(c,sx,fy,2,1,'#ffffff');for(let k=1;k<8;k++){const yy=fy+sn+8+k*20+Math.round(5*Math.sin(wx*.012+k*1.7));R(c,sx,yy,2,2,k%2?'#5f6774':'#363c45');if(this.hsh(wx/2+k*31)>.9)R(c,sx,yy+3,2,6,'#59616c');}for(let k=1;k<6;k++){const yy=cy-12-k*20+Math.round(5*Math.sin(wx*.013+k*2.1));if(yy>0)R(c,sx,yy,2,2,k%2?'#535a66':'#30353d');}}
    for(let b=Math.floor(cam/38);b<(cam+W)/38+1;b++){const h=this.hsh(b*5+1);if(h<.5)continue;const sx=Math.round(b*38+h*20-cam);if(sx<-20||sx>W+20)continue;const fy=floors[clamp(Math.round(sx/2),0,floors.length-1)];this.drawFir(c,sx,fy+4,h>.85?3:2);}
    const hk=Math.floor((cam+700)/2100),hpk=this.peak(hk),hxw=Math.round(hpk.x-cam);if(hxw>-80&&hxw<W+80){const fy=hpk.y+3;for(let x=hxw-34;x<hxw+34;x+=2){const g=this.fl(cam+x);if(g+6>fy-2){R(c,x,fy-2,2,g+6-fy+2,'#6b6e74');if((x+fy)%6<2)R(c,x,fy+2,2,1,'#55585e');}}R(c,hxw-34,fy-2,68,2,'#85888e');
      R(c,hxw-30,fy-26,60,26,'#7a4a2a');for(let y=fy-24;y<fy;y+=5)R(c,hxw-30,y,60,1,'#5a3418');R(c,hxw-18,fy-18,10,10,'#ffd77a');R(c,hxw-20,fy-18,2,10,'#c8382c');R(c,hxw-8,fy-18,2,10,'#c8382c');R(c,hxw+6,fy-20,10,20,'#4a2a14');
      for(let j=0;j<14;j++){const w=36-j*2.4;R(c,hxw-w,fy-26-j,w*2,1,j<4?'#f4f8fb':'#8a3a2a');}R(c,hxw+14,fy-46,6,14,'#5a5a5a');c.globalAlpha=.4;disc(c,hxw+18+Math.sin(t)*3,fy-56,5,'#ffffff');disc(c,hxw+22+Math.sin(t*1.3)*4,fy-66,7,'#ffffff');c.globalAlpha=1;}
    const k0=Math.max(0,Math.floor((cam-700)/440)-1);
    for(let k=k0;k<k0+4;k++){const o=this.obs(k),sx=o.x-cam;if(sx<-320||sx>W+60)continue;
      if(o.type==='spire'){const fy=this.gap(o.x)+this.half(o.x)+2,HH=106;for(let j=0;j<HH;j+=2){const w=Math.round(38*(1-j/HH)**.9)+2,l=Math.round(sx-w/2);R(c,l,fy-j,w,2,'#4a5260');R(c,l,fy-j,Math.ceil(w*.4),2,'#6a7484');R(c,l+w-Math.ceil(w*.25),fy-j,Math.ceil(w*.25),2,'#323844');if(j>HH-16||(j%22<3&&j>20))R(c,l+1,fy-j,Math.max(2,w-2),2,'#f4f8fb');}}
      else if(o.type==='mast'){const fy=this.gap(o.x)+this.half(o.x)+2,HH=118,top=fy-HH;for(const sg of[-1,1])this.wire(c,cam,sx+18*sg,top+6,sg);for(let y=top;y<fy;y+=2){const u=(y-top)/HH,hw=Math.round(5+9*u),band=Math.floor((y-top)/14)%2;R(c,sx-hw-1,y,3,2,band?'#f4f4f0':'#e8402a');R(c,sx+hw-2,y,3,2,band?'#f4f4f0':'#e8402a');}for(let y=top+6;y<fy-6;y+=14){const u=(y-top)/HH,hw=4+9*u,hw2=4+9*((y+14-top)/HH);ln(c,sx-hw,y,sx+hw2,y+14,2,'#8a2a20');ln(c,sx+hw,y,sx-hw2,y+14,2,'#8a2a20');}R(c,sx-20,top,40,3,'#e8402a');[-18,18].forEach(dx=>R(c,sx+dx-1,top+3,3,5,'#e8e8f0'));R(c,sx-2,top-8,4,6,'#e8402a');if(Math.floor(t*2)%2){c.globalAlpha=.5;disc(c,sx,top-10,7,'#ff5a4a');c.globalAlpha=1;disc(c,sx,top-10,3,'#ffd0c8');}}
      else{const cam0=0,u=((t*.22+k*.37)%1),SAG=118;{const y0=this.gap(o.x)-this.half(o.x)-6,y1=this.gap(o.x+260)-this.half(o.x+260)-6;for(const [xx,yy] of[[sx,y0],[sx+260,y1]]){R(c,xx-10,yy-14,20,12,'#5a5f66');disc(c,xx,yy-2,5,'#2a2a2a');}for(let x=0;x<=260;x+=2){const u=x/260,yy=Math.round(lerp(y0,y1,u)+SAG*Math.sin(Math.PI*u));R(c,sx+x,yy,2,1,'#2e3a4c');}const g={x:sx+u*260,y:lerp(this.gap(o.x)-this.half(o.x)-6,this.gap(o.x+260)-this.half(o.x+260)-6,u)+118*Math.sin(Math.PI*u)+16},gx=g.x-cam0,gy=g.y;R(c,gx,gy-16,1,16,'#2e3a4c');R(c,gx-16,gy,32,24,'#e8402a');R(c,gx-16,gy,32,3,'#ff8a6a');R(c,gx-13,gy+5,26,9,'#bfe4f8');R(c,gx-1,gy+5,2,9,'#e8402a');R(c,gx-16,gy+21,32,3,'#9a2018');R(c,gx-8,gy-6,16,4,'#3a3a3a');}}}
    const ledge=null;
    const cols=[[RED,'#9e2f26'],[YEL,'#b88a16'],[BLU,'#24589c']],info=[];
    for(let i=0;i<3;i++){const hx=220+i*86,wx=cam+hx,wo=i===1?-16:i===2?12:0,wob=10*Math.sin(t*1.3+i*2)+wo;let y=this.pathY(wx)+wob;
      const y2=this.pathY(wx+this.SP*.1)+10*Math.sin((t+.1)*1.3+i*2)+wo,vy=(y2-y)/.1,rpm=clamp(320-vy*1.6,120,560);
      let alpha=1,state='FLIEGT',ang=clamp(vy*.004,-.22,.22)+.06;const ct=t%11;const fy=floors[clamp(Math.round(hx/2),0,floors.length-1)];
      if(i===2&&ct>6&&ct<8.5){if(ct<7.1){const u=ct-6;y=Math.min(y+u*u*170,fy-10);ang=u*5;state='ABSTURZ';for(let k=0;k<10;k++){const a=k*.63+t*3;c.globalAlpha=.7;disc(c,hx-k*9-u*10,y-k*5,3+k,k<3?'#f2a21c':'#8a8f98');c.globalAlpha=1;}if(y>=fy-11)for(let k=0;k<8;k++){const a=k*.8;disc(c,hx+Math.cos(a)*(u-0.8)*60,fy-8+Math.sin(a)*(u-.8)*20,4,k%2?'#f2c230':'#e86a2a');}}
        else{state='NEUSTART';alpha=Math.floor(t*8)%2?1:.25;}}
      const gd=fy-y;if(gd<200&&state==='FLIEGT'){c.globalAlpha=clamp(.5-gd/400,.05,.4);R(c,hx-24*(1-gd/400),fy+1,48*(1-gd/400),3,'#3a4a5a');c.globalAlpha=1;}
      if(gd<110&&state==='FLIEGT')for(let k=0;k<12;k++){const ph=(t*2+k*.37)%1,dx=(k%2?1:-1)*(10+ph*60);R(c,hx+dx,fy-2-ph*18*(1-ph)*4,2,2,'#ffffff');}
      let winch=false;if(i===0&&ledge&&Math.abs(ledge.x-hx)<46){winch=true;const len=Math.max(0,ledge.y-40-y);ln(c,hx+2,y+18,hx+2,y+18+len*clamp(1-Math.abs(ledge.x-hx)/46,0,1),1,'#2a2a2a');}
      this.heli(c,hx,y,cols[i][0],cols[i][1],rpm,t,ang,alpha);info.push({rpm,y,state,winch});}
    for(const f of this.flakes){const x=((f[0]-t*40*f[3]-cam*.1*f[3])%W+W)%W,y=((f[1]+t*30*f[3])%H+H)%H;R(c,x,y,f[2],f[2],'#ffffff');}
    R(c,0,0,W,34,'#1b2534');R(c,0,32,W,2,'#e84a3c');R(c,12,7,20,20,'#e84a3c');R(c,19,10,6,14,'#ffffff');R(c,15,14,14,6,'#ffffff');
    T(c,'GIPFELRETTER',40,6,14,'#f4f8fb');T(c,'DURCHS TAL · NICHT ABSTÜRZEN',40,21,8,'#9fb0c8');
    const km=Math.floor(cam/10);T(c,'STRECKE',W-170,6,8,'#9fb0c8');T(c,String(km).replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' M',W-16,13,14,'#f2c230','Silkscreen','right');
    T(c,'WIND',W-330,6,8,'#9fb0c8');for(let k=0;k<4;k++)R(c,W-330+k*10,20,8,6,k<2?'#7fd17f':'#3a4658');T(c,'SICHT GUT',W-280,18,8,'#f4f8fb');
    info.forEach((o,i)=>{const x=16+i*230,y=H-54;R(c,x,y,218,42,'#1b2534');R(c,x,y,218,2,PC[i]);R(c,x,y+40,218,2,'#0f1520');
      R(c,x+8,y+10,22,22,'#0f1520');T(c,'P'+(i+1),x+19,y+15,10,PC[i],'Silkscreen','center');crank(c,x+48,y+21,t*o.rpm*.03,PC[i]);
      T(c,'ROTOR',x+64,y+7,8,'#9fb0c8');T(c,Math.round(o.rpm*5)+' U/MIN',x+208,y+7,8,'#f4f8fb','Silkscreen','right');
      const segs=12,on=Math.round(segs*clamp((o.rpm-120)/440,0,1));for(let k=0;k<segs;k++)R(c,x+64+k*12,y+22,10,10,k<on?(o.state==='FLIEGT'?(k>9?'#f2c230':PC[i]):'#e84a3c'):'#2a3446');
      if(o.state!=='FLIEGT'){R(c,x+96,y-20,122,18,'#e84a3c');T(c,o.state,x+157,y-16,10,'#ffffff','Silkscreen','center');}
      if(o.winch){R(c,x+96,y-20,122,18,'#f2c230');T(c,'SEILWINDE AB',x+157,y-16,10,'#1b2534','Silkscreen','center');}});
    R(c,W-226,H-54,210,42,'#1b2534');R(c,W-226,H-54,210,2,'#e84a3c');T(c,'REKORD',W-216,H-46,8,'#9fb0c8');T(c,'2.410 M',W-216,H-34,16,'#f4f8fb');T(c,'NICHT ABSTÜRZEN!',W-24,H-34,8,'#9fb0c8','Silkscreen','right');
  }
};

/* ================= 8 DREIPONG ================= */
const tri={
  BR:6,
  init(c){
    [this.A,this.a]=mk(W,H);[this.Tv,this.tc]=mk(W,H);[this.Hv,this.h]=mk(W,H);
    const cx=500,cy=300,rr=292;this.C=[cx,cy];this.V=[0,1,2].map(k=>{const an=-Math.PI/2+k*2*Math.PI/3;return[cx+rr*Math.cos(an),cy+rr*Math.sin(an)];});
    this.S=[0,1,2].map(k=>{const A=this.V[k],B=this.V[(k+1)%3],L=Math.hypot(B[0]-A[0],B[1]-A[1]),d=[(B[0]-A[0])/L,(B[1]-A[1])/L];const mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2;let n=[cx-mx,cy-my];const nl=Math.hypot(...n);n=[n[0]/nl,n[1]/nl];return{A,B,L,d,n,mx,my};});
    this.pad=[0,1,2].map(()=>({u:.5,v:0,len:.22,lt:.22,inv:0,lenT:0}));
    this.lives=[5,5,5];this.extras=[];this.pops=[];this.trail=[];this.ab=2;this.shake=0;this.glitch=0;this.last=-1;this.nextX=0;this.rate=[3.4,2.8,1.6];
    this.reset(0);this.labels=['P1','P2','P3'];
  },
  reset(k){const a=Math.random()*Math.PI*2;this.b={x:this.C[0],y:this.C[1],vx:Math.cos(a)*270,vy:Math.sin(a)*270,w:(Math.random()-.5)*1.2};this.trail=[];},
  pop(x,y,txt){this.pops.push({x,y,txt,l:1.2});},
  icon(a,e,t){const x=e.x,y=e.y,r=16;ring(a,x,y,r,2,'#ffffff');const s=Math.sin(t*4+e.ph)>0;
    if(e.k==='UMKEHR'){ln(a,x-8,y-4,x+8,y-4,2,'#ffffff');ln(a,x+8,y-4,x+4,y-8,2,'#ffffff');ln(a,x-8,y+4,x+8,y+4,2,'#ffffff');ln(a,x-8,y+4,x-4,y+8,2,'#ffffff');}
    else if(e.k==='MINI'){R(a,x-3,y-3,6,6,'#ffffff');ln(a,x-10,y,x-6,y,2,'#ffffff');ln(a,x+6,y,x+10,y,2,'#ffffff');}
    else if(e.k==='MAXI'){R(a,x-7,y-2,14,4,'#ffffff');ln(a,x-10,y-6,x-10,y+6,2,'#ffffff');ln(a,x+10,y-6,x+10,y+6,2,'#ffffff');}
    else{disc(a,x-5,y,3,'#ffffff');disc(a,x+5,y,3,'#ffffff');disc(a,x,y-6,3,'#ffffff');}
    T(this.h,e.k,x,y+r+4,8,s?'#ffffff':'#9a9a9a','Silkscreen','center');T(this.h,e.good?'ABSCHIESSEN':'MEIDEN',x,y+r+14,8,'#6a6a6a','Silkscreen','center');},
  step(dt,t){
    const b=this.b,P=this.pad,S=this.S;
    for(let k=0;k<3;k++){const s=S[k],p=P[k];let tu=((b.x-s.A[0])*s.d[0]+(b.y-s.A[1])*s.d[1])/s.L;tu=clamp(tu,.12,.88);if(p.inv>0){tu=1-tu;p.inv-=dt;}
      const tv=clamp((tu-p.u)*this.rate[k],-1.4,1.4);p.v=lerp(p.v,tv,.2);p.u=clamp(p.u+p.v*dt,.1,.9);if(p.lenT>0)p.lenT-=dt;else p.lt=.22;p.len=lerp(p.len,p.lt,.08);}
    const sp=Math.hypot(b.vx,b.vy),ca=Math.cos(b.w*dt),sa=Math.sin(b.w*dt);[b.vx,b.vy]=[b.vx*ca-b.vy*sa,b.vx*sa+b.vy*ca];b.w*=.985;
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    for(let k=0;k<3;k++){const s=S[k],sd=(b.x-s.A[0])*s.n[0]+(b.y-s.A[1])*s.n[1],vn=b.vx*s.n[0]+b.vy*s.n[1];
      if(sd<this.BR+8&&vn<0){const u=((b.x-s.A[0])*s.d[0]+(b.y-s.A[1])*s.d[1])/s.L,p=P[k];
        if(Math.abs(u-p.u)<p.len/2+.02||u<.07||u>.93){b.vx-=2*vn*s.n[0];b.vy-=2*vn*s.n[1];const f=Math.min(1.06,520/sp);b.vx*=f;b.vy*=f;
          if(!(u<.07||u>.93)){b.w=clamp(p.v*-4.5,-3.2,3.2);this.last=k;this.ab=Math.abs(b.w)>1.2?9:5;if(Math.abs(b.w)>1.2)this.pop(s.mx+s.n[0]*60,s.my+s.n[1]*60,'EFFET!');}
          b.x+=s.n[0]*4;b.y+=s.n[1]*4;}
        else if(sd<-10){this.lives[k]--;this.shake=10;this.glitch=.35;this.ab=14;this.pop(s.mx+s.n[0]*70,s.my+s.n[1]*70,this.labels[k]+' −1');if(this.lives[k]<=0)this.lives=[5,5,5];this.reset(k);return;}}}
    this.nextX-=dt;if(this.nextX<=0&&this.extras.length<2){const kinds=[['UMKEHR',1],['MINI',0],['MAXI',1],['MULTI',1]],q=kinds[Math.floor(Math.random()*4)],a=Math.random()*6.28;
      this.extras.push({k:q[0],good:q[1],x:this.C[0]+Math.cos(a)*60,y:this.C[1]+20+Math.sin(a)*40,vx:Math.cos(a+1)*14,vy:Math.sin(a+1)*14,ph:Math.random()*6});this.nextX=5;}
    this.extras=this.extras.filter(e=>{e.x+=e.vx*dt;e.y+=e.vy*dt;if(Math.hypot(e.x-this.C[0],e.y-this.C[1]-20)>90){e.vx*=-1;e.vy*=-1;}
      if(Math.hypot(b.x-e.x,b.y-e.y)<this.BR+16){const who=this.last<0?0:this.last;this.ab=12;this.glitch=.2;
        if(e.k==='UMKEHR'){[0,1,2].forEach(k=>{if(k!==who)P[k].inv=5;});this.pop(e.x,e.y-30,'UMKEHR FÜR DIE ANDEREN');}
        else if(e.k==='MINI'){P[who].lt=.11;P[who].lenT=6;this.pop(e.x,e.y-30,this.labels[who]+': PAD KLEINER');}
        else if(e.k==='MAXI'){P[who].lt=.34;P[who].lenT=6;this.pop(e.x,e.y-30,this.labels[who]+': PAD GRÖSSER');}
        else{b.w=-b.w+2;this.pop(e.x,e.y-30,'DREHSCHUB');}
        return false;}return true;});
    this.trail.push([b.x,b.y]);if(this.trail.length>34)this.trail.shift();
    this.pops=this.pops.filter(p=>(p.l-=dt)>0);this.ab=lerp(this.ab,1+Math.min(2.5,sp/220),.06);this.shake*=.85;this.glitch-=dt;
  },
  draw(c,t){
    const dt=clamp(t-(this.pt??t),0,.033);this.pt=t;if(dt>0)this.step(dt,t);
    const a=this.a,hd=this.h,b=this.b,P=this.pad,S=this.S;a.clearRect(0,0,W,H);hd.clearRect(0,0,W,H);
    T(a,'DREIPONG',this.C[0],this.C[1]+30,40,'#1c1c1c','Silkscreen','center');
    for(let k=0;k<3;k++){const s=S[k];for(let u=0;u<=1;u+=.012){const x=s.A[0]+s.d[0]*s.L*u,y=s.A[1]+s.d[1]*s.L*u;const corner=u<.07||u>.93;R(a,x-1,y-1,corner?3:2,corner?3:2,corner?'#ffffff':(Math.floor(u/.012)%2?'#5a5a5a':'#9a9a9a'));}}
    this.V.forEach(([x,y])=>{disc(a,x,y,6,'#ffffff');disc(a,x,y,3,'#000000');});
    for(let k=0;k<3;k++){const s=S[k],p=P[k],o=10,u0=p.u-p.len/2,u1=p.u+p.len/2;const x0=s.A[0]+s.d[0]*s.L*u0+s.n[0]*o,y0=s.A[1]+s.d[1]*s.L*u0+s.n[1]*o,x1=s.A[0]+s.d[0]*s.L*u1+s.n[0]*o,y1=s.A[1]+s.d[1]*s.L*u1+s.n[1]*o;
      ln(a,x0,y0,x1,y1,7,'#ffffff');if(p.inv>0&&Math.floor(t*6)%2){T(hd,'⇄',(x0+x1)/2+s.n[0]*18,(y0+y1)/2+s.n[1]*18-5,12,'#ffffff','Silkscreen','center');ln(a,x0+s.n[0]*14,y0+s.n[1]*14,x1+s.n[0]*14,y1+s.n[1]*14,1,'#ffffff');}
      const lx=s.mx-s.n[0]*60,ly=s.my-s.n[1]*60,col=PC[k];R(hd,lx-24,ly-34,48,56,col);R(hd,lx-21,ly-31,42,50,'#000000');avatar(hd,lx-16,ly-31,[0,4,1][k],2);
      T(hd,this.labels[k],lx,ly+24,10,col,'Silkscreen','center');for(let i=0;i<5;i++)R(hd,lx-24+i*10,ly+38,7,7,i<this.lives[k]?col:'#2a2a2a');crank(hd,lx+38,ly-24,t*p.v*10,col);
      for(let u=.08;u<=.92;u+=.024){const x=s.A[0]+s.d[0]*s.L*u-s.n[0]*5,y=s.A[1]+s.d[1]*s.L*u-s.n[1]*5;R(hd,x-1,y-1,3,3,col);}}
    this.extras.forEach(e=>this.icon(a,e,t));
    this.trail.forEach(([x,y],i)=>{const g=Math.round(40+200*i/this.trail.length);R(a,x-2,y-2,4,4,`rgb(${g},${g},${g})`);});
    disc(a,b.x,b.y,this.BR,'#ffffff');if(Math.abs(b.w)>.6){const an=t*b.w*3;ln(a,b.x,b.y,b.x+Math.cos(an)*5,b.y+Math.sin(an)*5,2,'#000000');}
    this.pops.forEach(p=>{const al=Math.min(1,p.l*2),g=Math.round(255*al);T(hd,p.txt,p.x,p.y-(1.2-p.l)*20,12,`rgb(${g},${g},${g})`,'Silkscreen','center');});
    T(hd,'EFFET '+(b.w>=0?'+':'')+dec(b.w,1),20,H-30,10,'#9a9a9a');T(hd,'TEMPO '+Math.round(Math.hypot(b.vx,b.vy)),20,H-16,10,'#9a9a9a');
    T(hd,'DREIPONG · RUNDE 3',20,16,12,'#ffffff');T(hd,'KURBELN = PAD · TEMPO BEIM TREFFER = EFFET',W-20,16,8,'#6a6a6a','Silkscreen','right');
    // composite with chromatic aberration
    R(c,0,0,W,H,'#000000');const tc=this.tc,sx=(Math.random()-.5)*this.shake,sy=(Math.random()-.5)*this.shake,d=Math.round(this.ab);
    c.globalCompositeOperation='lighter';
    const comp=(src,dd)=>[['#ff0000',-dd,0],['#00ff00',0,0],['#0000ff',dd,Math.round(dd*.4)]].forEach(([col,dx,dy])=>{tc.globalCompositeOperation='source-over';tc.fillStyle='#000000';tc.fillRect(0,0,W,H);tc.drawImage(src,0,0);tc.globalCompositeOperation='multiply';tc.fillStyle=col;tc.fillRect(0,0,W,H);tc.globalCompositeOperation='source-over';c.drawImage(this.Tv,dx+sx,dy+sy);});
    comp(this.A,d);comp(this.Hv,1);
    c.globalAlpha=.45;c.filter='blur(6px)';c.drawImage(this.A,sx,sy);c.filter='none';c.globalAlpha=1;c.globalCompositeOperation='source-over';
    if(this.glitch>0)for(let k=0;k<6;k++){const y=Math.floor(Math.random()*H),h=4+Math.floor(Math.random()*18),o=Math.round((Math.random()-.5)*40);c.drawImage(c.canvas,0,y,W,h,o,y,W,h);}
    c.globalAlpha=.22;for(let y=0;y<H;y+=3)R(c,0,y,W,1,'#000000');c.globalAlpha=1;
    c.globalAlpha=.08;for(let k=0;k<260;k++)R(c,Math.random()*W,Math.random()*H,1,1,'#ffffff');c.globalAlpha=1;
    const g=c.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.95);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.75)');c.fillStyle=g;c.fillRect(0,0,W,H);
  }
};

/* ================= 0 INTRO + SPIELWAHL ================= */
const BRASS='#c9a24a',BRASS_D='#7a6128',CREAM='#efe6cf',HALL='#1a1b18';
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
function bigWheel(c,x,y,r,ang,col,lit){disc(c,x+5,y+6,r,'#0e0f0d');disc(c,x,y,r,'#c9a24a');ring(c,x,y,r,3,'#6b5420');disc(c,x,y,Math.round(r*.76),'#a88536');
  for(let k=0;k<24;k++){const a=ang+k*Math.PI/12;R(c,x+Math.cos(a)*r*.88-2,y+Math.sin(a)*r*.88-2,4,4,'#6b5420');}
  disc(c,x,y,Math.round(r*.24),'#e3c77a');const kx=x+Math.cos(ang)*r*.58,ky=y+Math.sin(ang)*r*.58;disc(c,kx+2,ky+3,Math.round(r*.16),'#1b1e1c');disc(c,kx,ky,Math.round(r*.16),lit?col:'#3a3f3b');disc(c,kx-2,ky-2,Math.round(r*.06),lit?'#ffffff':'#4a504c');}
const GAMES=[
 {id:'c1',m:'pvp',n:'DRIFT-FLITZER',st:'NACHTSTADT',p:'1–3',d:2,len:'3 MIN',col:'#2a3048',w:['ANTRIEB','–','–'],k:'car',sep:true},
 {id:'c2',m:'koop',n:'RAUSSCHRUBBEN',st:'WERKHALLE DER 80ER',p:'1–3',d:3,len:'4 MIN',col:'#56645b',w:['X-ACHSE','Y-ACHSE','Z-ACHSE'],k:'mill'},
 {id:'c3',m:'koop',n:'AUF SENDUNG!',st:'FERNSEHEN 70ER/80ER',p:'1–3',d:3,len:'4 MIN',col:'#1d2b6e',w:['PAN','TILT','ZOOM'],k:'cam'},
 {id:'c4',m:'koop',n:'BAUSTELLENBALLETT',st:'BAUSTELLE ABENDLICHT',p:'1–3',d:3,len:'5 MIN',col:'#b5763f',w:['DREHWERK','KATZE','HUBWERK'],k:'crane'},
 {id:'c4a',m:'koop',n:'HAFENKRAN',st:'HAFEN BEI NACHT',p:'1–3',d:4,len:'5 MIN',col:'#0e2036',w:['BRÜCKE','KATZE','HUBWERK'],k:'box'},
 {id:'c4b',m:'koop',n:'GREIFER-GLÜCK',st:'KIRMES BEI NACHT',p:'1–3',d:2,len:'1 MIN',col:'#aa3c94',w:['L / R','VOR / ZURÜCK','SEIL'],k:'claw'},
 {id:'c4c',m:'koop',n:'HÖHENRAUSCH',st:'ABENDROT',p:'1–3',d:3,len:'ENDLOS',col:'#7e4a80',w:['KATZE','HUB','DREHEN'],k:'tower'},
 {id:'c5',m:'koop',n:'SCHLEUSENWÄRTER',st:'KACHEL-OPTIK',p:'1–3',d:2,len:'4 MIN',col:'#1f4fa3',w:['KAMMER 1','KAMMER 2','KAMMER 3'],k:'boat'},
 {id:'c6',m:'pvp',n:'HÜRDENHELDEN',st:'DORFSPORTFEST 80ER',p:'1–3',d:1,len:'1 MIN',col:'#b4442f',w:['LAUFEN','–','–'],k:'run',sep:true},
 {id:'c7',m:'pvp',n:'GIPFELRETTER',st:'ALPEN-RETTUNGSFLUG',p:'1–3',d:2,len:'ENDLOS',col:'#4c9ad6',w:['ROTOR','–','–'],k:'heli',sep:true},
 {id:'c8',m:'pvp',n:'DREIPONG',st:'SCHWARZ-WEISS',p:'2–3',d:2,len:'3 MIN',col:'#000000',w:['PAD','–','–'],k:'tri',sep:true},
 {id:'c9',m:'koop',n:'KLAUS',st:'LAGERHALLE',p:'1–3',d:3,len:'4 MIN',col:'#6f716c',w:['HECKLENKUNG','GABEL','FAHRT'],k:'fork'},
 {id:'c10',m:'pvp',n:'KUTTERKRIEG',st:'SEEKARTE',p:'2–3',d:2,len:'3 MIN',col:'#c9b88a',w:['RUDER','–','–'],k:'net',sep:true},
 {id:'c11',m:'koop',n:'FLAMMENHÖLLE',st:'TIERHEIM IN FLAMMEN',p:'1–3',d:2,len:'ENDLOS',col:'#4f4b59',w:['SPRUNGTUCH','–','–'],k:'jump',sep:true},
 {id:'c12',m:'pvp',n:'PETRI HEIL',st:'TEICH IM QUERSCHNITT',p:'1–3',d:2,len:'3 MIN',col:'#287c98',w:['ANGEL','–','–'],k:'fish',sep:true},
 {id:'c14',m:'pvp',n:'ROHRBRUCH',st:'KELLER',p:'1–3',d:1,len:'3 MIN',col:'#4a3e3a',w:['EIMER','–','–'],k:'drip',sep:true},
 {id:'c15',m:'pvp',n:'NÄCHSTER HALT',st:'ALTSTADT',p:'1–3',d:2,len:'4 MIN',col:'#e8b4a0',w:['FAHRT','–','–'],k:'tram',sep:true},
 {id:'c16',m:'pvp',n:'STERNENDRIFT',st:'ASTEROIDENFELD',p:'1–3',d:2,len:'ENDLOS',col:'#3a1450',w:['DREHEN','–','–'],k:'astro',sep:true},
 {id:'c17',m:'pvp',n:'TROCKENE FÜSSE',st:'GRACHTEN',p:'1–3',d:2,len:'3 MIN',col:'#d0705a',w:['BOOT','–','–'],k:'gap',sep:true},
 {id:'c13',m:'koop',n:'GLÜCK AUF!',st:'BERGWERK',p:'1–3',d:2,len:'4 MIN',col:'#3a2a1e',w:['WEICHEN','–','–'],k:'mine',sep:true},
];
function gicon(c,k,x,y){const wh='#f4f1ea',dk='#1b1b1b';x=Math.round(x);y=Math.round(y);
  if(k==='car'){R(c,x-14,y-7,28,14,'#e84a3c');R(c,x-4,y-5,8,10,'#a8d4f0');R(c,x-12,y-10,8,3,dk);R(c,x+4,y-10,8,3,dk);R(c,x-12,y+7,8,3,dk);R(c,x+4,y+7,8,3,dk);}
  else if(k==='mill'){for(let i=0;i<8;i++){const a=i*Math.PI/4;R(c,x+Math.cos(a)*13-3,y+Math.sin(a)*13-3,6,6,wh);}disc(c,x,y,11,wh);disc(c,x,y,5,'#56645b');}
  else if(k==='cam'){R(c,x-14,y-8,22,16,wh);R(c,x+8,y-5,8,10,wh);disc(c,x-3,y,5,dk);R(c,x-10,y-13,8,5,wh);R(c,x-2,y+8,3,10,wh);}
  else if(k==='crane'){R(c,x-2,y-16,4,32,'#f2b321');R(c,x-16,y-16,32,3,'#f2b321');ln(c,x+12,y-13,x+12,y+2,1,wh);R(c,x+8,y+2,9,7,'#b4442f');}
  else if(k==='box'){[['#c8382c',-14,-8],['#e8b32a',2,-8],['#2f6fb8',-14,2],['#3f8a4c',2,2]].forEach(([col,dx,dy])=>{R(c,x+dx,y+dy,14,9,col);for(let i=2;i<14;i+=3)R(c,x+dx+i,y+dy+1,1,7,'#00000040');});}
  else if(k==='claw'){R(c,x-1,y-16,2,10,wh);R(c,x-6,y-7,12,4,wh);ln(c,x-5,y-4,x-11,y+6,2,wh);ln(c,x+5,y-4,x+11,y+6,2,wh);disc(c,x,y+10,6,'#f2d44a');}
  else if(k==='tower'){for(let i=0;i<4;i++)R(c,x-10+(i%2)*2,y+10-i*8,20,7,i===3?'#e8dcc8':'#cfc6b8');R(c,x-1,y-20,2,8,dk);}
  else if(k==='boat'){R(c,x-16,y+4,32,6,'#2f63b8');R(c,x-12,y-2,22,6,'#2d5a3a');R(c,x-6,y-8,12,6,wh);R(c,x+2,y-14,2,6,'#c23b2c');}
  else if(k==='run'){R(c,x-2,y-16,6,6,'#e0a982');R(c,x-3,y-10,8,10,'#e84a3c');ln(c,x,y,x+10,y-2,3,'#e0a982');ln(c,x,y,x-8,y+8,3,'#e0a982');R(c,x+10,y+2,2,10,wh);R(c,x+6,y,10,3,wh);}
  else if(k==='heli'){R(c,x-10,y-4,18,10,'#e84a3c');R(c,x+2,y-2,6,5,'#a8d4f0');R(c,x-18,y-2,10,3,'#e84a3c');R(c,x-14,y-9,28,2,dk);R(c,x-8,y+8,18,2,dk);}
  else if(k==='fork'){R(c,x-12,y-8,18,16,'#e8b32a');R(c,x-16,y-6,4,12,'#3a3a3a');R(c,x+6,y-10,3,20,'#6a6d75');R(c,x+9,y-6,10,2,wh);R(c,x+9,y+4,10,2,wh);}
  else if(k==='net'){for(let i=0;i<9;i++)R(c,x-16+i*4,y+6+Math.round(Math.sin(i)*3),2,2,'#e84a3c');R(c,x+4,y-8,14,8,'#3c8ce8');R(c,x+8,y-6,4,3,wh);}
  else if(k==='jump'){ln(c,x-14,y+10,x+14,y+10,3,wh);R(c,x-14,y+10,6,2,'#c8382c');R(c,x+2,y+10,6,2,'#c8382c');R(c,x-5,y-14,12,7,'#3f8a4c');R(c,x-3,y-12,8,3,'#8ac85a');R(c,x+5,y-12,4,4,'#a8c86a');}
  else if(k==='fish'){R(c,x-12,y-2,22,8,'#c8c8d0');R(c,x-17,y-4,5,12,'#e84a3c');R(c,x+6,y,2,2,'#1a1414');ln(c,x+12,y-16,x+12,y,1,wh);}
  else if(k==='drip'){R(c,x-16,y-16,32,6,'#5f7a6a');R(c,x-2,y-10,4,6,'#8ac8f0');R(c,x-1,y-2,3,4,'#8ac8f0');R(c,x-10,y+4,20,12,'#c8ccd4');R(c,x-8,y+6,16,4,'#5aa8e0');}
  else if(k==='tram'){ln(c,x-14,y-16,x+14,y-16,1,'#2a2a2a');ln(c,x,y-16,x-4,y-8,1,'#2a2a2a');R(c,x-16,y-8,32,18,'#c8382c');R(c,x-14,y-5,28,7,'#f4ead2');for(let i=0;i<3;i++)R(c,x-12+i*9,y-4,6,5,'#2a3a52');disc(c,x-9,y+11,3,'#1a1a1a');disc(c,x+9,y+11,3,'#1a1a1a');}
  else if(k==='astro'){disc(c,x-6,y+4,10,'#c88a5a');disc(c,x-9,y+1,4,'#8a5a3a');R(c,x+6,y-14,4,10,wh);R(c,x+4,y-8,8,6,'#3c8ce8');R(c,x+6,y-2,4,4,'#ffa040');}
  else if(k==='gap'){R(c,x-18,y-8,12,8,'#c8a07a');R(c,x+6,y-8,12,8,'#c8a07a');R(c,x-8,y-8,16,3,'#9a6a3a');R(c,x-12,y+2,24,6,'#3c8ce8');R(c,x-16,y+10,32,3,'#2a6a72');R(c,x-1,y-18,3,8,wh);}
  else if(k==='mine'){R(c,x-12,y-6,24,12,'#7a4a2a');R(c,x-9,y-10,18,6,'#f2c230');disc(c,x-7,y+8,3,'#1a1a1a');disc(c,x+7,y+8,3,'#1a1a1a');R(c,x-16,y+11,32,2,'#a8a8b4');}
  else{ln(c,x,y-14,x+14,y+10,2,wh);ln(c,x+14,y+10,x-14,y+10,2,wh);ln(c,x-14,y+10,x,y-14,2,wh);disc(c,x,y+2,3,wh);}}
function cart(c,x,y,w,h,g,sel,t){x=Math.round(x);y=Math.round(y);
  R(c,x+6,y+8,w,h,'#0e0f0d');R(c,x,y,w,h,sel?'#4a4f48':'#3a3d38');R(c,x,y,w,4,'#5a6058');R(c,x,y+h-4,w,4,'#24261f');
  for(let k=x+8;k<x+w-8;k+=8)R(c,k,y+h-14,4,8,'#24261f');
  const lx=x+8,ly=y+10,lw=w-16,lh=h-34;R(c,lx-2,ly-2,lw+4,lh+4,BRASS);R(c,lx,ly,lw,lh,g.col);
  for(let k=0;k<3;k++)R(c,lx,ly+lh-6+k*2,lw,1,'#00000030');
  gicon(c,g.k,lx+lw/2,ly+lh*.42);
  const fs=w>120?10:8;T(c,g.n.length>13&&w<=120?g.n.slice(0,12)+'.':g.n,lx+lw/2,ly+lh-16,fs,'#f4f1ea','Silkscreen','center');
  if(sel){R(c,x-4,y-4,w+8,3,'#f2c230');R(c,x-4,y+h+1,w+8,3,'#f2c230');R(c,x-4,y-4,3,h+8,'#f2c230');R(c,x+w+1,y-4,3,h+8,'#f2c230');}}
function hallBg(b,r){R(b,0,0,W,H,'#1d1f1c');
  for(let i=0;i<8;i++){const x=20+i*124;R(b,x,96,96,170,'#141512');R(b,x+8,110,80,60,'#24261f');R(b,x+4,96,88,10,'#2a2c27');R(b,x+20,186,56,20,'#2a2c27');}
  for(let y=270;y<H;y+=1){const z=(y-270)/(H-270),cw=Math.max(8,Math.round(16+z*70)),off=Math.round((1-z)*W*.0);for(let x=-cw;x<W+cw;x+=cw){const k=(Math.floor((x+W/2)/cw)+Math.floor(Math.pow(z,.5)*14))%2;R(b,x,y,cw,1,k?'#2a2c27':'#1f201c');}}
  R(b,0,266,W,4,BRASS_D);}
const intro={
  init(){[this.bg,this.b]=mk(W,H);const b=this.b;R(b,0,0,W,H,'#1d1f1c');
    this.scr=[0,1,2,3,4,5,6,7].map(i=>['#3f8a4c','#1d2b6e','#aa3c94','#0e2036','#b4442f','#4c9ad6','#7e4a80','#56645b'][i]);},
  draw(c,t){
    c.drawImage(this.bg,0,0);const tt=t%14;
    const fl=Math.sin(t*23)>.97?.4:1;c.globalAlpha=fl;
    T(c,'KURBELHALLE',504,40,64,BRASS_D,'Silkscreen','center');T(c,'KURBELHALLE',500,36,64,BRASS,'Silkscreen','center');T(c,'KURBELHALLE',500,34,64,'#e3c77a','Silkscreen','center');
    c.globalAlpha=1;R(c,330,112,340,2,BRASS);T(c,'DREI RÄDER · SIEBZEHN SPIELE · EIN AUTOMAT',500,122,12,CREAM,'Silkscreen','center');
    const join=[3,5.4,99],joined=join.map(j=>tt>=j),n=joined.filter(Boolean).length;
    for(let i=0;i<3;i++){const x=250+i*250,y=300,j=joined[i],sp=j?(tt-join[i]<1.5?8:1.2):.3;
      R(c,x-96,196,192,270,'#24261f');R(c,x-96,196,192,3,j?PC[i]:'#3a3d38');
      bigWheel(c,x,268,56,t*sp+i,PC[i],j);
      T(c,'RAD '+(i+1),x,340,14,PC[i],'Silkscreen','center');
      if(j){const rolling=tt-join[i]<1.6,cycle=rolling?Math.floor((tt-join[i])*9)+i*4:[0,4,1][i];R(c,x-30,356,60,64,'#141512');avatar(c,x-24,358,cycle,3);T(c,AV[cycle%AV.length].n,x,426,10,rolling?'#aaa48e':CREAM,'Silkscreen','center');T(c,rolling?'RAD DREHEN':'BEREIT',x,442,10,rolling?'#aaa48e':PC[i],'Silkscreen','center');}
      else if(Math.floor(t*2)%2){T(c,'KNOPF',x,376,14,CREAM,'Silkscreen','center');T(c,'DRÜCKEN',x,396,14,CREAM,'Silkscreen','center');}}
    if(tt>=7&&tt<11){const k=3-Math.floor(tt-7);R(c,350,476,300,36,'#141512');R(c,350,476,300,2,BRASS);
      T(c,k>0?(n+' SPIELER · START IN '+k):'LOS GEHT\'S!',500,487,14,'#f2c230','Silkscreen','center');}
    else{R(c,350,476,300,36,'#141512');T(c,Math.floor(t*2)%2?'KNOPF DRÜCKEN ZUM MITSPIELEN':'',500,488,12,CREAM,'Silkscreen','center');}
    const hs='BESTE ZEITEN   DRIFT-FLITZER  NOR 01:42,3   ·   DREIPONG  ANA 5:0   ·   GIPFELRETTER  KAI 2.410 M   ·   GREIFER-GLÜCK  LEA 7 PREISE   ·   HÜRDENHELDEN  TOM 13,41 S   ·   ';
    R(c,0,H-34,W,34,'#0e0f0d');R(c,0,H-34,W,2,BRASS_D);c.save();c.beginPath();c.rect(0,H-32,W,32);c.clip();const off=(t*80)%1800;T(c,hs+hs,16-off,H-24,12,BRASS,'Silkscreen');c.restore();
    if(tt>=11){const u=ss((tt-11)/1.5),hgt=Math.round(H*(tt<12.5?u:1-ss((tt-12.5)/1.5)));R(c,0,0,W,hgt,'#3a3d38');for(let y=8;y<hgt;y+=16){R(c,0,y,W,2,'#24261f');R(c,0,y+2,W,1,'#5a6058');}R(c,0,hgt-10,W,10,BRASS);T(c,'SPIELWAHL',500,Math.max(10,hgt-60),24,CREAM,'Silkscreen','center');}
  }
};
const menu={
  init(){[this.bg,this.b]=mk(W,H);const b=this.b,r=rng(43);R(b,0,0,W,H,HALL);for(let i=0;i<500;i++)R(b,r()*W,r()*H,2,2,'#1f201c');
    R(b,0,0,W,40,'#0e0f0d');R(b,0,38,W,2,BRASS_D);T(b,'SPIELWAHL',16,12,16,BRASS);
    R(b,0,58,W,200,'#141512');for(let y=60;y<256;y+=4)R(b,0,y,W,1,'#171814');
    R(b,24,272,420,256,'#2c302d');R(b,24,272,420,2,BRASS);R(b,464,272,512,256,'#2c302d');R(b,464,272,512,2,BRASS);
    R(b,0,H-26,W,26,'#0e0f0d');this.pos=0;},
  draw(c,t){
    c.drawImage(this.bg,0,0);
    const steps=[0,2,4,6,8,10,12,14,16,18,19,17,15,13,11,9,7,5,3,1],per=2.6,cyc=steps.length*per,tt=t%cyc,si=Math.floor(tt/per),u=tt-si*per;
    const from=steps[si],to=steps[(si+1)%steps.length];const target=u<1.6?from:lerp(from,to,ss((u-1.6)/.8));this.pos=target;
    const cur=Math.round(this.pos),g=GAMES[(cur+GAMES.length)%GAMES.length];
    for(let i=-4;i<=4;i++){const gi=Math.round(this.pos)+i;if(gi<0||gi>=GAMES.length)continue;}
    const order=[];for(let gi=0;gi<GAMES.length;gi++){const d=gi-this.pos;if(Math.abs(d)>4.5)continue;order.push([gi,d]);}
    R(c,0,236,W,4,'#2a2b26');
    order.filter(([gi,d])=>Math.abs(d)<3.6).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).forEach(([gi,d])=>{const G0=GAMES[gi],sel=Math.abs(d)<.3,sc=sel?1.3:1-Math.min(.3,Math.abs(d)*.1),w=Math.round(150*sc),h=Math.round(w*.562);
      const x=Math.round(500+d*170-w/2),y=Math.round(226-h-(sel?6+Math.round(2*Math.sin(t*4)):0));
      R(c,x+6,y+6,w,h,'#0a0b09');R(c,x-3,y-3,w+6,h+6,sel?BRASS:'#3a3b34');const src=document.getElementById(G0.id);R(c,x,y,w,h,'#000');if(src){c.imageSmoothingEnabled=false;c.drawImage(src,0,0,src.width,src.height,x,y,w,h);}
      if(!sel){c.globalAlpha=.45;R(c,x,y,w,h,'#000');c.globalAlpha=1;}
      if(sel)T(c,G0.n,x+w/2,y+h+10,10,CREAM,'Silkscreen','center');});
    [['P1',RED,0],['P2',YEL,4],['P3',BLU,-1]].forEach(([l,col,av],i)=>{const x=W-300+i*96;R(c,x,6,88,28,'#1a1b18');R(c,x,6,3,28,col);T(c,l,x+10,14,10,col);if(av>=0){R(c,x+58,7,26,26,'#24261f');avatar(c,x+59,7,av,1.4);}else T(c,'FREI',x+60,14,10,'#6a6a62');});
    T(c,'2 SPIELER',W-320,14,10,CREAM,'Silkscreen','right');
    const src=document.getElementById(g.id);R(c,40,286,388,218,'#000000');if(src){c.imageSmoothingEnabled=false;c.drawImage(src,0,0,src.width,src.height,40,286,388,218);}
    for(let y=286;y<504;y+=3)R(c,40,y,388,1,'rgba(0,0,0,.18)');{const pv=g.m==='pvp',mc=pv?'#e0823c':'#3fb08f';R(c,40,506,388,20,'#1f221f');R(c,40,506,4,20,mc);T(c,pv?'GEGENEINANDER · PVP':'MITEINANDER · KOOP',52,511,10,mc);T(c,pv?'JEDER SPIELT FÜR SICH':'ALLE SPIELEN ZUSAMMEN',420,511,8,'#aaa48e','Silkscreen','right');}
    T(c,g.n,480,286,24,CREAM);T(c,g.st,480,316,10,BRASS);
    [['SPIELER',g.p],['DAUER',g.len]].forEach(([k,v],i)=>{const x=480+i*150;R(c,x,338,136,40,'#1f221f');T(c,k,x+10,344,8,'#aaa48e');T(c,v,x+10,358,14,CREAM);});
    R(c,780,338,180,40,'#1f221f');T(c,'SCHWIERIGKEIT',790,344,8,'#aaa48e');for(let k=0;k<4;k++)R(c,790+k*22,358,16,14,k<g.d?'#f2c230':'#3a3d38');
    g.w.forEach((f,i)=>{const y=392+i*40;R(c,480,y,480,34,'#1f221f');crank(c,500,y+17,f==='–'?0:t*(3+i),f==='–'?'#4a4f48':PC[i]);T(c,'RAD '+(i+1),518,y+11,12,f==='–'?'#4a4f48':PC[i]);T(c,g.sep&&i>0?'JEDER SPIELER EIN EIGENES RAD':f,600,y+11,12,f==='–'?'#6a6a62':CREAM);});
    if(g.sep){R(c,480,392+40,480,74,'#1f221f');T(c,'JEDER SPIELER STEUERT',600,446,12,CREAM);T(c,'MIT SEINEM EIGENEN RAD',600,466,12,CREAM);}
    const moving=u>=1.6;crank(c,24,H-13,moving?t*10:0,RED);T(c,'RAD 1 DREHEN = SPIEL WÄHLEN',42,H-19,10,CREAM);T(c,'KNOPF 1 = STARTEN',W-16,H-19,10,'#f2c230','Silkscreen','right');
    if(u>1.0&&u<1.6&&Math.floor(t*8)%2){R(c,380,108,240,34,'#f2c230');T(c,'SPIEL STARTET',500,119,12,'#1a1b18','Silkscreen','center');}
  }
};

/* ================= 9 KLAUS (GABELSTAPLER) ================= */
const FORK=[
"kkkkccccccccmm......",
"kkkcccccccccmmffffff",
"kkkccgggggccmm......",
"kkkccg...gccmm......",
"kkkccgggggccmm......",
"kkkcccccccccmmffffff",
"kkkkccccccccmm......",
];
const fork={
  RK:6,
  init(){[this.bg,this.b]=mk(W,H);const b=this.b,r=rng(61);
    R(b,0,0,W,H,'#8d8f8a');for(let i=0;i<2600;i++)R(b,r()*W,r()*H,2,2,r()<.5?'#858782':'#969893');for(let x=0;x<W;x+=100)R(b,x,0,1,H,'#7f817c');for(let y=0;y<H;y+=100)R(b,0,y,W,1,'#7f817c');
    R(b,0,0,720,170,'#6f716c');
    for(let k=0;k<10;k++){const x=40+k*66;R(b,x+4,44,60,100,'#5a5c58');R(b,x,40,60,100,'#2a3a6a');for(let y=58;y<136;y+=26)R(b,x+4,y,52,2,'#22305a');R(b,x,40,60,4,'#e86a2a');R(b,x,136,60,4,'#e86a2a');R(b,x,40,4,100,'#e86a2a');R(b,x+56,40,4,100,'#e86a2a');
      if(k!==this.RK)this.pal(b,x+30,112,['#c8a23a','#3c8ce8','#e8e4da','#3f8a4c'][k%4]);
      T(b,'R3-'+(k+1),x+30,26,8,'#f4f1ea','Silkscreen','center');}
    for(let x=0;x<720;x+=24){R(b,x,172,12,6,'#f2c230');R(b,x+12,172,12,6,'#1b1b1b');}
    for(let y=230;y<H;y+=10)R(b,620,y,4,6,'#f2c230');R(b,40,470,220,70,'#3a3d38');for(let x=40;x<260;x+=20)R(b,x,470,10,4,'#f2c230');T(b,'LADEZONE',150,452,10,'#3a3d38','Silkscreen','center');
    [[70,505,'#3c8ce8'],[230,505,'#3f8a4c']].forEach(([x,y,col])=>this.pal(b,x,y,col));
    [[560,360],[660,440]].forEach(([x,y])=>{R(b,x-6,y-6,14,14,'#2a2a2a');disc(b,x,y,6,'#f07a22');ring(b,x,y,4,1,'#f4f1ea');});
    R(b,740,16,244,530,'#1f221f');R(b,740,16,244,2,'#f2c230');
    this.reset();},
  pal(c,x,y,col){R(c,x-22,y-20,44,40,'#9c6b3c');for(let j=0;j<3;j++)R(c,x-22,y-16+j*12,44,3,'#7a5230');R(c,x-18,y-18,36,30,col);R(c,x-18,y-18,36,3,'rgba(255,255,255,.3)');},
  reset(){this.car=false;this.done=false;this.pt=null;this.prev=null;this.trail=[];},
  bez(p0,p1,p2,p3,u){const m=1-u;return[m*m*m*p0[0]+3*m*m*u*p1[0]+3*m*u*u*p2[0]+u*u*u*p3[0],m*m*m*p0[1]+3*m*m*u*p1[1]+3*m*u*u*p2[1]+u*u*u*p3[1]];},
  // Fahrplan: anfahren, Gabel auf Ebene 2, einfahren, anheben, zurück, absenken, rückwärts drehen, zur Ladezone, absetzen
  pose(tt){const A=[190,420],B=[466,236],P=[466,152],G1=[548,318],H1=[150,462];
    const path=(p0,p1,p2,p3,u,rev)=>{const a=this.bez(p0,p1,p2,p3,u),q=this.bez(p0,p1,p2,p3,Math.min(1,u+.01)),o=this.bez(p0,p1,p2,p3,Math.max(0,u-.01));let h=Math.atan2(q[1]-o[1],q[0]-o[0]);if(rev)h+=Math.PI;return{x:a[0],y:a[1],h};};
    if(tt<3.2)return{...path(A,[340,420],[466,360],B,ss(tt/3.2)),fh:.2};
    if(tt<4.6)return{x:B[0],y:B[1],h:-Math.PI/2,fh:lerp(.2,2.42,ss((tt-3.2)/1.4))};
    if(tt<5.8)return{x:B[0],y:lerp(B[1],P[1],ss((tt-4.6)/1.2)),h:-Math.PI/2,fh:2.42};
    if(tt<6.4)return{x:P[0],y:P[1],h:-Math.PI/2,fh:lerp(2.42,2.58,ss((tt-5.8)/.6)),pick:tt>6.1};
    if(tt<7.6)return{x:P[0],y:lerp(P[1],B[1],ss((tt-6.4)/1.2)),h:-Math.PI/2,fh:2.58};
    if(tt<8.8)return{x:B[0],y:B[1],h:-Math.PI/2,fh:lerp(2.58,.3,ss((tt-7.6)/1.2))};
    if(tt<10.6)return{...path(B,[466,300],[500,318],G1,ss((tt-8.8)/1.8),true),fh:.3};
    if(tt<13.6)return{...path(G1,[360,318],[150,340],H1,ss((tt-10.6)/3)),fh:.3};
    if(tt<14.4)return{x:H1[0],y:H1[1],h:Math.PI/2,fh:lerp(.3,.02,ss((tt-13.6)/.8)),drop:tt>14.1};
    return{x:H1[0],y:lerp(H1[1],410,ss((tt-14.4)/1.6)),h:Math.PI/2,fh:.02};},
  side(c,t,fh,dist){const ix=752,iy=40,gy=iy+236,M=45.8;R(c,ix,iy,220,250,'#2c302d');T(c,'REGAL R3-7 · SEITENANSICHT',ix+8,iy+6,8,'#f2c230');
    R(c,ix,gy,220,14,'#3a3d38');for(let x=ix;x<ix+220;x+=14)R(c,x,gy,7,2,'#4a4d48');
    const rx=ix+150;R(c,rx,iy+40,4,gy-iy-40,'#2a3a6a');R(c,rx+60,iy+40,4,gy-iy-40,'#2a3a6a');
    const cols=['#c8a23a','#3f8a4c',null,'#e8e4da'];
    for(let l=0;l<4;l++){const y=gy-l*55;if(l)R(c,rx,y,64,4,'#e86a2a');T(c,dec(l*1.2,1)+' M',rx-4,y-10,8,'#aaa48e','Silkscreen','right');
      const col=l===2?(this.car||this.done?null:'#e84a3c'):cols[l];if(col){R(c,rx+8,y-6,48,6,'#9c6b3c');R(c,rx+12,y-26,40,20,col);R(c,rx+12,y-26,40,2,'rgba(255,255,255,.3)');}
      if(l===2&&!this.car&&!this.done&&Math.floor(t*3)%2){R(c,rx+4,y-30,56,2,'#7fd17f');R(c,rx+4,y-2,56,2,'#7fd17f');}}
    // Stapler von der Seite, Gabel nach rechts
    const mx=Math.round(clamp(rx+6-(dist-2)*.75,ix+92,rx+6)),K='#1b1b1b',Y='#e8b32a',YD='#b88a16';
    disc(c,mx-62,gy-9,9,K);disc(c,mx-62,gy-9,4,'#6a6d75');disc(c,mx-18,gy-12,12,K);disc(c,mx-18,gy-12,5,'#6a6d75');
    R(c,mx-80,gy-36,72,20,Y);R(c,mx-80,gy-20,72,4,YD);disc(c,mx-78,gy-28,9,'#3a3a3a');R(c,mx-86,gy-36,10,18,'#3a3a3a');
    R(c,mx-80,gy-54,30,18,Y);R(c,mx-80,gy-54,30,3,'#ffd65a');
    R(c,mx-52,gy-44,18,4,'#2a2a2a');R(c,mx-52,gy-60,4,18,'#2a2a2a');
    disc(c,mx-41,gy-66,6,'#f0c8a0');R(c,mx-47,gy-74,13,5,'#f4f1ea');R(c,mx-45,gy-63,8,2,'#4a2a1a');R(c,mx-46,gy-58,10,14,'#3a5a8a');R(c,mx-38,gy-54,10,3,'#3a5a8a');
    ln(c,mx-30,gy-48,mx-25,gy-58,2,'#2a2a2a');
    R(c,mx-60,gy-102,3,66,'#2a2a2a');R(c,mx-22,gy-102,3,68,'#2a2a2a');R(c,mx-62,gy-104,44,4,'#2a2a2a');for(let k=0;k<4;k++)R(c,mx-56+k*10,gy-102,2,3,'#4a4a4a');
    R(c,mx-10,gy-114,5,110,'#6a6d75');R(c,mx-10,gy-114,1,110,'#9a9da5');
    const fy=Math.round(gy-4-fh*M);
    if(fy-30<gy-114)R(c,mx-6,fy-34,4,gy-114-(fy-34)+6,'#8a8d95');
    R(c,mx-4,fy-28,4,30,'#4a4d55');for(let k=0;k<3;k++)R(c,mx-4,fy-26+k*9,10,2,'#4a4d55');
    R(c,mx,fy-2,44,4,'#9a9da5');R(c,mx,fy-2,44,1,'#c8cbd2');
    if(this.car){R(c,mx+2,fy-8,48,6,'#9c6b3c');R(c,mx+6,fy-28,40,20,'#e84a3c');R(c,mx+6,fy-28,40,2,'rgba(255,255,255,.3)');}
    T(c,'GABEL '+dec(fh,2)+' M',ix+212,iy+20,10,'#f4f1ea','Silkscreen','right');},
  draw(c,t){const tt=t%16;if(this.ltt!=null&&tt<this.ltt)this.reset();this.ltt=tt;const dt=clamp(t-(this.pt??t),0,.05);this.pt=t;
    const p=this.pose(tt);if(p.pick)this.car=true;if(p.drop&&this.car){this.car=false;this.done=true;}
    let v=0,st=0;if(this.prev&&dt>0){const dx=p.x-this.prev.x,dy=p.y-this.prev.y,sp=Math.hypot(dx,dy)/dt,fw=dx*Math.cos(p.h)+dy*Math.sin(p.h);v=fw>=0?sp:-sp;let dh=p.h-this.prev.h;while(dh>Math.PI)dh-=2*Math.PI;while(dh<-Math.PI)dh+=2*Math.PI;st=sp>1?clamp(-dh/dt*52/Math.max(10,v),-.7,.7):0;}
    this.vv=lerp(this.vv||0,v,.2);this.ss=lerp(this.ss||0,st,.2);this.prev=p;
    const ca=Math.cos(p.h),sa=Math.sin(p.h),rx=p.x-ca*30,ry=p.y-sa*30;if(Math.abs(v)>2){this.trail.push([rx,ry]);if(this.trail.length>220)this.trail.shift();}
    c.drawImage(this.bg,0,0);
    const tx=40+this.RK*66+30;
    if(!this.car&&!this.done){this.pal(c,tx,112,'#e84a3c');if(Math.floor(t*3)%2){R(c,tx-30,40,60,2,'#7fd17f');R(c,tx-30,138,60,2,'#7fd17f');}}
    if(this.done){const dx=150+Math.cos(Math.PI/2)*40,dy=462+40;this.pal(c,dx,dy,'#e84a3c');}
    this.trail.forEach(([x,y],i)=>{if(i%3)return;R(c,x-1,y-1,2,2,'#7a7c77');});
    // Schatten dreht mit
    rspr(c,FORK,mono({k:1,c:1,g:1,m:1,f:1},'rgba(0,0,0,.22)'),p.x+7,p.y+9,p.h,4,1);
    for(const sd of[-1,1]){const fx=p.x+ca*6-sa*sd*17,fy=p.y+sa*6+ca*sd*17;rspr(c,['kkkkkk','kkkkkk'],{k:'#111111'},fx,fy,p.h,4,1);
      const wx=p.x-ca*30-sa*sd*15,wy=p.y-sa*30+ca*sd*15;rspr(c,['kkkk','kkkk'],{k:'#111111'},wx,wy,p.h-this.ss,4,1);}
    rspr(c,FORK,{k:'#3a3a3a',c:'#e8b32a',g:'#2a2a2a',m:'#6a6d75',f:'#9a9da5'},p.x,p.y,p.h,4,1);
    disc(c,p.x-ca*10,p.y-sa*10,6,'#2a2a2a');disc(c,p.x-ca*10,p.y-sa*10,4,'#f4f1ea');
    if(this.car){const px=p.x+ca*40,py=p.y+sa*40;rspr(c,['pppppppppppp','prrrrrrrrrrp','prrrrrrrrrrp','prrrrrrrrrrp','prrrrrrrrrrp','prrrrrrrrrrp','prrrrrrrrrrp','pppppppppppp'],{p:'#9c6b3c',r:'#e84a3c'},px,py,p.h,4,1);}
    const dist=this.done?999:Math.hypot(p.x-466,p.y-152);
    this.side(c,t,p.fh,this.car?Math.max(2,dist):dist);
    const roles=[['RAD 1','LENKUNG (HECK)',RED,Math.round(this.ss*57)+'°',this.ss*3],['RAD 2','HUBMAST',YEL,dec(p.fh,2)+' M',p.fh*4],['RAD 3','FAHRT',BLU,(this.vv>=-1?'VOR ':'ZURÜCK ')+Math.round(Math.abs(this.vv)/10)+' KM/H',t*this.vv*.08]];
    roles.forEach(([a,l,col,val,an],k)=>{const y=310+k*56;R(c,752,y,220,48,'#2c302d');R(c,752,y,3,48,col);crank(c,772,y+24,an,col);T(c,a,790,y+8,10,col);T(c,l,790,y+22,8,'#efe6cf');T(c,val,964,y+34,10,'#f4f1ea','Silkscreen','right');});
    R(c,752,480,220,56,'#2c302d');T(c,'AUFTRAG 4/9',760,488,8,'#aaa48e');T(c,'AUSLAGERN R3-7',760,502,12,'#f4f1ea');T(c,'EBENE 2 (2,4 M) → LADEZONE',760,520,8,'#f2c230');
    if(tt>6.1&&tt<8){R(c,250,240,220,30,'#f2c230');T(c,'PALETTE AUFGENOMMEN',360,249,10,'#1b1b1b','Silkscreen','center');}
    if(tt>14.1&&tt<15.6){R(c,250,240,220,30,'#7fd17f');T(c,'ABGELIEFERT',360,249,10,'#1b1b1b','Silkscreen','center');}
    if(this.vv<-5&&Math.floor(t*4)%2){R(c,p.x-ca*44-4,p.y-sa*44-4,8,8,'#f2a21c');}
  }
};

/* ================= 10 KUTTERKRIEG ================= */
const net={
  init(){[this.bg,this.b]=mk(W,H);const b=this.b,r=rng(73);
    R(b,0,0,W,H,'#e9e2c8');for(let i=0;i<1600;i++)R(b,r()*W,r()*H,2,2,r()<.5?'#e2dac0':'#efe8d0');
    for(let k=0;k<7;k++){for(let x=0;x<W;x+=2){const y=60+k*72+18*Math.sin(x*.008+k)+10*Math.sin(x*.021+k*2);R(b,x,y,2,1,k<2?'#b8c8c8':'#a8bcc4');}}
    for(let i=0;i<70;i++){T(b,String(5+Math.floor(r()*40)),r()*W,r()*H,8,'#8aa0aa');}
    for(let x=0;x<W;x+=100)R(b,x,0,1,H,'#c9c0a4');for(let y=0;y<H;y+=100)R(b,0,y,W,1,'#c9c0a4');
    const cx=900,cy=470;ring(b,cx,cy,40,1,'#6a6a5a');for(let k=0;k<16;k++){const a=k*Math.PI/8,l=k%4?20:40;ln(b,cx,cy,cx+Math.cos(a)*l,cy+Math.sin(a)*l,1,'#6a6a5a');}T(b,'N',cx,cy-56,10,'#6a6a5a','Silkscreen','center');
    R(b,0,0,W,4,'#3a3a2a');R(b,0,H-4,W,4,'#3a3a2a');R(b,0,0,4,H,'#3a3a2a');R(b,W-4,0,4,H,'#3a3a2a');
    T(b,'SEEKARTE · FANGGEBIET 7',20,H-22,8,'#6a6a5a');
    this.fish=Array.from({length:60},()=>({x:200+Math.random()*600,y:120+Math.random()*340,a:Math.random()*6,s:.6+Math.random()*.6,caught:0}));
    this.boats=[0,1,2].map(i=>({i,trail:[],tang:0,score:[12,4,7][i],x:0,y:0,h:0}));this.pops=[];this.areas=[];},
  path(i,t){if(i===0)return[330+190*Math.cos(t*.5),280+150*Math.sin(t*.5)];if(i===1)return[640+250*Math.sin(t*.37),280+170*Math.sin(t*.53+1)];return[520+340*Math.cos(t*.29+2),300+120*Math.sin(t*.61)];},
  draw(c,t){const dt=clamp(t-(this.pt??t),0,.05);this.pt=t;c.drawImage(this.bg,0,0);
    this.areas=this.areas.filter(a=>(a.l-=dt)>0);this.areas.forEach(a=>{c.globalAlpha=Math.min(.35,a.l*.3);c.fillStyle=PC[a.i];c.beginPath();a.pts.forEach(([x,y],k)=>k?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();c.globalAlpha=1;});
    this.fish.forEach(f=>{if(f.caught>0){f.caught-=dt;if(f.caught<=0){f.x=200+Math.random()*600;f.y=120+Math.random()*340;}return;}f.a+=(Math.random()-.5)*.3;f.x+=Math.cos(f.a)*20*f.s*dt;f.y+=Math.sin(f.a)*20*f.s*dt;f.x=clamp(f.x,40,960);f.y=clamp(f.y,40,520);
      const d=Math.cos(f.a)>0?1:-1;R(c,f.x-3,f.y-1,6,3,'#5a7a8a');R(c,f.x-3-d*3,f.y-2,2,5,'#5a7a8a');R(c,f.x+d*2,f.y-1,1,1,'#1a1a1a');});
    this.boats.forEach(B=>{const [x,y]=this.path(B.i,t),[x2,y2]=this.path(B.i,t+.05);B.h=Math.atan2(y2-y,x2-x);
      if(B.tang>0){B.tang-=dt;B.x=x;B.y=y;return;}B.x=x;B.y=y;const lp=B.trail[B.trail.length-1];if(lp&&Math.hypot(lp[0]-x,lp[1]-y)>40)B.trail=[];if(!lp||Math.hypot(lp[0]-x,lp[1]-y)>4){B.trail.push([x,y]);if(B.trail.length>420)B.trail.shift();}
      for(const O of this.boats){const tr=O.trail,lim=O===B?tr.length-25:tr.length;for(let k=0;k<lim;k+=2){if(Math.abs(tr[k][0]-x)<5&&Math.abs(tr[k][1]-y)<5){if(O===B&&tr.length>120){const pts=tr.slice(k);let n=0;this.fish.forEach(f=>{if(f.caught<=0&&inPoly(f.x,f.y,pts)){f.caught=1.2;n++;}});B.score+=n;this.areas.push({pts,i:B.i,l:1.5});this.pops.push({x,y,txt:'FANG +'+n,col:PC[B.i],l:1.4});B.trail=[];}
          else if(O!==B){B.tang=1.6;B.trail=[];this.pops.push({x,y,txt:'VERHEDDERT!',col:'#1a1a1a',l:1.4});}return;}}}});
    this.boats.forEach(B=>{const tr=B.trail,col=PC[B.i],dk=['#7a221a','#8a6610','#1a4078'][B.i];
      const gap=k=>Math.abs(tr[k][0]-tr[k-1][0])+Math.abs(tr[k][1]-tr[k-1][1])>24;
      for(let k=1;k<tr.length;k++){if(!gap(k))ln(c,tr[k-1][0],tr[k-1][1],tr[k][0],tr[k][1],5,dk);}
      for(let k=1;k<tr.length;k++){if(!gap(k))ln(c,tr[k-1][0],tr[k-1][1],tr[k][0],tr[k][1],3,col);}
      for(let k=2;k<tr.length;k+=3){const [x0,y0]=tr[k-2],[x1,y1]=tr[k],a=Math.atan2(y1-y0,x1-x0),nx=-Math.sin(a),ny=Math.cos(a);ln(c,tr[k][0]-nx*4,tr[k][1]-ny*4,tr[k][0]+nx*4,tr[k][1]+ny*4,1,dk);}
      for(let k=4;k<tr.length;k+=8){const [x,y]=tr[k];disc(c,x,y,4,dk);disc(c,x,y,3,(k/8|0)%2?'#f4f1ea':'#1a1a1a');R(c,x-1,y-2,2,1,'#ffffff');}
      if(tr.length&&B.tang<=0){const [lx,ly]=tr[tr.length-1],sx=B.x-Math.cos(B.h)*22,sy=B.y-Math.sin(B.h)*22;ln(c,sx,sy,lx,ly,1,'#2a2a2a');}});
    this.boats.forEach(B=>{if(B.tang>0)return;const ca=Math.cos(B.h),sa=Math.sin(B.h),nx=-sa,ny=ca;
      for(let k=1;k<14;k++){const d=20+k*5,sp=3+k*1.8,al=1-k/14;c.globalAlpha=al*.8;for(const sd of[-1,1]){const x=B.x-ca*d+nx*sp*sd,y=B.y-sa*d+ny*sp*sd;R(c,x-1,y-1,3,2,'#ffffff');}}c.globalAlpha=.5;for(let k=0;k<6;k++){R(c,B.x-ca*(22+k*4)+(Math.random()-.5)*4,B.y-sa*(22+k*4)+(Math.random()-.5)*4,2,2,'#ffffff');}c.globalAlpha=1;
      R(c,B.x+bow(B.h,15)[0]-1,B.y+bow(B.h,15)[1]-1,2,2,'#ffffff');});
    this.boats.forEach(B=>{const col=PC[B.i],dk=['#7a221a','#8a6610','#1a4078'][B.i],ang=B.h+(B.tang>0?Math.sin(t*14)*.4:0);
      const HULL=["....kkkkkkkkkkkkkkkkk.......","..kkhhhhhhhhhhhhhhhhhkkk....",".khhssssssssssssshhhhhhhkk..","khsddddddddddddddsshhhhhhhk.","khsdnnndddmddwwwwwwshhhhhhhk","khsdnnndddmddwggggwshhhhhhhhk".slice(0,28),"khsdnnndddmddwwwwwwshhhhhhhk","khsddddddddddddddsshhhhhhhk.",".khhssssssssssssshhhhhhhkk..","..kkhhhhhhhhhhhhhhhhhkkk....","....kkkkkkkkkkkkkkkkk......."];
      c.globalAlpha=.25;rspr(c,HULL,mono({k:1,h:1,s:1,d:1,n:1,m:1,w:1,g:1},'#3a3a2a'),B.x+3,B.y+4,ang,2,1);c.globalAlpha=1;
      const mx=B.x-Math.cos(ang)*4,my=B.y-Math.sin(ang)*4,px=-Math.sin(ang),py=Math.cos(ang);
      rspr(c,HULL,{k:'#1a1a1a',h:col,s:dk,d:'#c8a06a',n:'#3f6a4a',m:'#3a2a1a',w:'#f4f1ea',g:'#7fc4e8'},B.x,B.y,ang,2,1);
      if(B.tang>0&&Math.floor(t*6)%2){ring(c,B.x,B.y,22,2,'#1a1a1a');T(c,'?!',B.x,B.y-36,12,'#1a1a1a','Silkscreen','center');}});
    this.pops=this.pops.filter(p=>(p.l-=dt)>0);this.pops.forEach(p=>{R(c,p.x-60,p.y-36-(1.4-p.l)*20,120,16,'#f4f1ea');T(c,p.txt,p.x,p.y-33-(1.4-p.l)*20,10,p.col,'Silkscreen','center');});
    R(c,16,16,330,46,'#f4f1ea');R(c,16,16,330,2,'#3a3a2a');T(c,'KUTTERKRIEG',26,22,14,'#3a3a2a');T(c,'NETZ IST MAUER · SCHLEIFE SCHLIESSEN = FANG',26,42,8,'#6a6a5a');
    this.boats.forEach((B,k)=>{const x=W-326+k*104;R(c,x,16,96,46,'#f4f1ea');R(c,x,16,96,3,PC[k]);R(c,x+6,24,30,32,'#e9e2c8');avatar(c,x+7,23,[0,4,1][k],1.7);T(c,'P'+(k+1),x+42,24,10,PC[k]);T(c,B.score+' FISCHE',x+42,42,8,'#3a3a2a');});
  }
};
function bow(h,d){return[Math.cos(h)*d,Math.sin(h)*d];}
function inPoly(x,y,p){let ins=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [xi,yi]=p[i],[xj,yj]=p[j];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))ins=!ins;}return ins;}

/* ================= 11 SPRUNGTUCH ================= */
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
const jump={
  LAND:[210,290,370,450,530,610,690,770,850],SY:452,
  init(){[this.bg,this.b]=mk(W,H);const b=this.b,r=rng(91);
    ['#4a4654','#4f4b59','#54505e','#5a5562','#605a66','#665e68'].forEach((col,i)=>R(b,0,i*80,W,80,col));
    for(let x=180;x<W;){const w=60+r()*80,h=240+r()*160;R(b,x,470-h,w,h,'#3c3844');R(b,x,470-h,w,3,'#46424e');for(let k=0;k<6;k++)if(r()<.5)R(b,x+8+r()*(w-18),470-h+16+r()*(h-40),6,8,'#6a6050');x+=w+3;}
    R(b,0,470,W,92,'#3a363e');R(b,0,470,W,4,'#55505a');for(let x=0;x<W;x+=40)R(b,x,520,20,3,'#5f5a62');
    R(b,20,60,150,410,'#8a3a2a');for(let y=60;y<470;y+=8){R(b,20,y,150,1,'#6a2a1e');for(let x=20+(y/8%2)*8;x<170;x+=16)R(b,x,y,1,8,'#6a2a1e');}
    R(b,14,50,162,12,'#4a2a1e');for(let j=0;j<4;j++)for(let k=0;k<2;k++){R(b,40+k*70,90+j*90,44,50,'#1a1014');R(b,40+k*70,90+j*90,44,3,'#c8a08a');}
    for(let j=0;j<4;j++)for(let k=0;k<2;k++){const x=40+k*70,y=140+j*90;R(b,x-6,y,56,6,'#d8b89a');R(b,x-6,y,56,2,'#f0d8bc');R(b,x-4,y+6,52,2,'#5a2418');}
    for(const x of[40,146])R(b,x,40,4,12,'#3a3a3a');R(b,28,12,134,32,'#f4f1ea');R(b,30,14,130,28,'#3f8a4c');T(b,'TIERHEIM',95,20,14,'#f4f1ea','Silkscreen','center');R(b,32,38,126,2,'#2f6a3a');
    R(b,904,392,92,70,'#f4f1ea');R(b,904,392,92,6,'#c8382c');R(b,960,404,30,24,'#9fd4f2');R(b,912,410,40,40,'#2a2a2a');R(b,920,418,24,6,'#c8382c');R(b,929,412,6,18,'#c8382c');disc(b,922,464,9,'#1a1a1a');disc(b,976,464,9,'#1a1a1a');T(b,'TIERRETTUNG',950,378,8,'#f4f1ea','Silkscreen','center');
    [410,650].forEach(x=>{for(let y=474;y<560;y+=10)R(b,x,y,3,6,'#6a656e');});
    this.an=[];this.sp=0;this.n=0;this.hearts=3;this.score=1240;this.pops=[];this.sheet=[210,450,690];this.sag=[0,0,0];this.hurt=[];this.boom=[];this.WIN={tur:[132,230],cat:[132,320],dog:[132,410],bomb:[132,140]};this.hide={tur:0,cat:0,dog:0};},
  seg(a,k){if(k===0)return[[a.sx,a.sy-12],[this.LAND[0],this.SY]];const x0=this.LAND[k-1];if(k===9)return[[x0,this.SY],[946,420]];return[[x0,this.SY],[this.LAND[k],this.SY]];},
  pos(a){const [[x0,y0],[x1,y1]]=this.seg(a,a.k),u=a.u,h=a.k===0?a.T.h*.4:a.T.h;return[lerp(x0,x1,u),lerp(y0,y1,u)-4*h*u*(1-u)];},
  draw(c,t){const dt=clamp(t-(this.pt??t),0,.05);this.pt=t;c.drawImage(this.bg,0,0);
    const ks=['tur','cat','dog'],pick=n=>n%20===0?'bomb':ks[Math.floor(Math.random()*3)];if(this.nextTy==null)this.nextTy=pick(1);this.sp-=dt;if(this.sp<=0){const n=++this.n,ty=this.nextTy;this.nextTy=pick(n+1);const W0=this.WIN[ty];this.an.push({ty,T:JT[ty],k:0,u:0,sx:W0[0],sy:W0[1],miss:ty!=='bomb'&&n%7===0});this.hide[ty]=1.1;this.sp=1.4+Math.random()*1.1;}
    this.an.forEach(a=>{a.u+=dt/(a.k===0?a.T.T*.7:a.T.T);if(a.u>=1){const li=a.k;if(a.ty==='bomb'){if(li<9){const z=Math.floor(li/3);if(Math.abs(this.sheet[z]-this.LAND[li])>30){a.dead=true;this.boom.push({x:this.LAND[li],y:this.SY+4,l:.9,big:false});this.score+=20;this.pops.push({x:this.LAND[li],y:this.SY-50,txt:'BUMM · ENTSCHÄRFT +20',col:'#ffd77a',l:1.4});return;}this.sag[z]=1;a.k++;a.u=0;return;}a.dead=true;this.boom.push({x:946,y:420,l:1.2,big:true});this.hearts=Math.max(0,this.hearts-1);this.pops.push({x:930,y:360,txt:'BOMBE IM WAGEN! −1 HERZ',col:'#e84a3c',l:1.6});return;}
      if(li<9){const z=Math.floor(li/3);if(a.miss&&li===4){a.dead=true;this.hurt.push({x:this.LAND[li],ty:a.ty,l:2.2});this.hearts=Math.max(0,this.hearts-1);this.pops.push({x:this.LAND[li],y:this.SY-40,txt:'AUA! −1 HERZ',col:'#ffd77a',l:1.4});return;}this.sag[z]=1;this.score+=10;}else{a.dead=true;this.score+=100;this.pops.push({x:946,y:370,txt:a.T.n+' GERETTET',col:'#7fd17f',l:1.4});return;}a.k++;a.u=0;}});
    this.an=this.an.filter(a=>!a.dead);
    for(let z=0;z<3;z++){let best=null,bt=9,avoid=null;this.an.forEach(a=>{const li=a.k;if(li<9&&Math.floor(li/3)===z){const rem=(1-a.u)*a.T.T;if(a.ty==='bomb'){if(rem<.6&&!(this.n%11===0))avoid=this.LAND[li];return;}if(!(a.miss&&li===4)&&rem<bt){bt=rem;best=this.LAND[li];}}});let tg=best??this.LAND[z*3+1];if(avoid!=null&&Math.abs(tg-avoid)<40)tg=avoid+(avoid<this.LAND[z*3+2]?80:-80);const d=tg-this.sheet[z];this.sheet[z]+=Math.sign(d)*Math.min(Math.abs(d),380*dt);this.sag[z]=Math.max(0,this.sag[z]-dt*4);}
    c.globalAlpha=.14;disc(c,95,250,190,'#ff8a3a');c.globalAlpha=1;
    for(let k=0;k<7;k++){const y=40-((t*26+k*36)%150),x=172+k*8+Math.sin(t+k)*10;c.globalAlpha=.3;disc(c,x,y,12+k%3*5,'#2a2630');c.globalAlpha=1;}
    for(let k=0;k<14;k++){const fx=24+((k*37)%140),fy=60+((k*53)%380),fl=Math.sin(t*12+k)*3;if(fy%90<52&&!(fx>100&&fx<160&&fy>170&&fy<240)){R(c,fx,fy-8-fl,10,12,'#f07a22');R(c,fx+2,fy-4-fl,6,8,'#ffd04a');}}
    [[135,141,3.2],[63,321,2.8]].forEach(([x,y,s2],k)=>flame(c,x,y,s2,t,k));
    ['tur','cat','dog'].forEach(ty=>{if(this.nextTy!==ty||this.sp>.9)return;const [x,y]=this.WIN[ty],T=JT[ty];spr(c,T.rows,T.pal,x-T.rows[0].length*T.s/2,y-T.rows.length*T.s,T.s);});
    this.an.forEach(a=>{for(let u=0;u<=1;u+=.06){const [x,y]=this.pos({...a,u});R(c,x-1,y-1,2,2,'#ffffff22');}});
    this.an.forEach(a=>{const [x,y]=this.pos(a),T=a.T;if(a.ty==='bomb'){const bl=Math.floor(t*6)%2;c.globalAlpha=bl?.35:.15;disc(c,x,y-6,26,'#e84a3c');c.globalAlpha=1;rspr(c,T.rows,T.pal,x,y-10,Math.sin(a.u*Math.PI*2)*.25,T.s,1);const sp=Math.floor(t*14)%3;disc(c,x+8,y-32,4+sp,sp?'#ffd04a':'#ffffff');for(let k=0;k<4;k++){const an=t*9+k*1.57;R(c,x+8+Math.cos(an)*8,y-32+Math.sin(an)*8,2,2,'#ffb02a');}}
      else rspr(c,T.rows,T.pal,x,y-10,a.u*Math.PI*2,T.s,1);});
    this.boom=this.boom.filter(q=>(q.l-=dt)>0);this.boom.forEach(q=>{const u=1-q.l/(q.big?1.2:.9),rr=Math.round((q.big?60:34)*Math.sqrt(u));disc(c,q.x,q.y-rr*.4,rr,u<.3?'#ffd04a':'#f07a22');disc(c,q.x,q.y-rr*.4,Math.round(rr*.6),u<.5?'#fff2a0':'#6a5a6a');for(let k=0;k<8;k++){const a=k*.785;R(c,q.x+Math.cos(a)*rr*1.3,q.y-rr*.4+Math.sin(a)*rr*.9,4,4,'#3a3440');}});
    this.hurt=this.hurt.filter(h=>(h.l-=dt)>0);this.hurt.forEach(h=>{const T=JT[h.ty];spr(c,T.rows,T.pal,h.x-15,this.SY+6,T.s);R(c,h.x-8,this.SY+4,16,4,'#f4f1ea');R(c,h.x-2,this.SY+2,4,8,'#f4f1ea');for(let k=0;k<3;k++){const a=t*4+k*2.1;R(c,h.x+Math.cos(a)*14,this.SY-6+Math.sin(a)*4,3,3,'#ffd77a');}});
    this.LAND.forEach((x,i)=>{R(c,x-2,this.SY+22,4,4,PC[Math.floor(i/3)]+'88');});
    for(let z=0;z<3;z++){const x=this.sheet[z],col=PC[z],sg=Math.round(this.sag[z]*8);
      for(const sd of[-1,1]){const px=x+sd*34;R(c,px-5,this.SY-4,10,16,col);R(c,px-4,this.SY-14,8,9,'#e0a982');R(c,px-6,this.SY-18,12,5,col);R(c,px-5,this.SY+12,4,10,'#2a2a3a');R(c,px+1,this.SY+12,4,10,'#2a2a3a');}
      for(let k=-28;k<=28;k+=2){const yy=this.SY+2+Math.round(sg*(1-(k/28)**2));R(c,x+k,yy,2,3,Math.floor((k+28)/8)%2?'#f4f1ea':'#c8382c');}}
    for(let z=0;z<3;z++){const x=this.LAND[z*3+1];R(c,x-90,524,180,30,'#2a262e');R(c,x-90,524,3,30,PC[z]);R(c,x-84,527,24,24,'#1a1418');avatar(c,x-83,526,[0,4,1][z],1.4);T(c,'P'+(z+1)+' · 3 POSITIONEN',x-54,534,8,PC[z]);}
    R(c,380,14,240,40,'#2a262ecc');T(c,'FLAMMENHÖLLE',390,20,12,'#ffd77a');T(c,'PUNKTE '+this.score,390,38,10,'#f4f1ea');for(let k=0;k<3;k++){R(c,578+k*14,22,10,8,k<this.hearts?'#e84a3c':'#4a3a4a');}
    R(c,700,12,284,70,'#2a262ecc');[['tur','SCHILDKRÖTE · LEICHT, HOHER BOGEN'],['cat','KATZE · MITTEL'],['dog','HUND · SCHWER, FLACH'],['bomb','BOMBE · FALLEN LASSEN!']].forEach(([ty,l],k)=>{const T2=JT[ty];spr(c,T2.rows,T2.pal,708,18+k*16,1.4);T(c,l,730,19+k*16,8,ty==='bomb'?'#ffd77a':'#f4f1ea');});
    this.pops=this.pops.filter(p=>(p.l-=dt)>0);this.pops.forEach(p=>T(c,p.txt,p.x,p.y-(1.4-p.l)*24,10,p.col,'Silkscreen','center'));
    if(this.hearts===0)this.hearts=3;}
};

/* ================= 12 PETRI HEIL ================= */
const FISHT={rot:{c:'#c8c8d0',f:'#e84a3c',w:26,h:10,n:'ROTAUGE',kg:.3},bar:{c:'#8aa04a',f:'#e86a2a',w:36,h:15,n:'BARSCH',stripes:1,kg:.8},hecht:{c:'#6a8a4a',f:'#5a7a3a',w:74,h:15,n:'HECHT',spots:1,kg:4.2},karp:{c:'#c8a04a',f:'#a8803a',w:54,h:24,n:'KARPFEN',kg:5.6}};
function fishDraw(c,x,y,ty,dir,t,ang){if(ty==='boot'){R(c,x-8,y-14,14,20,'#2f6a3a');R(c,x-8,y+2,24,8,'#2f6a3a');R(c,x-8,y-14,14,3,'#4f8a5a');R(c,x+12,y+6,4,4,'#1f4a2a');return;}
  const F=FISHT[ty],w=F.w,h=F.h,d=dir;x=Math.round(x);y=Math.round(y);
  for(let j=0;j<h;j+=2){const u=(j/(h-1))*2-1,ww=Math.round(w*.5*Math.sqrt(Math.max(0,1-u*u)));R(c,x-ww,y-h/2+j,ww*2,2,j<h*.45?F.c:j>h*.7?'#e8e8e0':F.c);}
  if(F.stripes)for(let k=-2;k<=2;k++)R(c,x+k*6,y-h/2+2,2,h-4,'#4a5a2a');if(F.spots)for(let k=-3;k<=3;k++)R(c,x+k*8,y-2+(k%2)*3,2,2,'#c8d8a0');
  const tw=Math.round(Math.sin(t*10)*2),tx=x-d*w*.5;for(let k=0;k<h*.8;k+=2)R(c,tx-d*(k*.6),y-k/2+tw,2,k+2,F.f);
  R(c,x+d*w*.32-1,y-h*.18,3,3,'#1a1414');R(c,x+d*w*.32,y-h*.18,1,1,'#ffffff');R(c,x-3,y-h/2-3,8,3,F.f);}
const fishg={
  A:[140,470,800],SPEC:[['hecht','bar','rot'],['bar','karp','rot'],['karp','rot','boot']],SURF:176,
  init(){[this.bg,this.b]=mk(W,H);const b=this.b,r=rng(57);
    ['#9fd0ee','#acd7f0','#bde0f3'].forEach((col,i)=>R(b,0,i*40,W,40,col));[[230,40],[640,28],[900,56]].forEach(([x,y])=>{[[0,0,14],[18,-6,18],[38,0,14]].forEach(([dx,dy,rr])=>disc(b,x+dx,y+dy,rr,'#ffffff'));});
    for(let x=0;x<W;x+=4){const h=14+Math.sin(x*.03)*6+Math.sin(x*.11)*3;R(b,x,118-h,4,h,'#4f8a42');}for(let i=0;i<20;i++){const x=r()*W;disc(b,x,108,10+r()*8,'#3f7a38');}
    R(b,0,118,W,14,'#5a9a4a');R(b,0,144,W,32,'#4f7a4a');for(let x=0;x<W;x+=3)R(b,x,144+((x*7)%9),2,3,'#5f8a52');
    const wb=['#5ab4cc','#4ca6c0','#3e98b4','#328aa6','#287c98','#206e8a','#1a607a','#15526a'];wb.forEach((col,i)=>R(b,0,this.SURF+i*43,W,43,col));
    for(let x=0;x<W;x+=2){const y=Math.round(512+10*Math.sin(x*.013)+5*Math.sin(x*.05));R(b,x,y,2,H-y,'#c8a870');R(b,x,y,2,2,'#dcc08a');}
    for(let i=0;i<300;i++)R(b,r()*W,522+r()*40,2,2,r()<.5?'#b89860':'#a8884f');
    [[120,508,20],[960,500,26]].forEach(([x,y,s])=>{disc(b,x,y,s,'#6a6a62');disc(b,x-s*.3,y-s*.3,Math.round(s*.4),'#8a8a80');});
    R(b,520,488,90,22,'#6a4a2a');R(b,524,484,82,6,'#8a6a42');R(b,540,476,6,14,'#5a3a1a');for(let x=524;x<606;x+=12)R(b,x,490,2,18,'#4a3018');R(b,600,470,4,30,'#5a3a1a');ln(b,602,470,640,454,2,'#5a3a1a');
    ring(b,300,500,16,6,'#2a2a2a');ring(b,300,500,10,1,'#3a3a3a');
    for(let k=0;k<26;k++){const x=k<13?4+k*7:W-90+(k-13)*7,h=120+((k*37)%60);R(b,x,this.SURF+60-h,3,h+120,'#5a7a3a');R(b,x-1,this.SURF+60-h,5,14,'#7a5a2a');}
    R(b,0,130,W,14,'#8a6a42');for(let x=0;x<W;x+=40){R(b,x,130,38,14,'#9a7a4a');R(b,x,130,38,2,'#b89a62');}for(let x=20;x<W;x+=160)R(b,x,144,10,400,'#6a4a2a');
    b.globalAlpha=.07;for(let k=0;k<5;k++)for(let y=this.SURF;y<500;y+=2){const x=120+k*190+(y-this.SURF)*.4;R(b,x,y,30,2,'#ffffff');}b.globalAlpha=1;
    this.amb=[{ty:'rot',x:300,y:290,d:1,s:30},{ty:'rot',x:330,y:298,d:1,s:30},{ty:'rot',x:312,y:306,d:1,s:30},{ty:'rot',x:640,y:400,d:-1,s:24},{ty:'bar',x:420,y:360,d:1,s:18}];
    this.pads=[[260,'#3f8a4c'],[380,'#4f9a5a'],[700,'#3f8a4c'],[930,'#4f9a5a']];this.pops=[];this.splash=[];this.count=[2,1,3];},
  st(i,t){const T=t+i*7.3,cyc=Math.floor(T/22),u=T%22,A=this.A[i],spec=this.SPEC[i][cyc%3],tx=Math.min(980,A+150+i*14),hd=spec==='karp'?430:spec==='boot'?480:300+i*30;
    const P={i,A,spec,tx,hd,cyc};
    if(u<2){P.ph='WURF';P.pow=(Math.sin(u*3.2)+1)/2;}
    else if(u<3.2){P.ph='WURF';P.fly=(u-2)/1.2;}
    else if(u<4){P.ph='LOCKEN';P.sink=(u-3.2)/.8;}
    else if(u<10){P.ph='LOCKEN';P.lu=(u-4)/6;P.tw=(u%1.2)<.2;}
    else if(u<10.8){P.ph='BISS';P.bu=(u-10)/.8;}
    else if(u<17){P.ph='DRILL';P.du=(u-10.8)/6.2;}
    else if(u<18.2){P.ph='FANG';P.cu=(u-17)/1.2;}
    else{P.ph='PAUSE';}
    P.newCatch=u>=18.2;return P;},
  rod(c,A,ten,col){const bx=A+10,by=96,tip=[A+82-ten*14,48+ten*44],mid=[bx+40,by-34+ten*14];
    ln(c,bx,by,mid[0],mid[1],3,'#5a3a1a');ln(c,mid[0],mid[1],tip[0],tip[1],2,'#6a4a2a');disc(c,bx+4,by+4,4,'#3a3a3a');return tip;},
  angler(c,P,t,ten){const A=P.A,col=PC[P.i],y=130;R(c,A-8,y-44,16,26,col);R(c,A-7,y-18,6,18,'#2a3a5a');R(c,A+1,y-18,6,18,'#2a3a5a');avatar(c,A-12,y-74,[0,4,1][P.i],1.5);
    const tip=this.rod(c,A,ten,col);ln(c,A+4,y-36,A+14,y-38,3,col);
    const rs=P.ph==='DRILL'?t*16:P.ph==='LOCKEN'&&P.tw?t*6:0;ln(c,A+14,100,A+14+Math.cos(rs)*5,100+Math.sin(rs)*5,1,'#e8e8e8');
    R(c,A-44,112,22,18,'#8a8f98');R(c,A-44,112,22,3,'#aab0b8');for(let k=0;k<Math.min(5,this.count[P.i]+P.cyc%3);k++)R(c,A-41+k*4,106,3,7,'#c8c8d0');return tip;},
  draw(c,t){const dt=clamp(t-(this.pt??t),0,.05);this.pt=t;c.drawImage(this.bg,0,0);const S=this.SURF;
    for(let x=0;x<W;x+=6){const off=Math.round(Math.sin(x*.07+t*2)*1.5);R(c,x,S+off,4,2,'#e0f4fa');}
    c.globalAlpha=.25;for(let x=0;x<W;x+=3){const y=508+Math.round(4*Math.sin(x*.05+t*1.5)+3*Math.sin(x*.13-t));R(c,x,y,3,1,'#ffffff');}c.globalAlpha=1;
    for(let k=0;k<12;k++){const x=40+k*85,h=30+(k*13)%40;for(let j=0;j<h;j+=3){const sw=Math.round(Math.sin(t*1.5+k+j*.08)*j*.12);R(c,x+sw,506-j,3,3,j%6?'#3f8a4c':'#2f6a3a');}}
    const kx=(t*14)%1300-150;c.globalAlpha=.22;for(let j=0;j<30;j+=2){const ww=Math.round(70*Math.sqrt(1-((j-15)/15)**2));R(c,kx-ww,450+j,ww*2,2,'#0a2a3a');}for(let k=0;k<14;k+=2)R(c,kx-80-k,458+k,4,18-k,'#0a2a3a');c.globalAlpha=1;
    if(kx>100&&kx<900&&Math.floor(t)%7===0){R(c,kx-40,424,80,14,'#0f2a3acc');T(c,'KAISERKARPFEN?',kx,427,8,'#ffd77a','Silkscreen','center');}
    this.amb.forEach(f=>{f.x+=f.d*f.s*dt;if(f.x<60||f.x>940)f.d*=-1;fishDraw(c,f.x,f.y+Math.sin(t+f.s)*3,f.ty,f.d,t);});
    for(let k=0;k<8;k++){const y=500-((t*40+k*60)%320),x=200+k*90+Math.sin(t*2+k)*4;ring(c,x,y,2+k%2,1,'#d8f0f8');}
    const Ps=[0,1,2].map(i=>this.st(i,t));
    Ps.forEach(P=>{const A=P.A,col=PC[P.i];let ten=0,line=null,fish=null;
      if(P.ph==='DRILL'){ten=clamp(.5+.45*Math.sin(t*2.6+P.i),0,1);const u=P.du,pull=ten>.85;const fx=lerp(P.tx+30,A+70,ss(u))+46*Math.sin(t*2.3)*(1-u)+(pull?20:0),fy=lerp(P.hd,S+16,ss(u))+26*Math.sin(t*3.1)*(1-u);fish={x:fx,y:fy,d:Math.cos(t*2.3)>0?1:-1,pull};}
      else if(P.ph==='BISS')ten=.3;
      const tip=this.angler(c,P,t,ten);
      if(P.ph==='WURF'&&P.fly==null){}
      else if(P.ph==='WURF'){const u=P.fly,x=lerp(tip[0],P.tx,u),y=lerp(tip[1],S,u)-120*u*(1-u)*4*.5;ln(c,tip[0],tip[1],x,y,1,'#f4f1ea');R(c,x-3,y-3,6,6,'#e84a3c');if(u>.95)this.splash.push({x:P.tx,y:S,l:.5});}
      else if(P.ph==='LOCKEN'||P.ph==='BISS'){const hy=P.sink!=null?lerp(S+6,P.hd,P.sink):P.hd-(P.tw?8:0),fl=S+(P.ph==='BISS'?(Math.floor(t*10)%2?8:3):Math.round(Math.sin(t*3)));
        for(let k=0;k<=20;k++){const u=k/20,x=lerp(tip[0],P.tx,u),y=lerp(tip[1],fl,u)+18*Math.sin(Math.PI*u);R(c,x,y,1,1,'#f4f1ea');}
        R(c,P.tx-3,fl-7,6,7,'#e84a3c');R(c,P.tx-3,fl,6,4,'#f4f1ea');ln(c,P.tx,fl+4,P.tx,hy,1,'#e8e8e8');R(c,P.tx-2,hy,4,4,'#c8c8c8');R(c,P.tx-1,hy+4,3,3,'#e86a2a');
        if(P.tw)T(c,'ZUPF',P.tx+10,hy-6,8,'#ffffff');
        if(P.lu!=null||P.ph==='BISS'){const ap=P.ph==='BISS'?1:ss(P.lu),fx=lerp(Math.min(990,P.tx+240),P.tx+FISHT_w(P.spec)/2+4,ap);fishDraw(c,fx,hy+3,P.spec,-1,t);
          const mk2=P.ph==='BISS'?'!':(P.lu>.5?'?':'');if(mk2){R(c,fx-7,hy-28,14,15,mk2==='!'?'#ffd77a':'#f4f1ea');T(c,mk2,fx,hy-26,10,mk2==='!'?'#c8382c':'#2f80a2','Silkscreen','center');}}}
      else if(P.ph==='DRILL'){ln(c,tip[0],tip[1],fish.x,fish.y,1,'#ffffff');fishDraw(c,fish.x,fish.y,P.spec,fish.d,t*2);for(let k=0;k<3;k++)R(c,fish.x-16+k*14+Math.sin(t*9+k)*4,S+1,4,2,'#ffffff');}
      else if(P.ph==='FANG'){const u=P.cu,x=lerp(A+70,A-33,u),y=lerp(S,108,u)-90*u*(1-u)*4;ln(c,tip[0],tip[1],x,y,1,'#ffffff');fishDraw(c,x,y,P.spec,-1,t*3);if(u<.1)for(let k=0;k<6;k++)this.splash.push({x:A+70+(Math.random()-.5)*20,y:S,l:.6});}
      // HUD panel
      const px=A-30,py=192;R(c,px,py,200,58,'#0f2a3acc');R(c,px,py,200,2,col);T(c,'P'+(P.i+1),px+8,py+6,10,col);
      ['WURF','LOCKEN','BISS','DRILL'].forEach((l,k)=>{const on=l===P.ph||(P.ph==='FANG'&&l==='DRILL'),bx=px+34+k*41;R(c,bx,py+5,38,13,on?col:'#1f3a4a');T(c,l,bx+19,py+8,8,on?'#0f2a3a':'#8ab0c0','Silkscreen','center');});
      const my=py+26;
      if(P.ph==='WURF'&&P.pow!=null){T(c,'KRAFT',px+8,my,8,'#8ab0c0');R(c,px+54,my,136,10,'#1f3a4a');R(c,px+54,my,Math.round(136*P.pow),10,P.pow>.85?'#e84a3c':'#f2c230');T(c,'KNOPF LOSLASSEN = WURF',px+8,my+16,8,'#f4f1ea');}
      else if(P.ph==='WURF'){T(c,'WURF '+Math.round(P.tx-A)/10+' M',px+8,my,8,'#f4f1ea');}
      else if(P.ph==='LOCKEN'){T(c,'INTERESSE',px+8,my,8,'#8ab0c0');R(c,px+70,my,120,10,'#1f3a4a');R(c,px+70,my,Math.round(120*(P.lu??0)),10,'#7fd17f');T(c,P.tw?'ZUPFEN … GUT!':'LEICHT ZUPFEN, NICHT REISSEN',px+8,my+16,8,'#f4f1ea');}
      else if(P.ph==='BISS'){T(c,'ANHAUEN!',px+8,my,10,'#ffd77a');R(c,px+80,my,110,10,'#1f3a4a');R(c,px+120,my,30,10,'#3f8a4c');R(c,px+80+Math.round(110*P.bu),my-2,3,14,'#ffffff');T(c,'KNOPF IM GRÜNEN FENSTER',px+8,my+16,8,'#f4f1ea');}
      else if(P.ph==='DRILL'){T(c,'SPANNUNG',px+8,my,8,'#8ab0c0');R(c,px+64,my,126,10,'#1f3a4a');R(c,px+64,my,Math.round(126*ten),10,ten>.85?'#e84a3c':ten>.6?'#f2c230':'#7fd17f');T(c,fish&&fish.pull?'ZIEHT! KURZ NACHLASSEN':'KURBELN, KURBELN!',px+8,my+16,8,fish&&fish.pull?'#ff9a8a':'#f4f1ea');}
      else if(P.ph==='FANG'){const nm=P.spec==='boot'?'GUMMISTIEFEL':FISHT[P.spec].n,kg=P.spec==='boot'?'0 PUNKTE':dec(FISHT[P.spec].kg*(.8+((P.cyc*7)%5)/10),1)+' KG';T(c,nm,px+8,my,10,'#ffd77a');T(c,kg,px+8,my+16,10,'#f4f1ea');}
      else T(c,'KÖDER WECHSELN …',px+8,my,8,'#8ab0c0');});
    this.pads.forEach(([x,col],k)=>{const y=S-1+Math.round(Math.sin(t+k));R(c,x-16,y,32,4,col);R(c,x-12,y-2,24,2,col);if(k%2===0){R(c,x-3,y-5,6,4,'#f4b8c8');R(c,x-1,y-6,2,2,'#ffffff');}});
    const dx=((t*22)%1200)-100;R(c,dx-10,S-8,20,8,'#8a6a42');R(c,dx+6,S-14,8,8,'#3f7a48');R(c,dx+13,S-12,5,3,'#f2a21c');R(c,dx-8,S-6,14,3,'#a8845a');
    const fx2=500+200*Math.sin(t*.7),fy2=90+20*Math.sin(t*2.3);R(c,fx2-6,fy2,12,2,'#2a6a8a');R(c,fx2-2,fy2-3+(Math.floor(t*20)%2)*2,4,2,'#bfe9ff');
    this.splash=this.splash.filter(s=>(s.l-=dt)>0);this.splash.forEach((s,k)=>{const u=1-s.l/.6;R(c,s.x+(k%5-2)*5*u*3,s.y-20*u*(1-u)*4,3,3,'#ffffff');});
    R(c,8,6,196,30,'#0f2a3acc');T(c,'PETRI HEIL',16,10,10,'#f4f1ea');T(c,'TEICH AM MÜHLENWEG · 02:41',16,24,8,'#8ab0c0');
    const lb=[[0,2.4+(Ps[0].cyc%3)*1.1],[1,1.6+(Ps[1].cyc%3)*.9],[2,0.8+(Ps[2].cyc%3)*.6]].sort((a,b)=>b[1]-a[1]);
    R(c,596,6,170,66,'#0f2a3acc');T(c,'FANGLISTE',604,10,8,'#8ab0c0');lb.forEach(([i,kg],k)=>{const y=24+k*15;R(c,604,y,9,9,PC[i]);T(c,(k+1)+'. P'+(i+1),618,y+1,8,'#f4f1ea');T(c,dec(kg,1)+' KG',758,y+1,8,'#f4f1ea','Silkscreen','right');});}
};
function FISHT_w(ty){return ty==='boot'?20:FISHT[ty].w;}

/* ================= 13 GLÜCK AUF! (WEICHENRING) ================= */
const LC={gruen:['#3fae4c','GRÜN'],lila:['#9a5ad8','LILA'],orange:['#f08a2a','ORANGE'],tuerkis:['#2ec0b8','TÜRKIS']};
const mine={
  X0:[110,390,670],C:[130,290,450],EX:930,
  EXC:[['gruen','orange','tuerkis'],['lila','gruen','tuerkis'],['orange','lila','tuerkis']],
  curve(x0,y0,x1,y1){const p=[];for(let u=0;u<=1.0001;u+=.1)p.push([lerp(x0,x1,u),y0+(y1-y0)*ss(u)]);return p;},
  init(){const S={};this.S=S;
    for(let b=0;b<3;b++){const x0=this.X0[b],c=this.C[b];
      S['e'+b]=[[0,c],[x0,c]];
      S['ru'+b]=this.curve(x0,c,x0+100,c-40);S['rd'+b]=this.curve(x0,c,x0+100,c+40);
      for(let j=0;j<2;j++){const cy=c+(j?40:-40);S['c'+b+j+'0']=this.curve(x0+100,cy,x0+200,cy-20);S['c'+b+j+'1']=this.curve(x0+100,cy,x0+200,cy+20);}
      for(let k=0;k<3;k++){const y=c-60+k*40;S['o'+b+k]=[[x0+200,y],[this.EX,y]];}}
    const mergeX=b=>this.X0[b]-50;
    S.h0=this.curve(this.X0[0]+200,this.C[0]+60,mergeX(1),this.C[1]).concat([[this.X0[1],this.C[1]]]);
    S.h1=this.curve(this.X0[1]+200,this.C[1]+60,mergeX(2),this.C[2]).concat([[this.X0[2],this.C[2]]]);
    {const p=this.curve(this.X0[2]+200,this.C[2]+60,this.X0[2]+240,532);p.push([70,532]);const q=this.curve(70,532,70,532);p.push(...q.slice(1));p.push([70,this.C[0]+40]);p.push(...this.curve(70,this.C[0]+40,mergeX(0)+20,this.C[0]).slice(1));p.push([this.X0[0],this.C[0]]);S.h2=p;}
    [this.bg,this.b]=mk(W,H);const b=this.b,r=rng(83);
    R(b,0,0,W,H,'#3a2a1e');for(let i=0;i<3000;i++)R(b,r()*W,r()*H,3,2,['#33251a','#42301f','#4a3624','#2e2117'][Math.floor(r()*4)]);
    for(let i=0;i<40;i++)disc(b,r()*W,r()*H,6+r()*10,'#2a1e15');
    for(let k=0;k<3;k++){b.globalAlpha=.1;disc(b,this.X0[k]+100,this.C[k],120,'#ffcf6a');b.globalAlpha=1;}
    const rail=(pts,col)=>{for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i],a=Math.atan2(y1-y0,x1-x0),nx=-Math.sin(a),ny=Math.cos(a),L=Math.hypot(x1-x0,y1-y0);for(let d=0;d<L;d+=9){const x=x0+Math.cos(a)*d,y=y0+Math.sin(a)*d;ln(b,x-nx*8,y-ny*8,x+nx*8,y+ny*8,3,col||'#6a4a2a');}}
      for(const o of[-5,5])for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i],a=Math.atan2(y1-y0,x1-x0),nx=-Math.sin(a),ny=Math.cos(a);ln(b,x0+nx*o,y0+ny*o,x1+nx*o,y1+ny*o,2,'#a8a8b4');}};
    ['h0','h1','h2'].forEach(k=>rail(S[k],'#5a3e24'));Object.keys(S).filter(k=>k[0]!=='h').forEach(k=>rail(S[k]));
    for(let bb=0;bb<3;bb++){const y=this.C[bb];R(b,0,y-38,48,76,'#2a1e15');R(b,0,y-32,40,64,'#0e0a08');R(b,0,y-38,48,7,'#8a6a42');R(b,42,y-38,6,76,'#8a6a42');T(b,'STOLLEN '+(bb+1),26,y+42,8,PC[bb],'Silkscreen','center');}
    this.EXC.forEach((row,bb)=>row.forEach((col,k)=>{const y=this.C[bb]-60+k*40,[cc,n]=LC[col];R(b,this.EX,y-15,62,30,'#1f1812');R(b,this.EX+3,y-12,56,24,cc);R(b,this.EX+3,y-12,56,3,'#ffffff55');R(b,this.EX+8,y-6,46,12,'#00000040');T(b,n,this.EX+31,y-4,8,'#ffffff','Silkscreen','center');}));
    this.sw=[[0,0,0],[0,0,0],[0,0,0]];this.bl=[[0,0,0],[0,0,0],[0,0,0]];this.sel=[0,0,0];this.carts=[];this.sp=[0,.9,1.8];this.pops=[];this.score=[210,190,230];},
  start(cr,key){cr.seg=key;cr.d=0;const p=this.S[key];let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);cr.L=L;},
  at(cr){const p=this.S[cr.seg];let d=cr.d;for(let i=1;i<p.length;i++){const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(d<=l||i===p.length-1){const u=clamp(d/Math.max(l,.001),0,1);return[lerp(p[i-1][0],p[i][0],u),lerp(p[i-1][1],p[i][1],u),Math.atan2(p[i][1]-p[i-1][1],p[i][0]-p[i-1][0])];}d-=l;}},
  plan(cr,b){const k=this.EXC[b].indexOf(cr.col);cr.k=k>=0?k:3;if(cr.wrong&&b===cr.wb)cr.k=(cr.k+1)%3;cr.pb=b;},
  next(cr){const s=cr.seg;
    if(s[0]==='e'||s[0]==='h'){const b=s[0]==='e'?+s[1]:(+s[1]+1)%3;cr.b=b;this.start(cr,(this.sw[b][0]?'rd':'ru')+b);return;}
    if(s[0]==='r'){const b=+s[2],j=s[1]==='u'?0:1;this.start(cr,'c'+b+j+this.sw[b][1+j]);return;}
    if(s[0]==='c'){const b=+s[1],j=+s[2],d=+s[3],k=j*2+d;if(k===3){this.start(cr,'h'+b);return;}this.start(cr,'o'+b+k);return;}
    if(s[0]==='o'){const b=+s[1],k=+s[2],ex=this.EXC[b][k],y=this.C[b]-60+k*40;cr.done=true;
      if(ex===cr.col){this.score[b]+=50;this.pops.push({x:this.EX-40,y,txt:'+50',col:'#7fd17f',l:1.2});}else{this.score[b]-=40;this.pops.push({x:this.EX-70,y,txt:'FALSCH −40',col:'#ff8a7a',l:1.4});}}},
  draw(c,t){const dt=clamp(t-(this.pt??t),0,.05);this.pt=t;c.drawImage(this.bg,0,0);
    for(let b=0;b<3;b++){this.sp[b]-=dt;if(this.sp[b]<=0){const cs=Object.keys(LC),cr={col:cs[Math.floor(Math.random()*4)],v:85,wrong:Math.random()<.12,wb:b};this.start(cr,'e'+b);this.carts.push(cr);this.sp[b]=4.2+Math.random()*1.2;}}
    for(let b=0;b<3;b++){const pb=(b+2)%3,inc=this.carts.filter(cr=>{const s=cr.seg;return s==='e'+b||s==='h'+pb||((s[0]==='r')&&s[2]===String(b))||(s[0]==='c'&&s[1]===String(b));});
      const ord=q=>q.seg[0]==='c'?3:q.seg[0]==='r'?2:1;const cr=inc.filter(q=>q.seg[0]!=='c').sort((a,z)=>ord(z)-ord(a)||(z.d/z.L)-(a.d/a.L))[0];
      if(cr){if(cr.pb!==b)this.plan(cr,b);const k=cr.k,j=k<2?0:1;
        if(cr.seg[0]==='r'){this.sel[b]=1+j;this.sw[b][1+j]=k%2;}else{this.sel[b]=0;if(cr.d>cr.L-160)this.sw[b][0]=j;}}}
    for(let b=0;b<3;b++)for(let i=0;i<3;i++)this.bl[b][i]=lerp(this.bl[b][i],this.sw[b][i],.25);
    this.carts.forEach(cr=>{cr.d+=cr.v*dt;if(cr.d>=cr.L)this.next(cr);});this.carts=this.carts.filter(cr=>!cr.done);
    for(let b=0;b<3;b++){const x0=this.X0[b],cc=this.C[b],col=PC[b];
      [[x0,cc],[x0+100,cc-40],[x0+100,cc+40]].forEach(([x,y],i)=>{const v=this.bl[b][i],ang=(v-.5)*.9;ln(c,x+2,y,x+2+Math.cos(ang)*24,y+Math.sin(ang)*24,3,'#e8e8f4');
        const bx=x-14,by=y+(i===2?18:-34);R(c,bx,by,28,16,'#1f1812');R(c,bx,by,28,2,col);const up=this.sw[b][i]===0;ln(c,bx+14,by+12,bx+14,by+4,2,'#ffffff');ln(c,bx+14,by+(up?3:13),bx+10,by+(up?7:9),2,'#ffffff');ln(c,bx+14,by+(up?3:13),bx+18,by+(up?7:9),2,'#ffffff');
        if(this.sel[b]===i){const blk=Math.floor(t*4)%2?col:'#ffffff';R(c,bx-4,by-4,36,2,blk);R(c,bx-4,by+18,36,2,blk);R(c,bx-4,by-4,2,24,blk);R(c,bx+30,by-4,2,24,blk);}});
      const ox=x0+212,oy=cc+60;R(c,ox,oy-9,64,16,'#1f1812');R(c,ox,oy-9,3,16,PC[(b+1)%3]);T(c,'› P'+((b+1)%3+1),ox+34,oy-5,8,PC[(b+1)%3],'Silkscreen','center');}
    this.carts.forEach(cr=>{const [x,y,a]=this.at(cr),[cc]=LC[cr.col];rspr(c,['kkkkkkkkkkk','kpppppppppk','kpccccccppk','kpccccccppk','kpppppppppk','kkkkkkkkkkk'],{k:'#2a1a10',p:cc,c:'#ffffff55'},x,y,a,3,1);disc(c,x-Math.cos(a)*12-Math.sin(a)*9,y-Math.sin(a)*12+Math.cos(a)*9,3,'#111111');disc(c,x+Math.cos(a)*12-Math.sin(a)*9,y+Math.sin(a)*12+Math.cos(a)*9,3,'#111111');});
    this.pops=this.pops.filter(p=>(p.l-=dt)>0);this.pops.forEach(p=>{R(c,p.x-50,p.y-(1.4-p.l)*20-14,100,16,'#1f1812');T(c,p.txt,p.x,p.y-(1.4-p.l)*20-10,10,p.col,'Silkscreen','center');});
    R(c,0,0,W,40,'#1f1812');R(c,0,38,W,2,'#f2c230');T(c,'GLÜCK AUF!',12,8,14,'#f2c230');T(c,'JEDER: EIGENER STOLLEN · 3 WEICHEN · FEHLENDE FARBE AN DEN NÄCHSTEN',12,26,8,'#aaa48e');
    for(let b=0;b<3;b++){const px=470+b*176;R(c,px,4,168,32,'#2a2018');R(c,px,4,3,32,PC[b]);R(c,px+7,8,24,24,'#1a120c');avatar(c,px+8,7,[0,4,1][b],1.4);T(c,'P'+(b+1)+' · '+this.score[b],px+38,9,10,PC[b]);T(c,'WEICHE '+(this.sel[b]+1)+'/3',px+38,23,8,'#efe6cf');}}
};

/* ================= 14 ROHRBRUCH ================= */
const CU=['#4a2410','#7a3e1c','#a85a2c','#d0844a','#f2b47a'],FE=['#2a2e30','#45494c','#62676a','#868b8e','#aeb3b5'];
function pipeH(b,x0,x1,y,d,P){const bands=[0,1,2,3,4,3,2,2,1,1,0];for(let k=0;k<d;k++){const i=bands[Math.floor(k/d*bands.length)];R(b,x0,y+k,x1-x0,1,P[i]);}}
function pipeV(b,x,y0,y1,d,P){const bands=[0,1,2,3,4,3,2,2,1,1,0];for(let k=0;k<d;k++){const i=bands[Math.floor(k/d*bands.length)];R(b,x+k,y0,1,y1-y0,P[i]);}}
function flangeH(b,x,y,d,P){R(b,x-5,y-4,10,d+8,P[0]);R(b,x-4,y-3,8,d+6,P[2]);R(b,x-4,y-3,2,d+6,P[3]);R(b,x+2,y-3,2,d+6,P[1]);for(const yy of[y-2,y+d])R(b,x-1,yy,2,2,P[4]);}
function flangeV(b,x,y,d,P){R(b,x-4,y-5,d+8,10,P[0]);R(b,x-3,y-4,d+6,8,P[2]);R(b,x-3,y-4,d+6,2,P[3]);R(b,x-3,y+2,d+6,2,P[1]);for(const xx of[x-2,x+d])R(b,xx,y-1,2,2,P[4]);}
function flangeH2(b,x,y,d,P){R(b,x-8,y-6,16,d+12,P[0]);R(b,x-7,y-5,14,d+10,P[2]);R(b,x-7,y-5,3,d+10,P[3]);R(b,x+3,y-5,3,d+10,P[1]);R(b,x-7,y-5,14,1,P[4]);for(const yy of[y-4,y+Math.round(d/2)-1,y+d+1])for(const xx of[x-6,x+4]){R(b,xx,yy,3,3,P[0]);R(b,xx,yy,1,1,P[4]);}}   // großer Flansch mit Schrauben
function elbow(b,cx,cy,r,d,P,q){const bands=[0,1,2,3,4,3,2,2,1,1,0];for(let k=0;k<d;k++){const rr=r+k,i=bands[Math.floor(k/d*bands.length)];for(let a=0;a<=Math.PI/2+.01;a+=.5/Math.max(1,rr)){const an=q*Math.PI/2+a;R(b,cx+Math.cos(an)*rr,cy+Math.sin(an)*rr,2,2,P[i]);}}}
function dropSpr(c,x,y,s){x=Math.round(x);y=Math.round(y);const P=2;
  const rows=s<1.5?["..b..",".bbb.",".bwb.","..b.."]:s<2.5?["...b...","..bbb..",".bbbbb.",".bwbbb.",".bwbbb.","..bbb.."]:["....b....","...bbb...","..bbbbb..",".bbbbbbb.",".bwwbbbb.",".bwbbbbb.","..bbbbb..","...bbb..."];
  spr(c,rows,{b:'#7cc0ec',w:'#e8f6ff'},x-rows[0].length*P/2,y-rows.length*P/2,P);}
const drip={
  // Kellerschnitt im Plakatstil: flache Farben, dunkle Umrisse, Rohre aus hellem Stahl, Wasser im bisherigen Stil
  RM:[[18,326],[346,654],[674,982]],FL:470,INK:'#0d1218',CAP:10,   // CAP: so viele Tropfen passen in den Eimer (großer Tropfen = 2)
  init(){[this.bg,this.b]=mk(W,H);const b=this.b,I=this.INK,FL=this.FL,r=rng(47);
    R(b,0,0,W,H,I);
    this.RM.forEach(([x0,x1],ri)=>{const w=x1-x0,lx=(x0+x1)/2;
      // Wand: Sichtbeton mit Schalungsbrettern, Ankerlöchern, Wasserflecken, Rissen
      R(b,x0,60,w,FL-60,'#1c2632');for(let x=x0;x<x1;x+=24){R(b,x,60,1,FL-60,'#17202a');R(b,x+1,60,1,FL-60,'#26334199');}
      for(let y=156;y<FL;y+=96){R(b,x0,y,w,1,'#141c25');R(b,x0,y+1,w,1,'#26334166');}
      for(let y=204;y<FL-20;y+=96)for(let x=x0+36;x<x1-20;x+=72){disc(b,x,y,3,'#141c25');disc(b,x,y,1,'#0e141b');}
      for(let k=0;k<6;k++){const sx=x0+20+r()*(w-40),sh=60+r()*160;b.globalAlpha=.18;for(let y=170;y<170+sh;y+=2)R(b,sx+Math.sin(y*.05)*2,y,3+Math.round(r()*3),2,'#16212c');b.globalAlpha=1;}
      {let x=x0+40+r()*(w-80),y=230+r()*80;for(let k=0;k<14;k++){const nx=x+(r()-.5)*10,ny=y+6+r()*6;ln(b,x,y,nx,ny,1,'#1a2430');x=nx;y=ny;}}
      b.globalAlpha=.3;for(let y=FL-60;y<FL;y+=3)for(let x=x0;x<x1;x+=3){if(r()<(y-(FL-60))/60*.5)R(b,x,y,3,3,'#22353a');}b.globalAlpha=1;   // Feuchtigkeit unten an der Wand
      // Kabelkanal mit Abzweigdose und Schalter
      const kx=x1-26,ky=FL-66;R(b,kx,60,6,ky-60,I);R(b,kx+1,60,4,ky-60,'#4a565e');R(b,kx+1,60,1,ky-60,'#6a7680');for(let y=90;y<ky;y+=70){R(b,kx-2,y,10,4,I);R(b,kx-1,y+1,8,2,'#3a454e');}   // Kabelkanal mit Schellen
      R(b,kx-12,ky,30,30,I);R(b,kx-11,ky+1,28,28,'#c0c3bd');R(b,kx-11,ky+1,28,2,'#dfe1db');R(b,kx-11,ky+1,2,28,'#d2d4ce');R(b,kx-11,ky+26,28,3,'#8c908a');R(b,kx+15,ky+1,2,28,'#9a9e98');   // Schuko-Steckdose, Aufputz: Gehäuse, runde Mulde, zwei Buchsen, Schutzkontakt-Bügel oben und unten
      disc(b,kx+3,ky+15,10,'#72766f');disc(b,kx+3,ky+15,9,'#989c96');disc(b,kx+3,ky+15,7,'#b3b6b0');R(b,kx-3,ky+14,3,3,I);R(b,kx+7,ky+14,3,3,I);R(b,kx+1,ky+5,5,3,'#7a848c');R(b,kx+1,ky+5,5,1,'#d8e0e6');R(b,kx+1,ky+23,5,3,'#7a848c');R(b,kx+1,ky+23,5,1,'#d8e0e6');R(b,kx-9,ky+3,2,2,'#7a8288');R(b,kx+14,ky+3,2,2,'#7a8288');
      {const bx=kx+3,by=ky-46;for(let k=0;k<32;k++){const w=Math.round(k*.62)+1;R(b,bx-w-1,by+k,w*2+2,1,I);if(k>1&&k<30)R(b,bx-w+1,by+k,w*2-2,1,'#f2c230');}R(b,bx-21,by+30,42,2,I);   // Warnschild mit Blitzpfeil
        ['......xxxx.','.....xxxx..','....xxxx...','...xxxx....','..xxxxxxxx.','.xxxxxxxx..','....xxxx...','...xxxx....','...xxx.....','..xxx......','xxxxxxxx...','.xxxxxx....','..xxxx.....','..xxx......','...x.......'].forEach((r,k)=>{for(let q=0;q<r.length;q++)if(r[q]==='x')R(b,bx-6+q,by+10+k,1,1,I);});}   // Blitzpfeil, dick mit klarer Spitze
      this.sw=this.sw||[];this.sw[ri]=[kx+3,ky];
      // Lüftungsgitter
      const vx=x0+(ri===1?60:w-110),vy=96+80;R(b,vx-2,vy-2,44,24,I);R(b,vx,vy,40,20,'#55626e');for(let k=0;k<5;k++)R(b,vx+2,vy+2+k*4,36,2,'#1c2630');
      // Lichtkegel der Lampe
      b.globalAlpha=.08;for(let y=206;y<FL;y+=2){const hw=(y-206)*.55+14;R(b,lx-hw,y,hw*2,2,'#ffd88a');}b.globalAlpha=1;
      // Boden: Fliesen
      R(b,x0,FL,w,H-FL,'#161e27');for(let ty=FL+4;ty<H;ty+=18)for(let tx=x0+(((ty-FL)/18)%2)*18;tx<x1;tx+=36){R(b,tx+1,ty,34,16,'#1c2530');R(b,tx+1,ty,34,1,'#28333f');}R(b,x0,FL,w,3,'#3a4c5e');
      // Ausguss an der linken Wand: Keramikbecken auf Konsolen, Fliesenspiegel, Messinghahn, Siphon; Rand über dem höchsten Pfützenstand
      const sx=x0+6,sy=FL-80;
      for(let ty=sy-60;ty<sy+4;ty+=12)for(let tx=sx-2;tx<sx+58;tx+=12){R(b,tx,ty,11,11,'#7e8890');R(b,tx,ty,11,1,'#96a0a8');R(b,tx+10,ty,1,11,'#606a72');}
      R(b,sx-4,sy-62,66,2,'#707a80');
      {const hx=sx+24,hy=sy-20;   // kleine Wandarmatur von vorne: Rosette, Kreuzgriff, Auslauf nach unten
        disc(b,hx,hy,5,I);disc(b,hx,hy,4,'#7e8890');disc(b,hx,hy,3,'#a4aeb6');R(b,hx-3,hy-3,2,1,'#d4dce2');
        R(b,hx-1,hy-9,3,6,I);R(b,hx,hy-8,1,5,'#b4bec6');R(b,hx-6,hy-11,13,3,I);R(b,hx-5,hy-10,11,1,'#c8d0d6');
        R(b,hx-2,hy+3,5,9,I);R(b,hx-1,hy+3,3,8,'#9aa4ac');R(b,hx-1,hy+3,1,8,'#d8e0e6');R(b,hx-3,hy+11,7,3,I);R(b,hx-2,hy+12,5,1,'#7e8890');}
      R(b,sx-3,sy-1,56,24,I);R(b,sx-1,sy+1,52,20,'#eef0ec');R(b,sx-1,sy+1,52,3,'#ffffff');R(b,sx+3,sy+4,44,8,'#8a9aa2');R(b,sx+3,sy+4,44,2,'#64747c');R(b,sx+1,sy+16,48,5,'#cfd4d0');R(b,sx+4,sy+20,42,3,'#b0b6b2');R(b,sx+24,sy+8,4,2,'#3a454c');
      for(const kx2 of[sx+4,sx+40]){R(b,kx2,sy+22,6,12,I);R(b,kx2+1,sy+22,4,10,'#5a666e');ln(b,kx2+3,sy+34,sx-3,sy+44,2,I);}
      R(b,sx+22,sy+23,8,8,I);R(b,sx+23,sy+23,6,7,'#9aa6b2');R(b,sx+20,sy+30,12,8,I);R(b,sx+21,sy+31,10,6,'#9aa6b2');R(b,sx+21,sy+31,10,1,'#d8e0e6');R(b,x0,sy+34,sx+22-x0,7,I);R(b,x0,sy+35,sx+21-x0,5,'#9aa6b2');R(b,x0,sy+35,sx+21-x0,1,'#d8e0e6');
      T(b,'AUSGUSS',sx+25,sy-76,8,'#7a8ea2','Silkscreen','center');});
    // Pfeiler und Decke
    [[0,18],[326,346],[654,674],[982,1000]].forEach(([a,c2])=>{R(b,a,26,c2-a,H-26,'#151c25');R(b,a+2,26,2,H-26,'#202a36');for(let y=80;y<H;y+=60)R(b,a+4,y,c2-a-8,2,'#1c2530');});
    R(b,0,26,W,34,'#151c25');R(b,0,58,W,2,'#0a0e13');for(let x=0;x<W;x+=40)R(b,x,30,24,2,'#1e2732');
    // Rohre aus hellem Stahl
    const MY=70,MD=40,SY=138,SD=20,ST=[I,'#7c8894','#a8b4c0','#cdd6de','#f2f6f9'],ST2=[I,'#5e6a76','#86929e','#aab6c2','#dce4ea'];
    const pipe=(y,d,P)=>{R(b,0,y,W,d,P[0]);R(b,0,y+2,W,d-4,P[2]);R(b,0,y+Math.round(d*.62),W,Math.round(d*.38)-2,P[1]);R(b,0,y+4,W,Math.max(2,Math.round(d*.16)),P[3]);R(b,0,y+5,W,1,P[4]);};
    // Flanschverbindung: zwei Flanschscheiben mit Dichtung, Schraubenbolzen oben und unten mit Sechskantmuttern
    const flange=(x,y,d,P)=>{   // Flanschpaar im Seitenblick: zwei Scheiben mit Fase und Dichtung, außen die Sechskant-Schraubenköpfe bzw. Muttern
      for(const ox of[-12,3]){R(b,x+ox,y-10,9,d+20,P[0]);R(b,x+ox+1,y-9,7,d+18,P[2]);R(b,x+ox+1,y-9,7,2,P[4]);R(b,x+ox+1,y+d+7,7,2,P[1]);R(b,x+ox+1,y-9,2,d+18,P[3]);R(b,x+ox+6,y-9,2,d+18,P[1]);}
      R(b,x-3,y-8,6,d+16,P[0]);R(b,x-2,y-7,4,d+14,'#2a2e33');R(b,x-2,y-7,1,d+14,'#4a5058');
      for(const yy of[y-6,y+Math.round(d/2)-3,y+d]){for(const [hx,sd] of[[x-16,-1],[x+12,1]]){R(b,hx,yy,5,7,P[0]);R(b,hx+(sd<0?1:0),yy+1,4,5,P[2]);R(b,hx+(sd<0?1:0),yy+1,4,1,P[4]);R(b,hx+(sd<0?1:0),yy+3,4,1,P[1]);}}};
    // Muffe (Gewindeverbindung) mit Sechskantkanten
    const muffe=(x,y,d,P)=>{R(b,x-13,y-5,26,d+10,P[0]);R(b,x-12,y-4,24,d+8,P[2]);R(b,x-12,y-4,24,2,P[4]);R(b,x-12,y+d+2,24,2,P[1]);for(const ex of[x-5,x+4])R(b,ex,y-4,1,d+8,P[1]);for(let k=0;k<4;k++){R(b,x-17,y+2+k*4,4,1,P[1]);R(b,x+13,y+2+k*4,4,1,P[1]);}};
    const seam=(x,y,d,P)=>{for(let k=0;k<d;k+=2){R(b,x,y+k,3,2,k%4?P[3]:P[1]);}};
    for(let x=60;x<W;x+=180){R(b,x-2,26,4,MY-24,I);for(let k=30;k<MY-8;k+=3)R(b,x-2,k,4,1,'#3a4650');R(b,x-16,MY-7,32,MD+14,I);R(b,x-14,MY-5,28,4,'#5a6670');R(b,x-14,MY+MD+1,28,4,'#5a6670');R(b,x-20,MY-9,8,8,I);R(b,x+12,MY-9,8,8,I);R(b,x-19,MY-8,6,6,'#7a8690');R(b,x+13,MY-8,6,6,'#7a8690');}
    pipe(MY,MD,ST);pipe(SY,SD,ST2);for(let x=100;x<W;x+=210)seam(x,MY+2,MD-4,ST);for(let x=150;x<W;x+=160)seam(x,SY+2,SD-4,ST2);
    this.src=[];this.gauges=[];
    this.RM.forEach(([x0,x1],ri)=>{const xs=[x0+64,x0+124,x0+190,x0+252];
      // 0: Flansch am Hauptrohr · 1: Riss mit Rost im unteren Rohr · 2: Flansch am Hauptrohr · 3: Muffe am unteren Rohr
      flange(xs[0],MY,MD,ST);flange(xs[2],MY,MD,ST);
      {const x=xs[1];R(b,x-12,SY+SD-7,24,6,'#8a4a1a');R(b,x-8,SY+SD-9,16,3,'#a8642a');ln(b,x-9,SY+SD-8,x+7,SY+SD-3,2,I);R(b,x-3,SY+SD-1,6,3,'#6a3a14');}
      muffe(xs[3],SY,SD,ST2);
      xs.forEach((x,k)=>{const y=k%2?SY+SD+6:MY+MD+12;this.src.push({x,y,room:ri});b.globalAlpha=.35;R(b,x-6,y-4,12,4,'#0a1a24');b.globalAlpha=1;});
      const gx=x0+(ri===1?221:94),gy=MY+MD+40;R(b,gx-3,MY+MD,6,8,I);R(b,gx-2,MY+MD,4,8,'#9aa6b2');R(b,gx-7,MY+MD+6,14,5,I);R(b,gx-6,MY+MD+7,12,3,'#b4bec6');R(b,gx-6,MY+MD+7,12,1,'#eef3f7');this.gauges.push([gx,gy]);   // großes Manometer an einem Stutzen unter dem Hauptrohr
      const lx=(x0+x1)/2;R(b,lx-1,60,2,118,I);});
    this.drops=[];this.spl=[];this.rip=[];this.spill=[];this.pops=[];this.sp=0;this.score=[42,37,51];
    this.bk=this.RM.map(([x0,x1],i)=>({x:(x0+x1)/2,fill:[.75,.7,.1][i],pour:0,v:0,wob:0,fullT:0,lazy:i===1,oops:false,dir:-1}));this.pud=[.12,.3,.2];this.dark=[0,0,0];this.flash=[0,0,0];this.flick=[0,0,0];this.fOff=[0,0,0];this.sparks=[];},
  gauge(c,x,y,v){const I=this.INK,S=26;   // großes Manometer: Chromring, Skala mit Teilstrichen und Ziffern, roter Bereich, Zeiger mit Gegengewicht, Glasreflex
    disc(c,x+3,y+3,S,'#00000066');disc(c,x,y,S,I);disc(c,x,y,S-1,'#8a949c');disc(c,x,y,S-2,'#d0d8de');disc(c,x,y,S-4,'#5e6870');disc(c,x,y,S-5,'#f4f0e4');
    for(let a=.7;a<=1.001;a+=.01){const an=Math.PI*.75+a*Math.PI*1.5;for(const rr of[S-9,S-8,S-7])R(c,Math.round(x+Math.cos(an)*rr)-1,Math.round(y+Math.sin(an)*rr)-1,2,2,'#d8402c');}
    for(let k=0;k<=20;k++){const an=Math.PI*.75+k/20*Math.PI*1.5,l=k%5?3:6;ln(c,x+Math.cos(an)*(S-6),y+Math.sin(an)*(S-6),x+Math.cos(an)*(S-6-l),y+Math.sin(an)*(S-6-l),1,k>=14?'#a8201a':'#2a2a2a');}
    [['0',0],['5',.5],['10',1]].forEach(([s,u])=>{const an=Math.PI*.75+u*Math.PI*1.5;T(c,s,x+Math.cos(an)*(S-15),y+Math.sin(an)*(S-15)-3,6,'#3a3a3a','Silkscreen','center');});T(c,'BAR',x,y+11,6,'#6a6a6a','Silkscreen','center');
    const an=Math.PI*.75+clamp(v,0,1)*Math.PI*1.5;ln(c,x-Math.cos(an)*6,y-Math.sin(an)*6,x+Math.cos(an)*(S-8),y+Math.sin(an)*(S-8),1,'#1a1a1a');ln(c,x,y,x+Math.cos(an)*(S-11),y+Math.sin(an)*(S-11),2,'#1a1a1a');disc(c,x,y,4,I);disc(c,x,y,2,'#b4bec6');
    c.globalAlpha=.3;R(c,x-14,y-17,9,2,'#ffffff');R(c,x-17,y-14,2,8,'#ffffff');c.globalAlpha=1;},
  // Industrie-Hallenleuchte: Pendelrohr, Kappe, emaillierter Kegelschirm, Glühbirne darunter
  lamp(c,x,on){const I=this.INK;R(c,x-3,176,6,6,I);R(c,x-2,177,4,4,'#5a6670');
    for(let k=0;k<16;k++){const hw=6+Math.round(k*1.25);R(c,x-hw-1,182+k,hw*2+2,1,I);R(c,x-hw,182+k,hw*2,1,k<3?'#4a5660':'#2e5a52');R(c,x-hw,182+k,2,1,'#5a8a80');}
    R(c,x-27,197,54,3,I);R(c,x-26,197,52,2,'#e8e4d8');
    disc(c,x,202,6,I);disc(c,x,202,5,on?'#fff2c0':'#5a5a52');if(on){c.globalAlpha=.25;disc(c,x,204,16,'#ffe08a');c.globalAlpha=1;}},
  // Eimer A: im Schnitt – Seitenwände aus Holzdauben in Spielerfarbe, Rückwand innen sichtbar, Eisenreifen mit Nieten
  bucketA(c,x,y,col,dk,lt,fill,ang,full,t){const I=this.INK,H0=54,TW=31,BW=24;c.save();c.translate(Math.round(x),Math.round(y));if(ang)c.rotate(ang);
    const hw=yy=>Math.round(lerp(BW,TW,yy/H0));
    c.globalAlpha=.35;R(c,-30,-2,60,5,'#000000');c.globalAlpha=1;
    for(let yy=0;yy<H0;yy++){const w=hw(yy);R(c,-w,-yy-1,w*2,1,dk);for(let sx=-w+10;sx<w-8;sx+=9)R(c,sx,-yy-1,1,1,'#00000055');}   // Rückwand innen mit Daubenfugen
    const lvl=Math.round(clamp(fill,0,1)*(H0-7));   // voll = bis knapp unter den Rand
    if(!ang&&lvl>0){const wob=full?Math.round(Math.sin(t*18)*2):0;for(let yy=4;yy<4+lvl;yy++){const w=hw(yy)-(yy>H0-6?2:6);R(c,-w,-yy-1,w*2,1,'#3a88c8');}
      const sy=-(4+lvl)-wob,sw=hw(4+lvl)-6;R(c,-sw,sy,sw*2,2,'#9fd0f0');R(c,-8+Math.round(Math.sin(t*3)*6),sy,6,1,'#e8f6ff');}
    if(!ang&&!full){const my=-(4+H0-7)-1;for(let xx=-hw(H0-7)+8;xx<hw(H0-7)-8;xx+=6)R(c,xx,my,3,1,full&&Math.floor(t*6)%2?'#ff6a5a':'#ffffff88');}
    for(let yy=0;yy<H0;yy++){const w=hw(yy);R(c,-w-2,-yy-1,9,1,I);R(c,w-7,-yy-1,9,1,I);R(c,-w,-yy-1,6,1,col);R(c,w-6,-yy-1,6,1,col);R(c,-w,-yy-1,1,1,lt);R(c,w-2,-yy-1,1,1,dk);if(yy%7===3){R(c,-w+3,-yy-1,2,1,dk);R(c,w-5,-yy-1,2,1,dk);}}
    R(c,-BW-2,-6,BW*2+4,7,I);R(c,-BW,-5,BW*2,4,dk);R(c,-BW,-5,BW*2,1,col);
    R(c,-TW-3,-H0-3,TW*2+6,5,I);R(c,-TW-1,-H0-2,TW*2+2,2,lt);
    for(const ry of[10,42]){const w=hw(ry);for(const sd of[-1,1]){const xx=sd<0?-w-3:w-5;R(c,xx,-ry-4,8,6,I);R(c,xx+1,-ry-3,6,4,'#4a4e56');R(c,xx+1,-ry-3,6,1,'#9aa0a8');R(c,xx+3,-ry-2,2,2,'#c8ccd2');}}
    if(!ang){ln(c,-TW+2,-H0-2,-10,-H0-18,2,I);ln(c,-10,-H0-18,10,-H0-18,2,I);ln(c,10,-H0-18,TW-2,-H0-2,2,I);R(c,-6,-H0-20,12,4,I);R(c,-5,-H0-19,10,2,'#a8845a');}
    c.restore();},
  // Eimer B: von schräg oben – ganzer Holzeimer mit Dauben und Reifen, oben die ovale Öffnung; das Wasser steigt im Eimer sichtbar nach oben
  bucketB(c,x,y,col,dk,lt,fill,ang,full,t){const I=this.INK,H0=50,TW=32,BW=25,RY=12;c.save();c.translate(Math.round(x),Math.round(y));if(ang)c.rotate(ang);
    const hw=yy=>Math.round(lerp(BW,TW,yy/H0));
    c.globalAlpha=.35;R(c,-31,-2,62,5,'#000000');c.globalAlpha=1;
    // Körper: Dauben (abwechselnd hell/dunkel), Boden gewölbt
    for(let yy=0;yy<H0;yy++){const w=hw(yy);R(c,-w-2,-yy-1,w*2+4,1,I);for(let sx=-w,k=0;sx<w;sx+=8,k++)R(c,sx,-yy-1,Math.min(8,w-sx),1,k%2?col:lt);R(c,-w,-yy-1,3,1,dk);R(c,w-3,-yy-1,3,1,dk);}
    for(let dx=-BW;dx<=BW;dx++){const e=Math.round(Math.sqrt(Math.max(0,1-(dx/BW)**2))*5);R(c,dx,-1,1,e+1,I);R(c,dx,-1,1,e,dk);}
    for(const ry of[8,36]){const w=hw(ry);for(let dx=-w-1;dx<=w+1;dx++){const e=Math.round(Math.sqrt(Math.max(0,1-(dx/(w+1))**2))*4);R(c,dx,-ry-3+e,1,4,I);R(c,dx,-ry-2+e,1,2,'#4a4e56');if(Math.abs(dx)<w-4)R(c,dx,-ry-2+e,1,1,'#9aa0a8');}for(const sd of[-w+6,0,w-6])R(c,sd,-ry-1+Math.round(Math.sqrt(Math.max(0,1-(sd/(w+1))**2))*4),2,2,'#c8ccd2');}
    // Öffnung oben: Ring, dunkler Innenraum, Wasser als Oval, das mit dem Füllstand nach oben wandert
    const oy=-H0-1,ell=(rx,ry,cy,colr,clipRx,clipRy,clipCy)=>{for(let dy=-ry;dy<=ry;dy++){let w=Math.round(rx*Math.sqrt(Math.max(0,1-(dy/ry)**2)));const yy=cy+dy;if(clipRx){const cdy=yy-clipCy;if(Math.abs(cdy)>clipRy)continue;w=Math.min(w,Math.round(clipRx*Math.sqrt(Math.max(0,1-(cdy/clipRy)**2))));}if(w>0)R(c,-w,yy,w*2,1,colr);}};
    ell(TW+2,RY+2,oy,I);ell(TW,RY,oy,col);ell(TW-4,RY-3,oy,'#0e1620');ell(TW-6,RY-5,oy+1,dk);
    if(!ang){const f=clamp(fill,0,1),wy=oy+Math.round((1-f)*(RY-3))+2,wob=full?Math.round(Math.sin(t*18)*1):0;
      if(f>0){const fr=f>=1;ell(fr?TW-3:Math.round((TW-6)*(.75+.25*f)),fr?RY-2:Math.round((RY-4)*(.7+.3*f)),fr?oy:wy-wob,'#3a88c8',TW-3,RY-2,oy);R(c,-10+Math.round(Math.sin(t*3)*6),wy-wob-1,8,1,'#e8f6ff');R(c,-(TW-12),wy-wob,4,1,'#9fd0f0');}
      if(!full)for(let dx=-(TW-5);dx<=TW-5;dx+=5){const e=Math.round((RY-3)*Math.sqrt(Math.max(0,1-(dx/(TW-5))**2)));R(c,dx,oy+e-1,2,1,'#ffffff66');}}
    if(!ang){ln(c,-TW-1,oy+2,-12,oy-18,2,I);ln(c,-12,oy-18,12,oy-18,2,I);ln(c,12,oy-18,TW+1,oy+2,2,I);R(c,-6,oy-20,12,4,I);R(c,-5,oy-19,10,2,'#a8845a');}
    c.restore();},
  hudDrop(c,x,y,on){   // kleiner Tropfen: spitz oben, rund unten, mit Glanzpunkt; blau = gefüllt, grau = frei
    const rows=['...k...','...k...','..kak..','..kak..','.kaaak.','kaaaaak','kwaaaak','kwaaaak','.kaaak.','..kkk..'],col=on?'#3a88c8':'#2a323c',hl=on?'#bfe4fa':'#4a5460',ok=on?'#0d1218':'#4a5460';
    for(let j=0;j<rows.length;j++)for(let i=0;i<7;i++){const ch=rows[j][i];if(ch==='.')continue;R(c,x+i*2,y+j*2,2,2,ch==='k'?ok:ch==='w'?hl:col);}},
  draw(c,t){const dt=clamp(t-(this.pt??t),0,.05);this.pt=t;c.drawImage(this.bg,0,0);const FL=this.FL,I=this.INK,style=(typeof window!=='undefined'&&window.DRIP_BUCKET)|0;
    this.flick=this.flick.map(f=>Math.max(0,f-dt));this.fOff=this.flick.map(f=>f>0&&Math.random()<.45);   // Flackern nach Funken am Steckdosen-Ende
    this.RM.forEach(([x0,x1],i)=>this.lamp(c,(x0+x1)/2,!this.dark[i]&&!this.fOff[i]&&!(i===2&&Math.sin(t*7)>.93)));
    this.gauges.forEach(([x,y],k)=>this.gauge(c,x,y,.9+.05*Math.sin(t*.7+k*1.3)+.035*Math.sin(t*23+k)));
    this.sp-=dt;if(this.sp<=0){const live=this.src.filter(s=>!this.dark[s.room]),s=live[Math.floor(Math.random()*live.length)];if(s)if(!this.drops.some(d=>d.grow!=null&&d.x===s.x))this.drops.push({x:s.x,y:s.y,v:0,room:s.room,big:Math.random()<.15,grow:0});this.sp=.3;}
    this.drops=this.drops.filter(d=>!this.dark[d.room]);   // Licht aus: in diesem Keller tropft nichts mehr, der Eimer steht still
    this.drops.forEach(d=>{if(d.grow!=null){d.grow+=dt/.75;if(d.grow>=1){d.grow=null;d.v=20;}}else{d.v+=420*dt;d.y+=d.v*dt;}});
    // Eimer-KI der Vorschau; der gelbe Keller gießt absichtlich zu spät aus, damit man das Überlaufen sieht
    // Eimer-KI der Vorschau. Ausgießen = Knopf HALTEN: der Eimer kippt am Ausguss, pro Sekunde laufen 3 Tropfen heraus; loslassen unterbricht.
    // Rot unterbricht absichtlich auf halbem Weg und fängt weiter, Gelb gießt zu spät aus und läuft vorher über.
    this.bk.forEach((B,i)=>{const [x0,x1]=this.RM[i];B.wob=Math.max(0,B.wob-dt*4);if(this.dark[i]){B.hold=false;B.tilt=Math.max(0,(B.tilt||0)-dt*4);return;}if(B.fill>=1)B.fullT+=dt;else B.fullT=0;B.tilt=B.tilt||0;
      const atSink=Math.abs(B.x-(x0+88))<4,nearSock=B.x>x1-110;
      if(B.hold){B.tilt=Math.min(1,B.tilt+dt*4);if(B.tilt>.85){B.acc=(B.acc||0)+dt*3;while(B.acc>=1&&B.fill>0){B.acc-=1;B.fill=Math.max(0,B.fill-1/this.CAP);
          if(B.floor){this.pud[i]=Math.min(1,this.pud[i]+.03);this.rip.push({x:B.x+B.dir*62,room:i,l:.8});   // daneben gekippt: jeder Tropfen landet in der Pfütze
            if(nearSock){const [sx,sy]=this.sw[i];this.flick[i]=1.1;for(let k=0;k<14;k++)this.sparks.push({x:sx+(Math.random()-.5)*16,y:sy+12,vx:(Math.random()-.5)*240,vy:-60-Math.random()*200,l:.2+Math.random()*.3});this.pops.push({x:sx-50,y:sy-60,txt:'FUNKEN!',col:'#ffe24a',l:.7});}}}}
        const stop=B.fill<=0||(i===0&&!B.floor&&B.fill<=.5&&!B.didStop);if(stop){B.hold=false;B.acc=0;if(B.fill>0){B.didStop=true;this.pops.push({x:x0+130,y:FL-170,txt:'UNTERBROCHEN',col:'#f2c230',l:1.2});}else{B.didStop=false;this.pops.push(B.floor?{x:(x0+x1)/2,y:FL-170,txt:'AUSGEKIPPT – PFÜTZE STEIGT',col:'#ff6a5a',l:1.6}:{x:x0+130,y:FL-170,txt:'AUSGEGOSSEN',col:'#8ad8ff',l:1.2});B.floor=false;}}return;}
      if(B.tilt>0){B.tilt=Math.max(0,B.tilt-dt*4);return;}
      let tx;const go=B.fill>=.95&&(!B.lazy||B.fullT>2.4);
      const oops=i===0&&B.oops&&this.pud[i]<.25;   // Rot erwischt jedes zweite Mal die falsche Seite und kippt neben der Steckdose aus
      if(go){tx=oops?x1-60:x0+88;const there=oops?Math.abs(B.x-tx)<4:atSink;if(there){B.hold=true;B.acc=0;B.floor=oops;B.dir=oops?1:-1;if(i===0)B.oops=!B.oops;}}
      else{const cand=this.drops.filter(d=>d.room===i&&!d.done).map(d=>{const tt=(d.grow!=null?(1-d.grow)*.75:0)+(-d.v+Math.sqrt(d.v*d.v+2*420*Math.max(0,FL-60-d.y)))/420;return{d,tt};}).filter(o=>Math.abs(o.d.x-B.x)/(i===1?180:260)<o.tt+.05||o.tt<.2).sort((a,b)=>a.tt-b.tt)[0];tx=cand?cand.d.x:(x0+x1)/2;}
      const sp=(i===1?180:260)*(1-Math.min(1,B.fill)*.4),dx=tx-B.x;B.v=dt>0?Math.sign(dx)*Math.min(Math.abs(dx)/dt,sp):0;B.x=clamp(B.x+B.v*dt,x0+40,x1-40);});
    this.drops.forEach(d=>{if(d.done||d.grow!=null)return;const B=this.bk[d.room];
      if(d.y>=FL-64&&d.y<=FL-46&&Math.abs(d.x-B.x)<28&&!(B.tilt>.2)){d.done=true;this.score[d.room]++;
        if(B.fill>=1){for(const sd of[-1,1])this.spill.push({x:B.x+sd*33,room:d.room,l:.9,sd});this.pud[d.room]=Math.min(1,this.pud[d.room]+.03);B.wob=1;
          for(let k=0;k<6;k++)this.spl.push({x:d.x,y:FL-60,vx:(Math.random()-.5)*120,vy:-60-Math.random()*60,l:.4});
          if(!this.pops.some(p=>p.room===d.room&&p.txt==='LÄUFT ÜBER!'))this.pops.push({x:B.x,y:FL-130,txt:'LÄUFT ÜBER!',col:'#ff6a5a',l:1,room:d.room});}
        else{B.fill=Math.min(1,B.fill+(d.big?2:1)/this.CAP);B.wob=1;for(let k=0;k<4;k++)this.spl.push({x:d.x,y:FL-56,vx:(Math.random()-.5)*60,vy:-60-Math.random()*40,l:.3});}}
      else if(d.y>=FL-Math.round(this.pud[d.room]*46)-2){d.done=true;this.pud[d.room]=Math.min(1,this.pud[d.room]+.03);this.rip.push({x:d.x,room:d.room,l:.8});for(let k=0;k<8;k++)this.spl.push({x:d.x,y:d.y,vx:(Math.random()-.5)*130,vy:-90-Math.random()*90,l:.45});}});
    this.drops=this.drops.filter(d=>!d.done);
    // Pfütze: Steckdose unten bei 40 px über dem Boden. Ab 26 px sprühen Funken, bei 40 px Kurzschluss: greller Blitz, Knall, Licht aus – der Spieler ist raus.
    // In der Vorschau steigt das Wasser im blauen Keller langsam, nach dem Kurzschluss wird der Keller nach ein paar Sekunden zurückgesetzt.
    this.pud=this.pud.map((p,i)=>i===2&&!this.dark[i]?Math.min(1,p+dt*.022):Math.max(.05,p-dt*.004));
    this.pud.forEach((p,i)=>{const h=p*46,[sx,sy]=this.sw[i];
      if(this.dark[i]){this.dark[i]+=dt;if(this.dark[i]>10){this.dark[i]=0;this.pud[i]=.15;this.bk[i].fill=.1;}return;}
      if(h>=40){this.dark[i]=.001;this.flash[i]=1;this.pops.push({x:(this.RM[i][0]+this.RM[i][1])/2,y:FL-200,txt:'KURZSCHLUSS',col:'#ffe24a',l:2.2});for(let k=0;k<40;k++)this.sparks.push({x:sx,y:sy+22,vx:(Math.random()-.5)*320,vy:-Math.random()*260,l:.4+Math.random()*.5});}
      else if(h>=26&&Math.random()<dt*(4+(h-26)*.8)){for(let k=0;k<6;k++)this.sparks.push({x:sx+(Math.random()-.5)*20,y:sy+26,vx:(Math.random()-.5)*160,vy:-40-Math.random()*140,l:.15+Math.random()*.25});if(Math.random()<.35)this.pops.push({x:sx-40,y:sy-50,txt:'FUNKEN!',col:'#ffe24a',l:.6});}});
    // Pfützen im bisherigen Stil
    this.pud.forEach((p,i)=>{const [x0,x1]=this.RM[i],h=Math.round(p*46),sy=FL-h;c.globalAlpha=.42;R(c,x0,sy,x1-x0,h+2,'#2a6aa8');c.globalAlpha=.22;R(c,x0,FL+2,x1-x0,H-FL-38,'#3a7ab8');c.globalAlpha=.3;for(let x=x0+6;x<x1;x+=22)R(c,x,FL+8+((x*7)%30),10,1,'#bfe4fa');c.globalAlpha=1;for(let x=x0;x<x1;x+=6)R(c,x+Math.round(Math.sin(t*3+x*.1)*2),sy,4,1,'#bfe4fa');});
    this.rip=this.rip.filter(q=>(q.l-=dt)>0);this.rip.forEach(q=>{const sy=FL-Math.round(this.pud[q.room]*46),u=1-q.l/.8,rw=Math.round(4+u*24);c.globalAlpha=q.l;R(c,q.x-rw,sy-1,rw*2,1,'#e8f6ff');R(c,q.x-rw+2,sy+1,rw*2-4,1,'#9fd0f0');c.globalAlpha=1;});
    this.drops.forEach(d=>{const s=d.big?3:2;if(d.grow!=null){const g=d.grow,sz=g<.4?1:g<.8?2:(d.big?3:2);R(c,d.x-1,d.y-2,2,2,'#7cc0ec');dropSpr(c,d.x,d.y+sz*2+Math.round(g*2),sz);}else{dropSpr(c,d.x,d.y,s);if(d.v>150){c.globalAlpha=.3;R(c,d.x-1,d.y-14,2,8,'#9fd0f0');c.globalAlpha=1;}}});
    this.spl=this.spl.filter(q=>(q.l-=dt)>0);this.spl.forEach(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=400*dt;R(c,q.x,q.y,2,2,'#bfe4fa');});
    this.bk.forEach((B,i)=>{const col=PC[i],dk=['#8a221a','#8a6610','#1a4078'][i],lt=['#ff8a7a','#ffe07a','#8ac0ff'][i],u=ss(B.tilt||0),dir=B.dir||-1,ang=u*1.15*dir,lift=u*(B.floor?22:66),full=B.fill>=1;
      (style?this.bucketB:this.bucketA).call(this,c,B.x,FL-2-lift,col,dk,lt,B.fill,ang,full,t);
      if(B.hold&&u>.85&&B.fill>0){const [x0]=this.RM[i],ex=B.x+dir*40,ey=FL-2-lift-40,tx2=B.floor?B.x+dir*62:x0+30,ty2=B.floor?FL-Math.round(this.pud[i]*46):FL-74;R(c,B.x-50,FL-2-lift-62,100,12,I);T(c,'KNOPF HALTEN',B.x,FL-2-lift-60,8,'#f2c230','Silkscreen','center');for(let k=0;k<9;k++){const v=k/8;R(c,lerp(ex,tx2,v)-2,lerp(ey,ty2,v)-Math.sin(v*Math.PI)*10-2,4,4,'#5aa8e0');}}
      if(full&&!(B.tilt>0)){R(c,B.x-26,FL-112,52,16,I);R(c,B.x-24,FL-110,48,12,Math.floor(t*4)%2?'#ff6a5a':'#f2c230');T(c,'VOLL!',B.x,FL-108,8,I,'Silkscreen','center');}});
    this.spill=this.spill.filter(q=>(q.l-=dt)>0);this.spill.forEach(q=>{const u=1-q.l/.9;for(let y=FL-58;y<FL-58+u*56;y+=4)R(c,q.x+q.sd*Math.round((y-(FL-58))*.08),y,3,4,'#5aa8e0');});
    this.sw.forEach(([sx,sy],i)=>{if(this.dark[i]){c.globalAlpha=.8;disc(c,sx,sy+15,12,'#050505');R(c,sx-6,sy-6,12,10,'#0a0a0a');c.globalAlpha=1;}});   // nach dem Kurzschluss: verrußte Steckdose
    this.sparks=this.sparks.filter(s=>(s.l-=dt)>0);this.sparks.forEach(s=>{s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=500*dt;R(c,s.x,s.y,2,2,Math.random()<.5?'#fff6c0':'#ffd030');});
    this.RM.forEach(([x0,x1],i)=>{if(this.fOff[i]&&!this.dark[i]){c.globalAlpha=.55;R(c,x0,26,x1-x0,H-26-40,'#020406');c.globalAlpha=1;}
      if(this.dark[i]){c.globalAlpha=Math.min(.86,this.dark[i]*3);R(c,x0,26,x1-x0,H-26-40,'#020406');c.globalAlpha=1;
        if(this.dark[i]>.4){const mx=(x0+x1)/2,my=170;R(c,mx-92,my-8,184,52,I);R(c,mx-90,my-6,180,48,'#1a1206');R(c,mx-90,my-6,180,2,'#ffe24a');R(c,mx-90,my+40,180,2,'#ffe24a');T(c,'KURZSCHLUSS!',mx,my+2,14,'#ffe24a','Silkscreen','center');T(c,'GAME OVER',mx,my+22,10,'#ff6a5a','Silkscreen','center');}}
      if(this.flash[i]>0){c.globalAlpha=this.flash[i];R(c,x0,26,x1-x0,H-26,'#ffffff');c.globalAlpha=1;this.flash[i]=Math.max(0,this.flash[i]-dt*3.5);}});
    // Anzeige unten: Spieler, Tropfen gesamt, Eimerfüllung als Tropfen (grau = leer, blau = gefüllt; ein großer Tropfen füllt zwei), Pfütze
    this.bk.forEach((B,i)=>{const [x0,x1]=this.RM[i],col=PC[i],full=B.fill>=1,n=Math.round(clamp(B.fill,0,1)*this.CAP);R(c,x0+56,H-40,x1-x0-62,38,I);R(c,x0+56,H-38,3,34,col);R(c,x0+62,H-35,22,26,'#1a232e');avatar(c,x0+63,H-36,[0,4,1][i],1.3);
      T(c,'P'+(i+1)+' · '+(this.dark[i]?'RAUS · KURZSCHLUSS':this.score[i]+' TROPFEN'),x0+90,H-36,8,this.dark[i]?'#ffe24a':col);if(full)T(c,'VOLL!',x0+214,H-36,8,Math.floor(t*4)%2?'#ff6a5a':'#f2c230');
      for(let k=0;k<this.CAP;k++)this.hudDrop(c,x0+90+k*17,H-25,k<n);
      R(c,x1-30,H-34,8,26,'#1a232e');R(c,x1-30,H-34+26-Math.round(26*this.pud[i]),8,Math.round(26*this.pud[i]),this.pud[i]>.56?'#ff6a5a':'#2a78c0');R(c,x1-33,H-34+26-Math.round(26*40/46),14,1,'#ffe24a');/* gelbe Marke = Höhe des Schalters */});
    this.pops=this.pops.filter(p=>(p.l-=dt)>0);/* Pops bleiben unsichtbar – sie lösen nur die Geräusche aus (POPSFX) */
    R(c,0,0,W,26,I);T(c,'ROHRBRUCH',16,6,12,'#8ad8ff');T(c,'DREI KELLER · DIE ALTEN ROHRE TROPFEN',130,9,8,'#8a9aaa');
    const lvl=Math.floor(t*3)%2?5:4;T(c,'DRUCK',W-230,9,8,'#8a9aaa');for(let k=0;k<5;k++)R(c,W-180+k*14,7,10,10,k<lvl?(k>2?'#ff6a5a':'#f2c230'):'#2a3440');T(c,'02:13',W-56,7,10,'#e8e4d8','Silkscreen','right');}
};

/* ================= 15 NÄCHSTER HALT ================= */
const tram={
  SH:172,M:9,TX:330,VM:8,PL:25.6,NP:[3,2,4,3,2,1],STOPS:['MARKTPLATZ','RATHAUS','ZOO','OPER','HAUPTBAHNHOF','ENDSTATION'],A:1.25,
  init(){
    this.L=[0,1,2].map(l=>{const st=[];let s=48;for(let k=0;k<6;k++){st.push(s);s+=80+((k*37)%40);}return{x:0,v:0,mode:'go',si:0,dw:0,st,err:[0,1.2,3.4][l],served:0,rev:false};});
    this.CW=7600;this.CO=400;
    this.city=[0,1,2].map(l=>{const [cv,b]=mk(this.CW,140),r=rng(101+l*7),st=this.L[l].st,M=this.M,free=x=>!st.some(s0=>x>s0*M-190+this.CO&&x<s0*M+110+this.CO);
      ['#b8d4e4','#c4dce8','#d2e2e8','#e2e4dc','#eee0c8'].forEach((col,i)=>R(b,0,i*14,this.CW,14,col));
      for(let k=0;k<14;k++){const x=k*560+r()*200,y=14+r()*24;[[0,0,10],[14,-4,13],[30,0,10]].forEach(([dx,dy,rr])=>disc(b,x+dx,y+dy,rr,'#ffffff'));}
      for(let x=0;x<this.CW;x+=4){const h=46+16*Math.sin(x*.004+l)+8*Math.sin(x*.013);R(b,x,120-h,4,h,'#aebccc');}
      let x=0,alt=0;while(x<this.CW){const w=80+Math.floor(r()*50);if(!free(x)||!free(x+w)){x+=10;continue;}const h=64+Math.floor(r()*40),col=(alt++%2)?'#d6dde8':'#c4cfe0',y=140-h;
        R(b,x,y,w,h,col);R(b,x,y,w,2,'#e8eef6');R(b,x+w-2,y,2,h,'#aab6c8');
        if(r()<.5){for(let k=0;k<w;k+=6){const hh=Math.round(10*(1-Math.abs(k-w/2)/(w/2)));R(b,x+k,y-hh,6,hh,'#8a6a7a');}}else{R(b,x-2,y-5,w+4,5,'#8a6a7a');}
        for(let fy=y+10;fy<140-12;fy+=22)for(let fx=x+10;fx<x+w-14;fx+=20){R(b,fx,fy,10,14,'#5a6a88');R(b,fx,fy,10,2,'#7a8aa8');R(b,fx-1,fy+14,12,2,'#e8eef6');}
        x+=w+2;}
      return cv;});
    this.strip=mk(1000,this.SH);this.pops=[];this.win=null;},
  person(b,x,y,ci,fade){const col=['#e86a3a','#4a8ad8','#9a6ac8','#3f9a5c'][ci];if(fade)b.globalAlpha=.5;R(b,x,y-16,8,10,col);R(b,x+1,y-23,6,7,'#e0a982');R(b,x+1,y-24,6,2,'#4a3020');R(b,x,y-6,3,6,'#2a2a3a');R(b,x+5,y-6,3,6,'#2a2a3a');R(b,x,y-16,8,1,'#ffffff55');b.globalAlpha=1;},
  tramDraw(c,x,y,col,dk,num,doorOpen,t,v,dist){const L=132,H=58;x=Math.round(x);
    c.globalAlpha=.3;R(c,x-L/2+6,y+2,L-12,4,'#000000');c.globalAlpha=1;
    const top=y-H-12;
    R(c,x-L/2+4,top,L-8,H,dk);R(c,x-L/2+2,top+3,L-4,H-3,col);R(c,x-L/2,top+8,L,H-14,col);
    R(c,x-L/2+2,top-4,L-4,6,'#e8e2d0');R(c,x-L/2+4,top-6,L-8,3,'#c8c2b0');
    R(c,x-L/2+2,top+12,L-4,22,'#f4ead2');
    for(let k=0;k<5;k++){const wx=x-L/2+10+k*21;R(c,wx,top+14,16,18,'#2a3a52');R(c,wx,top+14,16,3,'#6a8ab0');R(c,wx+2,top+17,3,10,'#9ac0e0');}
    const dx=x+L/2-30,dw=doorOpen?6:0;R(c,dx,top+12,20,H-14,'#3a3a4a');R(c,dx+1,top+14,9-dw,H-18,'#4a6080');R(c,dx+10+dw,top+14,9-dw,H-18,'#4a6080');
    R(c,x+L/2-4,top+14,4,16,'#2a3a52');R(c,x+L/2-2,top+40,3,4,'#fff2a0');R(c,x-L/2-1,top+40,3,4,v<-.05?'#ffffff':'#c8382c');
    R(c,x-L/2+6,top+38,L-40,3,'#ffffff55');T(c,String(num),x-L/2+14,top+40,10,'#f4ead2');
    R(c,x-L/2+2,y-16,L-4,4,'#2a2a2a');
    const wa=(dist||0)*this.M/8;
    for(const bx of[x-L/2+26,x+L/2-26]){
      for(const ox of[-11,11]){const wx=bx+ox,wy=y-8;disc(c,wx,wy,8,'#25262c');ring(c,wx,wy,8,2,'#8c8e98');disc(c,wx,wy,5,'#383a42');R(c,wx-6,wy+7,12,1,'#c8cad2');
        const mx=Math.round(wx+Math.cos(wa)*4),my=Math.round(wy+Math.sin(wa)*4);R(c,mx-1,my-1,3,3,'#d8dae2');R(c,Math.round(wx-Math.cos(wa)*4)-1,Math.round(wy-Math.sin(wa)*4)-1,2,2,'#15161a');disc(c,wx,wy,1,'#9a9ca6');}
      R(c,bx-21,y-15,42,3,'#34353c');R(c,bx-21,y-15,42,1,'#56585f');
      for(const ox of[-11,11]){R(c,bx+ox-3,y-14,6,3,'#2a2b31');R(c,bx+ox-1,y-14,2,1,'#8c8e98');}
      for(let k=0;k<3;k++)R(c,bx-5+k,y-18+k,10-k*2,1,'#5a5c64');}
    R(c,x-L/2+2,y-20,L-4,12,dk);R(c,x-L/2+2,y-20,L-4,1,'rgba(255,255,255,.2)');R(c,x-L/2+2,y-9,L-4,1,'rgba(0,0,0,.35)');for(let k=x-L/2+10;k<x+L/2-8;k+=16)R(c,k,y-17,2,6,'rgba(0,0,0,.18)');
    const px=x-6;ln(c,px-10,top-6,px,36-28+top-top+44-36+top-top,2,'#3a3a3a');
    ln(c,px-12,top-6,px,top-24,2,'#3a3a3a');ln(c,px+12,top-6,px,top-24,2,'#3a3a3a');ln(c,px,top-24,px-8,36+4,2,'#3a3a3a');R(c,px-16,36+3,16,2,'#5a5a5a');
    if(Math.abs(v)>2&&Math.floor(t*12)%5===0){R(c,px-10,36,3,3,'#bff0ff');R(c,px-6,33,2,2,'#ffffff');}},
  lane(l,t,dt){const S=this.L[l],M=this.M,b=this.strip[1],SH=this.SH;
    const tgt=S.st[S.si]??Infinity;
    if(S.mode==='go'&&S.si<6){const bd=S.v*S.v/(2*this.A),aim=tgt+S.err*(S.si%2===0?1:.3);if(S.x+bd<aim-.5)S.v=Math.min(S.v+2.2*dt,this.VM);else S.v=Math.max(0,S.v-this.A*dt);S.x+=S.v*dt;
      if(S.v===0){if(Math.abs(S.x-tgt)<.6){S.mode='door';S.dw=0;}else if(S.x>tgt){S.mode='back';this.pops.push({l,txt:'ZU WEIT! ZURÜCK',col:'#c8382c',life:1.4});}else S.v=.5;}}
    else if(S.mode==='back'){S.x-=.7*dt;S.rev=true;if(S.x<=tgt+.3){S.x=tgt;S.mode='door';S.dw=0;S.rev=false;}}
    else if(S.mode==='door'){S.dw+=dt;if(S.dw>.3+this.NP[S.si%this.NP.length]*.6+.8){S.served++;S.si++;S.mode=S.si<6?'go':'done';S.err=[0,1.2,3.4][l]*(.5+((S.si*7)%5)/5);if(S.si>=6&&!this.win)this.win=l;}}
    const cam=S.x*M-this.TX-36,cx0=Math.round(cam)+this.CO;
    R(b,0,0,1000,140,'#b8d4e4');{const sx=clamp(cx0,0,this.CW-1000);b.drawImage(this.city[l],sx,0,1000,140,sx-cx0,0,1000,140);}
    R(b,0,118,1000,30,'#7a7268');for(let x=-((Math.round(cam)%6)+6)%6;x<1000;x+=6){const h=((Math.floor((x+cam)/6)*9301+49297)%233280)/233280;R(b,x,120+Math.round(h*24),3,2,h>.5?'#8a8278':'#6a625a');}
    for(let x=-((Math.round(cam)%14)+14)%14;x<1000;x+=14){R(b,x,139,9,9,'#5a4232');R(b,x,139,9,2,'#7a5a42');R(b,x+8,139,1,9,'#3a2a1e');}
    R(b,0,135,1000,4,'#9aa0a8');R(b,0,135,1000,1,'#e0e6ec');R(b,0,138,1000,1,'#5a6068');
    R(b,0,36,1000,2,'#2a2a2a');for(let m=Math.floor(cam/(25*M))*25;m*M-cam<1040;m+=25){const x=Math.round(m*M-cam);R(b,x,30,4,88,'#4a5a4a');R(b,x,36,30,2,'#4a5a4a');R(b,x-2,26,8,6,'#3a4a3a');}
    S.st.forEach(s0=>{const x=Math.round(s0*M-cam),z0=x-110,z1=x+38;if(z1<0||z0>1000)return;
      for(let xx=Math.max(0,z0);xx<Math.min(1000,z1);xx++){const wx=Math.round(xx+cam),m=((wx%14)+14)%14;R(b,xx,139,1,9,m<9?(m===0?'#c8c8c4':'#9a9a96'):'#6a6460');}
      R(b,z0,135,z1-z0,4,'#9aa0a8');R(b,z0,135,z1-z0,1,'#e0e6ec');R(b,z0,138,z1-z0,1,'#5a6068');});
    this.tramDraw(b,this.TX,136,PC[l],['#8a221a','#8a6610','#1a4078'][l],l+1,S.mode==='door',t,S.v||(S.rev?-.7:0),S.x);
    R(b,0,146,1000,26,'#5e6e52');for(let x=-((Math.round(cam)%10)+10)%10;x<1000;x+=10){const h=((Math.floor((x+cam)/10)*7919+104729)%233280)/233280;R(b,x,148+Math.round(h*18),2,3,h>.5?'#6e7e5e':'#4e5e44');}R(b,0,146,1000,2,'#4a5a40');
    S.st.forEach((s,k)=>{const x=Math.round(s*M-cam);if(x<-200||x>1200)return;const done=k<S.si,cur=k===S.si,np=this.NP[k%this.NP.length],z0=x-110,z1=x+38;
      const PT=121;R(b,z0-2,PT,z1-z0+4,172-PT,'#241f1f');
      R(b,z0,PT,z1-z0,9,'#8e8682');for(let xx=z0;xx<z1;xx+=18){R(b,xx,PT,1,9,'#6e6662');R(b,xx+1,PT,16,1,'#a8a09c');}
      R(b,z0,PT,z1-z0,2,'#f0e8d8');R(b,z0,PT+2,z1-z0,1,'#c8c0b0');for(let xx=z0+2;xx<z1-2;xx+=4)R(b,xx,PT+5,2,2,'#f2c230');
      R(b,z0,PT+9,z1-z0,3,'#d8d0c0');R(b,z0,PT+12,z1-z0,1,'#5a5250');
      for(let yy=PT+13,row=0;yy<170;yy+=8,row++)for(let xx=z0+(row%2)*10;xx<z1;xx+=20){R(b,xx+1,yy+1,18,6,'#4a4242');R(b,xx+1,yy+1,18,1,'#5e5656');}
      R(b,z0,170,z1-z0,2,'#141010');R(b,z0-2,PT,2,172-PT,'#141010');R(b,z1,PT,2,172-PT,'#141010');R(b,z0,PT+13,2,170-PT-13,'#3a3434');
      const hx=z1+10;R(b,hx,92,3,30,'#4a4a52');disc(b,hx+1,88,9,'#f2c230');disc(b,hx+1,88,7,'#2e6a3e');T(b,'H',hx+1,84,8,'#f2c230','Silkscreen','center');
      let boarded=0;if(cur&&S.mode==='door')boarded=Math.min(np,Math.floor(Math.max(0,S.dw-.3)/.6));
      if(!done)for(let p=boarded;p<np;p++)this.person(b,x-8-(p-boarded)*13,128,(p+k)%4);
      if(cur&&S.mode==='door'&&boarded<np){const u=(Math.max(0,S.dw-.3)%.6)/.6;this.person(b,Math.round(lerp(x-8,x-4,u)),Math.round(lerp(128,118,u)),(boarded+k)%4,u>.7);}});
    return S;},
  draw(c,t){const dt=clamp(t-(this.pt??t),0,.05);this.pt=t;R(c,0,0,W,H,'#2a2630');
    if(this.L.every(S=>S.mode==='done')){this.init();}
    for(let l=0;l<3;l++){const S=this.lane(l,t,dt),y0=26+l*(this.SH+6);c.drawImage(this.strip[0],0,y0);
      R(c,10,y0+6,186,40,'#2a2630e6');R(c,10,y0+6,3,40,PC[l]);R(c,18,y0+10,32,32,'#f4ead2');avatar(c,19,y0+9,[0,4,1][l],2);
      T(c,'LINIE '+(l+1),58,y0+10,10,PC[l]);crank(c,66,y0+34,t*S.v*1.5,PC[l]);T(c,Math.round(Math.abs(S.v)*3.6)+' KM/H'+(S.rev?' ZURÜCK':''),80,y0+30,8,'#f4ead2');
      {const NP=this.NP,tot=NP.reduce((a,b)=>a+b,0),cur=S.si<6?NP[S.si%NP.length]:0,brd=S.mode==='door'?Math.min(cur,Math.floor(Math.max(0,S.dw-.3)/.6)):0,inn=NP.slice(0,S.si).reduce((a,b)=>a+b,0)+brd,bx=W-300,by=y0+6;
        R(c,bx,by,290,62,'#2a2630ee');R(c,bx,by,290,2,PC[l]);T(c,'FAHRGÄSTE',bx+10,by+6,8,'#c8c2d0');T(c,String(inn),bx+10,by+18,24,'#f4ead2');T(c,'/'+tot,bx+10+String(inn).length*16+2,by+28,10,'#8a8498');
        let k=0;for(let st=0;st<6;st++)for(let q=0;q<NP[st];q++){const ix=bx+84+(k%8)*25,iy=by+8+Math.floor(k/8)*26,isIn=st<S.si||(st===S.si&&q<brd),isNext=st===S.si&&!isIn,blink=isNext&&Math.floor(t*3)%2;
          const fc=isIn?PC[l]:isNext?(blink?'#f4d890':'#c8a85a'):'#4a4456';R(c,ix+4,iy,8,7,isIn?'#e0a982':fc);R(c,ix+2,iy+8,12,10,fc);R(c,ix+3,iy+18,4,4,fc);R(c,ix+9,iy+18,4,4,fc);if(isNext){R(c,ix,iy-2,16,1,'#f4d890');}k++;}
        T(c,S.si<6?(S.mode==='door'&&brd>=cur?'ALLE DRIN · WEITER!':'› '+this.STOPS[S.si]+' · '+(cur-brd)+' WARTEN'):'ENDSTATION · '+inn+' AN BORD',bx+84,by+58-6,8,S.mode==='door'&&brd>=cur?'#7fd17f':'#f4d890');}
      const pp=this.pops.find(p=>p.l===l);if(pp){R(c,380,y0+54,240,22,'#f4ead2');T(c,pp.txt,500,y0+60,10,pp.col,'Silkscreen','center');}
      }
    this.pops=this.pops.filter(p=>(p.life-=dt)>0);
    R(c,0,0,W,24,'#2a2630');T(c,'NÄCHSTER HALT',14,7,12,'#f4d890');T(c,'KURBELN = FAHREN · LOSLASSEN = AUSROLLEN · RÜCKWÄRTS NUR IM SCHRITTTEMPO',W-14,9,8,'#c8c2d0','Silkscreen','right');}
};

/* ================= 16 STERNENDRIFT ================= */
const ast={
  init(){[this.bg,this.b]=mk(W,H);const b=this.b,r=rng(13);
    b.clearRect(0,0,W,H);
    for(let i=0;i<260;i++){const x=r()*W,y=r()*H,k=r();R(b,x,y,k>.9?2:1,k>.9?2:1,k>.95?'#ffe8a0':k>.8?'#a0c8ff':'#d8d0f0');}
    [[120,80],[880,200],[420,500]].forEach(([x,y])=>{R(b,x-4,y,9,1,'#ffffff');R(b,x,y-4,1,9,'#ffffff');R(b,x-1,y-1,3,3,'#ffffff');});
    this.NL=[{col:'#4a1a6a',g:10,blobs:[[260,190,170],[640,110,90]],sp:[6,2],ph:0},{col:'#7a2a86',g:8,blobs:[[300,210,110],[620,140,60],[180,330,70]],sp:[-4,3],ph:2},{col:'#122838',g:9,blobs:[[760,390,150],[900,260,80]],sp:[3,-2],ph:4},{col:'#173446',g:7,blobs:[[740,410,90],[560,470,60]],sp:[-5,-3],ph:1}];
    this.astr=[];for(let i=0;i<11;i++)this.spawnA(i<4?3:i<8?2:1);
    this.frames={};this.ships=[0,1,2].map(i=>({i,x:300+i*200,y:280,vx:0,vy:0,a:-Math.PI/2,boost:0,fuel:1,inv:2,lives:3,t:0,dust:[12,9,15][i],boostT:0}));
    this.dust=Array.from({length:6},()=>({x:Math.random()*W,y:Math.random()*H,ph:Math.random()*6}));this.parts=[];this.pops=[];},
  spawnA(sz){const e=Math.floor(Math.random()*4),x=e===0?-40:e===1?W+40:Math.random()*W,y=e===2?-40:e===3?H+40:Math.random()*H,sp=(4-sz)*14+16,a=Math.random()*6.28;
    this.astr.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:[0,12,20,32][sz],seed:Math.floor(Math.random()*1000),rot:Math.random()*6,vr:(Math.random()-.5)*.8});},
  sprite(A,fr){const key=A.seed+'_'+A.r+'_'+fr;if(this.frames[key])return this.frames[key];const S=A.r*2+8,[cv,b]=mk(S,S),rr=rng(A.seed+1),NV=6+Math.floor(rr()*3),va=[],vr=[];
    for(let i=0;i<NV;i++){va.push((i+.15+rr()*.7)/NV*Math.PI*2);vr.push(.62+rr()*.4);}const fo=Array.from({length:NV},()=>rr()*.5-.25),rot=fr/8*Math.PI*2,P=2,TONES=['#585858','#80807e','#b0b0ac','#dcdcd8','#ffffff'],BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    const pts=va.map((a,i)=>[Math.cos(a+rot)*A.r*vr[i],Math.sin(a+rot)*A.r*vr[i]]);
    const inside=(x,y)=>{let w=false;for(let i=0,j=NV-1;i<NV;j=i++){const [xi,yi]=pts[i],[xj,yj]=pts[j];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))w=!w;}return w;};
    const cr=Array.from({length:2+Math.floor(rr()*2)},()=>[rr()*1.0-.5,rr()*1.0-.5,.12+rr()*.12]);
    for(let y=0;y<S;y+=P)for(let x=0;x<S;x+=P){const dx=x+1-S/2,dy=y+1-S/2;if(!inside(dx,dy))continue;
      let an=Math.atan2(dy,dx)-rot;an=((an%(Math.PI*2))+Math.PI*2)%(Math.PI*2);let fi=0;for(let i=0;i<NV;i++)if(an>=va[i])fi=i;
      const ma=(va[fi]+(va[(fi+1)%NV]+(fi===NV-1?Math.PI*2:0)))/2+rot,d=Math.hypot(dx,dy)/A.r,nx=Math.cos(ma),ny=Math.sin(ma);
      let lit=(-nx*.7-ny*.7)*Math.min(1,d*1.4)+fo[fi]+(1-d)*.35+.15;
      const ca=Math.cos(rot),sa=Math.sin(rot);for(const [cx,cy,cs] of cr){const rx=(cx*ca-cy*sa)*A.r,ry=(cx*sa+cy*ca)*A.r,cd=Math.hypot(dx-rx,dy-ry)/(cs*A.r);if(cd<1)lit+=(cd<.75?-.55:.25)*((dx-rx)*-.7+(dy-ry)*-.7>0?1:-1)*-1-.2;}
      const v=clamp((lit+.6)/1.6,0,.999)*4,ti=Math.floor(v),f=v-ti,th=BAY[((y/P)%4)*4+((x/P)%4)]/16;let col=TONES[Math.min(4,f>th?ti+1:ti)];
      let edge=false;for(const [ox,oy] of[[3,3],[4,0],[0,4]])if(!inside(dx+ox,dy+oy))edge=true;if(edge&&nx+ny>.2&&lit<.5)col=((x+y)/P)%2?'#4ab0b8':'#2a7a88';
      R(b,x,y,P,P,col);}
    this.frames[key]=cv;return cv;},
  shipDraw(c,s,t){const col=PC[s.i],dk=['#8a221a','#8a6610','#1a4078'][s.i],rows=["......ww......",".....wccw.....","....kccccw....","....kcggck....","...kccggcck...","...kccccccck..","..kdcccccccdk.","..kdcccccccdk.",".kddkccccckddk","kddk.kfffk.kddk".slice(0,14),"kdk...kfk...kd".slice(0,14)];
    if(s.inv>0&&Math.floor(t*10)%2)return;
    if(s.boostT>0)for(let k=0;k<6;k++){const d=18+k*5+Math.random()*4,sp=(Math.random()-.5)*6;const bx=s.x-Math.cos(s.a)*d-Math.sin(s.a)*sp,by=s.y-Math.sin(s.a)*d+Math.cos(s.a)*sp;R(c,bx-2,by-2,4,4,k<2?'#fff2a0':k<4?'#ffa040':'#e8401a');}
    rspr(c,rows,{w:'#f4f1ea',c:col,g:'#9fe0ff',k:'#1a1428',d:dk,f:'#e8e8f0'},s.x,s.y,s.a+Math.PI/2,3,1);
    if(s.inv>0){c.globalAlpha=.35;ring(c,s.x,s.y,18,2,'#9fe0ff');c.globalAlpha=1;}},
  neb(c,t){this.NL.forEach(L=>{c.fillStyle=L.col;const g=L.g,ox=Math.sin(t*.07+L.ph)*L.sp[0]*4,oy=Math.cos(t*.06+L.ph)*L.sp[1]*4;
      L.blobs.forEach(([bx,by,br],bi)=>{const cx=bx+ox+Math.sin(t*.2+bi+L.ph)*12,cy=by+oy+Math.cos(t*.17+bi*2+L.ph)*10,rx=br*1.6;
        for(let y=Math.floor((cy-br)/g)*g;y<cy+br;y+=g)for(let x=Math.floor((cx-rx)/g)*g;x<cx+rx;x+=g){const d=Math.hypot((x-cx)/1.6,y-cy)/br+.22*Math.sin(x*.035+y*.05+t*.4+L.ph)+.12*Math.sin(x*.09-y*.07-t*.3);if(d>=1)continue;const sz=Math.round((1-d)*g*.9);if(sz<1)continue;const o=(g-sz)>>1;c.fillRect(x+o,y+o,sz,sz);}});});},
  draw(c,t){const dt=clamp(t-(this.pt??t),0,.05);this.pt=t;R(c,0,0,W,H,'#0b0820');this.neb(c,t);c.drawImage(this.bg,0,0);
    this.astr.forEach(A=>{A.x+=A.vx*dt;A.y+=A.vy*dt;A.rot+=A.vr*dt;const m=A.r+20;if(A.x<-m)A.x=W+m;if(A.x>W+m)A.x=-m;if(A.y<-m)A.y=H+m;if(A.y>H+m)A.y=-m;});
    this.dust.forEach(d=>{const tw=Math.floor(t*6+d.ph)%3;R(c,d.x-1,d.y-3,2,6,'#ffe680');R(c,d.x-3,d.y-1,6,2,'#ffe680');if(tw===0)R(c,d.x-1,d.y-1,2,2,'#ffffff');c.globalAlpha=.25;disc(c,d.x,d.y,6,'#ffe680');c.globalAlpha=1;});
    this.ships.forEach(s=>{if(s.inv>0)s.inv-=dt;
      let th=null,best=1e9;this.astr.forEach(A=>{let dx=A.x-s.x,dy=A.y-s.y;const tt=Math.max(0,-(dx*(A.vx-s.vx)+dy*(A.vy-s.vy))/((A.vx-s.vx)**2+(A.vy-s.vy)**2+1));const cx=dx+(A.vx-s.vx)*Math.min(tt,1.5),cy=dy+(A.vy-s.vy)*Math.min(tt,1.5),cd=Math.hypot(cx,cy)-A.r;if(cd<best){best=cd;th={cx,cy};}});
      const near=this.dust.reduce((a,d)=>Math.hypot(d.x-s.x,d.y-s.y)<Math.hypot(a.x-s.x,a.y-s.y)?d:a);
      let want=Math.atan2(near.y-s.y,near.x-s.x),danger=best<60&&th;if(danger)want=Math.atan2(-th.cy,-th.cx)+(s.i-1)*.4;
      let da=((want-s.a+Math.PI*3)%(Math.PI*2))-Math.PI;s.a+=clamp(da,-3.2*dt,3.2*dt);
      const sp=Math.hypot(s.vx,s.vy),boost=s.fuel>.1&&Math.abs(da)<.5&&(danger||sp<60);
      if(boost){s.vx+=Math.cos(s.a)*160*dt;s.vy+=Math.sin(s.a)*160*dt;s.fuel=Math.max(0,s.fuel-dt*.5);s.boostT=.1;}else{s.fuel=Math.min(1,s.fuel+dt*.18);s.boostT-=dt;}
      const sp2=Math.hypot(s.vx,s.vy);if(sp2>170){s.vx*=170/sp2;s.vy*=170/sp2;}s.vx*=1-dt*.05;s.vy*=1-dt*.05;
      s.x=(s.x+s.vx*dt+W)%W;s.y=(s.y+s.vy*dt+H)%H;
      if(s.inv<=0)for(const A of this.astr)if(Math.hypot(A.x-s.x,A.y-s.y)<A.r+10){for(let k=0;k<26;k++){const a=Math.random()*6.28,v=40+Math.random()*120;this.parts.push({x:s.x,y:s.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.6+Math.random()*.6,c:[PC[s.i],'#ffa040','#fff2a0','#8a8a9a'][k%4]});}
        this.pops.push({x:s.x,y:s.y-24,txt:'P'+(s.i+1)+' GETROFFEN',col:PC[s.i],l:1.3});s.lives=s.lives>1?s.lives-1:3;s.x=W/2+(s.i-1)*80;s.y=H/2;s.vx=s.vy=0;s.inv=2.5;break;}
      this.dust.forEach(d=>{if(Math.hypot(d.x-s.x,d.y-s.y)<14){s.dust++;this.pops.push({x:d.x,y:d.y-16,txt:'+1',col:'#ffe680',l:.8});d.x=40+Math.random()*(W-80);d.y=40+Math.random()*(H-120);}});});
    this.astr.forEach(A=>{const fr=Math.floor(((A.rot%(Math.PI*2))+Math.PI*2)%(Math.PI*2)/(Math.PI*2)*8)%8,sp=this.sprite(A,fr);c.drawImage(sp,Math.round(A.x-sp.width/2),Math.round(A.y-sp.height/2));});
    this.ships.forEach(s=>this.shipDraw(c,s,t));
    this.parts=this.parts.filter(p=>(p.l-=dt)>0);this.parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;R(c,p.x-1,p.y-1,3,3,p.c);});
    this.pops=this.pops.filter(p=>(p.l-=dt)>0);this.pops.forEach(p=>T(c,p.txt,p.x,p.y-(1.3-p.l)*20,10,p.col,'Silkscreen','center'));
    R(c,0,0,W,24,'#0b0820cc');T(c,'STERNENDRIFT',14,7,12,'#c8a0ff');T(c,'RAD = DREHEN · KNOPF = SCHUB · IM ALL GIBT ES KEINE BREMSE',W-14,9,8,'#8a80b0','Silkscreen','right');
    this.ships.forEach((s,i)=>{const x=16+i*240,y=H-44;R(c,x,y,226,36,'#0b0820dd');R(c,x,y,226,2,PC[i]);R(c,x+6,y+6,26,26,'#1a1430');avatar(c,x+7,y+5,[0,4,1][i],1.6);
      T(c,'P'+(i+1),x+38,y+6,10,PC[i]);for(let k=0;k<3;k++){const lx=x+66+k*12;R(c,lx,y+8,8,8,k<s.lives?PC[i]:'#2a2440');}T(c,'✦ '+s.dust,x+218,y+6,10,'#ffe680','Silkscreen','right');
      T(c,'SCHUB',x+38,y+22,8,'#8a80b0');R(c,x+80,y+23,136,6,'#2a2440');R(c,x+80,y+23,Math.round(136*s.fuel),6,s.fuel>.3?'#9fe0ff':'#e84a3c');});}
};

/* ================= 17 TROCKENE FUESSE ================= */
const gap={
  BY:[150,300,450],GAPS:[[300,640],[360,700],[300,640]],GW:60,
  init(){[this.bg,this.b]=mk(W,H);const b=this.b,r=rng(77);
    ['#5a3a6a','#7a466a','#a85a62','#d0705a','#e8905a','#f2b06a'].forEach((col,i)=>{R(b,0,i*18,W,18,col);if(i)for(let x=0;x<W;x+=4)R(b,x+((x/4)%2?2:0),i*18,2,2,['#5a3a6a','#7a466a','#a85a62','#d0705a','#e8905a'][i-1]);});
    disc(b,700,96,26,'#ffd88a');disc(b,700,96,20,'#fff0c0');
    let x=0;while(x<W){const w=34+Math.floor(r()*22),h=40+Math.floor(r()*34);R(b,x,110-h,w,h,'#3a2438');const gt=r();if(gt<.4){for(let k=0;k<w/2;k+=2)R(b,x+k,110-h-k*.8,w-2*k,2,'#3a2438');}else if(gt<.7){R(b,x+w/2-6,110-h-14,12,14,'#3a2438');}for(let fy=110-h+8;fy<104;fy+=12)for(let fx=x+5;fx<x+w-6;fx+=10)if(r()<.45)R(b,fx,fy,4,6,'#ffcf6a');x+=w;}
    for(let y=108;y<H;y+=2){const u=(y-108)/(H-108);R(b,0,y,W,2,u<.3?'#1e5058':u<.6?'#1a4850':'#163e46');}
    for(let i=0;i<300;i++){const y=112+r()*(H-120),x=r()*W;R(b,x,y,6+r()*14,1,r()<.3?'#e8905a':'#2a6a72');}
    b.globalAlpha=.25;for(let y=112;y<H;y+=3){const w=Math.max(0,40-(y-112)*.06);R(b,700-w/2+Math.sin(y*.3)*6,y,w,2,'#ffd88a');}b.globalAlpha=1;
    R(b,0,108,W,4,'#6a5a4a');
    this.JAG={};const jag=(bi,gi,side,y)=>{const k=bi+'_'+gi+'_'+side;if(!this.JAG[k]){const rj=rng(bi*31+gi*7+side*3+5);this.JAG[k]=Array.from({length:24},(_,i)=>Math.round(rj()*10-(i<3?6:0)));}return this.JAG[k][Math.floor(clamp(y,0,47)/2)];};
    const inGap=(bi,x,y)=>this.GAPS[bi].some((g,gi)=>{const L=g-this.GW/2-jag(bi,gi,0,y),Rr=g+this.GW/2+jag(bi,gi,1,y);return x>=L&&x<Rr;});this.inGap=inGap;
    this.BY.forEach((Y,bi)=>{const gs=this.GAPS[bi];
      for(let x=0;x<W;x+=2){const near=gs.some(g=>Math.abs(x-g)<this.GW/2+14);if(!near){R(b,x,Y,2,44,'#c8a07a');continue;}for(let y=0;y<44;y+=2){if(inGap(bi,x,y))continue;const edge=inGap(bi,x-2,y)||inGap(bi,x+2,y);R(b,x,Y+y,2,2,edge?'#8a6a4a':'#c8a07a');}}
      for(let x=0;x<W;x+=2){if(inGap(bi,x,0)||inGap(bi,x,4))continue;R(b,x,Y,2,4,'#e8c8a0');R(b,x,Y+4,2,2,'#a8805a');}
      let row=0;for(let y=Y+8;y<Y+44;y+=7,row++)for(let x=(row%2)*10;x<W;x+=20){if(inGap(bi,x,y-Y)||inGap(bi,x+20,y-Y))continue;R(b,x,y,20,1,'#a8805a');R(b,x,y,1,7,'#a8805a');}
      for(let px=60;px<W;px+=140){if(gs.some(g=>Math.abs(px-g)<this.GW/2+50))continue;for(let a=0;a<Math.PI;a+=.03){const ax=px+Math.cos(a)*42,ay=Y+44-Math.sin(a)*24;R(b,ax,ay,2,Y+46-ay,'#163e46');}R(b,px-44,Y+44,6,4,'#8a6a4a');}
      for(let x=0;x<W;x+=12){if(gs.some((g,gi)=>x>g-this.GW/2-jag(bi,gi,0,0)-14&&x<g+this.GW/2+jag(bi,gi,1,0)+12))continue;R(b,x,Y-14,3,14,'#6a4a32');}for(let x=0;x<W;x+=2){if(gs.some((g,gi)=>x>g-this.GW/2-jag(bi,gi,0,0)-14&&x<g+this.GW/2+jag(bi,gi,1,0)+12))continue;R(b,x,Y-15,2,3,'#8a6a42');}
      gs.forEach((g,gi)=>{for(let y=0;y<44;y+=2){for(const sd of[0,1]){const ex=sd?g+this.GW/2+jag(bi,gi,1,y):g-this.GW/2-jag(bi,gi,0,y)-2;if(r()<.4)R(b,ex+(sd?2:-2),Y+y,2,2,'#6a4a32');}}
        for(const sd of[-1,1]){const ex=sd<0?g-this.GW/2-jag(bi,gi,0,0):g+this.GW/2+jag(bi,gi,1,0);R(b,ex-sd*4-1,Y+44,3,5,'#a8805a');R(b,ex-sd*8,Y+50,4,3,'#8a6a4a');}
        for(let k=0;k<5;k++)R(b,g-12+r()*24,Y+60+r()*6,4,2,'#c8a07a');});
      for(let lx=120;lx<W;lx+=260){if(gs.some(g=>Math.abs(lx-g)<this.GW))continue;R(b,lx,Y-46,3,46,'#2a2a2a');R(b,lx-4,Y-52,11,8,'#2a2a2a');R(b,lx-2,Y-50,7,4,'#ffe08a');b.globalAlpha=.18;disc(b,lx+1,Y-48,14,'#ffe08a');b.globalAlpha=1;}});
    this.boats=[0,1,2].map(i=>({x:this.GAPS[i][0],v:0}));this.peds=[];this.fall=[];this.sp=[0,1,2];this.score=[24,19,22];this.miss=[0,1,2];this.pops=[];this.spl=[];},
  VB:200,
  // Fairness: a pedestrian is only sent out if a boat moving at VB can serve every pedestrian on the bridge.
  mkPed(bi){const GW=this.GW,now=this.clk||0;this.need=this.need||[[],[],[]];this.need[bi]=this.need[bi].filter(n=>n.b>now);
    for(let tr=0;tr<6;tr++){const d=Math.random()<.5?1:-1,v=38+Math.random()*22,x0=d>0?-10:W+10;
      const iv=this.GAPS[bi].map(g=>{const dist=(g-x0)*d;return{g,a:now+(dist-GW/2-8)/v-.25,b:now+(dist+GW/2+8)/v+.25};});
      const ok=iv.every(n=>this.need[bi].every(o=>{if(o.g===n.g)return true;const free=n.a>o.b?n.a-o.b:o.a>n.b?o.a-n.b:-1;return free>=Math.abs(n.g-o.g)/this.VB;}));
      if(ok){this.need[bi].push(...iv);return{bi,x:x0,dir:d,v,ph:Math.random()*6,col:['#ffd0c0','#c8e4ff','#e4d4ff','#c8f0d4','#fff0b0','#ffd4ea'][Math.floor(Math.random()*6)],sk:['#ffe4cc','#f6cca6','#dcaa84','#b8885e'][Math.floor(Math.random()*4)]};}}
    return null;},
  ped(c,x,y,dir,ph,col,sk){const leg=Math.round(Math.sin(ph)*3);x=Math.round(x);y=Math.round(y);
    const shape=(ox,oy,o)=>{const C=v=>o||v;R(c,x-3+ox,y-22+oy,6,6,C(sk));R(c,x-4+ox,y-24+oy,8,3,C('#8a6a4a'));R(c,x-4+ox,y-16+oy,8,9,C(col));R(c,x-3+ox,y-7+oy,3,7+leg,C('#9a9ab4'));R(c,x+1+ox,y-7+oy,3,7-leg,C('#9a9ab4'));R(c,x+(dir>0?3:-5)+ox,y-14+oy,2,5,C(sk));};
    shape(0,0,null);},
  draw(c,t){const dt=clamp(t-(this.pt??t),0,.05);this.pt=t;c.drawImage(this.bg,0,0);
    for(let k=0;k<20;k++){const y=120+((k*53)%420),x=((k*137+t*18)%1100)-50;c.globalAlpha=.4;R(c,x,y,12,1,'#8ad0d0');c.globalAlpha=1;}
    this.clk=(this.clk||0)+dt;this.BY.forEach((Y,bi)=>{this.sp[bi]-=dt;if(this.sp[bi]<=0){const p=this.mkPed(bi);if(p){this.peds.push(p);this.sp[bi]=2.2+Math.random()*1.6;}else this.sp[bi]=.25;}});
    this.boats.forEach((B,bi)=>{let best=null,bt=1e9;this.peds.forEach(p=>{if(p.bi!==bi)return;this.GAPS[bi].forEach(g=>{const d=(g-p.x)*p.dir;if(d>-this.GW/2){const tt=Math.max(0,d-this.GW/2)/p.v;if(tt<bt){bt=tt;best=g;}}});});
      const tx=best??B.x,sp=[260,240,210][bi],dx=tx-B.x;B.v=dt>0?Math.sign(dx)*Math.min(Math.abs(dx)/dt,sp):0;B.x+=B.v*dt;});
    this.boats.forEach(B=>{B.wob=Math.max(0,(B.wob||0)-dt*1.6);B.on=false;});
    this.peds.forEach(p=>{p.x+=p.dir*p.v*dt;p.ph+=dt*10;const Y=this.BY[p.bi],B=this.boats[p.bi];if(Math.abs(p.x-B.x)<this.GW/2+6&&this.GAPS[p.bi].some(g=>Math.abs(p.x-g)<this.GW/2+4)){B.on=true;if(!p.onB){p.onB=true;B.wob=1;}}else p.onB=false;for(const g of this.GAPS[p.bi]){if(Math.abs(p.x-g)<this.GW/2-6&&Math.abs(this.boats[p.bi].x-g)>10){p.dead=true;this.fall.push({x:p.x,y:Y,vy:-60,bi:p.bi,col:p.col,sk:p.sk,t:0});this.miss[p.bi]++;break;}}
      if(p.x<-20||p.x>W+20){p.dead=true;this.score[p.bi]++;}});
    this.peds=this.peds.filter(p=>!p.dead);
    this.boats.forEach((B,bi)=>{const Y=this.BY[bi],col=PC[bi],dk=['#8a221a','#8a6610','#1a4078'][bi],x=Math.round(B.x),dip=Math.round(B.wob*(2+Math.sin(t*22)*2)),bob=Math.round(Math.sin(t*2+bi)*1)+dip;B.dip=dip;
      c.globalAlpha=.4;R(c,x-52,Y+58,104,3,'#0e3a42');c.globalAlpha=1;
      R(c,x-46,Y+38+bob,92,16,dk);R(c,x-48,Y+36+bob,96,6,col);R(c,x-42,Y+52+bob,84,4,dk);R(c,x-48,Y+36+bob,96,1,'#ffffff66');for(let k=0;k<3;k++)disc(c,x-30+k*30,Y+46+bob,3,'#e8e2d0');
      R(c,x-24,Y+6+dip,4,30+bob-dip,'#5a3a22');R(c,x+20,Y+6+dip,4,30+bob-dip,'#5a3a22');R(c,x-6,Y+14+bob,12,22,col);R(c,x-4,Y+16+bob,8,6,'#9fd4f2');
      R(c,x-this.GW/2-14,Y+dip,this.GW+28,6,'#9a6a3a');R(c,x-this.GW/2-14,Y+dip,this.GW+28,2,'#c8945a');for(let k=-this.GW/2-14;k<this.GW/2+14;k+=8)R(c,x+k,Y+2+dip,1,4,'#6a4422');if(B.wob>.3)for(let k=0;k<4;k++){R(c,x-50-k*6,Y+54+bob-k,3,2,'#e8ffff');R(c,x+48+k*6,Y+54+bob-k,3,2,'#e8ffff');}
      for(let k=0;k<5;k++){const wx=x-50-k*8-((t*30)%8);R(c,wx,Y+56+bob,5,1,'#bfe8e8');R(c,x+46+k*8+((t*30)%8),Y+56+bob,5,1,'#bfe8e8');}});
    this.peds.forEach(p=>{const Y=this.BY[p.bi];this.ped(c,p.x,Y+(p.onB?(this.boats[p.bi].dip||0):0),p.dir,p.ph,p.col,p.sk);});
    this.fall=this.fall.filter(f=>{f.t+=dt;f.vy+=420*dt;f.y+=f.vy*dt;const wl=this.BY[f.bi]+60;if(f.y<wl){this.ped(c,f.x,f.y,1,f.t*20,f.col,f.sk);return true;}
      if(!f.splash){f.splash=1;for(let k=0;k<10;k++)this.spl.push({x:f.x,y:wl,vx:(Math.random()-.5)*120,vy:-60-Math.random()*90,l:.6});this.pops.push({x:f.x,y:wl-60,txt:'PLATSCH!',col:'#ffe08a',l:1.2});}
      if(f.t<3.5){const sx=f.x+(f.t-1)*20;ring(c,sx,wl+4,7,3,'#f4f1ea');R(c,sx-3,wl+1,6,2,'#d8382c');R(c,sx-3,wl-6,6,6,f.sk);R(c,sx-7,wl-8,2,6,f.sk);if(Math.floor(f.t*4)%2)R(c,sx+5,wl-10,2,6,f.sk);return true;}return false;});
    this.spl=this.spl.filter(q=>(q.l-=dt)>0);this.spl.forEach(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=400*dt;R(c,q.x,q.y,3,3,'#bfe8e8');});
    this.BY.forEach((Y,bi)=>{const x=8,y=Y-60;R(c,x,y,150,30,'#2a1a2ae0');R(c,x,y,3,30,PC[bi]);R(c,x+6,y+3,24,24,'#4a2e48');avatar(c,x+7,y+2,[0,4,1][bi],1.4);T(c,'P'+(bi+1)+' · BRÜCKE '+(bi+1),x+36,y+5,8,PC[bi]);T(c,this.score[bi]+' DRÜBER',x+36,y+17,8,'#f4e8d8');for(let k=0;k<3;k++)R(c,x+110+k*10,y+18,7,7,k<3-this.miss[bi]%4?'#e84a3c':'#4a2e48');});
    this.pops=this.pops.filter(p=>(p.l-=dt)>0);this.pops.forEach(p=>T(c,p.txt,p.x,p.y-(1.2-p.l)*20,10,p.col,'Silkscreen','center'));
    R(c,0,0,W,22,'#2a1a2a');T(c,'TROCKENE FÜSSE',14,6,12,'#ffd88a');T(c,'RAD = BOOT VERSCHIEBEN · KNOPF = HUPE, FUSSGÄNGER BLEIBEN KURZ STEHEN',W-14,7,8,'#c8a0b0','Silkscreen','right');}
};

/* ================= LOOP ================= */
const scenes=[['c0a',intro],['c0b',menu],['c1',drift],['c2',mill],['c3',tv],['c4',crane],['c4a',port],['c4b',claw],['c4c',towr],['c5',lock],['c6',run],['c7',heli],['c8',tri],['c9',fork],['c10',net],['c11',jump],['c12',fishg],['c13',mine],['c14',drip],['c15',tram],['c16',ast],['c17',gap]];
const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;




/* ---------- Ton: ein Knopf je Spiel, standardmäßig aus ---------- */
const SKEY={c0a:'intro',c0b:'menu',c1:'drift',c2:'mill',c3:'tv',c4:'crane',c4a:'port',c4b:'claw',c4c:'towr',c5:'lock',c6:'run',c7:'heli',c8:'tri',c9:'fork',c10:'net',c11:'jump',c12:'fishg',c13:'mine',c14:'drip',c15:'tram',c16:'ast',c17:'gap'};
let sndOn=null,sndTrack=null;const sndUI={};const VARIANTS={};
function soundUI(items){items.forEach(it=>{const key=SKEY[it.cv.id];if(!key)return;it.key=key;
  const bar=document.createElement('div');bar.className='snd';
  const b=document.createElement('button');b.type='button';b.className='snd-main';b.setAttribute('aria-pressed','false');b.textContent='♪ Ton aus';
  const variants=(VARIANTS[key]||[]),vb=[];
  const refresh=()=>{for(const k in sndUI){const U=sndUI[k],on=k===sndOn;U.b.textContent=on&&sndTrack===k?'♪ Ton an':'♪ Ton aus';U.b.setAttribute('aria-pressed',String(on&&sndTrack===k));U.bar.classList.toggle('on',on);
      U.vb.forEach(([vk,el,lab])=>{const o=on&&sndTrack===vk;el.textContent=(o?'♪ ':'')+lab+(o?' an':'');el.setAttribute('aria-pressed',String(o));el.classList.toggle('snd-main',o);});}};
  const choose=tr=>{if(sndOn===key&&sndTrack===tr){Chip.stop();sndOn=null;sndTrack=null;}else{it.primed=false;it.mem={};Chip.play(tr);sndOn=key;sndTrack=tr;}refresh();};
  b.onclick=()=>choose(key);bar.appendChild(b);
  variants.forEach(([vk,lab])=>{const e=document.createElement('button');e.type='button';e.textContent=lab;e.setAttribute('aria-pressed','false');e.onclick=()=>choose(vk);bar.appendChild(e);vb.push([vk,e,lab]);});const fx=document.createElement('span');fx.className='snd-fx';
  Chip.list(key).forEach(n=>{const e=document.createElement('button');e.type='button';e.textContent=n;e.title='Effekt anhören';e.onclick=()=>Chip.sfx(key,n);fx.appendChild(e);});
  bar.appendChild(fx);it.cv.closest('.screen').after(bar);sndUI[key]={b,bar,vb};});}
const POPSFX=[[/PLATSCH/,'Platsch'],[/FANG/,'Fang'],[/VERHEDDERT/,'Verheddert'],[/BUMM|BOMBE/,'Bombe'],[/AUA/,'Aua'],[/GERETTET/,'Gerettet'],[/^\+50/,'Richtig'],[/FALSCH/,'Falsch'],[/AUSGEKIPPT|AUSGEGOSSEN/,'Eimer leer'],[/KURZSCHLUSS/,'Kurzschluss'],[/FUNKEN/,'Funken'],[/ZU WEIT/,'Bremse'],[/GETROFFEN/,'Stoß'],[/^\+1$/,'Einsammeln'],[/TOR|PUNKT/,'Tor']];
const ARRSFX={tri:[['extras','Extra']],jump:[['an','Boing']],fishg:[['splash','Platsch']],mine:[['carts','Abfahrt']],drip:[['drops','Tropfen']]};
const CUSTOM={
  mill(s,t,m){if(s.zcut){if(!m.n||t>=m.n){const d=s.zdev||0;Chip.sfx('mill',d<-1.6?'Zu hoch':d>1.6?'Zu tief':'Richtige Höhe');m.n=t+.24;}}else m.n=0;if(s.done&&!m.dn)Chip.sfx('mill','Form fertig');m.dn=s.done;},
  heli(s,t,m){const ct=t%11;if(m.ct!=null&&m.ct<6&&ct>=6)Chip.sfx('heli','Absturz');m.ct=ct;},
  gap(s,t,m){(s.boats||[]).forEach((B,i)=>{const hi=(B.wob||0)>.9;if(hi&&!m['w'+i])Chip.sfx('gap','Anlegen');m['w'+i]=hi;});
    const sc=(s.score||[]).reduce((a,b)=>a+b,0);if(m.sc!=null&&sc>m.sc)Chip.sfx('gap','Drüber');m.sc=sc;}};
const seenObj=new WeakSet();
function soundWatch(items,t){if(!sndOn)return;const it=items.find(i=>i.key===sndOn);if(!it||!it.vis)return;const s=it.s,key=sndOn;
  const scan=(arr,fn)=>{if(!Array.isArray(arr))return;for(const o of arr){if(o&&typeof o==='object'&&!seenObj.has(o)){seenObj.add(o);if(it.primed)fn(o);}}};
  scan(s.pops,o=>{const txt=String(o.txt||'');for(const [re,n] of POPSFX)if(re.test(txt)){Chip.sfx(key,n);break;}});
  (ARRSFX[key]||[]).forEach(([a,n])=>scan(s[a],()=>Chip.sfx(key,n)));
  if(CUSTOM[key])CUSTOM[key](s,t,it.mem||(it.mem={}));
  it.primed=true;}
function start(){
  const items=[];
  scenes.forEach(([id,s])=>{const cv=document.getElementById(id);if(!cv)return;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
    try{s.init(c);items.push({cv,c,s,vis:true});}catch(e){console.error(id,e);}});
  soundUI(items);
  if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>{const it=items.find(i=>i.cv===e.target);if(it)it.vis=e.isIntersecting;}),{rootMargin:'100px'});items.forEach(i=>io.observe(i.cv));}
  const T0=6;items.forEach(i=>{try{i.s.draw(i.c,T0);}catch(e){console.error(e);}});
  if(reduce)return;
  const t0=performance.now();
  function frame(now){const t=(now-t0)/1000+T0;items.forEach(i=>{if(i.vis){try{i.s.draw(i.c,t);}catch(e){console.error(e);i.vis=false;}}});try{soundWatch(items,t);}catch(e){}requestAnimationFrame(frame);}
  requestAnimationFrame(frame);
}
const fontsReady=document.fonts?Promise.all([document.fonts.load('16px Silkscreen'),document.fonts.load('24px VT323')]):Promise.resolve();
Promise.race([fontsReady,new Promise(r=>setTimeout(r,1500))]).catch(()=>{}).then(start);
})();
