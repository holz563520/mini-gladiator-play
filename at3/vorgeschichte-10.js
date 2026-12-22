'use strict';
// WAS DIE DATEI TUT: Sequenz 10 „Forty Silver“, Ende und Titel der Vorgeschichte (INTRO_FAHRPLAN.md, VB5-10), 43,3 s. Kein Lied bis 34,46, dann ab 185,6 im Lied: Schläge bei u = 34,6 + 0,64·k.
//  0,00 morgen  Kaltes Licht, Dunst, leere Ränge. Er steht allein in einfacher Tunika, der rechte Ärmel ist leer und weht. Der alte Besitzer kommt über den Sand.  3,10 er hält ihm die Urkunde hin, er nimmt sie mit links.
//  5,56         Der Besitzer schnippt ihm zum Abschied eine Münze zu, die Kamera steigt mit ihr (5,64).  6,42 Er hat nur eine Hand: Er lässt die Urkunde fallen und fängt die Münze (6,96).
//  7,90 urkunde Mit seinen Augen: FREEDOM liegt im Sand. Mit dem Rand der Münze streicht er es durch und kratzt PROFIT darunter.
// 11,90 gesicht Fünf Herzschläge, die Umkehrung der Verjüngung: Narben, Falten, Bart, Grau kommen zurück, hinter ihm wird es Mittag, Abend, Nacht, zuletzt das Zimmer mit der Kerze aus der Auswahl (15,40). Er grinst.
//              Die Kamera fährt in den Lichtpunkt seines Auges (17,0), der Punkt wird die Sonne.
// 18,30 markt   Dieselbe Fahrt von den Dächern wie in Sequenz 2 (VGMARKT.fahrt), auf dem Podest ein neuer Achtzehnjähriger, SOLD 40. Der Esel kostet immer noch mehr und zwinkert.
// 30,30         Hinter dem Käufer: Mantel, leerer Ärmel, die Münze auf dem Daumen. 32,30 über die Schulter des Jungen: Er ist es. 34,30 die Hand, ohne Ringe. 34,60 Einsatz: Er schnippt.
// 35,55 titel   Die Münze dreht sich ins Schwarze und wird größer. 37,16 sie steht: ARENA THEORY III. 39,72 ein Glanz läuft darüber. 42,28 letzter Schlag: Sie dreht sich noch einmal um, dahinter grinst der Schädel (VIXIT). Schwarz.
// Arena und Besitzer aus Sequenz 7 (VG7), Markt aus vorgeschichte-markt.js, Titelmünze VGRAUM.titelVorab. Er selbst ist zweimal da: FI.f frei am Morgen, FI.l als Lanista mit vierzig; der leere Ärmel ist sein eigener, flach gedrückter Arm.
(()=>{
const VG=window.VG,{cl,sm,mix,rampe,hsh,mk,F,bahn,TAU,B,G}=VG,PI=Math.PI;
let D,R,U,BA,Q7,A8,K,BI,SF,ST,P2,FI={},MU={},TO={},ORT={},TITEL=null;
const X=c=>c.getContext('2d',{willReadFrequently:true}),pack=(r,g,b)=>(255<<24|b<<16|g<<8|r)>>>0,LN=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l);};
const M0=34.46,TT=k=>M0+.14+.64*k,ENDE=43.3;
const Z={GEBEN:3.1,NIMMT:4.4,FLUG:5.56,STEIGT:5.64,FANG:6.42,HAT:6.96,URK:7.9,STRICH:8.95,PROFIT:10.05,GES:11.9,H1:12.6,H2:13.3,H3:14.0,H4:14.7,KERZE:15.4,GRINS:16.0,AUGE:17.0,MARKT:18.3,PODEST:23.5,SOLD:24.5,MAUL:27.2,ZWINK:29.45,HINTER:30.3,VORN:32.3,HAND:34.3,SCHNIPP:TT(0),SCHWARZ:35.55,TITEL:TT(4),GLANZ:TT(8),KEHR:TT(12),AUS:42.86};
const SCHNITT=[Z.GEBEN,Z.STEIGT,Z.FANG,Z.URK,Z.GES,Z.MARKT,Z.VORN,Z.HAND,Z.SCHWARZ];
const T0=[0,0,0],HZ=-60,LM=LN([-.75,.42,.5]);// er steht bei z −60; Morgensonne tief von links
const fen=(u,a,b,c,d)=>sm(rampe(u,a,b))*(1-sm(rampe(u,c,d)));

// ---------- Kleidung ----------
// Gemalte Farben von 1.0 werden nach Helligkeit auf Stoff übertragen: st = Stoff [dunkel, hell], bo = Borte; Tunika bis übers Knie, Ärmel bis zum Ellbogen. Rechts ist der Ärmel ganz aus Stoff, denn darin ist nichts
const ST0={frei:{st:[[104,72,36],[246,208,142]],bo:[[60,46,36],[150,124,92]]},lanista:{st:[[40,58,48],[136,168,138]],bo:[[110,76,20],[236,188,76]]}};
function kleid(art){const {st,bo}=ST0[art],f=(q,l)=>pack(...[0,1,2].map(i=>mix(q[0][i],q[1][i],l)|0));return (c,x,y,z,li)=>{if(li===2||li>5)return c;const r=c&255,g=c>>8&255,b=c>>16&255,l=Math.max(li===0&&y<=17?0:.34,cl((r*.3+g*.5+b*.2)/255*1.25));/* nie ganz schwarz: sonst wirken Gürtel und Lendenschurz von 1.0 wie Löcher im Stoff */
  if(li===1)return y<33&&y>30.5?f(bo,l):f(st,l);if(li===4)return f(st,l*.92);if(li===3)return y>39?f(st,l):y>37?f(bo,l):c;
  if(li===0){if(y>17)return f(st,l);if(y>15.4)return f(bo,l);if(art==='frei'&&x<0&&y>5&&y<14.5)/* Schiene am gebrochenen Schienbein */return (y*1.1|0)%3===0?pack(120,84,50):f([[150,140,120],[236,228,204]],l);if(y<5.2)return f([[40,26,18],[120,82,50]],l);}return c;};}
// Leerer Ärmel: der rechte Arm bleibt bis zum Ellbogen, wird flach und endet offen
function aermel(W){const s=W.J.schR,h=W.J.haR,vx=h[0]-s[0],vy=h[1]-s[1],q=vx*vx+vy*vy,ort=(x,y)=>((x-s[0])*vx+(y-s[1])*vy)/q;for(const e of A8.trenne(W,(a,x,y)=>a===13||a===16||a===5&&ort(x,y)>.6)){const i=W.GR.indexOf(e);if(i>=0)W.GR.splice(i,1);}
 for(const e of W.GR)if(e.a===5)for(let i=0;i<e.k;i++){const t=cl((ort(e.x[i],e.y[i])-.12)/.3),m=mix(0,9.5,sm(cl(ort(e.x[i],e.y[i]))*1.15))*-1;e.z[i]=mix(e.z[i],e.z[i]*.42+m*0,t);}
 const c=[s[0]+vx*.6,s[1]+vy*.6,0];W.GR.push((()=>{const k=A8.scheibe(5,c,LN([vx,vy,0]),4,1.7,0);for(let i=0;i<k.k;i++)k.c[i]=pack(30,24,22);return k;})());}

// ---------- Urkunde ----------
// Bilder: 0 unberührt, 1–6 der Strich wächst, 7–12 je ein Buchstabe von PROFIT mehr. Punkt für Punkt auf der Urkunde aus Sequenz 7
const STRICH=[[12,40],[118,30]],PX=i=>21+i*17.2;
function urkundeBau(){const roh=Q7.teile().MU.urkunde;MU.urk=[];for(let n=0;n<=12;n++){const c=mk(128,256,{willReadFrequently:true}),g=X(c);g.drawImage(roh,0,0);
  const k=Math.min(1,n/6);if(n)for(let x=0;x<=(STRICH[1][0]-STRICH[0][0])*k;x++){const y=STRICH[0][1]+(STRICH[1][1]-STRICH[0][1])*x/(STRICH[1][0]-STRICH[0][0])+Math.sin(x*.4)*.8,b=3+(hsh(x>>1)*2|0);F(g,STRICH[0][0]+x,y|0,1,b,hsh(x*3)<.25?'#c03a26':'#8c1f18');if(hsh(x*7)<.16)F(g,STRICH[0][0]+x,(y|0)+b,1,1+(hsh(x)*4|0),'#8c1f18');}
  if(n>6){/* hier wird Platz: das Kleingedruckte ist weggekratzt */F(g,8,58,112,34,'#e2d0a4');for(let i=0;i<60;i++)F(g,8+hsh(i)*108|0,58+hsh(i*3)*33|0,3,1,i&1?'#cdb888':'#eadbb6');g.font='32px "AT3 Text",monospace';g.textAlign='center';for(let i=0;i<n-6;i++){const y=86+(i%2?-1:1);g.fillStyle='#4a100e';g.fillText('PROFIT'[i],PX(i)+1,y+1);g.fillStyle='#a8261c';g.fillText('PROFIT'[i],PX(i),y);}
   /* harte Pixel */const im=g.getImageData(0,58,128,34),d=im.data;for(let i=0;i<d.length;i+=4){const r=d[i],q=d[i+1];if(r-q>30&&r-q<62&&r>150){d[i]=226;d[i+1]=208;d[i+2]=164;}}g.putImageData(im,0,58);}
  MU.urk.push(R.bild(c));}}
