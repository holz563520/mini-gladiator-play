'use strict';
// WAS DIE DATEI TUT: Zwischenszene „Taken“ der Vorgeschichte (INTRO_FAHRPLAN.md, VB5-2b), zehn Sekunden zwischen Verjüngung und Münze. Kein Erzähler, kein Lied, nur Geräusche.
//  0,00 kerze  aus der Pupille springt eine Flamme auf; die Kamera weicht zurück: er am Tisch, davor ein geschnitzter Gladiator, dessen Schatten riesig an der Wand steht. Hufe, Hunde, Fackelschein durch die Türritzen
//  2,95 augen  Großaufnahme: die Lichtstreifen wandern über sein Gesicht, er schaut zur Tür. Stille
//  3,95 geholt eine einzige Einstellung: die Tür fliegt auf, der Luftzug löscht die Kerze, er flieht auf die Kamera zu, die Hand mit den Ringen schlägt auf seine Schulter, rückwärts reißt es ihn hinaus. Am Türpfosten hält er
//              sich fest, bis die Finger einzeln abrutschen. Die Kamera schießt hinterher, einmal um ihn herum: hinter ihm brennt sein Haus. Über seinen Kopf hinweg in seinen Blick, das Dach stürzt ein, zwei Fäuste ziehen den Sack zu
//  9,40 schwarz ein Herzschlag. Aus diesem Schwarz dreht sich die Münze (vorgeschichte-02.js)
// · Licht: erst wird alles in voller Farbe gemalt, dann rechnet licht() je Bildpunkt aus Abstand und Schatten eine von neun festen Helligkeiten (STUFE), an den Grenzen gerastert. Kein Verlauf, keine Unschärfe. Kerze, Fackeln und Brand
//   sind echte Lichtquellen: ihre Schatten (Tisch, Spielzeug, Männer in der Tür, Türritzen) entstehen von selbst. Flammen sind kleine Feuerbilder aus acht Farben (feuer()).
// · Hand, Ringe, Ärmel, Mantel sind die des Käufers aus Sequenz 2. Von ihm sieht man auch hier nur Umriss, Rücken und Hand.
(()=>{
const VG=window.VG,{cl,sm,mix,rampe,hsh,mk,F,bahn,TAU,B,G}=VG,M=window.MG;
let D,R,P,MU=null,HELD=null,GES=null,GF=null,HAUT,HAUTK,AERMEL,BORTE,LEDER,EISEN,WACHS,HOLZ,STROH,FAUST,AERMELD;
const PI=Math.PI,pack=(r,g,b)=>(255<<24|b<<16|g<<8|r)>>>0,BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47);
const X=c=>c.getContext('2d',{willReadFrequently:true});
// ---------- Lage: Boden y = 0, Haus x −95…80, z −62…70, Tür in der Wand x = 80 (z −14…24, 76 hoch), draußen geht es nach +x ----------
const TZ0=-14,TZ1=24,TH=76,WX=80,KERZE=[-14,38.6,38],TOY=[-20.5,30,13],KAM_Z=70;
const ANFANG=3.95,KNALL=4.06,HANDAUF=5.14,RISS=5.42,HALT=6.2,LOS=6.6,STURZ=8.5,SACKAB=8.86,DUNKEL=9.45,ENDE=10;

// ---------- Licht in festen Stufen ----------
const STUFE=[[.075,.085,.17],[.15,.14,.235],[.27,.195,.235],[.42,.275,.225],[.6,.385,.25],[.8,.53,.315],[1.0,.71,.42],[1.16,.93,.62],[1.32,1.16,.88]],LR=new Uint8Array(9*256),LG=new Uint8Array(9*256),LB=new Uint8Array(9*256);
STUFE.forEach((s,i)=>{for(let v=0;v<256;v++){LR[i<<8|v]=Math.min(255,v*s[0]+(i?0:2));LG[i<<8|v]=Math.min(255,v*s[1]+(i?0:2));LB[i<<8|v]=Math.min(255,v*s[2]+(i?0:5));}});
// Türmaske: was durch die Türöffnung scheint. 2 Punkte je Einheit; geschlossen nur die Ritzen
const MW=(TZ1-TZ0)*2,MH=TH*2,TUER=new Uint8Array(MW*MH),RITZ=new Uint8Array(MW*MH);
for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const u=x%15,n=x/15|0,kr=Math.sin(y*.09+n*2)*.8;RITZ[y*MW+x]=x<2||x>MW-3||y<2||y>MH-4||n>0&&u+kr<1.5||(Math.hypot((x-37)*.8,(y-104)*1.2)<4)||(n===3&&Math.hypot(x-51,(y-66)*.35)<3.2)?1:0;}
// Lichter {x,y,z,k,r2} und Schattenwerfer {a:'x'|'z', w: Lage der Ebene, u,y: Fußpunkt, s: Einheit je Punkt, b: Bild} gelten für alle Lichter, die auf der anderen Seite der Ebene stehen
// Gerechnet wird je Block von 2 × 2 Punkten, einzeln nur, wo die Tiefe springt (Kanten bleiben scharf); gerastert wird jeder Punkt für sich
const LP=new Float64Array(6*8),WP=[];let nl=0,nw=0,TI1=0,TA=0;
function hell1(px,py,pz){const drau=px>WX+.5;let I=drau?px<WX+45&&TI1>TA?TA+(TI1-TA)*(1-(px-WX)/45):TA:TI1;for(let i=0;i<nl;i++){const o=i*8,ex=LP[o]-px,ey=LP[o+1]-py,ez=LP[o+2]-pz,q0=1+(ex*ex+ey*ey+ez*ez)*LP[o+4];if(q0>LP[o+6])continue;
   if((LP[o]>WX)!==drau){const s=(WX-px)/ex,my=(py+ey*s)*2|0,mx=(pz+ez*s-TZ0)*2|0;if(mx<0||my<0||mx>=MW||my>=MH||!TUER[my*MW+mx])continue;}
   if(LP[o+5]&&py<29.5){const s=(30-py)/ey,tx=px+ex*s,tz=pz+ez*s;if(tx>-33&&tx<33&&tz>9&&tz<43)continue;}
   let zu=false;for(let k=0;k<nw;k++){const W=WP[k],ww=W.w;let s,u;if(W.a){if(pz>ww-W.ab||LP[o+2]<ww)continue;s=(ww-pz)/ez;u=px+ex*s;}else{const d=ww-px;if((d>0)===(LP[o]<ww)||(d<0?-d:d)<W.ab)continue;s=d/ex;u=pz+ez*s;}const bx=(u*W.e+W.ox)|0;if(bx<0||bx>=W.bw)continue;const by=(W.oy-(py+ey*s)*W.e)|0;if(by>=0&&by<W.bh&&W.d[by*W.bw+bx]){zu=true;break;}}
   if(!zu)I+=LP[o+3]/q0;}return I;}
const B8=new Float64Array(16);BAY.forEach((v,i)=>{B8[i]=v*.5+.5;});
// Ruhe (VB5-14): Jeder Bildpunkt merkt sich seine Lichtstufe und wechselt erst, wenn das Licht deutlich (TRAEG Stufen) darüber hinaus ist. Vorher sprangen beim Flackern der Kerze überall Rasterpunkte hin und her
let STU=null,INNEN=false;const TRAEG=.42,ruheAuf=n=>{if(STU?.length!==n)STU=new Int8Array(n).fill(-1);},stufeRuhig=(M,j,v)=>{const a=M[j];if(a>=0&&v>a-TRAEG&&v<a+1+TRAEG)return a;return M[j]=v<0?0:v>8?8:v|0;};
function punktLicht(c,j,I,Y,X0){const v=I*8+B8[(Y&3)*4+(X0&3)];let n=STU[j];if(n<0||v<=n-TRAEG||v>=n+1+TRAEG)STU[j]=n=v<0?0:v>8?8:v|0;n<<=8;const q=c[j];let r=q&255,g=q>>8&255,b=q>>16&255;if(INNEN?r<96&&g>=r-1&&g<r+24&&g>=b:r<62&&g>r+3&&g<78){r=INNEN?74:44;g=INNEN?46:34;b=INNEN?34:28;}/* 1.0 malt Umrisse dunkelgrün: im Feuerlicht dunkelbraun */c[j]=0xff000000|LB[n|b]<<16|LG[n|g]<<8|LR[n|r];}
// Kein Punkt blitzt nur für ein Bild auf: Ein leicht anderer Farbwert (nächste Lichtstufe, Maserung) gilt erst, wenn er ein zweites Mal kommt, also höchstens ein Bild später. Kräftige Unterschiede (Kanten, Augen, Umrisse) gelten sofort, darum verschmiert nichts
const RU={},GRENZE=125;
function beruhigen(c,n){let o=RU[n];if(o?.z.length!==c.length||o.neu){RU[n]={z:c.slice(),r:c.slice(),w:new Uint8Array(c.length)};return;}const {z,r,w}=o;for(let j=0,l=c.length;j<l;j++){const v=c[j],a=z[j];if(v===a){w[j]=0;r[j]=v;continue;}if(!w[j]&&v!==r[j]){const x=(v&255)-(a&255),y=(v>>8&255)-(a>>8&255),e=(v>>16&255)-(a>>16&255);if((x<0?-x:x)+(y<0?-y:y)+(e<0?-e:e)<GRENZE){w[j]=1;r[j]=v;c[j]=a;continue;}}w[j]=0;z[j]=r[j]=v;}}
function licht(Q,S){const {w,h,c,z,ca,sa,cp,sp,cx,cy}=Q,f1=1/Q.f,CX=Q.C[0],CY=Q.C[1],CZ=Q.C[2],WU=S.wurf;nl=S.lichter.length;nw=WU.length;ruheAuf(w*h);INNEN=Q.C[0]<WX;TI1=S.innen;TA=S.aussen;
 S.lichter.forEach((L,i)=>{const o=i*8;LP[o]=L.x;LP[o+1]=L.y;LP[o+2]=L.z;LP[o+3]=L.k;LP[o+4]=L.r2;LP[o+5]=L.tisch?1:0;LP[o+6]=L.k/.03;});WU.forEach((W,k)=>{const q=W.b,e=q.bp/W.s;WP[k]={a:W.a?1:0,w:W.w,ab:W.ab||(W.a?8:13),e,ox:q.ox-W.u*e,oy:q.oy+W.y*e,bw:q.w,bh:q.h,d:q.d};});
 for(let Y=0;Y<h;Y+=2){const b=(cy-Y-1)*f1,vz=cp+b*sp,dy=b*cp-sp,zw=Y+1<h?w:0;let j=Y*w;for(let X0=0;X0<w;X0+=2,j+=2){const re=X0+1<w?1:0,z0=z[j],z1=z[j+re],z2=z[j+zw],z3=z[j+zw+re];if(z0>1e5&&z1>1e5&&z2>1e5&&z3>1e5)continue;const a=(X0+1-cx)*f1,ex=a*ca-vz*sa,ez=-a*sa-vz*ca,to=z0*.02;let I=z0>1e5?0:hell1(CX+ex*z0,CY+dy*z0,CZ+ez*z0);if(z0<1e5)punktLicht(c,j,I,Y,X0);
   if(re&&z1<1e5)punktLicht(c,j+1,z1-z0<to&&z0-z1<to?I:hell1(CX+ex*z1,CY+dy*z1,CZ+ez*z1),Y,X0+1);if(zw){if(z2<1e5)punktLicht(c,j+zw,z2-z0<to&&z0-z2<to?I:hell1(CX+ex*z2,CY+dy*z2,CZ+ez*z2),Y+1,X0);if(re&&z3<1e5)punktLicht(c,j+zw+1,z3-z0<to&&z0-z3<to?I:hell1(CX+ex*z3,CY+dy*z3,CZ+ez*z3),Y+1,X0+1);}}}}

