// WAS DIE DATEI TUT: Kampfbild „Tin Mine“ (RZ13, RAUBZUG_FAHRPLAN.md): So selten, dass zwei Reiche sich um ein Loch streiten. Links das Reich Blau, rechts das Reich Rot, dazwischen eine Kreidelinie, und genau darauf der Schacht.
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche. Machart wie iron-mine.js (RZ11): Puffer Z, 1 Punkt = 1 Feldpunkt, Licht von links oben.
//  oben: runde Granitplatten, übereinandergestapelt (platte, wand), eine einzige dünne Zinnader; davor zwei gleiche Zollhäuser, Landkarte mit Messer, Mast mit beiden Fahnen, Eigentumsschild
//  Boden: Granitgrus, Heidekraut in Ritzen, zugeschüttete Probelöcher; Grenze gx(y) mit alten, durchgestrichenen Linien. Arbeitsweg: Zollhäuser → Schacht → Pochwerk → Waage → Säcke → Karren
//  Kleinkram: KLEIN, jedes mit fester Stelle; rund drei Viertel liegen je Mine da (Seed). Drei Fassungen: grün (Heide, krumme Bäume), trocken (Sandgranit, Dornbusch), kalt (blaugrau, Tannen, Schnee).
(function(G){'use strict';
var H,Z,hs,rau,S=null,B0=2080,Z0=1440,TAU=Math.PI*2,C,FA;
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16))}
function F(s){return s.split(' ').map(hex)}
var E={
 zinn:F('0b0909 191514 2a2321 3d3431 574b47 796c67 a59a94 e2dcd6'),quarz:F('7f7d80 9b999b b7b5b5 d0cecc e6e4e0 f8f6f1'),
 blau:F('0f1a33 182a50 234076 2f589c 4a78bd 7aa3d8'),dunkel:F('070606 0d0b0a 141110 1c1816 28221f 362f2b'),
 schnee:F('8b9cb0 a5b5c6 bccad8 d1dce6 e4ecf2 f5f9fb'),schlamm:F('26211f 38322e 4a433e 5c544e 6e655e 80776f 978d84'),
 wasser:F('20272b 2b3439 384347 49565a 626f71 919c9a'),korb:F('2f1f10 4a3319 684a25 876434 a58048 c19d62 d8b981'),lein:F('3b2e20 5a4833 7a6549 98815f b39c78 cbb693 e0cfb0 f0e4cc'),
 blei:F('26282c 3d4046 585c63 767a81 969aa0 babdc1'),gelb:F('8a4a12 c8781c f0ac38 ffd873 fff3c0'),kreide:F('8f8a80 b8b3a8 d8d3c8 efebe2'),
 nadel:F('0a1713 112620 1a372c 254a39 326048 45785a 5f9371'),dorn:F('2f2a14 463f1f 5f572c 7a7039 958a4b b0a565'),laub:F('16200f 24331a 354926 496034 5f7843 779157 93aa70')};
var FASS={
 gruen:{fels:F('252220 3d3936 58534f 746d68 8f8781 aaa199 c3bab1 dad3ca'),grus:F('322d2b 443e3a 554e49 655d57 756c65 857b73 978d84 aca298'),pfad:F('2a2320 392f2a 483c35 574940 65564b 746457 857465 9b8a79'),gras:F('1d2713 2c3a1c 3e4e27 526434 687a44 80915a 9cab74'),heide:F('2e2029 46303f 604357 7b586f 977089 b18ca4 cfb0c3'),fern:['6f8494','5d6c74','4f5650']},
 trocken:{fels:F('30261d 4d3f31 6c5a46 8a755d a78f74 c1aa8c d7c4a8 eadbc4'),grus:F('43372a 594a39 6e5d48 816e56 937e64 a58f73 b7a286 cdba9f'),pfad:F('3a2a1c 503b28 664d36 7a5f45 8c7054 9e8164 b19577 c8ae90'),gras:F('4a3f1e 625428 7c6b35 938145 a99659 beac71 d2c28c'),heide:F('3c2226 5a3238 79464a 97605e b27c73 cb9c8b e2bfa9'),fern:['c4a584','a5835f','7e6248']},
 kalt:{fels:F('1d2127 313740 4a525c 65707b 838e98 a1acb4 bec7cd dae0e4'),grus:F('2a2d33 3b3f46 4b5057 5a5f67 696f76 797f86 8c9298 a3a9ae'),pfad:F('24211f 332e2b 423c38 514a45 605852 6f6760 807870 978f86'),gras:F('333c36 445046 566358 69766a 7e8a7d 95a093 aeb7ab'),heide:F('2c2432 44374b 5f4d66 7b6582 97809c b29eb6 d0c2d2'),fern:['a3b2c4','8595a9','66748a']}};

// ── Szene: reine Rechnung ──
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(11),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return Math.round(v+(z()-.5)*2*d)}
 var L=[
  {typ:'schacht',x:1000,y:j(612,5),r:54,mb:320,mh:330},
  {typ:'poch',x:w===4?j(612,5):j(526,4),y:j(1046,6),r:52,mb:282,mh:320},
  {typ:'steine',x:1000,y:j(972,4),r:40,mb:260,mh:200},
  {typ:'waage',x:j(738,4),y:j(1132,5),r:32,mb:240,mh:220},
  {typ:'schranke',x:w===4?j(724,6):j(690,14),y:j(556,10),r:42,mb:300,mh:180},
  {typ:'block',x:j(1700,26),y:j(930,10),r:38,mb:260,mh:200,keile:1},
  {typ:'block',x:j(326,22),y:j(925,10),r:34,mb:260,mh:200}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 // Zierde: oben an der Wand und außerhalb der Kampffläche
 var D=[{typ:'stollen',x:206,y:374,mb:360,mh:320},{typ:'zoll',x:506,y:372,mb:340,mh:360,seite:-1},{typ:'karte',x:762,y:370,mb:300,mh:300},{typ:'mast',x:1000,y:372,mb:240,mh:420},{typ:'eigentum',x:1240,y:370,mb:320,mh:300},{typ:'zoll',x:1500,y:372,mb:340,mh:360,seite:1},{typ:'vertraege',x:1748,y:370,mb:300,mh:300},{typ:'halde',x:1972,y:380,mb:400,mh:240}];
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=478+z()*40;y<(w===3?1180:1350);y+=118+z()*90)if(Math.abs(y-(i?860:808))>74)D.push({typ:['baum','tor','busch','baum','busch','tor'][(z()*6)|0],x:Math.round(i?2080-14-z()*150:14+z()*150),y:Math.round(y),mb:300,mh:400,seite:i?1:-1})}
 D.forEach(function(o,i){o.k=s+900+i*77});
 return S={k:k,s:s,R:R,w:w,L:L,D:D,weg:b.strasse?R.wegY:null}}
function fuss(x){return 346+7*Math.sin(x/170+S.s%6)+(rau(x/38,2,S.s)-.5)*16}
// Grenze: läuft über den Schacht, sonst wo der letzte Landvermesser betrunken war
function gx(y){return 1000+(y>640?Math.sin((y-640)/118)*Math.min(1,(y-640)/120)*13:Math.sin((y-600)/60)*4)}
function wege(){var a=S.L[0],p=S.L[1],w=S.L[3];return[[[506,378],[600,470],[790,560],[a.x-40,a.y+8]],[[1500,378],[1390,480],[1200,560],[a.x+40,a.y+8]],[[a.x-10,a.y+14],[900,730],[800,860],[p.x+120,p.y-60],[p.x+30,p.y+16],[w.x-10,w.y+4],[840,1110],[1000,1180]]]}

// ── Punkte im großen Puffer ──
function P(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<B0&&y<Z0)Z[y*B0+x]=c}
function ton(x,y,f){x|=0;y|=0;if(x<0||y<0||x>=B0||y>=Z0)return;var o=y*B0+x,c=Z[o];Z[o]=pack(Math.min(255,(c&255)*f),Math.min(255,(c>>8&255)*f),Math.min(255,(c>>16&255)*f))}
function T(r,v,x,y){var n=r.length,i=Math.floor(v*n+(hs(x>>1,y>>1,77)-.5)*.6);return r[i<0?0:i>=n?n-1:i]}
function oval(cx,cy,rx,ry,f){for(var y=Math.floor(cy-ry);y<=cy+ry;y++)for(var x=Math.floor(cx-rx);x<=cx+rx;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v;if(q<=1)f(x,y,u,v,q)}}
function schatten(cx,cy,rx,ry,f){oval(cx,cy,rx,ry,function(x,y,u,v,q){if(q<.55||hs(x>>1,y>>1,5)>(q-.55)/.45)ton(x,y,f)})}
function kiesel(x,y,r,ramp,k){schatten(x+r*.45,y+r*.45,r*1.25,r*.8,.68);oval(x,y,r*1.1,r*.8,function(a,b,u,v,q){if(q>.72&&hs(a>>1,b>>1,k)<.35)return;P(a,b,T(ramp,.58-u*.2-v*.32+(hs(a>>1,b>>1,k+1)-.5)*.16-(q>.75&&u+v>0?.16:0),a,b))})}
function kachel(n,m,s){var a=new Float32Array(n*n),z=n/m|0;for(var y=0;y<n;y++)for(var x=0;x<n;x++){var i=Math.floor(x/m),j=Math.floor(y/m),u=x/m-i,v=y/m-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var i1=(i+1)%z,j1=(j+1)%z,A=hs(i,j,s),B=hs(i1,j,s),c=hs(i,j1,s),d=hs(i1,j1,s);a[y*n+x]=A+(B-A)*u+(c-A+(A-B-c+d)*u)*v}
 var l=new Float32Array(n*n);for(y=0;y<n;y++)for(x=0;x<n;x++)l[y*n+x]=a[y*n+x]-a[((y+n-2)%n)*n+(x+n-2)%n];return{n:n,a:a,l:l}}
// Granitplatte: rund gewittertes Kissen mit waagrechten Rissen, Feldspat hell, Glimmer dunkel. o: v Helle, moos (0–1), unten (Zeile, ab der abgeschnitten wird)
function platte(set,cx,cy,rx,ry,k,o){var sn=o.schnee,x0=Math.floor(cx-rx*1.05),x1=cx+rx*1.05,y1=Math.min(cy+ry*1.1,o.unten==null?1e9:o.unten),schr=(hs(k,1,9)-.5)*.1;
 for(var x=x0;x<=x1;x++){var u=(x+.5-cx)/rx,au=Math.abs(u),e=1-(rau(x/17+60,3,k)-.4)*.2,pu=au*au*au*Math.sqrt(au),rest=e-pu;if(rest<=0)continue;var hy=Math.pow(rest,.36)*ry,m=cy+schr*(x-cx);
  for(var y=Math.floor(m-hy);y<=m+hy&&y<=y1;y++){var v=(y+.5-m)/hy,q=v<0?-v:v,X=x+90,Y=y+600,ri=rau(X/52,Y/2.6,k+4),l=(o.v||.56)-u*.13-v*.17-(v>.5?(v-.5)*.55:0)+(v<-.72?.13:0)-(u>.8?.12:0)+(rau(X/9,Y/7,k+5)-.5)*.17+(rau(X/33,Y/15,k+6)-.5)*.16;if(ri>.84)l-=.2;else if(ri>.79)l+=.05;
   var g=hs(x,y,k+7);if(g<.05)l-=.17;else if(g>.95)l+=.15;var c=T(FA.fels,l,X,Y),d=y-m+hy;
   if(sn&&d<sn*(.5+rau(X/11,1,k))&&au<.93)c=T(E.schnee,.86-d/sn*.36,X,Y);else if(o.moos&&d<3+rau(X/8,2,k)*11*o.moos&&rau(X/26,5,k)<o.moos)c=T(rau(X/6,Y/5,k+8)>.62?FA.heide:FA.gras,.66-d*.035,X,Y);
   else if(!sn&&rau(X/13,Y/10,k+9)>.83)c=T(FA===FASS.trocken?E.dorn:E.laub,l+.22,X,Y);
   set(x,y,c)}}}

