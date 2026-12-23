// WAS DIE DATEI TUT: Verkehr im Sichtbereich (AT3 Schritt N13d1, 29.11.2026): welche Reisen (reisen.js N13a, Gründe N13b, Soldaten N13c) gerade im
// Kartenausschnitt auf der Straße sind, als kleine Zahlenliste für die Weltkarte (Schalter „Traffic“), dazu die Auskunft beim Antippen.
// Raster: die Welt in Zellen zu ZELLE × ZELLE Feldern. Jede Route trägt sich in die Zellen ein, durch die ihre Verbindungen laufen (beim Anlegen der Route einmal),
// jede Reise hängt in einer Liste ihrer Route (beim Abfahrtsbereit-Werden ein, beim Ende aus). Eine Frage geht nur über die Zellen des Ausschnitts, die Routen
// darin und deren Reisen; die Lage folgt wie immer aus der Zeit (reisen.lage). Kosten hängen nur vom Ausschnitt und dem Verkehr darin ab, nie von der Weltgröße
// (Regel 14); zu große Ausschnitte (mehr als MAX_ZELLEN Zellen) werden nicht beantwortet, jede Frage hat eine feste Arbeitsgrenze (MAX_ARBEIT Prüfungen).
// Das Raster wird erst mit der ersten Frage gebaut (einmal über alle Reisen) und danach nur nachgeführt; es steht nicht im Spielstand und nicht im Fingerabdruck
// (nach dem Laden wird es mit der ersten Frage neu gebaut). Kerne: nur Weltkern (Regel 13), der Hauptkern malt nur. Notausschalter ?n13d=0 (Weltkern antwortet leer).
// Liste: Int32Array [n, je Reise JE Zahlen: Platz, Kennung, x, y (Feld), vx, vy (tausendstel Feld je Tick), Rest (Ticks bis zum nächsten Ort), Merkmal, Ankunft].
// Merkmal: Bits 0–1 Art (0 zu Fuß, 1 Karren, 2 Reiter, 3 Karawane), Bit 2 Soldaten, Bits 3–5 Grund bzw. Truppenauftrag, Bit 6 Rückreise, Bits 8–14 Stärke (Soldaten),
// Bits 16–22 Banner (N13d2a): Reichsfarbe der Heimat + 1 (Farbnummer Palette A, herrschaften.js), nur bei Karawanen und Truppen, 0 = kein Banner; Bit 23 Vasall.
// Bit 15 (B12): auf einem Seeweg unterwegs (Schiff). Bit 27 (N10b2b2): eigener Trupp aus angriffzug.js (Platz −1−Nummer, keine Auskunft über info, das Spiel zeigt ihn selbst).
// Bits 27–30 (BW5, nur Reisen mit Platz ≥ 0): Gangart + 1 aus gang.js (0 = die Karte wählt). Nur Darstellung: Lage, Tempo und Ankunft bleiben aus reisen.lage.
// Bits 8–10 bei Karawanen (LW3b, Art 3 ohne Soldaten): Zahl der Wagen des Zugs (1–7, 0 = nicht gesetzt), nur Darstellung.
// Bits 24–26 Truppenart + 1 (N13d2b, nur Soldaten): 1 legion, 2 levy, 3 company, 4 temple-guard, 5 warband, 6 gang (soldaten.js TRUPPE), für die Figurenblätter.
// N12b2b: Einkaufskarawanen des Parks (Bit 7 von info, einkauf.js) fahren über das Ortsnetz hinaus bis zum Park (letzte Meile); sie werden nicht über das Raster,
// sondern je Frage einzeln geprüft (höchstens einkauf.MAX_F), Merkmal wie Versorgung (Grund 1), Auskunft mit einkauf:true und ohne heim (kein Ziel für Angriffe).
// AP7: Gastschulen auf dem Weg zu oder von ihrem Kampftag (reisegruende.js gastspiel): Auskunft mit games:true, Schule, Besitzer, Herkunft und Arena. spiel.js zeigt sie wie jeden Reisenden,
// darum stehen Schule und Besitzer mit in heimName; schule und arena tragen dasselbe einzeln. Namen und Texte lädt der Weltkern mit der ersten Frage der Karte (Traffic an).
// Wiederverwendet: lage, Routen und Stempel aus reisen.js, Zustand der Gründe (reisegruende.zustand) und Einheiten (soldaten.einheit), Namen aus orte.js/ortsnamen.js.
(function(root){
'use strict';
function RS(){return root.AT3REISEN||(typeof module!=='undefined'&&module.exports?require('./reisen.js'):null)}
function RG(){return root.AT3REISEGRUND||(typeof module!=='undefined'&&module.exports?require('./reisegruende.js'):null)}
function HR(){return root.AT3HERRSCHAFT||(typeof module!=='undefined'&&module.exports?require('./herrschaften.js'):null)}
function EKF(){return root.AT3EINKAUF||(typeof module!=='undefined'&&module.exports?require('./einkauf.js'):null)}   // N12b2b: Einkaufskarawanen des Parks
function PRR(){return root.AT3PARKREISE||(typeof module!=='undefined'&&module.exports?require('./parkreise.js'):null)}   // N18c2a: Gladiatoren zwischen den Parks
function FAR(){return root.AT3FREMDARENA||(typeof module!=='undefined'&&module.exports?require('./fremdarena.js'):null)}   // N18c5a: eigene Gladiatoren zur fremden Arena
function PRF(){return root.AT3PARKFRACHT||(typeof module!=='undefined'&&module.exports?require('./parkfracht.js'):null)}   // N18c3: Tiere und Waren zwischen den Parks
function MRM(){return root.AT3MARKTREISE||(typeof module!=='undefined'&&module.exports?require('./marktreise.js'):null)}   // MV1: Reisende zum Markt am Ludus (letzte Meile wie die Einkaufskarawanen)
function FUM(){return root.AT3FUHREN||(typeof module!=='undefined'&&module.exports?require('./fuhren.js'):null)}   // MV2: Fuhren mit den eigenen Karren (EK_BIT, wer 1 oder 2)
var EK_BIT=128, PARK='your arena', MARKTPLATZ='your market';   // N12b2b: Ziel in der Auskunft (Spiel nur Englisch; Name des Parks gibt es noch nicht)
var SLV_L=false;function SLV(){if(root.AT3STRASSENLINIE)return root.AT3STRASSENLINIE;if(typeof module!=='undefined'&&module.exports){try{return require('./strassenlinie.js')}catch(x){return null}}   // LW1a: Straßenlauf als Linie
 if(!SLV_L&&typeof root.importScripts==='function'){SLV_L=true;try{root.importScripts('strassenlinie.js'+(root.location&&root.location.search||''))}catch(x){}}return root.AT3STRASSENLINIE||null}
// LW1a: Vorschau für die Bewegung auf der Karte (Ticks = 1 s Spielzeit beim Tempo, die Karte fragt höchstens 1× je Sekunde neu); auf der Straße läuft die Figur höchstens
// REST_FEIN Vorschauen weit ohne neue Antwort (danach steht sie, statt quer übers Feld weiterzulaufen). Vorschläge (Regel 11).
var REST_FEIN=3;
function vorschau(z){var tp=z&&z.tempo>0?z.tempo:1;return 20*Math.min(16,Math.max(1,tp))|0}
function SO(){return root.AT3SOLDATEN||(typeof module!=='undefined'&&module.exports?require('./soldaten.js'):null)}
var WX=614400, ZELLE=4096, ZX=WX/ZELLE, JE=9;
// Vorschläge (Regel 11): Arbeitsgrenzen je Frage
var MAX_ZELLEN=1600, MAX_ARBEIT=60000, MAX_AUS=3000;
function zk(cx,cy){return cy*ZX+cx}

// ── Raster ──
function neu(g){var v={zel:new Map(),rz:[],kopf:[],nx:new Int32Array(Math.max(1024,g.cap)),pv:new Int32Array(Math.max(1024,g.cap)),drin:new Uint8Array(Math.max(1024,g.cap)),st:new Int32Array(1024),stamp:0};
 return v}
function platzWachsen(v,n){if(n<=v.nx.length)return;var c=v.nx.length;while(c<n)c*=2;var a=new Int32Array(c),b=new Int32Array(c),d=new Uint8Array(c);a.set(v.nx);b.set(v.pv);d.set(v.drin);v.nx=a;v.pv=b;v.drin=d}
// Zellen einer Route: jede Verbindung in Schritten von höchstens einer halben Zelle abgelaufen (über die Naht)
function routeZellen(g,r){var N=RS().netz(),P=N.pkt,o=g.rOff[r],n=g.rN[r],S=new Set();
 for(var k=0;k<n;k++){var a=g.pool[o+(k?k-1:0)],b=g.pool[o+k],ax=P[a*2],ay=P[a*2+1],dx=P[b*2]-ax,dy=P[b*2+1]-ay;if(dx>WX/2)dx-=WX;else if(dx<-WX/2)dx+=WX;
  var s=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/(ZELLE/2)));
  for(var q=0;q<=s;q++){var x=ax+Math.trunc(dx*q/s),y=ay+Math.trunc(dy*q/s);x=((x%WX)+WX)%WX;if(y<0)y=0;S.add(zk((x/ZELLE)|0,(y/ZELLE)|0))}}
 var v=g.vk,SLm=v&&v.A?SLV():null;if(SLm&&!SLm.AUS){var K=N.kanten;for(var k2=1;k2<n;k2++){var a2=g.pool[o+k2-1],b2=g.pool[o+k2];   // LW1a: Zellen des echten Laufs dazu (Gerade bleibt als Ersatz)
  for(var j=N.ab[a2];j<N.ab[a2+1];j++)if(N.zu[j]===b2)SLm.zellenRaster(v.A,v.seed,N.ka[j],ZELLE,ZX,S)}}
 return Array.from(S)}
