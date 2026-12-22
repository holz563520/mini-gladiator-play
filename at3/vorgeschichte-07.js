'use strict';
// WAS DIE DATEI TUT: Sequenz 7 „A Generous Man“ der Vorgeschichte (INTRO_FAHRPLAN.md, VB5-7), 2:12 bis 2:33 im Lied. Genau 21 s, ruhig bis 10,8 (Schläge bei u = 0,64·k − 0,02), dort der harte Einsatz, danach Schläge bei u = 11,5 + 0,64·k.
//  0,00 zimmer  Aus dem Schwarz entzündet die Hand mit den Ringen eine Kerze nach der anderen (0,62 · 1,26 · 1,90). Die Kamera gleitet an einem Turm aus Münzen vorbei, dahinter zum ersten Mal sein Gesicht (2,54).
//  3,18         Von oben: die Urkunde rollt sich aus, ganz unten steht klein *AFTER ONE / FINAL FIGHT (4,46).
//  5,74         Die Hand mit den Ringen und der Panzerhandschuh greifen ineinander (6,38). Die Kamera hebt sich über seine Schulter: an der Wand der riesige Schatten des Besitzers, und nur der Schatten grinst (7,02).
//  8,30 gang    Versteckter Schnitt durch das Schwarz des Schattens: der Mantel der Unendlichkeit füllt das Bild. Die Kamera geht hinter ihm her durch den dunklen Gang auf das weiße Tor zu und mit ihm hinaus.
// 10,80 tiger   Harter Einsatz: aus der Sonne springt der Tiger. 11,00 Gegenschuss von unten, die Kamera taucht unter dem Sprung durch (Weitwinkel). 11,50 der Tiger fällt in die Klinge, beide überschlagen sich,
//               die Hinterläufe reißen ihm den Schenkel auf (12,14). 12,78 Stille: der Tiger liegt auf ihm, nur Blut tropft von der Spitze. 14,06 der Tiger rutscht von der Klinge, 15,34 die Arena tobt.
// 16,62         Er steht auf, das Bein blutet, hebt das Schwert zur Loge. Die Kamera steigt mit, die Loge kommt näher: Hier setzt Sequenz 8 an (2:33).
// Der Besitzer ist die Originalfigur aus Sequenz 2 (graues Haar, weinroter Ärmel mit Goldborte, Mantel 33, Ringe mit Rubin und Smaragd); sein Gesicht in der Nähe ist das 1.0-Gesicht (faceShot). Der Tiger ist der Kaspische Tiger
// aus 1.0 (VGTIER.tiger). Kerzenlicht und Torlicht in festen Stufen, in Wand und Boden eingemalt. Überschlag: beide Körper werden gemeinsam als starre Gruppe gedreht (Matrix G auf alle Knochen).
(()=>{
const VG=window.VG,{cl,sm,mix,rampe,hsh,mk,F,bahn,TAU,B}=VG,PI=Math.PI;
let D,R,U,V,BA,BI,SF,FI={},MU={},TO={},ST,ORT={};
const X=c=>c.getContext('2d',{willReadFrequently:true}),pack=(r,g,b)=>(255<<24|b<<16|g<<8|r)>>>0,LN=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l);};
const T7=k=>.64*k-.02,T8=k=>11.5+.64*k,ENDE=21;
const Z={K1:T7(1),K2:T7(2),K3:T7(3),GESICHT:T7(4),URK:T7(5),FUSS:T7(7),HAND:T7(9),GRIFF:T7(10),GRINS:T7(11),SCHUB:T7(12),GANG:T7(13),TOR:T7(15),HART:10.8,UNTER:11.0,STOSS:T8(0),RISS:T8(1),LIEGT:T8(2),RUTSCH:T8(4),JUBEL:T8(6),AUF:T8(8),STEHT:T8(10),HEBT:T8(11)};
const fenster=(u,a,b,c,d)=>sm(rampe(u,a,b))*(1-sm(rampe(u,c,d)));
// Licht in festen Stufen: Kerzen (wie der Gang in Sequenz 6), Torlicht im Gang, Nachmittagssonne, Gegenlicht (Tiger vor der Sonne)
const ST7={flach:[[.5,.5,.56],[.66,.66,.7],[.8,.8,.82],[.92,.92,.92],[1.02,1.01,1],[1.12,1.1,1.06]],kerze:[[.05,.05,.1],[.14,.1,.14],[.34,.21,.17],[.66,.41,.25],[1.0,.68,.38],[1.34,1.0,.62]],gang:[[.06,.06,.09],[.13,.12,.15],[.3,.27,.27],[.6,.55,.5],[.95,.9,.82],[1.25,1.2,1.1]],sonne:[[.42,.4,.5],[.56,.52,.58],[.74,.66,.64],[.92,.82,.72],[1.08,.97,.82],[1.22,1.1,.92]],gegen:[[.07,.05,.06],[.1,.07,.07],[.14,.1,.09],[.2,.14,.12],[.28,.2,.16],[.4,.28,.2]]};
const LS=LN([.32,.42,1]);// Nachmittagssonne: tief, von +z (hinter dem Tiger)
const RM=470,RHO=236,GH=118,GTOR=[31,32];// Ränge, Höhe der Wand mit Tor; das Tor liegt bei −z (Ringstücke 31 und 32)

// ---------- Zimmer des Besitzers: Tisch bei z −40 … 20, Oberkante 40; Wand bei z −110; er sitzt bei z −56; Kerzen auf dem Tisch ----------
const KERZE=[[34,40,2],[-46,40,-8],[-36,40,14],[50,40,-14]],KH=13,MUENZT=[[-25,40,6,31],[-40,40,-20,17],[-25,40,-24,11],[27,40,-22,6]];// Kerzen: Fuß; Münztürme: x, y, z, Zahl
const kerzenAn=u=>u<Z.K1?0:u<Z.K2?1:u<Z.K3?2:u<2.2?3:4;
const WZ=-110,WX0=-160,WX1=160,WY1=200;
function zimmerLicht(n,x,y,z){let b=0;for(let i=0;i<n;i++){const k=KERZE[i],d=Math.hypot(x-k[0],(y-k[1]-KH-2)*.9,(z-k[2])*.8);b=Math.max(b,1.25-d/150);}return cl(b,0,1);}
const LW7=[.08,.17,.3,.48,.72,1.0];
function stufen(im,ort,n,kalt=0){return;/* Licht kommt je Bildpunkt aus raumLicht */const q=new Uint32Array(im.data.buffer),w=im.width;for(let i=0;i<q.length;i++){const x=i%w,y=i/w|0,[a,b,c]=ort(x,y),s=Math.max(0,Math.min(5,zimmerLicht(n,a,b,c)*5.2+U.BAY[(y>>1&3)*4+(x>>1&3)]*.7+.3|0)),k=LW7[s],v=q[i];if((v>>>24)<120)continue;q[i]=pack(Math.min(255,(v&255)*k*1.18)|0,(v>>8&255)*k*.9|0,(v>>16&255)*(k*.6+.06+kalt)|0);}}
function zimmerBau(){// Wand: Putz, dunkle Holzleiste, Regal mit Schriftrollen; je Kerzenzahl ein Bild
 const W=512,H=256,e=W/(WX1-WX0),ey=H/WY1,c0=mk(W,H,{willReadFrequently:true}),g=X(c0);F(g,0,0,W,H,'#7a6a58');for(let i=0;i<2600;i++)F(g,hsh(i*3.1)*W|0,hsh(i*7.3)*H|0,2+hsh(i)*6|0,1,i%3?'#6f604f':'#857463');
 for(let r=0;r<3;r++)for(let x=-(r&1)*40;x<W;x+=80)F(g,x,H-40+r*14,78,12,r&1?'#4a3427':'#553c2c');F(g,0,H-44,W,4,'#3a281e');
 // Regal links: Rollen; rechts: Kiste mit Siegel; Kritzelei der Buchhaltung
 for(const [x0,y0] of [[40,80],[40,120]]){F(g,x0,y0,120,5,'#4a3022');for(let i=0;i<9;i++){const x=x0+6+i*12;F(g,x,y0-9,10,9,i%3?'#d6c49a':'#c4ae80');F(g,x+3,y0-7,4,4,'#8a2a22');}}
 g.font='22px "AT3 Text",monospace';g.textAlign='center';for(const [s,x,y] of [['IN',380,70],['OUT',380,92],['IN',440,70],['IN',440,92]]){g.fillStyle='#2a1e16';g.fillText(s,x,y);}F(g,360,96,100,2,'#2a1e16');F(g,428,62,2,36,'#2a1e16');
 MU.wand=[];for(let n=0;n<=4;n++){const c=mk(W,H,{willReadFrequently:true}),q=X(c);q.drawImage(c0,0,0);const im=q.getImageData(0,0,W,H);for(let i=3;i<im.data.length;i+=4)im.data[i]=255;stufen(im,(x,y)=>[WX0+x/e,(H-1-y)/ey,WZ],n);q.putImageData(im,0,0);MU.wand.push(c);}
 MU.wandB=MU.wand.map(c=>R.bild(c));
 // Tisch: dunkles Holz, Platte von oben; Boden
 const t0=mk(256,128,{willReadFrequently:true}),tg=X(t0);F(tg,0,0,256,128,'#5a3a26');for(let i=0;i<40;i++)F(tg,0,i*3+(hsh(i)*2|0),256,1,i%2?'#4e3220':'#64422c');for(let i=0;i<30;i++)F(tg,hsh(i*5)*256|0,hsh(i*9)*128|0,6,1,'#3c2618');
 MU.tisch=[];MU.boden=[];for(let n=0;n<=4;n++){const c=mk(256,128,{willReadFrequently:true}),q=X(c);q.drawImage(t0,0,0);let im=q.getImageData(0,0,256,128);stufen(im,(x,y)=>[-80+x/256*160,40,-40+y/128*60],n);q.putImageData(im,0,0);MU.tisch.push(R.bild(c));
  const b=mk(256,256,{willReadFrequently:true}),bg=X(b);F(bg,0,0,256,256,'#3e3229');for(let r=0;r<8;r++)for(let x=-(r&1)*20;x<256;x+=40)F(bg,x+1,r*32+1,38,30,hsh(x+r*9)<.5?'#463a30':'#3a2f27');im=bg.getImageData(0,0,256,256);stufen(im,(x,y)=>[-160+x/256*320,0,-110+y/256*220],n);bg.putImageData(im,0,0);MU.boden.push(R.bild(b));}
 // Vorderseite des Tischs, Stuhl
 const v=mk(64,32,{willReadFrequently:true}),vg=X(v);F(vg,0,0,64,32,'#3c2518');F(vg,0,0,64,3,'#6a4a32');for(let x=4;x<64;x+=16)F(vg,x,6,10,22,'#341f14');MU.front=R.bild(v);}
// Urkunde: 128 × 256 für 40 × 80 Einheiten. Oben Titel, dann Kleingedrucktes, Siegel, ganz unten die Fußnote
function urkundeBau(){const c=mk(128,256,{willReadFrequently:true}),g=X(c);F(g,0,0,128,256,'#e6d6ae');for(let i=0;i<500;i++)F(g,hsh(i*3.3)*128|0,hsh(i*5.7)*256|0,2,1,i%2?'#d8c69a':'#eee0bc');F(g,0,0,128,3,'#b89a66');F(g,0,253,128,3,'#b89a66');F(g,0,0,3,256,'#c8ac78');F(g,125,0,3,256,'#c8ac78');
 g.textAlign='center';g.fillStyle='#2a1a10';g.font='15px "AT3 Text",monospace';g.font='11px "AT3 Text",monospace';g.fillText('CERTIFICATE OF',64,18);g.font='29px "AT3 Text",monospace';g.fillText('FREEDOM',64,44);F(g,14,52,100,2,'#6a3a22');
 for(let r=0;r<11;r++){const y=66+r*9;for(let x=12;x<116;){const l=4+hsh(r*17+x)*14|0;if(x+l>116)break;F(g,x,y,l,2,'#5a4632');x+=l+3;}}
 // Siegel und Unterschrift
 for(let y=-10;y<=10;y++){const b=Math.sqrt(100-y*y)|0;F(g,90-b,178+y,b*2,1,'#9a2420');}for(let y=-6;y<=6;y++){const b=Math.sqrt(36-y*y)|0;F(g,90-b,178+y,b*2,1,'#b8342c');}F(g,88,172,4,12,'#7a1a16');
 for(let i=0;i<30;i++)F(g,16+i*2,180+Math.sin(i*.7)*5|0,3,2,'#24160e');g.font='9px "AT3 Text",monospace';g.fillStyle='#4a3424';g.fillText('OWNER',36,200);
 g.font='10px "AT3 Text",monospace';g.fillStyle='#3a2414';g.fillText('*AFTER ONE',64,232);g.fillText('FINAL FIGHT',64,244);
 MU.urkunde=c;MU.urkundeB=R.bild(c);}