// ---------- Feuer ----------
// Kleines Feuerbild: Hitze steigt Zeile für Zeile auf, wird schwächer und weht zur Seite; acht feste Farben
const GLUT=['','#3d0f10','#761a12','#b23318','#dd5a1c','#f4932a','#ffc84a','#fff0ae'].map((h,i)=>i?VG.rgb(h):0).map(v=>v?pack(...v):0),FARB=new Uint32Array(64);for(let i=0;i<64;i++)FARB[i]=GLUT[i<5?0:i<10?1:i<16?2:i<23?3:i<30?4:i<38?5:i<47?6:7];
const ZUF=new Float32Array(16384);{let z=77171;for(let i=0;i<16384;i++)ZUF[i]=(z=z*48271%2147483647)/2147483647;}
function feuer(w,h,kalt){const v=new Uint8Array(w*h),d=new Uint32Array(w*h),o={w,h,S:[{w,h,d,s:31-Math.clz32(w)}],saat:new Uint8Array(w*h),top:1,uhr:0,wind:0};let z=0;const r=()=>ZUF[z=z+1&16383];
 o.schritt=(dt,k=1)=>{o.uhr+=dt;let n=0;z=z+(o.uhr*7919|0)&16383;if(o.uhr<=1/24)return;while(o.uhr>1/24&&n++<3){o.uhr-=1/24;const s=o.saat;for(let i=0;i<v.length;i++)if(s[i]&&r()<.82)v[i]=Math.max(v[i],Math.min(58,s[i]*k*(.65+r()*.5)));
   for(let y=Math.max(1,o.top);y<h;y++)for(let x=0;x<w;x++){const e=v[y*w+x];if(!e){v[(y-1)*w+x]&&(v[(y-1)*w+x]=0);continue;}const q=r(),a=((x+(q<.3?-1:q>.72?1:0)+(r()<o.wind?1:0))+w)%w;v[(y-1)*w+a]=e>0?Math.max(0,e-(r()*kalt*2|0)):0;}
   for(let x=0;x<w;x++)if(!s[(h-1)*w+x])v[(h-1)*w+x]=0;}let i0=0;while(i0<v.length&&!v[i0])i0++;o.top=(i0/w|0)-1;for(let i=0;i<v.length;i++)d[i]=FARB[v[i]];};
 return o;}
const HOF=['','#1a1428','#2c1826','#451d22','#642518','#863416'].map(h=>h?pack(...VG.rgb(h)):0);let FB=null;// Brand am Giebel, am Boden, Fackel
const HM=4,FIRST=150,TRAUF=88,dachY=(z,first=FIRST)=>first-(first-TRAUF)*Math.abs(z-HM)/70;
function saaten(first,k){const s=FB.dach.saat;s.fill(0);for(let x=0;x<128;x++){const z=(HM+96)-x*1.5,y=dachY(z,first);if(Math.abs(z-HM)>84)continue;const an=k*1.5-Math.abs(z-HM+20)/84;/* frisst sich vom First nach außen */if(an<=0)continue;const r=128-Math.round(y/1.5);for(let j=0;j<4;j++)if(hsh(x*3.3+j)<.4+an*.4)s[(r+j)*128+x]=Math.min(56,20+an*24*(.7+hsh(x>>2)*.6));}}
// aufrechtes Bild, zur Kamera gedreht
const EI=[[0,0,0],[0,0,0],[0,0,0],[0,0,0]];
function tafelBild(Q,x,y,z,w,h,m,o){const a=Q.ca*w/2,b=-Q.sa*w/2,U=[[0,m.h-.01],[m.w-.01,m.h-.01],[m.w-.01,0],[0,0]];EI[0]=[x-a,y,z-b];EI[1]=[x+a,y,z+b];EI[2]=[x+a,y+h,z+b];EI[3]=[x-a,y+h,z-b];R.flaeche(Q,EI,U,m,{beid:1,...o});}
const T0=[0,0,0];
// Kerzenflamme, in groben Punkten: blau am Docht, weiß, gelb, orange. h Höhe in Einheiten
const FL4=[pack(255,246,196),pack(255,208,92),pack(240,138,44),pack(196,72,28),pack(84,112,200)];
function flamme(Q,x,y,z,h,k,wind){if(k<.03)return;Q.ort(x,y,z,T0);const s=Q.f/T0[2],Z=T0[2]-1.5,c=Math.max(1,Math.round(s*.2)),n=Math.round(h*k*s/c),{w,h:H,c:C,z:ZB}=Q,X0=Math.round(T0[0]/c),Y0=Math.round(T0[1]/c);for(let j=0;j<n;j++){const u=(j+.5)/n,b=Math.sin(Math.min(1,u*1.32+.22)*PI*.96)*h*.2*s/c*(.55+.45*k),o=wind*u*u*h*s/c;for(let i=Math.floor(o-b);i<=Math.ceil(o+b);i++){const q=Math.abs(i-o)/Math.max(.6,b);if(q>1)continue;const f=u<.13&&q>.3?4:q<.5-u*.35?0:q<.82-u*.4?1:u>.86||q>.93?3:2,xa=(X0+i)*c,ya=(Y0-j)*c;for(let v=0;v<c;v++)for(let t=0;t<c;t++){const a=xa+t,e=ya+v;if(a<0||e<0||a>=w||e>=H)continue;const m=e*w+a;if(Z<ZB[m]){C[m]=FL4[f];ZB[m]=Z;}}}}}
// Rauch: gerasterte Ballen, deckt nur einen Teil der Punkte
function wolke(Q,x,y,z,r,f,a){Q.ort(x,y,z,T0);const Z=T0[2];if(Z<12)return;const s=Q.f/Z,g=Math.max(1,Math.round(s*.75)),n=Math.ceil(r*s/g),X0=Math.round(T0[0]/g),Y0=Math.round(T0[1]/g),{w,h,c,z:ZB}=Q;for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const q=(i*i+j*j)/(n*n+.1);if(q>1)continue;const u=X0+i,v=Y0+j;if(BAY[((v&3)*4+(u&3))]+.5>a*(1.25-q))continue;const xa=u*g,ya=v*g;for(let e=0;e<g;e++)for(let t=0;t<g;t++){const p=xa+t,o=ya+e;if(p<0||o<0||p>=w||o>=h)continue;const m=o*w+p;if(Z<ZB[m])c[m]=f;}}}

// ---------- Muster ----------
function lehm(w,h,saat,farbe='#a5825c'){const c=mk(w,h,{willReadFrequently:true}),g=X(c),du=VG.mixHex(farbe,'#4a3020',.4),he=VG.mixHex(farbe,'#f0d8b0',.3);F(g,0,0,w,h,farbe);for(let i=0;i<w*h/90;i++){const n=hsh(i*1.7+saat);F(g,hsh(i*3.1+saat)*w|0,hsh(i*5.3+saat)*h|0,3+n*9|0,1+(n*2|0),n<.5?VG.mixHex(farbe,du,.4):VG.mixHex(farbe,he,.45));}
 for(let i=0;i<5;i++){let x=hsh(i*7+saat)*w,y=hsh(i*9+saat)*h;for(let j=0;j<16;j++){F(g,x|0,y|0,1,2,du);x+=hsh(i*31+j)*3-1.4;y+=2;}}return c;}
function bretter(w,h,b,farbe,saat,quer){const c=mk(w,h,{willReadFrequently:true}),g=X(c),L=quer?h:w,T=quer?w:h,f=(a,e,p,q,col)=>quer?F(g,e,a,q,p,col):F(g,a,e,p,q,col);for(let i=0;i<L;i+=b){const n=hsh(i*1.9+saat),k=VG.mixHex(farbe,n<.5?'#2c1a0e':'#d8b080',.1+n*.14);f(i,0,b,T,k);f(i+b-1,0,1,T,'#22140b');f(i,0,1,T,VG.mixHex(k,'#f0d0a0',.25));for(let j=0;j<T/8;j++)f(i+2+(hsh(i+j*3)*(b-4)|0),hsh(i*7+j)*T|0,1,6+(hsh(j)*16|0),VG.mixHex(k,'#22140b',.4));}return c;}
function strohBild(){const c=mk(256,128,{willReadFrequently:true}),g=X(c);/* unten ausgefranst: jede Strähne endet anderswo */for(let y=112;y>-24;y-=11)for(let x=0;x<256;x+=3){const n=hsh(x*1.7+y*3.1),l=16+n*9,f=n<.25?'#6b5230':n<.6?'#8f7040':n<.88?'#ab8a50':'#c9a864';F(g,x,y,3,l,VG.mixHex(f,'#1e140a',.35));F(g,x,y,2,l-2,f);if(n>.7)F(g,x,y,1,l-6,'#d8bc7a');}return R.bild(c);}
const K15=1.5;
function giebel(innen){const c=mk(256,256,{willReadFrequently:true}),g=X(c);g.drawImage(lehm(256,256,innen?5:9,innen?'#a07c58':'#b08c64'),0,0);const u=z=>Math.round((innen?z+62:74-z)*K15),v=y=>256-Math.round(y*K15),kasten=(z0,z1,y0,y1,f)=>{const a=Math.min(u(z0),u(z1)),b=Math.max(u(z0),u(z1));if(f)F(g,a,v(y1),b-a,v(y0)-v(y1),f);else g.clearRect(a,v(y1),b-a,v(y0)-v(y1));};
 // Fachwerk, Feldsteine unten
 for(let x=0;x<256;x+=15)for(let y=0;y<2;y++){const n=hsh(x+y*41);F(g,x+(y?7:0),238+y*9,14,8,n<.4?'#7d766c':n<.8?'#8f877a':'#6b645c');F(g,x+(y?7:0),238+y*9,14,1,'#a8a092');}
 for(const z of [-62,-22,32,70])kasten(z-2.2,z+2.2,0,innen?88:200,'#4f3520');kasten(-70,78,84,89,'#4f3520');kasten(-70,78,58,61,'#5b3f27');if(!innen)for(let i=0;i<4;i++)kasten(HM-60+i*40-1.6,HM-60+i*40+1.6,88,150,'#4f3520');
 // Rahmen und Öffnungen: Tür, zwei Fenster
 kasten(TZ0-4,TZ1+4,0,TH+4,'#5f4228');kasten(TZ0-4,TZ1+4,TH+3,TH+4,'#86623c');kasten(TZ0,TZ1,-1,TH);for(const z of [-40,48]){kasten(z-10,z+10,34,56,'#5f4228');kasten(z-8,z+8,36,54);for(const s of [-3,3])kasten(z+s-.7,z+s+.7,36,54,'#3a2616');}
 if(innen){// Kerben am Türpfosten: wie groß er in jedem Jahr war
  for(let i=0;i<8;i++){const y=30+i*4.6+hsh(i)*1.2;F(g,u(TZ1)+1,v(y),i%3?3:5,1,'#2a180c');}for(let i=0;i<3;i++)F(g,120+i*0+hsh(i)*90|0,60+i*20,2,1,'#c9a070');}
 else for(let y=0;y<256;y++){const yy=(256-y)/K15;if(yy<=TRAUF)continue;const hb=70*(1-(yy-TRAUF)/(FIRST-TRAUF));for(let x=0;x<256;x++)if(Math.abs(74-(x+.5)/K15-HM)>hb)g.clearRect(x,y,1,1);}
 return R.bild(c);}
function tuerBild(){const c=mk(64,128,{willReadFrequently:true}),g=X(c);g.drawImage(bretter(64,128,13,'#6d4a2c',4),0,0);F(g,0,18,64,9,'#4a3220');F(g,0,96,64,9,'#4a3220');for(const y of [18,96])for(let x=4;x<64;x+=13){F(g,x+3,y+3,3,3,'#8b8a84');}F(g,52,60,6,8,'#77746c');const d=g.getImageData(0,0,64,128);for(let y=0;y<128;y++)for(let x=0;x<64;x++)if(RITZ[Math.min(MH-1,(127-y)*MH/128|0)*MW+Math.min(MW-1,x*MW/64|0)]&&!(y>17&&y<27||y>95&&y<105))d.data[(y*64+x)*4+3]=0;g.putImageData(d,0,0);return R.bild(c);}
function erde(){const c=mk(256,256,{willReadFrequently:true}),g=X(c);F(g,0,0,256,256,'#6f7044');for(let i=0;i<2600;i++){const n=hsh(i*1.3),x=hsh(i*2.1)*256|0,y=hsh(i*3.7)*256|0;F(g,x,y,2+n*5|0,1+(i%3===0),['#61663c','#7d7c4c','#565c36','#8c875a','#746a44'][i%5]);if(i%9===0)F(g,x,y-2,1,3,'#96965c');}return R.bild(c);}
function wegBild(){const c=mk(256,64,{willReadFrequently:true}),g=X(c);for(let x=0;x<256;x+=2){const a=5+Math.sin(x*TAU/128)*2+hsh(x)*4|0,b=58+Math.sin(x*TAU/85.33+1)*2+hsh(x*3)*4|0;F(g,x,a,2,b-a,'#9a7a50');}for(let i=0;i<520;i++){const x=hsh(i*1.1)*256|0,y=10+hsh(i*2.3)*44|0;F(g,x,y,2+(hsh(i)*5|0),1,i%3?'#87683f':'#b09060');}for(const y of [20,42])for(let x=0;x<256;x+=3)F(g,x,y+Math.sin(x*TAU/256)*2,3,2,'#7a5c38');return R.bild(c);}
function dielen(){return R.bild(bretter(128,128,16,'#7c5a38',8,true));}
function nacht(){const c=mk(256,256,{willReadFrequently:true}),g=X(c),FA=['#070a1c','#0a0f26','#0e1530','#131d3b','#1a2746','#233250','#2d3c58'],GR=[70,112,146,174,198,220,256];for(let k=0,o=0;k<FA.length;o=GR[k++]){F(g,0,o,256,GR[k]-o,FA[k]);if(k)for(let x=0;x<256;x+=4){F(g,x,o-2,2,2,FA[k]);F(g,x+2,o-5,2,2,FA[k]);}}
 for(let i=0;i<90;i++)F(g,(hsh(i*3.3)*128|0)*2,(hsh(i*7.7)*88|0)*2,hsh(i)<.12?2:1,1,hsh(i)<.3?'#e8ecff':'#8a96c0');
 for(let x=0;x<256;x+=2){const h=26+Math.sin(x*TAU/128)*7+Math.sin(x*TAU/51.2+1)*4+hsh(x>>2)*2|0;F(g,x,256-h,2,h,'#0c1120');}return R.bild(c);}