// ── Horizont und Felsburgen ──
function himmel(b){var ab=b.zeit==='abend',r=(ab?'6a5a78 a56f6c d98c56 f0b069':FA===FASS.trocken?'5f9fc0 86b8cb b4d0cc e4dfc0':FA===FASS.kalt?'7f9bb5 9db4c8 bccbd8 dbe2e6':'5c8fae 82abc0 a9c6cd d3dcd6').split(' ').map(hex),x,y;
 for(y=0;y<300;y++)for(x=0;x<B0;x++){var w=rau(x/190+30,y/20,S.s+3)*.7+rau(x/56,y/8,S.s+4)*.3;P(x,y,T(r,w>.62?.95:y/220+(w>.57?.16:0),x,y))}
 // Moorhügel, flach; auf den Kuppen winzige Felsburgen
 FA.fern.forEach(function(c,i){c=hex(c);for(var x=0;x<B0;x++){var u=(x/(300-i*60)+i*3.7+S.s%9)%1-.5,t=104+i*34+(rau(x/(230-i*40),i,S.s+7)-.5)*74+(rau(x/40,i,S.s+8)-.5)*8;if(Math.abs(u)<.022)t-=3+(1-Math.abs(u)/.022)*5+(hs(x>>2,i,S.s)*2|0)*2;for(var y=Math.max(0,t|0);y<320;y++){P(x,y,c);var l=(rau(x/40+y/30,y/9,S.s+i)-.5)*.3+(y-t<3?.16:0);if(l>.08)ton(x,y,1.1);else if(l<-.08)ton(x,y,.9);if(i===2&&rau(x/19,y/6,S.s+9)>.62&&FA!==FASS.kalt)P(x,y,FA.heide[2+(x+y&1)]);if(FA===FASS.kalt&&y-t<5+rau(x/14,i,3)*13)P(x,y,E.schnee[y-t<4?5:3])}}});
 if(S.w===1)for(y=190;y<290;y++)for(x=0;x<B0;x++)P(x,y,T(F('35505c 45687a 5f8798 86a9b2'),.4+(rau(x/40,y/2.6,S.s)-.5)*.9,x,y))}
function kamm(x){var m=Math.min(1,Math.abs(x-1000)/420);return 236-m*34+(rau(x/160,4,S.s)-.5)*34}
function wand(b){var s=S.s,k=0,x,y,i,r,sn=b.schnee?9:FA===FASS.kalt?5:0,moos=FA===FASS.trocken?.25:sn?0:.62;
 for(x=0;x<B0;x++)for(y=Math.floor(kamm(x)+14);y<fuss(x);y++)P(x,y,T(FA.fels,.1+(rau(x/9,y/7,s)-.5)*.16,x,y));
 // Felsburgen: Platten übereinander, jede etwas verrutscht. Über dem Mast bleibt der Himmel frei
 [[90,5],[330,6],[622,4],[1370,5],[1640,6],[1900,5]].forEach(function(t,q){var cx=t[0]+(hs(q,1,s)-.5)*70,n=t[1]-(hs(q,2,s)<.35?1:0),yy=kamm(cx)+16,w=104+hs(q,3,s)*26;for(i=0;i<n;i++){var h=12+Math.pow(hs(q,i,s+4),2)*17,rx=w*(1-i/n*.5)*(.72+hs(q,i,s+5)*.4);yy-=h*1.55;platte(P,cx+(hs(q,i,s+6)-.5)*26,yy,rx,h,s+q*20+i,{v:.6,moos:i===n-1?moos:moos*.4,schnee:i===n-1?sn:sn*.5});if(i&&i<n-1&&hs(q,i,s+7)<.4)platte(P,cx+(hs(q,i,s+8)<.5?-1:1)*rx*1.02,yy+h*.7,rx*.34,h*.8,s+q*20+i+300,{v:.52,moos:moos*.4,schnee:sn*.5})}});
 for(r=0;r<5;r++)for(x=-60-r%2*50;x<B0+80;x+=k%3?96:118){k++;var rx=50+hs(k,1,s)*34,ry=17+hs(k,2,s)*9,cx=x+hs(k,3,s)*30;y=kamm(cx)+16+r*30+hs(k,4,s)*8;if(y<fuss(cx)+8)platte(P,cx,y,rx,ry,s+k+500,{v:.53-r*.012+(hs(k,5,s)-.5)*.1,moos:moos*(r?.55:1),schnee:r%2?sn*.4:sn,unten:fuss(cx)+3})}
 // Die Ader: eine einzige, dünn, weißer Quarz mit schwarzem Zinn darin. Sie endet genau auf der Grenze
 for(i=0;i<620;i++){var t=i/620,ax=846+t*146+(rau(t*9,1,s)-.5)*34,ay=196+t*158+(rau(t*11,2,s)-.5)*14,d=5+rau(t*22,3,s)*8;if(ay<kamm(ax)+2)continue;for(var e=-d;e<=d;e++){var q=Math.abs(e+(rau(t*50,4,s)-.5)*5)/d;P(ax+e*.8,ay-e*.6,q<.42?T(E.zinn,.36+(hs(ax,ay+e|0,3)>.9?.6:0),ax,ay+e):T(E.quarz,.72+e/d*.2,ax,ay+e))}}
 for(x=0;x<B0;x++)for(y=Math.floor(fuss(x))-15;y<fuss(x);y++)ton(x,y,.98-(15-fuss(x)+y)*.018)}

// ── Boden ──
var MAT,RITZ;
function boden(b){var GR=8,Y0=320,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=7,fe=[],s=S.s,i,j,k,x,y,o,W=wege(),po=S.L[1],sc=S.L[0],schnee=!!b.schnee;for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));RITZ=[];
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;var pf=-60;W.forEach(function(w,n){var d=1e9;for(k=1;k<w.length;k++){var p=w[k-1],q=w[k],dx=q[0]-p[0],dy=q[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;d=Math.min(d,Math.hypot(x-p[0]-dx*t,(y-p[1]-dy*t)*1.2))}pf=Math.max(pf,(n<2?24:36)+rau(x/60,y/50,s+1)*34-d)});
  pf=Math.max(pf,112-Math.hypot((x-po.x-30)*.66,(y-po.y)*1.5),100-Math.hypot((x-sc.x)*.7,(y-sc.y)*1.3));if(S.weg)pf=Math.max(pf,(b.strasse===2?52:42)+rau(x/60,y>800?1:2,s+11)*16-Math.abs(y-S.weg(x)));
  fe[0][o]=Math.max(-60,pf);                                                                                          // Trampelpfad und Straße
  var ra=Math.min(x,B0-x)/320,ru=(Z0-y)/230;fe[1][o]=rau(x/170,y/90,s+3)*.6+rau(x/50,y/30,s+4)*.4+Math.max(0,1-ra)*.34+Math.max(0,1-ru)*.28-(FA===FASS.trocken?.08:0);      // Heide
  fe[2][o]=rau(x/210,y/100,s+5)*.66+rau(x/64,y/36,s+6)*.34-Math.max(0,1-Math.hypot((x-(x<1000?(S.w===4?800:560):1440))/150,(y-(x<1000?696:722))/70))*.6;                                                             // nackter Granit
  fe[3][o]=rau(x/200,y/110,s+7)*.5+rau(x/52,y/30,s+8)*.36+Math.max(0,1-Math.hypot((x-po.x-10)/230,(y-po.y-26)/110))*.5+Math.max(0,1-Math.hypot((x-1950)/260,(y-410)/110))*.4;      // Pochschlamm
  fe[4][o]=(rau(x/330,y/190,s+9)-.5)*.17+(rau(x/90,y/60,s+10)-.5)*.11;                                                 // Helligkeit
  fe[5][o]=S.w>1?Math.max(-60,S.R.nass(x,y)):-60;fe[6][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4}
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),pl=bloecke(104,46,s+70,1700),A=[0,0,0,0],z=new Float32Array(N),st=new Float32Array(N),re=fe.map(function(){return new Float32Array(GB)}),F0=new Float32Array(B0);for(x=0;x<B0;x++)F0[x]=fuss(x);MAT=new Uint8Array(B0*Z0);
 for(y=Y0;y<Z0;y++){j=Math.floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n;
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];if(y<F0[x])continue;
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,m=0,v,r=FA.grus,na=z[5]+(rau(x/75,y/75,S.s+80)-.5)*76;
   if(z[5]>-59&&na+fr*22>0){m=5;r=na<30+a1*26?E.schlamm:E.wasser;v=.36+(na<16?.16:.05)+(Math.sin(y*.42+a2*4+z[4]*40)>.86?.24:0)+(a1-.5)*.16;if(na+fr*22<4){r=E.kreide;v=.6}}
   else if(z[0]+fr*24>0){m=1;r=FA.pfad;v=.52+l1*.22+l2*.32+(a3-.5)*.1}
   else if(z[1]+fr*.2>.8){m=2;r=a2*.6+a1*.4>.55?FA.heide:FA.gras;v=.46+l3*.36+l2*.26+(a1-.5)*.24}
   else if(z[2]+fr*.1>.655){m=3;r=FA.fels;pl(x+a2*9,y*1.05,A);v=.55-A[1]*.08-A[2]*.1+(A[3]-.5)*.1+l1*.14+(a3-.5)*.05;if(A[0]<.045){v-=.24;if(hs(x,y,9)<.035)RITZ.push(x,y)}else if(A[0]<.09)v+=.04}
   else if(z[3]+fr*.3>.72){m=4;r=E.schlamm;v=.52+l1*.24+l2*.3+(a3-.5)*.12}
   else v=.5+l1*.34+l2*.36+l3*.1+(a3-.5)*.14;
   // Körnung: Granitgrus glitzert ein wenig
   if(m===0||m===3){var g=hs(x,y,12);if(g<.03)v-=.13;else if(g>.975)v+=.14}
   if(schnee&&m!==5&&z[6]+fr*.24>(m===1?.66:.5)){m=6;r=E.schnee;v=.62+l2*.5+l1*.16}
   if(z[5]>-26&&m<5)v-=.12;MAT[o]=m;
   if(y>Y0+2&&x>2){var n=MAT[o-2*B0-2];if(n!==m){if(n===2||n===6)v-=.13;else if(m===2||m===6)v+=.1;else if(m===1)v-=.08;else if(m===3)v+=.07}}
   var df=y-F0[x];if(df<26)v-=.2*(1-df/26);v+=z[4];var nr=r.length;i=Math.floor(v*nr+(hs(x>>1,y>>1,7)-.5)*.6);Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 auflage(b)}
// Bodenplatten: Abstand zur nächsten und zweitnächsten Mitte, die Mitten stehen in Tabellen
function bloecke(bw,bh,s,hoch){var n=Math.ceil(B0/bw)+5,m=Math.ceil(hoch/bh)+6,X=new Float32Array(n*m),Y=new Float32Array(n*m),V=new Float32Array(n*m);for(var j=0;j<m;j++)for(var i=0;i<n;i++){X[j*n+i]=i-1.5+hs(i,j,s)*.86;Y[j*n+i]=j-1.5+hs(i,j,s+1)*.8;V[j*n+i]=hs(i,j,s+2)}
 return function(x,y,A){x/=bw;y/=bh;var I=Math.floor(x)+2,J=Math.floor(y)+2,a=9,b=9,q=0;for(var j=J-1;j<=J+1;j++)for(var i=I-1;i<=I+1;i++){var o=j*n+i,u=x-X[o],v=y-Y[o],d=Math.max(Math.abs(u)+Math.abs(v)*.55,Math.abs(v)+Math.abs(u)*.35);d*=d;if(d<a){b=a;a=d;q=o}else if(d<b)b=d}A[0]=Math.sqrt(b)-Math.sqrt(a);A[1]=x-X[q];A[2]=y-Y[q];A[3]=V[q]}}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<fuss(x)+2?9:MAT[y*B0+x]}