// Gesicht des Besitzers aus 1.0 (faceShot) auf einer Tafel, im Kerzenlicht von unten in festen Stufen. n = Kerzen
function gesichtBild(mood){const g=FI.og,FW=160,FH=104,c=mk(FW,FH,{willReadFrequently:true});VG.wahl.gesicht(c,g,{haut:0,narbe:0,grau:1,yaw:.05,blick:[0,.1],mood,sink:0},6);const q=X(c),im=q.getImageData(0,0,FW,FH),d=new Uint32Array(im.data.buffer);
  /* unter dem Kinn: Tunika statt nackter Schultern, die Linie am Hals wird Goldborte */for(let i=0;i<d.length;i++){const v=d[i];if((v>>>24)<120){d[i]=0;continue;}const x=i%FW,y=i/FW|0;if(y<66||y<74&&Math.abs(x-80)<16)continue;const l=((v&255)*.3+(v>>8&255)*.5+(v>>16&255)*.2)/255;d[i]=y<70?pack(mix(110,236,l)|0,mix(76,184,l)|0,mix(20,70,l)|0):pack(mix(54,196,l)|0,mix(10,54,l)|0,mix(16,60,l)|0);}
  const T=mk(256,128,{willReadFrequently:true});X(T).putImageData(im,48,12);return R.bild(T);}
function gesichtBau(){MU.gesicht=['calm','smirk'].map(gesichtBild);}
// Schatten des Besitzers an der Wand: einmal aus den Punkten der Puppe von den Kerzen aus auf die Wand geworfen. Das Grinsen ist eine Sichel aus Licht im Kopf des Schattens, drei feste Stufen
function schattenBau(){const W=512,H=256,e=W/(WX1-WX0),ey=H/WY1,mk2=new Uint8Array(W*H),L=[4,40+KH+4,-2],o=FI.o;let kx=0,ky=0,kn=0;
 for(const G of o.GR){const m=o.M[G.a];for(let i=0;i<G.k;i++){const x=m[0]*G.x[i]+m[1]*G.y[i]+m[2]*G.z[i]+m[9],y=m[3]*G.x[i]+m[4]*G.y[i]+m[5]*G.z[i]+m[10],z=m[6]*G.x[i]+m[7]*G.y[i]+m[8]*G.z[i]+m[11],t=(WZ-L[2])/(z-L[2]);if(t<1)continue;const X1=L[0]+(x-L[0])*t,Y1=L[1]+(y-L[1])*t,a=(X1-WX0)*e|0,b=H-1-(Y1*ey|0);if(G.a===2){kx+=X1;ky+=Y1;kn++;}for(let j=0;j<5;j++)for(let k=0;k<5;k++){const A=a+k-2,Bq=b+j-2;if(A>=0&&Bq>=0&&A<W&&Bq<H)mk2[Bq*W+A]=1;}}}
 {/* Ränder glätten: zweimal schließen */for(let r=0;r<2;r++){const q=mk2.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(q[i])continue;const n=q[i-1]+q[i+1]+q[i-W]+q[i+W];if(n>=3)mk2[i]=1;}}}
 const KX=kx/kn,KY=ky/kn;MU.schattenKopf=[KX,KY];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const G of o.GR){if(G.a!==2)continue;const m=o.M[2];for(let i=0;i<G.k;i+=3){const x=m[0]*G.x[i]+m[1]*G.y[i]+m[2]*G.z[i]+m[9],y=m[3]*G.x[i]+m[4]*G.y[i]+m[5]*G.z[i]+m[10],z=m[6]*G.x[i]+m[7]*G.y[i]+m[8]*G.z[i]+m[11],t=(WZ-L[2])/(z-L[2]);const X1=L[0]+(x-L[0])*t,Y1=L[1]+(y-L[1])*t;x0=Math.min(x0,X1);x1=Math.max(x1,X1);y0=Math.min(y0,Y1);y1=Math.max(y1,Y1);}}const HW2=(x1-x0)/2,HH2=(y1-y0)/2,CY=(y0+y1)/2;
 MU.schatten=[0,1,2,3].map(s=>{const c=mk(W,H,{willReadFrequently:true}),q=X(c);q.drawImage(MU.wand[4],0,0);const im=q.getImageData(0,0,W,H),d=new Uint32Array(im.data.buffer);for(let i=0;i<d.length;i++){if(!mk2[i])continue;const x=i%W,y=i/W|0,wx=WX0+x/e,wy=(H-1-y)/ey,dx=(wx-KX)/HW2,dy=(wy-CY)/HH2;
   // Sichel: zwischen zwei Bögen unter der Kopfmitte; Augen: zwei schräge Schlitze. Je Stufe weiter offen
   let licht=false;if(s>0){/* Mund: breite Sichel unter der Mitte, Mundwinkel hoch, Zähne; Augen: schmale schräge Schlitze */const my=-.42,d=Math.hypot(dx/.78,(dy-my-.32)/.5);if(dy<my+.2&&d>.62-.04*s&&d<.62+.06+.05*s&&Math.abs(dx)<.5+.08*s){const zahn=s>1&&Math.abs((dx*9+50.5)%1-.5)<.12&&d>.66;if(!zahn)licht=true;}
    for(const sg of [-1,1]){const ex=dx*sg-.36,e2=dy-.16+ex*.7;if(ex>-.16&&ex<.12&&Math.abs(e2)<.03+.02*s)licht=true;}}
   if(!licht){const v=d[i];d[i]=pack((v&255)*.2|0,(v>>8&255)*.17|0,(v>>16&255)*.22|0);}}q.putImageData(im,0,0);return R.bild(c);});}

// ---------- Arena am Nachmittag ----------
function rang(steh,leer){/* leer (ab VB5-10): niemand sitzt da */const W=2048,H=256,c=mk(W,H,{willReadFrequently:true}),g=X(c),wa=Math.round(GH/RHO*H)+4,rh=17,RE=Math.floor((H-wa-10)/rh),y0=H-wa-RE*rh;
 F(g,0,0,W,y0,'#d8b07a');for(let x=0;x<W;x+=9)F(g,x,0,8,y0-4,x%27?'#c89a66':'#b8885a');F(g,0,y0-5,W,5,'#8a6a48');/* Sonnensegel */for(let x=0;x<W;x+=128){F(g,x,0,64,y0-6,'#a8402e');F(g,x+64,0,64,y0-6,'#d8c49a');}
 for(let r=0;r<RE;r++){const y=y0+r*rh;F(g,0,y,W,rh,r&1?'#b89a74':'#c4a680');F(g,0,y+rh-3,W,3,'#e0c8a0');for(let x=1+(r&1)*4;x<W-7;x+=8){if(x%256<12){F(g,x,y,8,rh,'#a8885e');continue;}const n=hsh(x*1.7+r*57);if(n>.86||leer)continue;BA.mensch(g,x,y+rh-11,hsh(x*2.1+r*13),steh||hsh(x*5+r)>.9);}}
 // Wand mit Bogen und Steinen; das große Tor bei −z (Bildmitte 1024) bleibt offen, gemalt wird nur sein Bogen
 F(g,0,H-wa,W,wa,'#b49a7a');for(let y=0;y<Math.floor(wa/18);y++)for(let x=-(y&1)*22;x<W;x+=44){const n=hsh(x+y*71);F(g,x+1,H-wa+4+y*18,42,16,n<.4?'#b8a080':n<.7?'#c0a888':'#a89070');F(g,x+1,H-wa+4+y*18,42,1,'#d8c4a4');}F(g,0,H-wa-4,W,6,'#e0ccaa');F(g,0,H-wa+2,W,2,'#7a6448');
 const S=(L,x)=>BA.schildMalen(g,{schild:L},x,H-wa+16,true);S(['NO REFUNDS','IF IT WINS'],520);S(['FINAL FIGHT','EVERY WEEK'],1530);
 // Loge bei +z (Bildrand, läuft um): Purpur, Säulen, Vergoldung
 for(const x0 of [-70,W-70]){F(g,x0,y0-40,140,60,'#5a2a5e');F(g,x0,y0-46,140,8,'#d8a838');for(let i=0;i<5;i++)F(g,x0+6+i*31,y0+18,6,40,'#e8dcc0');F(g,x0,y0+56,140,6,'#d8a838');F(g,x0+20,y0+20,100,34,'#2a1420');}
 const im=g.getImageData(0,0,W,H),d=im.data;for(let i=3;i<d.length;i+=4)d[i]=d[i]>127?255:0;g.putImageData(im,0,0);return R.bild(c);}
function himmelBild(){const c=mk(256,256,{willReadFrequently:true}),g=X(c),f=['#4a78a8','#5a88b2','#6e98ba','#88aabe','#a6bcc2','#c4ccc0','#dcd6b8'],q=[60,100,132,160,186,214,256];f.forEach((h,k)=>{const a=k?q[k-1]:0;F(g,0,a,256,q[k]-a,h);if(k)for(let x=0;x<256;x+=4){F(g,x,a-2,2,2,h);F(g,x+2,a-5,2,2,h);}});
 for(let i=0;i<14;i++){const x=hsh(i*3.7)*256|0,y=30+hsh(i*5.1)*110|0,w=40+(hsh(i*7)*60|0);for(const a of [0,-256]){F(g,x+a,y,w,4,'#e8e2d0');F(g,x+a+6,y-3,w-14,3,'#f4eee0');}}return R.bild(c);}
function platz(N){const c=mk(N,N,{willReadFrequently:true}),g=X(c),base='#c8a070',m=VG.mixHex,D1=m(base,'#4a3428',.2),D2=m(base,'#4a3428',.36),H1=m(base,'#fff0cc',.3);F(g,0,0,N,N,base);for(let i=0;i<N*11;i++){const q=hsh(i*1.3);F(g,hsh(i*2.1)*N|0,hsh(i*3.7)*N|0,2+q*7|0,1+(i%4===0),i%3===0?H1:i%3===1?D1:D2);}
 g.translate(N/2,N/2);for(let i=0;i<160;i++){const a=hsh(i*3.1)*TAU,r=30+hsh(i*5.3)*440,w=hsh(i)*PI;for(let j=0;j<9;j++)F(g,Math.cos(a)*r+Math.cos(w)*j*4|0,Math.sin(a)*r+Math.sin(w)*j*4|0,4,2,i%2?D1:H1);}return new Uint32Array(g.getImageData(0,0,N,N).data.buffer.slice(0));}