function baum(saat){const c=mk(64,128,{willReadFrequently:true}),g=X(c);F(g,29,80,6,48,'#4a3524');F(g,30,80,2,48,'#6a4e34');for(let i=0;i<150;i++){const w=hsh(i*3.1+saat)*TAU,r=Math.sqrt(hsh(i*5.3+saat)),x=32+Math.cos(w)*r*24,y=46+Math.sin(w)*r*38,n=hsh(i+saat);F(g,x-5,y-3,10,7,n<.4?'#3f4a2c':n<.8?'#505a38':'#66704a');}return c;}

// ---------- Vorbereiten ----------
let BAU=null;const vorab=()=>BAU??=(async()=>{D=window.VGDREH;R=window.VGRAUM;P=D.Puffer();const luft=VG.luft;MU={};
 HAUTK=R.toene('#c8966c',9,.2);AERMEL=R.toene('#6e2028',9);BORTE=R.toene('#d8a838');LEDER=R.toene('#7a4a28',7);EISEN=R.toene('#8d9184',7);WACHS=R.toene('#e2d2a6',5,.3);HOLZ=R.toene('#7a5230',6,.2);STROH=R.toene('#a58450',6,.2);FAUST=R.toene('#9a6444',9,.2);AERMELD=R.toene('#5a1c22',9);
 MU.wand=R.bild(lehm(256,128,3));MU.vorn=giebel(true);await luft();MU.giebel=giebel(false);await luft();MU.tuer=tuerBild();MU.diele=dielen();MU.holz=R.bild(bretter(64,64,16,'#80582f',2));MU.balken=R.bild(bretter(64,64,32,'#5a3d24',6,true));await luft();MU.stroh=strohBild();MU.erde=erde();MU.weg=wegBild();await luft();MU.nacht=nacht();MU.baum=[1,2,3].map(s=>R.bild(baum(s*17)));
 {const c=mk(64,64,{willReadFrequently:true}),g=X(c);/* Bord mit Krügen, darunter ein Mantel am Haken */F(g,2,24,60,3,'#5a3d24');F(g,2,24,60,1,'#86623c');for(const [x,s,f] of [[9,.9,'#a0573a'],[24,1.15,'#b5683f'],[40,.8,'#8c4a32'],[53,1,'#a86a44']])for(let y=0;y<18*s;y++){const u=y/(18*s),b=u<.15?3:u<.28?2:Math.sin((u-.28)/.72*2.6+.3)*5.4*s;F(g,x-b,24-18*s+y,b*2,1,VG.mixHex(f,'#3a1a10',.35));F(g,x-b+1,24-18*s+y,b*1.2,1,f);}MU.bord=R.bild(c);}
 MU.ton1=R.toene('#a8583a',8,.25);MU.ton2=R.toene('#8a6a48',7,.25);MU.ton3=R.toene('#c4a274',7,.3);MU.kruste=R.toene('#b87c3c',7,.25);MU.krume=R.toene('#e0b878',5);MU.suppe=[pack(150,112,58),pack(190,150,84)];MU.wein=[pack(92,34,38),pack(122,50,50)];MU.wachsF=[pack(214,194,140),pack(232,216,170)];geschirrBauen();
 FB={dach:feuer(128,128,1.12),boden:feuer(64,64,1.55),fackel:feuer(32,32,2.7)};for(let x=4;x<60;x++)for(let j=0;j<3;j++)FB.boden.saat[(63-j)*64+x]=30+26*Math.sin(x/64*PI);for(let x=12;x<21;x++)for(let j=0;j<2;j++)FB.fackel.saat[(31-j)*32+x]=54;for(let i=0;i<60;i++){FB.boden.schritt(1/26);FB.fackel.schritt(1/26);}await luft();
 const FLA={licht:[.35,.5,.8],grund:[.72,.7,.72],sonneLicht:[.42,.4,.36],saum:[255,200,120]};MU.FL=FLA;const bew=window.VGBEW,wer=(look,q,rq,saat)=>{const g=VG.mensch({look});VG.ruesten(g,q,rq);return bew.neu(g,{stufe:4,saat,tempo:0});};
 const ab=async(k,nur,bp=1.7)=>{const o=[],L=nur||[...Array(16).keys()];for(let i=0;i<L.length;i+=3){R.ansichten(k,FLA,L.slice(i,i+3),bp).forEach((b,n)=>{if(b)o[n]=b;});await luft();}return o;};
 // Zwei Wachen: stehend mit erhobener Fackel, dazu ein Laufkreis (acht Haltungen) für das Wegzerren
 MU.wache=[];for(const [i,look,art,q] of [[0,{skin:'#8e5f45',shade:'#5e3d2b',hair:'#1a1210',beard:2,style:1},'metal',1],[1,{skin:'#b9875f',shade:'#7d5638',hair:'#3a2618',beard:0,style:1},'leather',1]]){const f=wer(look,q,{art},4+i),k=D.koerper(f.a.g,f.a,{});f.haltung({m:{x:17,y:-76},o:{x:-13,y:-30},a:-1.5});for(let j=0;j<50;j++)f.schritt(1/60);k.fassen();await luft();const w={fackel:await ab(k),hand:{...k.ort.hr},lauf:[],L:0};MU.wache.push(w);
  const e=wer(look,q,{art},9+i);e.a.x=0;e.haltung({m:{x:19,y:-40},o:{x:-17,y:-42}});const e2=bew.neu(e.a.g,{stufe:4,saat:9+i,tempo:150});e2.haltung({m:{x:17,y:-44},o:{x:-17,y:-46}});const kk=D.koerper(e2.a.g,e2.a,{});e2.gehe(1e5,'jog');for(let j=0;j<90;j++)e2.schritt(1/60);let ph=e2.a.phase,x0=e2.a.x,n=0,guard=0;while(n<8&&guard++<900){const v=(e2.a.phase-ph)/TAU*8;if(v>=n){kk.fassen();await luft();w.lauf.push(await ab(kk,i?[0,1,2,3,4,5,6,13,14,15]:null,1.5));n++;}e2.schritt(1/120);}while(e2.a.phase-ph<TAU&&guard++<2000)e2.schritt(1/240);w.L=e2.a.x-x0;w.arm={...kk.ort};await luft();}
 // Der Mann mit den Ringen: Statur, Haar und Mantel des Käufers
 {const g=VG.mensch({look:{skin:'#d2a27a',shade:'#9a6c4c',hair:'#8d8a86',style:1,beard:0}});g.enemyGear=VG.leer();const f=bew.neu(g,{stufe:3,saat:21});for(let j=0;j<20;j++)f.schritt(1/60);const k=D.koerper(g,f.a,{});k.fassen();await luft();const tuch=D.mantel(33,{koerper:k});for(let i=0;i<150;i++){tuch.schritt(1/60,[30,0,-120]);if(i%40===39)await luft();}MU.herr=await ab({malen(Q,o){k.malen(Q,o);tuch.malen(Q,o);}},null,1.8);}
 // Das Spielzeug: ein echter Gladiator aus 1.0, in Holz umgefärbt
 {const g=VG.mensch({look:{skin:'#c0a078',shade:'#8a6a48',hair:'#6a4a2a',style:1}});VG.ruesten(g,5,{waffe:'gladius',schild:'roundshield'});let f;try{f=bew.neu(g,{stufe:5,saat:2,kampf:1});}catch(e){f=bew.neu(g,{stufe:5,saat:2});}for(let j=0;j<40;j++)f.schritt(1/60);const k=D.koerper(g,f.a,{});k.fassen();await luft();MU.toy=await ab(k,null,1.5);const T=['#4a2e16','#6d4722','#8f6232','#b08046','#cfa468'].map(D.packHex);const he=c=>(c&255)*.4+(c>>8&255)*.45+(c>>16&255)*.15,to=l=>T[l<48?0:l<88?1:l<132?2:l<180?3:4],
  /* geschnitztes Holz statt Kettenhemd-Gekrissel: über die Nachbarn mitteln; kl = halb so groß für die Ferne, sonst flimmert es */glatt=(b,m)=>{const w=Math.ceil(b.w/m),h=Math.ceil(b.h/m),d=new Uint32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let n=0,l=0,g=0;for(let v=-1;v<=m;v++)for(let u=-1;u<=m;u++){const a=x*m+u,e=y*m+v,c=a<0||e<0||a>=b.w||e>=b.h?0:b.d[e*b.w+a];if(c){const g2=u>=0&&v>=0&&u<m&&v<m?(m>1?2:5):1;l+=he(c)*g2;n+=g2;if(u>=0&&v>=0&&u<m&&v<m)g++;}}if(g*2>=m*m)d[y*w+x]=to(l/n);}return {w,h,d,ox:b.ox/m,oy:b.oy/m,bp:b.bp/m};};MU.toyKl=MU.toy.map(b=>b&&glatt(b,2));MU.toy=MU.toy.map(b=>b&&glatt(b,1));}
 MU.mhaut=null;})();
function heldBauen(){const j=VG.held.jung,g={...j,appearance:{...j.appearance}};g.equipment=VG.leer();g.enemyGear=VG.leer();g.scars=[];const q={stufe:1,saat:11,tempo:0},f=window.VGBEW.neu(g,q);f.haltung({m:{x:12,y:-42},o:{x:-9,y:-40}});for(let i=0;i<60;i++)f.schritt(1/60);const k=D.koerper(g,f.a,{trocken:true});k.fassen();HAUT=R.toene(j.appearance.skin,8,.25);HELD={f,k,q,g,schopf:window.VGHAAR.schopf(k,j.appearance),letzt:0,maske:R.ansichten(k,MU.FL,[0],1)[0],kreis:null,x:0,y:-15,z:0,dreh:0,neig:0};}