// Heidebusch: unten Kraut, oben Blütenrispen
function heide(x,y,g,k){schatten(x+3,y,g*1.1,g*.36,.72);for(var i=0;i<g*1.7;i++){var u=hs(k,i,1)*2-1,h=(1-u*u*.7)*g*(.7+hs(k,i,2)*.5),bl=hs(k,i,3)<.72;for(var a=0;a<h;a++){var q=a/h;P(x+u*g*(.5+q*.5),y-a,bl&&q>.5?FA.heide[Math.min(6,2+(q*3|0)+(u<0?1:0))]:FA.gras[Math.min(6,(q*4|0)+(u<0?1:0))])}}}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,t,p,q,n,s=S.s,W=wege();
 function auf(w,t){t=Math.max(0,Math.min(.9999,t))*(w.length-1);var i=t|0;t-=i;return[w[i][0]+(w[i+1][0]-w[i][0])*t,w[i][1]+(w[i+1][1]-w[i][1])*t,w[i+1][0]-w[i][0],w[i+1][1]-w[i][1]]}
 // Schleifspur der Säcke vom Schacht über das Pochwerk zum Karren
 for(i=0;i<1900;i++){p=auf(W[2],i/1900);n=Math.hypot(p[2],p[3])||1;for(j=-1;j<2;j+=2){x=p[0]-p[3]/n*13*j+(rau(i/90,j+4,s)-.5)*14;y=p[1]+p[2]/n*11*j+(rau(i/80,j+8,s)-.5)*8;m=mat(x,y);if(m===9||m===5||rau(i/38,j+3,s)<.25)continue;for(var e=-3;e<=3;e++)ton(x+(Math.abs(p[3])>Math.abs(p[2])?e:0),y+(Math.abs(p[3])>Math.abs(p[2])?0:e),e<-1?.78:e<2?.85:1.08)}}
 if(S.weg)for(x=0;x<B0;x++)for(j=0;j<2;j++){y=S.weg(x)+(j?17:-15)+Math.sin(x/70)*2;if(rau(x/30,j,s)>.2)for(i=-3;i<=3;i++)ton(x,y+i,i<-1?.74:i<2?.82:1.1)}
 // Grus: feine Splitter überall, größere Brocken am Rand und am Fuß der Wand
 for(i=0;i<15000;i++){x=z()*B0;y=350+z()*1090;m=mat(x,y);if(m>4||m===2)continue;if(z()<.5){ton(x,y,1.2);ton(x+1,y,1.12);ton(x+1,y+1,.76);ton(x+2,y+1,.8)}else{ton(x,y,.76);ton(x+1,y,.82)}}
 for(i=0;i<900;i++){x=z()*B0;y=356+z()*1080;var mi=Math.hypot((x-1040)/900,(y-800)/520);if(mi<z()*1.05)continue;m=mat(x,y);if(m>4)continue;kiesel(x,y,1.6+z()*(mi>.8?4.4:2.6),i%3?FA.grus:FA.fels,i)}
 for(x=6;x<B0;x+=9+z()*20)kiesel(x,fuss(x)+z()*13,4+z()*8,FA.fels,x|0);
 // Probelöcher, wieder zugeschüttet: frischer Hügel im dunklen Rand, daneben der Aushub, der nicht mehr hineinging
 [[470,752],[620,870],[850,900],[1180,790],[1340,860],[1520,700],[1620,1010],[1780,800],[250,1120],[430,1260],[1240,1290],[1480,1180],[1800,1250],[330,520],[1330,480],[1130,1120],[640,1290],[1880,1090]].forEach(function(p,k){if(hs(k,s,42)<.16)return;x=p[0]+(hs(k,s,43)-.5)*50;y=p[1]+(hs(k,s,44)-.5)*24;m=mat(x,y);if(m>4||m===1)return;var rx=25+hs(k,s,45)*14,ry=rx*.42;
  oval(x,y,rx*1.22,ry*1.3,function(a,c,u,v){var r=Math.hypot(u,v)*1.22+(rau(a/9,c/6,k+30)-.5)*.34;if(r<1){var l=.62-u*.22-v*.4+(hs(a>>1,c>>1,k)-.5)*.3;P(a,c,T(k%3?FA.pfad:FA.grus,l,a,c))}else if(r<1.17)P(a,c,T(FA.pfad,v<0?.12:.3,a,c))});for(j=0;j<22;j++){var u=hs(k,j,5)*2-1;kiesel(x+u*rx*.8,y+(hs(k,j,6)-.6)*ry*1.5*Math.sqrt(1-u*u*.7),2+hs(k,j,7)*4,j%4?FA.pfad:FA.grus,j+k*30)}if(k%2)for(j=-8;j<=8;j++)for(var a=0;a<4;a++){P(x+j*1.5+(a&1),y-3+j*.6+(a>>1),E.kreide[2]);P(x+j*1.5+(a&1),y-3-j*.6+(a>>1),E.kreide[1])}for(j=0;j<11;j++)kiesel(x+rx*(.9+hs(k,j,1)*.8),y+(hs(k,j,2)-.4)*ry*1.7,1.8+hs(k,j,3)*2.6,j%3?FA.grus:FA.fels,j)});
 // Pfützen vom Pochwerk, grau vom Schlamm
 ([[S.L[1].x+4,S.L[1].y+50,48,14],[S.L[1].x+176,S.L[1].y-96,38,12],[1650,1016,50,15],[930,520,34,11],[1400,1290,58,18]]).forEach(function(p,k){if(mat(p[0],p[1])===5||k>1&&hs(k,s,46)<.3||b.schnee&&k%2)return;oval(p[0],p[1],p[2]*1.3,p[3]*1.45,function(x,y,u,v){var r=Math.hypot(u*1.3,v*1.45)+(rau(x/17,y/9,k+30)-.5)*.62;if(r<.94){P(x,y,r>.86&&v<0?FA.pfad[0]:T(E.wasser,.5+(y-p[1])/p[3]*.16+(rau(x/26,y/5,33)-.5)*.6,x,y));MAT[y*B0+x]=5}else if(r<1.22&&mat(x,y)!==5)P(x,y,T(E.schlamm,r<1?.5:.2+(r-1)*1.2+(v>0?.12:0),x,y))})});
 // Krümel vom Erz auf dem Arbeitsweg: jeder einzelne ist gezählt
 for(i=0;i<70;i++){p=auf(W[2],z());x=p[0]+(z()-.5)*60;y=p[1]+(z()-.5)*26;if(mat(x,y)<5){kiesel(x,y,1.4+z()*1.8,E.zinn,i+50);if(i%3===0)P(x,y-1,E.quarz[5])}}
 // Tritte: von jedem Zollhaus zum Loch, dazu im Bogen um die Schranke
 var sr=S.L[4],TR=[W[0],W[1],W[0],W[1],[[sr.x-170,sr.y+30],[sr.x-90,sr.y+44],[sr.x,sr.y+48],[sr.x+90,sr.y+40],[sr.x+170,sr.y+20]],[[420,620],[600,800],[880,830]],[[1640,640],[1460,820],[1130,830]]];TR.forEach(function(w,k){for(j=0;j<44;j++){p=auf(w,j/44+k*.006);x=p[0]+(j&1?6:-6)+(k>1&&k<4?22:-8);y=p[1]+(j&1?3:-3);if(mat(x,y)>4||mat(x,y)===3)continue;oval(x,y,Math.abs(p[2])>Math.abs(p[3])?5.4:3.6,Math.abs(p[2])>Math.abs(p[3])?3.4:5.4,function(a,c,u,v){ton(a,c,v<-.2?.78:.88)});oval(x,y+4.5,3.4,1.1,function(a,c){ton(a,c,1.1)})}});
 // Die Grenze: heute gültige Linie, daneben die von gestern und vorgestern, durchgestrichen
 function strich(ax,ay,f){for(var i=-3;i<=3;i++)for(var j=0;j<2;j++){var x=ax+i,y=ay+j;m=mat(x,y);if(m===5||m===9)continue;if(rau(x/5,y/6,s+90)+(Math.abs(i)>2?.2:0)<f)P(x,y,E.kreide[(hs(x>>1,y>>1,91)*2|0)+(i<1?2:1)])}}
 function alt(dx,a,e,f){for(var y=a;y<e;y+=2)if(y%34<22)strich(gx(y)+dx+Math.sin(y/50)*5,y,f);for(y=a+30;y<e;y+=128)for(var i=-9;i<=9;i++){var X=gx(y)+dx+i*1.3;strich(X,y+i,f+.12);strich(X,y-i,f+.12)}}
 alt(-74,880,1130,.42);alt(82,392,720,.44);alt(66,1190,1440,.42);
 for(y=384;y<Z0;y+=2)if(Math.abs(y-S.L[0].y+16)>30)strich(gx(y),y,.68);
 kreide('unser1',S.w===4?800:560,700,3);kreide('unser2',1440,726,3);
 // Heidekraut: auf den Flecken dicht, dazu Büsche in den Ritzen der Granitplatten
 for(i=0;i<RITZ.length;i+=2)if(mat(RITZ[i],RITZ[i+1])===3&&hs(i,s,47)<.6)heide(RITZ[i],RITZ[i+1]+2,4+hs(i,s,48)*6,i);
 var HB=[];for(i=0;i<2600;i++){x=z()*B0;y=362+z()*1074;m=mat(x,y);if(m!==2&&(m||i%24))continue;HB.push([x,y,m===2?6+z()*8:4+z()*4,i])}HB.sort(function(p,q){return p[1]-q[1]});HB.forEach(function(p){heide(p[0],p[1],p[2],p[3])});
 for(i=0;i<2600;i++){x=z()*B0;y=360+z()*1070;if(mat(x,y)!==2)continue;n=3+z()*3|0;var h=5+z()*8;for(j=0;j<n;j++)for(var a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,FA.gras[Math.min(6,1+(j%2)+(a/h*4.4|0))])}
 function kreide(t,x,y,g){if(mat(x,y)>4)return;var c=H.leinwand(160,24),k=c.getContext('2d',{willReadFrequently:true});H.schrift(k,H.t(t),80,2,16,'#000');var d=k.getImageData(0,0,160,24).data;for(var j=0;j<24;j++)for(var i=0;i<160;i++)if(d[(j*160+i)*4+3]>110)for(var e=0;e<g*g;e++)if(hs(i*g+e,j,8)>.26)P(x+(i-80)*g+e%g,y-10*g+j*g+(e/g|0),E.kreide[1+(e&1)])}}

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function br(ax,ay,bx,by,w,r,v,k,o){H.brett(ax,ay,bx,by,w,Object.assign({r:r,v:v,k:k|0},o))}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,H.FASSUNG[S.fn].holz,v,k,Object.assign({rund:1},o))}
function K(x,y,b,h,c){H.kasten(x,y,b,h,c)}
function kl(x,y,rx,ry,r,v,rauh,k){H.klumpen(x,y,rx,ry,r,{v:v,rau:rauh||0,k:k|0})}
function tafel(x,y,b,h,t,o){H.schild(x,y,b,h,t.map(function(s){return[H.t(s),1]}),Object.assign({r:H.C.bleich,k:b%40},o))}
// Erzbrocken: schwarz, kantig, mit einem Funken Quarz
function brocken(x,y,r,k){if(r<3)kl(x,y,r,r*.8,E.zinn,.5,.2,k);else fels(x,y,r*1.08,r*.92,k,.46,E.zinn);H.punkt(x-r*.3,y-r*.4,E.quarz[5]);if(r>3){H.punkt(x+1-r*.3,y-r*.4,E.quarz[3]);H.punkt(x+r*.4,y,E.quarz[2])}}
// Felsbrocken mit Kanten: Umriss aus geraden Stücken, innen Flächen, jede mit eigenem Licht
function fels(x,y,rx,ry,k,v,r){r=r||FA.fels;var n=9,W=[],M=[],i,j,m=Math.max(4,Math.round(rx*ry/150));for(i=0;i<n;i++)W.push(.8+hs(k,i,1)*.3);for(i=0;i<m;i++){var a=hs(k,i,2)*TAU,q=Math.sqrt(hs(k,i,3))*.95;M.push([Math.cos(a)*q,Math.sin(a)*q,hs(k,i,4)])}
 for(var Y=-Math.ceil(ry*1.1);Y<=ry*.86;Y++)for(var X=-Math.ceil(rx*1.1);X<=rx*1.1;X++){var u=X/rx,w=Y/ry,t=(Math.atan2(w,u)/TAU+1)*n%n,g=t|0,d=Math.hypot(u,w)/(W[g]+(W[(g+1)%n]-W[g])*(t-g));if(d>1)continue;var e=9,f=9,o=0;for(j=0;j<m;j++){var c=(M[j][0]-u)*(M[j][0]-u)+(M[j][1]-w)*(M[j][1]-w);if(c<e){f=e;e=c;o=j}else if(c<f)f=c}
  var h=Math.sqrt(f)-Math.sqrt(e),l=(v==null?.52:v)-M[o][0]*.2-M[o][1]*.3+(M[o][2]-.5)*.16+(rau((x+X)/4+90,(y+Y)/3+300,k)-.5)*.15-(w>.55?.12:0);if(h<.07)l-=.17;else if(h<.15&&w-M[o][1]<0)l+=.08;H.punkt(x+X,y+Y,T(r,l,x+X+200,y+Y+400))}}
