// WAS DIE DATEI TUT: Straßenbeläge je Rang und Biom im Bodenbild von Arena Theory 3.0 (Schritt N7d1). Reine Rechnung ohne Bildschirm, nur ganze Zahlen.
// Aus dem Netz von strassen.js (N5d: Rang und Bauweise je Erdzelle) wird einmal je Welt eine kleine Karte (1 Byte je Erdzelle) gemacht; bodenbild.js malt damit jedes
// Wegfeld (Pfad, Straße) Bildpunkt für Bildpunkt mit dem Belag seines Rangs statt einer flachen Farbe: Trail (Erde, Gras in der Mitte), Country Road (Erde mit
// Karrenspuren und Pfützen), Highway (Kies, gewölbte Mitte, Gräben am Rand), Imperial Road (Pflaster mit Bordstein), Caravan Route (kein Belag, nur Spuren im
// Boden), dazu Bauweisen je Biom auf passenden Feldern: Bohlenweg im Sumpf und in Mangroven, Knüppeldamm im Wald, verwehter Sand in der Wüste.
// Muster aus Weltkoordinaten (Feld × 256 + Lage im Feld), darum ohne Naht zwischen Bildern; Richtung und Breite der Straße aus den Nachbarfeldern. Nur Palettenfarben
// (AT3-64), Rollen 0–6 je Feld, schattiert vom Aufrufer wie der Boden. Weit draußen (¼, ⅛) nur die Grundfarbe je Rang.
// Kerne: Karte im Bildkern (bildkern.js, Hintergrundkern) aus dem Netz, das dort in Zeitanteilen entsteht; Malen im Bildkern mit dem Bodenbild. Kosten je Wegfeld fest,
// unabhängig von der Weltgröße. Begehbarkeit, Breite und Lauf der Straßen unverändert (nur Bild).
// Wiederverwendet: Rang und Bauweise aus strassen.js (N5d), Weltwege aus weltgen.js (W1b), Fugenmuster der gebauten Wege (bodenbild.js gPx, G6a), Ausfransen aus N7a6.
// Zahlen (Breiten, Anteile, Farben) sind Vorschläge (Regel 11). Notausschalter ?n7d1=0: Wege wie vorher in flacher Farbe.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n7d1?=0/.test(root.location.search||''));
var GW=600, GH=300, N=GW*GH;
// Gezeichnete Arten: 1 Trail, 2 Country Road, 3 Highway, 4 Imperial Road, 5 Caravan Route, 6 Bohlenweg, 7 Knüppeldamm; +16 = Sand verweht darüber
var T_TRAIL=1, T_COUNTRY=2, T_HIGHWAY=3, T_IMPERIAL=4, T_KARAWANE=5, T_BOHLE=6, T_KNUEPPEL=7, SAND=16;
// Rollen je Art (Palettennummern; −1 = Farbe des Bioms, −2 = heller, −3 = dunkler): 0 Grund, 1 hell, 2 dunkel, 3 Zusatz, 4 Boden daneben, 5 Sand, 6 Sand hell
var ROLLEN=[null,
 [11,12,10,16,-1,-1,-2],      // Trail: Erde, Gras in der Mitte
 [10,11,9,41,-1,-1,-2],       // Country Road: dunklere Erde, Spuren, Pfütze (Wasser)
 [4,5,3,15,-1,-1,-2],         // Highway: Kies, Graben (dunkles Grün)
 [4,5,2,5,-1,-1,-2],          // Imperial Road: Pflaster, Fugen, Bordstein
 [-2,-1,-3,45,-1,-1,-2],      // Caravan Route: kein Belag, nur festgetretener Boden und Spuren
 [24,25,21,22,-1,-1,-2],      // Bohlenweg: Holz über Schlamm
 [23,25,21,22,-1,-1,-2]];     // Knüppeldamm: Stämme quer