// Gang hinter dem Tor: Wände bei x ±44, Decke 112, von z −RM−300 bis −RM. Licht des Tors in Stufen eingemalt (je näher am Tor, desto heller)
const GZ0=-RM-300,GZ1=-Math.sqrt(RM*RM-44*44);
function tunnelBau(){const torLicht=(z,y)=>cl(1.15-(GZ1-z)/150-Math.abs(y-50)/400,0,1),mach=(w,h,grund,ort)=>{const c=mk(w,h,{willReadFrequently:true}),g=X(c);grund(g);const im=g.getImageData(0,0,w,h),q=new Uint32Array(im.data.buffer);for(let i=0;i<q.length;i++){const x=i%w,y=i/w|0,[z,yy]=ort(x,y),s=Math.max(0,Math.min(5,torLicht(z,yy)*5.2+U.BAY[(y>>1&3)*4+(x>>1&3)]*.7+.3|0)),k=ST7.gang[s],v=q[i];q[i]=pack(Math.min(255,(v&255)*k[0])|0,Math.min(255,(v>>8&255)*k[1])|0,Math.min(255,(v>>16&255)*k[2])|0);}g.putImageData(im,0,0);return R.bild(c);};
 MU.tWand=mach(512,128,g=>{F(g,0,0,512,128,'#8a7a66');for(let r=0;r<5;r++)for(let x=-(r&1)*30;x<512;x+=60){const n=hsh(x*1.3+r*71);F(g,x+1,r*26+1,58,24,n<.3?'#827262':n<.6?'#907f6c':'#7a6a58');F(g,x+1,r*26+1,58,1,'#a8967e');}for(let i=0;i<40;i++)F(g,hsh(i*3)*512|0,90+hsh(i*7)*30|0,2,8+hsh(i)*20|0,'#5e2a22');},(x,y)=>[GZ0+x/512*300,(127-y)/128*112]);
 MU.tBoden=mach(512,128,g=>{F(g,0,0,512,128,'#7a6a58');for(let r=0;r<3;r++)for(let x=-(r&1)*40;x<512;x+=80)F(g,x+1,r*43+1,78,41,hsh(x+r*7)<.5?'#827060':'#74644f');for(let i=0;i<120;i++)F(g,hsh(i*3.1)*512|0,40+hsh(i*7.7)*48|0,3+hsh(i)*6|0,2,'#5a2a22');},(x,y)=>[GZ0+x/512*300,0]);
 MU.tDecke=mach(512,64,g=>{F(g,0,0,512,64,'#4a4038');for(let x=0;x<512;x+=32)F(g,x,0,4,64,'#3a3028');},(x)=>[GZ0+x/512*300,112]);}

// ---------- Figuren ----------
// Er: die gewählte Gestalt mit vierzig, volle legendäre Rüstung mit Helm, Gladius; Mantel der Unendlichkeit (50)
function heldMach(){const j=VG.held.jung,a=VG.held.alt,g={...j,appearance:{...j.appearance}};g.appearance.beard=a.appearance.beard;g.appearance.style=a.appearance.style;if(a.nose)g.nose={...a.nose};g.weight=a.weight;g.appearance.mark=a.appearance.mark;g.equipment=VG.leer();g.scars=[];VG.ruesten(g,6,{art:'metal',waffe:'gladius'});return g;}
// Der Besitzer: Gestalt aus Sequenz 2, Tunika weinrot mit Goldborte an den Ärmeln
const tunika=(c,x,y,z,li)=>{const r=c&255,g=c>>8&255,b=c>>16&255,l=(r*.3+g*.5+b*.2)/255;if(li===2||li>5)return c;const rot=pack(mix(54,196,l)|0,mix(10,54,l)|0,mix(16,60,l)|0),gold=pack(mix(110,236,l)|0,mix(76,184,l)|0,mix(20,70,l)|0);
 if(li===1)return y<33&&y>31?gold:rot;if(li===3||li===4)return y>40?rot:y>37?gold:c;if(li===0)return y>16?rot:y>14?gold:pack(mix(30,90,l)|0,mix(22,64,l)|0,mix(16,44,l)|0);return c;};
// Krallen am Schenkel: Punkte vorn am linken Oberschenkel bekommen vier Furchen
function schenkel(W){const L=[],S=W.S;for(const e of W.GR){if(e.a!==7&&e.b!==7)continue;for(let i=0;i<e.k;i++){const x=e.x[i],y=e.y[i],z=e.z[i];if(z<.5||y<17*S||y>30*S)continue;const q=(y-17*S+x*.9)/(2.6*S),n=Math.floor(q),d=Math.abs(q-n-.5);if(n<1||n>4)continue;if(d<.24)L.push([e,i,e.c[i],d<.12?pack(200,40,30):pack(96,14,12)]);}}
 W.wund=an=>{if(W.wundJa===an)return;W.wundJa=an;for(const [e,i,a,b] of L)e.c[i]=an?b:a;};W.wund(false);return L.length;}
// Gruppe drehen: G = [9 Drehung, 3 Ort] auf alle Knochen und gemessenen Punkte eines Körpers
const EINS=[1,0,0,0,1,0,0,0,1,0,0,0];
function dreheX(a,c){const s=Math.sin(a),k=Math.cos(a);return [1,0,0,0,k,-s,0,s,k,0,c[1]-k*c[1]+s*c[2],c[2]-s*c[1]-k*c[2]];}
function dreheZ(a,c){const s=Math.sin(a),k=Math.cos(a);return [k,-s,0,s,k,0,0,0,1,c[0]-k*c[0]+s*c[1],c[1]-s*c[0]-k*c[1],0];}
function anwenden(W,G){if(G===EINS)return;for(let i=0;i<W.M.length;i++){const m=U.mal(G,W.M[i]);for(let j=0;j<12;j++)W.M[i][j]=m[j];}const Z=W.jetzt;for(const k in Z){const v=Z[k];if(!Array.isArray(v)||v.length!==3)continue;Z[k]=k==='klinge'?U.ri(G,...v):U.pkt(G,...v);}}

// ---------- Er: Gang, Tor, Arena ----------
const TEMPO=64,ZH=-356,ZSTOSS=-340;// wo er stehen bleibt; wo der Tiger ihn trifft
const zWeg=u=>{const x=Math.max(0,10.62-u);return ZH-TEMPO*(x>=.4?x-.2:x*x/.8);};
function gehPlan(){const L=[],Re=[],ta=.46;let i=0;for(let t=Z.GANG-1.4;t<10.6;t+=ta,i++){const v=(zWeg(t+.01)-zWeg(t))/.01/TEMPO,z=Math.min(zWeg(t+ta*.5)+TEMPO*ta*.55*v,ZH-1);(i&1?Re:L).push([t,i&1?7:-7,z]);}
 L.push([10.72,-7,ZH+4,.36,5]);Re.push([10.96,8,ZH+14,.32,5]);/* stemmt sich: links vor, rechts zurück */return [L,Re];}
let HW={};
function heldChoreo(){const h=FI.h,[L,Re]=gehPlan(),K=[],TA=31*h.gr*.985-h.HY;for(let t=Z.GANG-1.4;t<10.7;t+=.23){const s=Math.sin(t*PI/.46);K.push([t,{dreh:0,tief:TA+2+Math.abs(s),nei:.06,b:[.08,.04,s*.1],k:[.05,0,0],hL:[-6-s*3,-25,8+s*5],hR:[8,-24,6-s*5],wa:1.2}]);}
 K.push([10.76,{dreh:0,tief:TA+3,nei:.1,b:[.12,0,0],k:[-.1,0,0],hL:[-4,-16,16],hR:[4,-15,17],wa:1.5}],[11.0,{tief:TA+6,nei:.14,b:[.16,0,.1],k:[-.25,0,0],hL:[-2,-12,18],hR:[2,-11,19]}],[11.4,{tief:TA+7,nei:.1,k:[-.32,0,0]}]);
 HW.geh=U.kampf(h,{dau:.38,hoch:5,breit:.16,L,R:Re,K});
 // Fall auf den Rücken (Ort C0: so liegt er, wenn die Gruppe zu drehen beginnt)
 const P0=HW.geh(11.42);HW.fall=U.spur(h,[[11.42,{x:P0.x,y:P0.y,z:P0.z,dreh:0,nei:.12,b:[.16,0,.1],k:[-.32,0,0],hL:[-2,-12,18],hR:[2,-11,19],fL:[P0.fLx,0,P0.fLz,true],fR:[P0.fRx,0,P0.fRz,true],fn:[0,0],wa:1.5}],
  [Z.STOSS+.06,{x:P0.x,z:P0.z-4,y:P0.y-3,nei:-.18,b:[-.1,0,0],k:[.1,0,0]}],[11.68,{x:P0.x,z:P0.z-20,y:30,nei:-.95,b:[-.15,0,0],k:[.25,0,0],hL:[-3,-10,15],hR:[3,-9,16],fL:[P0.fLx,6,P0.fLz-4,true],fR:[-10,-24,20]}],
  [11.85,{x:P0.x,z:ZC0,y:13,nei:-1.48,b:[.05,0,0],k:[.35,0,0],hL:[-3,-10,14],hR:[3,-9,15],fL:[-10,-20,18],fR:[10,-22,16],fn:null}],[12.0,{}]]);}
const ZC0=-374;// Becken, wenn er liegt
// Schwertrichtung im Körper: 0 = senkrecht aus der Brust, hoch = zum Kopf geneigt, seit = zur Seite
function klinge(h,p,hoch,seit=0){h.stelle(p);const d=U.ri(h.M[1],seit,hoch,Math.sqrt(Math.max(.05,1-hoch*hoch-seit*seit)));p.kx=d[0];p.ky=d[1];p.kz=d[2];p.kw=1;return p;}
// Liegen, Überschlag, Aufstehen: alles im Rahmen C0, dann mit G in die Welt
let C0=null;
function liegenChoreo(){const h=FI.h;HW.liegt=U.spur(h,[[11.85,{x:0,z:ZC0,y:13,dreh:0,nei:-1.48,rol:0,b:[.05,0,0],k:[.35,0,0],hL:[-3,-10,14],hR:[3,-9,15],fL:[-10,-20,18],fR:[10,-22,16],wa:1.5}],[12.4,{k:[.15,0,.2]}],[Z.LIEGT,{k:[.3,0,-.1],fL:[-10,-22,15],fR:[11,-24,13]}],[13.5,{k:[.32,0,-.12]}],
  [Z.RUTSCH,{hL:[-1,-10,14],hR:[5,-9,15]}],[14.5,{hL:[5,-6,12],hR:[11,-6,13],k:[.2,0,.4]}],[15.0,{hL:[-14,-14,6],hR:[16,-8,10],k:[.5,0,.2],fL:[-12,-26,8],fR:[11,-24,13]}],[16.0,{k:[.6,0,.1],b:[.15,0,0]}],
  // er setzt sich auf, kniet auf dem gesunden Bein, steht, dreht sich zur Loge (C0: −z)
  [Z.AUF,{y:13,nei:-1.42,b:[.2,0,0],k:[.55,0,0],hL:[-18,-14,4],hR:[18,-6,10]}],[17.0,{y:20,z:ZC0+2,nei:-.55,b:[.3,0,0],k:[.1,0,0],hL:[-20,-28,6],hR:[18,-20,14],fL:[-10,0,ZC0+26,true],fR:[11,0,ZC0+32,true],fn:[0,0],wa:1.4}],
  [17.4,{y:28,z:ZC0+12,nei:.35,b:[.25,0,0],k:[-.1,0,0],hL:[-10,-18,14],hR:[16,-26,8],fL:[-10,0,ZC0+26,true],fR:[11,0,ZC0+6,true]}],[17.9,{y:42,z:ZC0+20,dreh:.2,nei:.15,b:[.1,0,0],k:[0,0,0],hL:[-8,-24,8],hR:[12,-26,6],fL:[-10,0,ZC0+26,true],fR:[11,8,ZC0+22,true]}],
  [18.2,{y:44,z:ZC0+22,dreh:1.6,nei:.08,fR:[6,0,ZC0+20,true],fL:[-10,4,ZC0+26,true]}],[Z.HEBT,{y:44.5,z:ZC0+22,dreh:PI,nei:.04,b:[.05,0,0],k:[-.1,0,0],hL:[-10,-22,6],hR:[12,-20,10],fL:[-8,0,ZC0+30,true],fR:[8,0,ZC0+18,true],fn:[0,0],wa:1.5}],
  [19.3,{b:[-.08,0,-.05],k:[-.32,0,0],hR:[8,30,4],wa:.15}],[20.2,{k:[-.36,0,.05],hR:[8,32,5]}],[21,{}]]);}