function quader(x,y,rx,ry,k,v){for(var Y=-Math.floor(ry);Y<=ry;Y++)for(var X=-Math.floor(rx);X<=rx;X++){var a=rx-Math.abs(X),c=ry-Math.abs(Y);if(a+c<3+hs(k,X>0?1:2,Y>0?1:2)*3)continue;var g=hs(x+X|0,y+Y|0,k),l=v-Y/ry*.12+(rau((x+X)/5+60,(y+Y)/3+300,k)-.5)*.26+(g<.05?-.15:g>.95?.13:0);if(c<2)l+=Y<0?.16:-.2;if(a<2)l+=X<0?.08:-.16;H.punkt(x+X,y+Y,T(FA.fels,l,x+X+300,y+Y+400))}}
function stein(x,y,rx,ry,k,v,b){platte(H.punkt,x,y,rx,ry,k,{v:v,moos:S.fn==='gruen'?.45:0,schnee:b&&b.schnee?7:0})}
function laterne(x,y,an){K(x-1,y-6,2,5,C.eisen[4]);K(x-6,y-1,12,2,C.eisen[4]);K(x-5,y+1,10,12,C.eisen[1]);K(x-3,y+2,6,10,an?E.gelb[2]:C.eisen[2]);if(an){K(x-2,y+4,4,7,E.gelb[3]);K(x-1,y+6,2,4,E.gelb[4])}K(x-6,y+13,12,2,C.eisen[3])}
function helm(x,y,g,k,r){H.klumpen(x,y-g*.55,g,g*.8,r||C.eisen,{v:.56,rau:.04,k:k,unten:y});br(x-g*1.2,y,x+g*1.2,y,3,C.eisen,.46,k)}
function korb(x,y,b,h,k){var i,j;for(j=0;j<h;j++){var w=b/2*(.78+.22*(1-j/h));for(i=-w;i<w;i++)H.punkt(x+i,y-h+j,T(E.korb,.6-(i/w)*.24+(j%4===3?-.2:((i+60>>2)+(j>>2)&1)?.05:-.07)+(j%4===0?.09:0)-(j>h-4?.18:0)+(j<4?.14:0),i+80,j))}for(i=0;i<9;i++){var u=(hs(k,i,1)-.5)*2;brocken(x+u*b*.38,y-h-1-(1-u*u)*7*hs(k,i,2),4+hs(k,i,3)*3,k+i)}for(i=-b/2;i<b/2;i++){var t=Math.sqrt(1-i*i/(b*b/4))*5;H.punkt(x+i,y-h+t,E.korb[i&2?5:3]);H.punkt(x+i,y-h+t+1,E.korb[1])}}
// Sack aus Leinen: Bauch, Falten zum Hals, Band in der Farbe des Reichs, Bleisiegel mit dem Loch als Wappen
function sack(x,y,w,h,k,band,offen){var i,j,sg=hs(k,1,1)<.5?-1:1;for(j=0;j<h;j++){var t=j/h,g=offen?.78+.22*Math.sin(Math.min(1,t/.6)*1.57):t<.15?.36-t*1.1:.2+.8*Math.sin(Math.min(1,(t-.15)/.5)*1.57);if(t>.9)g*=1-(t-.9)*1.6;var wx=w/2*g;for(i=-Math.round(wx);i<wx;i++){var u=i/wx,v=.66-u*.24-Math.pow(Math.abs(u),4)*.16-t*.16+(offen?0:Math.sin(u*8+k)*.12*Math.max(0,1-t*1.7))+(rau((i+90)/7,(j+k)/6,k)-.5)*.22+((i+j&1)?.03:-.03);var r=band&&t>.56&&t<.7?band:E.lein;H.punkt(x+i,y-h+j,T(r,v,i+80,j+80))}}
 if(offen){for(j=-4;j<=4;j++)for(i=-w*.39;i<w*.39;i++)if(i*i/(w*w*.15)+j*j/18<1)H.punkt(x+i,y-h+j,E.zinn[1]);for(i=0;i<8;i++){var a=(hs(k,i,4)-.5)*w*.6;brocken(x+a,y-h-1-hs(k,i,5)*5,3+hs(k,i,6)*2.4,k+i)}for(i=-w*.39|0;i<w*.39;i++)H.punkt(x+i,y-h+4*Math.sqrt(Math.max(0,1-i*i/(w*w*.152)))+1,E.lein[i&2?6:4]);return}
 H.seil(x-w*.12,y-h*.84,x+w*.12,y-h*.83,1,3);H.seil(x+sg*2,y-h*.8,x+sg*w*.16,y-h*.62,0,1);siegel(x+sg*w*.17,y-h*.55,Math.max(3,w*.12))}
function siegel(x,y,r){kl(x,y,r,r,E.blei,.62);for(var a=0;a<TAU;a+=.3)H.punkt(x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5,E.blei[1]);H.punkt(x-r*.5,y-r*.6,E.blei[5])}
function lappen(x,y,r){K(x,y,12,20,r[3]);K(x,y,3,20,r[4]);for(var i=0;i<12;i++)K(x+i,y+20,1,hs(i,1,3)*7,r[2])}
function pinsel(x,y,r){br(x,y,x+15,y-7,3,C.holz,.7,3,{rund:1});K(x-6,y-2,7,5,C.eisen[4]);K(x-11,y-1,6,5,r)}
function topf(x,y,r){for(var j=0;j<13;j++)for(var i=-8;i<8;i++)H.punkt(x+i,y-j,T(C.eisen,.55-i*.03,i+20,j));kl(x,y-13,8,3,r,.6);K(x-5,y-12,3,7+r[0]%3,r[3]);for(var a=0;a<3.1;a+=.1)H.punkt(x-Math.cos(a)*9,y-14-Math.sin(a)*8,C.eisen[5])}
function reich(s){return s<0?E.blau:C.rot}
// Fahne: beide Reiche führen dasselbe Wappen, Dreibein über Loch. s = Seite, zu der sie zerrt, i = Bild von 8
function fahne(s,i){var r=reich(s);for(var x=0;x<112;x++){var ph=x/15-i/8*TAU,m=Math.pow(x/112,.8)*8,o=Math.sin(ph)*m,h=62-x*.1,li=Math.cos(ph)*.2*Math.min(1,x/30);for(var y=0;y<h;y++){if(x>92&&hs(y>>2,s+4,8)*20<x-92)continue;var X=Math.abs(x-46),v=.56+li+(rau(x/8,y/4,s+5)-.5)*.18-y/h*.1,c=T(r,v,x,y+60);if(X*X/484+(y-45)*(y-45)/49<1)c=T(E.dunkel,v,x,y);else if(X*X/676+(y-45)*(y-45)/100<1||y>9&&y<44&&Math.abs(X-(y-10)*.6)<2.6||y>12&&y<44&&X<1)c=T(s<0?E.kreide:E.gelb,v+.1,x,y);else if(y>h-6||y<5)c=T(s<0?E.kreide:E.gelb,v-.06,x,y);
  if(x>76&&x<90&&y>38&&y<52){c=T(s<0?C.rot:E.blau,v,x,y);if(x===77||x===89||y===39||y===51)c=(x+y)%3?c:E.kreide[3]}H.punkt(s*(x+5),y+o,c)}}[2,58].forEach(function(y){H.seil(s*2,y,s*7,y+1,0,2)})}
// Pochstempel in Bild i von 8: langsam hoch, schnell herunter. Rückwand und vorderer Balken gehören dazu, damit das bewegte Teil alles deckt
function stempel(i){var x,y,k;for(x=-62;x<62;x++)for(y=-176;y<-24;y++)H.punkt(x,y,T(H.FASSUNG[S.fn].brett,.2+(((x+62)%21)<2?-.14:0)+(hs((x+62)/21|0,2,8)-.5)*.1+(rau((x+80)/2.4,y/30+20,9)-.5)*.2-(y<-150?.08:0),x+90,y+300));
 K(-62,-130,124,3,C.eisen[1]);for(k=0;k<4;k++){var t=(i/8+[0,.5,.25,.75][k])%1,h=t<.75?t/.75*34:0,X=-45+k*30;br(X,-164-h*.2,X,-52-h,13,C.holz,.6-k*.03,k+4,{nagel:[]});br(X,-59-h,X,-32-h,17,C.eisen,.46,k+20,{rund:1});K(X-8,-59-h,17,2,C.eisen[6]);K(X-8,-52-h,17,1,C.eisen[1]);K(X-8,-35-h,17,3,C.eisen[1]);H.punkt(X-4,-47-h,C.eisen[7]);K(X-9,-112-h,19,8,C.rinde[6]);K(X-9,-112-h,19,2,C.rinde[8]);if(!h)for(var q=0;q<5;q++)H.punkt(X-12+q*6,-30-hs(q,k,i)*9,E.quarz[4])}
 br(-64,-94,64,-94,15,C.rinde,.5,30,{rund:1});for(k=0;k<4;k++){var a=(i/8+[0,.5,.25,.75][k])*TAU;br(-45+k*30,-94,-45+k*30+Math.cos(a)*5,-94-Math.sin(a)*13,7,C.holz,.72,k)}br(-64,-140,64,-140,10,H.FASSUNG[S.fn].holz,.6,31,{nagel:[6,34,64,94,122]})}

