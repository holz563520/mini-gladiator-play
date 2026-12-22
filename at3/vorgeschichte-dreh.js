'use strict';
// WAS DIE DATEI TUT: Kreisfahrt der Vorgeschichte (INTRO_FAHRPLAN.md, VB5-1), window.VGDREH: eine 1.0-Figur, um die die Kamera wirklich herumfahren kann, dazu Arena, Boden und Mantel als kleines räumliches Bild.
// So entsteht die Drehung: Die Originalfigur (arena.js) wird einmal von vorn und einmal von hinten gezeichnet, nach Ebenen getrennt (Beine, Rumpf, Kopf, Arme, Waffe, Schild; Anschluss M.layerTap). Jede Zeile jeder Ebene bekommt
// eine Tiefe wie ein Baumstamm: Vorderseite aus dem vorderen Bild, Rückseite aus dem hinteren. Es wird nichts neu gemalt, Gesicht, Rüstung und Waffe sind Punkt für Punkt die von 1.0.
// Bewegt sich die Figur (Hieb, Block), wird sie laufend neu abgenommen (koerper.fassen), die Kreisfahrt geht also auch im Kampf.
// Der Mantel ist ein echtes Tuch (Punktnetz mit Wind, stößt an Körper und Boden an) in den Farben und mit dem Muster des 1.0-Mantels.
// Maße: Figureneinheiten wie überall im Film (ein Mann rund 90), y nach oben, Mitte des Mannes bei 0,0. Alles landet in einem kleinen Bild mit Tiefenspeicher (Puffer) und wird mit harten Bildpunkten vergrößert.
(()=>{
const VG=window.VG,{cl,sm,mix,hsh,mk,F,rgb,TAU,R,rnd}=VG,M=window.MG;
const pack=(r,g,b)=>(255<<24)|(b<<16)|(g<<8)|r,packHex=h=>{const [r,g,b]=rgb(h);return pack(r,g,b);};
const mal=(c,r,g,b)=>{const x=(c&255)*r,y=(c>>8&255)*g,z=(c>>16&255)*b;return (255<<24)|((z>255?255:z)<<16)|((y>255?255:y)<<8)|(x>255?255:x);};
// gleichmäßig abdunkeln, k 0…256: ganzzahlig, für die großen Flächen
const dunk=(c,k)=>0xff000000|((Math.imul(c&0xff00ff,k)>>>8)&0xff00ff)|(Math.imul(c>>>8&255,k)&0xff00);
// ---------- Puffer ----------
function Puffer(){const P={w:0,h:0,c:null,z:null,cv:null,
 groesse(w,h){if(P.w===w&&P.h===h)return;P.w=w;P.h=h;P.cv=mk(w,h);P.g=P.cv.getContext('2d');/* Farbe und Tiefe liegen im Speicher des Rechenkerns (VB5-11); wird das Bild größer, mit Reserve neu */if(!P.c0||P.c0.length<w*h){const n=P.c0?Math.ceil(w*h*1.35):w*h;P.c0=window.VGKERN.u32(n);P.z0=window.VGKERN.f32(n);}P.c=P.c0.subarray(0,w*h);P.z=P.z0.subarray(0,w*h);P.c.fill(0);P.im=new ImageData(new Uint8ClampedArray(P.c.buffer,P.c.byteOffset,w*h*4),w,h);},
 // Kamera: winkel um den Mann, hoehe, abstand, ziel (Höhe, auf die sie sieht), brenn (Brennweite in Bildhöhen), mitte (Lage des Ziels im Bild, 0 oben … 1 unten), seit (Versatz zur Seite)
 kamera(o){P.k=o;P.ca=Math.cos(o.winkel);P.sa=Math.sin(o.winkel);const n=Math.atan2(o.hoehe-o.ziel,o.abstand);P.cp=Math.cos(n);P.sp=Math.sin(n);P.f=o.brenn*(P.h>P.w?P.h:P.h*1.22);P.cx=P.w*(.5+(o.seit||0));P.cy=P.h*(o.mitte??.5);P.D=o.abstand;P.H=o.hoehe;P.E=0;P.winkel=o.winkel;P.C=[P.sa*P.D,P.H,P.ca*P.D];},
 // Freie Kamera (ab VB5-2): Standort x,y,z, Blickpunkt tx,ty,tz. E = seitlicher Versatz zum Ursprung
 frei(o){P.k=o;const w=Math.atan2(o.x-o.tx,o.z-o.tz),n=Math.atan2(o.y-o.ty,Math.hypot(o.x-o.tx,o.z-o.tz));P.winkel=w;P.ca=Math.cos(w);P.sa=Math.sin(w);P.cp=Math.cos(n);P.sp=Math.sin(n);P.f=o.brenn*(P.h>P.w?P.h:P.h*1.22);P.cx=P.w*.5;P.cy=P.h*(o.mitte??.5);P.D=o.x*P.sa+o.z*P.ca;P.E=o.x*P.ca-o.z*P.sa;P.H=o.y;P.C=[o.x,o.y,o.z];},
 // Dasselbe Bild, aber eine Figur steht bei x,y,z und ist um dreh gedreht: koerper.malen und mantel.malen bekommen diese Ansicht statt P
 versetzt({x=0,y=0,z=0,dreh=0}){const q=Object.create(P),w=P.winkel-dreh;q.ca=Math.cos(w);q.sa=Math.sin(w);q.D=P.D-(x*P.sa+z*P.ca);q.E=P.E-(x*P.ca-z*P.sa);q.H=P.H-y;return q;},
 // Weltpunkt → Bild: [x,y,Tiefe]
 ort(x,y,z,o=[0,0,0]){const q=this,xr=x*q.ca-z*q.sa-q.E,zr=x*q.sa+z*q.ca,d=q.D-zr,v=y-q.H,Z=d*P.cp-v*P.sp;o[0]=P.cx+P.f*xr/Z;o[1]=P.cy-P.f*(v*P.cp+d*P.sp)/Z;o[2]=Z;return o;},
 fertig(g,x,y,w,h){P.g.putImageData(P.im,0,0);g.imageSmoothingEnabled=false;g.drawImage(P.cv,x,y,w,h);}};return P;}

// ---------- Arena ringsum: Himmel, Ränge, Mauer als Rundbild, Boden als Draufsicht ----------
const RW=430,RB=2700,RH=300;// Halbmesser der Mauer, Rundbild (1 Punkt je Einheit), davon unten 64 Mauer
function arena({sonne=0,himmel=['#2b2140','#a4523a','#ffc37a'],voll=.9,saat=1}={}){const c=mk(RB,RH,{willReadFrequently:true}),g=c.getContext('2d'),haut=['#d9ac82','#b9875f','#8e5f45','#e2c39b','#a6744f'],tuch=['#8f2f2a','#d6c7a5','#3f5a68','#b78d3c','#6c3b52','#e6dccb','#5a6b3a'];
 // Ränge: zwölf Reihen, Treppen alle 150, Loge an einer Stelle, Oberkante mit Bögen und Masten (oben bleibt durchsichtig: Himmel)
 for(let x=0;x<RB;x+=45){F(g,x,34,45,36,'#6b4f38');F(g,x+8,42,29,28,'#20130f');F(g,x+8,42,29,3,'#3c2a1f');F(g,x+20,20,4,16,'#2a1c15');if(x/45%2<1)for(let i=0;i<20;i++)F(g,x+24+i,20+Math.round(Math.sin(i*.35)*1.5)+Math.floor(i*.12),1,9-Math.floor(i*.3),i<3?'#d6b45a':'#a3352c');}F(g,0,32,RB,3,'#a98a62');
 for(let r=0;r<11;r++){const y=70+r*15;F(g,0,y,RB,15,r&1?'#3b2b20':'#443325');F(g,0,y+13,RB,2,'#6b5642');for(let x=2+(r&1)*4;x<RB-5;x+=8){if(x%150<10){F(g,x,y,8,13,'#5a4632');F(g,x,y+6,8,1,'#7c6146');continue;}const n=hsh(x*1.3+r*97+saat);if(n>voll)continue;const s=haut[Math.floor(n*53)%5],k=tuch[Math.floor(n*97)%7];F(g,x,y+6,6,7,k);F(g,x+1,y+2,4,4,s);F(g,x+1,y+1,4,2,n>.5?'#2b1d14':'#4c3320');if(n>.5*voll){F(g,x-1,y,1,6,s);F(g,x+6,y,1,6,s);}}}
 const my=RH-64;F(g,0,my,RB,64,'#6a5138');for(let y=0;y<4;y++)for(let x=-(y&1)*16;x<RB;x+=32){const n=hsh(x+y*71);F(g,x+1,my+4+y*15,30,13,n<.3?'#5e4731':n<.7?'#715841':'#7a6048');F(g,x+1,my+4+y*15,30,1,'#8b7054');}F(g,0,my-4,RB,6,'#a08360');F(g,0,my+2,RB,2,'#3a291c');
 for(const x of [300,980,1650,2330]){F(g,x-30,my+6,60,58,'#8b7054');F(g,x-25,my+10,50,54,'#120b08');for(let i=-21;i<24;i+=7)F(g,x+i,my+10,2,54,'#3d3630');for(let y=my+20;y<RH;y+=14)F(g,x-25,y,50,2,'#3d3630');}
 for(let x=90;x<RB;x+=170){if([300,980,1650,2330].some(q=>Math.abs(q-x)<50))continue;F(g,x-10,my-2,20,44,'#6e201b');F(g,x-8,my-2,16,42,'#a3352c');for(let i=0;i<9;i++){const b=4-Math.abs(i-4);F(g,x-b-1,my+9+i,b*2+2,1,'#d6b45a');}F(g,x-6,my+24,12,2,'#d6b45a');}
 for(let i=0;i<150;i++)F(g,Math.round(hsh(i*3.1)*RB),Math.round(my+22+hsh(i*7.7)*36),2+(i&1),1+Math.round(hsh(i)*5),'#5a1a14');
 const px=new Uint32Array(g.getImageData(0,0,RB,RH).data.buffer.slice(0));for(let i=0;i<px.length;i++)if(px[i]>>>24)px[i]=mal(px[i],1.12,.98,.86);const sp=new Uint32Array(RB*RH);for(let y=0;y<RH;y++)for(let x=0;x<RB;x++)sp[x*RH+y]=px[y*RB+x];// spaltenweise: so wird es auch gelesen
 // Boden: Quadrat um die Mitte, 1 Punkt je Einheit
 const N=896,b=mk(N,N,{willReadFrequently:true}),q=b.getContext('2d');F(q,0,0,N,N,'#b88d57');for(let i=0;i<26000;i++)F(q,Math.floor(hsh(i*1.31+saat)*N),Math.floor(hsh(i*2.77)*N),1+Math.floor(hsh(i)*3),1+(i%5===0),['#a67c49','#c9a26c','#94693d','#d3b07c','#ad8450'][i%5]);
 q.translate(N/2,N/2);for(let i=0;i<9;i++){q.strokeStyle=i&1?'#a67c4966':'#cfa97266';q.lineWidth=2+hsh(i)*4;q.beginPath();const r=40+i*42;for(let j=0;j<=60;j++){const a=j/60*TAU,k=r+Math.sin(a*3+i)*7+Math.sin(a*7+i*2)*4;q.lineTo(Math.cos(a)*k,Math.sin(a)*k);}q.stroke();}
 for(let i=0;i<70;i++){const a=hsh(i*3.7)*TAU,r=30+hsh(i*9.1)*330,w=hsh(i*5)*TAU;for(let k=0;k<5;k++)F(q,Math.round(Math.cos(a)*r+Math.cos(w)*k*13+(k&1?3:-3)),Math.round(Math.sin(a)*r+Math.sin(w)*k*13),5,3,'#8d6539');}
 for(const [x,y,r] of [[58,-46,17],[-86,60,24],[-40,-112,20],[120,90,26],[-150,-60,30],[30,150,18]])for(let i=0;i<r*9;i++){const a=hsh(i*3.3+x)*TAU,d=r*Math.sqrt(hsh(i*7.1+y))*(1+.35*Math.sin(a*3+x));F(q,Math.round(x+Math.cos(a)*d),Math.round(y+Math.sin(a)*d),2+(i&1),2,['#6e1712','#5a1611','#7f1f18'][i%3]);}
 const bo=new Uint32Array(q.getImageData(0,0,N,N).data.buffer.slice(0));for(let i=0;i<bo.length;i++)bo[i]=mal(bo[i],1.02,.92,.76);
 // Himmel: 24 Stufen Höhe × 32 Stufen Nähe zur Sonne
 const H0=rgb(himmel[0]),H1=rgb(himmel[1]),H2=rgb(himmel[2]);
 return {px:sp,bo,N,sonne,H0,H1,H2,schatten:null};}
// Schatten auf dem Boden: Feld mit 2 Einheiten je Punkt um den Mann
const SN=300,SE=2;function Schatten(){return {fest:new Uint8Array(SN*SN),jetzt:new Uint8Array(SN*SN)};}
function schattenPunkt(f,x,y,z,L,r=1){const k=y/L[1],i=Math.round((x-L[0]*k)/SE)+SN/2,j=Math.round((z-L[2]*k)/SE)+SN/2;for(let v=0;v<=r;v++)for(let u=0;u<=r;u++){const a=i+u,b=j+v;if(a>=0&&b>=0&&a<SN&&b<SN)f[b*SN+a]=1;}}
// Hintergrund und Boden malen; o = {jubel 0–1, t, dunst, sicht: Helligkeit}
function arenaMalen(P,A,o){const fein=A.fein,nahB=A.nah,{w,h,c,z}=P,{px,bo,N,H0,H1,H2}=A,S=A.schatten,D=P.D,kamX=D*P.sa,kamZ=D*P.ca,L=o.licht,hell=o.sicht??1;z.fill(1e9);
 const zeile=new Float32Array(h),wand=new Int16Array(w),kante=new Int16Array(w);
 for(let sx=0;sx<w;sx++){const u=(sx+.5-P.cx)/P.f;// Blickstrahl waagerecht: Richtung (u, −1) in Kamerakoordinaten
  const dx=(u*P.ca-1*P.sa),dz=(-u*P.sa-1*P.ca),a=dx*dx+dz*dz,b=kamX*dx+kamZ*dz,s=(-b+Math.sqrt(b*b-a*(D*D-RW*RW)))/a,wx=kamX+dx*s,wz=kamZ+dz*s,th=Math.atan2(wx,wz),q=((th/TAU+1)%1)*RB|0;
  let dS=th-A.sonne;dS=Math.atan2(Math.sin(dS),Math.cos(dS));const nah=Math.exp(-dS*dS*3.2),son=Math.max(0,1-Math.abs(dS)*17),mauer=.5+.5*Math.max(0,-Math.cos(dS))+.12*nah;// die Seite gegenüber der Sonne ist beleuchtet
  const y0=P.cy-P.f*((0-P.H)*P.cp+s*P.sp)/(s*P.cp+P.H*P.sp),unten=Math.min(h-1,Math.ceil(y0));wand[sx]=unten;
  const hop=o.jubel>0?((Math.sin(o.t*9.5+hsh((q>>3)*1.7)*4)>.25)&&hsh((q>>3)*3.1)<o.jubel?3:0):0,mk8=Math.min(256,mauer*hell*256|0);
  for(let sy=0;sy<=unten;sy++){const vy=(P.cy-sy-.5)/P.f,Y=P.H+s*(vy*P.cp-P.sp)/(P.cp+vy*P.sp);let col=0;if(Y<RH){let r=RH-1-(Y|0);if(r<236&&r>66)r=Math.min(235,r+hop);col=px[q*RH+r];}
   if(col>>>24)c[sy*w+sx]=dunk(col,mk8);
   else if((sx&1)&&sx)c[sy*w+sx]=c[sy*w+sx-1];else if((sy&1)&&sy)c[sy*w+sx]=c[(sy-1)*w+sx];// Himmel in Blöcken zu 2 × 2: ein Viertel der Rechnung
   else{const e=cl((Y-200)/420),g=cl(nah*(1.1-e)+.16*(1-e)),n=((sx^sy)&2)*.01;let r1=mix(H1[0],H0[0],e),g1=mix(H1[1],H0[1],e),b1=mix(H1[2],H0[2],e);const k=cl(g+n)*(1-.35*e);r1=mix(r1,H2[0],k);g1=mix(g1,H2[1],k);b1=mix(b1,H2[2],k);const sd=Math.hypot(dS*RW,(Y-305)*.92);if(sd<34){r1=255;g1=246;b1=214;}else if(sd<150){const q2=(1-(sd-34)/116)**2*.75;r1=mix(r1,255,q2);g1=mix(g1,214,q2);b1=mix(b1,140,q2);}c[sy*w+sx]=pack(r1*hell|0,g1*hell|0,b1*hell|0);}}}
 for(let sy=0;sy<h;sy++){const vy=(P.cy-sy-.5)/P.f,dY=vy*P.cp-P.sp;if(dY>=-1e-4)continue;const s=-P.H/dY,dd=(P.cp+vy*P.sp)*s,tief=s,x0=kamX-P.sa*dd,z0=kamZ-P.ca*dd,k=s/P.f,ax=P.ca*k,az=-P.sa*k,weit=cl((s-160)/520),kh=Math.min(256,mix(1,.7,weit)*hell*256|0),kd=kh*.52|0;
  let X=x0+(.5-P.cx)*ax,Z=z0+(.5-P.cx)*az;for(let sx=0;sx<w;sx++,X+=ax,Z+=az){if(sy<=wand[sx]||X*X+Z*Z>RW*RW)continue;const i=(X+N/2)|0,j=(Z+N/2)|0,q=sy*w+sx;let col=i>=0&&j>=0&&i<N&&j<N?bo[j*N+i]:0xff426f9f,k2=kh;if(fein&&k<fein.ab){const e=X/fein.m,o=Z/fein.m,kn=((sx*3+sy*5)&7)/8;col=k*(.75+kn*.5)<fein.ab*.22?fein.d2[(((Z/fein.n)&255)<<8)+((X/fein.n)&255)]:k*(.75+kn*.5)<fein.ab?fein.d1[((o&255)<<8)+(e&255)]:col;}if(nahB)k2=nahB(X,Z,k2);
   if(S){const a=(X*.5+SN/2+.5)|0,b=(Z*.5+SN/2+.5)|0;if(a>=0&&b>=0&&a<SN&&b<SN&&(S.fest[b*SN+a]||S.jetzt[b*SN+a]))k2=kd;}
   c[q]=dunk(col,k2);z[q]=tief*1.02+1.5;}}}

// ---------- Figur in Ebenen abnehmen ----------
const TS=1.5,CW=195,CH=204,OX=78,OY=174;// 1,5 Punkte je Einheit; Bild 130 × 136 Einheiten, Fußpunkt bei (52,116)
const EBENEN=['legs','torso','head','armL','armR','shield','weapon','grip'];
const ZU={armLF:'armL',wound:null,drop:null,arrow:null};// Untergruppen gehören zur umgebenden Ebene
// Rundung eines Glieds als Tafel über |u| (0 Mitte … 1 Rand): Tiefe und Richtung der Oberfläche
const RUND=new Map(),rund=pw=>{let t=RUND.get(pw);if(!t){t=[0,1,2].map(()=>new Float32Array(257));for(let i=0;i<=256;i++){const u=i/256,z=Math.pow(Math.max(0,1-Math.pow(u,pw)),1/pw);t[0][i]=z;t[1][i]=Math.pow(u,pw-1);t[2][i]=Math.pow(z,pw-1);}RUND.set(pw,t);}return t;};
// Nackte Haut: die gemalten Umrisslinien von 1.0 (dunkles Grün) würden rundum als Striche auf dem Körper stehen. Sie bekommen die Farbe des nächsten gemalten Punkts daneben
const umriss=c=>{const r=c&255,g=c>>8&255,b=c>>16&255;return r<62&&g>=r+3&&g<78&&b<72;};
function hautSauber(t,schatt,haut,glied,brust){const hr=haut&255,hg=haut>>8&255,hb=haut>>16&255;if(glied)for(let k=0;k<t.length;k++){const c=t[k];if((c>>>24)>43&&(glied<1||(OY-(k/CW|0))/TS<27||Math.abs((c&255)-102)+Math.abs((c>>8&255)-87)+Math.abs((c>>16&255)-72)>34))t[k]=mal(haut,glied,glied,glied);}/* der Lendenschurz (#665748) bleibt *//* Arme und Beine: alle gemalten Hauttöne werden einer */if(brust)for(let k=0;k<t.length;k++){const c=t[k];if((c>>>24)>43&&(c&255)<hr*.66&&Math.abs((c&255)-102)+Math.abs((c>>8&255)-87)+Math.abs((c>>16&255)-72)>24)t[k]=haut;}if(schatt)for(let k=0;k<t.length;k++)if((t[k]|0xff000000)===schatt)t[k]=haut;/* der ferne Arm und das ferne Bein sind in 1.0 dunkler gemalt; hier macht das Licht die Schatten */const a=t.slice(),um=c=>{if(umriss(c))return true;if((c&0xffffff)===0x485766)return false;/* Lendenschurz */const q=((c&255)-41)/(hr-41);return q>0&&q<.85&&Math.abs((c>>8&255)-51-q*(hg-51))<9&&Math.abs((c>>16&255)-45-q*(hb-45))<9;};/* auch die halb verwischten Ränder der Linie */for(let k=0;k<t.length;k++){if((a[k]>>>24)<44||!um(a[k]))continue;let f=0;for(let d=1;d<9&&!f;d++)for(const o of [d,-d,d*CW,-d*CW]){const e=a[k+o];if(e!==undefined&&(e>>>24)>200&&!um(e)){f=e;break;}}if(f)t[k]=f;}}
const dunkel=c=>(c&255)+(c>>8&255)+(c>>16&255)<190;
// Tropfen neben der Schläfe suchen (kühle, helle Punkte), wegnehmen und das Haar darunter aus der Nachbarschaft ergänzen
function trocknen(t){let x0=CW,x1=-1,y0=CH,y1=-1;for(let k=0;k<t.length;k++){const c=t[k];if((c>>>24)>43&&(c>>16&255)>=(c&255)&&(c>>8&255)>90){const x=k%CW,y=k/CW|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}}if(x1<0||x1-x0>14||y0<4)return;let l=0;while(l<CW&&(t[(y0-4)*CW+l]>>>24)<200)l++;for(let y=y0-2;y<=y1+2;y++){const o=y*CW,f=t[o+x1+3];for(let x=x0-3;x<=x1+2;x++)t[o+x]=x<l?0:f;}}
// Kamm auf dem Legendenhelm: Farben aus dem alten Aufsatz (oben Busch, darunter Bügel), Punkte als stehende Scheibe über der Glocke
function kammFarben(d,ob){if(!d)return null;const zahl=[new Map(),new Map()];let oben=-1;for(let r=0;r<CH;r++){const y=(OY-r-.5)/TS;if(y<=ob+.5)break;for(let i=0;i<CW;i++){const c=d[r*CW+i];if((c>>>24)<200)continue;if(oben<0)oben=y;if(dunkel(c))continue;const m=zahl[y>mix(ob,oben,.62)?0:1];m.set(c,(m.get(c)||0)+1);}}if(oben<ob+2)return null;const erst=m=>[...m].sort((a,b)=>b[1]-a[1]).map(e=>e[0]),a=erst(zahl[0]),b=erst(zahl[1]);if(!a.length)return null;return {busch:a[0],rand:b[0]||a[0]};}
function kammPunkte(ku,F2,hx,n,Px,Py,Pz,Nx,Nz,Pc,Pq){const yu=ku.ob-ku.ku,b=ku.ku+.4,hz=11.6,W=2.1,N=9e4,setz=(x,y,z,nx,c)=>{Px[n]=hx+x;Py[n]=y;Pz[n]=z+.8;Nx[n]=nx;Nz[n]=0;Pc[n]=c|0xff000000;Pq[n]=0;if(++n>=N)n--;};
 for(let a=.2;a<2.72;a+=.045){/* a = Winkel in der Seitenansicht: vorn über der Stirn, hinten den Nacken hinunter */const hin=a>Math.PI,c=Math.cos(a),s=Math.sin(a),pz=hin?-hz-(a-Math.PI)*.9:c*Math.pow(Math.abs(c),-.16)*hz,py=hin?yu-(a-Math.PI)*12:yu+Math.pow(s,.84)*b,nz=hin?-1:c,ny=hin?0:s,h=5.4*sm((a-.1)/.55)*(1-.55*sm((a-1.9)/.8)),st=.74+.42*hsh(Math.floor(a*13)*3.7);
  for(let r=-.6;r<=h;r+=.55){const f=r<1.5?F2.rand:mal(F2.busch,st*mix(.8,1.12,r/h),st*mix(.8,1.12,r/h),st*mix(.8,1.12,r/h)),w=r<1.5?W+.7:W;for(const s2 of [-1,1])setz(s2*w,py+ny*r,pz+nz*r,s2,f);if(r>=1.5&&r<2.05||r+.55>h||a<.25)for(let x=-w;x<=w;x+=.6)setz(x,py+ny*r,pz+nz*r,0,f);}}return n;}
// trocken = Schweiß- und Tränentropfen am Kopf nicht mitnehmen (räumlich würden sie zu Schuppen)
function koerper(g,a,{nackt=false,rest=false,trocken=false}={}){g={...g,fame:0};/* ohne den flachen Mantel, der kommt als Tuch */const quelle=a;a={...a,g,x:0,y:0};
 // Jede Ebene malt in ihre eigene Kachel eines hohen Bilds (Kachel 0 = Schatten und Übriges, wird nicht gebraucht): ein einziges Auslesen je Ansicht
 const KN=EBENEN.length+1,cv=mk(CW,CH*KN,{willReadFrequently:true}),x=cv.getContext('2d',{willReadFrequently:true}),BILD=[[],[]],LEER=new Uint32Array(CW*CH);
 const haut=packHex(g.appearance.skin),schatt=packHex(g.appearance.shade);const HA=rgb(g.appearance.hair||'#3a2a1e'),HS=HA[0]+HA[1]+HA[2],HU=[haut&255,haut>>8&255,haut>>16&255],haarig=c=>{const r=c&255,g2=c>>8&255,b=c>>16&255,k=(r+g2+b)/(HS||1);/* gleicher Farbton wie sein Haar, egal wie hell */return Math.abs(r-HA[0]*k)+Math.abs(g2-HA[1]*k)+Math.abs(b-HA[2]*k)<Math.abs(r-HU[0])+Math.abs(g2-HU[1])+Math.abs(b-HU[2]);};let ort0=null;const K={a,g,n:0,punkte:0};
 function abnehmen(s,winkel){const stapel=[0],da=new Set(),hin=(v,n)=>{if(v===n)return;const m=x.getTransform();x.setTransform(m.a,m.b,m.c,m.d,m.e,m.f+(n-v)*CH);},tap=M.layerTap,deko=M.figureDecor;
  M.layerTap=n=>{const v=stapel[stapel.length-1];if(n){const z=n in ZU?ZU[n]:n,i=z?EBENEN.indexOf(z)+1:v;stapel.push(i||v);if(i)da.add(i);hin(v,i||v);}else if(stapel.length>1){stapel.pop();hin(v,stapel[stapel.length-1]);}};
  M.figureDecor=(b,p)=>{if(p.layer==='front'&&s===0){const m=p.ctx.getTransform(),q=v=>v&&{x:(m.a*v.x+m.c*v.y+m.e-OX)/TS,y:(OY-(m.b*v.x+m.d*v.y+m.f))/TS};ort0={kopf:q(p.head),brust:q(p.chest),sl:q(p.shoulders.l),sr:q(p.shoulders.r),hr:q(p.mainHand),hl:q(p.offHand)};}};
  try{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,CW,CH*KN);x.imageSmoothingEnabled=false;VG.figur(x,Object.assign(a,{a:winkel}),OX,OY,TS);}finally{M.layerTap=tap;M.figureDecor=deko;x.setTransform(1,0,0,1,0,0);}
  BILD[s]=EBENEN.map((_,i)=>da.has(i+1)?new Uint32Array(x.getImageData(0,(i+1)*CH,CW,CH).data.buffer):null);if(trocken&&BILD[s][2])trocknen(BILD[s][2]);if(rest){const q=new Uint32Array(x.getImageData(0,0,CW,CH).data.buffer),kopf=BILD[s][2],wa=BILD[s][6]||(BILD[s][6]=new Uint32Array(CW*CH));for(let k=0;k<q.length;k++)if((q[k]>>>24)>200){const y=(OY-(k/CW|0))/TS;if(y>61)kopf[k]=q[k];else if(y>14)wa[k]=q[k];}}if(nackt)BILD[s].forEach((t,i)=>{if(t)hautSauber(t,i===2?0:schatt,haut,a.unarmored?i===0?1:i===3||i===4?.93:0:0,a.unarmored&&s===0&&i===1);});}
 // Punkte: je Ebene und halber Einheit Höhe die zusammenhängenden Stücke; jedes Stück ist ein Zylinder
 const von=new Int32Array(EBENEN.length+1);let Px=new Float32Array(9e4),Py=new Float32Array(9e4),Pz=new Float32Array(9e4),Nx=new Float32Array(9e4),Nz=new Float32Array(9e4),Pc=new Uint32Array(9e4),Pq=new Uint8Array(9e4);
 // winkel = Kamera: dann wird je Aufruf nur die Seite neu gemalt, die man gerade sieht, die andere jedes vierte Mal; von der Seite immer beide
 K.fassen=winkel=>{Object.assign(a,quelle,{g,x:0,y:0});K.n++;const h=winkel==null||!BILD[1].length||Math.abs(Math.cos(winkel))<.5?-1:Math.cos(winkel)>=0?0:1,wer=h<0?-1:K.n%4===0?1-h:h;if(wer!==1)abnehmen(0,0);if(wer!==0)abnehmen(1,-Math.PI/4);const O=ort0,zh=9.5*(1-sm((O.hr.y-O.sr.y-2)/18));let n=0;von.fill(0);// zh: wie weit die Waffenhand vor dem Körper ist; hoch erhoben ist sie daneben

  /* Schädelkuppe (VB5-11): 1.0 malt den Kopf flach, Zeile für Zeile gerundet ergab das einen Eimer. Über der Stirn läuft er jetzt wie eine Kugel zu, hinten wird der Nacken schmaler. ob = oberste breite Zeile (Helmbüsche darüber bleiben) */
  let ob=0,un=0,ku=0,helm=!!(g.enemyGear?.armor?.helm||g.equipment?.armor?.helm);{const d=BILD[0][2]||BILD[1][2];if(d){let max=0;const br=new Float32Array(CH);for(let r=0;r<CH;r++){let a=0,b=CW-1;while(a<CW&&(d[r*CW+a]>>>24)<44)a++;if(a<CW)while((d[r*CW+b]>>>24)<44)b--;br[r]=a<CW?(b-a+1)/TS:0;if(br[r]>max)max=br[r];if(!br[r]&&max>8&&(r+1)*CW<d.length&&!d[(r+1)*CW+(CW>>1)])break;}for(let r=0;r<CH;r++)if(br[r]>max*.62){if(!ob)ob=(OY-r-.5)/TS;un=(OY-r-.5)/TS;}ku=Math.min(max*.62,(ob-un)*(helm?.46:.52));}}
  /* Legendenhelm (VB5-12): In 1.0 schweben Bügel und Busch flach über dem Kopf, im Raum ergab das einen offenen Turm. Der Aufsatz fällt weg, die Glocke wird niedriger und schließt sich, darauf sitzt ein Kamm von der Stirn bis in den Nacken in den Farben des alten Buschs */
  const KA=helm?kammFarben(BILD[0][2],ob):null,KH=KA?un+(ob-un)*.56:0,KS=.7,hoch=y=>KA&&y>KH?KH+(y-KH)*KS:y;if(KA){KA.ob=ob;}
  K.kuppe={ob:hoch(ob),un,ku:KA?ku*.86:ku,helm:helm&&!KA,zu:!!KA};if(KA){/* Farbe der Glocke für den Scheitel */const d=BILD[0][2],o=(Math.round(OY-(ob-7.4)*TS)|0)*CW,m=new Map();for(let i=0;i<CW;i++)if((d[o+i]>>>24)>200&&(d[o+i]&255)+(d[o+i]>>8&255)+(d[o+i]>>16&255)>96)m.set(d[o+i],(m.get(d[o+i])||0)+1);K.kuppe.farbe=[...m].sort((a,b)=>b[1]-a[1])[0]?.[0];}const glatze=!helm&&g.appearance.style===7;const HK=O.kopf.x;
  for(let li=0;li<EBENEN.length;li++){von[li]=n;von[li+1]=n;const name=EBENEN[li],df=BILD[0][li]||BILD[1][li],db=BILD[1][li]||df;if(!df)continue;const arm=name==='armR'?[O.sr,O.hr,zh]:name==='armL'?[O.sl,O.hl,O.hl.x>O.brust.x-4?8:-2]:null,wf=name==='weapon'||name==='grip';
   let tO=0;if(name==='torso')for(let r=0;r<CH&&!tO;r++){let a=0;for(let i=0;i<CW;i++)if((df[r*CW+i]>>>24)>=44)a++;if(a>9)tO=(OY-r-.5)/TS;}
   for(let r=0;r<CH;r++){const o=r*CW,yR=(OY-r-.5)/TS,y=name==='head'?hoch(yR):yR;if(KA&&name==='head'&&yR>ob+.01)continue;let i=0;while(i<CW){while(i<CW&&(df[o+i]>>>24)<44)i++;if(i>=CW)break;const i0=i;while(i<CW&&(df[o+i]>>>24)>=44)i++;const zug=KA&&name==='head'&&yR>ob-6.4;/* Glocke geschlossen: Lücken zwischen den alten Bügeln überspringen, Farbe aus der Zeile darunter */if(zug)for(let q=CW-1;q>i;q--)if((df[o+q]>>>24)>=44){i=q+1;break;}const i1=i,hw=(i1-i0)/2/TS,cx=((i0+i1)/2-OX)/TS;
     let hd,cz=0,eck=1,rs=1,rz=1;// halbe Tiefe, Mitte, eckig (kleiner = kastiger)
     if(name==='legs'){hd=y<5?Math.min(hw*.8,5):Math.min(hw,5.2);}
     else if(name==='torso'){/* Rumpf (VB5-12): Brustkorb gewölbt, Taille schmaler, oben laufen die Schultern zum Hals hin zu statt als Kante zu enden */const s0=O.sr.y/57.6;hd=cl(hw*.7,2,8.2)*(1+.1*Math.exp(-(((y/s0-51)/7)**2))-.1*Math.exp(-(((y/s0-37)/5)**2)));eck=.88;const t=cl((y-tO+7*s0)/(7*s0));rs=1-.36*Math.pow(t,2.4);rz=1-.3*t*t;}
     else if(name==='head'){const oben=y>O.kopf.y+10;hd=oben?Math.max(hw,7.5):hw*.95;if(y<un+2.4)hd=Math.min(hd,8.6);/* Halstuch: steht vorn und hinten nicht mehr als Brett heraus */cz=.8;eck=.7;}
     else if(name==='shield'){hd=1.6;cz=10;eck=.4;}
     else if(wf){hd=Math.min(hw,name==='grip'?3:1);cz=zh;}
     else{hd=Math.min(hw,4.4);}
     let mehr=1,nack=1;const SK=[1,1,1,1];if(name==='head'){if(yR<=ob+.01)for(let q=0;q<4;q++){const t=(yR+q/4/TS-ob+ku)/ku;SK[q]=t>0?Math.pow(1-Math.pow(Math.min(.988,t),2.7),1/2.7):1;if(q===3&&t>.5)mehr=4;/* nahe am Scheitel liegen die Zeilen zu weit auseinander: Zwischenzeilen */}const v=cl(((un+(ob-un)*.3)-yR)/((ob-un)*.3));nack=1-.2*sm(v);}
     // Vorder- und Rückseite Spalte für Spalte, dazwischen an steilen Stellen die Seitenwand aufgefüllt: keine Löcher, keine Streifen
     const TF=rund(2/eck),mitte=(i0+i1)/2,halb=(i1-i0)/2;
     for(let s=0;s<2;s++){const t=s?db:df,vz=s?-1:1,zo=zug?(Math.round(OY-(ob-7.4)*TS)|0)*CW:0,/* die Umrisslinie am Scheitel wäre von oben ein dunkler Ring */o2=name==='head'&&!helm&&y>ob-2.4&&y<=ob+.01?o+4*CW:o;let zv=0;for(let ti=i0;ti<=i1;ti++){const letzte=ti===i1,u=letzte?1:(ti+.5-mitte)/halb,ui=Math.min(256,Math.abs(u)*256|0),z0=letzte?0:hd*TF[0][ui],q=letzte?ti-1:ti;let col=t[(zug?zo:o2)+(nackt&&name!=='head'&&Math.abs(u)>.5?cl(Math.round(mitte+halb*.5*(u<0?-1:1)-.5),i0,i1-1):q)];if(zug&&K.kuppe.farbe)col=K.kuppe.farbe;else if(!wf&&hw>3&&dunkel(col)&&(ti<i0+2||ti>=i1-2)){const e=t[o+(ti<i0+2?i0+3:i1-4)];if(!dunkel(e)&&(e>>>24)>=44)col=e;}// die gemalte Umrisslinie gehört nur ins flache Bild
       if((col>>>24)<44){// Rückbild ist hier schmaler: nächster gemalter Punkt derselben Zeile, sonst Vorderseite
        let g2=0;for(let k=1;k<14;k++){const e=(t[o+q-k]>>>24)>=44?t[o+q-k]:(t[o+q+k]>>>24)>=44?t[o+q+k]:0;if(e&&(!g2||dunkel(g2)))g2=e;if(g2&&!dunkel(g2)||g2&&k>6)break;}col=g2||df[o+q];}
       if(name==='head'&&glatze&&y>ob-ku*.9&&(col&255)<HU[0]*.8)col=haut;/* Glatze: keine gemalten Umrisslinien quer über den Schädel */
       if(s&&name==='head'&&!helm&&!glatze&&(haarig(col))){/* Haar von hinten: Strähnen statt einer glatten Fläche */const q2=.8+.42*hsh((ti>>1)*3.7+(r+(hsh(ti>>1)*9|0)>>3)*17);col=mal(col,q2,q2,q2);}
       const schr=Math.max(1,Math.ceil(Math.abs(z0-zv)*TS));let nx=(u<0?-1:1)*TF[1][ui]/Math.max(hw,.5),nz=letzte?0:TF[2][ui]/hd;const nl=Math.sqrt(nx*nx+nz*nz)||1;nx/=nl;nz/=nl;
       for(let k=ti===i0?0:1;k<=schr;k++){let X=(ti+(letzte?-.25:.5)-OX)/TS,Z=vz*mix(zv,z0,k/schr)+cz;
        if(arm){const vx=arm[1].x-arm[0].x,vy=arm[1].y-arm[0].y,u2=cl(((cx-arm[0].x)*vx+(y-arm[0].y)*vy)/(vx*vx+vy*vy+.01));Z+=mix(0,arm[2],sm(u2*1.15));}
        if(name==='head'){if(s&&nack<1&&!helm){X=HK+(X-HK)*mix(1,nack,cl(-Z/4));Z=.8+(Z-.8)*nack;}}
        if(wf){const d=X-O.hr.x;X=O.hr.x+d*.8;Z+=d*.55;}// die Waffe zeigt nach vorn, nicht nur zur Seite
        for(let q2=1;q2<mehr;q2++){Px[n]=HK+(X-HK)*SK[q2];Py[n]=y+q2/4/TS;Pz[n]=.8+(Z-.8)*SK[q2];Nx[n]=nx;Nz[n]=nz*vz;Pc[n]=col|0xff000000;Pq[n]=0;if(++n>=9e4)n--;}
        if(SK[0]<1){X=HK+(X-HK)*SK[0];Z=.8+(Z-.8)*SK[0];}else if(rs<1){X*=rs;Z*=rz;}
        Px[n]=X;Py[n]=y;Pz[n]=Z;Nx[n]=nx;Nz[n]=nz*vz;Pc[n]=col|0xff000000;Pq[n]=wf?1:0;if(++n>=9e4)n--;}
       zv=z0;}}}}
   if(name==='head'&&KA)n=kammPunkte(K.kuppe,KA,HK,n,Px,Py,Pz,Nx,Nz,Pc,Pq);von[li+1]=n;}
  von[EBENEN.length]=n;K.punkte=n;K.ort=O;return K;};
 // Haltung aufheben und wieder einsetzen: ein Laufkreis lässt sich so vorab abnehmen und kostet im Film nichts mehr
 K.merken=()=>({kuppe:K.kuppe,Px:Px.slice(0,K.punkte),Py:Py.slice(0,K.punkte),Pz:Pz.slice(0,K.punkte),Nx:Nx.slice(0,K.punkte),Nz:Nz.slice(0,K.punkte),Pc:Pc.slice(0,K.punkte),Pq:Pq.slice(0,K.punkte),n:K.punkte,von:von.slice(),ort:K.ort});let eig=null;K.setzen=q=>{if(q){eig??={Px,Py,Pz,Nx,Nz,Pc,Pq};({Px,Py,Pz,Nx,Nz,Pc,Pq}=q);K.punkte=q.n;von.set(q.von);K.ort=q.ort;}else if(eig){({Px,Py,Pz,Nx,Nz,Pc,Pq}=eig);eig=null;}return K;};
 K.von=von;K.schatten=(f,L)=>{for(let i=0;i<K.punkte;i+=3)schattenPunkt(f,Px[i],Py[i],Pz[i],L);};
 // o.neig = um die Füße nach hinten geneigt (Bogenmaß), für einen, der gezerrt wird (ab VB5-2b)
 // L = Richtung zur Sonne, o.grund Grundlicht [r,g,b], o.sonne Sonnenlicht [r,g,b], o.saum Farbe des Rands im Gegenlicht
 K.malen=(P,o)=>{const ns=Math.sin(o.neig||0),nc=Math.cos(o.neig||0),E=P.E||0,ohne=o.ohne?EBENEN.indexOf(o.ohne):-1,a0=ohne<0?-1:von[ohne],a1=ohne<0?-1:von[ohne+1],{w,h,c,z}=P,L=o.licht,G0=o.grund,S0=o.sonneLicht,ca=P.ca,sa=P.sa,cp=P.cp,sp=P.sp,f=P.f,D=P.D,H=P.H,cx=P.cx,cy=P.cy,atm=o.atem||0,gegen=cl(-(L[0]*sa+L[2]*ca)*1.1),sr=o.saum[0],sg=o.saum[1],sb=o.saum[2];
  for(let i=0;i<K.punkte;i++){if(i===a0){i=a1-1;continue;}const nx=Nx[i],nz=Nz[i],nv=nx*sa+nz*ca,glanz=Pq[i];if(nv<-.12&&!glanz)continue;const y=Py[i],at=y<=34||y>=66?0:1-Math.abs(y-50)/16,br=1+atm*.02*at,x=Px[i]*br,z1=Pz[i]*(1+atm*.05*at),y1=y+atm*.35*(y<30?0:y>50?1:(y-30)*.05),zz=ns?z1*nc-y1*ns:z1,y2=ns?y1*nc+z1*ns:y1,xr=x*ca-zz*sa-E,d=D-(x*sa+zz*ca),v=y2-H,Z=d*cp-v*sp;if(Z<4)continue;const q=f/Z,px=cx+xr*q,py=cy-(v*cp+d*sp)*q,g=Math.ceil(q*1.3/TS);let X=(px-g*.5+.5)|0,Y=(py-g*.5+.5)|0;if(X<0||Y<0||X+g>w||Y+g>h)continue;
   const lam=nx*L[0]+nz*L[2]+.18,l=lam>0?(lam>.8?1:lam*1.25):0;let col=mal(Pc[i],G0[0]+S0[0]*l,G0[1]+S0[1]*l,G0[2]+S0[2]*l);
   const ra=nv<.42&&lam>.02&&gegen>0?gegen*(1-nv/.42):0;if(ra>.35){const k=Math.min(.9,ra);col=pack(mix(col&255,sr,k)|0,mix(col>>8&255,sg,k)|0,mix(col>>16&255,sb,k)|0);}
   for(let b=0;b<g;b++){let j=(Y+b)*w+X;for(let a2=0;a2<g;a2++,j++)if(Z<z[j]){z[j]=Z;c[j]=col;}}}};
 return K;}

// ---------- Mantel als Tuch ----------
const TNX=15,TNY=17;
// anker(i,n) = Kragenpunkt i von n in der Welt, stoss(x,y,z) = Ort außerhalb des Körpers oder null: für Gliederpuppen (VGPUPPE.umhang). Ohne beides wie bisher um die Mitte
function mantel(stufe,{laenge=0,anker=null,stoss=null,saeulen=null,runden=7}={}){const m=M.mantles[stufe-1],LG=laenge||(m.length+5)*1.17,n=TNX*TNY,x=new Float32Array(n),y=new Float32Array(n),z=new Float32Array(n),px=new Float32Array(n),py=new Float32Array(n),pz=new Float32Array(n),sx=new Float32Array(n),sy=new Float32Array(n),sz=new Float32Array(n),nl=new Float32Array(n);
 // Stoffbild: Farbe, Borte, Punkte, Kreuz und Kragen wie drawMantle in arena.js
 const TW=56,TH=72,c=mk(TW,TH,{willReadFrequently:true}),g=c.getContext('2d');F(g,0,0,TW,TH,m.color);for(let i=0;i<7;i++)F(g,4+i*8,0,1,TH,VG.mixHex(m.color,'#101b20',.22));const bo=stufe>25?3:2;F(g,0,0,bo,TH,m.trim);F(g,TW-bo,0,bo,TH,m.trim);F(g,0,TH-bo-1,TW,bo+1,m.trim);if(m.pattern>=1){F(g,6,0,1,TH-4,m.trim);F(g,TW-7,0,1,TH-4,m.trim);}
 if(m.pattern>=2)for(let j=14;j<TH-8;j+=11){F(g,15,j,4,4,m.trim);F(g,TW-19,j+5,4,4,m.trim);F(g,TW/2-1,j+2,2,2,m.trim);}if(m.pattern>=4)for(let i=0;i<20;i++){F(g,18+i,16+i*.8,3,2,m.trim);F(g,TW-20-i,16+i*.8,3,2,m.trim);}if(m.pattern>=3){F(g,0,0,TW,7,'#e0d9bd');for(let i=0;i<14;i++)F(g,1+i*4,2+(i&1)*2,2,2,'#fff2cf');F(g,0,6,TW,1,'#a89f80');}
 const tex=new Uint32Array(g.getImageData(0,0,TW,TH).data.buffer.slice(0)),I=(i,j)=>j*TNX+i,oben=i=>{if(anker)return anker(i,TNX);const w=mix(-1.42,1.42,i/(TNX-1));return [Math.sin(w)*12.5,60-Math.abs(Math.sin(w))*1.8,-Math.cos(w)*8.4+1.4];};
 const RX=Array.from({length:TNY},(_,j)=>mix(27,76,Math.pow(j/(TNY-1),.85))/(TNX-1)),ruheX=j=>RX[j],ruheY=LG/(TNY-1);
 for(let j=0;j<TNY;j++)for(let i=0;i<TNX;i++){const [a,b,d]=oben(i),k=I(i,j);x[k]=px[k]=a*(1+j*.05);y[k]=py[k]=b-j*ruheY;z[k]=pz[k]=d-j*.4;}
 const W={m,x,y,z,tex,quer:[1,0]};/* quer = wohin der Wind ihn spreizt (Schulterachse des Trägers) */let zeit=0;
 // wind = [x,y,z] in Einheiten je s²; der Stoff bekommt Böen und Flattern dazu
 W.schritt=(dt,wind,hub=0)=>{zeit+=dt;let r=dt;while(r>1e-5){const d=Math.min(1/60,r);r-=d;const d2=d*d,boe=.62+.38*Math.sin(zeit*1.7)+.3*Math.sin(zeit*3.9+1);
  const qx=W.quer[0]*460,qz=W.quer[1]*460;for(let j=1,k=TNX;j<TNY;j++)for(let i=0;i<TNX;i++,k++){const v=j/(TNY-1),fl=Math.sin(zeit*7.2-j*.62+i*.38)*.5+Math.sin(zeit*4.3-j*.35-i*.55)*.5,vx=(x[k]-px[k])*.985,vy=(y[k]-py[k])*.985,vz=(z[k]-pz[k])*.985;px[k]=x[k];py[k]=y[k];pz[k]=z[k];x[k]+=vx+(wind[0]*boe+fl*170*v+(i/(TNX-1)-.5)*v*qx)*d2;/* der Wind fährt hinein und spreizt ihn */y[k]+=vy+(-330+wind[1]*boe*v+fl*60*v)*d2;z[k]+=vz+(wind[2]*boe+fl*110*v+(i/(TNX-1)-.5)*v*qz)*d2;}
  for(let i=0;i<TNX;i++){const [a,b,e]=oben(i);x[i]=a;y[i]=b+hub;z[i]=e;}
  // saeulen = Körper als Säulen [ax,ay,az, vx,vy,vz, 1/Länge², Halbmesser unten, oben] in einem Zug: rechnet dasselbe wie stoss, ohne je Knoten Listen anzulegen (VB5-11)
  const SL=saeulen&&saeulen(),sn=SL?SL.length:0;
  for(let it=0;it<runden;it++){for(let j=0,k=0;j<TNY;j++){const L0=RX[j],L1=L0*.62,w0=j===0?0:.5,w1=j===0?1:.5;for(let i=0;i<TNX;i++,k++){
    if(i<TNX-1&&j>0){const o=k+1,dx=x[o]-x[k],dy=y[o]-y[k],dz=z[o]-z[k],l=Math.sqrt(dx*dx+dy*dy+dz*dz)||.01;/* seitlich darf er Falten werfen, aber nicht zum Strick werden */if(l>=L0||l<=L1){const e=(l-(l<L0?L1:L0))/l*.5,a=dx*e,b=dy*e,d=dz*e;x[k]+=a;y[k]+=b;z[k]+=d;x[o]-=a;y[o]-=b;z[o]-=d;}}
    if(j<TNY-1){const o=k+TNX,dx=x[o]-x[k],dy=y[o]-y[k],dz=z[o]-z[k],l=Math.sqrt(dx*dx+dy*dy+dz*dz)||.01,e=(l-ruheY)/l,a=e*w0,b=e*w1;x[k]+=dx*a;y[k]+=dy*a;z[k]+=dz*a;x[o]-=dx*b;y[o]-=dy*b;z[o]-=dz*b;}}}
   if(!stoss&&!SL||it>runden-3)for(let k=TNX;k<n;k++){// Körper: oben Rumpf mit Armen, unten Beine; nie durch den Boden
    const h=y[k];if(SL){let X=x[k],Y=h,Z=z[k],da=false;for(let q=0;q<sn;q+=9){const ax=SL[q],ay=SL[q+1],az=SL[q+2],vx=SL[q+3],vy=SL[q+4],vz=SL[q+5];let u=((X-ax)*vx+(Y-ay)*vy+(Z-az)*vz)*SL[q+6];u=u<0?0:u>1?1:u;const mx=ax+vx*u,my=ay+vy*u,mz=az+vz*u,dx=X-mx,dy=Y-my,dz=Z-mz,r=SL[q+7]+(SL[q+8]-SL[q+7])*u,l=dx*dx+dy*dy+dz*dz;if(l<r*r){const e=r/Math.sqrt(l+.001);X=mx+dx*e;Y=my+dy*e;Z=mz+dz*e;da=true;}}if(da){x[k]=X;y[k]=Y;z[k]=Z;}}
    else if(stoss){const q=stoss(x[k],h,z[k]);if(q){x[k]=q[0];y[k]=q[1];z[k]=q[2];}}else if(h<63&&h>-2){const a=h>28?13.2:12.2,b=h>28?9.6:8.2,q=(x[k]*x[k])/(a*a)+(z[k]*z[k])/(b*b);if(q<1){const s=1/Math.sqrt(q+.001);x[k]*=s;z[k]*=s;}}if(h<.8){y[k]=.8;px[k]=mix(px[k],x[k],.4);pz[k]=mix(pz[k],z[k],.4);}}}}};
 // neu aufhängen (nach einem versteckten Schnitt): hängt sofort glatt vom Kragen, hinten heraus
 W.haengen=(vx=0,vz=0)=>{for(let i=0;i<TNX;i++){const [a,b,e]=oben(i),mx=(oben(0)[0]+oben(TNX-1)[0])/2,mz=(oben(0)[2]+oben(TNX-1)[2])/2;for(let j=0;j<TNY;j++){const k=I(i,j),s=1+j*.045;x[k]=px[k]=mx+(a-mx)*s;y[k]=py[k]=Math.max(.8,b-j*ruheY);z[k]=pz[k]=mz+(e-mz)*s;px[k]-=vx*j/TNY/60;pz[k]-=vz*j/TNY/60;}}};
 W.schatten=(f,L)=>{for(let j=0;j<TNY-1;j++)for(let i=0;i<TNX-1;i++){const a=I(i,j),b=a+1,d=a+TNX,e=d+1;for(let u=0;u<3;u++)for(let v=0;v<3;v++){const p=u/3,q=v/3,X=mix(mix(x[a],x[b],p),mix(x[d],x[e],p),q),Y=mix(mix(y[a],y[b],p),mix(y[d],y[e],p),q),Z=mix(mix(z[a],z[b],p),mix(z[d],z[e],p),q);schattenPunkt(f,X,Y,Z,L);}}};
 const T0=[0,0,0];
 W.malen=(P,o)=>{const {w,h,c,z:ZB}=P,L=o.licht,G0=o.grund,S0=o.sonneLicht;for(let k=0;k<n;k++){P.ort(x[k],y[k],z[k],T0);sx[k]=T0[0];sy[k]=T0[1];sz[k]=T0[2];}
  // Licht je Knoten aus der Stoffrichtung; von hinten scheint die Sonne durch
  for(let j=0;j<TNY;j++)for(let i=0;i<TNX;i++){const a=I(Math.max(0,i-1),j),b=I(Math.min(TNX-1,i+1),j),d=I(i,Math.max(0,j-1)),e=I(i,Math.min(TNY-1,j+1)),ux=x[b]-x[a],uy=y[b]-y[a],uz=z[b]-z[a],vx=x[e]-x[d],vy=y[e]-y[d],vz=z[e]-z[d];let qx=uy*vz-uz*vy,qy=uz*vx-ux*vz,qz=ux*vy-uy*vx;const l=Math.hypot(qx,qy,qz)||1;nl[I(i,j)]=(qx*L[0]+qy*L[1]+qz*L[2])/l;}
  const kx=P.sa*P.D+P.ca*(P.E||0),kz=P.ca*P.D-P.sa*(P.E||0);
  const LA=[],LN=[];for(let i=0;i<7;i++)for(let q=0;q<3;q++){const v=G0[q]+S0[q]*i/6;LA.push(v);LN.push(v*.62);}
  const drei=(a,b,d,ua,va,ub,vb,ud,vd)=>{const x0=sx[a],y0=sy[a],x1=sx[b],y1=sy[b],x2=sx[d],y2=sy[d],ar=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(Math.abs(ar)<.01||sz[a]<4||sz[b]<4||sz[d]<4)return;
   // welche Seite sieht die Kamera? Innenseite ist dunkler Stoff ohne Muster
   const ux=x[b]-x[a],uy=y[b]-y[a],uz=z[b]-z[a],vx=x[d]-x[a],vy=y[d]-y[a],vz=z[d]-z[a],qx=uy*vz-uz*vy,qy=uz*vx-ux*vz,qz=ux*vy-uy*vx,aussen=qx*(kx-x[a])+qy*(P.H-y[a])+qz*(kz-z[a])<0;
   const X0=Math.max(0,Math.floor(Math.min(x0,x1,x2))),X1=Math.min(w-1,Math.ceil(Math.max(x0,x1,x2))),Y0=Math.max(0,Math.floor(Math.min(y0,y1,y2))),Y1=Math.min(h-1,Math.ceil(Math.max(y0,y1,y2))),ia=1/ar;
   /* zeilenweise mit festen Schritten, Licht in sieben Stufen aus einer Tafel */const dp=(y1-y2)*ia,dq=(y2-y0)*ia,za=sz[a],zb=sz[b],zd=sz[d],na=nl[a],nb=nl[b],nd=nl[d],vz2=aussen?-1:1,LT=aussen?LA:LN;
   for(let Y=Y0;Y<=Y1;Y++){const fx=X0+.5,fy=Y+.5;let p=((x1-fx)*(y2-fy)-(x2-fx)*(y1-fy))*ia,q=((x2-fx)*(y0-fy)-(x0-fx)*(y2-fy))*ia,j=Y*w+X0,in1=false;for(let X=X0;X<=X1;X++,j++,p+=dp,q+=dq){const r=1-p-q;if(p<-.001||q<-.001||r<-.001){if(in1)break;continue;}in1=true;const Z=p*za+q*zb+r*zd;if(Z>=ZB[j])continue;
     const u=p*ua+q*ub+r*ud,v=p*va+q*vb+r*vd,ti=u<=0?0:u*TW>=TW-1?TW-1:u*TW|0,tj=v<=0?0:v*TH>=TH-1?TH-1:v*TH|0,col=tex[tj*TW+ti];if(!(col>>>24))continue;/* Riss im Stoff (VB5-6) */const lt=(p*na+q*nb+r*nd)*vz2;let l=lt>0?.15+lt*1.1:-lt*.42;const k=(l>1?6:l*6+.5|0)*3,R3=(col&255)*LT[k],G3=(col>>8&255)*LT[k+1],B3=(col>>16&255)*LT[k+2];
     ZB[j]=Z;c[j]=0xff000000|(B3>255?255:B3)<<16|(G3>255?255:G3)<<8|(R3>255?255:R3);}}};
  for(let j=0;j<TNY-1;j++)for(let i=0;i<TNX-1;i++){const a=I(i,j),b=a+1,d=a+TNX,e=d+1,u0=i/(TNX-1),u1=(i+1)/(TNX-1),v0=j/(TNY-1),v1=(j+1)/(TNY-1);drei(a,b,d,u0,v0,u1,v0,u0,v1);drei(b,e,d,u1,v0,u1,v1,u0,v1);}
  // Quasten am Saum
  if(m.pattern>=4)for(let i=0;i<TNX;i+=1){const k=I(i,TNY-1);if(sz[k]<9)continue;/* dicht vor der Linse: Tausende Punkte neben dem Bild (VB5-12) */const q=P.f/sz[k],b=Math.max(1,Math.round(q*1.1)),l=Math.max(1,Math.round(q*4));const col=mal(packHex(m.trim),G0[0]+S0[0]*.6,G0[1]+S0[1]*.6,G0[2]+S0[2]*.6);for(let v=0;v<l;v++)for(let u=0;u<b;u++){const X=(sx[k]+u)|0,Y=(sy[k]+v)|0;if(X>=0&&Y>=0&&X<w&&Y<h&&sz[k]<ZB[Y*w+X]){ZB[Y*w+X]=sz[k];c[Y*w+X]=col;}}}};
 return W;}

// ---------- Dinge im Raum: aufrechte Bilder (Speere, Standarten), Punkte (Staub, Funken) ----------
function ding(c,o){const g=c.getContext('2d',{willReadFrequently:true}),d=new Uint32Array(g.getImageData(0,0,c.width,c.height).data.buffer.slice(0));return {w:c.width,h:c.height,d,m:o.m||1,x:o.x,z:o.z,y:o.y||0,fuss:o.fuss??c.width/2};}// m = Einheiten je Punkt
const D0=[0,0,0];
function dingMalen(P,q,o){P.ort(q.x,q.y,q.z,D0);const Z=D0[2];if(Z<14)return;const s=P.f/Z*q.m,x0=Math.round(D0[0]-q.fuss*s),y1=Math.round(D0[1]),w=Math.round(q.w*s),h=Math.round(q.h*s),nah=cl((P.D-Z-30)/60),gd=o.grund,sd=o.sonneLicht,k=mix(1,.5,nah),r=(gd[0]+sd[0]*.45)*k,g=(gd[1]+sd[1]*.45)*k,b=(gd[2]+sd[2]*.45)*k;
 for(let v=0;v<h;v++){const Y=y1-h+v;if(Y<0||Y>=P.h)continue;const tv=(v/s|0)*q.w;for(let u=0;u<w;u++){const X=x0+u;if(X<0||X>=P.w)continue;const col=q.d[tv+(u/s|0)];if((col>>>24)<120)continue;const j=Y*P.w+X;if(Z<P.z[j]){P.z[j]=Z;P.c[j]=mal(col,r,g,b);}}}}
function punkt(P,x,y,z,gr,col,misch=1){P.ort(x,y,z,D0);const Z=D0[2];if(Z<8)return;const g=Math.max(1,Math.round(P.f/Z*gr)),X=Math.round(D0[0]),Y=Math.round(D0[1]);for(let v=0;v<g;v++)for(let u=0;u<g;u++){const a=X+u,b=Y+v;if(a<0||b<0||a>=P.w||b>=P.h)continue;const j=b*P.w+a;if(Z<P.z[j]){const c=P.c[j];P.c[j]=misch>=1?col:pack(mix(c&255,col&255,misch)|0,mix(c>>8&255,col>>8&255,misch)|0,mix(c>>16&255,col>>16&255,misch)|0);}}}
window.VGDREH={Puffer,arena,arenaMalen,Schatten,schattenPunkt,koerper,mantel,ding,dingMalen,punkt,pack,packHex,RW};
})();