// Sein Laufkreis rückwärts (zwölf Haltungen), vorab abgenommen: bei der Fahrt um ihn herum wäre das laufende Abnehmen zu teuer
const HALT_LOS={m:{x:20,y:-60},o:{x:-17,y:-52}};
async function kreisBauen(){const H=HELD,f=window.VGBEW.neu(H.g,{stufe:1,saat:11,tempo:250}),k=D.koerper(H.g,f.a,{trocken:true}),L=[];f.haltung(HALT_LOS);f.gehe(-1e5,'back');for(let i=0;i<80;i++){f.a.facePain=1;f.schritt(1/60);}const p0=f.a.phase,v=Math.sign((f.schritt(1/240),f.a.phase-p0))||1;let n=0,g=0;while(n<12&&g++<4000){f.a.facePain=1;if((f.a.phase-p0)*v>=n/12*TAU){k.fassen();L.push(k.merken());n++;await VG.luft();}f.schritt(1/240);}H.kreis={L,p0};}
// ---------- Zustand je Filmschritt (T = Sekunde der Szene) ----------
const STUG=new Int8Array(160*104).fill(-1);
let T=0,Z0=null,FUNK=[],SPLIT=[],RAUCH=[],KS=0;const DREHE=bahn([[0,{w:0}],[1.9,{w:0}],[2.6,{w:.42}],[3.95,{w:.55}],[4.22,{w:1.25}],[4.36,{w:1.25}],[4.72,{w:-PI/2}],[9,{w:-PI/2}]]);
const NEIG=bahn([[0,{n:0}],[4.3,{n:0}],[4.6,{n:-.12}],[5.02,{n:-.2}],[HANDAUF+.04,{n:-.02}],[RISS,{n:.02}],[RISS+.16,{n:.42}],[HALT-.15,{n:.3}],[HALT+.05,{n:.44}],[LOS,{n:.3}],[LOS+.18,{n:.46}],[7.4,{n:.3}],[10,{n:.3}]]);
const HOCH=bahn([[0,{y:-15}],[4.12,{y:-15}],[4.42,{y:0}],[10,{y:0}]]),FLUCHT=bahn([[0,{x:0,z:0}],[4.42,{x:0,z:0}],[4.62,{x:-5,z:-7}],[5.0,{x:-17,z:-15}],[HANDAUF+.05,{x:-20,z:-16}],[RISS,{x:-19,z:-16}],[10,{x:-19,z:-16}]]),HERR=bahn([[4.0,{x:128,z:5}],[4.3,{x:112,z:4}],[4.75,{x:52,z:-6}],[HANDAUF-.05,{x:8,z:-24}],[RISS,{x:9,z:-24}],[RISS+.75,{x:128,z:-4}],[HALT+.35,{x:131,z:-6}],[LOS+.1,{x:134,z:-20}],[7.3,{x:134,z:-39}],[10,{x:134,z:-39}]]);
const WA=[bahn([[4,{x:104,z:-7}],[4.5,{x:86,z:-9}],[5.0,{x:92,z:-30}],[5.6,{x:128,z:-35}],[6.6,{x:124,z:-34}],[10,{x:124,z:-34}]]),bahn([[4,{x:120,z:20}],[4.6,{x:104,z:19}],[5.2,{x:112,z:36}],[5.8,{x:140,z:34}],[6.6,{x:142,z:26}],[10,{x:142,z:26}]])];
function setze(){T=0;STU=null;STUG.fill(-1);for(const n in RU)RU[n].neu=1;FUNK=[];SPLIT=[];RAUCH=[];KS=0;Z0={brand:0,innen:0,first:FIRST,kerze:0};const H=HELD;H.q.tempo=0;H.f.a.x=0;H.f.v=0;H.f.halt();H.lauf=0;H.x=0;H.letzt=-1;}
const fund=(x,y,z,n,v,l,hoch=60)=>{for(let i=0;i<n;i++)FUNK.push({x:x+VG.rnd(-1,1)*8,y:y+VG.rnd(-1,1)*4,z:z+VG.rnd(-1,1)*8,vx:VG.rnd(-1,1)*v,vy:VG.rnd(.2,1)*hoch,vz:VG.rnd(-1,1)*v,l:VG.rnd(.5,1)*l,t:0,g:VG.rnd(.5,1.2)});};
function uhr(t,dt){T=t;const H=HELD,f=H.f;FB.fackel.schritt(dt);if(t>4.8)FB.boden.schritt(dt);
 // Er: am Tisch, auf der Flucht, dann rückwärts gezerrt. Die Schritte rechnet VGBEW nach dem wirklichen Weg
 if(t<RISS){const a=FLUCHT(t),b=FLUCHT(Math.max(0,t-dt));f.a.x=0;void b;H.x=a.x;H.z=a.z;H.start=0;}
 f.schritt(dt);
 if(t>=RISS){if(!H.start){H.start=1;H.f0=f.a.x;H.x0=H.x;}H.x=H.x0+(H.f0-f.a.x);H.z=t<HALT?mix(-16,5,sm(rampe(H.x,-20,70))):5;}
 if(t>RISS)f.a.facePain=1;H.y=HOCH(t).y;H.dreh=DREHE(t).w;H.neig=NEIG(t).n+(t>LOS+.3?Math.sin(t*13)*.035:0);
 {const o=H.k.ort.kopf,huf=t<KNALL?toyHub(t)*9:0,boe=t<KNALL?0:t<KNALL+.7?-190*(1-rampe(t,KNALL,KNALL+.7)):t>LOS?70+40*Math.sin(t*3.3):0;H.schopf.schritt(dt,amHeld(o.x,o.y,0),H.dreh,[boe+huf-6,huf*.6]);}
 Z0.kerze=sm(rampe(t,.22,.55))*(1-sm(rampe(t,KNALL+.03,KNALL+.12)));Z0.innen=sm(rampe(t,4.74,5.12));Z0.brand=sm(rampe(t,5.7,7.3));Z0.first=mix(FIRST,112,Math.pow(rampe(t,STURZ,STURZ+.28),2));if(t>6){saaten(Z0.first,Z0.brand);FB.dach.schritt(dt,.8+.2*Z0.brand);}
 for(const p of FUNK){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vx+=Math.sin(p.t*9+p.g*20)*60*dt;p.vy*=1-.5*dt;}FUNK=FUNK.filter(p=>p.t<p.l);
 for(const p of SPLIT){p.t+=dt;p.vy-=260*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.6){p.y=.6;p.vx*=.5;p.vz*=.5;p.vy=0;p.dr*=.6;}p.w+=p.dr*dt;}
 for(const p of RAUCH){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;}RAUCH=RAUCH.filter(p=>p.t<p.l);
 if(t>6.2&&VG.R()<dt*26*Z0.brand){const z=VG.rnd(-60,66);RAUCH.push({x:VG.rnd(-60,70),y:dachY(z,Z0.first)+20,z,vx:VG.rnd(6,26),vy:VG.rnd(34,60),vz:VG.rnd(-10,10),r:VG.rnd(10,20),t:0,l:2.6});}
 if(t>5.6&&VG.R()<dt*60*Z0.brand)fund(70,dachY(VG.rnd(-60,60),Z0.first),VG.rnd(-60,66),1,26,1.6,80);}
// Körperpunkt → Welt (mit Neigung und Drehung)
function amHeld(x,y,z){const H=HELD,n=Math.cos(H.neig),s=Math.sin(H.neig),a=z*n-y*s,b=y*n+z*s,c=Math.cos(H.dreh),q=Math.sin(H.dreh);return [H.x+x*c+a*q,H.y+b,H.z-x*q+a*c];}

// ---------- Kamera ----------
const K1=bahn([[0,{x:-13.4,y:39.4,z:51,tx:-14,ty:40.4,tz:38}],[.75,{x:-13.2,y:39.6,z:53,tx:-14,ty:40.4,tz:38}],[1.5,{x:-10,y:44,z:88,tx:-10,ty:44,tz:20}],[2.35,{x:-10,y:51,z:112,tx:-8,ty:55,tz:0}],[2.95,{x:-10,y:53,z:104,tx:-7,ty:56,tz:0}]]);
const K3=bahn([[ANFANG,{x:-86,y:47,z:-47,tx:80,ty:41,tz:7}],[4.45,{x:-88,y:49,z:-46,tx:70,ty:44,tz:4}],[5.05,{x:-91,y:60,z:-27,tx:-20,ty:61,tz:-21}],[RISS,{x:-84,y:61,z:-26,tx:-20,ty:62,tz:-21}],[RISS+.2,{x:-76,y:59,z:-22,tx:20,ty:57,tz:-9}],[HALT-.05,{x:8,y:56,z:12,tx:100,ty:53,tz:14}],[LOS,{x:20,y:55,z:13,tx:100,ty:52,tz:15}]]);
// draußen: um ihn herum. w −π/2 = vom Haus her, 0 = von der Seite (+z), +π/2 = von vorn auf seinen Rücken, dahinter das Haus
const K4=bahn([[LOS,{w:-1.42,r:82,h:55,ax:0,ty:52,tz:13}],[6.9,{w:-1.42,r:66,h:52,ax:4,ty:52,tz:6}],[7.2,{w:-.6,r:74,h:42,ax:10,ty:53,tz:3}],[7.42,{w:.15,r:88,h:39,ax:9,ty:54,tz:2}],[7.64,{w:.86,r:102,h:41,ax:-22,ty:60,tz:2}],[7.88,{w:1.22,r:106,h:46,ax:-120,ty:66,tz:-3}],[8.18,{w:1.27,r:98,h:56,ax:-150,ty:68,tz:-3}],[8.42,{w:1.55,r:24,h:97,ax:-160,ty:76,tz:4}],[8.6,{w:1.5,r:-9,h:86,ax:-200,ty:80,tz:4}],[ENDE,{w:1.5,r:-10,h:80,ax:-200,ty:76,tz:4}]]);
function kamera(t){if(VG.RUHIG)t=t<2.95?2.9:t<5.05?ANFANG+.3:t<LOS?t<HALT-.1?5.2:LOS-.1:t<8.4?8.1:9;if(t<2.95)return K1(t);if(t<LOS)return K3(t);const k=K4(t),H=HELD,a={x:H.x+Math.sin(k.w)*k.r,y:k.h,z:5+Math.cos(k.w)*k.r,tx:H.x+k.ax,ty:k.ty,tz:k.tz},b=K3(LOS),u=sm(rampe(t,LOS,LOS+.3));if(u<1)for(const q in a)a[q]=mix(b[q],a[q],u);if(t>6.9){const s=sm(rampe(t,6.9,7.3));a.y+=Math.abs(Math.sin(t*9.5))*1.7*s;a.ty+=Math.sin(t*9.5)*1.2*s;}return a;}

// ---------- Malen ----------
const Q4=(a,b,y0,y1)=>[[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]];
const wand=(Q,a,b,y0,y1,m,u0,u1,k,hell)=>R.flaeche(Q,Q4(a,b,y0,y1),[[u0,m.h-y0*k-.01],[u1,m.h-y0*k-.01],[u1,m.h-y1*k],[u0,m.h-y1*k]],m,{hell});
const boden=(Q,x0,x1,z0,z1,y,m,k=1,hell=1)=>R.flaeche(Q,[[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]],[[x0*k+4096,z1*k+4096],[x1*k+4096,z1*k+4096],[x1*k+4096,z0*k+4096],[x0*k+4096,z0*k+4096]],m,{hell});
function stube(Q){const V=vorn(Q);for(let i=0;i<2;i++){const a=-95+i*87.5;wand(Q,[a,-62],[a+87.5,-62],0,88,MU.wand,i*128,i*128+127.9,1.45,.98);}wand(Q,[-95,70],[-95,-62],0,88,MU.wand,0,190,1.45,.86);wand(Q,[80,70],[-95,70],0,88,MU.wand,0,255,1.45,.9);wand(Q,[WX,-62],[WX,70],0,88,MU.vorn,0,132*K15,K15,1);
 for(let i=0;i<3;i++)boden(Q,-95+i*58.4,-95+(i+1)*58.4,-62,70,0,MU.diele,1,1);for(const x of [-70,-20,30])if(V(x,0)>-80)R.kasten(Q,x,80,4,7,8,132,MU.balken,{});for(let i=0;i<6;i++){/* in Streifen, damit jeder die passende Verkleinerungsstufe bekommt */const a=i*22;R.flaeche(Q,[[-95,88,-62+a],[80,88,-62+a],[80,88,-40+a],[-95,88,-40+a]],[[0,a],[175,a],[175,a+22],[0,a+22]],MU.stroh,{hell:.6});}
 // Bord an der Rückwand, Bett in der Ecke
 R.flaeche(Q,Q4([18,-60],[62,-60],36,80),[[0,63.9],[63.9,63.9],[63.9,0],[0,0]],MU.bord,{hell:1});R.kasten(Q,-68,0,-44,48,16,30,MU.holz,{});R.kasten(Q,-68,16,-44,46,5,28,MU.wand,{hell:1.1});}
const vorn=Q=>(x,z)=>(Q.C[0]-x)*Q.sa+(Q.C[2]-z)*Q.ca;
// Geschirr (VB5-14): echte runde Gefäße. Jeder Boden liegt genau auf der Platte (Höhe 30), jedes wirft seinen Schatten von der Kerze weg
const GESCHIRR=[['krug',6.4,20,3.7,5],['schuessel',-3.4,32,4.2,2.2],['becher',-7.8,22.5,1.9,2.6],['brot',6.2,33.5,3.6,1.6]];
const lichtAuf=(x,z)=>[(KERZE[0]-x)*.09,.7,(KERZE[2]-z)*.09+.35];
function geschirrBauen(){const V=window.VGHAAR,L=n=>{const g=GESCHIRR.find(v=>v[0]===n);return lichtAuf(g[1],g[2]);};MU.teller=V.topf([[0,2.4],[.5,3.4],[1.3,3.9]],MU.ton2,[.1,.9,.5],{voll:[.7,MU.wachsF]});
 MU.krug=V.topf([[0,2.3],[.6,2.6],[2.6,3.6],[4.6,3.5],[6.6,2.2],[7.6,1.8],[8.6,2.1],[9.2,2.4]],MU.ton1,L('krug'),{streif:[4.1,4.9,MU.ton3]});MU.schuessel=V.topf([[0,1.7],[.5,1.9],[1,3],[2.2,3.9],[3,4.2]],MU.ton2,L('schuessel'),{voll:[2.2,MU.suppe]});MU.becher=V.topf([[0,1.5],[.4,1.6],[2,1.7],[3.8,1.95]],MU.ton3,L('becher'),{streif:[2.6,3.1,MU.ton1],voll:[3.45,MU.wein]});
 MU.platte=V.platte(MU.holz,[-33,33,9,43],GESCHIRR.map(([,x,z,r,l])=>[x,z,r+.35,l]).concat([[KERZE[0],KERZE[2],4.2,0]]),KERZE);}