// ── Große Dinge ──
var DING={
 // Alter Stollen, von beiden Seiten geheim, von beiden Seiten beschriftet. Trockenmauer, Grubenholz und Strichliste wie auf der Weltkarte
 stollen:function(d,b){var x,y,i,r,w=48,h=104;for(y=-h-8;y<2;y++)for(x=-w-4;x<=w+4;x++)H.punkt(x,y,T(E.dunkel,.12+Math.max(0,Math.abs(x)/w-.6)*.6+(y>-14?.2:0)+(rau(x/7+20,y/6+40,d.k)-.5)*.2,x+90,y+220));
  for(var s=-1;s<2;s+=2)for(r=0;r<8;r++)for(i=0;i<4-r*.42;i++)quader(s*(74+i*25+(r%2)*8),-7-r*15,13.5,7.6,d.k+r*9+i+(s>0?70:0),.52+(hs(r,i,s+9)-.5)*.22);
  balken(-w-7,3,-w-3,-h-4,20,.56,d.k+1);balken(w+7,3,w+3,-h-4,20,.46,d.k+2);balken(-84,-h-10,84,-h-13,24,.6,d.k+5,{nagel:[30,138]});for(i=0;i<3;i++){H.seil(-w-14,-h+i*4,-w+5,-h+2+i*4,1,4);H.seil(w-5,-h+2+i*4,w+14,-h+i*4,1,4)}
  // vernagelt, zwei Bretter fehlen schon wieder
  br(-52,-18,50,-30,14,C.holz,.6,d.k+7,{zack:5,nagel:[6,94]});br(-50,-62,53,-48,13,C.holz,.54,d.k+8,{zack:5,nagel:[6,96]});br(-6,-2,40,-20,12,C.bleich,.6,d.k+9,{zack:5});
  H.seil(-4,-90,-4,-82,0,2);laterne(-3,-77,1);
  tafel(0,-h-52,156,34,['tunnel1','tunnel2'],{r:C.holz,schief:.015});lappen(-w-13,-70,C.rot);lappen(w+4,-66,E.blau);
  // Strichliste: wer angefangen hat
  for(i=0;i<3;i++)br(62,-88+i*17,150,-89+i*17,17,C.holz,.34+i*.03,d.k+30+i,{zack:4});for(var g=0;g<11;g++){var X=68+g%4*20,Y=-94+(g/4|0)*14;for(i=0;i<4;i++)K(X+i*3,Y+(hs(g,i,5)*2|0),1,9,E.kreide[2]);for(i=0;i<14;i++)H.punkt(X-1+i,Y+8-i*.5,E.kreide[3])}tafel(106,-120,96,15,['anfang1'],{schief:-.02});tafel(106,-40,60,14,['anfang2'],{schief:.03})},
 // Zollhaus: zweimal dasselbe Haus. Jedes hat ein Fernrohr, und jedes schaut damit ins andere
 zoll:function(d,b){var i,x,y,s=d.seite,f=H.FASSUNG[S.fn],r=reich(s);for(y=0;y<2;y++)for(i=0;i<8;i++)quader(-73+i*21+(y&1)*5,-7-y*14,11,7.2,d.k+i+y*9,.5);
  for(i=0;i<10;i++)br(-72+i*16,-28,-72+i*16,-120-hs(i,1,d.k)*4,16,f.brett,.44+hs(i,2,d.k)*.18,d.k+i);balken(-82,4,-81,-126,12,.56,d.k+20);balken(82,4,81,-126,12,.44,d.k+21);balken(-90,-122,90,-122,11,.56,d.k+22);
  // Tür zur Grenze hin, Schalter mit Laden und Markise in der Farbe des Reichs
  var tx=-s*46,fx=s*28;for(y=-92;y<4;y++)for(x=-19;x<20;x++)H.punkt(tx+x,y,T(f.brett,.3+(((x+30)%10)<1?-.18:0)+(rau(x/2+40,y/20+30,d.k)-.5)*.2-(y<-88?.1:0),x+60,y+120));K(tx-19,-70,38,4,C.eisen[3]);K(tx-19,-24,38,4,C.eisen[3]);[-1,1].forEach(function(q){br(tx+q*22,4,tx+q*22,-96,7,f.holz,.55,q+4)});br(tx-28,-97,tx+28,-97,8,f.holz,.6,3);
  // Türklappe mit sechs Riegeln, Schlitz für Münzen ist abgegriffen
  for(i=0;i<5;i++){K(tx+s*10-4,-84+i*13,9,3,C.eisen[5]);K(tx+s*10+(s>0?4:-7),-85+i*13,3,5,C.eisen[2])}K(tx-9,-56,14,3,C.bronze[6]);K(tx-7,-55,10,1,E.dunkel[0]);
  K(fx-30,-92,60,36,E.dunkel[2]);for(i=0;i<3;i++)K(fx-27+i*14,-64-i*2,11,8+i*2,C.knochen[4+i%2]);K(fx+18,-74,5,10,C.knochen[5]);K(fx+19,-79,3,5,E.gelb[3]);br(fx-36,-52,fx+36,-52,9,f.holz,.68,8);siegel(fx-22,-60,5);
  for(x=-38;x<38;x++){var st=(x+38)/11|0,le=(hs(x>>1,2,d.k)*4)|0;for(y=0;y<18+le;y++)H.punkt(fx+x+(y*.12*(x/38)|0),-106+y,T(st&1?r:E.kreide,.66-y*.012-(y>15?.12:0)+(rau(x/4+30,y/3,d.k)-.5)*.14,x+60,y))}
  tafel(fx,-44,140,30,s<0?['blau1','blau2']:['rot1','rot2'],{k:d.k%30,schief:s*.012});
  H.dach(0,-172,214,52,f.dach,d.k,{oben:150,lage:12});tafel(0,-190,162,20,[s<0?'blau':'rot'],{r:C.holz,k:d.k%17});
  // Fernrohr auf dem Dach
  br(-s*70,-162,-s*66,-200,5,C.holz,.6,3);br(-s*52,-200,-s*92,-210,10,C.bronze,.62,4,{rund:1});br(-s*88,-209,-s*108,-214,14,C.bronze,.68,5,{rund:1});K(-s*108-1,-220,3,12,E.wasser[5]);
  // Laterne, Schlagstock, Napf fürs Schmiergeld
  br(tx-s*28,-104,tx-s*46,-108,4,C.holz,.6,6);laterne(tx-s*44,-100,1);br(s*92,2,s*88,-44,6,C.holz,.66,7,{rund:1});kl(s*88,-46,6,7,C.holz,.6);H.klumpen(fx,-1,14,8,C.leder,{v:.55,rau:.05});K(fx-8,-7,16,2,E.gelb[1]);K(fx-4,-8,4,2,E.gelb[3])},
 // Landkarte mit Messer: Fluss, Straße, zwanzig Grenzen, ein Loch
 karte:function(d){var x,y,i,j;balken(-86,4,-84,-168,12,.52,d.k);balken(86,4,84,-168,12,.44,d.k+1);for(i=0;i<7;i++)br(-90,-154+i*17,90,-155+i*17,17,C.holz,.4+(i%2)*.05,d.k+i+2,{zack:4});
  for(y=-158;y<-46;y++)for(x=-76;x<=76;x++){var ra=Math.min(x+76,76-x,y+158,-46-y);if(ra<hs(x>>2,y>>2,d.k)*4)continue;var l=.74+(rau(x/22+20,y/18+30,d.k)-.5)*.34-(ra<7?.14:0)-(x===-26||x===26?.12:0),c=T(C.knochen,l,x+90,y+200),f=Math.sin(y/17)*14+Math.sin(y/7)*3-44;if(Math.abs(x-f)<2.6)c=E.blau[4];else if(rau(x/16+50,y/11+50,8)>.74)c=T(C.knochen,l-.26,x+90,y+200);H.punkt(x,y,c)}
  for(j=0;j<7;j++)for(y=-154;y<-50;y++){x=(j-3)*7+Math.sin(y/(9+j*2)+j*2)*(9+j*2);if((y+j*3&7)<5&&Math.hypot(x-6,y+102)>9)K(x,y,j===3?2:1,1,(j&1?C.rot:E.blau)[j===3?1:3])}
  // Hügelchen, Straße, das Loch dreifach umringt; alte Einstiche
  for(i=0;i<9;i++){x=-66+hs(i,1,d.k)*130;y=-146+hs(i,2,d.k)*84;if(Math.abs(x)<24)continue;for(j=0;j<7;j++){H.punkt(x+j,y-j*.7,C.leder[2]);H.punkt(x+14-j,y-j*.7,C.leder[1])}}
  [9,13,16].forEach(function(r,n){for(var a=0;a<TAU;a+=.05)H.punkt(6+Math.cos(a)*r+n*.5,-102+Math.sin(a)*r*.92,(n&1?E.blau:C.rot)[3])});kl(6,-102,5,4,E.dunkel,.2);for(i=0;i<13;i++)K(-10+hs(i,5,d.k)*32,-116+hs(i,6,d.k)*28,1,4,E.dunkel[1]);
  br(6,-102,23,-117,6,C.eisen,.7,3,{spitz:8});br(21,-115,27,-120,11,C.bronze,.6,4);br(25,-119,44,-135,7,C.leder,.6,5,{rund:1});kl(45,-136,5,5,C.bronze,.66);for(i=0;i<9;i++)H.dunkel(12+i*3,-101-i*2,.62);
  tafel(0,-38,132,30,['karte1','karte2'],{k:d.k%20,schief:-.02});[[-68,-152],[68,-152],[-68,-52]].forEach(function(p){kl(p[0],p[1],3,3,C.rot,.6)});
  // untere Ecke hat jemand abgerissen und mitgenommen
  for(i=0;i<20;i++)K(76-i,-46-(20-i)*.8,1,(20-i)*.8+1,C.holz[3+(i&1)])},
 // Ein Mast, zwei Fahnen (die Fahnen selbst sind bewegte Teile)
 mast:function(d){var i;for(i=0;i<9;i++){var a=(i+.5)/9*Math.PI;fels(Math.cos(a)*30,-4+Math.sin(a)*7-(i%2)*2,12,9,d.k+i,.52)}fels(-14,-13,14,10,d.k+20,.56);fels(13,-12,14,10,d.k+21,.48);balken(0,-6,0,-352,11,.6,d.k);br(0,-340,0,-344,16,C.bronze,.6,1);kl(0,-356,8,8,C.bronze,.66);
  // abwechselnd blau und rot gestrichen, so hoch, wie jeder mit der Leiter kam
  for(i=0;i<8;i++){var r=i&1?C.rot:E.blau;for(var y=0;y<15;y++)for(var x=-5;x<=5;x++)if(hs(x>>1,y>>1,i)>.12)H.punkt(x,-52-i*17-y,T(r,.66-x*.05+(rau(x/2+9,y/5+i*4,3)-.5)*.3,x+9,y))}
  H.seil(-7,-330,-16,-40,3,2);H.seil(7,-330,17,-40,3,2);[-1,1].forEach(function(s){K(s*12-4,-42,9,4,C.eisen[4]);for(i=0;i<4;i++)H.seil(s*7-4,-46+i*3,s*7+5,-45+i*3,0,2)});tafel(0,-30,86,17,['mast'],{k:3,schief:.02})},
 // Eigentumsschild, dreimal überstrichen, der Lack ist noch nass
 eigentum:function(d){var i,x,y;balken(-88,4,-86,-176,13,.5,d.k);balken(88,4,86,-176,13,.44,d.k+1);br(-84,-18,80,-60,8,C.holz,.36,d.k+2);H.schild(0,-178,216,116,[],{k:d.k%50});H.wort(H.t('besitz'),0,-172,2,C.holz[0],0);
  function anstrich(cx,cy,b,h,r,k,v){for(y=-h/2;y<h/2;y++)for(x=-b/2;x<b/2;x++){var e=Math.min(b/2-Math.abs(x),30)-rau(y/3+40,k,3)*22;if(e<0||h/2-Math.abs(y)<rau(x/9+40,k,4)*4)continue;H.punkt(cx+x,cy+y,T(r,v+(rau(x/26+50,y/1.8+50,k)-.5)*.36,x+90,y+90))}}
  anstrich(-14,-134,170,26,E.blau,1,.6);H.wort(H.t('mein1'),-34,-147,2,E.kreide[3],-.02);anstrich(10,-112,176,26,C.rot,2,.56);H.wort(H.t('mein2'),34,-125,2,E.gelb[4],.03);anstrich(-6,-88,184,28,E.blau,3,.66);H.wort(H.t('mein3'),-6,-99,2,E.kreide[3],.01);
  // durchgestrichen, Tropfen laufen
  [[-34,-134,0],[34,-112,1]].forEach(function(p){for(i=-34;i<34;i++)K(p[0]+i,p[1]+3-i*.12+Math.sin(i/6),1,3,(p[2]?E.blau:C.rot)[4])});for(i=0;i<13;i++){x=-80+i*13+hs(i,1,3)*8;K(x,-76,2,5+hs(i,2,3)*24,E.blau[i%3?4:3])}
  topf(-58,2,E.blau);topf(54,3,C.rot);pinsel(-34,2,E.blau[4]);pinsel(28,3,C.rot[4]);topf(-78,4,E.blau);for(i=0;i<9;i++)kl(-20+i*7,2+hs(i,1,6)*3,3,1.6,i&1?C.rot:E.blau,.6)},
 // Friedensverträge, nach dem Alphabet geordnet, alle zerrissen
 vertraege:function(d){var i,j,x,f=H.FASSUNG[S.fn];K(-74,-128,148,124,E.dunkel[1]);for(i=0;i<5;i++)br(-78,-128+i*31,78,-128+i*31,7,C.holz,.6,d.k+i);for(j=0;j<5;j++)for(i=0;i<4;i++)if(j<4)br(-76+j*38+(j?0:-2),-126+i*31,-76+j*38+(j?0:-2),-100+i*31,6,C.holz,.5,j+i*5);br(78,2,78,-132,7,C.holz,.46,9);
  for(j=0;j<4;j++)for(i=0;i<4;i++){var n=2+(hs(i,j,d.k)*4|0);if(i===3&&j===3)n=0;for(var q=0;q<n;q++){var X=-66+j*38+q%3*10,Y=-102+i*31-(q/3|0)*8;kl(X,Y,5,4.6,hs(q,i+j,6)<.3?C.bleich:C.knochen,.66-hs(q,i,j)*.16,.05,q);for(x=0;x<9;x++)H.punkt(X+Math.cos(x)*(x*.36),Y+Math.sin(x)*(x*.32),C.leder[2]);if((q+i+j)%3===0)K(X-5,Y-1,2,3,(q&1?C.rot:E.blau)[3]);if(hs(i+q,j,4)<.4){br(X+3,Y+2,X+14,Y+9,6,C.knochen,.7,q,{zack:5});K(X+7,Y+3,3,3,(q&1?C.rot:E.blau)[3])}}}
  H.dach(0,-160,176,30,f.dach,d.k,{oben:140,lage:11});tafel(0,-178,140,30,['vertrag1','vertrag2'],{r:C.holz,k:d.k%21});tafel(56,-24,38,14,['vertrag3'],{});
  // Korb mit weißen Fahnen, das Preisschild hängt noch dran
  br(-96,0,-118,-66,3,C.holz,.7,1);br(-92,0,-90,-72,3,C.holz,.66,2);br(-88,0,-70,-60,3,C.holz,.6,3);[[-118,-66],[-90,-72],[-71,-60]].forEach(function(p,n){for(x=0;x<26;x++)for(i=0;i<15;i++)H.punkt(p[0]+(n?x:-x),p[1]+i+Math.sin(x/5+n)*2,T(E.kreide,.86-(Math.cos(x/5+n)*.14)-i*.014,x+30,i))});for(j=0;j<22;j++)for(i=-15;i<15;i++)H.punkt(-92+i,-j,T(E.korb,.6-i*.016+(j%4===3?-.2:((i+60>>2)+(j>>2)&1)?.05:-.07),i+60,j));tafel(-94,-46,54,14,['weiss'],{k:3})},
 halde:function(d){var i,z=[];for(i=0;i<210;i++){var u=(hs(i,1,d.k)-.5)*2,h=Math.pow(1-Math.abs(u),.8)*128*hs(i,2,d.k);z.push([u*(150-h*.4),-h+hs(i,7,d.k)*12-5,i])}z.sort(function(p,q){return p[1]-q[1]});for(i=0;i<50;i++){var U=(hs(i,6,d.k)-.5)*2;H.klumpen(U*110,-Math.pow(1-Math.abs(U),.8)*108*(i%7)/7-6,24,17,FA.grus,{v:.36,k:i,rau:.4})}z.forEach(function(p){var g=7+hs(p[2],3,d.k)*10;fels(p[0],p[1],g,g*.76,p[2],.52+(hs(p[2],4,d.k)-.5)*.16-p[0]/196*.12,p[2]%9===0?E.quarz:p[2]%3?FA.fels:FA.grus)});br(-40,2,-39,-50,6,C.holz,.5,1);tafel(-40,-78,96,30,['halde1','halde2'],{k:6,schief:.03})},
 // Der Schacht: Dreibein genau über der Grenze, halb blau, halb rot, zwei Seile, zwei Winden, ein Eimer (bewegt)
 schacht:function(d,b){var i,x,y,s;balken(-60,-38,60,-39,14,.44,d.k);for(y=-36;y<2;y++)for(x=-50;x<=50;x++)H.punkt(x,y,T(E.dunkel,(y+36)/80+(x<-42?.12:0)+(hs(x>>1,y>>1,2)-.5)*.16-(y<-24?.1:0),x+60,y+60));
  balken(0,-40,2,-206,11,.36,d.k+9);
  // zwei Leitern, jede nur auf ihrer Seite
  for(s=-1;s<2;s+=2){var r=reich(s);br(s*40,-6,s*44,-66,4,r,.62,1);br(s*24,-6,s*28,-68,4,r,.62,2);for(i=0;i<5;i++)br(s*24+i*s*.4,-12-i*12,s*41+i*s*.4,-12-i*12,4,C.holz,.66,i)}
  balken(-56,-38,-58,4,14,.52,d.k+1);balken(56,-38,58,4,14,.42,d.k+2);balken(-70,3,70,3,16,.6,d.k+8,{nagel:[10,130]});
  // Anstrich bis zur Mitte, genau gemessen
  for(x=-68;x<=68;x++)for(y=-4;y<8;y++)if(hs(x>>1,y>>1,5)>.24)H.punkt(x,y,T(x<0?E.blau:C.rot,.6-(y>5?.2:0)+(rau(x/9+20,y/2+20,3)-.5)*.3,x+90,y+9));K(-1,-5,2,14,E.kreide[3]);
  balken(-84,6,-3,-212,13,.58,d.k+3);balken(84,6,3,-212,13,.46,d.k+4);for(i=0;i<6;i++)H.seil(-13+i,-204+i*3,13-i,-202+i*3,1,4);
  for(i=-1;i<2;i+=2){br(i*84,6,i*75,-20,15,reich(i),.6,i+3,{rund:1});br(i*46,-94,i*39,-114,14,reich(i),.6,i+7,{rund:1})}
  // Rolle mit Haken, von jeder Seite ein Seil zur eigenen Winde
  for(var a=0;a<TAU;a+=.05)for(i=6;i<11;i++)H.punkt(Math.cos(a)*i,-176+Math.sin(a)*i,C.eisen[i>9?3:a>3?6:4]);kl(0,-176,4,4,C.bronze,.66);K(-2,-198,4,14,C.eisen[4]);H.seil(-9,-176,-112,-22,8,3);H.seil(9,-176,112,-22,8,3);
  for(s=-1;s<2;s+=2){br(s*100,4,s*104,-32,7,C.holz,.5,1);br(s*124,4,s*120,-32,7,C.holz,.44,2);br(s*97,-24,s*127,-24,14,C.holz,.66,3,{rund:1});for(i=0;i<5;i++)H.seil(s*106+i*3*s,-31,s*106+i*3*s,-17,0,3);K(s*126-2,-38,4,16,C.eisen[4]);K(s*126-2+(s>0?0:-6),-40,10,4,reich(s)[4])}
  tafel(-2,-19,104,30,['schacht1','schacht2'],{k:d.k%20,schief:.02});laterne(0,-228,1)},
 // Pochwerk: vier Stempel, Nockenwelle, Schwungrad, Trog. Was hinten hineingeht, kommt vorn als Schlamm heraus
 poch:function(d,b){var i,a,f=H.FASSUNG[S.fn];
  balken(-96,4,-94,-104,10,.4,d.k+8);
  for(a=0;a<TAU;a+=.012)for(i=40;i<50;i++)H.punkt(-96+Math.cos(a)*i*.62,-94+Math.sin(a)*i,T(C.holz,.56-Math.cos(a)*.1-Math.sin(a)*.18-(i<42||i>47?.2:0),a*40,i));for(i=0;i<6;i++){a=i/6*TAU+.3;br(-96,-94,-96+Math.cos(a)*25,-94+Math.sin(a)*41,6,C.holz,.6,i)}kl(-96,-94,8,9,C.eisen,.55);br(-114,-94,-100,-94,5,C.eisen,.6,2);br(-114,-94,-114,-74,5,C.holz,.66,3);
  stempel(0);balken(-70,4,-68,-196,17,.56,d.k+1);balken(70,4,68,-196,17,.44,d.k+2);balken(-82,-184,82,-186,18,.6,d.k+3,{nagel:[14,148]});br(70,-64,94,4,9,f.holz,.5,d.k+4,{rund:1});
  H.dach(0,-222,196,38,f.dach,d.k,{oben:150,lage:12});
  // Trog mit Erz, Sieb und Schlammrinne
  br(-66,-16,66,-16,26,C.holz,.52,d.k+5,{nagel:[8,124]});for(i=0;i<13;i++)brocken(-58+i*9.6,-29-hs(i,1,d.k)*4,4+hs(i,2,d.k)*3,d.k+i);br(-68,-26,68,-26,5,C.eisen,.5,6);K(-22,-18,44,12,E.dunkel[1]);for(i=0;i<11;i++)K(-21+i*4,-18,1,12,C.eisen[4]);for(i=0;i<60;i++){var u=hs(i,1,5)-.5;kl(u*56,-3+hs(i,2,5)*9,5,3,E.schlamm,.62,.2,i)}
  tafel(0,-198,136,32,['poch1','poch2'],{k:d.k%22,schief:-.015});
  korb(94,6,38,26,d.k%50);br(114,8,96,-46,4,C.holz,.66,3,{rund:1});K(88,-58,15,12,C.eisen[4]);K(88,-58,15,3,C.eisen[6]);laterne(84,-168,1)},
 // Zwei Grenzsteine nebeneinander, jeder hat recht
 steine:function(d,b){var s,i;for(s=-1;s<2;s+=2){var x0=s*31;for(var y=-88;y<4;y++){var w=23-(y<-70?(y+70)*(y+70)*.05:0)+(y>-8?2:0);for(var x=-Math.round(w);x<w;x++){var g=hs(x,y,s+5),v=.6-x/w*.2-(x>w-4?.16:0)+(x<-w+3?.1:0)+(rau(x/8+40,y/8+40,s+9)-.5)*.22+(g<.05?-.16:g>.95?.14:0),c=T(FA.fels,v,x+60,y+120);if(y<-58&&y>-74+Math.sin(x/4+s)*2)c=T(reich(s),v+.02,x+60,y);H.punkt(x0+x+s*(y+88)*.03,y,c)}}
   H.wort(H.t(s<0?'stein1':'stein2'),x0,-54,1,FA.fels[0]);H.wort(H.t('stein3'),x0,-42,1,FA.fels[0]);H.wort(H.t('stein6'),x0,-30,1,FA.fels[0]);if(b.schnee)for(i=-19;i<19;i++)K(x0+i,-91+Math.abs(i)*.24,1,5,E.schnee[4]);for(i=0;i<5;i++)fels(x0-20+i*10,1+(i&1)*2,7,5,i+s*9+20,.5)}
  // dazwischen: Niemandsland, mit Bewohner
  for(i=0;i<16;i++){var h=6+hs(i,1,3)*10;for(var a=0;a<h;a++)H.punkt(-5+i*.7,-a,a>h*.6?FA.heide[4]:FA.gras[3])}br(0,8,0,-4,4,C.holz,.5,1);tafel(0,-2,104,15,['niemand'],{k:4,schief:-.02});kl(-62,2,16,6,FA.pfad,.6,.2);helm(-64,-3,8,3);br(-52,2,-52,-18,3,C.holz,.6,2)},
 // Waage: links ein Sack, rechts ihr Gewicht. Die Schnur nach unten ist kaum zu sehen
 waage:function(d){var i,s;balken(-26,3,-3,-20,7,.46,d.k+1);balken(26,3,3,-20,7,.4,d.k+2);balken(0,4,0,-122,10,.56,d.k);br(-52,-104,52,-124,7,C.eisen,.6,3);kl(0,-114,7,7,C.bronze,.66);br(0,-122,0,-136,3,C.bronze,.7,4,{spitz:6});
  [[-50,-103,-42],[50,-123,-62]].forEach(function(p,n){for(s=-1;s<2;s+=2)H.seil(p[0],p[1],p[0]+s*19,p[2],0,2);for(i=-21;i<=21;i++)for(var y=0;y<7;y++)if(i*i/441+y*y/49<1)H.punkt(p[0]+i,p[2]+y,T(C.bronze,.66-i*.01-y*.05,i+30,y))});
  fels(-50,-54,14,12,d.k,.54);H.wort(H.t('gewicht'),-50,-61,1,E.dunkel[0]);sack(50,-62,24,28,d.k%30,C.rot);H.seil(-50,-36,-44,2,0,1);br(-47,4,-43,-6,4,C.holz,.6,2);
  tafel(4,-34,88,30,['waage1','waage2'],{k:d.k%20,schief:.02});[[18,0],[28,2],[36,0]].forEach(function(p,n){K(p[0],p[1]-9+n*2,8-n*2,9-n*2,C.eisen[3]);K(p[0],p[1]-9+n*2,8-n*2,2,C.eisen[6])})},
 // Schlagbaum mitten auf dem Feld. Links und rechts davon ist nichts
 schranke:function(d){var i;balken(-78,4,-78,-54,13,.56,d.k);balken(80,4,80,-46,13,.44,d.k+1);br(-104,-46,92,-40,11,E.kreide,.7,2,{rund:1});for(i=0;i<9;i++)br(-60+i*16,-44.6+i*.5,-52+i*16,-44.4+i*.5,11,i&1?C.rot:E.blau,.62,i,{rund:1});H.klumpen(-102,-42,13,13,FA.fels,{v:.56,rau:.12,k:3});H.seil(-104,-56,-100,-28,0,3);K(72,-52,16,5,C.eisen[4]);kl(80,-34,5,6,C.bronze,.66);K(79,-34,2,3,E.dunkel[0]);
  br(0,-38,0,-32,3,C.seil,.5,1);tafel(0,-32,116,30,['zoll1','zoll2'],{k:d.k%20,schief:.02});for(i=0;i<6;i++)fels(-88+i*4,2+(i&1)*2,5,4,i,.5)},
 // Granitblock, halb gespalten: Keile in einer Reihe, daneben die, die nichts taugten
 block:function(d,b){var g=d.r/38;stein(8*g,-13*g,46*g,15*g,d.k+3,.46);stein(-3*g,-38*g,37*g,17*g,d.k,.56,b);stein(-41*g,-7*g,16*g,9*g,d.k+7,.55,b);if(d.keile){for(var i=0;i<6;i++){var x=-28+i*11,y=-44+Math.sin(i)*1.4;K(x-1,y,5,4,E.dunkel[0]);K(x,y-7,3,9,C.eisen[4]);K(x,y-7,3,2,C.eisen[6])}br(-32,-36,33,-37,2,E.dunkel,.2,1);br(50,2,50,-24,5,C.holz,.5,1);tafel(56,-50,70,28,['keil1','keil2'],{k:5,schief:-.03})}},
 tor:function(d,b){var i,n=3+(hs(d.k,2,2)*3|0),y=-8;for(i=0;i<n;i++){var h=11+hs(d.k,i,3)*5;stein((hs(d.k,i,4)-.5)*14,y,(50-i*6)*(.8+hs(d.k,i,5)*.3),h,d.k+i,.57,b);y-=h*1.6}},
 busch:function(d,b){for(var i=0;i<130;i++){var a=hs(i,3,d.k)*TAU,q=Math.sqrt(hs(i,4,d.k)),x=Math.cos(a)*q*42,y=-17+Math.sin(a)*q*17;H.klumpen(x,y,5,3.4,S.fn==='trocken'?E.dorn:S.fn==='kalt'?E.nadel:E.laub,{k:i,v:.5-(y+17)/60-x/260,rau:.4});if(i%3===0){K(x,y-3,2,3,FA.heide[5]);H.punkt(x,y-4,FA.heide[6])}}},
 baum:function(d,b){if(S.fn==='trocken')dornbusch(d);else if(S.fn==='kalt')tanne(d);else krumm(d)}};