function routeRein(g,r){var v=g.vk;if(!v||v.rz[r])return;var L=routeZellen(g,r);v.rz[r]=L;v.kopf[r]=-1;
 for(var i=0;i<L.length;i++){var s=v.zel.get(L[i]);if(!s)v.zel.set(L[i],s=new Set());s.add(r)}}
function routeRaus(g,r){var v=g.vk;if(!v||!v.rz[r])return;var L=v.rz[r];for(var i=0;i<L.length;i++){var s=v.zel.get(L[i]);if(s){s.delete(r);if(!s.size)v.zel.delete(L[i])}}v.rz[r]=null;v.kopf[r]=-1}
// Reise i hängt an ihrer Route g.ro[i] (nur Stand „wartet auf Abfahrt“ oder „unterwegs“)
function rein(g,i){var v=g.vk;if(!v)return;platzWachsen(v,i+1);if(v.drin[i])return;var r=g.ro[i];if(!v.rz[r])routeRein(g,r);
 var h=v.kopf[r];v.nx[i]=h;v.pv[i]=-1;if(h>=0)v.pv[h]=i;v.kopf[r]=i;v.drin[i]=1}
function raus(g,i){var v=g.vk;if(!v||i>=v.drin.length||!v.drin[i])return;var r=g.ro[i],a=v.pv[i],b=v.nx[i];if(a>=0)v.nx[a]=b;else v.kopf[r]=b;if(b>=0)v.pv[b]=a;v.drin[i]=0}
function bauen(z){var g=z.rei,S=RS();g.vk=neu(g);if(z.wg&&z.wg.ans){g.vk.A=z.wg.ans;g.vk.seed=z.wg.seed>>>0}   // LW1a: Erde für den Straßenlauf
 for(var r=0;r<g.rKey.length;r++)if(g.rKey[r]>=0&&g.rN[r]>0)routeRein(g,r);
 for(var i=0;i<g.hoch;i++){var s=S._stand(g,i);if(s===S.WARTET||s===S.UNTERWEGS)rein(g,i)}return g.vk}