function geschirr(Q){R.flaeche(Q,[[-33,30.03,43],[33,30.03,43],[33,30.03,9],[-33,30.03,9]],[[0,255.9],[511.9,255.9],[511.9,0],[0,0]],MU.platte,{hell:1.12});
 for(const [n,x,z] of GESCHIRR){const L=lichtAuf(x,z);
  if(n!=='brot')MU[n](Q,x,30,z);if(n==='krug')for(let i=0;i<6;i++){const p=w=>[x+2.4+Math.sin(w)*2.5,34.2+(1-Math.cos(w))*1.9,z+.4];R.glied(Q,p(i/6*PI),p((i+1)/6*PI),.52,.52,MU.ton1,L);}
  if(n==='schuessel')R.glied(Q,[x+1,32.4,z+.4],[x+5.4,35.2,z-2.2],.34,.42,HOLZ,L);
  if(n==='brot'){R.kasten(Q,x,30,z,8.4,.7,5.6,MU.holz,{hell:.85});R.glied(Q,[x-1.7,31.9,z],[x+1.5,31.9,z-.3],1.55,1.7,MU.kruste,L,{hoehe:.9});for(let i=-1;i<2;i++)R.glied(Q,[x+i*1.3-.4,33.2,z+.7],[x+i*1.3+.2,33.3,z-.9],.2,.2,MU.krume,L);}}}
function tisch(Q,t){R.kasten(Q,0,27,26,66,3,34,MU.holz,{});R.kasten(Q,0,0,26,58,27,27,MU.holz,{hell:.8});geschirr(Q);if(t<KNALL+.35||t>99)R.kasten(Q,0,0,-3,20,13,16,MU.holz,{hell:.9});else{const u=cl((t-KNALL-.35)/.3);R.kasten(Q,-2-u*16,0,-8-u*20,16,13-u*3,20,MU.holz,{hell:.9,dreh:u*1.3});}
 const [x,,z]=KERZE;MU.teller(Q,x,30,z);R.glied(Q,[x,31,z],[x,36.4,z],1.55,1.45,WACHS,[.2,.9,.4],{glanz:1});R.glied(Q,[x+1.5,34.4,z+.5],[x+1.9,31.2,z+.7],.5,.8,WACHS,[.2,.9,.4]);R.glied(Q,[x,36.6,z],[x+.1,38,z],.16,.13,R.toene('#2a1a12',3),[0,1,0]);
 // Spielzeug: wackelt bei jedem Hufschlag, fliegt beim Knall vom Tisch
 const u=t-KNALL-.02;let p={x:TOY[0],y:30+toyHub(t),z:TOY[2],dreh:.15,b:MU.toy,gr:.2};if(u>0){const w=cl(u/.6);p.x-=w*22;p.z-=w*9;p.y=Math.max(.2,30+44*u-190*u*u);p.dreh=u<.6?u*14:8.4;}p.b=Q.ort(p.x,p.y,p.z,T0)[2]>66?MU.toyKl:MU.toy;R.tafel(Q,p,{hell:1.5});}
const HUF=[];{let t=1.15;for(let i=0;t<2.95;i++){HUF.push(t);t+=i%3===2?.2:.105;}}
const toyHub=t=>{let h=0;for(const z of HUF){const u=t-z;if(u>0&&u<.1)h=Math.max(h,Math.sin(u/.1*PI)*.9*rampe(z,1.6,2.8));}return h;};
function tuerMalen(Q,t){const u=t-KNALL,w=u<0?0:u<.11?1.9*sm(u/.11):1.9-.35*Math.sin(Math.min(1,(u-.11)/.3)*PI);const c=Math.cos(w),s=Math.sin(w),L=38,a=[WX+.5,TZ0],b=[WX+.5-s*L,TZ0+c*L];R.flaeche(Q,Q4(a,b,.5,TH),[[0,127.9],[63.9,127.9],[63.9,0],[0,0]],MU.tuer,{beid:1,hell:1});}
function haus(Q){const drin=Q.C[0]<WX;if(!drin){wand(Q,[84,74],[84,-66],0,150,MU.giebel,0,210,K15,1);wand(Q,[-99,74],[84,74],0,88,MU.wand,0,255,1.45,.75);wand(Q,[84,-66],[-99,-66],0,88,MU.wand,0,255,1.45,.75);}
 for(const [z,b] of [[TZ0,1],[TZ1,0]])R.flaeche(Q,b?Q4([84,z],[80,z],0,TH):Q4([80,z],[84,z],0,TH),[[0,63],[8,63],[8,0],[0,0]],MU.holz,{beid:1,hell:.8});
 if(drin)return;const f=Z0.first,e=TRAUF-10.6,S=(z,q)=>R.flaeche(Q,q?[[92,e,z],[-107,e,z],[-107,f+2,HM],[92,f+2,HM]]:[[-107,e,z],[92,e,z],[92,f+2,HM],[-107,f+2,HM]],[[0,127.9],[199,127.9],[199,0],[0,0]],MU.stroh,{hell:.95});S(86,0);S(-78,1);
 for(const s of [-1,1])for(let i=0;i<6;i++){const p=q=>[92-(i&1)*1.5,mix(e,f+3,q)-(f<149?Math.sin(q*PI)*7:0),HM+s*82*(1-q)];R.glied(Q,p(i/6-.02),p((i+1.12)/6),4.4,3.6,STROH,[.3,.8,.5],{korn:[12,7,.5]});R.glied(Q,p(i/6+.05),p(i/6+.02).map((v,k)=>v-(k===1?7+hsh(i*3+s)*4:0)),2.6,1,STROH,[.3,.8,.5],{korn:[5,5,.5]});}}
function huette(Q,x,z,w,d,h,st,k){const W=w/2,E=d/2;R.kasten(Q,x,0,z,w,h,d,MU.wand,{hell:.9});R.flaeche(Q,[[x-W,h,z+E],[x-W,h,z-E],[x-W,h+st,z]].reverse().map(v=>v),[[0,0],[60,0],[30,60]],MU.wand,{beid:1,hell:.8});R.flaeche(Q,[[x-W-6,h-7,z+E+8],[x+W+6,h-7,z+E+8],[x+W+6,h+st+2,z],[x-W-6,h+st+2,z]],[[k*20,127.9],[k*20+w,127.9],[k*20+w,40],[k*20,40]],MU.stroh,{beid:1,hell:.9});R.flaeche(Q,[[x+W+6,h-7,z-E-8],[x-W-6,h-7,z-E-8],[x-W-6,h+st+2,z],[x+W+6,h+st+2,z]],[[k*20,127.9],[k*20+w,127.9],[k*20+w,40],[k*20,40]],MU.stroh,{beid:1,hell:.9});}
const HUETTEN=[[40,190,110,86,62,46,1],[-40,-200,120,90,66,50,2],[230,250,96,84,60,44,3],[330,-230,110,90,62,46,4],[560,150,110,90,60,46,5]],BAEUME=[[150,130,0],[10,-120,1],[250,-120,2],[420,110,1],[380,-130,0],[620,-60,2],[540,60,0],[-130,150,2],[-170,-90,0],[700,30,1]];
function draussen(Q){const V=vorn(Q);for(const h of HUETTEN){const v=V(h[0],h[1]);if(v>-80&&v<900&&Math.abs((h[0]-Q.C[0])*Q.ca-(h[1]-Q.C[2])*Q.sa)<Math.max(0,v)*(Q.w/Q.f*.5)+90)huette(Q,...h);}for(const [x,z,i] of BAEUME){const v=V(x,z);if(v>30&&Math.abs((x-Q.C[0])*Q.ca-(z-Q.C[2])*Q.sa)<v*(Q.w/Q.f*.5)+40)tafelBild(Q,x,0,z,74,147,MU.baum[i]);}
 for(let i=0;i<5;i++){const x=84+i*128;if(V(x+64,5)>-90)R.flaeche(Q,[[x,.25,37],[x+128,.25,37],[x+128,.25,-27],[x,.25,-27]],[[i*128,63.9],[i*128+128,63.9],[i*128+128,0],[i*128,0]],MU.weg,{});}
 const S=160;for(let i=-3;i<6;i++)for(let j=-3;j<3;j++){const x=i*S,z=j*S,v=V(x+80,z+80);if(v<-110||Math.abs((x+80-Q.C[0])*Q.ca-(z+80-Q.C[2])*Q.sa)>Math.max(0,v)*(Q.w/Q.f*.5)+125)continue;boden(Q,x,x+S,z,z+S,-.15,MU.erde,1,1);}}
function himmel(Q){const [x,y,z]=Q.C,r=1000,u=-140,o=1000,O={fest:9e8,beid:1};for(let k=0;k<4;k++){const w=k*PI/2,c=Math.cos(w),s=Math.sin(w),V=(a,b)=>[x+a*c-r*s,y+b,z-a*s-r*c];R.flaeche(Q,[V(-r,u),V(r,u),V(r,o),V(-r,o)],[[0,255.9],[255.9,255.9],[255.9,0],[0,0]],MU.nacht,O);}R.flaeche(Q,[[x-r,y+o,z+r],[x+r,y+o,z+r],[x+r,y+o,z-r],[x-r,y+o,z-r]],[[0,.5],[.4,.5],[.4,0],[0,0]],MU.nacht,O);}
// woher das stärkste Licht auf ihn fällt: Fackeln in der Tür, dann der Brand im Zimmer, dann das Dach
const zuLicht=t=>{const a=sm(rampe(t,4.72,5.06)),b=sm(rampe(t,LOS,LOS+.5)),v=[118,80,5],i=[-80,50,-30],d=[90,120,4];return v.map((q,n)=>mix(mix(q,i[n],a),d[n],b));};
function heldMalen(Q,t,li){const H=HELD;if(t>8.6){armMalen(Q,t,[-.8,.5,.3]);return;}/* ab jetzt sehen wir mit seinen Augen */const V=Q.versetzt({x:H.x,y:H.y,z:H.z,dreh:H.dreh});if(t>LOS+.3){const K0=H.kreis,n=((Math.round((H.f.a.phase-K0.p0)/TAU*12)%12)+12)%12;H.k.setzen(K0.L[n]);H.letzt=T;}else H.k.setzen(null);const takt=t<KNALL?.16:t<HANDAUF-.1||t>RISS?.048:.09;if(T-H.letzt>takt||T<H.letzt){H.k.fassen(Q.winkel-H.dreh);H.letzt=T;}V.winkel=Q.winkel-H.dreh;const c=Math.cos(H.dreh),s=Math.sin(H.dreh),dx=li[0]-H.x,dy=li[1]-50,dz=li[2]-H.z,n=Math.hypot(dx,dy,dz),L=[dx/n,dy/n,dz/n],l=[L[0]*c-L[2]*s,L[1],L[0]*s+L[2]*c];H.k.malen(V,{licht:l,grund:[.6,.58,.62],sonneLicht:[.62,.58,.5],saum:[255,190,110],atem:Math.sin(t*4),neig:H.neig,ohne:t>ARMAB?'armR':undefined});H.schopf.malen(Q,amHeld,H.k.ort,Math.sin(t*4)*.35);if(t>ARMAB)armMalen(Q,t,L);}
// Sein freier Arm: greift nach dem Türpfosten, rutscht ab, streckt sich nach dem Haus
const ARMAB=5.95,PFOSTEN=[84.6,49,22];
function armMalen(Q,t,L){const O=HELD.k.ort,s=amHeld(O.sr.x+1.5,O.sr.y-2,0),an=sm(rampe(t,ARMAB,HALT)),frei=sm(rampe(t,LOS-.03,LOS+.2)),wi=Math.sin(t*11)*2*frei,ziel=[s[0]-28,s[1]+mix(3,6,Math.sin(t*3)*.5+.5)+wi,s[2]+3+Math.sin(t*7)*2*frei],start=amHeld(O.hr.x+2,O.hr.y,12);let h=start.map((v,i)=>mix(v,PFOSTEN[i],an));if(frei>0)h=h.map((v,i)=>mix(v,ziel[i],frei));const ich=sm(rampe(t,8.22,8.4));if(ich>0){const a=blick(Q,-1.5+Math.sin(t*7)*.7,-5.5+Math.sin(t*9.5)*.6,25),b=blick(Q,-9,-17,9);h=h.map((v,i)=>mix(v,a[i],ich));for(let i=0;i<3;i++)s[i]=mix(s[i],b[i],ich);}
 const d=Math.hypot(h[0]-s[0],h[1]-s[1],h[2]-s[2]),lang=cl(d/33),el=[0,1,2].map(i=>mix(s[i],h[i],.5)-(i===1?9*Math.sqrt(Math.max(0,1-lang*lang)):0)+(i===2?4*Math.sqrt(Math.max(0,1-lang*lang)):0));R.glied(Q,s,el,3.7,3.1,HAUT,L);R.glied(Q,el,h,3.1,2.1,HAUT,L);
 // Finger lassen einer nach dem anderen los
 const lo=k=>sm(rampe(t,HALT+.14+k*.075,HALT+.22+k*.075)),be=[0,1,2,3].map(k=>mix(mix(.35,1,an),.12,Math.max(lo(3-k),frei))),v=frei>0?[mix(-1,(h[0]-el[0])/20,frei),mix(0,(h[1]-el[1])/20,frei),mix(0,(h[2]-el[2])/20,frei)]:[-1,0,0];R.hand(Q,h,v,[0,1-ich*.45,.1-ich*1.1],2.3,HAUT,L,{beuge:be,daumen:.5,spreiz:frei*1.7,abspreiz:frei*.8,kn:[1.1,1.3,.9]});}
