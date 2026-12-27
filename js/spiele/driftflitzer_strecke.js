/* Stadtkurs bei Nacht: Strecke, Häuser, Lichter (aus der Vorschau übernommen) */
const WD={WW:2400,WH:1500};
(function(){
    const WW=WD.WW,WH=WD.WH;
    [WD.wv,WD.w]=mk(WW,WH);[WD.tv,WD.tc]=mk(WW,WH);[WD.mv,WD.mm]=mk(200,125);
    const w=WD.w,r=rng(13);
    const P=[[250,250],[550,180],[800,330],[1000,180],[1250,260],[1450,160],[1750,220],[2050,160],[2200,380],[2000,560],[2180,760],[2000,950],[1750,820],[1550,980],[1750,1150],[2150,1180],[2180,1360],[1850,1370],[1500,1280],[1200,1390],[900,1290],[650,1390],[350,1340],[200,1100],[420,950],[250,750],[450,600],[300,450]];
    const cr=(p0,p1,p2,p3,u)=>{const u2=u*u,u3=u2*u;return .5*((2*p1)+(-p0+p2)*u+(2*p0-5*p1+4*p2-p3)*u2+(-p0+3*p1-3*p2+p3)*u3);};
    const raw=[],n=P.length;
    for(let i=0;i<n;i++){const a=P[(i-1+n)%n],b=P[i],c2=P[(i+1)%n],d=P[(i+2)%n];for(let k=0;k<40;k++){const u=k/40;raw.push([cr(a[0],b[0],c2[0],d[0],u),cr(a[1],b[1],c2[1],d[1],u)]);}}
    const pts=[];let cx=raw[0][0],cy=raw[0][1],need=3;pts.push([cx,cy]);
    for(let i=1;i<=raw.length;i++){const q=raw[i%raw.length];let sx=cx,sy=cy,seg=Math.hypot(q[0]-sx,q[1]-sy);
      while(seg>=need){const f=need/seg;sx+=(q[0]-sx)*f;sy+=(q[1]-sy)*f;pts.push([sx,sy]);seg=Math.hypot(q[0]-sx,q[1]-sy);need=3;}
      need-=seg;cx=q[0];cy=q[1];}
    WD.pts=pts;WD.N=pts.length;WD.L=WD.N*3;
    WD.ang=pts.map((p,i)=>{const q=pts[(i+1)%WD.N],o=pts[(i-1+WD.N)%WD.N];return Math.atan2(q[1]-o[1],q[0]-o[0]);});
    // Nachtstadt: dunkler Grund mit Körnung
    R(w,0,0,WW,WH,'#0d1018');
    for(let i=0;i<9000;i++)R(w,r()*WW,r()*WH,2,2,r()<.5?'#11151f':'#0a0d14');
    const far=(x,y,d)=>{for(let i=0;i<WD.N;i+=5){const p=pts[i];if(Math.abs(p[0]-x)<d&&Math.abs(p[1]-y)<d&&Math.hypot(p[0]-x,p[1]-y)<d)return false;}return true;};
    const farRect=(x,y,bw,bh,d)=>{if(x<20||y<20||x+bw>WW-20||y+bh>WH-20)return false;for(const fx of[0,.5,1])for(const fy of[0,.5,1])if(!far(x+bw*fx,y+bh*fy,d))return false;return true;};
    const glows=[];
    const glow=(x,y,rad,col,st=.9)=>glows.push([x,y,rad,col,st]);
    // Häuserblocks: dunkle Dächer, Oberlichter, Lüfter, Wassertanks, Neonschilder
    const roofs=['#1b2030','#20263a','#181c28','#242a3e','#1e2433'];
    const roof=(x,y,bw,bh)=>{const col=roofs[Math.floor(r()*roofs.length)];R(w,x+6,y+6,bw,bh,'#05070b');
      R(w,x,y,bw,bh,col);R(w,x,y,bw,2,'#2f3650');R(w,x,y,2,bh,'#2a3048');R(w,x,y+bh-2,bw,2,'#11141e');R(w,x+bw-2,y,2,bh,'#11141e');
      const k=r();
      if(k<.3){for(let yy=y+6;yy<y+bh-8;yy+=10)for(let xx=x+6;xx<x+bw-8;xx+=10)if(r()<.5){const lc=r()<.8?'#ffd27a':'#8ad8ff';R(w,xx,yy,5,4,lc);if(r()<.3)glow(xx+2,yy+2,10,lc==='#ffd27a'?'#1a1206':'#06141c',.6);}}
      else if(k<.55){for(let i=0;i<2+Math.floor(r()*3);i++){const ax=x+4+r()*(bw-16),ay=y+4+r()*(bh-14);R(w,ax+2,ay+2,10,8,'#0a0c12');R(w,ax,ay,10,8,'#3a4258');R(w,ax+2,ay+2,6,4,'#262c3c');R(w,ax+3,ay+3,1,1,'#7a86a8');}}
      else if(k<.68&&bw>34&&bh>34){const tx=x+bw/2,ty=y+bh/2,rr=Math.round(Math.min(bw,bh)/4);disc(w,tx+4,ty+4,rr,'#05070b');disc(w,tx,ty,rr,'#3a2e2c');ring(w,tx,ty,rr,2,'#5a4640');R(w,tx-1,ty-rr,2,rr*2,'#2c2220');}
      else if(k<.82&&bw>30){const nc=r()<.5?'#ff4fd8':'#3ff0c0',sw=Math.round(Math.min(bw-10,24+r()*22)),sy=Math.round(y+bh/2-4);R(w,x+5,sy,sw,8,'#07080d');
        for(let i=0;i<sw-4;i+=3)if(r()<.8)R(w,x+7+i,sy+2,2,4,nc);glow(x+5+sw/2,sy+4,sw*.8+10,nc==='#ff4fd8'?'#24081f':'#06241c',1);}
      for(let xx=x+3;xx<x+bw-3;xx+=5)if(r()<.35)R(w,xx,y+bh,2,2,r()<.85?'#e8b860':'#7ac8ff');};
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
    for(let i=0;i<WD.N;i+=2){const p=pts[i];disc(w,p[0],p[1],60,'#262a35');}
    for(let i=0;i<WD.N;i+=2){const p=pts[i];disc(w,p[0],p[1],50,'#3a3f4c');}
    for(let i=0;i<WD.N;i+=2){const p=pts[i];disc(w,p[0],p[1],47,'#1a1c23');}
    for(let i=0;i<3200;i++){const p=pts[Math.floor(r()*WD.N)],a=r()*6.28,d=r()*44;R(w,p[0]+Math.cos(a)*d,p[1]+Math.sin(a)*d,2,2,r()<.5?'#15171d':'#21242c');}
    for(let i=0;i<26;i++){const p=pts[Math.floor(r()*WD.N)],a=r()*6.28,d=r()*30,px=p[0]+Math.cos(a)*d,py=p[1]+Math.sin(a)*d,pw=14+r()*18;for(let k=0;k<5;k++)R(w,px-pw/2+k*2,py-2+k,pw-k*4,2,'#232836');R(w,px-pw/4,py,pw/3,1,'#3a4258');}
    const perp=i=>{const a=WD.ang[i];return[-Math.sin(a),Math.cos(a),Math.cos(a),Math.sin(a)];};
    for(let i=0;i<WD.N;i++){const p=pts[i],[nx,ny]=perp(i);R(w,p[0]+nx*42-1,p[1]+ny*42-1,2,2,'#8a8f9c');R(w,p[0]-nx*42-1,p[1]-ny*42-1,2,2,'#8a8f9c');if(Math.floor(i/6)%2===0)R(w,p[0]-2,p[1]-1,4,3,'#7c818e');}
    [.2,.47,.71,.9].forEach(f=>{const i=Math.floor(WD.N*f),p=pts[i],[nx,ny,dx,dy]=perp(i);for(let o=-36;o<=36;o+=12)ln(w,p[0]+nx*o-dx*11,p[1]+ny*o-dy*11,p[0]+nx*o+dx*11,p[1]+ny*o+dy*11,6,'#6a6f7c');});
    {const i=8,p=pts[i],[nx,ny,dx,dy]=perp(i);for(let o=-44,k=0;o<44;o+=8,k++)for(let row=0;row<2;row++)R(w,p[0]+nx*o+dx*row*8-4,p[1]+ny*o+dy*row*8-4,8,8,((k+row)%2)?'#d8dce6':'#0b0c10');}
    // Hindernisse: Baken orange-weiß, Pylonen, Tonnen, Nachtbus
    const pylon=(x,y)=>{R(w,x-5,y-3,16,16,'#05070b');R(w,x-8,y-8,16,16,'#202430');disc(w,x,y,7,'#f07a22');ring(w,x,y,5,1,'#f4f1ea');disc(w,x,y,2,'#ffb070');};
    const bin=(x,y)=>{disc(w,x+4,y+5,10,'#05070b');disc(w,x,y,10,'#2c3446');ring(w,x,y,10,2,'#1a1f2c');R(w,x-7,y-1,14,2,'#1a1f2c');};
    const dump=(x,y)=>{R(w,x+4,y+4,30,18,'#05070b');R(w,x,y,30,18,'#2f5a4a');R(w,x,y,30,3,'#3f7a62');R(w,x+2,y+8,26,1,'#1f3a30');};
    const BAR=['rrwwrrwwrrwwrrww','rrwwrrwwrrwwrrww'],BUS=['kyyyyyyyyyyyyyyyyyyk','yyggyggyggyggyggyyyw','yyggyggyggyggyggyyyw','kyyyyyyyyyyyyyyyyyyk'];
    const turn=i=>{let d=WD.ang[(i+8)%WD.N]-WD.ang[(i-8+WD.N)%WD.N];while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d;};
    WD.turnAt=turn;
    for(let i=0;i<WD.N;i+=12){const tn=turn(i),p=pts[i],[nx,ny]=perp(i),side=tn>0?-1:1;
      if(Math.abs(tn)>.3){if(i%24===0)rspr(w,BAR,{r:'#f07a22',w:'#d8dce6'},p[0]+nx*side*68,p[1]+ny*side*68,WD.ang[i],3);}
      else if(Math.abs(tn)>.14)pylon(p[0]+nx*side*68,p[1]+ny*side*68);
      else if(i%72===0){const sd=r()<.5?-1:1,o=sd*(80+r()*14),x=p[0]+nx*o,y=p[1]+ny*o,k=r();if(k<.4)bin(x,y);else if(k<.75)dump(x-15,y-9);else rspr(w,BUS,{k:'#0c0e14',y:'#34405e',g:'#ffe6a0',w:'#ffffff'},x,y,WD.ang[i],4);}}
    // Straßenlaternen mit warmem Lichtkegel
    for(let i=0,s=1;i<WD.N;i+=30,s=-s){const p=pts[i],[nx,ny]=perp(i),x=p[0]+nx*s*56,y=p[1]+ny*s*56;R(w,x-2,y-2,5,5,'#3a4050');R(w,x-1,y-1,3,3,'#fff2c0');glow(x-nx*s*14,y-ny*s*14,46,'#22160a');}
    // Licht additiv und gerastert
    w.globalCompositeOperation='lighter';
    for(const [gx,gy,rad,col,st] of glows){w.fillStyle=col;for(let dy=-rad;dy<=rad;dy+=2)for(let dx=-rad;dx<=rad;dx+=2){const d=Math.hypot(dx,dy)/rad;if(d>1)continue;const pr=(1-d)*st;if(pr>.66||(pr>.33&&((dx+dy)/2)%2===0)||(pr>.1&&(dx/2)%2===0&&(dy/2)%2===0))w.fillRect(Math.round(gx+dx),Math.round(gy+dy),2,2);}}
    w.globalCompositeOperation='source-over';
    const mm=WD.mm;R(mm,0,0,200,125,'#0b0e16');for(let i=0;i<WD.N;i+=4){const p=pts[i];R(mm,p[0]/12-1,p[1]/12-1,3,3,'#5a6078');}
})();