// ── Banner der Herrschaft (N13d2a): Reich der Heimat (unterste Einheit des Orts → ihr Reich, ein Vasall trägt sein eigenes Reich), Farbe wie auf der Reichskarte ──
var BAN=new Map(), BAN_HS=null;
function banner(z,k){var A=z.wg&&z.wg.ans,hs=A&&A.hs,H=HR();if(!hs||!hs.ort||!H||k<0||k>=hs.ort.length||!hs.ort[k])return 0;if(BAN_HS!==hs){BAN.clear();BAN_HS=hs}
 var b=BAN.get(k);if(b!==undefined)return b;var r=H.reich(hs,hs.ort[k]-1),c=r<0?-1:H.farbe(hs,r);b=c<0?0:((c+1)<<16)|(hs.tab[r*4+3]&256?1<<23:0);if(BAN.size>20000)BAN.clear();BAN.set(k,b);return b}

// GK47: Reich der Heimat (Einheit + 1, 0 = keins) je Reise, damit Karawanen und Truppen auf der neuen Weltkarte genau die Farbe ihres Reichs tragen; geht als eigene Liste neben buf mit, Merkmal unverändert
function heimReich(z,g,i){var inf=g.info[i],w=g.wer[i],k=-1;if(BAN_AUS||inf&EK_BIT)return 0;if(inf&64)k=SO()?SO().dekod(w).heim:-1;else if(inf&32&&(inf&3)===3)k=RG()?RG().dekod(w).heim:-1;
 var A=z.wg&&z.wg.ans,hs=A&&A.hs,H=HR();if(!hs||!hs.ort||!H||k<0||k>=hs.ort.length||!hs.ort[k])return 0;return H.reich(hs,hs.ort[k]-1)+1}