// Ort im eigenen Blick: rechts, oben, voraus
function blick(Q,a,b,e){const {ca,sa,cp,sp}=Q;return [Q.C[0]+a*ca-(e*cp+b*sp)*sa,Q.C[1]+b*cp-e*sp,Q.C[2]-a*sa-(e*cp+b*sp)*ca];}
// Die Hand mit den Ringen. auf 0 kommt über die Schulter … 1 packt zu
const RINGE=()=>[[0,R.GOLD,R.RUBIN],[1,R.GOLD],[2,R.GOLD,R.SMAR],[3,R.GOLD]];
function griff(Q,t){if(t<HANDAUF-.16||t>HALT+.3)return;const O=HELD.k.ort,zu=sm(rampe(t,HANDAUF-.03,HANDAUF+.1)),da=Math.pow(rampe(t,HANDAUF-.16,HANDAUF),1.6),los=sm(rampe(t,HALT,HALT+.28)),s=amHeld(O.sl.x-1.5,O.sl.y+4.5,3),L=[-.55,.6,.45],p=[s[0]+mix(26,6.8,da)+los*20,s[1]+mix(17,3.6,da)+los*8,s[2]+mix(-5,-.5,da)-los*4];
 R.hand(Q,p,[-1,mix(.35,-.12,zu),.05],[0,.12,1],4.5,HAUTK,L,{beuge:[mix(.1,.62,zu),mix(.05,.66,zu),mix(.05,.68,zu),mix(.1,.72,zu)],daumen:0,spreiz:1-zu*.7,abspreiz:1-zu,kn:[.95,1.35,1],ringe:RINGE()});
 const e=[p[0]+5.4,p[1]+1,p[2]-.5],b=HERR(t),sc=[b.x-3,54,b.z+9],el=[mix(e[0],sc[0],.5),Math.min(e[1],sc[1])-1.5,mix(e[2],sc[2],.5)-3];R.glied(Q,p,e,2.4,2.7,HAUTK,L);R.glied(Q,[p[0]+5,p[1]+.9,p[2]-.4],[p[0]+6.5,p[1]+1.1,p[2]-.6],4,4.1,BORTE,L,{ab:.01,bis:.99,glanz:1});R.glied(Q,[p[0]+6.4,p[1]+1.1,p[2]-.6],el,3.8,5,AERMEL,L);R.glied(Q,el,sc,5,5.6,AERMEL,L);}
function maenner(Q,t){const H=HERR(t);R.tafel(Q,{x:H.x,y:0,z:H.z,dreh:-PI/2,b:MU.herr,hub:t<6?Math.abs(Math.sin(t*12))*1.4:0},{hell:t<7?.16:.5});const FA=[];
 MU.wache.forEach((w,i)=>{if(t<LOS){const p=WA[i](t),d=-PI/2;R.tafel(Q,{x:p.x,y:0,z:p.z,dreh:d,b:w.fackel,hub:Math.abs(Math.sin(t*11+i))*(t<5?1.6:.3)},{hell:t<5?.9:.6});const c=Math.cos(d),s=Math.sin(d),h=w.hand;FA.push([p.x+h.x*c+2*s,h.y,p.z-h.x*s+2*c]);}
  else{const u=sm(rampe(t,LOS,LOS+.25)),a=WA[i](LOS),x=mix(a.x,HELD.x+(i?46:30),u),z=mix(a.z,i?-38:-15,u),n=Math.floor((((x-84)/w.L%1+1)%1)*8)%8;R.tafel(Q,{x,y:0,z,dreh:PI/2,b:w.lauf[n]},{hell:.95});if(!i){// die eine Wache hat ihn unter der Achsel
     const O=HELD.k.ort,p=amHeld(O.sl.x-1,O.sl.y-9,1),L=[-.8,.5,.3],sc=[x-3,56,z+9],e=[mix(sc[0],p[0],.5),50,mix(sc[2],p[2],.5)-2];R.glied(Q,sc,e,4,3.4,EISEN,L);R.glied(Q,e,p,3.4,2.6,EISEN,L);R.hand(Q,p,[-.9,-.1,.4],[0,1,0],2.5,HAUTK,L,{beuge:.8,daumen:.2});}else FA.push([x+2,86,z-8]);}});
 MU.fackelOrt=FA;for(const [x,y,z] of FA)R.glied(Q,[x,y-9,z],[x-.6,y+7,z],1.1,1.5,HOLZ,[0,.8,.6]);}
const wurf=u=>[mix(96,-84,u),mix(70,34,u)+Math.sin(u*PI)*22,mix(14,-52,u)];
// Splitter der Tür
const SPL=[];function knall(){for(let i=0;i<16;i++)SPLIT.push({x:WX-2,y:VG.rnd(10,70),z:VG.rnd(TZ0+3,TZ1-3),vx:-VG.rnd(60,190),vy:VG.rnd(10,110),vz:VG.rnd(-60,60),w:VG.rnd(0,3),dr:VG.rnd(-14,14),l:VG.rnd(5,15),t:0});for(let i=0;i<6;i++)RAUCH.push({x:WX-4,y:VG.rnd(4,60),z:VG.rnd(TZ0,TZ1),vx:-VG.rnd(20,60),vy:VG.rnd(0,14),vz:VG.rnd(-14,14),r:VG.rnd(4,9),t:0,l:.42,hell:1});}

function szene(t,o={}){puffer();const k=o.kamera||kamera(t);P.frei({brenn:.93,...k});P.weich=.45;P.z.fill(1e9);if(t<ANFANG)P.c.fill(0xff000000);const drin=P.C[0]<WX+2,wk=Z0.kerze,fl=.96+.04*Math.sin(t*5.2)*Math.sin(t*3.1),zuk=toyHub(t),L=[],W=[];
 // Türmaske dieses Augenblicks
 if(t<KNALL)TUER.set(RITZ);else TUER.fill(1);
 const gross=t>LOS+.1&&P.C[0]>WX;
 if(!o.leer){if(t>=ANFANG){maenner(P,t);griff(P,t);}heldMalen(P,t,t<KNALL?KERZE:zuLicht(t));}
 if(t>=KNALL-.02||t>=ANFANG)tuerMalen(P,t);if(P.C[0]<WX+40)tisch(P,t);
 for(const p of SPLIT){const c=Math.cos(p.w)*p.l/2,s=Math.sin(p.w)*p.l/2;R.flaeche(P,[[p.x-c,p.y-s-.9,p.z],[p.x+c,p.y+s-.9,p.z+s*.5],[p.x+c,p.y+s+.9,p.z+s*.5],[p.x-c,p.y-s+.9,p.z]],[[0,8],[30,8],[30,0],[0,0]],MU.holz,{beid:1});}
 if(P.C[0]<WX+40)stube(P);else R.flaeche(P,Q4([40,70],[40,-62],0,88),[[0,0],[2,0],[2,2],[0,2]],SCHWARZ??=einfarbig('#7a3a1c'),{hell:1});if(t>=ANFANG){haus(P);draussen(P);himmel(P);}
 // Lichtquellen
 if(wk>.02)L.push({x:KERZE[0]+Math.sin(t*2.6)*.1,y:KERZE[1]+1.6,z:KERZE[2],k:1.04*wk*fl,r2:1/(84*84),tisch:1});
 if(t<KNALL){const a=rampe(t,1.9,2.3);if(a>0){const f=fackelZug(t);L.push({x:150,y:62,z:f,k:.62*a,r2:1/(420*420)});}}
 else if(t<LOS+.4){const f=MU.fackelOrt[0]||[110,80,0];L.push({x:Math.max(f[0],WX+14),y:f[1]+4,z:f[2],k:1.05*(1-sm(rampe(t,LOS,LOS+.4))),r2:1/(105*105)});}
 {const u=rampe(t,4.38,4.9);if(u>0&&u<1){const p=wurf(u);if(p[0]<WX)L.push({x:p[0],y:p[1],z:p[2],k:1.1*sm(rampe(p[0],WX,50)),r2:1/(60*60)});}}
 if(Z0.innen>.01&&P.C[0]<WX+90)L.push({x:-78,y:30,z:-34,k:1.15*Z0.innen*(.92+.08*Math.sin(t*17)),r2:1/(150*150)});
 if(t>LOS-.4){L.push({x:98,y:118,z:4,k:1.0*Z0.brand*(.94+.06*Math.sin(t*19)*Math.sin(t*7)),r2:1/(150*150)});}
 if(t>LOS+.4&&MU.fackelOrt[0]&&L.length<3){const f=MU.fackelOrt[0];L.push({x:f[0],y:f[1]+6,z:f[2],k:.55,r2:1/(38*38)});}
 // Schattenwerfer
 if(wk>.02){const b=MU.toy[0];W.push({a:1,w:TOY[2],u:TOY[0],y:30,s:.2,sp:1,b,ab:45});W.push({a:1,w:0,u:HELD.x,y:HELD.y,s:1,sp:1,b:HELD.maske});}
 else{W.push({w:HELD.x,u:HELD.z,y:HELD.y,s:1,sp:1,b:HELD.maske,ab:34});if(t<RISS){const h=HERR(t);W.push({w:h.x,u:h.z,y:0,s:1,sp:1,b:MU.herr[0]});const a=WA[1](t);W.push({w:a.x,u:a.z,y:0,s:1,sp:1,b:MU.wache[1].fackel[0]});}else if(t>LOS+.2){W.push({w:HELD.x+30,u:-15,y:0,s:1,sp:1,b:MU.wache[0].lauf[0][0]});W.push({w:HELD.x+46,u:-38,y:0,s:1,sp:1,b:MU.wache[1].lauf[0][0]});}}
 licht(P,{lichter:L,wurf:W,tisch:1,innen:t<KNALL?.055*sm(rampe(t,.3,.7)):mix(.2,.3,Z0.innen),aussen:.1});
 // Feuerschein am Himmel: Ringe fester Farbe um den Brand, nur auf dem Himmel (liegt also hinter allem)
 if(Z0.brand>.05&&P.C[0]>WX){const p=P.ort(84,125,4,[0,0,0]);if(p[2]>40){const r=P.f*205/p[2]*(.96+.04*Math.sin(t*15)),w=P.w,z=P.z,c=P.c;for(let Y=0;Y<P.h;Y++){let st=0;const dy=(Y-p[1])/r;if(Math.abs(dy)>1.1)continue;for(let X0=0,j=Y*w;X0<w;X0++,j++){if(z[j]<1e8)continue;if(!(X0&1)){const dx=(X0-p[0])/r;st=(1-Math.sqrt(dx*dx+dy*dy))*7*Z0.brand;}const n=(st+BAY[(Y&3)*4+(X0&3)]*.7)|0;if(n>0&&(c[j]&0xffffff)!==0x20110c&&(c[j]&255)<150)c[j]=HOF[n>5?5:n];}}}}
 // Was selbst leuchtet
 flamme(P,KERZE[0],37.4,KERZE[2],5.4+zuk*.6,wk*(.96+.04*Math.sin(t*23)),Math.sin(t*2.3)*.12+(t>KNALL-.02?-1.6*rampe(t,KNALL-.02,KNALL+.06):0)+Math.sin(t*31)*.25*rampe(t,1.6,2.8)*(t<3?1:0));
 if(t>=ANFANG){if(t<KNALL+.02){/* Fackelschein hinter den Ritzen */R.flaeche(P,Q4([WX+3,TZ0],[WX+3,TZ1],0,TH),[[0,1],[1,1],[1,0],[0,0]],GLUTT??=einfarbig('#ffb858'),{beid:1});}
  for(const [x,y,z] of MU.fackelOrt)tafelBild(P,x-.6,y+4,z,13,19,FB.fackel);{/* eine Fackel fliegt herein, dicht an der Kamera vorbei */const u=rampe(t,4.38,4.9);if(u>0&&u<1){const p=wurf(u);if(P.ort(...p,T0)[2]>12)tafelBild(P,p[0],p[1]-3,p[2],16,22,FB.fackel);}}}
 if(Z0.innen>0&&t<7.6){const g=Z0.innen;for(const [x,z,w,h] of [[-84,-38,60,54],[-60,-52,46,44],[-88,16,44,40],[14,-54,44,34]])if((P.C[0]-x)*P.sa+(P.C[2]-z)*P.ca>48)tafelBild(P,x,0,z,w*mix(.4,1,g),h*g,FB.boden);}
 if(Z0.brand>.02&&P.C[0]>125){const g=Z0.brand;/* Glut im Haus hinter Tür und Fenstern */for(const [z,w,h] of [[5,64,86],[48,40,70],[-40,40,70]])R.flaeche(P,Q4([66,z+w/2],[66,z-w/2],0,h*g),[[0,63.9],[63.9,63.9],[63.9,0],[0,0]],FB.boden,{beid:1});
  for(const [x,z0,z1] of [[95,HM+96,HM-96],[30,HM-96,HM+96]])R.flaeche(P,Q4([x,z0],[x,z1],0,192),[[0,127.9],[127.9,127.9],[127.9,0],[0,0]],FB.dach,{beid:1});}
 for(const p of RAUCH){const u=p.t/p.l;wolke(P,p.x,p.y,p.z,p.r*(.6+u),p.hell?0xff5a7896:u<.35?0xff1c2440:0xff1a1620,(p.hell?.6:.75)*(1-u)*Math.min(1,u*8));}
 for(const p of FUNK){const u=p.t/p.l;D.punkt(P,p.x,p.y,p.z,p.g*1.1,u<.4?0xff7ae0ff:u<.75?0xff2a90f4:0xff1c4cc0);}
 if(t<ANFANG)beruhigen(P.c,o.leer?'zimmer':'kerze');return k;}