// Sand verweht (Rollen 5, 6) = Boden daneben, hell und normal. Liegt der Belag in derselben Farbreihe dicht beim Boden (Trail auf brauner Tundra, Kies auf Schnee),
// werden Grund, hell und dunkel zwei Stufen dunkler, damit die Straße lesbar bleibt.
var REIHE=[0,7,13,21,27,33,38,44,49,54,59,64];
function reihe(i){for(var r=1;r<REIHE.length;r++)if(i<REIHE[r])return r-1;return 0}
function nah(a,b){return a>=0&&reihe(a)===reihe(b)&&a-b<=1&&b-a<=1}
function dunk(i){var s=REIHE[reihe(i)];return i-2<s?s:i-2}
var WASSERNAH={6:1,17:1}, WALD={5:1,16:1}, WUESTE={2:1,3:1};          // Feldbiome (weltgen.js BIOM): Sumpf, Mangroven · Wald, Regenwald · Strand, Wüste
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}

// Karte je Erdzelle aus dem fertigen Netz: Bit 0–2 Rang 1–4, Bit 3 Karawanenroute, Bit 4–5 Bauweise (1 Bohlen, 2 Knüppel, 3 Sand). 0 = keine Straße.
var BAU={plank:1,corduroy:2,sand:3};
// Mit von/bis und Z in Stücken rechenbar (Bildkern: Zeitanteile); ohne: alles auf einmal.
function karte(J,A,S,Z,von,bis){if(!J||!J.fertig)return null;Z=Z||new Uint8Array(N);var zr=J.zr,zk=J.zk;von=von|0;bis=bis==null?N:Math.min(N,bis);
 for(var i=von;i<bis;i++){if(!zk[i])continue;var b=zr[i];if(b&16)continue;var l=b&7;if(!l)continue;Z[i]=l|(b&8)|((BAU[S.bauweise(A,i,b)]||0)<<4)}
 return Z}
// Code einer Zelle und Biom des Felds → gezeichnete Art (0 = kein Belag)
function art(code,biom){if(!code)return 0;var l=code&7,bw=(code>>4)&3,t=code&8?T_KARAWANE:l;
 if(bw===1&&WASSERNAH[biom])t=T_BOHLE;else if(bw===2&&WALD[biom]&&t!==T_IMPERIAL)t=T_KNUEPPEL;
 if((bw===3||t===T_KARAWANE)&&WUESTE[biom])t|=SAND;
 return t}
// Grundfarbe der Art (für flache Felder weit draußen und die Übergänge zu den Nachbarn); bf = Farbe des Bioms
function grund(t,bf,he){var R=ROLLEN[t&15],r=R[0];if(r===-2)return he?he[bf]:bf;if(r<0)return bf;return nah(r,bf)?dunk(r):r}
// Sieben Farben eines Felds (Palettennummern, noch nicht schattiert)
function rollen(t,bf,he,du,OUT){var R=ROLLEN[t&15],dk=nah(R[0],bf);for(var k=0;k<7;k++){var r=R[k];OUT[k]=r===-1?bf:r===-2?he[bf]:r===-3?du[bf]:dk&&k<3?dunk(r):r}return OUT}