// ── LW3b Karawane als Zug (13.12.2026): Zahl der Wagen, nur Darstellung (Merkmal Bits 8–10, sonst nur bei Soldaten belegt; 0 = die Karte nimmt 2).
// Die echte Ladung kennt nur der Marktkern (handel.js), darum nach der Größe des Heimatorts (G4 2, G5 3, G6 4, G7 5 Wagen) und jede zweite Fahrt (Los) einer mehr.
// Je Ort einmal gerechnet und gemerkt (wie das Banner); Zustand und Fingerabdruck bleiben unberührt. Zahlen sind Vorschläge (Regel 11). Notausschalter ?lw3b=0 (Bits 0).
var ZUG_AUS=typeof self!=='undefined'&&self.location&&/[?&]lw3b=0/.test(self.location.search||''), ZUG_G=[2,2,2,2,2,3,4,5], ZUG=new Map(), ZUG_W=null;
function zugWagen(z,heim,los){var g=-1,R=RG();
 if(heim>=0&&R&&R.weltFuer&&R.groesse&&z&&z.wg&&z.wg.ans){try{var w=R.weltFuer(z.wg.seed>>>0,z.wg.ans);if(ZUG_W!==w){ZUG.clear();ZUG_W=w}g=ZUG.get(heim);if(g===undefined){g=heim<w.nO?R.groesse(w,heim):-1;ZUG.set(heim,g)}}catch(x){g=-1}}
 var n=g>=0?ZUG_G[Math.min(7,g)]:2;return Math.min(7,n+((los>>>3)&1))}
function zugBits(z,heim,los){return ZUG_AUS?0:zugWagen(z,heim,los|0)<<8}

// ── Merkmal einer Reise ──
function merkmal(g,i,z){var inf=g.info[i],m=inf&3,w=g.wer[i];
 if(inf&EK_BIT){m|=1<<3;if((inf&3)===3)m|=zugBits(z,-1,0)}   // N12b2b: Einkaufskarawane wie Versorgung; LW3b: Zug mit Grundzahl Wagen
 else if(inf&64){var d=SO()?SO().dekod(w):{art:0,rueck:false,n:1,heim:-1};m|=4|(d.art<<3)|(d.rueck?64:0)|(d.n<<8);if(z&&!BAN_AUS)m|=banner(z,d.heim);if(z)m|=truppeBits(z,d.heim)}
 else if(inf&32){var e=RG()?RG().dekod(w):{grund:0,rueck:false,heim:-1};m|=(e.grund<<3)|(e.rueck?64:0);if(z&&!BAN_AUS&&(inf&3)===3)m|=banner(z,e.heim);if((inf&3)===3)m|=zugBits(z,e.heim,e.los)}   // LW3b: Wagen des Zugs
 else m|=7<<3;   // Probe ohne Grund
 return m|gangBits(z,inf,w)}
// ── Gangart (BW5, BEWEGUNG_FAHRPLAN.md): wie die Reise auf der Karte geht. Wahl mit gang.js gangWahl, nur ganze Zahlen, gleich auf jedem Gerät, kein Spielstand.
// Empfehlung ohne Rückfrage (Vorschläge, Regel 11): Soldaten marschieren (soldaten.js gangart), Händler, Karawanen und Versorgung gehen gleichmäßig, Pilger schlendern
// (langsamer Takt, schauen viel umher), Boten eilen, Gesandte (Politik ab einem Herrschaftssitz) und Steuerzüge stolzieren, auf dem Heimweg vom Markt torkelt jeder vierte
// Dorfbewohner, von der Arena jeder siebte; die übrigen Dorfleute gehen nach ihrem Talent (aus dem Los), die einfacheren schlurfen. Tempo und Pausen bleiben unecht:
// die Reisezeit der Weltrechnung ändert sich nicht, darum auch kein Stehenbleiben unterwegs. Notausschalter ?bw5=0 (Bits bleiben 0, Karte wie nach BW0).
var GANG_AUS=typeof self!=='undefined'&&self.location&&/[?&]bw5=0/.test(self.location.search||''), GANG_L=false, RAUSCH={3:15,6:25};   // Heimweg: Prozent berauscht je Grund
function GW(){if(root.AT3GANG)return root.AT3GANG;if(typeof module!=='undefined'&&module.exports){try{return require('./gang.js')}catch(x){return null}}
 if(!GANG_L&&typeof root.importScripts==='function'){GANG_L=true;try{root.importScripts('gang.js'+(root.location&&root.location.search||''))}catch(x){}}return root.AT3GANG||null}