let GLUTT=null,SCHWARZ=null;const einfarbig=f=>{const c=mk(4,4);F(c.getContext('2d'),0,0,4,4,f);return R.bild(c);};
// Reiter mit Fackeln ziehen am Haus vorbei: drei Durchgänge, der letzte bleibt stehen
const FZ=bahn([[1.9,{z:-190}],[2.55,{z:120}],[2.75,{z:150}],[3.35,{z:-60}],[3.62,{z:6}],[4.1,{z:4}]]);const fackelZug=t=>FZ(t).z;
const puffer=()=>{const h=VG.hoch();P.groesse(h?180:Math.round(180*B.W/B.H),h?Math.round(180*B.H/B.W):180);};
function zeigen(roll=0){VG.flach();const s=VG.RUHIG?0:B.wackel,x=Math.round(VG.rnd(-1,1)*s*9),y=Math.round(VG.rnd(-1,1)*s*9);if(VG.RUHIG||Math.abs(roll)<.002){P.fertig(G,x-(s?8:0),y-(s?8:0),B.W+(s?16:0),B.H+(s?16:0));return;}const c=Math.cos(roll),q=Math.sin(roll),k=Math.abs(c)+Math.abs(q)*Math.max(B.H/B.W,B.W/B.H);G.setTransform(c*k,q*k,-q*k,c*k,B.W/2+x,B.H/2+y);P.fertig(G,-B.W/2,-B.H/2,B.W,B.H);VG.flach();}

// ---------- 1 · Aus der Pupille die Flamme ----------
let IRIS='#6f8a62';
function kerzeBild(t){szene(t);zeigen();// die Pupille zieht vorbei: ihr Rand, die Iris, gleitet aus dem Bild
 if(t<1.5){const k=sm(rampe(t,.02,1.4)),r=Math.min(B.W,B.H)*mix(.6,2.6,k*k),a=.55*sm(rampe(t,0,.25))*(1-sm(rampe(t,.8,1.4)));if(a>0){const u=Math.max(2,Math.round(B.W/90));G.globalAlpha=a;for(let i=0;i<260;i++){const w=i/260*TAU,l=1.05+hsh(i*3.1)*.5;for(let j=0;j<7;j++){const q=r*mix(1+hsh(i)*.05,l,j/6);F(G,Math.round((B.W/2+Math.cos(w)*q)/u)*u,Math.round((B.H/2+Math.sin(w)*q)/u)*u,u*2,u*2,VG.mixHex(IRIS,'#0b0706',j<2?.75:.35+hsh(i+j*9)*.3));}}VG.flach();}}
 VG.rand(.55,true,P.w);}

// ---------- 2 · Augen ----------
let zimmerZ=-1;function augenBild(t0){const t=t0+2.95;if(!(t-zimmerZ<.06&&t>=zimmerZ)||t0<.02){/* das Zimmer hinter ihm genügt 15-mal je Sekunde */zimmerZ=t;szene(t,{leer:true,kamera:{x:-4,y:58,z:70,tx:-2,ty:58,tz:0}});}zeigen();
 const h=VG.hoch(),zug=mix(1.12,1.24,sm(t0)),s=(h?Math.min(B.W/84,B.H*.5/92):Math.min(B.H/98,B.W*.5/92)*1.1)*zug,X0=B.W*.5-80*s,Y0=B.H*(h?.47:.5)-(46+Math.sin(t0*3)*.4)*s,zur=sm(rampe(t0,.16,.3)),dr=sm(rampe(t0,.3,.62));
 VG.wahl.gesicht(GES,VG.held.jung,{yaw:Math.round(dr*.5*20)/20,blick:[mix(-.7,1,zur),mix(.7,-.1,zur)],mood:t0<.14?'calm':t0<.62?'nervous':'scared'},6);const g=GF.getContext('2d',{willReadFrequently:true});g.clearRect(0,0,160,104);g.drawImage(GES,0,0);const im=g.getImageData(0,0,160,104),d=new Uint32Array(im.data.buffer),mz=80+dr*6,fz=fackelZug(t);window.VGHAAR.nah(d,160,104,VG.held.jung.appearance,t,-.35+.5*dr);
 for(let y=0;y<104;y++)for(let x=0;x<160;x++){const i=y*160+x,c=d[i];if(!(c>>>24))continue;const u=(x-mz)/29,v=(y-44)/46,ti=Math.sqrt(Math.max(0,1-u*u*.9))*Math.sqrt(Math.max(.05,1-v*v*.55));/* Tiefe des Kopfs: biegt die Streifen */
   let I=.1+Math.max(0,.62-.42*u+.24*v)*(.55+.5*ti)*(.98+.02*Math.sin(t*5.2));// Kerze von links unten
   if(y>78)I*=.75;const mx=Math.round((9+(x-80)*.52+ti*7-fz*.33)),my=Math.min(MH-1,Math.max(0,150-y));const q=((mx%MW)+MW)%MW;if(RITZ[my*MW+q]&&(q>2&&q<MW-3||true)&&u>-1.05)I+=.55*(.6+.4*u);
   const n=stufeRuhig(STUG,i,I*8+BAY[(y&3)*4+(x&3)]*.5+.5)<<8;d[i]=0xff000000|LB[n|c>>16&255]<<16|LG[n|c>>8&255]<<8|LR[n|c&255];}
 beruhigen(d,'gesicht');g.putImageData(im,0,0);VG.flach();G.drawImage(GF,Math.round(X0),Math.round(Y0),Math.round(160*s),Math.round(104*s));G.drawImage(GF,0,103,160,1,Math.round(X0),Math.round(Y0)+Math.round(104*s)-1,Math.round(160*s),B.H);VG.rand(.6,true,180);}

// ---------- 3 · Geholt ----------
// Der Sack von innen: grobes Gewebe, durch dessen Löcher das Feuer glüht. ab 0 = Saum am oberen Bildrand … 1 = ganz unten; zu = Dunkel
const GEW=['#1c130c','#3a2917','#5a4226','#7a5c36','#957444'].map(h=>pack(...VG.rgb(h)));
let NACHBILD=null;const LOCH=new Uint8Array(4096);for(let i=0;i<4096;i++)LOCH[i]=hsh(i*7.13)>.12?1:0;const S1=new Float32Array(1024),S2=new Float32Array(1024),S3=new Float32Array(1024),S4=new Float32Array(1024);
/* Sinus aus der Tafel (VB5-12): je Bildpunkt gerechnet war das der teuerste Augenblick der Sequenz */const SIT=new Float32Array(4096);for(let i=0;i<4096;i++)SIT[i]=Math.sin(i/4096*TAU);const sit=x=>SIT[(x*651.8986+262144)&4095];
function sack(t){const ab=Math.pow(rampe(t,SACKAB,SACKAB+.24),1.7),dun=rampe(t,SACKAB+.24,DUNKEL-.04);if(ab<=0)return;const {w,h,c,z}=P,gr=3+Math.floor(dun*2.2),at=Math.sin((t-SACKAB)*9)*2.2*(ab>=1?1:0),rand=ab*h*1.12,m=gr*2,GG=[6,5,4,3,2,1].map(i=>GLUT[i]),kk=dun>.86?0:.35*(1-dun);
 for(let X0=0;X0<w;X0++){S1[X0]=rand+Math.sin(X0*.07+1)*7+Math.sin(X0*.19+t*20)*2.5;S2[X0]=Math.sin(X0*.06)*6-rand+4000;S3[X0]=Math.sin(X0*.043+2);S4[X0]=(X0-w/2)/w;}
 for(let Y=0;Y<h;Y++){const v=(Y-h/2)/h,sy=Math.sin(Y*.045+1)*5+4000*m,fa=Math.sin(Y*.03)*2,ay=at*v*4;for(let X0=0;X0<w;X0++){const un=S1[X0];if(Y>un)continue;const j=Y*w+X0,u=S4[X0],fx=X0+sy+at*u*4,fy=Y+S2[X0]+ay,mx=fx/m|0,my=fy/m|0,a=fx-mx*m|0,b=fy-my*m|0,saum=Y>un-7;
   if(!saum&&a<gr-1&&b<gr-1&&LOCH[(mx*61+my*157)&4095]){const q=c[j],l=(q&255)+(q>>8&255);if(l>330&&dun<.8)c[j]=GG[Math.min(5,(l>430?0:1)+Math.round(dun*5))];else c[j]=((q>>16&255)*kk<<16|(q>>8&255)*kk<<8|(q&255)*kk|0xff000000)>>>0;z[j]=26;continue;}
   const n=Math.round(1.6+(sit(X0*.11+fa)+S3[X0])*.7+((mx+my)&1?.5:-.2)+(saum?1.1:0)+BAY[(Y&3)*4+(X0&3)]*.6-dun*4.4-(u*u+v*v*.64>.176?.8:0));c[j]=n<0?0xff000000:GEW[n>4?4:n];z[j]=26;}}
 // zwei Fäuste am Saum, eine mit Ringen
 if(t<SACKAB+.62){const zu=sm(rampe(t,SACKAB+.2,SACKAB+.5)),Zf=20,hh=h/P.f*Zf/2,br=w/P.f*Zf/2,y=hh-rand/h*2*hh*(1+dun*.5),L=(a=>{const n=Math.hypot(...a);return a.map(v=>v/n);})(blick(P,.35,.8,-1).map((v,i)=>v-P.C[i]));for(const s of [1,-1]){const X1=mix(br*.62,br*.2,zu)*s,p=blick(P,X1+s*1.5,y+.2,Zf),ri=(a,b)=>a.map((v,i)=>v-b[i]),vv=ri(blick(P,X1,y-.1,Zf),p),up=ri(blick(P,X1+s*1.5,y+5,Zf-1),p);R.hand(P,p,vv,up,1.15,FAUST,L,{links:s>0,beuge:[.72,.76,.8,.84],daumen:.15,ringe:s>0?RINGE():[]});const e=blick(P,X1+s*7,y+3.5,Zf+1);const q=k=>p.map((a,i)=>mix(a,e[i],k));R.glied(P,p,q(.3),.6,.7,FAUST,L);R.glied(P,q(.26),q(.38),1.05,1.1,s>0?BORTE:LEDER,L,{ab:.01,bis:.99,glanz:1});R.glied(P,q(.38),e,1,2,s>0?AERMELD:LEDER,L);}
  if(dun>.5)verdunkeln(P,rampe(dun,.5,.95));}}
