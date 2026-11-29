// WAS DIE DATEI TUT: Brücke / Hochweg im Weltkern von Arena Theory 3.0 (Schritt N11b2): Stück für Stück bauen (Richtung, hoch/eben/runter, ↶ zurück), Pfeiler bis zum Boden, Spielstand.
// Befehle: bruStueck {x,y,dir,s,h,mat} baut ein Stück auf Feld x,y in Richtung dir (0 +x, 1 +y, 2 −x, 3 −y), Steigung s (−1 runter, 0 eben, 1 hoch), Deckhöhe am Eingang h
// (Höhenstufe wie gelaendemodus.js), mat 0 Holz, 1 Stein. bruZurueck {} nimmt das zuletzt gebaute Stück mit vollem Geld zurück (wie 2.0 „↶“), bruEntfernen {x,y,w,h}
// reißt Stücke im Rechteck ab (gibt nichts zurück, wie bau.js).
// Regeln wie 2.0 welt-bruecke.js (Schritt T2, Thomas 13.11.2026): ein Stück je Feld, eine Stufe Steigung je Stück, Deck nie im Boden, höchstens 8 Stufen über dem
// tiefsten Boden (Mitte des Decks), Pfeiler an jeder Ecke bis zum Boden (auf dem Wasser bis zur Oberfläche), darunter durchlaufen ab 2 freien Stufen.
// Erlaubt über Naturboden, Wasser, gebauten Wegen und Weltstraßen; nicht auf Gebäuden, Anlagen oder anderen Brücken. Anschluss: ein neues Stück beginnt am Boden
// (Deckhöhe = höchste Bodenecke des Felds) oder schließt an ein Nachbarstück auf gleicher Höhe an (Kante an Kante, auch abbiegen und kreuzen wie 2.0).
// Empfehlung ohne Rückfrage (N11b2): Bäume und Fels sperren (erst fällen, wie bei Wegen; 2.0 rodete sie), Büsche und Blumen bleiben unter dem Deck.
// Preise: 2.0 T2 Holz 15 G + 5 G je Stufe, Stein 40 G + 10 G je Stufe (PREIS_20). AT3 baut bis Phase B alles für 1 (bau.js): darum vorerst 1 G je Stück
// (Vorschlag, Regel 11); PHASE_B schaltet auf die 2.0-Preise.
// Sperren: gelaendemodus.js sperrt die Ecken unter Brücken (Pfeiler stehen fest), bau.js baut unter Brücken keine Gebäude und Wege nur bei mindestens 2 freien Stufen.
// Bild (Bauleiste, Geisterstück, Brückenbilder) folgt in N11b3, Begehbarkeit und Wegsuche (oben laufen, darunter durch) in N11b4.
// Kerne: nur Weltkern (und Node-Tests), nie auf dem Hauptkern (Regel 13). Geladen mit bau.js; ohne Befehl bleibt z.bru leer, Fingerabdruck und Spielstand wie vorher.
// Riesenwelt (Regel 14): ein Eintrag je Stück (höchstens MAX_STUECKE), Prüfung je Stück 4 Ecken; nichts hängt von der Weltgröße ab.
// Wiederverwendet: Regeln, Ecken-/Richtungstabellen und Preise aus 2.0 welt-bruecke.js, Höhenstufe und Kartenstück-Sicht aus gelaendemodus.js, Natur aus natur.js,
// Melde-, Spielstand- und Fingerabdruck-Muster aus bau.js. Notausschalter ?n11b2=0: Befehle werden abgelehnt (off), gespeicherte Brücken bleiben im Stand.
(function(root){
'use strict';
function BAU(){return root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null)}
function NAT(){return root.AT3NATUR||(typeof module!=='undefined'&&module.exports?require('./natur.js'):null)}
var ST=64, FELDER=ST*ST, SX=9600, SY=4800, WX=ST*SX, WY=ST*SY, MEER=2048, LS=6, SMIN=-24, SMAX=480;
var MAXH=8, DURCH=2, MAX_STUECKE=8192, MAX_STAPEL=64, MAX_MELD=64, MAX_AUSWAHL=1024, FORMAT=1, PREIS=1;   // Vorschläge (Regel 11)
var PREIS_20=[{preis:15,stufe:5},{preis:40,stufe:10}], PHASE_B=false;   // 2.0 T2 (bestätigt), ab Phase B
var AN=!(typeof location!=='undefined'&&/[?&]n11b2=0/.test(location.search||''));
// Ecken eines Felds wie 2.0: 0 (x,y), 1 (x+1,y), 2 (x+1,y+1), 3 (x,y+1). Je Richtung die Eingangsecken (Deck auf h0), die übrigen auf h1.
var ECK=[[0,0],[1,0],[1,1],[0,1]], EIN=[[0,3],[0,1],[1,2],[3,2]], DX=[1,0,-1,0], DY=[0,1,0,-1];
// Kante zur Seite s (wie DX/DY): eigene Ecken KANTE[s] treffen beim Nachbarn dessen Ecken GEGEN[s] (2.0 KANTE/GEGEN).
var KANTE=[[1,2],[3,2],[0,3],[0,1]], GEGEN=[[0,3],[0,1],[1,2],[3,2]];
function um(X){return X<0?X+WX:X>=WX?X-WX:X}
function fk(X,Y){return Y*WX+X}
function sk(X,Y){return(X>>6)*8192+(Y>>6)}
function qi(X,Y){return((Y&63)<<6)|(X&63)}
function wasser(b){return b<2||b===10||b===11}
function neu(){return{st:new Map(),stapel:[],zaehler:0,meld:[],neu:new Set()}}
function melden(g,nr,grund,mehr){var m=mehr||{};m.nr=nr;m.ok=grund?0:1;m.grund=grund||'';if(g.meld.length>=MAX_MELD)g.meld.shift();g.meld.push(m);return grund||null}
function sicht(z,X,Y){var p=z.wg&&z.wg.ans?z.wg.stuecke.get(sk(X,Y)):null;if(!p)return null;
 return p._g||(p._g={H:new Uint16Array(p.buffer,p.byteOffset,FELDER),B:new Uint8Array(p.buffer,p.byteOffset+FELDER*2,FELDER),W:new Uint8Array(p.buffer,p.byteOffset+FELDER*3,FELDER)})}
// Boden einer Ecke (Höhenstufe); auf dem Wasser die Oberfläche (Meeresspiegel = Stufe 0). null, wenn das Kartenstück fehlt.
function bodenE(z,X,Y){X=um(X);if(Y<0||Y>=WY)return null;var s=sicht(z,X,Y);if(!s)return null;var q=qi(X,Y),v=(s.H[q]-MEER)>>LS;return wasser(s.B[q])&&v<0?0:v}
function deck(p,c){return EIN[p.dir].indexOf(c)>=0?p.h0:p.h1}
function preisVon(mat,hoch){return PHASE_B?PREIS_20[mat].preis+PREIS_20[mat].stufe*hoch:PREIS}
// Starthöhe eines Felds: höchste Bodenecke (das Deck liegt nie im Boden).
function startHoehe(z,X,Y){var m=null;for(var c=0;c<4;c++){var g=bodenE(z,X+ECK[c][0],Y+ECK[c][1]);if(g===null)return null;if(m===null||g>m)m=g}return m}
// Schließt die Kante zur Seite s an ein Nachbarstück auf gleicher Höhe an?
function schliesst(z,p,s){var q=z.bru.st.get(fk(um(p.x+DX[s]),p.y+DY[s]));if(!q)return false;var a=KANTE[s],b=GEGEN[s];return deck(p,a[0])===deck(q,b[0])&&deck(p,a[1])===deck(q,b[1])}
// Stück prüfen (ändert nichts): Grund oder null; füllt preis, hoch, frei, pf (Pfeilerlänge je Ecke in Stufen).
function pruefeStueck(z,p){if(!z.wg||!z.wg.ans)return'no_world';if(p.y<0||p.y>=WY-1)return'edge';var X=p.x,Y=p.y;
 if(p.h1<SMIN||p.h1>SMAX)return'too_high';
 if(z.bru&&z.bru.st.has(fk(X,Y)))return'bridge';if(z.bru&&z.bru.st.size>=MAX_STUECKE)return'too_many';
 var s=sicht(z,X,Y);if(!s)return'too_far';var B=BAU();
 if(z.bau&&B&&B.feld(z,X,Y))return'occupied';
 var q=qi(X,Y),bio=s.B[q];
 if(!s.W[q]&&!wasser(bio)&&(!z.bau||B.baumFrei(z,X,Y))){var N=NAT(),n=N.art(z.wg.seed,X,Y,bio,0,0);if(n>=0&&N.sperrt(n)&&!(N.baum(n)&&B.stumpfAn(z,X,Y)))return'nature'}
 var gmin=1e9,gmax=-1e9,pf=[0,0,0,0];
 for(var c=0;c<4;c++){var g=bodenE(z,X+ECK[c][0],Y+ECK[c][1]);if(g===null)return'too_far';var d=deck(p,c);if(d<g)return'ground';pf[c]=d-g;if(g<gmin)gmin=g;if(g>gmax)gmax=g}
 var hoch=Math.max(0,Math.round((p.h0+p.h1)/2-gmin));if(hoch>MAXH)return'too_high';
 p.hoch=hoch;p.frei=Math.max(0,Math.min(p.h0,p.h1)-gmax);p.pf=pf;p.preis=preisVon(p.mat,hoch);return null}
// Anschluss: am Boden (h = Starthöhe) oder Kante an Kante an ein Nachbarstück (nicht nach vorn).
function anschluss(z,p){if(p.h0===startHoehe(z,p.x,p.y))return true;if(!z.bru)return false;for(var s=0;s<4;s++)if(s!==p.dir&&schliesst(z,p,s))return true;return false}
function stueckAus(w){return{x:w.x,y:w.y,dir:w.dir,h0:w.h,h1:w.h+w.s,mat:w.mat}}
function plan(z,w){var p=stueckAus(w),gr=pruefeStueck(z,p);if(gr)return{fehler:gr,p:p};if(!anschluss(z,p))return{fehler:'no_link',p:p};return{p:p}}
function merk(g,X,Y){for(var j=-1;j<=1;j++)for(var i=-1;i<=1;i++){var y=Y+j;if(y>=0&&y<WY)g.neu.add(sk(um(X+i),y))}}   // Stück und Nachbarn (Geländer gehen auf, N11b3)
function setzen(g,p){var k=fk(p.x,p.y);g.st.set(k,{x:p.x,y:p.y,dir:p.dir,h0:p.h0,h1:p.h1,mat:p.mat,preis:p.preis});merk(g,p.x,p.y);return k}
function weg(g,k){var p=g.st.get(k);if(!p)return null;g.st.delete(k);merk(g,p.x,p.y);return p}
function bruStueck(z,w,nr){var g=z.bru,P=plan(z,w);if(P.fehler)return melden(g,nr,P.fehler,{x:w.x,y:w.y});
 if(!z.bau)z.bau=BAU().neu();var b=z.bau;if(b.gold<P.p.preis)return melden(g,nr,'no_gold',{kosten:P.p.preis});
 b.gold-=P.p.preis;b.zaehler++;var k=setzen(g,P.p);g.stapel.push(k);if(g.stapel.length>MAX_STAPEL)g.stapel.shift();g.zaehler++;
 var p=P.p;return melden(g,nr,null,{x:p.x,y:p.y,kosten:p.preis,hoch:p.hoch,frei:p.frei,weiter:{x:um(p.x+DX[p.dir]),y:p.y+DY[p.dir],h:p.h1,dir:p.dir}})}
function bruZurueck(z,w,nr){var g=z.bru;while(g.stapel.length){var k=g.stapel.pop(),p=weg(g,k);if(!p)continue;
  if(z.bau)z.bau.gold+=p.preis;g.zaehler++;return melden(g,nr,null,{x:p.x,y:p.y,zurueck:p.preis,weiter:{x:p.x,y:p.y,h:p.h0,dir:p.dir}})}
 return melden(g,nr,'nothing')}
function bruEntfernen(z,w,nr){var g=z.bru,n=0,i,j;if(w.y+w.h>WY)return melden(g,nr,'edge');
 for(j=0;j<w.h;j++)for(i=0;i<w.w;i++){var k=fk(um(w.x+i),w.y+j);if(weg(g,k))n++}
 if(!n)return melden(g,nr,'nothing');g.stapel=g.stapel.filter(function(k){return g.st.has(k)});g.zaehler++;return melden(g,nr,null,{n:n})}

// ── Befehle ──
function G(v,min,max){return typeof v==='number'&&v===Math.floor(v)&&v>=min&&v<=max}
var ARTEN={
 bruStueck:function(w){return !!w&&typeof w==='object'&&G(w.x,0,WX-1)&&G(w.y,0,WY-2)&&G(w.dir,0,3)&&G(w.s,-1,1)&&G(w.h,SMIN,SMAX)&&(w.mat===0||w.mat===1)},
 bruZurueck:function(w){return !!w&&typeof w==='object'},
 bruEntfernen:function(w){return !!w&&typeof w==='object'&&G(w.x,0,WX-1)&&G(w.y,0,WY-1)&&G(w.w,1,MAX_AUSWAHL)&&G(w.h,1,MAX_AUSWAHL)&&w.w*w.h<=MAX_AUSWAHL}};
var TUN={bruStueck:bruStueck,bruZurueck:bruZurueck,bruEntfernen:bruEntfernen};
function befehl(z,art,w,nr){if(!z.bru)z.bru=neu();if(!AN)return melden(z.bru,nr,'off');return TUN[art](z,w,nr)}
// Vorschau (ändert nichts): Geisterstück mit Preis, Höhe über dem Boden, frei darunter und Pfeilern (für N11b3).
function pruefen(z,w){if(!ARTEN.bruStueck(w))return{ok:false,grund:'invalid'};if(!AN)return{ok:false,grund:'off'};var P=plan(z,w),p=P.p,gold=z.bau?z.bau.gold:BAU().START_GOLD;
 if(P.fehler)return{ok:false,grund:P.fehler,h0:p.h0,h1:p.h1};
 return{ok:gold>=p.preis,grund:gold>=p.preis?'':'no_gold',preis:p.preis,hoch:p.hoch,frei:p.frei,pf:p.pf.slice(),h0:p.h0,h1:p.h1,gold:gold}}
// Wo es weitergeht, wenn das Werkzeug auf Feld X,Y beginnt: am Ende eines vorhandenen Stücks weiter, sonst am Boden.
function anfang(z,X,Y){var p=z.bru?z.bru.st.get(fk(um(X),Y)):null;if(p)return{x:um(p.x+DX[p.dir]),y:p.y+DY[p.dir],h:p.h1,dir:p.dir};var h=startHoehe(z,um(X),Y);return h===null?null:{x:um(X),y:Y,h:h,dir:null}}

// ── Auskunft (bau.js, gelaendemodus.js, N11b3 Bild, N11b4 Begehbarkeit) ──
function auf(z,X,Y){return z.bru?z.bru.st.get(fk(um(X),Y))||null:null}
function info(z,X,Y){var p=auf(z,X,Y);if(!p)return null;var pf=[0,0,0,0],gmin=1e9,gmax=-1e9;
 for(var c=0;c<4;c++){var g=bodenE(z,p.x+ECK[c][0],p.y+ECK[c][1]);if(g===null)g=0;pf[c]=deck(p,c)-g;if(g<gmin)gmin=g;if(g>gmax)gmax=g}
 return{x:p.x,y:p.y,dir:p.dir,h0:p.h0,h1:p.h1,mat:p.mat,preis:p.preis,pf:pf,hoch:Math.max(0,Math.round((p.h0+p.h1)/2-gmin)),frei:Math.max(0,Math.min(p.h0,p.h1)-gmax)}}
function durch(z,X,Y){var i=info(z,X,Y);return !i||i.frei>=DURCH}
// Ecke X,Y gesperrt (gehört zu den Feldern X−1..X, Y−1..Y): Pfeiler eines Stücks stehen darauf.
function eckeGesperrt(z,X,Y){if(!z.bru||!z.bru.st.size)return false;for(var k=0;k<4;k++){var y=Y-(k>>1);if(y>=0&&z.bru.st.has(fk(um(X-(k&1)),y)))return true}return false}
function geaendert(g){var L=[];g.neu.forEach(function(k){L.push(k)});g.neu.clear();return L}
// N11b3a: geänderte Kartenstücke für das Bild (bruebild.js): je Stück [k, Int16Array|null], je Brückenstück 4 Zahlen (Feld y·64+x, dir|mat<<2|Geländer<<4|256 Anfang, h0, h1).
// Geländer an den Seiten (quer zur Richtung), an denen kein Stück Kante an Kante anschließt; Anfang = hinten schließt nichts an (dort eigene Pfeiler).
function bild(z){var g=z.bru;if(!g||!g.neu.size)return[];var L=geaendert(g),W=new Set(L),M=new Map();
 g.st.forEach(function(p){var k=sk(p.x,p.y);if(!W.has(k))return;var a=M.get(k);if(!a)M.set(k,a=[]);var gel=0;
  for(var s=0;s<4;s++)if((s&1)!==(p.dir&1)&&!schliesst(z,p,s))gel|=1<<s;if(!schliesst(z,p,(p.dir+2)&3))gel|=16;
  a.push(qi(p.x,p.y),p.dir|(p.mat<<2)|(gel<<4),p.h0,p.h1)});
 return L.map(function(k){var a=M.get(k);return[k,a?Int16Array.from(a):null]})}

// ── Fingerabdruck und Spielstand ──
function schluessel(M){var L=[];M.forEach(function(v,k){L.push(k)});L.sort(function(a,b){return a-b});return L}
function abdruck(g,f){f(g.zaehler);f(g.st.size);schluessel(g.st).forEach(function(k){var p=g.st.get(k);f(p.x);f(p.y);f(p.dir|(p.mat<<2));f(p.h0);f(p.h1);f(p.preis)});f(g.stapel.length);g.stapel.forEach(function(k){f(k%WX);f((k/WX)|0)})}
function stand(g){return{format:FORMAT,zaehler:g.zaehler,st:schluessel(g.st).map(function(k){var p=g.st.get(k);return[p.x,p.y,p.dir,p.h0,p.h1,p.mat,p.preis]}),stapel:g.stapel.map(function(k){return[k%WX,(k/WX)|0]})}}
function ausStand(d){if(!d||d.format!==FORMAT||!G(d.zaehler,0,2147483647)||!Array.isArray(d.st)||d.st.length>MAX_STUECKE||!Array.isArray(d.stapel)||d.stapel.length>MAX_STAPEL)return null;var g=neu(),i;g.zaehler=d.zaehler;
 for(i=0;i<d.st.length;i++){var e=d.st[i];if(!Array.isArray(e)||e.length!==7||!G(e[0],0,WX-1)||!G(e[1],0,WY-2)||!G(e[2],0,3)||!G(e[3],SMIN,SMAX)||!G(e[4],SMIN,SMAX)||Math.abs(e[4]-e[3])>1||!G(e[5],0,1)||!G(e[6],0,1e6))return null;
  var k=fk(e[0],e[1]);if(g.st.has(k))return null;g.st.set(k,{x:e[0],y:e[1],dir:e[2],h0:e[3],h1:e[4],mat:e[5],preis:e[6]});merk(g,e[0],e[1])}
 for(i=0;i<d.stapel.length;i++){var s=d.stapel[i];if(!Array.isArray(s)||s.length!==2||!G(s[0],0,WX-1)||!G(s[1],0,WY-1)||!g.st.has(fk(s[0],s[1])))return null;g.stapel.push(fk(s[0],s[1]))}
 return g}

var BR={bild:bild,ARTEN:ARTEN,befehl:befehl,pruefen:pruefen,anfang:anfang,auf:auf,info:info,durch:durch,eckeGesperrt:eckeGesperrt,geaendert:geaendert,abdruck:abdruck,stand:stand,ausStand:ausStand,
 neu:neu,startHoehe:startHoehe,MAXH:MAXH,DURCH:DURCH,MAX_STUECKE:MAX_STUECKE,MAX_STAPEL:MAX_STAPEL,PREIS:PREIS,PREIS_20:PREIS_20,DX:DX,DY:DY,
 phaseB:function(v){if(v!=null)PHASE_B=!!v;return PHASE_B},an:function(v){if(v!=null)AN=!!v;return AN}};
if(typeof module!=='undefined'&&module.exports)module.exports=BR;else root.AT3BRU=BR;
})(typeof self!=='undefined'?self:this);