// Gruppe: Überschlag über den Kopf (−π um x), dann seitlich (π um z), zusammen eine halbe Drehung um die Senkrechte und 30 nach −z
let GM=EINS,GE=null;const MITTE=[0,26,ZC0-6];
function gruppe(u){if(u<11.85)return EINS;const e1=sm(rampe(u,11.85,12.4)),e2=sm(rampe(u,12.3,Z.LIEGT)),a1=-PI*e1,a2=PI*e2,c=[MITTE[0],MITTE[1],MITTE[2]],R1=dreheX(a1,c),R2=dreheZ(a2,c),G=U.mal(R2,R1);G[10]+=26*Math.sin(PI*e1)+8*Math.sin(PI*e2);G[11]+=-30*sm(rampe(u,11.85,12.7));return G;}
const GEND=()=>GE??=gruppe(30);
// Tiger: Anlauf, Sprung (Nase hoch), im Schwert
let TP={};
function tigerChoreo(){const W=FI.t,G=V.GANG.galopp;// Anlauf auf ihn zu (−z), springt bei 10,8
 const Z0=ZSTOSS+414;TP.lauf=V.lauf(W,{gang:G,S:t=>(t-9.6)*170,P:s=>[40,Z0-s+0,PI],kraft:()=>1});TP.ab=10.8;
 TP.flug=t=>{const p=TP.lauf(TP.ab),e=rampe(t,TP.ab,Z.STOSS);p.y+=Math.sin(PI*Math.min(1,e*1.1))*32;p.z=mix(p.z,ZSTOSS+44,e);p.x=mix(p.x,0,sm(e));p.nei=mix(-.25,-1.05,sm(e));p.hn=mix(-.1,.35,e);p.kn=mix(.1,-.2,e);p.ki=1;return p;};}
function vorn(W,p,o){/* Füße im Körper: Vorderpfoten nach vorn und oben, Hinterläufe zurück */W.stelle(p);for(let i=0;i<4;i++){const h=W.heim[i],m=W.M[i<2?1:0],q=U.pkt(m,h[0],h[1]+o[i][1],h[2]+o[i][2]);p['fx'+i]=q[0];p['fy'+i]=q[1];p['fz'+i]=q[2];p['fn'+i]=o[i][3]||0;}return p;}
const FLUG=[[0,34,30,1.2],[0,30,34,1.2],[0,10,-30,-.6],[0,14,-26,-.6]],GREIF=[[0,26,26,1.4],[0,22,30,1.4],[0,4,-10,0],[0,4,-8,0]];

// ---------- Stellen ----------
const ZIMMER={h:[2,64],o:[0,-58]};
function zimmerChoreo(){const h=FI.h,o=FI.o;HW.zimmer=U.spur(h,[[0,{x:ZIMMER.h[0],y:h.HY,z:ZIMMER.h[1],dreh:PI,nei:.02,b:[.02,0,0],k:[.08,0,0],hL:[-6,-26,4],hR:[7,-25,5],fL:[ZIMMER.h[0]+8,0,ZIMMER.h[1]-2,true],fR:[ZIMMER.h[0]-8,0,ZIMMER.h[1]+3,true],wa:1.4}],[Z.HAND,{}],[Z.GRIFF,{hR:[4,-10,26],b:[.08,0,0]}],[Z.GANG,{}]]);
 HW.besitzer=U.spur(o,[[0,{x:0,y:40,z:ZIMMER.o[1],dreh:0,nei:.14,b:[.08,0,0],k:[-.06,0,0],hL:[-11,-18,15],hR:[11,-18,15],fL:[-9,0,-30,true],fR:[9,0,-28,true],wa:1.6}],[Z.GESICHT,{k:[-.1,0,.05]}],[Z.HAND,{b:[.16,0,0]}],[Z.GRIFF,{b:[.24,0,-.1],k:[-.04,0,0]}],[Z.GRINS,{k:[-.1,0,0]}],[Z.GANG,{}]]);}
// Hände beim Handschlag: Ort, wo sie sich treffen, Schütteln
const GP=[6,57,14];
function griffOrt(u){const e=sm(rampe(u,Z.HAND+.1,Z.GRIFF)),sch=u>Z.GRIFF?Math.sin((u-Z.GRIFF)*13)*Math.exp(-(u-Z.GRIFF)*2.2)*1.6:0;return [GP[0],GP[1]+sch,GP[2],e];}
function heldStellen(u){const h=FI.h;let p;
 if(u<Z.GANG){p=HW.zimmer(u);h.stelle(p);return h;}
 if(u<11.42){p=HW.geh(u);const k=sm(rampe(u,10.7,10.95));if(k>0){klinge(h,p,.62);p.kw=k;}h.stelle(p);return h;}
 if(u<11.85){p=HW.fall(u);klinge(h,p,mix(.62,0,sm(rampe(u,Z.STOSS,11.85))));h.stelle(p);return h;}
 p=HW.liegt(u);const seit=.75*fenster(u,Z.RUTSCH,14.5,15.2,15.8),los=sm(rampe(u,15.6,16.4))*(1-sm(rampe(u,18.4,18.9)));klinge(h,p,0,seit);p.kw=1-los;if(u>18.4)p.kw=0;h.stelle(p);anwenden(h,gruppe(u));return h;}
// Tiger im Schwert: Brust auf der Klinge, Vorderpranken an den Schultern, Hinterläufe an den Knien; Reißen = am linken Schenkel entlang
const KL_IN=16;
function aufKlinge(h,len){const a=h.jetzt.haR,d=h.jetzt.klinge;return [a[0]+d[0]*len,a[1]+d[1]*len,a[2]+d[2]*len];}
function tigerImSchwert(u,h){const W=FI.t,J=h.jetzt,e=sm(rampe(u,Z.STOSS,11.85)),p={x:0,y:0,z:0,dreh:PI,nei:mix(-1.05,.06,e),rol:0,bn:mix(.2,-.05,e),bd:0,hn:mix(.35,.15,e),hd:.1,hr:0,kn:mix(-.2,.35,e),kd:.15,kr:.2,ki:u<Z.LIEGT?1:.4,tn:.4,td:Math.sin(u*9)*(u<Z.LIEGT?.5:0)};
 const ri=fenster(u,12.0,12.08,12.36,12.46),r2=rampe(u,12.08,12.36);
 const ziel=[[J.schL,[-5,7,-6]],[J.schR,[5,7,-6]],[ri>0?J.hueL:J.knL,[-8,5,0]],[J.knR,[8,5,0]]];
 for(let i=0;i<4;i++){const [b,o]=ziel[i];let q=[b[0]+o[0],b[1]+o[1],b[2]+o[2]];if(i===2&&ri>0){const k=J.knL,t=[mix(J.hueL[0],k[0],r2)-3,mix(J.hueL[1],k[1],r2)+1.5,mix(J.hueL[2],k[2],r2)];const n=[J.knL[0]+o[0],J.knL[1]+o[1],J.knL[2]+o[2]];q=[mix(n[0],t[0],ri),mix(n[1],t[1],ri),mix(n[2],t[2],ri)];}if(i===3&&ri>0){q[1]+=6*Math.sin(r2*PI*2)*ri;}p['fx'+i]=q[0];p['fy'+i]=q[1];p['fz'+i]=q[2];p['fn'+i]=i<2?.9:-.4;p['fd'+i]=p.dreh;}
 V.halte(W,p,'herz',aufKlinge(h,KL_IN));return p;}
let TS0=null,TL1=null;
function tigerStellen(u,h){const W=FI.t;let p;
 if(u<TP.ab){p=TP.lauf(u);p.ki=u>10.3?1:.3;W.maul(u>10.3);W.stelle(p);return W;}
 if(u<Z.STOSS){p=vorn(W,TP.flug(u),FLUG);const k=sm(rampe(u,11.32,Z.STOSS));if(k>0){const q=tigerImSchwert(Z.STOSS,h);p=U.mischp(p,q,k);}W.maul(true);W.stelle(p);return W;}
 if(u<Z.RUTSCH){p=tigerImSchwert(u,h);W.maul(u<12.95);W.stelle(p);anwenden(W,u<11.85?EINS:gruppe(u));return W;}
 // rutscht von der Klinge: erst an der schrägen Klinge entlang, dann auf die Seite in den Sand
 TS0??=(()=>{const q=tigerImSchwert(Z.RUTSCH,h);return q;})();
 if(!TL1){const q={...TS0,x:TS0.x+56,y:-30,nei:.02,rol:1.45,bn:0,hn:.1,kn:.2,ki:.3,tn:.1,td:0};TL1=vorn(W,q,[[0,-4,14,.2],[0,-2,18,.2],[0,-6,-12,0],[0,-6,-14,0]]);}
 const e=sm(rampe(u,Z.RUTSCH+.1,14.95)),k=1-sm(rampe(u,14.4,14.8));p=U.mischp(TS0,TL1,e);if(k>0){const q=tigerImSchwert(u,h),t=aufKlinge(h,mix(KL_IN,34,sm(rampe(u,Z.RUTSCH,14.6))));V.halte(W,p,'herz',t,k*.9);void q;}
 W.maul(false);W.stelle(p);anwenden(W,gruppe(u));return W;}
// ---------- Nahaufnahme: die Hinterpranke reißt den Schenkel auf (VB5-12) ----------
// Vom Schlag (Z.RISS) an ein halber Augenblick ganz nah: Beide liegen dafür schon in der Endlage (NP), die Pranke fährt zweimal vom Becken zum Knie, vier Krallen ziehen Furchen, aus denen es blutet. Der Schnitt zurück fällt in den Aufprall
const NB=Z.RISS+.54,NP=12.86,imRiss=u=>u>=Z.RISS&&u<NB,ZUG1=.19,ZUG2=[.32,.47];
const zug=u=>{const t=u-Z.RISS;return t<ZUG1?[rampe(t,0,ZUG1),1,1]:t<ZUG2[0]?[1-sm(rampe(t,ZUG1,ZUG2[0])),1-Math.sin(rampe(t,ZUG1,ZUG2[0])*PI),1]:t<ZUG2[1]?[rampe(t,...ZUG2),1,2]:[1,1-.5*rampe(t,ZUG2[1],.54),2];};// [Ort Becken 0 … Knie 1, Druck, wievielter Zug]
const haut7=(h,e,w,rr)=>{const a=h.J.hueL,b=h.J.knL,q=[0,1,2].map(i=>mix(a[i],b[i],e));return U.pkt(h.M[7],q[0]-Math.sin(w)*rr,q[1],q[2]+Math.cos(w)*rr);},KW=k=>.18+k*.36;
function rissStellen(u){const h=heldStellen(NP),W=FI.t,p=tigerImSchwert(NP,h),G=gruppe(NP),[e,d]=zug(u),z=haut7(h,mix(.05,.98,e),.75,9.5+(1-d)*7),v=[z[0]-G[9],z[1]-G[10],z[2]-G[11]],q=[0,1,2].map(i=>G[i]*v[0]+G[3+i]*v[1]+G[6+i]*v[2]);p.fx2=q[0];p.fy2=q[1];p.fz2=q[2];p.fn2=-.9+e*.7;W.maul(true);W.stelle(p);anwenden(W,G);return h;}
function rissKam(u){const h=heldStellen(NP),t=rampe(u,Z.RISS,NB),m=haut7(h,.55,.6,2),n=U.ri(h.M[7],-Math.sin(.95),.12,Math.cos(.95)),d=mix(52,40,sm(t));return {x:m[0]+n[0]*d+6,y:Math.max(10,m[1]+n[1]*d+10),z:m[2]+n[2]*d,tx:m[0],ty:m[1]+2,tz:m[2],brenn:.93};}
function furchenMalen(P,u,h){const [e,d,nr]=zug(u),weit=nr>1?1:e,S7=h.S;for(let k=0;k<4;k++){const w0=KW(k),ri2=x=>w0+(x-.5)*.3+Math.sin(x*9+k)*.03,dick=(nr>1?(e*.45+.62):.6)*(k===0||k===3?.85:1);for(let x=.06;x<weit*.94-.05;x+=.055){const spitz=Math.sin(PI*cl((x+.05)/1.02)),a=haut7(h,x,ri2(x),5.5*S7),b=haut7(h,x+.07,ri2(x+.07),5.5*S7);R.glied(P,a,b,dick*spitz+.55,dick*spitz+.55,TO.riss,LS);const c=haut7(h,x,ri2(x),6.1*S7+dick*.4);D.punkt(P,...c,.5+dick*.35,pack(70,6,10));if(hsh(x*91+k)<.4){const f=haut7(h,x,ri2(x)+.13,6.2*S7);D.punkt(P,...f,.7,pack(228,70,56));}
   /* Blut läuft heraus */const l=(u-Z.RISS-x*ZUG1)*(6+hsh(x*37+k*5)*16);if(l>0&&hsh(x*53+k*3)<.5)for(let j=0;j<Math.min(7,l);j+=.6)D.punkt(P,c[0]+.3,c[1]-j,c[2],.75,j%2<1?pack(168,20,20):pack(132,12,16));}
  /* Kralle: krumm, hell, steckt in der Haut */if(d>.6){const x=mix(.05,.94,e),i=haut7(h,x,ri2(x),4.8*S7),m=haut7(h,x-.1,ri2(x)-.02,9.4*S7),o=haut7(h,x-.24,ri2(x)*.8+.12,12.5*S7);R.glied(P,m,i,.72,.22,TO.kralle,LS,{glanz:1});R.glied(P,o,m,1.05,.72,TO.kralle,LS,{glanz:1});}}}