function verdunkeln(Q,k){const c=Q.c;for(let Y=0;Y<Q.h;Y++)for(let X0=0;X0<Q.w;X0++)if(BAY[(Y&3)*4+(X0&3)]+.5<k*1.1)c[Y*Q.w+X0]=0xff000000;}
function geholtBild(t0){const t=t0+ANFANG;if(t>=DUNKEL){VG.flach();F(G,0,0,B.W,B.H,'#000');VG.rand(0,true);return;}
 if(t>SACKAB+.25&&NACHBILD&&NACHBILD.length===P.c.length)P.c.set(NACHBILD);/* unter dem geschlossenen Sack steht das letzte Bild, nur das Gewebe bewegt sich */else{szene(t);if(t>SACKAB+.18)(NACHBILD?.length===P.c.length?NACHBILD:NACHBILD=new Uint32Array(P.c.length)).set(P.c);}sack(t);zeigen(t<LOS?Math.sin(rampe(t,RISS,HALT)*PI)*.09:Math.sin(rampe(t,6.8,8.1)*PI)*-.1+(t>STURZ&&t<STURZ+.5?Math.sin((t-STURZ)*30)*.012:0));
 if(t>=KNALL&&t<KNALL+.16)VG.ton2('#ffb050',.3*(1-Math.floor((t-KNALL)/.04)/4));VG.rand(.5,true,P.w);}

// ---------- Klänge ----------
Object.assign(VG.EIGEN,{
 huf(A,z,t,v){for(const [f0,f1,d,k] of [[150,62,.09,1],[520,240,.03,.35]]){const o=A.createOscillator(),g=A.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v*k,t);g.gain.exponentialRampToValueAtTime(.001,t+d+.03);o.connect(g);g.connect(z);o.start(t);o.stop(t+d+.04);}},
 // Hund hinter der Tür: heisere Kehle mit zwei Vokalen (Rezept wie hund-sound.js, nur dumpfer)
 hund(A,z,t,v){for(const [d,p] of [[0,1],[.23,.94]]){const a=t+d,l=.15,o=A.createOscillator(),g=A.createGain(),tp=A.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(190*p,a);o.frequency.linearRampToValueAtTime(330*p,a+.04);o.frequency.linearRampToValueAtTime(150*p,a+l);tp.type='lowpass';tp.frequency.value=1500;g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+.014);g.gain.exponentialRampToValueAtTime(.001,a+l+.05);for(const [f,q,k] of [[620,4,1],[1150,5,.8]]){const b=A.createBiquadFilter(),bg=A.createGain();b.type='bandpass';b.frequency.value=f*p;b.Q.value=q;bg.gain.value=k;o.connect(b);b.connect(bg);bg.connect(tp);}const n=A.createBufferSource(),ng=A.createGain(),nb=A.createBiquadFilter();n.buffer=VG.rauschen(A,.25);nb.type='bandpass';nb.frequency.value=900;ng.gain.value=.9;n.connect(nb);nb.connect(ng);ng.connect(tp);tp.connect(g);g.connect(z);o.start(a);o.stop(a+l+.06);n.start(a);n.stop(a+l+.06);}},
 krach(A,z,t,v){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain(),o=A.createOscillator(),h=A.createGain();s.buffer=VG.rauschen(A,1);f.type='lowpass';f.frequency.setValueAtTime(5200,t);f.frequency.exponentialRampToValueAtTime(260,t+.5);g.gain.setValueAtTime(v*2.4,t);g.gain.exponentialRampToValueAtTime(.001,t+.7);s.connect(f);f.connect(g);g.connect(z);s.start(t);o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(34,t+.25);h.gain.setValueAtTime(v*1.3,t);h.gain.exponentialRampToValueAtTime(.001,t+.45);o.connect(h);h.connect(z);o.start(t);o.stop(t+.5);
  for(let i=0;i<9;i++){const a=t+.02+i*.028+(i*i%5)*.011,q=A.createOscillator(),k=A.createGain();q.type='square';q.frequency.setValueAtTime(900-i*60,a);q.frequency.exponentialRampToValueAtTime(180,a+.03);k.gain.setValueAtTime(v*.22*(1-i/11),a);k.gain.exponentialRampToValueAtTime(.001,a+.05);q.connect(k);k.connect(z);q.start(a);q.stop(a+.06);}},
 lohe(A,z,t,v){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=VG.rauschen(A,1.6);f.type='lowpass';f.frequency.setValueAtTime(140,t);f.frequency.linearRampToValueAtTime(900,t+.3);f.frequency.exponentialRampToValueAtTime(200,t+1.3);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*2,t+.22);g.gain.exponentialRampToValueAtTime(.001,t+1.4);s.connect(f);f.connect(g);g.connect(z);s.start(t);},
 kratz(A,z,t,v){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain(),m=A.createOscillator(),mg=A.createGain();s.buffer=VG.rauschen(A,.4);f.type='bandpass';f.Q.value=3;f.frequency.setValueAtTime(1500,t);f.frequency.linearRampToValueAtTime(2700,t+.2);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.03);g.gain.linearRampToValueAtTime(0,t+.24);m.type='square';m.frequency.value=64;mg.gain.value=v*.5;m.connect(mg);mg.connect(g.gain);s.connect(f);f.connect(g);g.connect(z);s.start(t);m.start(t);m.stop(t+.24);},
 // Atem im Sack: dumpf, dicht am Ohr
 sackatem(A,z,t,v){for(const [d,l,f0,f1] of [[0,.26,300,700],[.34,.3,620,260]]){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=VG.rauschen(A,.6);f.type='bandpass';f.Q.value=1.4;f.frequency.setValueAtTime(f0,t+d);f.frequency.linearRampToValueAtTime(f1,t+d+l);g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(v,t+d+l*.4);g.gain.linearRampToValueAtTime(0,t+d+l);s.connect(f);f.connect(g);g.connect(z);s.start(t+d);s.stop(t+d+l+.02);}}});

const e1=(k,t,ab,f)=>VG.einmal(k,t,ab,f);
VG.sequenz({id:'heim',laden:['../sturz-fx.js','../gangarten.js','../koennen-stufen.js','vorgeschichte-dreh.js','vorgeschichte-bewegung.js','vorgeschichte-raum.js','vorgeschichte-haar.js'],klang:['hitBlunt','warcry2','effort','cry','step','throw','boneCrack','fall'],
 vorab,async bauen(){await vorab();await VG.luft();try{IRIS=M.faceTraits(VG.held.jung).iris||IRIS;}catch(e){}GES=mk(160,104);GF=mk(160,104,{willReadFrequently:true});heldBauen();await VG.luft();await kreisBauen();setze();},
 szenen:[
 {id:'kerze',len:2.95,an(){setze();VG.raumLaut('wind',.12,.4);},schritt(t,dt){uhr(t,dt);e1('an',t,.2,()=>{VG.eigen('hauch',.22);VG.raumLaut('knistern',.55,.2);});HUF.forEach((z,i)=>e1('h'+i,t,z,()=>VG.eigen('huf',mix(.12,.75,rampe(z,1.1,2.9)))));e1('b1',t,1.75,()=>VG.eigen('hund',.35));e1('b2',t,2.4,()=>VG.eigen('hund',.6));},malen:kerzeBild},
 {id:'augen',len:1,schritt(t,dt){uhr(t+2.95,dt);e1('sch',t,.06,()=>VG.eigen('schnauben',.45));e1('s1',t,.22,()=>VG.spiel('step',.6));e1('s2',t,.42,()=>VG.spiel('step',.75));e1('hz',t,.62,()=>{VG.eigen('herz',.9);VG.raumLaut('wind',0,.05);VG.raumLaut('knistern',.2,.05);});},malen:augenBild},
 {id:'geholt',len:DUNKEL-ANFANG,schritt(t0,dt){const t=t0+ANFANG,f=HELD.f;
   e1('knall',t,KNALL,()=>{VG.eigen('krach',.9);VG.spiel('hitBlunt',.8);B.wackel=1.1;knall();VG.raumLaut('knistern',0,.02);VG.raumLaut('wind',.7,.05);});e1('hauch',t,KNALL+.03,()=>VG.eigen('hauch',.5));e1('ruf',t,4.3,()=>VG.spiel('warcry2',.55));e1('stuhl',t,KNALL+.4,()=>VG.spiel('fall',.5));
   for(const [i,z] of [4.4,4.58,4.74,4.9,5.04].entries())e1('st'+i,t,z,()=>VG.spiel('step',.7));e1('steh',t,4.14,()=>f.haltung({m:{x:15,y:-42},o:{x:-15,y:-44}}));e1('renn',t,4.5,()=>{f.haltung({m:{x:16,y:-56},o:{x:-13,y:-34}});});e1('wurf',t,4.4,()=>VG.spiel('throw',.6));e1('brand',t,4.88,()=>{VG.eigen('lohe',.7);VG.raumLaut('knistern',.9,.4);});
   e1('hand',t,HANDAUF,()=>{VG.spiel('hitBlunt',1);VG.eigen('muenze',.2);B.wackel=.55;});e1('riss',t,RISS,()=>{HELD.q.tempo=390;f.gehe(f.a.x-121,'back');f.haltung({m:{x:21,y:-60},o:{x:-15,y:-46}});VG.eigen('tuch',.8);VG.spiel('effort',.8);B.wackel=.4;});for(const [i,z] of [5.55,5.68,5.8,5.93].entries())e1('zz'+i,t,z,()=>VG.spiel('step',.55));
   e1('halt',t,HALT-.03,()=>{VG.spiel('hitBlunt',.6);B.wackel=.35;});for(let i=0;i<4;i++)e1('fi'+i,t,HALT+.16+i*.075,()=>VG.eigen('tick',.5));e1('los',t,LOS,()=>{HELD.q.tempo=250;f.gehe(f.a.x-900,'back');VG.eigen('kratz',.5);VG.spiel('cry',.9);B.wackel=.5;f.haltung(HALT_LOS);});
   e1('feuer',t,6.7,()=>{VG.eigen('lohe',1);VG.raumLaut('knistern',1.6,.3);VG.raumLaut('wind',1.3,.3);});for(let i=0;i<9;i++)e1('zl'+i,t,6.85+i*.21,()=>VG.spiel('step',.45));e1('lohe2',t,7.5,()=>VG.eigen('lohe',.8));
   e1('sturz',t,STURZ,()=>{VG.eigen('krach',.6);VG.eigen('lohe',1.2);B.wackel=.45;for(let i=0;i<10;i++)fund(60+i*4,112,HM+(i-5)*11,7,60,1.3,150);});e1('sack',t,SACKAB-.02,()=>VG.eigen('tuch',1.2));e1('dumpf',t,SACKAB+.22,()=>{VG.raumLaut('knistern',.12,.05);VG.raumLaut('wind',.35,.05);VG.eigen('sackatem',.8);B.wackel=.3;});e1('zurr',t,SACKAB+.46,()=>{VG.eigen('tuch',.7);VG.eigen('kratz',.25);VG.raumLaut('wind',.1,.05);});
   uhr(t,dt);},malen:geholtBild},
 {id:'schwarz',len:ENDE-DUNKEL,an(){VG.raumLaut('wind',0,.03);VG.raumLaut('knistern',0,.03);},schritt(t){e1('herz',t,.12,()=>VG.eigen('herz',1.15));},malen(){VG.flach();F(G,0,0,B.W,B.H,'#000');VG.rand(0,true);}}]});
window.VGHEIM={kamera,get held(){return HELD;},licht,hell1,feuer,muster:()=>MU,ZEIT:{ANFANG,KNALL,HANDAUF,RISS,HALT,LOS,STURZ,SACKAB,DUNKEL,ENDE}};
})();