// Lage eines Felds in der Straße: Richtung (0 entlang x, 1 entlang y), Breite in Feldern quer (1–3), Versatz quer (Felder davor). weg(X,Y) → Wegschicht des Felds.
// Lage aus einem Fenster 9 × 9 Felder um das Feld: Hauptrichtung der Wegfelder (8 Richtungen mit ganzzahligen Schritten, damit benachbarte Felder dasselbe
// Muster fortsetzen), Mittellinie (Schwerpunkt) und Breite quer (aus der Streuung, 1–3,5 Felder). Kreuzungen und Plätze (keine klare Richtung): Muster je Feld.
// GEO: 0 dx, 1 dy, 2 Maß (1024/Länge), 3/4 Schwerpunkt x/y (Felder, relativ zum Feld), 5 Breite (Einheiten), 6 je Feld (1) oder Richtung (0)
var GEO=new Float64Array(8), RX=[1,2,1,1,0,-1,-1,-2], RY=[0,1,1,2,1,2,1,1], RF=[1024,458,724,458,1024,458,724,458];
// N7d3a (29.11.2026): Kreuzungen und Einmündungen. Kern = Wegfeld, dessen Ringe im Abstand 2 und 3 je mindestens drei Straßenarme schneiden; Kernfelder bekommen
// einen Platzbelag (GEO[6] = 1, GEO[7] = offene Nachbarn), Armfelder nahe einem Kern passen ihre Linie nur an den eigenen Arm an (Kern und Felder dahinter zählen
// nicht mit). So springt die Mittellinie nicht mehr. Nur mit kreuz (Beläge), Brücken und Furten (flussquerung.js) rechnen wie bisher. Notausschalter ?n7d3=0.
var BREIT=2.6*256;   // Linie breiter als 2,6 Felder: Fenster enthält wohl eine zweite Straße (Vorschlag, Regel 11)
var KREUZ={an:!(root.location&&/[?&]n7d3=0/.test(root.location.search||''))};
var FW=new Uint8Array(169), FM=new Uint8Array(169), FQ=new Int16Array(169);   // Fenster 13 × 13 (Mitte 6,6): Weg ja/nein, im Arm, Warteschlange
// Ring im Abstand R um (x,y) im Fenster: Zahl der Straßenarme (zusammenhängende Wegstücke auf dem Ring)
var RING=[null,null,ringL(2),ringL(3),ringL(4)];
function ringL(R){var L=[],k;for(k=-R;k<R;k++)L.push(k,-R);for(k=-R;k<R;k++)L.push(R,k);for(k=R;k>-R;k--)L.push(k,R);for(k=R;k>-R;k--)L.push(-R,k);return L}
function arme(x,y,R){var L=RING[R],n=L.length>>1,m=0,vor=FW[(y+L[2*n-1])*13+x+L[2*n-2]];
 for(var i=0;i<n;i++){var w=FW[(y+L[2*i+1])*13+x+L[2*i]];if(w&&!vor)m++;vor=w}return m}
function kern(x,y){return arme(x,y,2)>=3&&arme(x,y,3)>=3}
var SU=new Float64Array(6);   // Summen n, sx, sy, sxx, syy, sxy
function summe(dx,dy){SU[0]++;SU[1]+=dx;SU[2]+=dy;SU[3]+=dx*dx;SU[4]+=dy*dy;SU[5]+=dx*dy}
// Linie durch die Summen SU → GEO (Richtung, Mittellinie, Breite); false, wenn keine klare Richtung (Platz)
function linie(){var n=SU[0],mx=SU[1]/n,my=SU[2]/n,vxx=SU[3]/n-mx*mx,vyy=SU[4]/n-my*my,vxy=SU[5]/n-mx*my,h=(vxx-vyy)/2,w=Math.sqrt(h*h+vxy*vxy),l1=(vxx+vyy)/2+w,l2=(vxx+vyy)/2-w;
 if(n<3||l2>l1*.45)return false;
 var ex=vxy,ey=l1-vxx;if(Math.abs(ex)+Math.abs(ey)<1e-9){ex=l1-vyy;ey=vxy}if(Math.abs(ex)+Math.abs(ey)<1e-9){ex=vxx>=vyy?1:0;ey=vxx>=vyy?0:1}
 var en=Math.sqrt(ex*ex+ey*ey),best=0,bd=-1;ex/=en;ey/=en;
 for(var r=0;r<8;r++){var d=Math.abs(ex*RX[r]+ey*RY[r])*RF[r];if(d>bd){bd=d;best=r}}
 var vpp=vxx*ey*ey+vyy*ex*ex-2*vxy*ex*ey,br=Math.sqrt(12*(vpp>0?vpp:0)+1);if(br<1)br=1;if(br>3.5)br=3.5;
 GEO[6]=0;GEO[7]=0;GEO[0]=RX[best];GEO[1]=RY[best];GEO[2]=RF[best];GEO[3]=mx;GEO[4]=my;GEO[5]=br*256;return true}