function besitzerStellen(u){const o=FI.o;if(u<Z.GANG)return o.stelle(HW.besitzer(u));/* Loge, ganz am Ende */return o.stelle({...HW.besitzer(0),x:0,z:RM-18,y:40+96,dreh:PI,fLx:-9,fLy:96,fLz:RM-10,fRx:9,fRy:96,fRz:RM-12,hLx:-10,hLy:140,hLz:RM-30,hRx:10,hRy:140,hRz:RM-30});}

// ---------- Kamera ----------
const K=(t,x,y,z,tx,ty,tz,brenn=.93)=>[t,{x,y,z,tx,ty,tz,brenn}];
let KA=null;
function kameras(){const SK=MU.schattenKopf||[0,120];
 KA=[
 [Z.URK,bahn([K(0,46,52,28,34,55,2,1.2),K(Z.K1,44,53,28,33,55,2,1.2),K(Z.K2,6,56,36,-46,54,-8,1.05),K(Z.K3,-14,57,46,-36,56,12,1.05),K(2.2,-46,62,40,-6,72,-40,1.15),K(Z.GESICHT,-26,68,22,0,79,-56,1.35),K(Z.URK,-6,72,6,0,80,-56,1.5)])],
 [Z.HAND,bahn([K(Z.URK,0,128,6,0,40,-6),K(4.2,0,122,10,0,40,0),K(Z.FUSS,0,116,14,0,40,6),K(Z.HAND,0,112,16,0,40,8)])],
 [Z.GANG,bahn([K(Z.HAND,46,58,32,6,57,12,1.2),K(Z.GRIFF,44,60,36,6,58,12,1.2),K(6.9,46,86,104,4,84,-40),K(Z.GRINS,34,98,136,SK[0]*.4,SK[1]-8,-90),K(Z.SCHUB,14,108,110,SK[0],SK[1]+2,WZ),K(Z.GANG-.12,SK[0]*.6,SK[1]+4,WZ+40,SK[0],SK[1]+4,WZ),K(Z.GANG,SK[0]*.7,SK[1]+4,WZ+28,SK[0],SK[1]+4,WZ)])],
 [Z.STOSS,null],// Gang, Arena, unter dem Sprung: an ihm gemessen (gangKam, untenKam)
 [Z.LIEGT,bahn([K(Z.STOSS,18,8,ZSTOSS+60,0,52,ZSTOSS-10,.52),K(11.62,40,12,ZSTOSS+70,0,42,ZSTOSS-20,.56),K(11.9,120,24,-330,0,36,-372,.6),K(12.3,170,34,-372,0,36,-392,.62),K(Z.LIEGT,160,38,-344,0,30,-392,.66)])],
 // nach dem Überschlag liegt der Haufen vor dem Tor, die Köpfe zur Arena (+z)
 [Z.RUTSCH,bahn([K(Z.LIEGT,118,64,-330,0,24,-384,.93),K(13.5,96,56,-318,0,23,-386,.93),K(Z.RUTSCH,80,48,-314,0,21,-388,.93)])],
 [Z.AUF,bahn([K(Z.RUTSCH,80,48,-314,0,21,-388,.93),K(14.7,82,46,-300,2,19,-395),K(Z.JUBEL,80,58,-272,0,20,-410),K(Z.AUF,66,62,-254,0,26,-420)])],
 [Z.STEHT,bahn([K(Z.AUF,66,62,-254,0,26,-420),K(17.4,84,56,-262,0,34,-430),K(Z.STEHT,96,52,-282,0,44,-438)])],
 [ENDE+1,bahn([K(Z.STEHT,30,46,-556,0,56,-420,.8),K(Z.HEBT,34,40,-610,0,74,-300,.8),K(19.8,24,46,-604,0,110,0,.78),K(ENDE,20,58,-588,0,148,RM,.76)])]];}
// Gang: hinter ihm her; erst füllt der Mantel das Bild, dann wächst der Abstand. Draußen tiefer, Blick hinauf in die Sonne
function gangKam(u){const h=FI.h.jetzt,zb=zWeg(u)+2,d=mix(20,150,sm(rampe(u,Z.GANG,9.6))),aus=sm(rampe(u,9.9,10.75)),y=mix(mix(62,72,sm(rampe(u,Z.GANG,9.2))),40,aus),x=mix(2,16,sm(rampe(u,Z.GANG,9.5)))+12*aus;
 return {x:h.becken[0]+x,y,z:zb-d-10*aus,tx:h.becken[0],ty:mix(mix(60,52,sm(rampe(u,Z.GANG,9.3))),70,aus),tz:zb+300};}
function kamera(u){if(imRiss(u)&&!VG.RUHIG)return rissKam(u);if(u>=Z.GANG&&u<Z.STOSS){if(u>=Z.UNTER)return untenKam(u);return gangKam(u);}for(const [bis,f] of KA)if(u<bis&&f)return f(u);return KA[KA.length-1][1](u);}
function untenKam(u){const e=rampe(u,Z.UNTER,Z.STOSS);const e2=1-(1-e)*(1-e);return {x:mix(26,18,e2),y:mix(12,8,e2),z:mix(ZSTOSS+140,ZSTOSS+60,e2),tx:0,ty:mix(60,52,e),tz:ZSTOSS-10,brenn:.52};}
const SCHNITT=[Z.URK,Z.HAND,Z.GANG,Z.UNTER,Z.RISS,NB,Z.LIEGT,Z.STEHT];

// ---------- Malen: Zimmer ----------
const T0=[0,0,0],T3=[0,0,0];
const LZ=LN([.12,.22,1]);// Kerzen vorn unten: Licht von +z, etwas von unten
function flamme(P,x,y,z,u,s=1,i=0){P.ort(x,y+2*s,z,T0);const X1=T0[0]|0,Y1=T0[1]|0;if(X1>=0&&Y1>=0&&X1<P.w&&Y1<P.h&&P.z[Y1*P.w+X1]<T0[2]-2*s)return;const f=Math.sin(u*13+i*2.1)*Math.sin(u*7.7+i),h=1+.12*f;D.punkt(P,x+f*.3*s,y+(4.6*h)*s,z,.9*s,pack(232,118,42));D.punkt(P,x,y+2.9*s,z,1.7*s,pack(240,140,50));D.punkt(P,x+f*.15*s,y+2.4*s,z,1.15*s,pack(255,214,120));D.punkt(P,x,y+1.9*s,z,.6*s,pack(255,248,214));D.punkt(P,x,y+.6*s,z,.45*s,pack(90,110,200));}
function kerzenMalen(P,u,n){for(let i=0;i<KERZE.length;i++){const [x,y,z]=KERZE[i],h=KH-i*1.6;R.glied(P,[x,y,z],[x,y+h,z],2.1,1.9,TO.wachs,LZ,{hoehe:.6});R.glied(P,[x,y+h,z],[x,y+h+1,z],.3,.3,TO.docht,LZ);for(let k=0;k<3;k++)R.glied(P,[x+1.8,y+h-k*2.4,z+.6],[x+1.9,y+h-k*2.4-1.6,z+.7],.5,.45,TO.wachs,LZ);}}
function flammenMalen(P,u,n){for(let i=0;i<n;i++){const [x,y,z]=KERZE[i];flamme(P,x,y+KH-i*1.6+.8,z,u,1,i);}}
// Münztürme: Stapel aus Scheiben, die oberste ist die Münze des Films
const umgebungKerze=(x,y,z,o)=>{const k=y>.2?.32+.25*y:y<-.3?.9:.62;o[0]=1.05*k;o[1]=.78*k;o[2]=.42*k;};
const MR=14;let MUENZRAND=null;// Rand der gestapelten Münzen: je Münze vier Zeilen, Lichtkante, Riffel, dunkle Fuge
function muenzRand(){const c=mk(64,64),g=c.getContext('2d');for(let j=0;j<16;j++){const k=[['#f0cd6a','#c9963a','#b07f2c'],['#e2b954','#b98832','#9c6f26'],['#ffe08a','#d8a644','#b98832']][hsh(j*5.1)*3|0];F(g,0,j*4,64,1,k[0]);F(g,0,j*4+1,64,2,k[1]);for(let x=hsh(j)*4|0;x<64;x+=3)F(g,x,j*4+1,1,2,k[2]);F(g,0,j*4+3,64,1,'#4a2f12');}return R.bild(c);}
function muenzenMalen(P,u,n){for(const [x,y,z,m] of MUENZT){let y0=y;for(let i=0;i<m;){/* Päckchen von zwei bis fünf Münzen, jedes ein wenig verrutscht: richtige Walzen mit Münzrändern (VB5-11, vorher runde Würste) */const st=Math.min(m-i,2+(hsh(i*7.3+x)*4|0)),d=hsh(i*3.1+x)*1.3-.65,e=hsh(i*5.7+z)*1.3-.65,v0=(i%13)*4,h=[];for(let q=0;q<=MR;q++){const a=q/MR*2*PI;h.push([x+d+Math.sin(a)*3.1,z+e+Math.cos(a)*3.1]);}
  for(let q=0;q<MR;q++){const a=h[q],b=h[q+1],w=(q+.5)/MR*2*PI;if((P.C[0]-a[0])*Math.sin(w)+(P.C[2]-a[1])*Math.cos(w)<0)continue;const l=Math.sin(w)*LZ[0]+Math.cos(w)*LZ[2];R.flaeche(P,[[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y0+st,b[1]],[a[0],y0+st,a[1]]],[[q*4,v0+st*4-.05],[q*4+3.95,v0+st*4-.05],[q*4+3.95,v0],[q*4,v0]],MUENZRAND??=muenzRand(),{beid:1,hell:Math.round((.82+.34*l)*8)/8});}
  R.flaeche(P,h.slice(0,MR).map(c=>[c[0],y0+st,c[1]]),h.slice(0,MR).map((c,q)=>[4+Math.sin(q/MR*6.283)*3,2+Math.cos(q/MR*6.283)*1.5]),MUENZRAND,{beid:1,hell:1.1});y0+=st;i+=st;}if(n>0)R.muenze(P,[x,y0+.12,z],[0,1,0],[0,0,1],3.1,umgebungKerze,{hell:.35+n*.16});}}