const urkBild=u=>u<Z.STRICH?0:u<Z.PROFIT?Math.min(6,1+Math.floor(rampe(u,Z.STRICH,Z.STRICH+.42)*6)):Math.min(12,7+Math.floor((u-Z.PROFIT)/.15));
// Blatt im Raum: m Mitte der Oberkante, a nach rechts, b nach unten (Längen = Maße), rund = wie stark es sich wölbt
function blatt(P,m,a,b,rund,t,bild,hell=1){const n=LN(U.kreuz(a,b)),N=5,l=Math.hypot(...b),q=(s,v)=>{const w=rund*Math.sin(v*PI*.9)*l*.22+Math.sin(v*5+t)*rund*1.1;return [0,1,2].map(i=>m[i]+a[i]*s+b[i]*v+n[i]*w);};for(let j=0;j<N;j++)R.flaeche(P,[q(-.5,(j+1)/N),q(.5,(j+1)/N),q(.5,j/N),q(-.5,j/N)],[[0,(j+1)/N*255.9],[127.9,(j+1)/N*255.9],[127.9,j/N*255.9],[0,j/N*255.9]],bild,{beid:1,hell:hell*(1-.12*Math.sin(j*1.3+t))});}

// ---------- Morgen in der leeren Arena ----------
let W0={},CS,CE;const UEB=[-8,61,-37];// wo die Urkunde von Hand zu Hand geht
function choreo(){const f=FI.f,o=FI.o,Y=f.HY-1,fl=[-9,0,HZ+3,true],fr=[9,0,HZ-3,true],w=A8.weg(bahn([[-1.2,{x:0,z:112}],[2.7,{x:0,z:-16}],[3.4,{x:0,z:-16}]]),-1.1,2.8,.56,8);
 W0.f=U.spur(f,[[0,{x:0,y:Y,z:HZ,dreh:0,nei:.02,rol:.03,b:[.1,0,0],k:[.22,0,0],hL:[-8,-26,5],hR:[7,-25,2],fL:fl,fR:fr,fn:[0,0]}],[1.6,{k:[.18,0,0]}],[2.6,{b:[.03,0,0],k:[-.06,0,0]}],[3.7,{hL:[-8,-24,8]}],[Z.NIMMT-.06,{b:[.08,0,-.1],hL:[UEB[0],UEB[1]+1,UEB[2]-3,true]}],[4.62,{}],[5.2,{b:[.03,0,0],k:[.24,.05,0],hL:[-8,-3,19]}],[5.75,{k:[.1,0,0]}],
  [6.3,{k:[-.3,0,0],b:[-.04,0,0]}],[6.6,{hL:[-9,-4,18],k:[-.42,0,0]}],[6.8,{hL:[-13,8,13],b:[-.08,0,.05]}],[Z.HAT,{hL:[-11,25,15],k:[-.4,0,0],b:[-.1,0,0]}],[7.08,{hL:[-10,17,18],k:[-.2,0,0],b:[.02,0,0]}],[7.5,{hL:[-3,2,19],k:[.12,.04,-.08],b:[.05,0,-.05]}],[8.2,{k:[.2,.04,-.1]}],[9,{}]]);
 W0.o=U.kampf(o,{dau:.4,hoch:5,breit:.14,L:w.L,R:w.R,K:A8.gross(o,[...[...Array(13).keys()].map(i=>{const t=-1.2+i*.3,s=Math.sin(t*PI/.56);return [t,{dreh:PI,tief:2,nei:.04,b:[.04,0,s*.08],k:[-.02,0,0],hL:[-8-s*2,-25,5+s*5],hR:[7,-14,15]}];}),[2.75,{tief:1,nei:.02,b:[.03,0,0]}],[3.3,{hR:[7,-14,16]}],[3.9,{hR:[UEB[0]*-1-9,-2,25],b:[.12,0,.12]}],[Z.NIMMT+.12,{}],[4.95,{hR:[6,-22,9],b:[.04,0,0],k:[.12,0,-.1]}],[5.2,{hR:[7,-20,8]}],[5.46,{hR:[7,-7,19],k:[-.04,0,0]}],[Z.FLUG,{hR:[7,2,20],k:[-.12,0,0]}],[5.8,{hR:[7,5,19],k:[-.3,0,0]}],[6.9,{hR:[7,-10,16],k:[-.1,0,0]}],[8,{hR:[7,-23,6]}]])});
 o.stelle(W0.o(Z.FLUG));CS=U.plus(o.jetzt.haR,[0,3.4,0]);f.stelle(W0.f(Z.HAT));CE=f.jetzt.haL.slice();}
// die Münze: 1,4 s in der Luft
function muenzeA(u){if(u<Z.FLUG)return null;const e=rampe(u,Z.FLUG,Z.HAT);return e>=1?null:{p:[mix(CS[0],CE[0],e),mix(CS[1],CE[1],e)+4*e*(1-e)*74,mix(CS[2],CE[2],e)],w:e*TAU*4.5+.4};}
const grau=(a,b,c,o)=>{const s=Math.pow(Math.max(0,a*LM[0]+b*LM[1]+c*LM[2]),14)*1.3,k=b>0?mix(.85,1.25,b):.75+b*.2;o[0]=k*.99+s;o[1]=k+s;o[2]=k*1.04+s;};
// Urkunde: beim Besitzer, dann bei ihm, dann im Fallen (sie schaukelt)
function urkMalen(P,u){if(u<2.6&&u<1)return;const o=FI.o.jetzt,f=FI.f.jetzt,wind=Math.sin(u*3.1)*.18;let m,a=[13,0,0],b,ru=.5;if(u<Z.NIMMT){m=o.haR.slice();b=[3+wind*3,-25,1.5];a=[1.5,0,12.5];}else if(u<6.7){m=f.haL.slice();m[2]+=2;b=[3+wind*4,-25,2*wind];a=u<Z.STEIGT?[1.5,0,12.5]:[12.5,0,3];}
 else{const t=rampe(u,6.7,7.75),s=MU.los||(MU.los=f.haL.slice()),q=Math.sin(t*9)*(1-t);m=[s[0]+q*9+4*t,mix(s[1],1.4,t*t*.55+t*.45),s[2]+2+12*t];const w=mix(.1,PI/2,sm(t*1.15))+q*.7;b=[q*6,-Math.cos(w)*25,Math.sin(w)*25];a=[12.5,q*3,1];ru=.5*(1-t);if(t>=1)b=[2,.1,25];}
 blatt(P,m,a,b,ru,u*2,MU.urk[0],.98);}
