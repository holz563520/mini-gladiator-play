'use strict';
// WAS DIE DATEI TUT: STIERKOPF FÜR DIE NAHAUFNAHMEN je Rasse (window.STIER_NAH; ST7a, Fahrplan Stiere: „Kopf mit Hörnern je Rasse, Stirnlocke, Nüstern“).
// Gehört zu dist/stier-shots.js, nur im Stier-Kampf-Editor geladen. Vorlage: dist/baer-nahkopf.js (nur gelesen, bleibt unverändert).
// · Echtes Tier als Maßstab: kurzer breiter Schädel, breite flache Stirn mit krausen Locken bis zum Genickwulst zwischen den Hörnern, vorstehende Augenbogen, Augen
//   seitlich, Kaumuskel als Wulst an der Backe, schmaler werdender Nasenrücken, breites feuchtes Flotzmaul mit kommaförmigen Nüstern, Unterlippe und Kinn; das Ohr
//   ist ein breites Blatt, waagerecht unter und hinter dem Horn, innen hell und mit Haarsaum; beim Stier der mächtige Nacken mit Kamm, darunter Kehle und Wamme.
// · Räumlich gebaut (Regel 10, kein 2D-Umdrehen): der Kopf besteht aus Körpern im Raum, jeder Bildpunkt wird von vorn abgetastet. ST7a2: die Körper verschmelzen
//   (die Wölbung wird über alle Körper gemischt, deren Fläche nah hinter der vordersten liegt, wie eine weiche Vereinigung), damit keine Kugeln und harten
//   Übergänge mehr zu sehen sind; Licht in Stufen mit geordnetem Raster dazwischen (Pixelgrafik), kurzer schräger Fellstrich, Locken als Büschel mit Licht oben.
//   Die Hörner sind Röhren entlang derselben räumlichen Kurve wie in der Arena (STIER.hornCurve; abgebrochen wie dort: STIER.hornCut), mit Glanzstreif, Ringen
//   am Ansatz und dunkler Spitze. So gibt es jede Ansicht: von der Seite, schräg von vorn, von vorn, mit gesenktem Kopf.
// · STIER_NAH.sprite(D,{pc,pitch,yaw,blood,hornBr,white}): pc Bildpunkte je Kopfeinheit (Einheiten der Kopfzeichner in dist/stier-koepfe.js), pitch senkt das Maul
//   (0 waagerecht … 1,5 senkrecht nach unten), yaw dreht es zum Betrachter (0 Seite, das Rind schaut nach links; 1,57 von vorn). Ergebnis {cv,far,W,H,at(x,y,z)}:
//   cv der Kopf ohne das ferne Horn, far nur das ferne Horn (wird hinter den Mann gelegt, damit die Hörner ihn einrahmen statt über sein Gesicht zu laufen);
//   at rechnet einen Punkt des Kopfs (x nach vorn, y nach unten, z zur Seite, Kopfeinheiten) in Bildpunkte des Bilds um (z. B. die Stirn für den Aufprall).
// · Je Rasse: Form aus der Gestalt (STIER.shapeOf: Gesichtslänge, Ohr, Hörner, Nackenkamm, Halsdicke, Wamme; Ochse schmal), Farben aus dem Fell des einzelnen Tiers
//   (D.appearance.colors), je Bauart Locken, Zottel (Hochlandrind, Yak), Hornschild (Kaffernbüffel), Breite des Mauls.
// · ST7a2b: Hals und Nackenkamm ein Muskelwulst mit Fellrichtung, der hinten ins Dunkel ausläuft; Gesicht kürzer, tiefer, Stirn breiter als die Backen; Ohren als
//   aufgestellte Blätter. Abtasten mit Kacheln und vorab gerechneten Strahlgleichungen: ungemalt 4× gedrosselt rund 55–80 ms (vorher 550–960), gleiches Bild.
// · Leistung: ein Bild je Tier, Größe, Neigung, Drehung, Blut und Hornbruch, einmal gemalt und gemerkt. Gemalt wird zeilenweise in Scheiben: prewarm malt in
//   Leerlaufpausen höchstens 8 ms am Stück vor (Regel 20), sprite() malt den Rest sofort fertig. Danach kostet es nur drawImage.
// Notausschalter: ?stierNahKopf=0 (dann zeichnet stier-shots.js den Stier aus dem Spiel-Zeichner STIER.draw).
(()=>{
const C=window.STIER;if(!C)return;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,hsh=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const rgb=h=>/^#[0-9a-f]{6}$/i.test(h||'')?[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)):[60,50,40],mixA=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k));
const OFF=/[?&]stierNahKopf=0/.test(location.search);
// Bauart: curl Locken, shag Zottel über der Stirn, boss Hornschild, muz Breite des Mauls
const BAU={A:{curl:1.15,shag:0,boss:0,muz:1},B:{curl:.8,shag:0,boss:0,muz:1.1},C:{curl:.6,shag:0,boss:0,muz:.95},D:{curl:.4,shag:0,boss:0,muz:.9},
 E:{curl:1.3,shag:3,boss:0,muz:1},F:{curl:.3,shag:0,boss:1,muz:1.15},G:{curl:1.6,shag:1.6,boss:0,muz:1.05},H:{curl:1.2,shag:.6,boss:0,muz:1.05}};
const SORT={highland:{shag:4},yak:{shag:3.4}};
function look(D){const B=C.breed(D.breed),SH=C.shapeOf(D),L={...BAU[B.bauart]||BAU.A,...(SORT[B.id]||{}),id:B.id,bauart:B.bauart,SH,col:D.appearance.colors,ox:D.form==='ox',seed:(D.seed>>>0)%9973};
 L.P=C.hornCurve(SH,D.appearance.horn||1);return L;}
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5);// geordnetes Raster 4 × 4 zwischen den Lichtstufen

// ---------------------------------------------------------------- Körper des Kopfs (x nach vorn zum Maul, y nach unten, z zur Seite; Mitte des Schädels 0,0,0)
// Ellipsoide {c,r,k,tag,bl}: k 1 Fell, 2 Flotzmaul, 3 Auge, 4 Ohr, 5 Hals, 6 Horn; bl: verschmilzt mit den Nachbarn (Fell, Hals, Flotzmaul)
// ST7a2b: Gesicht kürzer, tiefer und breiter (Länge 5,5 + 8 × Gesicht statt 7 + 9 ×; Stirn breiter als die Backen, Nasenrücken schmaler, Flotzmaul wieder breit),
// Hals und Nackenkamm als ein Muskelwulst: zwei Ketten verschmelzender Körper vom Genick nach hinten (Hals wird zur Schulter hin dicker, der Kamm steigt hinter
// dem Genick zum höchsten Punkt an und fällt zum Widerrist leicht ab), keine einzelne große Kugel mehr.
function bodies(L,HB,pitch=0){const SH=L.SH,t=5.5+8*SH.face,e=SH.ear,mw=L.muz,cr=(L.ox?.35:1)*(.55+.5*SH.crest),nw=SH.neckW*(L.ox?.86:1),B=[];
 const E=(c,r,k,tag)=>B.push({c,r,k,tag,bl:k===1||k===2||k===5});
 E([-.6,-1.2,0],[5.6,5.2,5.7],1,'skull');E([-1.8,-4.2,0],[2.6,1.9,5.4],1,'poll');E([2.2,-3.2,0],[4.2,2.8,5.5],1,'brow0');
 E([t*.42+1.2,-1.3,0],[t*.38+.8,3.9,3.2*mw],1,'face');E([t*.74+.4,-.4,0],[t*.3+.3,3.3,2.7*mw],1,'nose');
 E([t-2,.9,0],[2.4,3.1,3.6*mw],2,'muzzle');E([t-2.7,3.3,0],[1.8,1.2,2.6*mw],2,'lip');
 E([t*.4+.8,2.9,0],[t*.38+.4,2.3,2.6*mw],1,'jaw');
 for(const s of [-1,1]){E([1.6,1.3,s*2.8],[3.9,3.5,2.5],1,'cheek');E([3.9,-3.4,s*4.7],[1.9,1.3,1.5],1,'brow');E([4.35,-2.5,s*5.25],[1.15,.9,.8],3,'eye');
  // Ohr: breites Blatt, waagerecht nach außen, etwas hängend; innen hell (Seite zum Maul)
  const el=2.3+1.5*e,ez=s*(5.2+el*.95);B.push({c:[-3,-1.9,ez],r:[1.05,1.35,el],k:4,tag:'ear',s,ez,bl:false});}
 // Hals vom Hinterhaupt nach hinten als ein Muskelwulst: Halskette wird zur Schulter hin dicker, Kammkette darauf beginnt hinter dem Genick flach (leichte Senke) und steigt dann an (beim Stier
 // mächtig, beim Ochsen flach) und fällt zum Widerrist leicht ab; darunter Kehle und Wamme. Alle Glieder verschmelzen (bl), Fellstrich längs des Halses.
 // Der Kopf knickt im Genick ab: der Hals steigt in jeder Kopfhaltung zur Schulter an (Neigung des Halses in der Welt 0,55 − 0,1 × Senken, rund 25–30°),
 // also Drehung um das Genick um 0,55 − 1,1 × Senken
 {const n0=B.length,J=[-3.2,-.6];
  // lange, stark überlappende Glieder (Abstand 3,6, halbe Länge 6): der Umriss bleibt glatt; der Hals läuft hinten zur Schulter aus dem Bild (kein rundes Ende)
  // der Hals läuft hinten ins Dunkel aus (fade beim Malen); den Anstieg zur Schulter gibt die Drehung um das Genick
  for(let i=0;i<5;i++){const k=i/4,x=-6-3.6*i;E([x,-.1,0],[6,(4.6+3.2*k)*nw,(4.7+2.4*k)*nw],5,'neck');}
  for(let i=0;i<5;i++){const k=i/4,hump=Math.sin(Math.PI*cl(.05+k*.8)),x=-5.5-3.8*i;E([x,-3.3-(1+2.2*hump)*cr,0],[6,2+(1.1+1.4*hump)*cr,(4+1.6*k)*nw],5,'crest');}
  E([-7.5,4.4,0],[6.5,2.4+1.2*SH.dewlap,3],5,'throat');
  const r=.55-1.1*pitch,cr2=Math.cos(r),sr=Math.sin(r);for(let i=n0;i<B.length;i++){const b=B[i],dx=b.c[0]-J[0],dy=b.c[1]-J[1];b.c=[J[0]+dx*cr2-dy*sr,J[1]+dx*sr+dy*cr2,b.c[2]];b.rc=cr2;b.rs=sr;b.J=J;}}
 // Hörner: Kugeln entlang der Kurve (f nach vorn, u nach oben, l zur Seite), Ansatz am Genickwulst
 const th=3.7*SH.hornThick*.5;for(const s of [-1,1]){const side=s>0?'l':'r',fr=HB?.[side],P=fr!=null&&fr<1?C.hornCut(L.P,fr):L.P;
  for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];for(let j=0;j<4;j++){const k=j/4,f2=lerp(a[0],b[0],k),u=lerp(a[1],b[1],k),l=lerp(a[2],b[2],k),sv=lerp(a[3],b[3],k),r=th*lerp(1,.3,Math.pow(sv,1.3));
   B.push({c:[-1.4+f2,-4.8-u,s*(4.4+l)],r:[r,r,r],k:6,s:sv,hs:s,tag:'horn'});}}
  const q=P[P.length-1],r=th*lerp(1,.3,Math.pow(q[3],1.3));B.push({c:[-1.4+q[0],-4.8-q[1],s*(4.4+q[2])],r:[r,r,r],k:6,s:q[3],hs:s,tag:'horn',end:!!P.broken});}
 return B;}