// Kienspan mit Flamme in der Hand mit den Ringen (zündet die Kerzen an)
const SPAN=[[0,{x:-6,y:74,z:-34}],[.45,{x:30,y:61,z:-4}],[Z.K1,{x:34,y:57,z:2}],[.9,{x:-8,y:64,z:-10}],[1.12,{x:-40,y:58,z:-6}],[Z.K2,{x:-44,y:57,z:-6}],[1.6,{x:-36,y:60,z:2}],[Z.K3,{x:-30,y:55,z:8}],[2.15,{x:20,y:60,z:-10}],[2.2,{x:46,y:53,z:-14}],[2.6,{x:30,y:62,z:-40}],[3,{x:12,y:58,z:-56}]];let SPB=null;
function spanMalen(P,u){if(u>2.75)return;if(u<.18){if(u>.1){const s=(SPB??=bahn(SPAN))(u);D.punkt(P,s.x,s.y-1,s.z,.5,pack(255,220,150));}return;}const s=(SPB??=bahn(SPAN))(u),tip=[s.x,s.y,s.z],o=[0,74,-58],d=LN([tip[0]-o[0],tip[1]-o[1]+6,tip[2]-o[2]]),hd=[tip[0]-d[0]*17,tip[1]-d[1]*17+2,tip[2]-d[2]*17];R.glied(P,hd,tip,.35,.3,TO.holz,LZ);flamme(P,tip[0],tip[1]-1.2,tip[2],u+.3,.8,7);
 R.hand(P,hd,d,[0,1,.1],3.6,TO.haut,LZ,{links:0,beuge:[.8,.85,.9,.9],daumen:.6,abspreiz:.3,kn:[.5,1.25,.8],spreiz:.3,ringe:[[0,R.GOLD,R.RUBIN],[1,R.GOLD],[2,R.GOLD,R.SMAR],[3,R.GOLD]]});const e=U.plus(hd,d,-9),f=U.plus(hd,d,-30);R.glied(P,U.plus(hd,d,-1),U.plus(hd,d,-4),3,3.3,TO.borte,LZ,{glanz:1});R.glied(P,U.plus(hd,d,-3.5),e,3.4,4.2,TO.aermel,LZ);R.glied(P,e,f,4.2,5.6,TO.aermel,LZ);}
// Arme beim Handschlag: Ärmel aus der Schulter der Puppe, Hand mit Ringen; bei ihm Schiene und Panzerhandschuh
function griffMalen(P,u){const [gx,gy,gz,e]=griffOrt(u),J=FI.o.jetzt,H=FI.h.jetzt,oh=[mix(J.haR[0],gx-1,e),mix(J.haR[1],gy,e),mix(J.haR[2],gz-3,e)],hh=[mix(H.haR[0],gx+1,e),mix(H.haR[1],gy+.5,e),mix(H.haR[2],gz+3,e)];
 const arm=(s,h,t1,t2,dick)=>{const m=[(s[0]+h[0])/2+2,(s[1]+h[1])/2-8,(s[2]+h[2])/2];R.glied(P,s,m,dick,dick*.92,t1,LZ);R.glied(P,m,h,dick*.92,dick*.78,t2,LZ,{glanz:t2===TO.eisen?1:0});return m;};
 const m1=arm(J.schR,oh,TO.aermel,TO.aermel,3.4);R.glied(P,U.plus(oh,LN(U.minus(oh,m1)),-4),oh,3.1,2.9,TO.borte,LZ,{glanz:1});
 R.hand(P,oh,LN([.2,-.05,1]),[-1,.2,0],3.4,TO.haut,LZ,{beuge:e>.9?[.55,.6,.6,.62]:[.1,.15,.2,.25],daumen:.4,abspreiz:.5,kn:[.5,1.25,.8],spreiz:.2,ringe:[[0,R.GOLD,R.RUBIN],[1,R.GOLD],[2,R.GOLD,R.SMAR],[3,R.GOLD]]});
 arm(H.schR,hh,TO.legende,TO.eisen,3.9);R.hand(P,hh,LN([-.2,-.05,-1]),[1,.2,0],3.6,TO.handschuh,LZ,{links:1,beuge:e>.9?[.6,.62,.6,.6]:[.15,.15,.2,.2],daumen:.4,abspreiz:.4,kn:[.5,1.25,.8],spreiz:.2});}
function urkundeMalen(P,u){const zr=mix(-24,26,sm(rampe(u,Z.URK+.08,4.62))),r=mix(2.4,1.2,rampe(u,Z.URK,4.62));if(zr>-25.5){const v=(zr+26)/52*255.9;R.flaeche(P,[[-20,40.25,-26],[20,40.25,-26],[20,40.25,zr],[-20,40.25,zr]],[[0,0],[127.9,0],[127.9,v],[0,v]],MU.urkundeB,{beid:1,hell:1});}R.glied(P,[-20,40+r,zr],[20,40+r,zr],r,r,TO.papier,LZ);}
const RL={r:null,g:null,b:null},LQ=new Float64Array(30);function raumLicht(P,u,n){if(!RL.r){for(const k of ['r','g','b'])RL[k]=window.VGKERN.u8(6*256);ST7.kerze.forEach((k,i)=>{for(let v=0;v<256;v++){RL.r[i<<8|v]=Math.min(255,v*k[0]*1.05);RL.g[i<<8|v]=Math.min(255,v*k[1]*1.05);RL.b[i<<8|v]=Math.min(255,v*k[2]*1.05);}});}
 const {w,h,c,z,f,cx,cy,ca,sa,cp,sp,C}=P;let nl=0;const put=(x,y,zz,r,k)=>{LQ[nl*5]=x;LQ[nl*5+1]=y;LQ[nl*5+2]=zz;LQ[nl*5+3]=r;LQ[nl*5+4]=k;nl++;};for(let i=0;i<n;i++){const k=KERZE[i];put(k[0],k[1]+KH-i*1.6+3,k[2],1.3,1/205);}if(u<2.75&&u>.18){const s=(SPB??=bahn(SPAN))(u);put(s.x,s.y,s.z,.7*sm(rampe(u,.18,.4)),1/48);}
 const BY=U.BAY,dunkel=pack(7,5,6),RR=RL.r,RG=RL.g,RB=RL.b,KE=window.VGKERN;
 if(KE.da(z,c,RR)){const K=KE.P;K.set([C[0],C[1],C[2],ca,sa,cp,sp,f,cx,cy]);for(let i=0;i<nl*5;i++)K[10+i]=LQ[i];KE.E.kerzen(z.byteOffset,c.byteOffset,w,h,nl,dunkel>>>0,RR.byteOffset,RG.byteOffset,RB.byteOffset);return;}
 for(let y=0,j=0;y<h;y++){const b=(cy-y-.5)/f,vz=cp+b*sp,wy=b*cp-sp,by=(y&3)*4;let q=0,tv=-1e9;for(let x=0;x<w;x++,j++){const t=z[j];if(t>1e7){c[j]=dunkel;continue;}/* zwei Punkte nebeneinander auf derselben Fläche teilen sich eine Rechnung */if(!(x&1)||t-tv>1.5||tv-t>1.5){const a=(x+.5-cx)/f,X1=C[0]+t*(a*ca-vz*sa),Y1=C[1]+t*wy,Z1=C[2]+t*(-a*sa-vz*ca);q=0;for(let i=0;i<nl;i++){const o=i*5,dx=X1-LQ[o],dy=Y1-LQ[o+1],dz=Z1-LQ[o+2],e=LQ[o+3]-Math.sqrt(dx*dx+dy*dy*.81+dz*dz*.64)*LQ[o+4];if(e>q)q=e;}}tv=t;
  let s2=q*5.2+BY[by+(x&3)]*.7+.3|0;if(s2<0)s2=0;else if(s2>5)s2=5;s2<<=8;const v=c[j];c[j]=0xff000000|RB[s2|v>>16&255]<<16|RG[s2|v>>8&255]<<8|RR[s2|v&255];}}}
function zimmerMalen(P,u){const n=kerzenAn(u),he=[-2.2,-1,-.45,-.15,.15][n],o=FI.o,h=FI.h;P.c.fill(pack(7,5,6));besitzerStellen(u);heldStellen(u);
 const kopfWeg=u>=2.0&&u<Z.URK,ohO=u>=Z.HAND?U.menge('oaR','uaR'):null,ohH=U.menge('oaR','uaR','waffe');
 o.malen(P,{licht:LZ,stufen:'s7flach',hell:0,dicht:1.02,ohne:kopfWeg?U.menge('kopf',...(ohO?['oaR','uaR']:[])):ohO});mantelMalen(P,FI.ot,ST7.flach,LZ);
 if(u>=Z.HAND){h.malen(P,{licht:LZ,stufen:'s7flach',hell:0,dicht:1.02,ohne:ohH});mantelMalen(P,FI.tuch,ST7.flach,LZ);griffMalen(P,u);}
 if(kopfWeg){const k=o.jetzt.kopf,g=u<Z.GESICHT+.3?0:1,c=[k[0],k[1]-1.4,k[2]+5],hw=29.5,hh=14.8;R.flaeche(P,[[c[0]-hw,c[1]-hh,c[2]],[c[0]+hw,c[1]-hh,c[2]],[c[0]+hw,c[1]+hh,c[2]],[c[0]-hw,c[1]+hh,c[2]]],[[0,127.9],[255.9,127.9],[255.9,0],[0,0]],MU.gesicht[g],{beid:1,hell:1});}
 // Tisch, Boden, Wand
 R.flaeche(P,[[-80,40,20],[80,40,20],[80,40,-40],[-80,40,-40]],[[0,127.9],[255.9,127.9],[255.9,0],[0,0]],MU.tisch[n],{beid:1});R.flaeche(P,[[-80,0,20],[80,0,20],[80,40,20],[-80,40,20]],[[0,31.9],[63.9,31.9],[63.9,0],[0,0]],MU.front,{beid:1,hell:.3+n*.12});
 R.flaeche(P,[[-160,0,110],[160,0,110],[160,0,-110],[-160,0,-110]],[[0,255.9],[255.9,255.9],[255.9,0],[0,0]],MU.boden[n],{beid:1});
 const gr=u<Z.GRINS?0:u<Z.GRINS+.12?1:u<Z.GRINS+.24?2:3,wb=u>=Z.HAND?MU.schatten[gr]:MU.wandB[n];R.flaeche(P,[[WX0,0,WZ],[WX1,0,WZ],[WX1,WY1,WZ],[WX0,WY1,WZ]],[[0,255.9],[511.9,255.9],[511.9,0],[0,0]],wb,{beid:1});
 kerzenMalen(P,u,n);muenzenMalen(P,u,n);urkundeMalen(P,u);spanMalen(P,u);raumLicht(P,u,n);flammenMalen(P,u,n);if(u<2.75){const q=(SPB??=bahn(SPAN))(u);void q;}}
function mantelMalen(P,T,S,L){T.malen(P,{licht:L,grund:S[1].map(v=>v*1.05),sonneLicht:S[4].map((v,j)=>v-S[1][j]*.9),saum:[255,240,210]});}

// ---------- Malen: Gang und Arena ----------
let UEX=99;// wann die Kamera das Tor durchquert
function tunnelMalen(P){const W=[[GZ0,0],[GZ1,511.9]];for(const x of [-44,44])R.flaeche(P,[[x,0,GZ0],[x,0,GZ1],[x,112,GZ1],[x,112,GZ0]],[[0,127.9],[511.9,127.9],[511.9,0],[0,0]],MU.tWand,{beid:1});void W;
 R.flaeche(P,[[-44,0,GZ0],[44,0,GZ0],[44,0,GZ1],[-44,0,GZ1]],[[0,127.9],[0,0],[511.9,0],[511.9,127.9]],MU.tBoden,{beid:1});R.flaeche(P,[[-44,112,GZ0],[44,112,GZ0],[44,112,GZ1],[-44,112,GZ1]],[[0,63.9],[0,0],[511.9,0],[511.9,63.9]],MU.tDecke,{beid:1});
 R.flaeche(P,[[-44,0,GZ0],[44,0,GZ0],[44,112,GZ0],[-44,112,GZ0]],[[0,63.9],[63.9,63.9],[63.9,0],[0,0]],MU.tDecke,{beid:1,hell:.4});}
