// WAS DIE DATEI TUT: Geländemodus im Weltkern von Arena Theory 3.0 (Schritt N11a1, AT3_WIRTSCHAFT.md 3.6): Heben, Senken, Glätten von Feldecken, dünn je Kartenstück gespeichert.
// Befehl gelAendern {x,y,w,h,was} (Ecken-Rechteck ab Ecke x,y; was 0 heben, 1 senken, 2 glätten). Ecke X,Y = Höhe des Felds X,Y (wie bodenbild.js „Ecke = Feld“).
// Regeln wie 2.0 welt-bau.js (Geländewerkzeug wie RollerCoaster Tycoon Classic): Heben bringt nur die tiefsten Ecken der Auswahl eine Stufe hoch (erst einebnen, dann
// alles heben), Senken nur die höchsten eine Stufe runter, Glätten setzt jede Ecke auf den gerundeten Mittelwert ihrer 3 × 3 Nachbarecken. Nachbarecken außerhalb der
// Auswahl bleiben (Klippe mit Erdwand). Ecken an Gebautem, gebauten Wegen und Weltstraßen bleiben unberührt. Feld unter dem Meeresspiegel wird Wasser (See),
// Wasserfeld über dem Meeresspiegel wird Land (häufigstes Landbiom der 8 Nachbarn, sonst Strand). Eine Stufe = 64 Höheneinheiten (bodenbild.js LS = 6);
// verschoben wird um ganze Stufen, der Rest in der Stufe bleibt (Heben und Senken heben sich genau auf).
// Kosten: 1 Gold je Ecke und Stufe (Vorschlag, Regel 11; 2.0 hatte 3 G, AT3 baut bis Phase B alles für 1). In N11a1 sofort fertig; Erdarbeit als Baustelle folgt in N11a3.
// Kerne: nur Weltkern (und Node-Tests), nie auf dem Hauptkern (Regel 13). Wird erst mit dem ersten Befehl gelAendern oder einem Spielstand mit Gelände geladen;
// ohne Änderung bleibt z.gel leer, Fingerabdruck und Spielstand wie vorher.
// Riesenwelt (Regel 14): Speicher nur für Kartenstücke mit geänderten Ecken (je 6 KB), Auswahl höchstens 1.024 Ecken; nichts hängt von der Weltgröße ab.
// Weltstrom (weltstrom.js) wendet die Änderung auf jedes neu gerechnete Kartenstück an (aufStueck), damit Bauen, Begehbarkeit, Wegsuche und Karren sie lesen.
// An die Karte geht je geändertes Kartenstück ein Puffer (stueck: Höhe 2 Byte + Biom 1 Byte je Feld, 0 bzw. 255 = unverändert); der Bildkern backt nur diese Stücke neu.
// Wiederverwendet: Regeln aus 2.0 welt-bau.js (Abschnitt Geländewerkzeug), dünner Speicher, merk/Wegversion und Spielstand-Muster aus bau.js, Stufe aus bodenbild.js.
// N11a3 Erdarbeit als Baustelle: gelAendern plant nur (Gold sofort, wie bau.js), die Ecken kommen als Erdbaustellen (je höchstens ERDE_JE Ecken) in z.gel.auf.
// Geplantes zeigt die Karte als Punktmuster (Nachricht gel, Feld plan). Ein Arbeiter mit der Rolle Bauen (Tätigkeit „earthwork“, Tempo vorerst aus der
// Fähigkeit Bauen f1) geht hin und gräbt Ecke für Ecke: ERDE_TICKS je Ecke und Stufe. Ohne Arbeiter (Wirtschaft läuft nicht, Node-Proben) feste Zeit wie bau.js.
// Weitere Befehle planen auf der geplanten Höhe weiter (offene Änderungen zählen mit). Ist eine Ecke beim Graben inzwischen bebaut, fällt sie weg und ihr Gold
// kommt zurück. Befehl gelAbbruch {x,y,w,h}: noch nicht begonnene Ecken im Rechteck fallen weg, Gold zurück. Baustellen-Nummern ab ERDE_NR (personen.js kennt sie
// daran). Notausschalter ?n11a3=0: sofort fertig wie N11a1. Alle Zahlen Vorschläge (Regel 11).
(function(root){
'use strict';
function BAU(){return root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null)}
function PERS(){return root.AT3PERS||(typeof module!=='undefined'&&module.exports?require('./personen.js'):null)}
function WAR(){return root.AT3WAREN||(typeof module!=='undefined'&&module.exports?require('./waren.js'):null)}
var ST=64, FELDER=ST*ST, SX=9600, SY=4800, WX=ST*SX, WY=ST*SY, MEER=2048, LS=6, STUFE=64;
var MAX_ECKEN=1024, MAX_SEITE=64, SMIN=-24, SMAX=480, PREIS=1, MAX_MELD=64, FORMAT=1, OB=255;   // Stufen −24 … 480 um den Meeresspiegel, 255 = Biom unverändert
var ERDE_NR=1<<30, ERDE_JE=16, ERDE_TICKS=10, MAX_ERDE=256, JE_TICK=64, MAX_PLAN=4096, FORMAT_ALT=1;   // N11a3: 0,5 s je Ecke und Stufe, höchstens 256 Erdbaustellen (Vorschläge)
var BAUSTELLE=!(typeof location!=='undefined'&&/[?&]n11a3=0/.test(location.search||''));   // Notausschalter ?n11a3=0: sofort fertig wie N11a1
var AN=!(typeof location!=='undefined'&&/[?&]n11a=0/.test(location.search||''));   // Notausschalter ?n11a=0: Befehl wird abgelehnt, gespeicherte Änderungen werden nicht angewendet
function wasser(b){return b<2||b===10||b===11}
function um(X){return X<0?X+WX:X>=WX?X-WX:X}
function sk(X,Y){return(X>>6)*8192+(Y>>6)}
function qi(X,Y){return((Y&63)<<6)|(X&63)}
function stufe(h){return(h-MEER)>>LS}                     // ohne Untergrenze (Meeresgrund negativ)
function neu(){return{st:new Map(),neu:new Set(),zaehler:0,meld:[],auf:[],nr:ERDE_NR,pv:0,pg:-1}}   // N11a3: auf = Erdbaustellen, nr = nächste Nummer, pv/pg = Planversion (gesendet)
function leerStk(){var s={H:new Uint16Array(FELDER),B:new Uint8Array(FELDER)};s.B.fill(OB);return s}
function sicht(z,k){var p=z.wg&&z.wg.ans?z.wg.stuecke.get(k):null;if(!p)return null;
 return p._g||(p._g={H:new Uint16Array(p.buffer,p.byteOffset,FELDER),B:new Uint8Array(p.buffer,p.byteOffset+FELDER*2,FELDER),W:new Uint8Array(p.buffer,p.byteOffset+FELDER*3,FELDER)})}
function melden(g,nr,grund,mehr){var m=mehr||{};m.nr=nr;m.ok=grund?0:1;m.grund=grund||'';if(g.meld.length>=MAX_MELD)g.meld.shift();g.meld.push(m);return grund||null}

// Ecke gesperrt? Sie gehört zu den Feldern X−1..X, Y−1..Y. Gebautes (Feld oder Weg) oder eine Weltstraße auf einem davon sperrt. Fehlt ein Stück: gesperrt.
function BRU(){return root.AT3BRU||(typeof module!=='undefined'&&module.exports?require('./bruecke.js'):null)}   // N11b2: Pfeiler sperren ihre Ecken
function gesperrt(z,X,Y){if(z.bru&&BRU()&&BRU().eckeGesperrt(z,X,Y))return true;var B=BAU();for(var k=0;k<4;k++){var x=um(X-(k&1)),y=Y-(k>>1);if(y<0)continue;
 if(z.bau&&B&&(B.feld(z,x,y)||B.weg(z,x,y)))return true;var s=sicht(z,sk(x,y));if(!s||s.W[qi(x,y)])return true}return false}

// Plan: ändert nichts. Gibt {fehler} oder {L:[X,Y,neueStufe,alteStufe,…], kosten} zurück.
// N11a3: offene Änderungen der Erdbaustellen je Ecke (Schlüssel Y·WX+X → Summe der Stufen); null ohne Baustellen
function offen(g){if(!g||!g.auf.length)return null;var M=new Map();for(var a=0;a<g.auf.length;a++){var A=g.auf[a],Z=A.ziele,D=A.d;for(var j=A.i;j<D.length;j++){var k=Z[j*3+2]*WX+Z[j*3+1];M.set(k,(M.get(k)||0)+D[j])}}return M}
function geplant(z,O,X,Y){var s=sicht(z,sk(X,Y));if(!s)return null;var v=stufe(s.H[qi(X,Y)]);return O?v+(O.get(Y*WX+X)||0):v}
function planen(z,w){if(!z.wg||!z.wg.ans)return{fehler:'no_world'};if(w.y+w.h>WY)return{fehler:'edge'};
 var n=w.w*w.h,S=new Int32Array(n),frei=new Uint8Array(n),i,j,X,Y,s,c,nf=0,O=BAUSTELLE?offen(z.gel):null;
 for(j=0;j<w.h;j++)for(i=0;i<w.w;i++){X=um(w.x+i);Y=w.y+j;s=sicht(z,sk(X,Y));if(!s)return{fehler:'too_far'};c=j*w.w+i;S[c]=geplant(z,O,X,Y);if(!gesperrt(z,X,Y)){frei[c]=1;nf++}}
 if(!nf)return{fehler:'occupied'};
 var L=[],kosten=0,ziel,mn=1e9,mx=-1e9;
 for(c=0;c<n;c++)if(frei[c]){if(S[c]<mn)mn=S[c];if(S[c]>mx)mx=S[c]}
 for(j=0;j<w.h;j++)for(i=0;i<w.w;i++){c=j*w.w+i;if(!frei[c])continue;
  if(w.was===0){if(S[c]!==mn)continue;ziel=mn+1;if(ziel>SMAX)return{fehler:'too_high'}}
  else if(w.was===1){if(S[c]!==mx)continue;ziel=mx-1;if(ziel<SMIN)return{fehler:'too_low'}}
  else{var t=0,m=0;for(var dj=-1;dj<=1;dj++)for(var di=-1;di<=1;di++){var a=i+di,b=j+dj,v;
    if(a>=0&&a<w.w&&b>=0&&b<w.h)v=S[b*w.w+a];else{var x2=um(w.x+a),y2=w.y+b;if(y2<0||y2>=WY)continue;v=geplant(z,O,x2,y2);if(v==null)continue}
    t+=v;m++}
   ziel=Math.floor((2*t+m)/(2*m));if(ziel===S[c])continue}   // gerundeter Mittelwert (halbe Stufe aufrunden), nur ganze Zahlen
  L.push(um(w.x+i),w.y+j,ziel,S[c]);kosten+=Math.abs(ziel-S[c])*PREIS}
 if(!L.length)return{fehler:'nothing'};return{L:L,kosten:kosten}}

// Feld X,Y nach einer Höhenänderung: Wasser/Land neu bestimmen. Gibt das neue Biom zurück (oder das alte).
function biomNeu(z,X,Y,h,b0){if(h<MEER)return wasser(b0)?b0:11;if(!wasser(b0))return b0;
 var Z=new Uint8Array(32),best=2,bn=0;for(var k=0;k<9;k++){if(k===4)continue;var x=um(X+k%3-1),y=Y+((k/3)|0)-1;if(y<0||y>=WY)continue;var s=sicht(z,sk(x,y));if(!s)continue;var b=s.B[qi(x,y)];
  if(wasser(b))continue;if(++Z[b]>bn||(Z[b]===bn&&b<best)){bn=Z[b];best=b}}return best}

// Plan ausführen: Kartenstücke des Weltkerns direkt ändern und die Änderung dünn merken.
function ecke(z,X,Y,d){var g=z.gel,bw=z.bau&&z.bau.wt,k=sk(X,Y),q=qi(X,Y),s=sicht(z,k),h=s.H[q]+d*STUFE,b=biomNeu(z,X,Y,h,s.B[q]);
 s.H[q]=h;s.B[q]=b;var o=g.st.get(k);if(!o){o=leerStk();g.st.set(k,o)}o.H[q]=h;o.B[q]=b;g.neu.add(k);
 if(bw){bw.set(k,z.tick);bw.set(sk(um(X-1),Y),z.tick);if(Y>0){bw.set(sk(X,Y-1),z.tick);bw.set(sk(um(X-1),Y-1),z.tick)}}}   // Wegversion: laufende Wegsuchen über diese Stücke gelten als veraltet
function ausfuehren(z,P){var L=P.L;for(var i=0;i<L.length;i+=4)ecke(z,L[i],L[i+1],L[i+2]-L[i+3]);z.gel.zaehler++}

// ── N11a3 Erdbaustellen ──
// Baustelle a = {nr, zu: 0 (läuft, wie bau.js), i: nächste Ecke, rest: Ticks der Ecke in Arbeit, ziele: [0,X,Y, …] (Form wie bau.js, damit personen.js den Arbeitsplatz findet),
// d: Stufen je Ecke (±), erde: true}. Gold ist schon bezahlt; was wegfällt, kommt zurück.
function anlegen(z,P){var g=z.gel,L=P.L,n=L.length/4,neuN=[];
 for(var p=0;p<n;p+=ERDE_JE){var m=Math.min(ERDE_JE,n-p),Z=new Array(m*3),D=new Array(m);
  for(var j=0;j<m;j++){var o=(p+j)*4;Z[j*3]=0;Z[j*3+1]=L[o];Z[j*3+2]=L[o+1];D[j]=L[o+2]-L[o+3]}
  var a={nr:g.nr++,zu:0,i:0,rest:0,ziele:Z,d:D,erde:true};if(g.nr>=0x7fffffff)g.nr=ERDE_NR;g.auf.push(a);neuN.push(a.nr)}
 g.zaehler++;g.pv++;return neuN}
function zurueck(z,d){if(z.bau)z.bau.gold+=Math.abs(d)*PREIS}
function weiterSchieben(z,a){var g=z.gel;a.rest=0;a.i++;g.pv++}
// Ein Tick (kern.js nach bau.js, vor den Arbeitern): höchstens JE_TICK Baustellen einen Schritt. Mit Arbeitern (Wirtschaft läuft) nur, wenn einer vor Ort ist.
function schritt(z){var g=z.gel;if(!g||!g.auf.length)return;var P=z.war&&z.per?PERS():null,H=P?WAR():null,fertig=false;
 for(var i=0,n=0;i<g.auf.length&&n<JE_TICK;i++){var a=g.auf[i];if(a.zu!==0)continue;n++;
  if(!a.rest){
   while(a.i<a.d.length){var X=a.ziele[a.i*3+1],Y=a.ziele[a.i*3+2];if(!sicht(z,sk(X,Y)))break;      // Stück nicht geladen: warten
    var v=stufe(sicht(z,sk(X,Y)).H[qi(X,Y)])+a.d[a.i];if(!gesperrt(z,X,Y)&&v>=SMIN&&v<=SMAX)break;zurueck(z,a.d[a.i]);weiterSchieben(z,a);g.zaehler++}   // inzwischen bebaut: fällt weg, Gold zurück
   if(a.i>=a.d.length){a.zu=-1;fertig=true;continue}
   if(!sicht(z,sk(a.ziele[a.i*3+1],a.ziele[a.i*3+2])))continue;
   if(P&&!P.amBau(z,a))continue;
   a.rest=Math.abs(a.d[a.i])*ERDE_TICKS;g.pv++}
  var takt=P?H.bauTakt(z,a):1;if(!takt)continue;a.rest=a.rest>takt?a.rest-takt:0;
  if(!a.rest){var Xe=a.ziele[a.i*3+1],Ye=a.ziele[a.i*3+2];
   if(gesperrt(z,Xe,Ye))zurueck(z,a.d[a.i]);else{ecke(z,Xe,Ye,a.d[a.i]);if(P)P.gebaut(z,a)}
   weiterSchieben(z,a);g.zaehler++;if(a.i>=a.d.length){a.zu=-1;fertig=true}}}
 if(fertig){g.auf=g.auf.filter(function(a){return a.zu>=0});g.zaehler++;g.pv++}}
function baustelle(z,nr){var g=z.gel;if(!g)return null;for(var i=0;i<g.auf.length;i++)if(g.auf[i].nr===nr)return g.auf[i];return null}
// Abbruch im Rechteck: noch nicht begonnene Ecken fallen weg (Gold zurück); die Ecke in Arbeit wird fertig gegraben.
function abbruch(z,w,nr){var g=z.gel,n=0,G0=0;
 for(var i=0;i<g.auf.length;i++){var a=g.auf[i],Z=a.ziele,D=a.d,von=a.i+(a.rest?1:0),bZ=Z.slice(0,von*3),bD=D.slice(0,von);
  for(var j=von;j<D.length;j++){var X=Z[j*3+1],Y=Z[j*3+2],dx=X-w.x;if(dx<0)dx+=WX;if(dx<w.w&&Y>=w.y&&Y<w.y+w.h){zurueck(z,D[j]);G0+=Math.abs(D[j])*PREIS;n++}else{bZ.push(0,X,Y);bD.push(D[j])}}
  a.ziele=bZ;a.d=bD;if(a.i>=bD.length)a.zu=-1}
 if(!n)return melden(g,nr,'no_site');g.auf=g.auf.filter(function(a){return a.zu>=0});g.zaehler++;g.pv++;return melden(g,nr,null,{n:n,zurueck:G0,abbruch:1})}
// Plan für die Karte (Punktmuster): je Ecke X, Y, Stufe vorher, Stufe danach, in Arbeit (1/0). Höchstens MAX_PLAN Ecken. null = unverändert seit dem letzten Senden.
function plan(z){var g=z.gel;if(!g||g.pv===g.pg)return null;g.pg=g.pv;var L=[],O=new Map();
 for(var a=0;a<g.auf.length&&L.length<MAX_PLAN*5;a++){var A=g.auf[a];for(var j=A.i;j<A.d.length&&L.length<MAX_PLAN*5;j++){var X=A.ziele[j*3+1],Y=A.ziele[j*3+2],k=Y*WX+X,s=sicht(z,sk(X,Y));
   var alt=(s?stufe(s.H[qi(X,Y)]):0)+(O.get(k)||0);O.set(k,(O.get(k)||0)+A.d[j]);L.push(X,Y,alt,alt+A.d[j],j===A.i&&A.rest?1:0)}}
 return Int32Array.from(L)}

// ── Befehl ──
function G(v,min,max){return typeof v==='number'&&v===Math.floor(v)&&v>=min&&v<=max}
function rechteck(w){return !!w&&typeof w==='object'&&G(w.x,0,WX-1)&&G(w.y,0,WY-1)&&G(w.w,1,MAX_SEITE)&&G(w.h,1,MAX_SEITE)&&w.w*w.h<=MAX_ECKEN}
var ARTEN={gelAendern:function(w){return rechteck(w)&&(w.was===0||w.was===1||w.was===2)},gelAbbruch:rechteck};
function befehl(z,art,w,nr){if(!z.gel)z.gel=neu();var g=z.gel;if(!AN)return melden(g,nr,'off');
 if(art==='gelAbbruch')return abbruch(z,w,nr);
 var P=planen(z,w);if(P.fehler)return melden(g,nr,P.fehler,{x:w.x,y:w.y});
 if(!z.bau)z.bau=BAU().neu();if(z.bau.gold<P.kosten)return melden(g,nr,'gold',{kosten:P.kosten});
 if(BAUSTELLE&&g.auf.length+Math.ceil(P.L.length/4/ERDE_JE)>MAX_ERDE)return melden(g,nr,'too_many_sites');
 z.bau.gold-=P.kosten;z.bau.zaehler++;if(!BAUSTELLE){ausfuehren(z,P);return melden(g,nr,null,{n:P.L.length/4,kosten:P.kosten})}
 var S=anlegen(z,P);return melden(g,nr,null,{n:P.L.length/4,kosten:P.kosten,geplant:1,baustellen:S.length})}
// Vorschau (ändert nichts): Ecken, die sich ändern würden, und Kosten.
// N11a2: hs = Stufe jeder Ecke des Rechtecks (Zeilen; null, wo das Stück fehlt), damit das Werkzeug die Auswahl auf der echten Höhe zeichnet.
function pruefen(z,w){if(!ARTEN.gelAendern(w))return{ok:false,grund:'invalid'};var P=planen(z,w),hs=hoehen(z,w);if(P.fehler)return{ok:false,grund:P.fehler,hs:hs};
 return{ok:true,kosten:P.kosten,ecken:P.L.slice(),gold:z.bau?z.bau.gold:BAU().START_GOLD,hs:hs}}
function hoehen(z,w){if(!z.wg||!z.wg.ans)return null;var L=new Array(w.w*w.h),O=BAUSTELLE?offen(z.gel):null;for(var j=0;j<w.h;j++)for(var i=0;i<w.w;i++)L[j*w.w+i]=w.y+j<WY?geplant(z,O,um(w.x+i),w.y+j):null;return L}   // N11a3: geplante Höhe

// ── Anwenden auf ein frisch gerechnetes Kartenstück (weltstrom.js, Bildkern) ──
function aufPuffer(H,B,oH,oB){for(var q=0;q<FELDER;q++){if(oH[q])H[q]=oH[q];if(oB[q]!==OB)B[q]=oB[q]}}
function aufStueck(g,k,d){if(!AN||!g)return false;var o=g.st.get(k);if(!o)return false;
 aufPuffer(new Uint16Array(d.buffer,d.byteOffset,FELDER),new Uint8Array(d.buffer,d.byteOffset+FELDER*2,FELDER),o.H,o.B);d._g=null;d._s=null;return true}
// Puffer für die Karte: Höhe (2 Byte je Feld, 0 = unverändert) und Biom (1 Byte, 255 = unverändert)
var PACK=FELDER*3;
function stueck(g,k){var o=g.st.get(k);if(!o)return null;var a=new Uint8Array(PACK);new Uint16Array(a.buffer,0,FELDER).set(o.H);a.set(o.B,FELDER*2);return a}
function ausPack(a,d){if(!AN)return false;aufPuffer(new Uint16Array(d.buffer,d.byteOffset,FELDER),new Uint8Array(d.buffer,d.byteOffset+FELDER*2,FELDER),new Uint16Array(a.buffer,a.byteOffset,FELDER),a.subarray(FELDER*2,FELDER*3));d._s=null;d._g=null;return true}
function geaendert(g){var L=[];g.neu.forEach(function(k){L.push(k)});g.neu.clear();return L}

// ── Fingerabdruck und Spielstand ──
function schluessel(M){var L=[];M.forEach(function(v,k){L.push(k)});L.sort(function(a,b){return a-b});return L}
function abdruck(g,f){f(g.zaehler);schluessel(g.st).forEach(function(k){var o=g.st.get(k);f(k);for(var q=0;q<FELDER;q++)if(o.H[q]||o.B[q]!==OB){f(q);f(o.H[q]|(o.B[q]<<16))}});
 if(g.auf.length){f(g.nr);f(g.auf.length);g.auf.forEach(function(a){f(a.nr);f(a.i);f(a.rest);f(a.d.length);for(var j=0;j<a.d.length;j++){f(a.ziele[j*3+1]);f(a.ziele[j*3+2]);f(a.d[j])}})}}   // N11a3: ohne Baustellen wie bisher
function stand(g){var d={format:g.auf.length?FORMAT+1:FORMAT,zaehler:g.zaehler,st:schluessel(g.st).map(function(k){var o=g.st.get(k),L=[];for(var q=0;q<FELDER;q++)if(o.H[q]||o.B[q]!==OB)L.push(q,o.H[q],o.B[q]);return[k,L]})};
 if(g.auf.length){d.nr=g.nr;d.auf=g.auf.map(function(a){var L=[];for(var j=0;j<a.d.length;j++)L.push(a.ziele[j*3+1],a.ziele[j*3+2],a.d[j]);return[a.nr,a.i,a.rest,L]})}return d}   // N11a3: Form 2 mit Erdbaustellen
function ausStand(d){if(!d||(d.format!==FORMAT&&d.format!==FORMAT+1)||!G(d.zaehler,0,2147483647)||!Array.isArray(d.st))return null;var g=neu();g.zaehler=d.zaehler;
 if(d.format===FORMAT+1){if(!G(d.nr,ERDE_NR,2147483647)||!Array.isArray(d.auf)||!d.auf.length||d.auf.length>MAX_ERDE)return null;g.nr=d.nr;
  for(var u=0;u<d.auf.length;u++){var e0=d.auf[u];if(!Array.isArray(e0)||e0.length!==4||!G(e0[0],ERDE_NR,d.nr-1)||(u&&e0[0]<=d.auf[u-1][0])||!Array.isArray(e0[3])||!e0[3].length||e0[3].length%3||e0[3].length>ERDE_JE*3)return null;
   var m=e0[3].length/3;if(!G(e0[1],0,m-1)||!G(e0[2],0,(SMAX-SMIN)*ERDE_TICKS))return null;var Z=[],D=[];
   for(var v=0;v<e0[3].length;v+=3){if(!G(e0[3][v],0,WX-1)||!G(e0[3][v+1],0,WY-1)||!G(e0[3][v+2],SMIN-SMAX,SMAX-SMIN)||!e0[3][v+2])return null;Z.push(0,e0[3][v],e0[3][v+1]);D.push(e0[3][v+2])}
   g.auf.push({nr:e0[0],zu:0,i:e0[1],rest:e0[2],ziele:Z,d:D,erde:true})}}
 for(var i=0;i<d.st.length;i++){var e=d.st[i];if(!Array.isArray(e)||e.length!==2||!G(e[0],0,SX*8192)||((e[0]/8192)|0)>=SX||e[0]%8192>=SY||g.st.has(e[0])||!Array.isArray(e[1])||!e[1].length||e[1].length%3)return null;
  var o=leerStk(),L=e[1];for(var j=0;j<L.length;j+=3){if(!G(L[j],0,FELDER-1)||!G(L[j+1],0,65535)||!G(L[j+2],0,255))return null;o.H[L[j]]=L[j+1];o.B[L[j]]=L[j+2]}
  g.st.set(e[0],o);g.neu.add(e[0])}
 return g}
// ── N11b1 Einebnen beim Bauen (wie 2.0 welt-bau.js ebnenPlan, Thomas 13.11.2026): bau.js fragt für die neuen Gebäudefelder F = [X,Y,…], wenn eines davon schief ist.
// Alle Ecken der Felder kommen auf eine Stufe: die Stufe der festen Ecken (an Gebautem, Wegen, Weltstraßen oder Wasser; so passt ein angebauter Raum zum Nachbarn
// wie in 2.0), sonst der gerundete Mittelwert aller Ecken. Feste Ecken auf verschiedenen Stufen: geht nicht (not_flat). Unter dem Meeresspiegel: water.
// Kosten wie das Geländewerkzeug (PREIS je Ecke und Stufe). Ändert nichts; ebnen() führt sofort aus (vor dem Setzen der Baustelle, Empfehlung ohne Rückfrage:
// die Gebäudebaustelle trägt die Arbeit, keine eigene Erdbaustelle). Höchstens (33 × 33) Ecken, nichts hängt von der Weltgröße ab. Notausschalter ?n11b1=0 (in bau.js).
function ebnenPlan(z,F){if(!AN)return{fehler:'not_flat'};if(!z.wg||!z.wg.ans)return{fehler:'no_world'};
 var E=new Map(),fest=-1e9,t=0,m=0,i,k;
 for(i=0;i<F.length;i+=2)for(k=0;k<4;k++){var X=um(F[i]+(k&1)),Y=F[i+1]+(k>>1);if(Y>=WY)return{fehler:'edge'};var key=Y*WX+X;if(E.has(key))continue;
  var s=sicht(z,sk(X,Y));if(!s)return{fehler:'too_far'};var q=qi(X,Y),v=stufe(s.H[q]),f=gesperrt(z,X,Y)||wasser(s.B[q]);E.set(key,v);t+=v;m++;
  if(f){if(fest===-1e9)fest=v;else if(fest!==v)return{fehler:'not_flat'}}}
 var L0=fest!==-1e9?fest:Math.floor((2*t+m)/(2*m));if(L0<0)return{fehler:'water'};if(L0>SMAX)return{fehler:'too_high'};
 var L=[],kosten=0;E.forEach(function(v,key){if(v===L0)return;L.push(key%WX,(key/WX)|0,L0,v);kosten+=Math.abs(L0-v)*PREIS});
 return{L:L,kosten:kosten,stufe:L0}}
function ebnen(z,P){if(!P||!P.L.length)return 0;if(!z.gel)z.gel=neu();ausfuehren(z,P);return P.L.length/4}
// ── N11b3c Bodenwege am Hang als Rampe (wie 2.0 T2 „am Hang legen sie sich von selbst schräg“, AT3_FAHRPLAN.md): bau.js fragt für die neuen Wegfelder F = [X,Y,…].
// Ein Wegfeld am Hang (Ecken höchstens eine Stufe auseinander, prüft bau.js) soll eine glatte Rampe sein (zwei Nachbarecken oben, zwei unten) oder eben. Verdrehte
// Felder (eine Ecke allein oben oder unten, Sattel) werden mit möglichst wenigen Ecken zurechtgerückt: zuerst eben, sonst Rampe. Gesperrte Ecken (Gebautes, Wege,
// Weltstraßen, Pfeiler, Wasser), Ecken schon glatter Wegfelder dieses Befehls und Ecken, bei denen ein Nachbarfeld dadurch 2 Stufen schief würde, bleiben; geht es
// nicht, bleibt das Feld, wie es ist (Weg wird trotzdem gebaut). Kosten wie das Geländewerkzeug (PREIS je Ecke und Stufe, im Preis). Sofort beim Bauen wie N11b1
// (Empfehlung ohne Rückfrage). Ändert nichts; ebnen() führt aus. Nichts hängt von der Weltgröße ab. Notausschalter ?n11b3c=0 (in bau.js und bodenbild.js).
var RAMPE_OK={0:1,3:1,5:1,10:1,12:1,15:1};      // Maske der oberen Ecken (Bit 0 N = X,Y · 1 O = X+1,Y · 2 W = X,Y+1 · 3 S = X+1,Y+1): eben oder Rampe
function rampenPlan(z,F){if(!AN||!z.wg||!z.wg.ans)return null;
 var V=new Map(),FX=new Map(),ALT=new Map(),LOCK=new Set(),IN=new Set(),i,k;
 function key(X,Y){return Y*WX+um(X)}
 function lv(X,Y){var K=key(X,Y);if(V.has(K))return V.get(K);if(Y<0||Y>=WY)return null;var s=sicht(z,sk(um(X),Y));if(!s)return null;var v=stufe(s.H[qi(um(X),Y)]);V.set(K,v);return v}
 function fest(X,Y){var K=key(X,Y);if(FX.has(K))return FX.get(K);var s=Y>0&&Y<WY?sicht(z,sk(um(X),Y)):null,f=!s||gesperrt(z,um(X),Y)||wasser(s.B[qi(um(X),Y)]);FX.set(K,f);return f}
 function ecken(X,Y,h){for(var c=0;c<4;c++){h[c]=lv(X+(c&1),Y+(c>>1));if(h[c]==null)return false}return true}
 function maske(h){var mn=Math.min(h[0],h[1],h[2],h[3]),m=0;for(var c=0;c<4;c++)if(h[c]>mn)m|=1<<c;return m}
 function spanne(X,Y){var h=[0,0,0,0];if(!ecken(X,Y,h))return 9;return Math.max(h[0],h[1],h[2],h[3])-Math.min(h[0],h[1],h[2],h[3])}
 var H=[0,0,0,0],FL=[];
 for(i=0;i<F.length;i+=2){var X=um(F[i]),Y=F[i+1];IN.add(key(X,Y));if(!ecken(X,Y,H))continue;var sp=Math.max(H[0],H[1],H[2],H[3])-Math.min(H[0],H[1],H[2],H[3]);
  if(sp===1&&!RAMPE_OK[maske(H)])FL.push(X,Y);else for(k=0;k<4;k++)LOCK.add(key(X+(k&1),Y+(k>>1)))}      // glatte Felder halten ihre Ecken
 function geht(W){var c,j;for(c=0;c<W.length;c+=3){var x=W[c],y=W[c+1],K=key(x,y);if(LOCK.has(K)||fest(x,y)||W[c+2]<0||W[c+2]>SMAX)return false}
  var alt=[];for(c=0;c<W.length;c+=3){alt.push(lv(W[c],W[c+1]));V.set(key(W[c],W[c+1]),W[c+2])}
  var ok=true;for(c=0;c<W.length&&ok;c+=3)for(j=0;j<4&&ok;j++)if(spanne(W[c]-(j&1),W[c+1]-(j>>1))>1)ok=false;      // kein Nachbarfeld wird 2 Stufen schief
  if(!ok)for(c=0;c<W.length;c+=3)V.set(key(W[c],W[c+1]),alt[c/3]);
  return ok}
 for(i=0;i<FL.length;i+=2){X=FL[i];Y=FL[i+1];if(!ecken(X,Y,H))continue;var m=maske(H),mn=Math.min(H[0],H[1],H[2],H[3]),C=[],n=0,a,b;
  if(RAMPE_OK[m])continue;for(k=0;k<4;k++)if(m>>k&1)n++;
  function E(c,d){return[X+(c&1),Y+(c>>1),H[c]+d]}
  if(n===1){a=Math.log2(m);C.push(E(a,-1),E(a^1,1),E(a^2,1))}                                   // eine Ecke oben: runter (eben), sonst Nachbarecke hoch (Rampe)
  else if(n===3){a=Math.log2(15^m);C.push(E(a,1),E(a^1,-1),E(a^2,-1))}                            // eine Ecke unten: hoch (eben), sonst Nachbarecke runter (Rampe)
  else{a=m===9?0:1;b=a^3;var lo=a^1,lo2=lo^3;C.push(E(a,-1).concat(E(b,-1)),E(lo,1).concat(E(lo2,1)),E(a,-1).concat(E(lo,1)),E(a,-1).concat(E(lo2,1)),E(b,-1).concat(E(lo,1)),E(b,-1).concat(E(lo2,1)))}   // Sattel
  for(var c2=0;c2<C.length;c2++){var W=C[c2];var al=[];for(k=0;k<W.length;k+=3)al.push(lv(W[k],W[k+1]));if(geht(W)){for(k=0;k<W.length;k+=3){var K=key(W[k],W[k+1]);if(!ALT.has(K))ALT.set(K,al[k/3])}break}}
  for(k=0;k<4;k++)LOCK.add(key(X+(k&1),Y+(k>>1)))}
 var L=[],kosten=0;ALT.forEach(function(v0,K){var v=V.get(K);if(v===v0)return;L.push(K%WX,(K/WX)|0,v,v0);kosten+=Math.abs(v-v0)*PREIS});
 return L.length?{L:L,kosten:kosten}:null}
// Höhenstufe einer Ecke (Tests, Vorschau); null, wenn das Stück nicht da ist.
function hoehe(z,X,Y){var s=sicht(z,sk(um(X),Y));return s?stufe(s.H[qi(um(X),Y)]):null}
function bytes(g){return g?g.st.size*FELDER*3:0}

var GM={ARTEN:ARTEN,ebnenPlan:ebnenPlan,rampenPlan:rampenPlan,ebnen:ebnen,befehl:befehl,pruefen:pruefen,schritt:schritt,baustelle:baustelle,plan:plan,ERDE_NR:ERDE_NR,ERDE_JE:ERDE_JE,ERDE_TICKS:ERDE_TICKS,MAX_ERDE:MAX_ERDE,
 baustelleAn:function(v){if(v!=null)BAUSTELLE=!!v;return BAUSTELLE},aufStueck:aufStueck,stueck:stueck,ausPack:ausPack,geaendert:geaendert,abdruck:abdruck,stand:stand,ausStand:ausStand,
 hoehe:hoehe,bytes:bytes,neu:neu,PACK:PACK,PREIS:PREIS,MAX_ECKEN:MAX_ECKEN,SMIN:SMIN,SMAX:SMAX,an:function(v){if(v!=null)AN=!!v;return AN}};
if(typeof module!=='undefined'&&module.exports)module.exports=GM;else root.AT3GELM=GM;
})(typeof self!=='undefined'?self:this);