// ---------------------------------------------------------------- Malen (in Zeilenscheiben)
const SPR=new Map(),JOBS=new Map();
const keyOf=(D,o)=>{const pc=Math.max(1,Math.round((o.pc||6)*4)/4),pitch=Math.round((o.pitch??1)*20)/20,yaw=Math.round((o.yaw??0)*20)/20,bq=Math.round(cl(o.blood||0)*4)/4,HB=o.hornBr||null,wh=o.white?1:0;
 return {pc,pitch,yaw,bq,HB,wh,key:[D.id||D.seed,D.breed,D.form,D.appearance.coat||'',pc,pitch,yaw,bq,HB?(HB.l??1)+','+(HB.r??1):'',wh].join('|')};};
function sprite(D,o={}){const K=keyOf(D,o);let S=SPR.get(K.key);if(S)return S;
 let J=JOBS.get(K.key);if(!J){J=begin(look(D),K.pc,K.pitch,K.yaw,K.bq,K.HB,K.wh);JOBS.set(K.key,J);}
 while(!J.done)J.run(1e9);JOBS.delete(K.key);if(SPR.size>64)SPR.clear();SPR.set(K.key,J.S);return J.S;}
const ready=(D,o={})=>SPR.has(keyOf(D,o).key);
function begin(L,pc,pitch,yaw,bq,HB,wh){const B=bodies(L,HB,pitch),cp=Math.cos(pitch),sp=Math.sin(pitch),cy=Math.cos(yaw),sy=Math.sin(yaw);
 // Kopf → Bild: senken (Maul nach unten), zum Betrachter drehen, Maul nach links. Bild: X rechts, Y unten, Z in das Bild hinein (Betrachter bei −Z)
 const toW=([x,y,z])=>{const x1=x*cp-y*sp,y1=x*sp+y*cp,x2=x1*cy+z*sy,z2=-x1*sy+z*cy;return [-x2,y1,z2];};
 const toH=([X,Y,Z])=>{const x2=-X,z2=Z,x1=x2*cy-z2*sy,z=x2*sy+z2*cy;return [x1*cp+Y*sp,-x1*sp+Y*cp,z];};
 const dirH=toH([0,0,1]),farS=toW([0,-4.8,4.4])[2]>toW([0,-4.8,-4.4])[2]?1:-1;// fernes Horn: die Seite weiter hinten im Bild
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const BB=B.map(b=>{const w=toW(b.c),m=Math.max(...b.r);x0=Math.min(x0,w[0]-m);x1=Math.max(x1,w[0]+m);y0=Math.min(y0,w[1]-m);y1=Math.max(y1,w[1]+m);return {...b,w,m};});
 x0=Math.floor((x0-1)*pc)/pc;y0=Math.floor((y0-1)*pc)/pc;const W=Math.ceil((x1+1-x0)*pc),H=Math.ceil((y1+1-y0)*pc);
 const im=new ImageData(W,H),d=im.data,fim=new ImageData(W,H),fd=fim.data,PT=new Uint8Array(W*H),FADE=new Uint8Array(W*H).fill(255);
 const c=L.col,base=rgb(c.base),light=rgb(c.light),shade=rgb(c.shade),dark=rgb(c.dark),tuft=rgb(c.tuft||c.dark),hornC=rgb(c.horn),hornT=rgb(c.hornTip),eye=rgb(c.eye),nose=rgb(c.nose),muz=rgb(c.muzzle);
 const FUR=[mixA(dark,[0,0,0],.45),mixA(dark,[0,0,0],.2),dark,mixA(shade,dark,.5),shade,mixA(base,shade,.5),base,mixA(base,light,.5),light,mixA(light,[255,255,255],.25)],NF=FUR.length-1;
 const TUFT=[mixA(tuft,[0,0,0],.45),tuft,mixA(tuft,base,.5),mixA(base,light,.35),mixA(light,[255,255,255],.15)];
 const LW=(()=>{const v=[-.5,-.78,-.4],n=Math.hypot(...v);return v.map(a=>a/n);})();// Licht von oben vorn links (zum Mann und zum Betrachter)
 const sd=L.seed,set=(k,cc,far)=>{const i=k*4,D2=far?fd:d;D2[i]=cc[0];D2[i+1]=cc[1];D2[i+2]=cc[2];D2[i+3]=255;};
 const LH=toH(LW),lvOf=nh=>nh[0]*LH[0]+nh[1]*LH[1]+nh[2]*LH[2],rimOf=nh=>nh[0]*dirH[0]+nh[1]*dirH[1]+nh[2]*dirH[2];// Licht und Kante im System des Kopfs (Drehung ändert das Skalarprodukt nicht)// rim: Fläche wendet sich ab (Kante)
 const tc=L.ox?.6:1,KB=.85;// Mischweite der Wölbung (Kopfeinheiten)
 const hits=new Float32Array(BB.length),loc=(b,x,y)=>b.rc==null?[x,y]:[x*b.rc+y*b.rs,-x*b.rs+y*b.rc];// in das System eines gedrehten Körpers
 // ST7a2b schneller (gleiches Bild): der Strahl ist in jedem Körper eine lineare Gleichung in X und Y (Beiwerte einmal je Körper gerechnet), je Bildzeile nur
 // die Körper, deren Umkreis die Zeile berührt, keine neuen Felder in der inneren Schleife
 const hX=toH([1,0,0]),hY=toH([0,1,0]),hZ=toH([0,0,1]),NB=BB.length;
 for(const b of BB){const r=b.r,rc=b.rc,rs=b.rs,S3=(X,Y)=>{const o0=X*hX[0]+Y*hY[0]-60*hZ[0]-b.c[0],o1=X*hX[1]+Y*hY[1]-60*hZ[1]-b.c[1],o2=X*hX[2]+Y*hY[2]-60*hZ[2]-b.c[2];
   return rc==null?[o0/r[0],o1/r[1],o2/r[2]]:[(o0*rc+o1*rs)/r[0],(-o0*rs+o1*rc)/r[1],o2/r[2]];};
  const q0=S3(0,0),qx=S3(1,0),qy=S3(0,1);b.L=[qx[0]-q0[0],qy[0]-q0[0],q0[0],qx[1]-q0[1],qy[1]-q0[1],q0[1],qx[2]-q0[2],qy[2]-q0[2],q0[2]];
  const E3=rc==null?[dirH[0],dirH[1]]:[dirH[0]*rc+dirH[1]*rs,-dirH[0]*rs+dirH[1]*rc];b.ex=E3[0]/r[0];b.ey=E3[1]/r[1];b.ez=dirH[2]/r[2];b.A=b.ex*b.ex+b.ey*b.ey+b.ez*b.ez;}
 const SX=new Float32Array(NB),SY=new Float32Array(NB),SZ=new Float32Array(NB),WX=new Float32Array(NB),WY=new Float32Array(NB),M2=new Float32Array(NB);
 // Kacheln 8 × 8 Bildpunkte: je Kachel die Körper, deren Umkreis sie berührt
 const TQ=8,TW=Math.ceil(W/TQ),TH=Math.ceil(H/TQ),TILE=Array.from({length:TW*TH},()=>[]);
 for(let i=0;i<NB;i++){const b=BB[i];WX[i]=b.w[0];WY[i]=b.w[1];M2[i]=b.m*b.m;const cx=(b.w[0]-x0)*pc,cy=(b.w[1]-y0)*pc,rr=b.m*pc;
  for(let ty=Math.max(0,Math.floor((cy-rr)/TQ));ty<=Math.min(TH-1,Math.floor((cy+rr)/TQ));ty++)for(let tx=Math.max(0,Math.floor((cx-rr)/TQ));tx<=Math.min(TW-1,Math.floor((cx+rr)/TQ));tx++){
   const nx=cl(cx,tx*TQ,tx*TQ+TQ),ny=cl(cy,ty*TQ,ty*TQ+TQ);if((nx-cx)**2+(ny-cy)**2<=rr*rr)TILE[ty*TW+tx].push(i);}}
 // flache Zahlenfelder statt Körperobjekte (gleich schnelle Zugriffe), Normale ohne neue Felder (Ergebnis in NN)
 const LL=new Float64Array(NB*9),EX=new Float64Array(NB),EY=new Float64Array(NB),EZ=new Float64Array(NB),AA=new Float64Array(NB),IR=new Float64Array(NB*3),RC=new Float64Array(NB),RS=new Float64Array(NB),BLF=new Uint8Array(NB);
 for(let i=0;i<NB;i++){const b=BB[i];LL.set(b.L,i*9);EX[i]=b.ex;EY[i]=b.ey;EZ[i]=b.ez;AA[i]=b.A;IR[i*3]=1/b.r[0];IR[i*3+1]=1/b.r[1];IR[i*3+2]=1/b.r[2];RC[i]=b.rc==null?1:b.rc;RS[i]=b.rc==null?0:b.rs;BLF[i]=b.bl?1:0;}
 const NN=[0,0,0],nrmN=(i,t)=>{let n0=(SX[i]+EX[i]*t)*IR[i*3],n1=(SY[i]+EY[i]*t)*IR[i*3+1];const n2=(SZ[i]+EZ[i]*t)*IR[i*3+2],c=RC[i],sn=RS[i],a=n0*c-n1*sn;n1=n0*sn+n1*c;n0=a;const l=1/Math.sqrt(n0*n0+n1*n1+n2*n2);NN[0]=n0*l;NN[1]=n1*l;NN[2]=n2*l;};
 function px(u,v){const X=x0+(u+.5)/pc,Y=y0+(v+.5)/pc;let best=-1,bt=1e9;
  const R=TILE[((v/TQ)|0)*TW+((u/TQ)|0)];if(!R.length)return;
  for(let j=0;j<R.length;j++){const i=R[j];hits[i]=1e9;const dx=X-WX[i],dy=Y-WY[i];if(dx*dx+dy*dy>M2[i])continue;
   const q=i*9,ox=LL[q]*X+LL[q+1]*Y+LL[q+2],oy=LL[q+3]*X+LL[q+4]*Y+LL[q+5],oz=LL[q+6]*X+LL[q+7]*Y+LL[q+8],A=AA[i],Bq=2*(ox*EX[i]+oy*EY[i]+oz*EZ[i]),Cq=ox*ox+oy*oy+oz*oz-1,D2=Bq*Bq-4*A*Cq;if(D2<0)continue;
   const t=(-Bq-Math.sqrt(D2))/(2*A);hits[i]=t;SX[i]=ox;SY[i]=oy;SZ[i]=oz;if(t<bt){bt=t;best=i;}}
  if(best<0)return;const o=[X*hX[0]+Y*hY[0]-60*hZ[0],X*hX[1]+Y*hY[1]-60*hZ[1],X*hX[2]+Y*hY[2]-60*hZ[2]],bb=BB[best],k=v*W+u,p=[o[0]+dirH[0]*bt,o[1]+dirH[1]*bt,o[2]+dirH[2]*bt];
  nrmN(best,bt);let nh=[NN[0],NN[1],NN[2]];
  // weiche Vereinigung: Wölbung aller verschmelzenden Körper mischen, deren Fläche nah hinter der vordersten liegt
  if(bb.bl){let wsum=1;const acc=[nh[0],nh[1],nh[2]],kb=bb.k===5?2.4:KB;for(let j=0;j<R.length;j++){const i=R[j];if(i===best||!BLF[i]||hits[i]>bt+2.2*kb)continue;const w=Math.exp(-(hits[i]-bt)/kb);if(w<.04)continue;nrmN(i,hits[i]);acc[0]+=NN[0]*w;acc[1]+=NN[1]*w;acc[2]+=NN[2]*w;wsum+=w;}
   if(wsum>1){const l=Math.hypot(...acc);nh=[acc[0]/l,acc[1]/l,acc[2]/l];}}
  const lv=lvOf(nh),di=BAYER[(v&3)*4+(u&3)],tag=bb.tag;let cc,far=false;PT[k]=bb.k;
  if(bb.k===6){// Horn: Grund hell, zur Spitze dunkel, Glanzstreif, Ringe am Ansatz, Bruchstelle hell, Blut an der Spitze
   const s=bb.s;far=bb.hs===farS;cc=mixA(hornC,hornT,cl(Math.round(cl((s-.55)/.35)*4+di)/4));const li=Math.round(lv*3+di*.8)/3;cc=mixA(cc,li>0?[255,255,255]:[0,0,0],Math.abs(li)*(li>0?.22:.45));
   if(lv>.72&&s<.85)cc=mixA(cc,[255,250,235],.45);if(s<.2&&Math.sin(s*70+hsh(v)*1.5)>.7)cc=mixA(cc,[0,0,0],.12);if(bb.end)cc=[0xe6,0xd6,0xb0];
   if(bq>0&&s>1-.35*bq&&hsh(u*1.3+v*2.1)<.75)cc=mixA(cc,[0x8d,0x22,0x19],.85);if(far)PT[k]=7;}
  else if(bb.k===3){// Auge: dunkel, feucht, Glanzpunkt; Weiß im hinteren Winkel (Wut, Angriff)
   cc=wh&&nh[0]<-.15?[0xe4,0xdb,0xc6]:mixA(eye,[0,0,0],.25);if(lv>.62)cc=[0xe8,0xe2,0xd0];else if(lv>.35)cc=mixA(eye,[255,255,255],.2);}
  else if(bb.k===4){// Ohr: Blatt; die zum Maul gewandte Seite ist die Muschel (hell, rosig), Saum aus Haar
   const inner=nh[0]*1+nh[2]*bb.s*-.3>.15,rim=Math.abs((p[2]-bb.c[2])/bb.r[2])>.78||Math.abs((p[0]-bb.c[0])/bb.r[0])>.8;
   if(inner&&!rim)cc=mixA(mixA(base,[0xc8,0x9a,0x86],.45),[0,0,0],cl(.25-lv*.3,0,.5));else{const i=cl(Math.round(5.2+lv*3.6+di),0,NF);cc=FUR[i];if(rim&&hsh(u*7.3+v*3.1)<.45)cc=TUFT[cl(Math.round(2+lv*2),0,4)];}}
  else if(bb.k===2){// Flotzmaul: feucht und glatt, Nüstern als Kommas vorn seitlich, Maulspalte unten, Glanzpunkte
   const ax=p[0]-bb.c[0],ay=p[1]-bb.c[1],az=Math.abs(p[2]),M=L.muz;cc=mixA(muz,lv>0?[255,255,255]:[0,0,0],Math.min(.45,Math.abs(Math.round(lv*3+di)/3)*.4));
   const nost=tag==='muzzle'&&ax>.6&&az>.9*M&&az<2.5*M&&ay>-1.9+.4*(az-.9*M)&&ay<.2-.25*(az-.9*M);if(nost)cc=mixA(nose,[0,0,0],.35);
   else if(tag==='muzzle'&&ay>2.1&&ay<2.7)cc=mixA(nose,[0,0,0],.2);else if(lv>.55&&hsh(u*3.7+v*5.1)<.25)cc=mixA(cc,[255,255,255],.45);
   if(tag==='lip')cc=mixA(cc,base,.35);}
  else{// Fell: Licht in Stufen mit Raster, kurzer schräger Strich, Glanz auf der Höhe; Locken, Zottel, Hornschild, Falten am Hals; Kante zum Hintergrund dunkler
   const isN=tag==='neck'||tag==='crest'||tag==='throat';let st;
   if(isN){// ST7a2b Fellrichtung am Hals: Haarsträhnen laufen vom Genick nach hinten (im System des Halses: Streifen längs x), quer dazu Hautfalten an der Halsseite
    const q=loc(bb,p[0]-bb.J[0],p[1]-bb.J[1]),row=Math.floor(q[1]*2.3+p[2]*.6);st=hsh(sd+row*7.7+Math.floor(q[0]/2.4+hsh(row)*3)*3.3);
    if(q[1]>-.8&&q[0]<-5&&q[0]>-13&&Math.abs(p[2])>2.4&&Math.sin(q[0]*1.1+q[1]*.45)>.9)st-=.7;FADE[k]=Math.round(255*cl((q[0]+24)/9));}
   else st=hsh(sd+Math.floor((u+v*.55)/2.2)*7.7+v*3.1);
   const rimk=rimOf(nh);let f=5.1+lv*3.9+di*1.1+(st-.5)*(isN?.6:.9);if(lv>.55&&st>.8&&!isN)f+=1;if(rimk>-.25)f-=1.2*(rimk+.25)/.25;
   if(isN)f-=.4;// Hals etwas dunkler als der Kopf, damit der Kopf vorn steht
   cc=FUR[cl(Math.round(f),0,NF)];
   const forehead=(tag==='skull'||tag==='poll'||tag==='brow0'||tag==='face')&&p[1]<-2.4&&p[0]>-3.6&&p[0]<3.4+1.4*L.curl&&Math.abs(p[2])<4.3;
   if(L.curl>0&&forehead){// Locken: Büschel im Raster der Stirn, je Büschel ein heller Bogen oben links und eine dunkle Furche unten rechts
    const g=1.55,gx=p[0]/g,gz=p[2]/g,ix=Math.floor(gx),iz=Math.floor(gz),jx=hsh(sd+ix*13+iz*7)*.5-.25,jz=hsh(sd+ix*5+iz*17)*.5-.25,fx=gx-ix-.5-jx,fz=gz-iz-.5-jz,rr=Math.hypot(fx,fz),an=Math.atan2(fz,fx);
    const edge=cl(Math.min((3.4+1.4*L.curl-p[0])/1.6,(p[0]+3.6)/1.2,(4.3-Math.abs(p[2]))/1.2,(-2.4-p[1])/.8)),bump=rr<.44?Math.cos(an+2.3)*.9+.5:-1.1;
    if(hsh(u*5.1+v*2.9)<edge*.92)cc=mixA(FUR[cl(Math.round(f+bump*1.3),0,NF)],tuft,.35*edge);}
   if(L.shag>0&&p[1]<-1.4&&p[0]>-3.2&&p[0]<4.6+L.shag&&tag!=='neck'&&tag!=='crest'){const hs=hsh(sd+Math.round(p[2]*2.6)),len=(p[0]+3.2)/(7.8+L.shag);if(hs<.75&&len<.4+.6*hs)cc=TUFT[cl(Math.round(1+hs*2+lv*1.6+di),0,4)];}
   if(L.boss&&(tag==='poll'||tag==='skull'||tag==='brow0')&&p[1]<-3.4&&Math.abs(p[2])<5)cc=mixA(hornC,[0,0,0],.25+.25*cl(-lv));
   if(tag==='throat'&&p[1]>3&&Math.sin(p[0]*1.1+p[1]*.6)>.93)cc=mixA(cc,[0,0,0],.15);
   if(tag==='cheek'&&nh[1]>.35&&lv<.1)cc=mixA(cc,[0,0,0],.15);}
  set(k,cc,far);}
 const S={cv:null,far:null,W,H,pc,pitch,yaw,P:PT,at:(x,y,z=0)=>{const w=toW([x,y,z]);return [(w[0]-x0)*pc,(w[1]-y0)*pc];}};S.nos=S.at(5.5+8*L.SH.face-2.2,-.5);// Nüstern (Atem)
 let row=0;const J={S,done:false,run(ms){const t0=performance.now();while(row<H){for(let u=0;u<W;u++)px(u,row);row++;if(performance.now()-t0>ms)return;}finish();this.done=true;}};
 function finish(){// Umriss zum Hintergrund dunkler (nicht an den Hörnern), Blut auf der Stirn, Bilder anlegen
  for(let v=0;v<H;v++)for(let u=0;u<W;u++){const k=v*W+u,pt=PT[k];if(!pt||pt>=6)continue;const n=(q)=>q<0||q>=W*H||!PT[q]||PT[q]===7;
   if(u===0||v===0||u===W-1||v===H-1||n(k-1)||n(k+1)||n(k-W)||n(k+W)){const i=k*4;d[i]=d[i]*.5|0;d[i+1]=d[i+1]*.5|0;d[i+2]=d[i+2]*.5|0;}}
  if(bq>0){const s0=toW([2,-5.5,0]);for(let i=0;i<40*bq;i++){const u=Math.round((s0[0]-x0)*pc+(hsh(sd+i)-.5)*7*pc),v=Math.round((s0[1]-y0)*pc+(hsh(sd+i*3)-.5)*4*pc);if(u>=0&&v>=0&&u<W&&v<H&&PT[v*W+u]&&PT[v*W+u]<6)set(v*W+u,i%2?[0x8d,0x22,0x19]:[0x5a,0x0e,0x0a]);}}
  for(let k=0;k<W*H;k++){const a=FADE[k];if(a<255){const i=k*4,f=a/255;d[i]=d[i]*f|0;d[i+1]=d[i+1]*f|0;d[i+2]=d[i+2]*f|0;d[i+3]=d[i+3]*Math.min(1,f*1.6)|0;}}// Hals läuft hinten ins Dunkel aus
  const mk=img=>{const c2=document.createElement('canvas');c2.width=W;c2.height=H;c2.getContext('2d').putImageData(img,0,0);return c2;};S.cv=mk(im);S.far=mk(fim);}
 return J;}