function sitz(z,k){var R=RG();if(!z||!z.wg||!z.wg.ans||!R||!R.weltFuer||k<0)return false;try{var w=R.weltFuer(z.wg.seed>>>0,z.wg.ans);return k<w.nO&&w.sitzU[k]>=0}catch(x){return false}}
// Einmal vorgerechnet (gang.js gangWahl), danach je Reise nur Nachschlagen: 0 gehen, 1 Soldat, 2 Pilger, 3 Adel, 4 Bote, 5 berauscht, 6+ Dorfleute nach Talent 35 … 74
var GT=null;
function gangTafel(A){if(GT)return GT;var T=[A.gangWahl({}),SO()&&SO().gangart?SO().gangart(0,A):A.gangWahl({rolle:'soldat'}),A.gangWahl({rolle:'pilger'}),A.gangWahl({rolle:'adel'}),A.gangWahl({rolle:'bote'}),A.gangWahl({rausch:1})];
 for(var q=0;q<40;q++)T.push(A.gangWahl({stand:0,talent:35+q}));for(q=0;q<T.length;q++)T[q]=T[q]>=0&&T[q]<15?(T[q]+1)<<27:0;return GT=T}
function gangBits(z,inf,w){if(GANG_AUS)return 0;var T=GT;if(!T){var A=GW();if(!A||!A.gangWahl)return 0;T=gangTafel(A)}
 if(inf&EK_BIT)return T[0];if(inf&64)return T[1];if(!(inf&32))return 0;
 var gi=(w>>>15)&7,los=w>>>19,rueck=w&(1<<18);      // wie reisegruende.js dekod (Grund, Los, Rückreise), ohne Objekt
 if(rueck&&RAUSCH[gi]&&los%100<RAUSCH[gi])return T[5];      // der Markt hatte Wein, die Arena hatte Gründe
 if(gi===4)return T[2];if(gi===2)return T[3];      // Steuerzug: niemand geht so aufrecht wie einer, der fremdes Geld trägt
 if(gi===5)return sitz(z,w&0x7fff)?T[3]:T[4];
 if(gi===6)return T[6+((los>>>7)%40)];
 return T[0]}
var BAN_AUS=typeof self!=='undefined'&&self.location&&/[?&]n13d2=0/.test(self.location.search||'');   // Notausschalter: keine Banner
// ── Truppenart der Heimat (N13d2b): je Ort einmal gerechnet und gemerkt (wie das Banner), Bits 24–26 ──
var TR_NAME=['legion','levy','company','temple-guard','warband','gang'], TRB=new Map(), TRB_WG=null;
function truppeBits(z,k){var so=SO();if(!so||!so.truppeVon||k<0||!z.wg)return 0;if(TRB_WG!==z.wg){TRB.clear();TRB_WG=z.wg}var b=TRB.get(k);if(b!==undefined)return b;
 var n=0;try{n=TR_NAME.indexOf(so.truppeVon(z,k))+1}catch(x){n=0}b=n>0?n<<24:0;if(TRB.size>20000)TRB.clear();TRB.set(k,b);return b}
// ── B12 Schiffe: liegt die gerade befahrene Verbindung (lage von → nach) nur als Seeweg im Netz (Kante Art 8), trägt das Merkmal Bit 15 (weltkarte.js malt ein Schiff,
// schiff.js); gibt es zwischen beiden Orten auch eine Landverbindung, bleibt es Land. Kosten: Nachbarn eines Orts durchsehen (wenige), nur für Reisen im Bild.
var SEE_BIT=1<<15;
function aufSee(L){if(!L||L.von===L.nach||L.meile)return false;var N=RS().netz();if(!N||!N.ab)return false;var see=false;
 for(var j=N.ab[L.von];j<N.ab[L.von+1];j++)if(N.zu[j]===L.nach){if(N.kanten[N.ka[j]*4+3]&8)see=true;else return false}return see}