function stellen(u){FI.f.stelle(W0.f(u));/* der leere Ärmel hängt und weht */const f=FI.f,s=f.jetzt.schR,w=Math.sin(u*2.6)*.5+Math.sin(u*4.3+1)*.3;f.p={...f.p};const p=W0.f(u);p.hRx=s[0]+7+w*7;p.hRy=s[1]-27;p.hRz=s[2]-5+w*8;f.stelle(p);if(u<Z.URK){const q=W0.o(u),k=fen(u,3.4,4.1,4.5,4.95);if(k>0)for(const [a,i] of [['x',0],['y',1],['z',2]])q['hR'+a]=mix(q['hR'+a],UEB[i],k);FI.o.stelle(q);}return f;}
// Graublau in einem Schritt je Punkt, der Himmel bleibt, wie er gemalt ist
function morgenlicht(P){const c=P.c,z=P.z;for(let i=0;i<c.length;i++){if(z[i]>1e8)continue;const v=c[i],r=v&255,g=v>>8&255,b=v>>16&255,l=(r*90+g*128+b*38)>>8;c[i]=0xff000000|Math.min(255,((b*150+l*104)>>8)+20)<<16|Math.min(255,((g*172+l*78)>>8)+9)<<8|((r*176+l*62)>>8)+6;}}
function himmelBau(){const c=mk(256,256,{willReadFrequently:true}),g=X(c),f=['#5c6c84','#6c7c92','#8090a2','#96a4b0','#acb6bc','#c2c6c4','#d6d0c4'],q=[50,90,126,158,188,216,256];f.forEach((h,k)=>{const a=k?q[k-1]:0;F(g,0,a,256,q[k]-a,h);if(k)for(let x=0;x<256;x+=4){F(g,x,a-2,2,2,h);F(g,x+2,a-5,2,2,h);}});for(let i=0;i<12;i++){const x=hsh(i*4.7)*256|0,y=70+hsh(i*5.9)*110|0,w=60+(hsh(i*7)*80|0);for(const a of [0,-256]){F(g,x+a,y,w,3,'#c8ccca');F(g,x+a+8,y-2,w-20,2,'#d8d8d0');}}MU.himmel=R.bild(c);{const c2=mk(16,16,{willReadFrequently:true});F(X(c2),0,0,16,16,'#0c0a0c');MU.schwarz=R.bild(c2);}MU.sonne=BA.sonnenBild('#fff4dc');{const c3=mk(32,32,{willReadFrequently:true}),g3=X(c3);for(let y=0;y<32;y++)for(let x=0;x<32;x++){const q=Math.hypot(x-15.5,y-15.5)/15.5;if(q<.82||q<1&&(x+y&1))F(g3,x,y,1,1,'#7c5c38');}MU.schatt=R.bild(c3);}}
const LACHEN=[[28,-88,20],[2,-105,26],[58,-255,20],[-60,-200,18],[150,-45,22],[96,-60,12]];// was gestern war
function arena(P,o={}){const B7=Q7.bau;for(const [x,z,r] of LACHEN)B7.lache(P,x,z,r);U.boden(P,Q7.teile().ORT,{schatten:o.schatten,radius:B7.RM+4});B7.ringMalen(P,0,o.hell||.95,null,o.rund||ORT.leer);R.flaeche(P,[[-46,0,B7.GZ1-6],[46,0,B7.GZ1-6],[46,118,B7.GZ1-6],[-46,118,B7.GZ1-6]],[[0,15.9],[15.9,15.9],[15.9,0],[0,0]],MU.schwarz,{beid:1});if(P.C[2]<P.k.tz)A8.logeMalen(P,.9);}
function sonneM(P){const d=900,x=P.C[0]+LM[0]*d,y=P.C[1]+(LM[1]-.12)*d,z=P.C[2]+LM[2]*d,w=Math.atan2(LM[0],LM[2]),r=34,c=Math.cos(w)*r,s=Math.sin(w)*r;R.flaeche(P,[[x-c,y-r,z+s],[x+c,y-r,z-s],[x+c,y+r,z-s],[x-c,y+r,z+s]],[[0,31.9],[31.9,31.9],[31.9,0],[0,0]],MU.sonne,{beid:1,fest:8e8});}
let KA=[];function kameras(){const {KP}=A8;KA=[
 [Z.GEBEN,bahn([KP(0,74,120,-250,14,30,-30),KP(1.4,58,88,-190,8,46,-20),KP(Z.GEBEN,46,72,-158,5,52,-10)])],
 [Z.STEIGT,bahn([KP(Z.GEBEN,-168,58,-72,-3,46,-36),KP(Z.NIMMT,-150,60,-56,-3,50,-36),KP(5.2,-138,60,-44,-5,53,-34),KP(Z.STEIGT,-126,56,-36,-7,60,-30)])],
 [Z.FANG,null],
 [Z.URK,bahn([KP(Z.FANG,-30,60,36,-8,66,HZ),KP(Z.HAT,-28,60,32,-10,72,HZ),KP(7.3,-25,60,30,-8,58,HZ),KP(Z.URK,-16,60,24,-5,34,-46)])]];}
const KFLUG=bahn([[Z.STEIGT,{w:-1.9,e:-.5,d:32}],[6.0,{w:-1.5,e:-.5,d:22}],[Z.FANG,{w:-.9,e:-.28,d:19}]]);
function kameraA(u){if(u>=Z.STEIGT&&u<Z.FANG){const m=muenzeA(u).p,f=KFLUG(u),c=Math.cos(f.e);return {x:m[0]+Math.sin(f.w)*c*f.d,y:m[1]+Math.sin(f.e)*f.d,z:m[2]+Math.cos(f.w)*c*f.d,tx:m[0],ty:m[1],tz:m[2],brenn:.93};}for(const [bis,f] of KA)if(f&&u<bis)return f(u);return KA[KA.length-1][1](u);}
function morgen(P,u){const f=stellen(u),o=FI.o;P.c.fill(pack(14,14,18));SF.d.fill(0);SF.x=0-LM[0]*40;SF.z=-36-LM[2]*30;f.schatten(SF,LN([LM[0],LM[1]+.35,LM[2]]));o.schatten(SF,LN([LM[0],LM[1]+.35,LM[2]]));const m=muenzeA(u);
 const G=[[f.jetzt.becken,()=>f.malen(P,{licht:LM,stufen:'s10morgen',hell:.1,dicht:1.02})],[o.jetzt.becken,()=>{if(u>=Z.FANG)return;/* er stünde sonst vor der Linse */Q7.bau.mantelMalen(P,FI.ot,U.STUFEN.s10morgen,LM);o.malen(P,{licht:LM,stufen:'s10morgen',hell:.05,dicht:1.02});}]];G.sort((a,b)=>P.ort(...a[0],T0)[2]-P.ort(...b[0],[0,0,0])[2]);for(const g of G)g[1]();
 urkMalen(P,u);if(m)R.muenze(P,m.p,[Math.sin(.5)*Math.sin(m.w),Math.cos(m.w),Math.cos(.5)*Math.sin(m.w)],[1,0,.2],2.3,grau);else if(u<Z.FLUG&&u>5.3)R.muenze(P,U.plus(o.jetzt.haR,[0,3.4,0]),[0,1,.1],[1,0,0],2.3,grau);
 arena(P,{schatten:SF});U.dunst(P,{farbe:[196,204,214],ab:170,bis:760,stark:.62});morgenlicht(P);sonneM(P);U.himmel(P,MU.himmel,{});ST.malen(P);}

// ---------- Mit seinen Augen: FREEDOM, PROFIT ----------
// Das Blatt liegt mit der Schrift zu ihm; 128 Punkte der Urkunde sind 40 Einheiten breit, Oberkante bei z −40
const UE=40/128,aufBlatt=(x,y)=>[(x-64)*UE,.6,-40+y*UE],KU=()=>MU.ku??=bahn([A8.KP(Z.URK,4,92,6,1,0,-10),A8.KP(Z.STRICH,1,78,-8,0,0,-18),A8.KP(Z.PROFIT,0,75,-8,0,0,-17),A8.KP(11.2,0,74,-7,0,0,-16),A8.KP(Z.GES,0,71,-7,0,0,-16)]);
function spitze(u){// wo der Rand der Münze kratzt, k = wie fest er aufliegt
 const e=rampe(u,Z.STRICH,Z.STRICH+.42);if(u<Z.STRICH){const q=sm(rampe(u,8.2,Z.STRICH));return [mix(-10,STRICH[0][0],q),mix(150,STRICH[0][1],q),mix(9,0,q)];}if(u<Z.STRICH+.42)return [mix(STRICH[0][0],STRICH[1][0],e),mix(STRICH[0][1],STRICH[1][1],e),0];
 if(u<Z.PROFIT){const q=sm(rampe(u,Z.STRICH+.42,Z.PROFIT-.04));return [mix(STRICH[1][0],PX(0),q),mix(STRICH[1][1],80,q),Math.sin(q*PI)*8];}
 const i=(u-Z.PROFIT)/.15;if(i<6){const n=Math.floor(i),r=i-n;return [PX(n)+(r-.5)*13+Math.sin(r*TAU)*3,76+Math.sin(r*TAU*2)*9,r>.85?1.2:0];}const q=sm(rampe(u,Z.PROFIT+.95,11.5));return [mix(PX(5)+6,-30,q),mix(80,190,q),12*Math.sin(q*PI*.6)];}