// Vormalen in Leerlaufpausen, höchstens 8 ms am Stück
const QUEUE=[];let busy=false;const idle=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:1200}):f=>setTimeout(f,40);
function pump(){if(!QUEUE.length){busy=false;return;}busy=true;idle(()=>{const t0=performance.now();
 while(QUEUE.length&&performance.now()-t0<8){const it=QUEUE[0],K=keyOf(it.D,it.o);if(SPR.has(K.key)){QUEUE.shift();continue;}
  let J=JOBS.get(K.key);if(!J){J=begin(look(it.D),K.pc,K.pitch,K.yaw,K.bq,K.HB,K.wh);JOBS.set(K.key,J);}J.run(Math.max(1,8-(performance.now()-t0)));
  if(J.done){JOBS.delete(K.key);if(SPR.size>64)SPR.clear();SPR.set(K.key,J.S);QUEUE.shift();}}
 pump();});}
function prewarm(D,list){if(OFF)return;for(const o of list)if(!SPR.has(keyOf(D,o).key))QUEUE.push({D,o});if(!busy)pump();}
// Bildpunkte je Kopfeinheit für einen Maßstab in Bildpunkten je Zentimeter (Größe des Tiers und Kopfgröße der Gestalt wie in der Arena)
const pcOf=(D,pxcm)=>{const SH=C.shapeOf(D);return pxcm*C.CM*C.szOf(D,SH)*SH.headS;};
window.STIER_NAH={look,sprite,ready,prewarm,pcOf,off:OFF,BAU,clear:()=>{SPR.clear();JOBS.clear();}};
})();