// ── Frage: Reisen unterwegs im Rechteck x0 … x0+w (über die Naht), y0 … y1, zum Tick t ──
// N10b2b2: eigene Trupps (angriffzug.js verkehr, Platz negativ, Merkmal Bit 27) ans Ende der Liste; auch ohne Reisen
function eigene(z,x0,w,y0,t,out,y1){var AZ=root.AT3ANGRIFFZUG;if(!AZ||!AZ.verkehr||!z.gla)return 0;var E=AZ.verkehr(z,x0,w,y0,y1,t);for(var j=0;j<E.length;j++)out.push(E[j]);return E.length/JE}
function frage(z,x0,w,y0,y1,t){var g=z.rei,S=RS();if(!g||!S||!S.netz()){var o0=[0];if(w>WX)w=WX;x0=((Math.floor(x0)%WX)+WX)%WX;if(y0<0)y0=0;o0[0]=eigene(z,x0,w,y0,t,o0,y1);return{n:o0[0],buf:Int32Array.from(o0),zellen:0,arbeit:0}}
 var v=g.vk||bauen(z),H=vorschau(z);if(w>WX)w=WX;x0=((Math.floor(x0)%WX)+WX)%WX;if(y0<0)y0=0;
 var cx0=(x0/ZELLE)|0,cxn=Math.floor((x0+w)/ZELLE)-cx0+1,cy0=(y0/ZELLE)|0,cy1=(Math.max(y0,y1)/ZELLE)|0;if(cxn>ZX)cxn=ZX;
 var nz=cxn*(cy1-cy0+1);if(nz>MAX_ZELLEN)return{n:0,buf:new Int32Array(1),zuGross:true,zellen:nz,arbeit:0};
 if(v.st.length<g.rKey.length){var a=new Int32Array(Math.max(g.rKey.length,v.st.length*2));a.set(v.st);v.st=a}
 var s=++v.stamp,out=[0],re=[],n=0,arb=0,voll=false;
 for(var cy=cy0;cy<=cy1&&!voll;cy++)for(var q=0;q<cxn&&!voll;q++){var R=v.zel.get(zk((cx0+q)%ZX,cy));if(!R)continue;
  R.forEach(function(r){if(voll||v.st[r]===s)return;v.st[r]=s;
   for(var i=v.kopf[r];i>=0&&!voll;i=v.nx[i]){if(++arb>MAX_ARBEIT){voll=true;break}if((g.info[i]&EK_BIT)||S.markt(g,i)||S._stand(g,i)!==S.UNTERWEGS||t<=g.ab[i]||t>=g.an[i])continue;   // N12b2b: Einkaufskarawanen unten einzeln
    var L=S.lage(z,i,t,H);if(!L)continue;var dx=L.x-x0;if(dx<0)dx+=WX;if(dx>w||L.y<y0||L.y>y1)continue;
    var vx=L.d?Math.trunc(L.dx*1000/L.d):0,vy=L.d?Math.trunc(L.dy*1000/L.d):0,rest=L.d?Math.max(0,L.d-Math.trunc(L.teil*L.d/1000)):0;if(L.fein){vx=L.vx;vy=L.vy;if(rest>H*REST_FEIN)rest=H*REST_FEIN}   // LW1a
    out.push(i,g.kenn[i],L.x,L.y,vx,vy,rest,merkmal(g,i,z)|(aufSee(L)?SEE_BIT:0),g.an[i]);re.push(heimReich(z,g,i));if(++n>=MAX_AUS)voll=true}})}
 var EKm=EKF(),EL=EKm&&EKm.reisen?EKm.reisen(z):[];if(z.mr&&MRM())EL=EL.concat(MRM().reisen(z));if(z.fu&&FUM())EL=EL.concat(FUM().reisen(z));   // N12b2b: Einkaufskarawanen einzeln (auch auf der letzten Meile außerhalb der Routenzellen)
 for(var e=0;e<EL.length&&n<MAX_AUS;e++){var i=EL[e];if(!((g.info[i]&EK_BIT)||S.markt(g,i))||S._stand(g,i)!==S.UNTERWEGS||t<=g.ab[i]||t>=g.an[i])continue;arb++;
  var L=S.lage(z,i,t,H);if(!L)continue;var dx=L.x-x0;if(dx<0)dx+=WX;if(dx>w||L.y<y0||L.y>y1)continue;
  var vx=L.d?Math.trunc(L.dx*1000/L.d):0,vy=L.d?Math.trunc(L.dy*1000/L.d):0,rest=L.d?Math.max(0,L.d-Math.trunc(L.teil*L.d/1000)):0;if(L.fein){vx=L.vx;vy=L.vy;if(rest>H*REST_FEIN)rest=H*REST_FEIN}   // LW1a
  out.push(i,g.kenn[i],L.x,L.y,vx,vy,rest,merkmal(g,i,z)|(aufSee(L)?SEE_BIT:0),g.an[i]);n++}
 n+=eigene(z,x0,w,y0,t,out,y1);   // N10b2b2
 if(!GSL&&RG()&&RG().gastspiel&&root.importScripts&&root.setTimeout)root.setTimeout(gastLaden,0);   // AP7: Namen vorab, die erste Auskunft soll sie schon haben
 var SLm=SLV();if(SLm)SLm.arbeiten();   // LW1a: fehlende Straßenläufe im Zeitanteil nachrechnen (bis dahin die Gerade)
 out[0]=n;return{n:n,buf:Int32Array.from(out),reich:Uint16Array.from(re),zellen:nz,arbeit:arb,voll:voll}}   // reich: nur die Reisen aus dem Raster (vorn in der Liste), danach fehlt es = 0