function urkundeOben(P,u){P.c.fill(pack(14,14,18));const L=LN([-.5,.8,.35]),s=spitze(u),p=aufBlatt(s[0],s[1]);p[1]+=s[2]*.8;const zit=u>Z.STRICH&&u<Z.PROFIT+.9&&s[2]<.5?Math.sin(u*70)*.12:0;
 {/* die Münze steht schräg auf ihrem Rand, Zeigefinger und Daumen halten sie */const r=3.1,n=LN([.55,.35,.75]),auf=LN([-.45,.9,.05]),c=[p[0]+auf[0]*r+zit,p[1]+auf[1]*r,p[2]+auf[2]*r];R.muenze(P,c,n,auf,r,grau);
  const vor=LN([.62,-.42,-.66]),h=LN([.55,.75,.1]),g=[c[0]-vor[0]*9.3-1.2,c[1]-vor[1]*9.3+1.4,c[2]-vor[2]*9.3+1];R.hand(P,g,vor,h,4.3,TO.haut,L,{links:1,beuge:[.42,.62,.8,.95],daumen:.15,abspreiz:.1,kn:[.5,1.2,.9],spreiz:.1});const e=U.plus(g,vor,-6),el=U.plus(g,vor,-30);R.glied(P,U.plus(g,vor,1),e,2.7,3.0,TO.haut,L);R.glied(P,U.plus(g,vor,-3),U.plus(g,vor,-5),3.4,3.5,TO.leder,L,{ab:.01,bis:.99});R.glied(P,U.plus(g,vor,-11),el,3.9,5.4,TO.leinen,L);R.glied(P,e,U.plus(g,vor,-12),3.0,3.3,TO.haut,L);}
 const Y=.5;R.flaeche(P,[[-20,Y,40],[20,Y,40],[20,Y,-40],[-20,Y,-40]],[[0,255.9],[127.9,255.9],[127.9,0],[0,0]],MU.urk[urkBild(u)],{beid:1,hell:1.08});
 for(let i=0;i<70;i++){const a=hsh(i*3.1),x=(hsh(i*5.3)<.5?-1:1)*(20-hsh(i)*hsh(i*2)*5),z=-40+a*80;D.punkt(P,x,.7,z,.35+hsh(i*7)*.4,[pack(150,128,100),pack(176,150,118),pack(120,100,78)][i%3]);}
 SF.d.fill(0);U.boden(P,Q7.teile().ORT,{schatten:null,radius:Q7.bau.RM,nah:(x,z,q)=>x>20&&x<22.6&&z>-39&&z<41?q*.55|0:q});
 {/* sein Schatten liegt über der unteren Hälfte */const {w,h,c,z:zb}=P;for(let y=0,j=0;y<h;y++)for(let x=0;x<w;x++,j++){const dy=(y-h*(.80-.05*sm(rampe(u,Z.URK,Z.URK+.7))))/w,dx=(x-w*.56)/w,e=Math.max(dy<-.02?.15-Math.hypot(dx,dy+.02):Math.min(.15-Math.abs(dx),.2-dy),/* runder Kopf */dy>.12?Math.min(.38-Math.abs(dx),(dy-.12)*2-Math.max(0,Math.abs(dx)-.2)*1.2):-1);if(e>0&&zb[j]>30){const v=c[j],k=168;c[j]=0xff000000|((Math.imul(v&0xff00ff,k)>>>8)&0xff00ff)|(Math.imul(v>>>8&255,k)&0xff00);}}}
 morgenlicht(P);ST.malen(P);}

// ---------- Sein Gesicht: aus dem Freigelassenen wird der Mann aus der Auswahl ----------
const FW=160,FH=104,HERZ=[Z.H1,Z.H2,Z.H3,Z.H4,Z.KERZE],LANG=.5;let GS=null,GLINT=[96,38];
const LICHTER=[{t:[.80,.88,1.0],x:-1},{t:[1.12,1.05,.88],x:1},{t:[1.22,.84,.58],x:1},{t:[.60,.62,.92],x:-1},{t:[1.0,.72,.52],x:-1},{kerze:1,t:[1.16,.88,.56]}];
// feste Helligkeiten, an den Grenzen gerastert; die Kerze steht wie in der Auswahl rechts unten
function belichten(im,l){const d=new Uint32Array(im.data.buffer),o=new Uint32Array(d.length);for(let i=0;i<d.length;i++){const v=d[i];if((v>>>24)<120)continue;const x=i%FW,y=i/FW|0,by=U.BAY[(y&3)*4+(x&3)],roh=l.kerze?1.32-Math.hypot(x-114,(y-84)*.9)/92:.78+l.x*(x-80)/105,s=Math.max(0,Math.min(6,Math.round(roh*6+by*.8))),k=[.1,.24,.42,.6,.78,.95,1.1][s];o[i]=pack(Math.min(255,(v&255)*k*l.t[0])|0,Math.min(255,(v>>8&255)*k*l.t[1])|0,Math.min(255,(v>>16&255)*k*l.t[2])|0);}return o;}
async function gesichterBau(){const W=VG.wahl,al=VG.held.alt,jg=VG.held.jung,frisch={...jg,appearance:{...jg.appearance,beard:al.appearance.beard,style:al.appearance.style},nose:al.nose,weight:al.weight},Bl={yaw:0,blick:[0,0],mood:'calm',sink:0},mach=(g,o)=>W.gesicht(mk(FW,FH,{willReadFrequently:true}),g,{...Bl,...o},6).getContext('2d').getImageData(0,0,FW,FH);
 const L=[[frisch,{haut:0,narbe:.6}],[frisch,{haut:.45,narbe:1}],[W.person(false,{grau:false}),{haut:.8,narbe:1}],[W.person(false),{haut:1,narbe:1,grau:.4}],[W.person(false),{haut:1,narbe:1,grau:1}],[W.person(false),{haut:1,narbe:1,grau:1}]];GS={lit:[],mund:[],cv:mk(FW,FH),im:null};
 for(const [i,[g,o]] of L.entries()){GS.lit.push(belichten(mach(g,o),LICHTER[i]));await VG.luft();}for(const m of ['smirk','grin']){GS.mund.push(belichten(mach(W.person(false),{haut:1,narbe:1,grau:1,mood:m}),LICHTER[5]));await VG.luft();}
 /* der helle Punkt im Auge: dort fährt die Kamera hinein */{const q=new Uint32Array(mach(W.person(false),{haut:1,narbe:1,grau:1}).data.buffer);for(let i=0;i<q.length;i++)if(i%FW>80&&(q[i]&0xffffff)===0xcfeff5){GLINT=[i%FW+.5,(i/FW|0)+.5];break;}}
 GS.im=GS.cv.getContext('2d').createImageData(FW,FH);GS.wann=[0,1,2,3,4].map(j=>{const w=new Float32Array(FW*FH);for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){const n=hsh(x*1.7+y*57.3+j*11);w[y*FW+x]=j===3?cl(.75*(1-y/70)+n*.3):j===2?cl(.8*(1-Math.abs(y-52)/60)+n*.22):n;}return w;});}
// Hintergründe in den groben Punkten des Gesichts: dieselben Ränge viermal, zuletzt das Zimmer
function hintergrundBau(){const h=VG.hoch(),k={x:4,y:62,z:-6,tx:0,ty:74,tz:-300,brenn:.93},P=BI.nimm(k);P.k=k;MU.hgFuer=B.W+'x'+B.H;const w=Math.round(P.w/2),hh=Math.round(P.h/2);MU.hg=[0,1,2,3].map(i=>{P.z.fill(1e9);P.c.fill(pack(14,14,18));const O7=Q7.teile().ORT;arena(P,{rund:i?i===2?O7.steh:O7.sitz:ORT.leer});if(!i){U.dunst(P,{farbe:[196,204,214],ab:170,bis:760,stark:.62});morgenlicht(P);}U.himmel(P,i?O7.himmel:MU.himmel,{});
   const t=[[1,1,1],[1.08,1.02,.9],[1.12,.62,.42],[.22,.24,.44]][i],c=P.c;for(let j=0;j<c.length;j++){const v=c[j];c[j]=pack(Math.min(255,(v&255)*t[0])|0,Math.min(255,(v>>8&255)*t[1])|0,Math.min(255,(v>>16&255)*t[2])|0);}
   const a=mk(w,hh,{willReadFrequently:true}),g=X(a);g.imageSmoothingEnabled=true;P.g.putImageData(P.im,0,0);g.drawImage(P.cv,0,0,w,hh);return new Uint32Array(g.getImageData(0,0,w,hh).data.buffer.slice(0));});
 {const a=mk(w,hh,{willReadFrequently:true}),g=X(a),z=VG.wahl.zimmerBild();g.imageSmoothingEnabled=false;g.drawImage(z,0,0,w,hh);const d=new Uint32Array(g.getImageData(0,0,w,hh).data.buffer.slice(0)),kx=w*(h?.86:.66),ky=hh*(h?.56:.8);for(let i=0;i<d.length;i++){const x=i%w,y=i/w|0,q=1.15-Math.hypot(x-kx,y-ky)/(h?w*1.25:hh*1.1),s=Math.max(0,Math.min(5,Math.round(q*5+U.BAY[(y&3)*4+(x&3)]*.8))),m=[.12,.3,.6,1.0,1.5,2.0][s],v=d[i];d[i]=pack(Math.min(255,(v&255)*m)|0,Math.min(255,(v>>8&255)*m*.92)|0,Math.min(255,(v>>16&255)*m*.8)|0);}MU.hg.push(d);}
 MU.hgC=mk(w,hh);MU.hgI=MU.hgC.getContext('2d').createImageData(w,hh);}