// welle(a) 0…1 (ab VB5-8): wie viele am Winkel a stehen, statt laut
function ringMalen(P,laut,hell,welle,rund){/* rund (ab VB5-10): eigenes Rundbild statt der zwei mit Publikum */const N=64,{sa,ca}=P;for(let i=0;i<N;i++){const a=i/N*TAU,b=(i+1)/N*TAU,xa=Math.sin(a)*RM,za=Math.cos(a)*RM,xb=Math.sin(b)*RM,zb=Math.cos(b)*RM;if((P.C[0]-xa)*sa+(P.C[2]-za)*ca<0&&(P.C[0]-xb)*sa+(P.C[2]-zb)*ca<0)continue;const u=2048-i*32,m=rund||(hsh(i*3.7+Math.floor(VG.T()*4.2+hsh(i)*4)*1.9)<(welle?welle(a):laut)?ORT.steh:ORT.sitz),tor=GTOR.includes(i),y0=tor?GH:0,v0=tor?255.9*(1-GH/RHO):255.9;
  R.flaeche(P,[[xa,y0,za],[xb,y0,zb],[xb,RHO,zb],[xa,RHO,za]],[[u-.01,v0],[u-32,v0],[u-32,0],[u-.01,0]],m,{beid:1,hell:typeof hell==='function'?hell(a):hell});}
 /* Torbogen */for(const x of [-50,50])R.kasten(P,x,0,GZ1+2,10,GH,16,MU.stein,{L:LS,k:2,hell:.95});R.kasten(P,0,GH-12,GZ1+2,110,14,18,MU.stein,{L:LS,k:2,hell:1});}
function sonneMalen(P,r=64,hub=0){const d=900,x=P.C[0]+LS[0]*d,y=P.C[1]+LS[1]*d+hub,z=P.C[2]+LS[2]*d,w=Math.atan2(LS[0],LS[2]),c=Math.cos(w)*r,s=Math.sin(w)*r;R.flaeche(P,[[x-c,y-r,z+s],[x+c,y-r,z-s],[x+c,y+r,z-s],[x-c,y+r,z+s]],[[0,31.9],[31.9,31.9],[31.9,0],[0,0]],ORT.sonne,{beid:1,fest:8e8});}
// Blutlache: feste Ringe
function lache(P,x,z,r){if(r<1)return;if(!MU.lache){const c=mk(32,32,{willReadFrequently:true}),g=X(c);for(let y=0;y<32;y++)for(let x1=0;x1<32;x1++){const a=Math.atan2(y-16,x1-16),q=Math.hypot(x1-15.5,y-15.5)/(12.5+Math.sin(a*3)*1.8+Math.sin(a*7+1)*1.3);if(q<1&&(q<.7||(x1+y&1)))F(g,x1,y,1,1,q<.45?'#4a0f10':q<.8?'#6a1614':'#7a2a24');}MU.lache=R.bild(c);}R.flaeche(P,[[x-r,.35,z+r],[x+r,.35,z+r],[x+r,.35,z-r],[x-r,.35,z-r]],[[0,31.9],[31.9,31.9],[31.9,0],[0,0]],MU.lache,{beid:1,hell:1});}
const sterne=[],S_F=[pack(250,250,255),pack(255,226,170),pack(255,196,110)],stern=(p,gr=1)=>sterne.push({p,t:0,gr,s:sterne.length*7+gr*3});
function sterneMalen(P){const {w,h,c}=P;for(const q of sterne){if(q.t>.13)continue;P.ort(q.p[0],q.p[1],q.p[2],T0);if(T0[2]<10)continue;const k=q.t/.13,m=P.f/T0[2]*q.gr;for(let i=0;i<11;i++){const a=(i+hsh(i+q.s)*.7)/11*TAU,l=(10+hsh(i*3+q.s)*16)*m,r0=l*(.25+k*.6),r1=l*(.55+k*.5);for(let r=r0;r<r1;r+=.8){const X1=T0[0]+Math.cos(a)*r|0,Y1=T0[1]+Math.sin(a)*r|0,b=r<(r0+r1)/2&&k<.6?2:1;for(let y=0;y<b;y++)for(let x=0;x<b;x++)if(X1+x>=0&&Y1+y>=0&&X1+x<w&&Y1+y<h)c[(Y1+y)*w+X1+x]=S_F[k<.35?0:i%3];}}}}
function nahDunkel(P){const {w,h,c,z}=P,BY=U.BAY;for(let y=0,j=0;y<h;y++)for(let x=0;x<w;x++,j++){const zz=z[j];if(zz>34)continue;let n=(1-(zz-8)/26)*3.4+BY[(y&3)*4+(x&3)]*.8+.3|0;if(n<=0)continue;if(n>4)n=4;const k=[1,.82,.64,.46,.3][n],q=c[j];c[j]=pack((q&255)*k|0,(q>>8&255)*k|0,(q>>16&255)*k|0);}}
// Aus dem dunklen Gang ist das Tor weiß; erst kurz vor dem Sprung sieht man in Stufen die Arena (was jenseits des Tors liegt, wird zu Weiß gemischt, gerastert). Figuren kommen erst danach
const WEISS=[255,250,236];
function torWeiss(P,k){if(k<=0)return;const {w,h,c,z,f,cx,cy,ca,sa,cp,sp,C}=P,BY=U.BAY;for(let y=0,j=0;y<h;y++){const b=(cy-y-.5)/f,vz=cp+b*sp;for(let x=0;x<w;x++,j++){const t=z[j];if(t<1e7){const a=(x+.5-cx)/f,Z1=C[2]+t*(-a*sa-vz*ca);if(Z1<GZ1+1)continue;}let n=k*4+BY[(y&3)*4+(x&3)]*.9+.5|0;if(n<=0)continue;if(n>4)n=4;const m=n/4,v=c[j];c[j]=pack((v&255)+(WEISS[0]-(v&255))*m|0,(v>>8&255)+(WEISS[1]-(v>>8&255))*m|0,(v>>16&255)+(WEISS[2]-(v>>16&255))*m|0);}}}
const weissStufe=u=>u<10.2?1:u<10.85?mix(1,.45,rampe(u,10.2,10.85)):mix(.45,0,rampe(u,10.85,11.0));
function weltMalen(P,u0){const nah=imRiss(u0)&&!VG.RUHIG,u=nah?NP:u0,h=nah?rissStellen(u0):heldStellen(u),T=nah?FI.t:tigerStellen(u,h),HJ=h.jetzt,innen=P.C[2]<GZ1-2&&u<Z.UNTER,bl=LN([LS[0]*.5,1,LS[2]*.5]);P.c.fill(pack(12,10,10));
 const blick=-(P.sa*P.cp*LS[0]+P.ca*P.cp*LS[2]),gegen=blick>.55&&u<Z.UNTER;// Kamera schaut ins Licht: der Tiger ist ein Schattenriss
 const lt=innen?LN([0,.35,1]):LS,dt=cl(1.1-(GZ1-HJ.becken[2])/140,0,1),heH=HJ.becken[2]<GZ1?mix(-.9,.4,dt):.1,stH=HJ.becken[2]<GZ1?'s7gang':'s7sonne';
 SF.d.fill(0);SF.x=HJ.becken[0];SF.z=HJ.becken[2];if(HJ.becken[2]>GZ1)h.schatten(SF,bl);if(u>10.15&&P.ort(...T.jetzt.brust,T3)[2]<260)T.schatten(SF,bl);
 const nahH=P.ort(...HJ.brust,T0)[2],G=[[HJ.becken,()=>{if(nahH<12)return;if(!nah)mantelMalen(P,FI.tuch,stH==='s7gang'?ST7.gang:ST7.sonne,lt);h.malen(P,{licht:lt,stufen:stH,hell:heH,dicht:1.02,schritt:nahH>95?2:1,/* der Arm hinge davor */ohne:nah?MU.ohneArm??=U.menge('oaL','uaL'):null});}]];
 if(u>10.15)G.push([T.jetzt.brust,()=>{const zt=P.ort(...T.jetzt.brust,T3)[2];if(zt<8)return;T.malen(P,{licht:LS,stufen:gegen?'s7gegen':'s7sonne',hell:gegen?0:u>=Z.UNTER&&u<Z.STOSS?1.2:.15,dicht:1.0,schritt:zt>90?3:zt>36?2:1,dicht:zt>90?1.1:1});}]);
 if(u>18.4){const o=besitzerStellen(u);G.push([o.jetzt.brust,()=>o.malen(P,{licht:LS,stufen:'s7sonne',hell:-.3,dicht:1,schritt:3})]);}
 tunnelMalen(P);
 if(u>12.9){const m=U.pkt(GEND(),0,0,ZC0-18);lache(P,m[0],m[2],30*sm(rampe(u,12.9,16)));}if(u>14.6){const m=T.jetzt.brust;lache(P,m[0],m[2],22*sm(rampe(u,14.6,17)));}
 U.boden(P,ORT,{schatten:SF,radius:RM+4});const laut=u<Z.HART?.12:u<Z.STOSS?.5:u<Z.LIEGT?.8:u<Z.JUBEL?.02:u<Z.AUF?1:.85;ringMalen(P,laut,1);sonneMalen(P);U.himmel(P,ORT.himmel);
 if(innen)torWeiss(P,weissStufe(u));
 G.sort((a,b)=>P.ort(...a[0],T0)[2]-P.ort(...b[0],T3)[2]);for(const g of G)g[1]();
 if(nah)furchenMalen(P,u0,h);ST.malen(P);sterneMalen(P);}

// ---------- Bild ----------
const zeig=()=>{const s=VG.RUHIG?0:B.wackel;BI.zeig(VG.rnd(-9,9)*s,VG.rnd(-9,9)*s);};
function szene(P,u){if(u<Z.GANG)zimmerMalen(P,u);else weltMalen(P,u);}
function bild(u){const k=kamera(u),P=BI.nimm(k);szene(P,u);zeig();
 if(u>=Z.GANG&&u<Z.GANG+.2)VG.ton2('#070506',1-Math.floor(rampe(u,Z.GANG,Z.GANG+.2)*4)/4);
 VG.rand(u<Z.GANG?.7:u<UEX?.6:.35,true,BI.w);}
const e1=(k,t,ab,f)=>VG.einmal(k,t,ab,f);let ALT=-1;
function tuchUhr(u,dt){const ort=u<Z.GANG?0:u<11.85?1:2,neu=ALT!==ort;ALT=ort;const h=FI.h,m=h.M[1];FI.tuch.quer=[m[0],m[6]];
 if(neu){FI.tuch.haengen();for(let j=0;j<24;j++)FI.tuch.schritt(1/60,[0,-120,0]);}FI.tuch.schritt(Math.max(1e-4,dt),u<Z.GANG?[0,-60,0]:u<10.6?[0,-80,-60]:u<11.85?[30,-120,-200]:u<Z.LIEGT?[0,-200,0]:[60,-120,40]);
 if(u<Z.GANG){if(ALT===0&&u<.02){FI.ot.haengen();}FI.ot.schritt(Math.max(1e-4,dt),[0,-60,0]);}}
Object.assign(VG.EIGEN,{
 // Kienspan zündet: kurzes Zischen und Auflodern
 zuend7(A,z,t,v){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=VG.rauschen(A,.6);f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(3200,t);f.frequency.exponentialRampToValueAtTime(900,t+.4);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*1.2,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+.5);s.connect(f);f.connect(g);g.connect(z);s.start(t);},
 // Pergament rollt
 rolle7(A,z,t,v){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=VG.rauschen(A,1.6);f.type='bandpass';f.Q.value=.9;f.frequency.value=2200;g.gain.setValueAtTime(0,t);for(let i=0;i<14;i++)g.gain.linearRampToValueAtTime(v*(.4+hsh(i)*.9),t+.05+i*.09);g.gain.linearRampToValueAtTime(0,t+1.4);s.connect(f);f.connect(g);g.connect(z);s.start(t);},
 // Klinge gleitet aus Fleisch: nass, tief
 gleit7(A,z,t,v){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=VG.rauschen(A,1);f.type='lowpass';f.frequency.setValueAtTime(700,t);f.frequency.linearRampToValueAtTime(260,t+.7);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*1.6,t+.1);g.gain.linearRampToValueAtTime(v*.8,t+.5);g.gain.linearRampToValueAtTime(0,t+.8);s.connect(f);f.connect(g);g.connect(z);s.start(t);}});