// ── AP7: Namen der Gastschulen (schulen.js, arenapark.js) ──
var GAST_N=3,GSL=0;   // 0 noch nicht, 1 lädt, 2 fertig, 3 geht nicht. GAST_N = arenaprogramm.js REISE
var GTEILE=[['AT3ORTE','orte'],['AT3ORTSNAMEN','ortsnamen'],['AT3HERRSCHAFT','herrschaften'],['AT3HERRSCHER','herrscher'],['AT3LEUTE','stadtleute'],['AT3STADTFIGUR','stadtfigur'],['AT3ARENAPARK','arenapark'],['AT3FREMDARENA','fremdarena'],['AT3FREMDARENAUI','fremdarena-ui'],['AT3SCHULE','schulen']];
function gastLaden(){if(GSL)return;GSL=1;if(typeof root.importScripts!=='function'||!root.fetch){GSL=3;return}var q=root.location&&root.location.search||'';
 try{GTEILE.forEach(function(t){if(!root[t[0]])root.importScripts(t[1]+'.js'+q)});
  root.AT3SCHULE.laden(function(f){return root.fetch(f+q).then(function(r){if(!r.ok)throw new Error(f+' '+r.status);return r.json()})}).then(function(){GSL=2},function(e){GSL=3;console.warn('Guest schools:',e)})}catch(e){GSL=3;console.warn('Guest schools:',e)}}
function gastInfo(z,i,a){var R=RG(),gs=R&&R.gastspiel?R.gastspiel(z,i):null;if(!gs)return;if(!GSL)gastLaden();
 a.games=true;a.zahl=GAST_N;a.schule={k:gs.k,s:gs.s};a.arena={k:gs.ziel,tag:gs.tag};if(!root.AT3SCHULE||!root.AT3ARENAPARK)return;
 var w={seed:z.wg.seed>>>0,A:z.wg.ans},S=root.AT3SCHULE.schule(w,gs.k,gs.s),A=root.AT3ARENAPARK.von(w,gs.ziel);if(!S||!A||S.name.indexOf('sch.')===0)return;
 a.schule={k:gs.k,s:gs.s,name:S.name,ort:S.ort,art:S.art,besitzer:S.besitzer.titel,einheit:S.besitzer.einheit};a.arena={k:gs.ziel,tag:gs.tag,name:A.name,klasse:A.klasse};
 a.heimName=S.ort+', leading '+GAST_N+' fighters ('+S.name+', owned by '+S.besitzer.titel+')';if(a.rueck)a.vonName=A.name;else a.nachName=A.name}