function lage(weg,X,Y,kreuz){var dx,dy;SU.fill(0);
 if(!(kreuz&&KREUZ.an)){for(dy=-4;dy<=4;dy++)for(dx=-4;dx<=4;dx++)if(ist(weg(X+dx,Y+dy)))summe(dx,dy);
  if(!linie()){GEO[6]=1;GEO[7]=0;GEO[0]=1;GEO[1]=0;GEO[2]=1024;GEO[3]=0;GEO[4]=0;GEO[5]=256}return GEO}
 FW.fill(0);for(dy=-4;dy<=4;dy++)for(dx=-4;dx<=4;dx++)if(FW[(dy+6)*13+dx+6]=ist(weg(X+dx,Y+dy))?1:0)summe(dx,dy);
 // schnell: klare Linie, kein Ring mit drei Armen → wie bisher
 if(arme(6,6,4)<3&&arme(6,6,3)<3&&arme(6,6,2)<3&&linie()&&GEO[5]<=BREIT)return GEO;
 // nahe einer Kreuzung (oder unklare Fläche): Fenster 13 × 13, Kern = Platz, sonst nur der eigene Arm
 for(dy=-6;dy<=6;dy++)for(dx=-6;dx<=6;dx++)if(dx<-4||dx>4||dy<-4||dy>4)FW[(dy+6)*13+dx+6]=ist(weg(X+dx,Y+dy))?1:0;
 if(kern(6,6))return platz(X,Y);
 // Arm: vom Feld aus über Wegfelder (8 Nachbarn) im Fenster 7 × 7, Kernfelder sperren
 SU.fill(0);FM.fill(0);var qa=0,qe=0;FQ[qe++]=84;FM[84]=1;
 while(qa<qe){var q=FQ[qa++],qx=q%13,qy=(q/13)|0;summe(qx-6,qy-6);
  for(var ny=qy-1;ny<=qy+1;ny++)for(var nx=qx-1;nx<=qx+1;nx++){if(nx<3||nx>9||ny<3||ny>9)continue;var o=ny*13+nx;if(FM[o]||!FW[o])continue;FM[o]=1;if(kern(nx,ny))continue;FQ[qe++]=o}}
 if(linie())return GEO;
 return platz(X,Y)}
// Platz (Kreuzungskern, breite Fläche): offene Nachbarn als Bits (1 W, 2 O, 4 N, 8 S, 16 NW, 32 NO, 64 SW, 128 SO) aus dem Fenster FW
function platz(X,Y){var m=0,F=FW;if(!F[84-1])m|=1;if(!F[84+1])m|=2;if(!F[84-13])m|=4;if(!F[84+13])m|=8;
 if(!F[84-14])m|=16;if(!F[84-12])m|=32;if(!F[84+12])m|=64;if(!F[84+14])m|=128;
 GEO[6]=1;GEO[7]=m|256;GEO[0]=1;GEO[1]=0;GEO[2]=1024;GEO[3]=0;GEO[4]=0;GEO[5]=256;return GEO}
function ist(w){return w===1||w===2||w===6}