function gesicht(u){if(MU.hgFuer!==B.W+'x'+B.H)hintergrundBau();const {W,H}=B,h=VG.hoch();let i=-1;while(i<4&&u>=HERZ[i+1])i++;const k=i<0?1:sm(rampe(u,HERZ[i],HERZ[i]+LANG)),a=Math.max(0,i),b=i+1;
 {const O=new Uint32Array(GS.im.data.buffer),A=GS.lit[a],C=u>=Z.GRINS?GS.mund[u<Z.GRINS+.22?0:1]:GS.lit[Math.min(5,b)],w=GS.wann[a];if(i<0||k>=1)O.set(i<0?GS.lit[0]:C);else for(let j=0;j<O.length;j++)O[j]=w[j]<k?C[j]:A[j];GS.cv.getContext('2d').putImageData(GS.im,0,0);}
 {const n=MU.hg.length-1,z=q=>q>=5?n:Math.min(3,q),q0=z(a),q1=z(b),O=new Uint32Array(MU.hgI.data.buffer),A=MU.hg[q0],C=MU.hg[i<0?0:q1],w=MU.hgC.width;if(i<0||k>=1)O.set(C);else for(let j=0;j<O.length;j++){const x=j%w,y=j/w|0;O[j]=(U.BAY[(y&3)*4+(x&3)]+.47)<k?C[j]:A[j];}MU.hgC.getContext('2d').putImageData(MU.hgI,0,0);}
 const e=rampe(u,Z.AUGE,Z.MARKT-.02),zug=mix(1,1.14,sm(rampe(u,Z.GES,Z.AUGE)))*Math.exp(5.2*Math.pow(e,2.1)),fo=sm(rampe(u,Z.AUGE,Z.AUGE+.62)),s=(h?Math.min(W/84,H*.5/92):Math.min(H/98,W*.5/92))*zug,fx=mix(80,GLINT[0],fo),fy=mix(51,GLINT[1],fo),x0=W*.5-fx*s,y0=(h?H*mix(.42,.5,fo):H*.5)-fy*s,wip=e>0?0:Math.round(Math.sin(u*1.7)*.5)*s*0;
 VG.flach();{const q=1+(zug-1)*.35;G.drawImage(MU.hgC,W/2-W/2*q,H/2-H/2*q,W*q,H*q);}G.drawImage(GS.cv,Math.round(x0),Math.round(y0+wip),Math.round(FW*s),Math.round(FH*s));
 /* darunter wird es in Stufen dunkel, nur der Kopf zählt */for(let j=0;j<6;j++){const y=Math.round(y0+(76+j*4)*s);if(y<H){G.globalAlpha=[.18,.3,.42,.6,.8,1][j];F(G,0,y,W,j<5?Math.ceil(4*s):H-y,'#08060a');}}VG.flach();
 if(u>=Z.KERZE&&e<.5){const kx=x0+(h?107:113)*s,ky=y0+(h?100:97)*s;VG.wahl.kerze(kx,ky,s*.8,u,sm(rampe(u,Z.KERZE,Z.KERZE+.12)),Math.sin(u*1.3)*.15);}
 if(u<Z.GES+.12)VG.ton2('#070506',1-Math.floor(rampe(u,Z.GES,Z.GES+.12)*3)/3);const bl=rampe(u,Z.MARKT-.28,Z.MARKT-.02);if(bl>0)VG.ton2('#fff6dc',Math.floor(bl*5)/5);VG.rand(.5*(1-e),true,BI.w||180);}

// ---------- Markt ----------
const KL={x:7,z:172,dreh:PI+.22},HL=[-5,18.5,150];let NEU=null;
const KRZ=bahn([[5.2,{w:-.3,r:142,h:40,z:45}],[6.4,{w:-.06,r:130,h:47,z:48}],[7.6,{w:.5,r:104,h:56,z:62}],[8.9,{w:.92,r:92,h:62,z:68}],[9.6,{w:1.0,r:96,h:62,z:66}]]);
const kreis=t=>{const k=KRZ(t);return {x:8+Math.sin(k.w)*k.r,y:k.h,z:2+Math.cos(k.w)*k.r,tx:8,ty:k.z,tz:2,brenn:.93};},mische=(a,b,k)=>{const o={brenn:.93};for(const q of ['x','y','z','tx','ty','tz'])o[q]=mix(a[q],b[q],k);return o;};
const winkel=c=>[Math.atan2(c.x-c.tx,c.z-c.tz),Math.atan2(c.y-c.ty,Math.hypot(c.x-c.tx,c.z-c.tz))];
function schwenk(a,b,k){const [w0,n0]=winkel(a),[w1,n1]=winkel(b),d=w1-w0,w=w0+Math.atan2(Math.sin(d),Math.cos(d))*k,n=mix(n0,n1,k),x=mix(a.x,b.x,k),y=mix(a.y,b.y,k),z=mix(a.z,b.z,k),c=Math.cos(n)*100;return {x,y,z,tx:x-Math.sin(w)*c,ty:y-Math.sin(n)*100,tz:z-Math.cos(w)*c,brenn:.93};}
const q6=(t,x,y,z,tx,ty,tz)=>[t,{x,y,z,tx,ty,tz,brenn:.93}];
const WEGM=bahn([q6(27.2,-26,32,180,-98,15,78),q6(28.4,-31,33,172,-101,18,78),q6(29.7,-44,34,152,-105,24,76),q6(Z.HINTER,-42,35,156,-102,23,78),q6(31.3,-26,58,280,6,42,110),q6(Z.VORN,-20,54,268,9,43,110)]),
 WEGV=bahn([[Z.VORN,{x:44,y:88,z:-92,tx:9,ty:38,tz:172,brenn:1.2}],[Z.HAND,{x:38,y:84,z:-78,tx:9,ty:38,tz:172,brenn:1.36}]]),WEGH=bahn([q6(Z.HAND,-11,30,184,-7.4,23,150),q6(34.9,-9.6,28.6,178,-7,23.4,150),q6(36,-9.6,28.6,178,-7,23.4,150)]);
const muenzeM=u=>{if(u<Z.SCHNIPP)return null;const t=u-Z.SCHNIPP,L=1.45,h=1-(1-t/L)**2;return {p:[mix(-4.2,8,h),24.2+h*330,mix(145,120,h)],w:t*15.5};},FLUG=bahn([[Z.SCHNIPP,{w:-.26,e:.2,d:40}],[Z.SCHNIPP+.3,{w:-.1,e:-.2,d:32}],[Z.SCHWARZ,{w:.5,e:-.75,d:24}],[37,{w:.5,e:-.75,d:24}]]);
function kameraM(u){const t=u-Z.MARKT;if(VG.RUHIG&&u<Z.MAUL)return t<1.2?K.fahrt(1.9):t<4.5?K.fahrt(2.9):kreis(6.4);if(u<26.75)return t<5.2?K.fahrt(t):mische(K.fahrt(Math.min(6.2,t)),kreis(t),sm(rampe(t,5.2,6.6)));if(u<27.35)return schwenk(kreis(t),WEGM(27.35),sm(rampe(u,26.75,27.35)));if(u<Z.VORN)return WEGM(VG.RUHIG?(u<Z.HINTER?28.4:Z.VORN):u);if(u<Z.HAND)return WEGV(u);if(u<Z.SCHNIPP)return WEGH(u);
 const m=muenzeM(u),f=FLUG(u),c=Math.cos(f.e);return mische(WEGH(u),{x:m.p[0]+Math.sin(f.w)*c*f.d,y:m.p[1]+Math.sin(f.e)*f.d,z:m.p[2]+Math.cos(f.w)*c*f.d,tx:m.p[0],ty:m.p[1],tz:m.p[2]},VG.RUHIG?1:sm(rampe(u,Z.SCHNIPP,Z.SCHNIPP+.17)));}