let BAU=null;const vorab=()=>BAU??=(async()=>{D=window.VGDREH;R=window.VGRAUM;U=window.VGPUPPE;V=window.VGTIER;BA=window.VGPREIS.bau;BA.an();const l=VG.luft;BI=U.bild();SF=U.schattenFeld(240,2);for(const n in ST7)U.STUFEN['s7'+n]=ST7[n];
 ST=U.staubfeld({korn:[pack(206,170,120),pack(170,134,92),pack(230,206,160)],ballen:[pack(196,164,120),pack(150,120,88),pack(222,196,156)],rot:[pack(150,22,18),pack(104,14,14),pack(190,44,30)]});
 for(const [n,f,m] of [['eisen','#7e868e',8],['legende','#a88a48',8],['gold','#e0b848',7],['gold2','#a87a22',7],['gold3','#7a5418',6],['holz','#6a4a30',6],['wachs','#e6dcc0',6],['docht','#2a2018',3],['papier','#e0cfa4',6]])TO[n]=R.toene(f,m);TO.riss=R.toene('#a81c1c',8);TO.kralle=R.toene('#f0e2c0',7);TO.haut=R.toene('#d2a27a',9,.2);TO.handschuh=R.toene('#8a7448',8);TO.aermel=R.toene('#6e2028',9);TO.borte=R.toene('#d8a838');
 zimmerBau();await l();urkundeBau();await l();tunnelBau();await l();ORT.bo=platz(1024);ORT.N=1024;await l();ORT.himmel=himmelBild();ORT.sonne=BA.sonnenBild('#fff4d0');ORT.sitz=rang(false);await l();ORT.steh=rang(true);await l();
 {const c=mk(64,64,{willReadFrequently:true}),g=X(c);F(g,0,0,64,64,'#a89070');for(let r=0;r<4;r++)for(let x=-(r&1)*8;x<64;x+=16)F(g,x+1,r*16+1,14,14,hsh(x+r*3)<.5?'#b8a080':'#9a8262');MU.stein=R.bild(c);}
 FI.t=V.tiger({gr:1.1});await l();})();
VG.sequenz({id:'07',lied:132,laden:['../sturz-fx.js','../gangarten.js','../koennen-stufen.js','vorgeschichte-dreh.js','vorgeschichte-bewegung.js','vorgeschichte-raum.js','vorgeschichte-puppe.js','vorgeschichte-04.js','../hund.js','../hund-sound.js','../stier.js','../stier-koepfe.js','../stier-sound.js','../katze.js','../katze-koepfe.js','../katze-sound.js','vorgeschichte-tier.js'],
 klang:['swingHeavy','boneCrack','hitStab','hitBlade','fall','step','effort','painScream','hurt03','cheer1','jubel1','jubel3','ooh1','ooh2','tr_stich','land','breath','crowd'],
 saetze:['At last, your owner agreed to set you free. After one final fight.','He arranged it himself. You were not supposed to win.'],vorab,
 async bauen(){await vorab();const l=VG.luft;let AR=window.VGFALL?.arena?.();if(!AR){await VG.skript('vorgeschichte-markt.js');await VG.skript('vorgeschichte-02.js');if(!VGFALL.arena())await VG.seqs['02'].bauen();AR=VGFALL.arena();}ORT.fein=BA.sandTon(AR.fein,'#c8a070');await l();
  {const g=heldMach();FI.h=U.puppe(g,{stufe:10,saat:11});await l();MU.wundPunkte=schenkel(FI.h);}
  {const g=VG.mensch({look:{skin:'#d2a27a',shade:'#9a6c4c',hair:'#8d8a86',style:1,beard:0}});g.equipment=VG.leer();g.enemyGear=VG.leer();FI.og=g;FI.o=U.puppe(g,{stufe:3,saat:21,farbe:tunika,ohneWaffe:true});await l();gesichtBau();await l();}
  zimmerChoreo();heldChoreo();liegenChoreo();tigerChoreo();TS0=null;TL1=null;GE=null;await l();
  FI.o.stelle(HW.besitzer(Z.GRIFF));schattenBau();await l();FI.ot=U.umhang(FI.o,33);FI.h.stelle(HW.zimmer(0));FI.tuch=U.umhang(FI.h,50);kameras();await l();
  // Zeit, zu der die Kamera durchs Tor geht
  UEX=Z.UNTER;for(let u=Z.GANG;u<Z.UNTER;u+=1/120){heldStellen(u);if(kamera(u).z>=GZ1-2){UEX=u;break;}}
  for(const u of [.5,1.5,2.6,4,6.5,7.5,8.6,9.6,10.4,10.9,11.3,11.7,12.2,13,14.4,16,18,20]){await l();ALT=-1;tuchUhr(u,1/60);szene(BI.nimm(kamera(u)),u);}ST.leer();sterne.length=0;ALT=-1;TS0=null;},
 szenen:[{id:'grosszuegig',len:ENDE,an(){ALT=-1;sterne.length=0;ST.leer();TS0=null;FI.h.wund(false);VG.raumLaut('regen',0,.1);VG.raumLaut('knistern',.0,.1);VG.raumLaut('menge',0,.1);VG.raumLaut('wind',0,.1);},
  schritt(u,dt){if(u<Z.GANG){besitzerStellen(u);heldStellen(u);}else{const h=heldStellen(u);tigerStellen(u,h);}tuchUhr(u,dt);ST.uhr(dt);for(const q of sterne)q.t+=dt;const J=FI.h.jetzt,TJ=FI.t.jetzt,stampf=(v,w)=>{VG.eigen('stampf',v);B.wackel=Math.max(B.wackel,w);};
   // --- Zimmer
   e1('satz1',u,.1,()=>VG.sag('At last, your owner agreed to set you free. After one final fight.',6.0));for(const [n,t] of [['z1',Z.K1],['z2',Z.K2],['z3',Z.K3],['z4',2.2]])e1(n,u,t-.04,()=>VG.eigen('zuend7',n==='z4'?.4:.8));
   e1('kn',u,Z.K1,()=>VG.raumLaut('knistern',.25,.3));e1('mu',u,1.7,()=>VG.eigen('muenze',.3));e1('mu2',u,2.4,()=>VG.eigen('muenze',.25));e1('rolle',u,Z.URK+.08,()=>VG.eigen('rolle7',.8));e1('fuss',u,Z.FUSS,()=>VG.eigen('tick',.3));
   e1('griff',u,Z.GRIFF,()=>{VG.eigen('tuch',.6);VG.eigen('stampf',.3);VG.eigen('muenze',.2);});e1('satz2',u,6.25,()=>VG.sag('He arranged it himself. You were not supposed to win.',4.6));e1('grins',u,Z.GRINS,()=>{VG.eigen('hauch',.4);VG.eigen('herz',.6);});e1('schub',u,Z.SCHUB,()=>VG.eigen('grollen',.4));
   // --- Gang und Tor
   e1('gang',u,Z.GANG,()=>{VG.raumLaut('knistern',0,.1);VG.raumLaut('wind',.2,.4);VG.raumLaut('menge',.06,.6);});if(u>=Z.GANG&&u<10.7)for(let t=Z.GANG-.03,j=0;t<10.7;t+=.46,j++)e1('sch'+j,u,t,()=>VG.spiel('step',.6,0,1.05));
   e1('tor',u,9.9,()=>{VG.raumLaut('menge',.35,.25);VG.raumLaut('wind',.3,.3);VG.spiel('crowd',.4);});e1('knurr',u,9.9,()=>VG.eigen('tigerKnurr',.6));
   // --- Tiger
   e1('hart',u,Z.HART,()=>{VG.eigen('tigerBruell',1.4);B.wackel=.5;VG.raumLaut('menge',.6,.1);VG.spiel('ooh2',.5);});e1('sprung',u,Z.HART+.05,()=>{const f=TJ.fu2;ST.wirf(f[0],f[2],40,1.2,[0,-60]);stampf(.8,.4);});e1('schwirr',u,Z.UNTER+.1,()=>VG.eigen('schwirr',1.4));
   e1('stoss',u,Z.STOSS,()=>{const p=TJ.herz;stampf(2,2.2);VG.spiel('tr_stich',1);VG.spiel('hitStab',1);VG.spiel('boneCrack',.8,.02,.8);stern(p,1.6);ST.blut(p,90,[0,60,-40],50);VG.eigen('tigerSchmerz',1.2);});e1('st2',u,Z.STOSS+.1,()=>VG.spiel('effort',.8));
   e1('boden',u,11.85,()=>{stampf(1.8,1.6);VG.spiel('fall',1);ST.wirf(J.becken[0],J.becken[2],70,1.5,[0,-40]);VG.spiel('ooh1',.6);});
   e1('riss',u,Z.RISS,()=>{const k=J.knL,q=J.hueL,m=[(k[0]+q[0])/2,(k[1]+q[1])/2,(k[2]+q[2])/2];FI.h.wund(true);VG.spiel('hitBlade',1);VG.eigen('tigerFauch',1);stampf(1,1);if(VG.RUHIG){ST.blut(m,70,[0,50,0],44);stern(m,1.1);}});e1('riss2',u,Z.RISS+ZUG2[0],()=>{VG.spiel('hitBlade',.9);VG.eigen('gleit7',1.3);B.wackel=Math.max(B.wackel,.6);});if(imRiss(u)&&!VG.RUHIG){const h2=heldStellen(NP),[e,d]=zug(u);if(d>.8)for(let k=0;k<4;k++){const a=haut7(h2,e,KW(k),6.5),b=haut7(h2,e+.2,KW(k),11);ST.blut(a,2,[(b[0]-a[0])*7,(b[1]-a[1])*7+26,(b[2]-a[2])*7],13);}}e1('au',u,Z.RISS+.08,()=>VG.spiel('painScream',1));
   e1('roll',u,12.5,()=>{stampf(1.3,1.2);ST.wirf(TJ.becken[0],TJ.becken[2],60,1.3);VG.spiel('fall',.8);});
   e1('still',u,Z.LIEGT,()=>{stampf(1.6,1.4);ST.wirf(J.becken[0],J.becken[2],50,1.2);VG.raumLaut('menge',0,.04);VG.raumLaut('wind',.12,.3);VG.eigen('tigerTod',.9);});
   for(let j=0;j<5;j++)e1('tr'+j,u,13.0+j*.24,()=>{const p=aufKlinge(FI.h,30);ST.blut(p,2,[0,-10,0],3);});
   e1('rutsch',u,Z.RUTSCH,()=>{VG.eigen('gleit7',1.1);VG.spiel('breath',.8);});e1('plumps',u,14.85,()=>{stampf(1.6,1.2);ST.wirf(TJ.brust[0],TJ.brust[2],60,1.3);VG.spiel('land',.9);});
   e1('jubel',u,Z.JUBEL,()=>{VG.raumLaut('menge',.9,.15);VG.spiel('jubel3',.8);VG.spiel('jubel1',.6);VG.spiel('cheer1',.5);});e1('auf',u,Z.AUF+.3,()=>VG.spiel('effort',.7));e1('hurt',u,17.4,()=>VG.spiel('hurt03',.6));
   for(const [j,t] of [17.1,17.9,18.3].entries())e1('as'+j,u,t,()=>VG.spiel('step',.6));e1('heb',u,Z.HEBT+.3,()=>{VG.spiel('jubel3',.7);VG.raumLaut('menge',1,.2);});
  },malen:bild}]});
// Bausteine für Sequenz 8 und später: dieselbe Arena, derselbe Mann, derselbe Besitzer
window.VG7={bau:{rang,ST7,LS,LZ,RM,GH,GZ1,TO,heldMach,schenkel,anwenden,gesichtBild,besitzerStellen,tunnelMalen,ringMalen,sonneMalen,lache,stern,sterneMalen,sterne,mantelMalen},Z,ENDE,SCHNITT,kamera,heldStellen,tigerStellen,gruppe,szene,teile:()=>({FI,HW,TP,MU,ORT,ST}),get UEX(){return UEX;},proben(u){const P=BI.nimm(kamera(u));ALT=-1;tuchUhr(u,1/60);szene(P,u);return P;}};
})();