// ── Auskunft beim Antippen: wer, woher, wohin, warum, wann ──
function name(z,k,cache){if(cache[k])return cache[k];var O=root.AT3ORTE,ON=root.AT3ORTSNAMEN,n='?';try{if(O&&ON&&z.wg)n=O.roh(z.wg.seed,z.wg.ans,k,ON).name||'?'}catch(x){}return cache[k]=n}
function info(z,i,kenn){var g=z.rei,S=RS();if(!g||!S||i<0||i>=g.hoch||g.kenn[i]!==kenn)return null;var st=S._stand(g,i);if(st!==S.UNTERWEGS&&st!==S.WARTET)return null;
 var inf=g.info[i],e=null,C={},L=S.lage(z,i,z.tick,vorschau(z));   // LW1a: Lage wie auf der Karte
 if(inf&64&&SO())e=SO().einheit(z,i);else if(inf&32&&RG())e=RG().zustand(z,i);
 var r=g.ro[i],von=g.pool[g.rOff[r]],nach=g.pool[g.rOff[r]+g.rN[r]-1];
 var a={platz:i,kenn:kenn,p:inf&3,tick:z.tick,ab:g.ab[i],an:g.an[i],von:von,nach:nach,vonName:name(z,von,C),nachName:name(z,nach,C),x:L?L.x:0,y:L?L.y:0,unterwegs:st===S.UNTERWEGS,schiff:aufSee(L)};   // B12: an Bord eines Schiffs
 if((inf&EK_BIT)&&g.wer[i]>0){var fu=z.fu&&FUM()?FUM().verkehr(z,i,kenn):null;a.fuhre=fu;a.grund='cart';a.gi=1;a.rueck=g.wer[i]===2;a.heimName=MARKTPLATZ;if(a.rueck)a.nachName=MARKTPLATZ;else a.vonName=MARKTPLATZ;if(fu)a.an=a.rueck?fu.zurueck:fu.an}   // MV2: eigener Karren, kein Ziel für Überfälle (Regel 9)
 else if(inf&EK_BIT){a.einkauf=true;a.grund='supply';a.gi=1;a.heimName=a.vonName;a.nachName=PARK;a.rueck=false}   // N12b2b: Karawane des Verwalters, unterwegs zum Park
 else if(!(inf&0xF0)&&PRR()&&(e=PRR().verkehr(z,i,kenn))){a.gladiatoren=true;a.grund='arena';a.gi=3;a.heimName=e.vonName||PARK;a.vonName=a.heimName;a.nachName=e.nachName||PARK;a.namen=e.namen;a.an=e.ankunft;a.rueck=false}   // N18c2a: eigene Gladiatoren zwischen den Parks (parkreise.js)
 else if(!(inf&0xF0)&&z.gla&&z.gla.fa&&FAR()&&(e=FAR().verkehr(z,i,kenn))){a.gladiatoren=true;a.fremd=true;a.grund='arena';a.gi=3;a.heimName=e.park||PARK;a.vonName=e.vonName||PARK;a.nachName=e.nachName||PARK;a.namen=e.namen;a.an=e.ankunft;a.rueck=!!e.rueck}   // N18c5a: eigene Gladiatoren zur fremden Arena (fremdarena.js)
 else if(!(inf&0xF0)&&PRF()&&(e=PRF().verkehr(z,i,kenn))){a.fracht=true;a.grund='arena';a.gi=3;a.heimName=e.vonName||PARK;a.vonName=a.heimName;a.nachName=e.nachName||PARK;a.t=e.t;a.w=e.w;a.an=e.ankunft;a.rueck=false}   // N18c3: eigene Tiere und Waren zwischen den Parks (parkfracht.js)
 else if(inf&64&&e){a.soldaten=true;a.art=e.art;a.n=e.n;a.truppe=e.truppe;a.ruest=e.ruest;a.heim=e.heim;a.heimName=name(z,e.heim,C);a.rueck=e.zu==='heim'}
 else if(inf&32&&e){a.grund=e.grund;a.gi=e.gi;a.heim=e.heim;a.heimName=name(z,e.heim,C);a.los=e.los;a.rueck=e.zu==='heim';
  if(e.gi===3)gastInfo(z,i,a);   // AP7: Gastschule
  if(e.gi===7){a.markt=MRM()?MRM().besucher(z,i):null;if(a.rueck)a.vonName=MARKTPLATZ;else a.nachName=MARKTPLATZ}   // MV1: wer er ist (Form wie marktBesucher)
  if(e.gi<=1)a.schl=[e.heim,e.gi,e.los,a.rueck?1:0,e.ab,e.von,e.nach]}   // Händler: Schlüssel für die Ladung (marktkern ladung, N15b2a)
 else a.probe=true;
 if(a.heim!=null&&(a.soldaten||a.p===3)&&!BAN_AUS){var bn=banner(z,a.heim);if(bn)a.banner=((bn>>16)&127)-1}   // N13d2a: Reichsfarbe fürs Banner
 return a}

var VK={aufSee:aufSee,SEE_BIT:SEE_BIT,banner:banner,truppeBits:truppeBits,TR_NAME:TR_NAME,ZELLE:ZELLE,JE:JE,MAX_ZELLEN:MAX_ZELLEN,MAX_ARBEIT:MAX_ARBEIT,MAX_AUS:MAX_AUS,bauen:bauen,rein:rein,raus:raus,routeRein:routeRein,routeRaus:routeRaus,frage:frage,info:info,merkmal:merkmal,zugWagen:zugWagen};
if(typeof module!=='undefined'&&module.exports)module.exports=VK;else root.AT3VERKEHR=VK;
})(typeof self!=='undefined'?self:this);