const pw=(v,n)=>v>0?Math.pow(v,n):0;
function draussen(a,b,c,o){const L=K.LICHT,s=pw(a*L[0]+b*L[1]+c*L[2],40)*1.9;if(b>0){const k=Math.min(1,b*1.6);o[0]=mix(1.05,.66,k)+s;o[1]=mix(.98,.78,k)+s;o[2]=mix(.84,.84,k)+s*.9;if(b<.16)for(let i=0;i<3;i++)o[i]*=.6;}else{const k=1+b*.35;o[0]=.72*k+s;o[1]=.61*k+s;o[2]=.46*k+s;}}
// Der Käufer: er selbst, vierzig, einarmig
function lanistaStellen(u){const W=FI.l,c=Math.sin(u*1.9),nah=u>=Z.HAND,heb=sm(rampe(u,30.9,31.7)),vor=u>=Z.VORN&&u<Z.HAND,p=W0.l(u);p.kn+=vor?mix(.05,-.1,sm(rampe(u,32.6,33.4))):0;void c;
 W.stelle(p);const s=W.jetzt.schR,w=Math.sin(u*2.2)*.5;p.hRx=s[0]-Math.cos(KL.dreh)*-5+w*3;p.hRy=s[1]-27;p.hRz=s[2]+w*4;const sl=W.jetzt.schL,ri=[Math.sin(KL.dreh),0,Math.cos(KL.dreh)],z=[sl[0]+ri[0]*17+7,sl[1]+4,sl[2]+ri[2]*17],n=[sl[0]+3,sl[1]-26,sl[2]-4],h=n.map((v,i)=>mix(v,z[i],heb));p.hLx=h[0];p.hLy=h[1];p.hLz=h[2];void nah;W.stelle(p);return W;}
// Seine Hand aus der Nähe: links, keine Ringe, ein Lederriemen
function handMalen(P,u){const S=Z.SCHNIPP,d=u<S-.16?0:u<S?-.18*sm(rampe(u,S-.16,S-.02)):mix(-.18,1,cl((u-S)/.055)),nach=u>S?sm(rampe(u,S,S+.09))*(1-sm(rampe(u,S+.15,S+.7))):0,L=K.LICHT,y0=nach*2.2-(u<S?.5*sm(rampe(u,S-.2,S-.03)):0)+Math.sin(u*2.1)*.12,p=[HL[0]-1.2,HL[1]+y0-1.8,HL[2]+4],vor=[-.72,.12+nach*.25,-.7],q=R.hand(P,p,vor,[.1,1,.05],2.9,TO.haut,L,{links:1,beuge:[1,1,1,1],daumen:d,kn:[.42,1.95,1.6],spreiz:0});
 const e=[p[0]+1.8,p[1]-.6,p[2]+3.6],el=[p[0]+6.4,p[1]-6,p[2]+15],sc=[8,24,172];R.glied(P,p,e,1.5,1.8,TO.haut,L);R.glied(P,e,[p[0]+3.2,p[1]-2,p[2]+7],1.9,2.3,TO.haut,L);R.glied(P,[p[0]+1.9,p[1]-.6,p[2]+3.4],[p[0]+2.4,p[1]-1,p[2]+4.8],2.5,2.6,TO.leder,L,{ab:.01,bis:.99});R.glied(P,[p[0]+3.1,p[1]-1.9,p[2]+6.6],[p[0]+3.5,p[1]-2.3,p[2]+7.6],3.0,3.1,TO.borte,L,{ab:.01,bis:.99,glanz:1});R.glied(P,[p[0]+3.4,p[1]-2.2,p[2]+7.4],el,2.9,4.2,TO.stoff,L);R.glied(P,el,sc,4.2,4.6,TO.stoff,L);
 if(u<S){const a=q.daumen;R.muenze(P,[a[0]-.1,a[1]+.95,a[2]+.3],[-.05,1,.22],[0,.2,-1],2.5,draussen);}}
const puffer=()=>{const h=VG.hoch();P2.groesse(h?180:Math.round(180*B.W/B.H),h?Math.round(180*B.H/B.W):180);};
const zeigen=()=>{VG.flach();const s=VG.RUHIG?0:B.wackel;P2.fertig(G,Math.round(VG.rnd(-1,1)*s*5),Math.round(VG.rnd(-1,1)*s*5),B.W,B.H);};
function marktSzene(P,u){const k0=kameraM(u),qe=VG.hoch()?0:sm(rampe(u,27,27.5))*(1-sm(rampe(u,30.3,30.8))),k=qe>0?{...k0,brenn:mix(k0.brenn,1.03,qe),ty:k0.ty-3*qe}:k0,m=muenzeM(u),nah=u>=Z.HAND&&u<Z.SCHNIPP+.8,da=u>=Z.HINTER+.1&&u<Z.SCHNIPP+.6;P.k=k;
 K.malen(P,k,{nahfrei:u>26.9&&u<30.7?52:0,schildDreh:PI*sm(rampe(u,Z.SOLD,Z.SOLD+.24)),schildRuck:Math.sin(rampe(u,Z.SOLD+.02,Z.SOLD+.5)*PI)*3,maul:{tafel:MU.maul,...(window.VGESEL?.auftritt10(u)||{verkauft:true})},junge:u<Z.SCHNIPP+.5,
  vor:Q=>{if(m)R.muenze(Q,m.p,[-Math.sin(.4)*Math.sin(m.w),Math.cos(m.w),Math.cos(.4)*Math.sin(m.w)],[1,0,.2],2.5+sm(rampe(u,Z.SCHNIPP+.2,Z.SCHWARZ))*1.2,draussen);if(!da)return;const W=lanistaStellen(u);/* Schatten auf dem Pflaster, sonst schwebt er */{const y=K.BODEN+.5,x=KL.x-9,z=KL.z-6;R.flaeche(Q,[[x-24,y,z+17],[x+24,y,z+17],[x+24,y,z-17],[x-24,y,z-17]],[[0,31.9],[31.9,31.9],[31.9,0],[0,0]],MU.schatt,{beid:1});}/* Puppe und Mantel rechnen mit Boden bei 0, das Pflaster liegt tiefer: verschobene Ansicht */const Q0=Q;const sx=nah?10:0;/* in der Nahaufnahme steht er etwas weiter rechts, sonst verdeckt er den eigenen Arm */Q=Q0.versetzt({x:sx,y:K.BODEN});Q.C=[Q0.C[0]-sx,Q0.C[1]-K.BODEN,Q0.C[2]];FI.lt.malen(Q,{licht:K.LICHT,grund:[.6,.56,.58],sonneLicht:[.6,.53,.42],saum:[255,226,170]});W.malen(Q,{licht:K.LICHT,stufen:'s10markt',hell:u>=Z.VORN&&u<Z.HAND?1.5:.1,dicht:1.02,ohne:nah?MU.ohneL:null});if(nah)handMalen(Q0,u);else if(u>31.4&&!m)R.muenze(Q,U.plus(W.jetzt.haL,[0,4.2,0]),[0,.8,-.6],[1,0,0],2.6,draussen);}});}
function markt(u){puffer();marktSzene(P2,u);const C=P2.C;for(let i=0;i<44;i++){const w=hsh(i)*TAU+K.T*.05,r=16+hsh(i*3)*90,y=C[1]-40+((hsh(i*7)*90+K.T*(3+hsh(i*5)*5))%90);D.punkt(P2,C[0]+Math.sin(w)*r,y,C[2]+Math.cos(w)*r,.42,0xffbfe6fb,.4);}
 zeigen();K.sonne(P2,u<Z.MARKT+2?1:.85);if(u<Z.MARKT+1)VG.ton2('#fff6dc',1-sm(rampe(u,Z.MARKT,Z.MARKT+.7)));const n=Math.floor(rampe(u,Z.SCHNIPP+.45,Z.SCHWARZ)*5.99)/5;if(n>0)VG.ton2('#070506',n*.85);VG.rand(.42,true,P2.w);}