// Rolle eines Bildpunkts. t = Art, X,Y = Feld, u,v = Lage im Feld (0…256), g = Lage (GEO), r = Zufall des Felds, z = Zufall des Bildpunkts (0…255).
function rolle(t,X,Y,u,v,g,r,z){var base=t&15,L,c,a,e,q,d=0;
 if(g[7])return platzRolle(t,X,Y,u,v,g[7],r,z);
 if(g[6]){L=256;c=v;a=X*256+u}   // je Feld (Kreuzung, Platz)
 else{var gx=g[0],gy=g[1],f=g[2];L=g[5];a=Math.floor((X*256+u)*gx+(Y*256+v)*gy)*f/1024;a=Math.floor(a)+1073741824;
  c=Math.floor(((u-128-g[3]*256)*-gy+(v-128-g[4]*256)*gx)*f/1024+L/2);if(c<0)c=0;else if(c>L)c=L;d=1;L=L|0}
 e=c<L-c?c:L-c;
 if(t&SAND){var s=sand(X*256+u,Y*256+v);if(s>z+40)return z&7?5:6}                 // Sand verweht: weiche Flecken über Weltkoordinaten, Kante gepunktet
 if(base===T_TRAIL){
  if(e<24&&z<110)return 4;                                                        // Rand franst ins Gras aus
  q=c-(L>>1);if(q<0)q=-q;if(q<(L>>3)+8){var h=mix(Math.imul(a>>5,0x2c9277b5)^Math.imul(c>>5,0x5bd1e995)^r);if((h&255)<150)return z<60?4:3}   // Gras in der Mitte, in Büscheln
  return z<16?1:z<32?2:0}
 if(base===T_COUNTRY){
  if(e<18&&z<90)return 4;
  q=c*10;var s1=q-3*L,s2=q-7*L;if(s1<0)s1=-s1;if(s2<0)s2=-s2;
  if(r%13===0){var pa=(a&511)-256,pc=(s1<s2?s1:s2)/10;if(pa<0)pa=-pa;if(pa*pa/4+pc*pc*9<2600)return pa+pc*3>140?2:3}   // Pfütze in der Spur
  if(s1<150||s2<150)return z<170?2:0;                                              // zwei Karrenspuren
  return z<20?1:z<36?2:0}
 if(base===T_HIGHWAY){
  if(e<10)return z<120?4:3;if(e<26)return z<150?3:2;                               // Graben am Rand
  q=c-(L>>1);if(q<0)q=-q;var hell=q<(L>>3)?60:28;                                   // gewölbte Mitte heller
  return z<hell?1:z<hell+40?2:0}
 if(base===T_IMPERIAL){
  if(e<18){var fb=(a+(c<L>>1?0:20))%56;return fb<5||e<3?2:3}                         // Bordstein mit Fugen
  var row=((c-18)/40)|0,sa=a+row*26,st=(sa/52)|0;if((c-18)%40<5||sa%52<5)return 2;      // Steine im Verband
  var hs=mix(Math.imul(st,0x27d4eb2d)^Math.imul(row+((c<L>>1)?0:977),0x165667b1)^Math.imul(0,0x9e3779b1));
  return (hs&7)<2?1:(hs&7)===2&&z<120?2:z<14?1:0}
 if(base===T_KARAWANE){
  q=c*20;var k1=q-7*L,k2=q-13*L;if(k1<0)k1=-k1;if(k2<0)k2=-k2;
  if((k1<260||k2<260)&&(a&31)<10&&z<200)return 2;                                    // Spuren der Tiere, hintereinander
  return z<22?1:0}
 if(base===T_BOHLE||base===T_KNUEPPEL){var bl=base===T_BOHLE?44:52,ix=(a/bl)|0,p=a-ix*bl,hb=mix(Math.imul(ix,0x632be5ab)^Math.imul(0,0x7ed55d16)^0x51ed27);
  var ende=6+(hb>>>4)%22;if(e<ende)return 4;                                         // Enden ungleich lang
  if(p<4)return 2;
  if(base===T_KNUEPPEL)return p<14?1:p>bl-12?3:z<18?2:0;                              // runde Stämme
  return (hb&3)===0?(z<30?2:1):z<22?3:0}                                            // Bohlen mit Maserung
 return 0}