function tanne(d){var h=150+hs(d.k,1,1)*150,y,x,l,n=Math.round(h/19);balken(0,2,0,-h*.6,13,.42,d.k);for(l=0;l<n;l++){var q=l/n,yb=-26-q*(h-30),w=(1-q)*56+7,ho=34;for(x=-w;x<=w;x++){var u=x/w,f=Math.floor((x+99)/7),end=yb-Math.abs(u)*7+hs(f,l,d.k)*9+(((x+99)%7)-3)*((x+99)%7-3)*-.5,oben=yb-ho*(1-Math.abs(u));for(y=oben;y<end;y++){var v=.62-u*.24-(y-oben)/(end-oben+1)*.42+(rau(x/3+50,y/6+400,d.k+l)-.5)*.5;if(end-y<2)v-=.18;H.punkt(x,y,T(E.nadel,v,x+99,y+400))}}}}
function dornbusch(d){var i;for(i=0;i<5;i++)balken((i-2)*3,2,(i-2)*24+(hs(i,1,d.k)-.5)*20,-66-hs(i,2,d.k)*42,6,.5,d.k+i);for(i=0;i<240;i++){var a=hs(i,3,d.k)*TAU,q=Math.sqrt(hs(i,4,d.k)),x=Math.cos(a)*q*62,y=-84+Math.sin(a)*q*32;H.klumpen(x,y,4.4,2.8,E.dorn,{k:i,v:.56-(y+84)/90-x/300,rau:.4})}}
// Vom Wind gebeugt, und zwar weg von der Grenze: auf jeder Seite in die andere Richtung
function krumm(d){var s=d.seite,g=.85+hs(d.k,1,1)*.4,p=[[0,2],[s*4,-34],[s*20,-66],[s*48,-88]],i;for(i=0;i<3;i++)balken(p[i][0]*g,p[i][1]*g,p[i+1][0]*g,p[i+1][1]*g,(15-i*4)*g,.46,d.k+i);balken(s*14*g,-54*g,s*2*g,-92*g,6,.44,d.k+5);balken(s*24*g,-68*g,s*64*g,-70*g,5,.42,d.k+6);for(i=0;i<230;i++){var a=hs(i,3,d.k)*TAU,q=Math.sqrt(hs(i,4,d.k)),x=s*30+Math.cos(a)*q*58,y=-94+Math.sin(a)*q*25-s*(x-s*30)*.16;H.klumpen(x*g,y*g,6*g,4*g,E.laub,{k:i+d.k,v:.54-(y+94)/74-(x-s*30)/300,rau:.4})}}

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
function pfahl(t,k,b){br(0,3,0,-30,5,C.holz,.5,1);tafel(0,-30-t.length*14,b,t.length*14+2,t,{k:k,schief:(k%3-1)*.025})}
function papier(x,y,b,h,k){br(x-b/2,y,x+b/2,y-1,h,C.knochen,.76,k,{zack:3});for(var j=0;j<h/2-2;j+=2)for(var i=0;i<b-9;i++)if(hs(i>>2,j,k)>.25)H.punkt(x-b/2+4+i,y-h/2+3+j*2,C.leder[2])}
function rohr(s){[-14,0,13].forEach(function(x,i){br(0,-30,x,2,3,C.holz,.6,i)});br(-s*18,-28,s*12,-36,8,C.bronze,.6,4,{rund:1});br(s*8,-35,s*24,-39,11,C.bronze,.68,5,{rund:1});K(s*24-1,-44,3,10,E.wasser[5]);K(-s*20-1,-31,3,6,C.eisen[2])}
function graben(s){kl(-s*34,-3,26,9,FA.pfad,.6,.3);kl(s*4,-2,19,7,E.dunkel,.2);br(s*18,2,s*12,-20,4,C.holz,.6,1);br(-s*6,2,-s*10,-19,4,C.holz,.6,2);for(var i=0;i<4;i++)br(-s*7,-3-i*5,s*14,-4-i*5,3,C.holz,.66,i);br(s*44,3,s*44,-30,4,C.holz,.5,1);tafel(s*38,-56,98,28,['graben1','graben2'],{k:3,schief:-s*.02});K(s*44+(s>0?0:-9),-26,9,7,reich(-s)[4])}
var KLEIN={
 friedenstisch:[1000,1330,170,80,function(){var s,i;for(s=-1;s<2;s+=2){br(s*4,-36+(s>0?3:0),s*62,-38+(s>0?3:0),12,C.holz,.66,s+3,{zack:4,nagel:[6]});br(s*54,-32,s*56,2,6,C.holz,.5,s+5);br(s*14,-32,s*13,1,6,C.holz,.42,s+8);br(s*6,-41,s*60,-43,3,reich(s),.6,1);
   // Stühle, mit dem Rücken zueinander
   br(s*78,0,s*78,-22,4,C.holz,.5,2);br(s*94,0,s*94,-20,4,C.holz,.5,3);br(s*74,-22,s*97,-22,5,C.holz,.64,4);br(s*76,-22,s*74,-52,4,C.holz,.56,5);br(s*74,-50,s*76,-38,9,C.holz,.6,6)}
  // Säge steckt noch in der Mitte
  br(-4,-30,5,-64,8,C.eisen,.66,3);for(i=0;i<8;i++)H.punkt(-5+i*1.1,-34-i*4,C.eisen[2]);br(3,-62,10,-76,7,C.holz,.64,4);papier(-34,-44,18,8,2);K(28,-47,4,6,E.dunkel[1]);br(30,-46,37,-58,2,C.knochen,.8,1);tafel(0,-22,104,28,['frieden1','frieden2'],{k:7,schief:.02})},1],
 fahnenkiste:[404,500,90,60,function(){for(var i=0;i<3;i++)br(-34,-6-i*9,34,-6-i*9,10,C.holz,.6-i*.03,i,{nagel:[4,62]});br(-38,-31,36,-35,7,C.holz,.7,5);K(-30,-46,58,11,E.kreide[2]);K(-30,-46,58,3,E.kreide[3]);K(-30,-39,58,1,E.kreide[0]);H.seil(-6,-47,-6,-33,0,3);tafel(0,-24,74,26,['kiste1','kiste2'],{k:4})}],
 pottrecht:[940,480,50,30,function(){topf(-10,0,E.kreide);pinsel(8,1,E.kreide[3]);kl(14,2,7,2,E.kreide,.8,.3)},1],
 tauziehen:[1006,838,190,20,function(){H.seil(-84,-4,-10,-3,4,5);H.seil(14,-2,84,-5,4,5);[-9,13].forEach(function(x,n){for(var i=0;i<5;i++)H.seil(x,-3,x+(n?-1:1)*(6+i),-6+i*2,0,1)});K(-52,-5,7,7,E.blau[4]);K(50,-5,7,7,C.rot[4]);for(var i=0;i<4;i++){kl(-70+i*9,5,3,1.6,FA.pfad,.2);kl(44+i*9,5,3,1.6,FA.pfad,.2)}}],
 dosentelefon:[996,726,120,24,function(){[-46,46].forEach(function(x,n){for(var j=0;j<14;j++)for(var i=-6;i<6;i++)H.punkt(x+i,-j,T(E.blei,.6-i*.05-(j%5===2?.14:0),i+20,j));kl(x,-14,6,2.4,E.dunkel,.2)});H.seil(-40,-7,-4,0,2,1);H.seil(40,-7,8,1,2,1);br(-2,4,4,-4,2,C.eisen,.7,1);br(-2,-4,4,4,2,C.eisen,.7,2);kl(8,-5,3,2.4,C.rot,.6);kl(8,5,3,2.4,C.rot,.6)}],
 ellen:[1240,900,120,44,function(){br(-44,-24,14,-25,8,E.blau,.66,1);br(-44,-10,46,-11,8,C.rot,.62,2);for(var i=0;i<6;i++)K(-40+i*9,-28,1,i%3?3:5,E.kreide[3]);for(i=0;i<9;i++)K(-40+i*9.6,-14,1,i%3?3:5,E.gelb[4]);tafel(-15,-42,46,13,['elle'],{k:3});tafel(20,-2,46,13,['elle'],{k:4})}],
 schach:[1390,846,70,30,function(){for(var j=0;j<18;j++)for(var i=-24;i<24;i++)H.punkt(i+j*.4-4,-18+j,T((i+24>>3)+(j/4.5|0)&1?C.holz:C.knochen,.62,i+30,j));br(-21,2,28,1,5,C.holz,.4,2);[[-12,E.blau],[14,C.rot]].forEach(function(p){kl(p[0],-9,5,3,p[1],.5);br(p[0],-9,p[0],-24,5,p[1],.62,2,{rund:1});K(p[0]-4,-28,9,4,E.gelb[2]);K(p[0]-4,-31,2,3,E.gelb[3]);K(p[0],-32,2,4,E.gelb[3]);K(p[0]+3,-31,2,3,E.gelb[3])})}],
 absender:[1236,826,130,70,function(){fels(-8,-15,24,19,31,.56);for(var i=-22;i<12;i++)for(var j=0;j<7;j++)if(hs(i,j,3)>.2){H.punkt(i,-26+j-i*.1,E.blau[4]);H.punkt(i+1,-13+j-i*.1,C.rot[3])}br(34,3,34,-30,4,C.holz,.5,1);tafel(40,-56,68,28,['stein4','stein5'],{k:5,schief:.04})}],
 grabenblau:[346,812,150,66,function(){graben(1)}],
 grabenrot:[1600,812,150,66,function(){graben(-1)}],
 fund:[1150,494,110,76,function(){quader(0,-15,17,15,4,.56);quader(0,-33,21,5,5,.62);kl(0,-41,19,5,C.rot,.56,.05);K(-15,-41,3,3,E.gelb[3]);K(13,-41,3,3,E.gelb[3]);brocken(0,-49,2.6,1);[[-9,-56],[0,-60],[9,-56]].forEach(function(p){H.seil(p[0],p[1],p[0]*1.6,p[1]-6,0,1,E.gelb)});tafel(0,-24,96,26,['fund1','fund2'],{k:6})}],
 unentschieden:[1300,980,70,44,function(){br(0,2,0,-22,4,C.holz,.5,1);helm(0,-20,12,2);for(var i=0;i<12;i++)for(var j=0;j<14;j++){if(Math.hypot(i,j-1)<12&&j>-1){if(hs(i,j,2)>.15)H.punkt(-1-i,-21-j*.9,T(E.blau,.7-j*.01,i,j));if(hs(i,j,3)>.15)H.punkt(i,-21-j*.9,T(C.rot,.62-i*.02,i,j))}}K(-1,-34,2,13,E.kreide[3]);tafel(0,-14,70,14,['helm'],{k:5})}],
 handschlag:[1130,1252,60,30,function(){for(var s=-1;s<2;s+=2){br(s*24,2,s*6,-15,5,C.knochen,.7,s+2,{rund:1});br(s*20,4,s*4,-11,3,C.knochen,.6,s+5,{rund:1});K(s*20-5,-3,11,6,reich(s)[3]);for(var i=0;i<4;i++)br(s*5,-16+i*3,-s*6,-15+i*3,2,C.knochen,.76-(s>0?.1:0),i)}kl(-24,3,9,3,FA.pfad,.5,.3);kl(24,3,9,3,FA.pfad,.5,.3)}],
 ameisen:[1206,1010,50,24,function(){kl(0,-5,17,9,FA.pfad,.62,.25);for(var i=0;i<22;i++)H.punkt(-16+hs(i,1,1)*32,-12+hs(i,2,1)*13,E.dunkel[0]);for(i=-17;i<4;i++)K(1+Math.sin(i),i,1,1,E.kreide[3]);[[-9,E.blau],[10,C.rot]].forEach(function(p){br(p[0],-9,p[0],-21,1.6,C.holz,.7,1);K(p[0]+(p[0]<0?-6:1),-21,6,4,p[1][4])})}],
 siebpfanne:[410,1172,60,18,function(){kl(0,-6,19,8,C.eisen,.56);kl(0,-7,15,5.4,C.eisen,.2);for(var i=0;i<16;i++)H.punkt(-12+hs(i,1,2)*24,-9+hs(i,2,2)*5,FA.grus[5]);H.punkt(3,-7,E.quarz[5])}],
 siegelzange:[920,1076,60,20,function(){br(-18,-3,2,-9,4,C.eisen,.6,1,{rund:1});br(-17,-11,2,-6,4,C.eisen,.54,2,{rund:1});kl(4,-7,5,5,C.eisen,.6);siegel(16,-3,5);siegel(23,-7,4);siegel(26,0,4)}],
 moerser:[470,1206,50,30,function(){for(var j=0;j<18;j++)for(var i=-9-j*.2|0;i<9+j*.2;i++)H.punkt(i,-j,T(FA.fels,.58-i*.02,i+30,j));kl(0,-18,13,4,E.dunkel,.2);br(2,-18,13,-34,6,FA.fels,.66,2,{rund:1})}],
 eimer:[1110,694,50,36,function(){for(var y=0;y<20;y++)for(var x=-9-y*.12;x<9+y*.12;x++)H.punkt(x,-y,T(y%14<3?C.eisen:x<0?E.blau:C.rot,.6-x*.02,x+20,y));kl(0,-20,10,3,E.dunkel,.3);for(var a=0;a<3.1;a+=.08)H.punkt(-Math.cos(a)*11,-20-Math.sin(a)*8,C.eisen[5])}],
 schaufeln:[1548,930,70,56,function(){br(-16,2,14,-44,4,C.holz,.66,1,{rund:1});br(16,2,-14,-44,4,C.holz,.56,2,{rund:1});br(-14,-2,-22,8,12,C.eisen,.56,3);br(14,-2,22,8,12,C.eisen,.5,4);K(9,-38,8,5,E.blau[4]);K(-17,-38,8,5,C.rot[4]);kl(0,4,24,5,FA.pfad,.5,.3)}],
 trommel:[1790,1160,70,54,function(){for(var j=0;j<28;j++)for(var i=-20;i<20;i++)H.punkt(i,-j,T(j<4||j>23?C.holz:C.rot,.62-i*.012,i+40,j));for(i=0;i<8;i++)br(-18+i*5,-4,-16+i*5+(i&1?-2:3),-24,2,C.seil,.7,i);kl(0,-28,20,7,C.knochen,.72);kl(4,-28,9,4,E.dunkel,.2,.5);br(5,-29,22,-46,3,C.holz,.7,1,{rund:1});kl(23,-47,3.4,3.4,C.holz,.7)}],
 grabblau:[128,752,100,64,function(){grabmal(E.blau,'grab1','grab2')},1],
 grabrot:[1958,804,100,64,function(){grabmal(C.rot,'grab1','grab3')},1],
 rohrblau:[262,628,80,46,function(){rohr(1);K(-4,-24,8,5,E.blau[4])},1],
 rohrrot:[1838,846,80,46,function(){rohr(-1);K(-4,-24,8,5,C.rot[4])},1],
 waffenruhe:[1224,1206,100,60,function(){quader(0,-9,19,9,2,.54);kl(0,-20,20,7,FA.fels,.66,.04);for(var i=0;i<12;i++){var a=i/12*TAU;K(Math.cos(a)*15,-20+Math.sin(a)*5,2,1,E.dunkel[0])}br(0,-20,7,-35,3,C.bronze,.7,1,{spitz:5});br(34,3,34,-22,4,C.holz,.5,1);tafel(38,-46,104,27,['ruhe1','ruhe2'],{k:9,schief:.03})}],
 halbkarre:[1580,1268,90,46,function(){br(-40,-24,8,-20,5,C.holz,.6,1,{rund:1});for(var i=0;i<3;i++)br(-22,-34+i*7,10,-32+i*7,8,E.blau,.6-i*.06,i+2,{zack:3});br(-18,-14,-20,2,5,C.holz,.5,6);br(10,-36,12,-4,2,C.bleich,.8,7);kl(26,2,8,2.4,C.bleich,.8,.3);for(i=0;i<9;i++)H.punkt(16+hs(i,1,4)*20,2-hs(i,2,4)*5,C.bleich[7])}],
 fetzen:[1410,1230,80,20,function(){papier(-18,-6,24,12,1);papier(14,-3,20,11,5);papier(30,-12,12,8,8);K(-24,-9,5,3,C.rot[3]);kl(12,-6,4,2.6,C.leder,.3);kl(18,-3,3,2,C.leder,.3)}],
 zweiloeffel:[776,1262,60,26,function(){kl(0,-7,15,8,C.holz,.6);kl(0,-11,12,4,C.holz,.1);br(-6,-11,-17,-22,2,E.blau,.7,1);br(6,-11,17,-22,2,C.rot,.7,2);K(-1,-14,2,7,E.kreide[3]);H.seil(-17,-22,-24,0,2,1,C.eisen);H.seil(17,-22,24,0,2,1,C.eisen)}],
 wegweiser:[1350,560,150,72,function(){br(0,4,0,-62,6,C.holz,.5,1);[[-1,-46,E.blau],[1,-28,C.rot]].forEach(function(p,n){br(p[0]*-8,p[1],p[0]*52,p[1],15,C.bleich,.72,n+3,{});for(var i=0;i<8;i++)K(p[0]*(52+i)-(p[0]<0?1:0),p[1]-7+i,1,15-i*2,C.bleich[5]);H.wort(H.t('weg'),p[0]*24,p[1]-7,1,p[2][1])})}],
 stiefel:[1150,752,80,24,function(){[[-22,E.blau],[18,C.rot]].forEach(function(p,n){K(p[0],-18,8,14,C.leder[4]);K(p[0],-18,3,14,C.leder[5]);K(p[0]+(n?0:-8),-5,16,6,C.leder[3]);K(p[0]+(n?0:-8),1,16,1,C.leder[0]);K(p[0],-20,8,4,p[1][4])})}],
 blume:[1868,664,40,30,function(){helm(0,0,10,3);for(var i=0;i<9;i++){var h=9+hs(i,1,2)*9;for(var a=0;a<h;a++)H.punkt(-6+i*1.5+(i-4)*a*.05,-9-a,a>h*.6?FA.heide[5]:FA.gras[4])}}],
 erzkorb:[600,1100,60,44,function(){korb(0,0,36,24,9);for(var i=0;i<4;i++)brocken(-20+i*13,3,2.4,i)},1]};