// ---------- Titel ----------
let WARM=0,HELL=1,STREIF=-9;
function studio(a,b,c,o){const s=pw(-.58*a+.5*b+.64*c,7)*1.25+pw(.93*a+.16*b-.33*c,9)*1.1+pw(-.97*a-.1*b-.2*c,14)*.7+pw(b,5)*.18+.05,st=Math.max(0,1-Math.abs(a*.8+b*.6-STREIF)*3.2)*1.5,w=WARM*mix(.34,.55+.5*pw(c,2),sm((b+.25)/.4));o[0]=(s+w*1.06+st)*HELL;o[1]=(s*1.02+w*.88+st)*HELL;o[2]=(s*1.1+w*.6+st*.85)*HELL;}
// Drehung: ganze Umdrehungen bis zum Schlag, dann steht sie; beim letzten Schlag eine halbe weiter auf den Schädel
const DREH=bahn([[Z.SCHWARZ,{w:-TAU*3.25}],[36.3,{w:-TAU*1.7}],[36.8,{w:-TAU*.62}],[Z.TITEL,{w:0}],[40,{w:0}]]),FERN=bahn([[Z.SCHWARZ,{d:230}],[36.3,{d:130}],[36.9,{d:60}],[Z.TITEL,{d:47}],[39,{d:46}],[Z.KEHR,{d:44}],[ENDE,{d:43.5}]]);
function titelBild(u){puffer();P2.c.fill(0xff000000|0x050607);P2.z.fill(1e9);const t=u-Z.TITEL,nach=t>0?Math.sin(t*11)*Math.exp(-t*3.6)*.2:0,kehr=sm(rampe(u,Z.KEHR-.13,Z.KEHR+.03)),w=(VG.RUHIG?0:DREH(u).w)+nach+PI*kehr+(kehr>=1?Math.sin((u-Z.KEHR-.03)*13)*Math.exp(-(u-Z.KEHR)*5)*.14:0)+(t>.6&&kehr<=0?Math.sin(t*.9)*.05:0),n=FERN(u).d*(VG.hoch()?1:.6);P2.frei({x:0,y:0,z:n,tx:0,ty:0,tz:0,brenn:.93});
 WARM=.72+.4*sm(rampe(u,Z.TITEL-.1,Z.TITEL+.05))*(1-.35*sm(rampe(u,Z.TITEL+.2,Z.TITEL+1.4)));HELL=1+.9*Math.exp(-Math.max(0,t)*5)*(t>0?1:0);STREIF=u>Z.GLANZ-.1&&u<Z.GLANZ+1?mix(-1.6,1.6,rampe(u,Z.GLANZ-.1,Z.GLANZ+.8)):-9;const nk=Math.sin(u*.8)*.05*(t<0?1:.6),da=u>36.55;/* die neue Prägung kommt, während sie auf der Kante steht */
 R.muenze(P2,[0,0,0],[Math.sin(w),nk,Math.cos(w)],[0,1,-nk],10,studio,da?{praegung:TITEL}:{});
 for(let i=0;i<46;i++){const y=((hsh(i*7)*60+u*(1+hsh(i)*2.2))%60)-30,x=(hsh(i*3)-.5)*40+Math.sin(u*.6+i)*1.6,z=-6-hsh(i*11)*20,s=pw(1-Math.abs(x+y*.7+6)/22,2);if(s>.05)D.punkt(P2,x,y,z,.16,D.pack(230,215,180),s*.6);}
 /* Funken und Staub, die der Schlag vom Rand wirft */for(const [s,k] of [[Z.TITEL,1],[Z.KEHR,.8]]){const e=u-s;if(e>0&&e<.9)for(let i=0;i<70;i++){const l=.35+hsh(i*3)*.55;if(e>l)continue;const a=hsh(i*5.1)*TAU,r=10.2+e*(9+hsh(i*7)*26)*k*(1-e*.4);D.punkt(P2,Math.cos(a)*r,Math.sin(a)*r-e*e*9,hsh(i)*2,.2+hsh(i*2)*.35*(1-e/l),[pack(255,244,206),pack(236,190,110),pack(170,116,60)][i%3]);}}
 zeigen();if(t>-.02&&t<.16)VG.ton2('#fff2d8',.5*(1-Math.floor(rampe(t,0,.16)*4)/4));const aus=Math.floor(rampe(u,Z.AUS-.12,Z.AUS+.1)*4.99)/4;if(aus>0)VG.ton2('#050607',aus);VG.rand(.45,true,P2.w);}

// ---------- Ablauf ----------
const e1=(k,t,ab,f)=>VG.einmal(k,t,ab,f);let ALT=0;
function bild(u){if(u<Z.GES){const k=u<Z.URK?kameraA(u):KU()(u),P=BI.nimm(k);P.k=k;u<Z.URK?morgen(P,u):urkundeOben(P,u);const s=VG.RUHIG?0:B.wackel;BI.zeig(VG.rnd(-9,9)*s,VG.rnd(-9,9)*s);const n=u<.9?1-Math.floor(rampe(u,.1,.9)*5)/5:u>Z.GES-.1?.5:0;if(n>0)VG.ton2('#070506',n);VG.rand(.4,true,BI.w);}else if(u<Z.MARKT)gesicht(u);else if(u<Z.SCHWARZ)markt(u);else titelBild(u);}
function tuchUhr(u,dt){const d=Math.max(1e-4,dt);if(u<Z.URK){const m=FI.o.M[1];FI.ot.quer=[m[0],m[6]];if(ALT!==1){FI.ot.haengen();for(let j=0;j<20;j++)FI.ot.schritt(1/60,[30,-100,40]);ALT=1;}FI.ot.schritt(d,[60,-110,70]);}
 else if(u>=Z.HINTER&&u<Z.SCHWARZ){const W=lanistaStellen(u),m=W.M[1];FI.lt.quer=[m[0],m[6]];if(ALT!==2){FI.lt.haengen();for(let j=0;j<30;j++)FI.lt.schritt(1/60,[0,-90,30]);ALT=2;}FI.lt.schritt(d,[20+26*Math.sin(u*1.3),-90,40+30*Math.sin(u*.9)]);}}