// N7d3a: Platzbelag im Kreuzungskern. Muster aus Weltkoordinaten (läuft über alle Kernfelder ohne Naht), Rand (Gras, Graben, Bordstein, Bohlenenden) nur an offenen
// Kanten und Ecken (nb aus platz()), Abstand e zur nächsten offenen Kante, lg = Lage entlang dieser Kante. Keine Mittelstreifen: in der Kreuzung ist alles befahren.
function platzRolle(t,X,Y,u,v,nb,r,z){var base=t&15,e=999,lg=0,q,wx=X*256+u,wy=Y*256+v;
 if(nb&1&&u<e){e=u;lg=wy}if(nb&2&&(q=255-u)<e){e=q;lg=wy}if(nb&4&&v<e){e=v;lg=wx}if(nb&8&&(q=255-v)<e){e=q;lg=wx}
 if(nb&16&&(q=u>v?u:v)<e){e=q;lg=wx+wy}if(nb&32&&(q=255-u>v?255-u:v)<e){e=q;lg=wx-wy}
 if(nb&64&&(q=u>255-v?u:255-v)<e){e=q;lg=wx-wy}if(nb&128&&(q=u>v?255-v:255-u)<e){e=q;lg=wx+wy}
 if(lg<0)lg=-lg;
 if(t&SAND){var s=sand(wx,wy);if(s>z+40)return z&7?5:6}
 var fl=sand(wx*2+977,wy*2+331);                                                 // weiche Flecken (0…195) für ausgefahrene Stellen
 if(base===T_TRAIL){if(e<24&&z<110)return 4;if(fl>150&&e>40){var h=mix(Math.imul(wx>>5,0x2c9277b5)^Math.imul(wy>>5,0x5bd1e995)^r);if((h&255)<120)return z<60?4:3}   // Grasinseln, wo keiner tritt
  return z<16?1:z<32?2:0}
 if(base===T_COUNTRY){if(e<18&&z<90)return 4;
  if(fl>168){var pa=fl-168;return pa>16&&z<200?3:2}                               // Pfütze in der Senke
  return fl<20?(z<120?2:0):z<20?1:z<44?2:0}                                        // zerfahren: dunkle Spuren kreuz und quer
 if(base===T_HIGHWAY){if(e<10)return z<120?4:3;if(e<26)return z<150?3:2;return fl>120?(z<60?1:z<90?2:0):(z<28?1:z<68?2:0)}
 if(base===T_IMPERIAL){if(e<18){var fb=lg%56;return fb<5||e<3?2:3}               // Bordstein nur an offenen Kanten
  var row=(wy/40)|0,sa=wx+(row&1)*26,st=(sa/52)|0;if(wy%40<5||sa%52<5)return 2;         // Pflaster im Verband, Reihen in Weltkoordinaten
  var hs=mix(Math.imul(st,0x27d4eb2d)^Math.imul(row,0x165667b1)^0x2f1d);
  return (hs&7)<2?1:(hs&7)===2&&z<120?2:z<14?1:0}
 if(base===T_KARAWANE){var tx=(wx+wy)&31,ty=(wx-wy)&63;if((tx<6||ty<5)&&fl>60&&z<170)return 2;return z<22?1:0}   // Tierspuren in alle Richtungen
 if(base===T_BOHLE||base===T_KNUEPPEL){var bl=base===T_BOHLE?44:52,ix=(wy/bl)|0,p=wy-ix*bl,hb=mix(Math.imul(ix,0x632be5ab)^0x51ed27);
  var ende=6+(hb>>>4)%22;if(e<ende)return 4;if(p<4)return 2;
  if(base===T_KNUEPPEL)return p<14?1:p>bl-12?3:z<18?2:0;
  return (hb&3)===0?(z<30?2:1):z<22?3:0}
 return 0}
// Weiches Rauschen für Sandverwehungen (Werte 0…255, Gitter 96 Einheiten = gut ein Drittel Feld)
function sand(x,y){var gx=x>>7,gy=y>>7,fx=x&127,fy=y&127;
 var a=mix(Math.imul(gx,0x2c1b3c6d)^Math.imul(gy,0x297a2d39))&255,b=mix(Math.imul(gx+1,0x2c1b3c6d)^Math.imul(gy,0x297a2d39))&255,
  c=mix(Math.imul(gx,0x2c1b3c6d)^Math.imul(gy+1,0x297a2d39))&255,d=mix(Math.imul(gx+1,0x2c1b3c6d)^Math.imul(gy+1,0x297a2d39))&255;
 var o=a+(((b-a)*fx)>>7),w=c+(((d-c)*fx)>>7);return(o+(((w-o)*fy)>>7))-60}

var BL={AUS:AUS,T_TRAIL:T_TRAIL,T_COUNTRY:T_COUNTRY,T_HIGHWAY:T_HIGHWAY,T_IMPERIAL:T_IMPERIAL,T_KARAWANE:T_KARAWANE,T_BOHLE:T_BOHLE,T_KNUEPPEL:T_KNUEPPEL,SAND:SAND,
 ROLLEN:ROLLEN,KREUZ:KREUZ,platz:platz,karte:karte,art:art,grund:grund,rollen:rollen,lage:lage,rolle:rolle,sand:sand,GW:GW,GH:GH};
if(typeof module!=='undefined'&&module.exports)module.exports=BL;else root.AT3BELAG=BL;
})(typeof self!=='undefined'?self:this);