function grabmal(r,a,b){kl(0,2,46,9,FA.pfad,.56,.2);for(var y=-46;y<0;y++){var w=38-(y<-34?(y+34)*(y+34)*.14:0);for(var x=-Math.round(w);x<w;x++)H.punkt(x,y,T(FA.fels,.62-x/w*.18-(x>w-3?.14:0)+(rau(x/7+30,y/7+30,5)-.5)*.22,x+40,y+60))}H.wort(H.t(a),0,-39,1,FA.fels[0]);H.wort(H.t(b),0,-26,1,FA.fels[0]);K(-20,-10,40,4,r[3]);for(var i=0;i<12;i++)for(var j=0;j<7;j++)H.punkt(-30+i*5,3-j,j>4?FA.heide[5]:FA.gras[3])}
// Pflöcke entlang der Grenze, abwechselnd: Jede Nacht zieht jemand einen heraus
function pfloecke(b,L){[704,764,1020,1090,1150,1240,1400].forEach(function(y,i){if(S.w===3&&y>1150)return;var s=i&1?1:-1,x=Math.round(gx(y)+s*(11+hs(i,S.s,71)*9)),um=hs(i,S.s,72)<.3;L.push({x:x,y:y,male:function(g){var B=H.zeichnung(60,40,30,32,function(){if(um){br(-14,-2,8,-5,6,C.holz,.6,i,{spitz:6});K(-14,-5,6,6,reich(s)[4]);kl(16,0,5,2,E.dunkel,.2)}else{br(0,2,0,-22,6,C.holz,.6,i,{rund:1});K(-3,-24,6,8,reich(s)[4]);K(-3,-24,2,8,reich(s)[5]||reich(s)[4])}},{umriss:1});H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})}
function kram(b){szene(b);var L=[],n=0,frei=S.L;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1];if(!q[5]&&hs(n++,S.s,60)<.2)continue;if(S.w>1&&S.R.nass(x,y)>-30)continue;if(S.weg&&!q[5]&&Math.abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(!q[5]&&frei.some(function(o){return Math.hypot(o.x-x,o.y-y)<o.r+34}))continue;if(!q[5]&&Math.abs(x-gx(y))>60){x+=Math.round((hs(n,S.s,61)-.5)*30);y+=Math.round((hs(n,S.s,62)-.5)*14)}(function(q,x,y,k){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+44,(q[2]+60)>>1,q[3]+20,function(){q[4]()},{umriss:q[3]<30?1:2,schnee:b.schnee&&q[3]>30?3:0});H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y,k)}
 pfloecke(b,L);
 // Vordergrund: Granit und Heide am unteren Rand. Niemand läuft so tief (Kämpfer bis Zeile 1360), darum gleich ins Bild gemalt: kostet im Kampf nichts
 if(S.w!==3)[110,460,700,1340,1660,1960].forEach(function(x,i){x+=Math.round((hs(i,S.s,70)-.5)*110);if(S.w===2&&i===5||S.w===4&&!i)return;L.push({x:x,y:1444,male:function(g){var B=H.zeichnung(280,130,140,110,function(){var r=(i===2?30:52)+hs(i,S.s,71)*18;stein(r*.8,-4,r,16,i+S.s,.36,b);stein(-r*.3,-18,r*1.15,19,i+40+S.s,.42,b);if(i%2)stein(-r*.2,-46,r*.7,13,i+60+S.s,.46,b);if(b.fassung!=='kalt'||!b.schnee)for(var j=0;j<34;j++){var h=12+hs(i,j,3)*20,X=-116+j*7;for(var a=0;a<h;a++)H.punkt(X+a*a*.012*(j&1?1:-1),4-a,a>h*.55&&j%3?FA.heide[2+(a&1)]:FA.gras[Math.min(4,a>>2)])}});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L.slice(0,60)}

// ── Beute: Säcke mit Bleisiegel, abwechselnd blau und rot, höchstens 108 × 74 ──
function saecke(g,f){var B=H.zeichnung(112,88,56,76,function(){var i;if(f===2){sack(-15,-20,32,40,1,E.blau);sack(17,-20,32,40,4,C.rot);sack(-34,-2,34,42,6,C.rot);sack(33,-1,33,42,8,E.blau);sack(-2,6,38,34,11,null,1);for(i=0;i<9;i++)brocken(-42+i*10.5,4+hs(i,1,5)*3,1.8+hs(i,2,5)*1.6,i+60)}
  else if(f===1){sack(-24,-3,34,42,6,C.rot);sack(10,4,38,32,11,null,1);for(i=0;i<6;i++)brocken(-38+i*14,4+hs(i,1,5)*3,1.8+hs(i,2,5)*1.4,i+60)}
  // leer: ein flacher Sack, ein aufgebrochenes Siegel, ein paar Krümel, die keiner zählen wollte
  else{for(var x=-34;x<14;x++){var h=5+rau(x/9+30,1,4)*7-(x<-28||x>8?3:0);for(var y=0;y<h;y++)H.punkt(x,3-y,T(x>-14&&x<-6?C.rot:E.lein,.42+y/h*.36+(rau(x/4+40,y/2+9,5)-.5)*.3,x+60,y+30))}for(x=9;x<17;x++)K(x,-3+Math.abs(x-13),1,5,E.lein[6-(x&1)]);siegel(26,1,5);K(25,-4,2,11,E.dunkel[0]);H.seil(18,0,38,4,3,2);for(i=0;i<5;i++)brocken(-30+i*15,6,1.5,i)}},{});g.drawImage(B.c,-B.ax,-B.ay)}

// ── Bewegtes ──
function leben(b){szene(b);var L=[],h=S.L[0],p=S.L[1];function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:Math.round(x-ax),y:Math.round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:hell,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0)}})}
 // Zwei Fahnen, ein Mast, zwei Winde
 teil(1000,36,240,84,120,11,8,8,0,false,function(i){fahne(-1,i);fahne(1,(i+3)%8)},2);
 // Pochstempel heben und fallen
 if(S.pocht)teil(p.x,p.y,122,119,61,149,8,7,0,false,function(i){stempel(i)});
 // Eimer pendelt über dem Loch: mal nach Blau, mal nach Rot
 if(S.steht)teil(h.x,h.y,52,126,26,164,8,5,0,false,function(i){var w=Math.sin(i/8*TAU)*13;H.seil(0,-164,w,-78,0,3);for(var y=0;y<22;y++)for(var x=-10+y*.14;x<10-y*.14;x++)H.punkt(w+x,-64+y,T(y===4||y===17?C.eisen:x<0?E.blau:C.rot,.64-x*.024,x+30,y));kl(w,-64,10,3,E.dunkel,.2);for(var a=0;a<3.1;a+=.07)H.punkt(w-Math.cos(a)*10,-64-Math.sin(a)*13,C.eisen[5])},2);
 return L}

G.AT3BETRIEBPLATZ.melde({id:'tin-mine',karren:[1000,1185],posten:{feuer:[[1450,1030],[1450,600]],barrikade:[[1210,650],[1340,1130]],turm:[1740,690],glocke:[1590,540],huette:[1640,1120]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){H=h;C=H.C;szene(b);S.fn=b.fassung;FA=FASS[b.fassung]||FASS.gruen;var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);wand(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null},
 male:function(g,d,b,h){H=h;if(d.typ==='schacht')S.steht=1;if(d.typ==='poch')S.pocht=1;var w=d.mb-20,ho=d.mh,ay=ho-Math.min(160,d.mh>>2)-10,ei=d.typ==='tor'||d.typ==='block';var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:ei?0:b.schnee||b.fassung==='kalt'&&d.typ==='baum'?6:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(b){return[{w:'tin-ore',x:868,y:1040,r:40,male:function(g,f,h){H=h||H;C=H.C;saecke(g,f)}}]},
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,f=b.zeit==='abend'?[1,.42,.14]:[1,.55,.16],a=S.L[0],p=S.L[1];return k?{quellen:[{x:596,y:282,r:230,farbe:f,kraft:k},{x:1410,y:282,r:230,farbe:f,kraft:k},{x:a.x,y:a.y-216,r:280,farbe:f,kraft:k},{x:p.x+84,y:p.y-156,r:260,farbe:f,kraft:k*.9}]}:{}}
});
})(typeof self!=='undefined'?self:globalThis);