function ruecksetzen(){ALT=0;MU.los=null;ST.leer();K.hinstellen(NEU);K.spruch(3,['NEW','OWNER','SAME','KNIFE'],'#8f241c','#f6ecd2');K.spruch(2,['STILL','DYING?','STILL','SHROUDS'],'#f4ead0','#143a44');}
Object.assign(VG.EIGEN,{
 // Metall kratzt über Pergament
 kratz10(A,z,t,v){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=VG.rauschen(A,.6);f.type='bandpass';f.Q.value=3;f.frequency.setValueAtTime(2300,t);f.frequency.linearRampToValueAtTime(3600,t+.4);g.gain.setValueAtTime(0,t);for(let i=0;i<9;i++)g.gain.linearRampToValueAtTime(v*(i&1?2.2:1.1),t+.02+i*.045);g.gain.linearRampToValueAtTime(0,t+.46);s.connect(f);f.connect(g);g.connect(z);s.start(t);},
 // ein Buchstabe
 ritz10(A,z,t,v){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=VG.rauschen(A,.2);f.type='bandpass';f.Q.value=3;f.frequency.value=2700;g.gain.setValueAtTime(v*2,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);s.connect(f);f.connect(g);g.connect(z);s.start(t);},
 // große Münze schlägt auf: tiefer Schlag und langer Klang
 schlag10(A,z,t,v){VG.EIGEN.stampf(A,z,t,v*1.3);for(const [f,d,a] of [[523,2.6,.3],[1046,2.2,.24],[1661,1.7,.18],[2637,1.1,.1]]){const o=A.createOscillator(),g=A.createGain();o.frequency.value=f;g.gain.setValueAtTime(a*v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(z);o.start(t);o.stop(t+d+.02);}}});
const SATZ=[[8.1,'You did not win your freedom to become a better man.',4.2],[12.55,'You won it to stand on the right side of the whip.',4.1],[19.3,'Buy gladiators. Send them into the arena. Collect the gold.',5.7],[25.3,'And if ten thousand poor bastards have to die for it … oh well.',5.5],[30.95,'This time, you are the one selling the tickets.',3.6]];
let BAU=null;const vorab=()=>BAU??=(async()=>{await VG.skript('vorgeschichte-08.js');await VG.seqs['08'].vorab();/* der Markt braucht die Bausteine daraus */await VG.skript('vorgeschichte-markt.js');D=window.VGDREH;R=window.VGRAUM;U=window.VGPUPPE;BA=window.VGPREIS.bau;Q7=window.VG7;A8=window.VG8.bau;K=window.VGMARKT;BI=U.bild();SF=U.schattenFeld(240,2);P2=D.Puffer();const l=VG.luft;
 U.STUFEN.s10morgen=[[.46,.47,.52],[.58,.59,.63],[.72,.73,.75],[.87,.87,.87],[1.02,1.01,.98],[1.16,1.14,1.08]];U.STUFEN.s10markt=[[.46,.42,.5],[.6,.55,.58],[.76,.69,.66],[.94,.86,.76],[1.1,1.02,.88],[1.24,1.16,1.0]];
 ST=U.staubfeld({korn:[pack(150,142,132),pack(124,116,108),pack(178,170,158)],ballen:[pack(158,152,144),pack(120,114,108),pack(182,176,166)],rot:[pack(150,40,28),pack(110,24,20),pack(180,60,40)]});
 Object.assign(TO,Q7.bau.TO);for(const [n,f,m] of [['leder','#5a3a24',7],['leinen','#c8b896',8],['stoff','#46604e',8]])TO[n]=R.toene(f,m,.2);await l();ORT.leer=Q7.bau.rang(false,true);await l();himmelBau();urkundeBau();await l();await K.bauen();{const e=K.esel();if(VG.TEST)await e;}TITEL=await R.titelVorab();})();
// Der neue Achtzehnjährige: niemand Bekanntes, sieht dem alten Jungen absichtlich nicht ähnlich
function neuerJunge(){const M=window.MG,h=VG.held.jung.appearance.skin,i=M.skinPalette.findIndex(s=>s[0]!==h&&Math.abs(VG.rgb(s[0])[0]-VG.rgb(h)[0])>24),[skin,shade]=M.skinPalette[i<0?0:i];return VG.mensch({look:{skin,shade,hair:M.hairPalette.find(q=>q!==VG.held.jung.appearance.hair)||'#2a1c14',style:VG.held.jung.appearance.style===1?3:1,beard:0,faceSeed:'vg-neu-3'},height:178,weight:66});}
VG.sequenz({id:'10',laden:['vorgeschichte-08.js'],klang:['step','crowd','laugh2','hitBlunt','cheer1','breath','jubel3'],saetze:SATZ.map(s=>s[1]),vorab,
 async bauen(){await vorab();const l=VG.luft,s7=VG.seqs['07'];if(!Q7.teile().FI.o)await s7.bauen();TO.haut=R.toene(VG.held.alt.appearance.skin,9,.2);FI.o=Q7.teile().FI.o;FI.ot=U.umhang(FI.o,33);
  const al=VG.held.alt,frei={...VG.held.jung,appearance:{...VG.held.jung.appearance,beard:al.appearance.beard,style:al.appearance.style},weight:al.weight,equipment:VG.leer(),enemyGear:VG.leer(),scars:[]};if(al.nose)frei.nose={...al.nose};
  FI.f=U.puppe(frei,{stufe:10,saat:11,farbe:kleid('frei'),ohneWaffe:true});aermel(FI.f);await l();FI.l=U.puppe({...al,equipment:VG.leer(),enemyGear:VG.leer(),scars:[]},{stufe:6,saat:12,farbe:kleid('lanista'),ohneWaffe:true});aermel(FI.l);await l();
  const W=FI.l,y=0,ri=[Math.cos(KL.dreh),-Math.sin(KL.dreh)];W0.l=U.spur(W,[[30,{x:KL.x,y:y+W.HY-1,z:KL.z,dreh:KL.dreh,nei:.02,b:[.03,0,0],k:[-.08,0,0],hL:[-8,-26,5],hR:[7,-25,2],fL:[KL.x-ri[0]*9,y,KL.z-ri[1]*9,true],fR:[KL.x+ri[0]*9,y,KL.z+ri[1]*9,true],fn:[0,0]}],[33,{b:[.01,0,.05],k:[-.14,0,0]}],[36,{}]]);W.stelle(W0.l(31));FI.lt=U.umhang(W,38);MU.ohneL=U.menge('oaL','uaL');MU.maul=K.preisBrett('SOLD 80');
  choreo();kameras();await l();await gesichterBau();hintergrundBau();await l();const alt=K.junge;NEU=K.aufs(neuerJunge());NEU.f.haltung({m:{x:10,y:-29},o:{x:4,y:-28}});if(alt)K.hinstellen(alt);await l();},
 szenen:[{id:'forty',len:ENDE,an(){ruecksetzen();VG.raumLaut('menge',0,.1);VG.raumLaut('knistern',0,.1);VG.raumLaut('wind',.42,.6);},
  schritt(u,dt){if(u<Z.URK)stellen(u);tuchUhr(u,dt);ST.uhr(dt);if(u>=Z.MARKT-.2&&u<Z.SCHWARZ){K.schritt(dt);K.haendler.pose=u>22.5&&u<24.3?'ruf':u>24.3&&u<25.6?'zeig':u>30?'muenz':'ruhe';for(const q of K.leute)q.huepf=u>Z.SOLD&&u<29?sm(rampe(u,Z.SOLD,Z.SOLD+.2))*(1-sm(rampe(u,25.6,26.4)))*(q.ph%3<1.4?1:0):0;for(const b of K.bieter)b.soll=0;}
   for(const [i,[t,s,d]] of SATZ.entries())e1('satz'+i,u,t,()=>VG.sag(s,d));
   // --- Morgen
   for(let j=0,t=.1;t<2.8;t+=.56,j++)e1('st'+j,u,t,()=>{VG.spiel('step',.3+j*.06);const f=j&1?FI.o.jetzt.fuL:FI.o.jetzt.fuR;ST.wirf(f[0],f[2],6,.5);});e1('hauch',u,.8,()=>VG.eigen('hauch',.25));e1('rolle',u,3.2,()=>VG.eigen('rolle7',.6));e1('nimmt',u,Z.NIMMT,()=>VG.eigen('tuch',.4));
   e1('klimp',u,5.05,()=>VG.eigen('muenze',.14));e1('schn',u,Z.FLUG,()=>{VG.eigen('muenze',.6);VG.eigen('wirbel',.9,.04);});e1('los',u,6.7,()=>VG.eigen('tuch',.5));e1('hat',u,Z.HAT,()=>{VG.eigen('stampf',.5);VG.eigen('muenze',.22);VG.spiel('hitBlunt',.35,0,1.5);B.wackel=.3;});e1('liegt',u,7.72,()=>VG.eigen('sand',.35));
   // --- Urkunde
   e1('strich',u,Z.STRICH,()=>{VG.eigen('kratz10',.9);B.wackel=.15;});for(let i=0;i<6;i++)e1('p'+i,u,Z.PROFIT+i*.15,()=>{VG.eigen('ritz10',.8);});
   // --- Gesicht
   HERZ.forEach((t,i)=>{e1('h'+i,u,t-.02,()=>VG.eigen('herz',i<4?.9:.6));e1('hr'+i,u,t-.5,()=>VG.eigen('rueck',.12+.03*i,-.0));});e1('ernst',u,Z.H1,()=>VG.raumLaut('menge',.12,.5));e1('nacht',u,Z.H4,()=>{VG.raumLaut('menge',0,.4);VG.raumLaut('wind',.05,.5);});e1('kerze',u,Z.KERZE,()=>{VG.eigen('zuend7',.7);VG.raumLaut('knistern',.45,.2);});e1('grins',u,Z.GRINS+.2,()=>VG.eigen('tick',.6));
   e1('auge',u,Z.AUGE+.15,()=>{VG.eigen('grollen',.4);VG.raumLaut('knistern',0,.4);});e1('blitz',u,Z.MARKT-.5,()=>{VG.eigen('muenze',.4,.4);VG.raumLaut('menge',.8,.4);VG.raumLaut('wind',.42,.3);});
   // --- Markt
   e1('volk',u,Z.MARKT+.3,()=>VG.spiel('crowd',.5));for(const [i,a] of [3.2,3.72,4.16,4.62,5.0].entries())e1('t'+i,u,Z.MARKT+a-.1,()=>VG.eigen('tuch',.5));e1('w',u,Z.MARKT+4.6,()=>VG.raumLaut('wind',.05,.5));e1('sold',u,Z.SOLD+.1,()=>{VG.spiel('hitBlunt',.9);VG.spiel('cheer1',.5,.1);VG.spiel('laugh2',.35,.5);B.wackel=.35;});
   e1('still',u,29.2,()=>VG.raumLaut('menge',.3,.15));e1('zwi',u,Z.ZWINK+.04,()=>VG.eigen('tick',.6));e1('su1',u,27.1,()=>VG.eigen('summ',.09));e1('su2',u,27.95,()=>VG.eigen('summ',.09));e1('schnapp',u,28.82,()=>VG.eigen('schnapp',.5));e1('iah',u,30.02,()=>VG.eigen('iah',.38));e1('laut',u,Z.HINTER+.2,()=>VG.raumLaut('menge',.6,.3));e1('kl2',u,31.5,()=>VG.eigen('muenze',.16));e1('ruh2',u,33.9,()=>VG.raumLaut('menge',.15,.25));
   // --- Einsatz
   e1('lied',u,M0,()=>VG.liedStart(185.6,.02));e1('schnipp',u,Z.SCHNIPP,()=>{VG.eigen('muenze',.8);VG.eigen('wirbel',1,.05);VG.raumLaut('menge',0,.5);B.wackel=.3;});e1('wirb',u,35.9,()=>VG.eigen('wirbel',.7));
   e1('titel',u,Z.TITEL,()=>{VG.eigen('schlag10',1.1);B.wackel=1.1;});e1('glanz',u,Z.GLANZ,()=>VG.eigen('surren',1));e1('kehr',u,Z.KEHR,()=>{VG.eigen('schlag10',.9);B.wackel=.9;});e1('aus',u,Z.AUS,()=>{VG.raumLaut('wind',0,.2);VG.liedLaut(0,.4);});
  },malen:bild}]});
window.VG10={Z,ENDE,SCHNITT,SATZ,kamera:u=>u<Z.URK?kameraA(u):u<Z.GES?KU()(u):u<Z.MARKT?null:u<Z.SCHWARZ?kameraM(u):null,stellen,lanistaStellen,muenzeA,urkBild,teile:()=>({FI,W0,MU,ST,CE,CS}),ruecksetzen,get junge(){return NEU;},get titel(){return TITEL;},get glint(){return GLINT;},w:u=>DREH(u).w};
})();
