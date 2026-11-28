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
(function(root){
'use strict';
function BAU(){return root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null)}
var ST=64, FELDER=ST*ST, SX=9600, SY=4800, WX=ST*SX, WY=ST*SY, MEER=2048, LS=6, STUFE=64;
var MAX_ECKEN=1024, MAX_SEITE=64, SMIN=-24, SMAX=480, PREIS=1, MAX_MELD=64, FORMAT=1, OB=255;   // Stufen −24 … 480 um den Meeresspiegel, 255 = Biom unverändert
var AN=!(typeof location!=='undefined'&&/[?&]n11a=0/.test(location.search||''));   // Notausschalter ?n11a=0: Befehl wird abgelehnt, gespeicherte Änderungen werden nicht angewendet
function wasser(b){return b<2||b===10||b===11}
function um(X){return X<0?X+WX:X>=WX?X-WX:X}
function sk(X,Y){return(X>>6)*8192+(Y>>6)}
function qi(X,Y){return((Y&63)<<6)|(X&63)}
function stufe(h){return(h-MEER)>>LS}                     // ohne Untergrenze (Meeresgrund negativ)
function neu(){return{st:new Map(),neu:new Set(),zaehler:0,meld:[]}}
function leerStk(){var s={H:new Uint16Array(FELDER),B:new Uint8Array(FELDER)};s.B.fill(OB);return s}
function sicht(z,k){var p=z.wg&&z.wg.ans?z.wg.stuecke.get(k):null;if(!p)return null;
 return p._g||(p._g={H:new Uint16Array(p.buffer,p.byteOffset,FELDER),B:new Uint8Array(p.buffer,p.byteOffset+FELDER*2,FELDER),W:new Uint8Array(p.buffer,p.byteOffset+FELDER*3,FELDER)})}
function melden(g,nr,grund,mehr){var m=mehr||{};m.nr=nr;m.ok=grund?0:1;m.grund=grund||'';if(g.meld.length>=MAX_MELD)g.meld.shift();g.meld.push(m);return grund||null}

// Ecke gesperrt? Sie gehört zu den Feldern X−1..X, Y−1..Y. Gebautes (Feld oder Weg) oder eine Weltstraße auf einem davon sperrt. Fehlt ein Stück: gesperrt.
function gesperrt(z,X,Y){var B=BAU();for(var k=0;k<4;k++){var x=um(X-(k&1)),y=Y-(k>>1);if(y<0)continue;
 if(z.bau&&B&&(B.feld(z,x,y)||B.weg(z,x,y)))return true;var s=sicht(z,sk(x,y));if(!s||s.W[qi(x,y)])return true}return false}

// Plan: ändert nichts. Gibt {fehler} oder {L:[X,Y,neueStufe,alteStufe,…], kosten} zurück.
function planen(z,w){if(!z.wg||!z.wg.ans)return{fehler:'no_world'};if(w.y+w.h>WY)return{fehler:'edge'};
 var n=w.w*w.h,S=new Int32Array(n),frei=new Uint8Array(n),i,j,X,Y,s,c,nf=0;
 for(j=0;j<w.h;j++)for(i=0;i<w.w;i++){X=um(w.x+i);Y=w.y+j;s=sicht(z,sk(X,Y));if(!s)return{fehler:'too_far'};c=j*w.w+i;S[c]=stufe(s.H[qi(X,Y)]);if(!gesperrt(z,X,Y)){frei[c]=1;nf++}}
 if(!nf)return{fehler:'occupied'};
 var L=[],kosten=0,ziel,mn=1e9,mx=-1e9;
 for(c=0;c<n;c++)if(frei[c]){if(S[c]<mn)mn=S[c];if(S[c]>mx)mx=S[c]}
 for(j=0;j<w.h;j++)for(i=0;i<w.w;i++){c=j*w.w+i;if(!frei[c])continue;
  if(w.was===0){if(S[c]!==mn)continue;ziel=mn+1;if(ziel>SMAX)return{fehler:'too_high'}}
  else if(w.was===1){if(S[c]!==mx)continue;ziel=mx-1;if(ziel<SMIN)return{fehler:'too_low'}}
  else{var t=0,m=0;for(var dj=-1;dj<=1;dj++)for(var di=-1;di<=1;di++){var a=i+di,b=j+dj,v;
    if(a>=0&&a<w.w&&b>=0&&b<w.h)v=S[b*w.w+a];else{var x2=um(w.x+a),y2=w.y+b;if(y2<0||y2>=WY)continue;var s2=sicht(z,sk(x2,y2));if(!s2)continue;v=stufe(s2.H[qi(x2,y2)])}
    t+=v;m++}
   ziel=Math.floor((2*t+m)/(2*m));if(ziel===S[c])continue}   // gerundeter Mittelwert (halbe Stufe aufrunden), nur ganze Zahlen
  L.push(um(w.x+i),w.y+j,ziel,S[c]);kosten+=Math.abs(ziel-S[c])*PREIS}
 if(!L.length)return{fehler:'nothing'};return{L:L,kosten:kosten}}

// Feld X,Y nach einer Höhenänderung: Wasser/Land neu bestimmen. Gibt das neue Biom zurück (oder das alte).
function biomNeu(z,X,Y,h,b0){if(h<MEER)return wasser(b0)?b0:11;if(!wasser(b0))return b0;
 var Z=new Uint8Array(32),best=2,bn=0;for(var k=0;k<9;k++){if(k===4)continue;var x=um(X+k%3-1),y=Y+((k/3)|0)-1;if(y<0||y>=WY)continue;var s=sicht(z,sk(x,y));if(!s)continue;var b=s.B[qi(x,y)];
  if(wasser(b))continue;if(++Z[b]>bn||(Z[b]===bn&&b<best)){bn=Z[b];best=b}}return best}

// Plan ausführen: Kartenstücke des Weltkerns direkt ändern und die Änderung dünn merken.
function ausfuehren(z,P){var g=z.gel,L=P.L,bw=z.bau&&z.bau.wt;
 for(var i=0;i<L.length;i+=4){var X=L[i],Y=L[i+1],k=sk(X,Y),q=qi(X,Y),s=sicht(z,k),h=s.H[q]+(L[i+2]-L[i+3])*STUFE,b=biomNeu(z,X,Y,h,s.B[q]);
  s.H[q]=h;s.B[q]=b;var o=g.st.get(k);if(!o){o=leerStk();g.st.set(k,o)}o.H[q]=h;o.B[q]=b;g.neu.add(k);
  if(bw){bw.set(k,z.tick);bw.set(sk(um(X-1),Y),z.tick);if(Y>0){bw.set(sk(X,Y-1),z.tick);bw.set(sk(um(X-1),Y-1),z.tick)}}}   // Wegversion: laufende Wegsuchen über diese Stücke gelten als veraltet
 g.zaehler++}

// ── Befehl ──
function G(v,min,max){return typeof v==='number'&&v===Math.floor(v)&&v>=min&&v<=max}
var ARTEN={gelAendern:function(w){return !!w&&typeof w==='object'&&G(w.x,0,WX-1)&&G(w.y,0,WY-1)&&G(w.w,1,MAX_SEITE)&&G(w.h,1,MAX_SEITE)&&w.w*w.h<=MAX_ECKEN&&(w.was===0||w.was===1||w.was===2)}};
function befehl(z,art,w,nr){if(!z.gel)z.gel=neu();var g=z.gel;if(!AN)return melden(g,nr,'off');
 var P=planen(z,w);if(P.fehler)return melden(g,nr,P.fehler,{x:w.x,y:w.y});
 if(!z.bau)z.bau=BAU().neu();if(z.bau.gold<P.kosten)return melden(g,nr,'gold',{kosten:P.kosten});
 z.bau.gold-=P.kosten;z.bau.zaehler++;ausfuehren(z,P);return melden(g,nr,null,{n:P.L.length/4,kosten:P.kosten})}
// Vorschau (ändert nichts): Ecken, die sich ändern würden, und Kosten.
// N11a2: hs = Stufe jeder Ecke des Rechtecks (Zeilen; null, wo das Stück fehlt), damit das Werkzeug die Auswahl auf der echten Höhe zeichnet.
function pruefen(z,w){if(!ARTEN.gelAendern(w))return{ok:false,grund:'invalid'};var P=planen(z,w),hs=hoehen(z,w);if(P.fehler)return{ok:false,grund:P.fehler,hs:hs};
 return{ok:true,kosten:P.kosten,ecken:P.L.slice(),gold:z.bau?z.bau.gold:BAU().START_GOLD,hs:hs}}
function hoehen(z,w){if(!z.wg||!z.wg.ans)return null;var L=new Array(w.w*w.h);for(var j=0;j<w.h;j++)for(var i=0;i<w.w;i++)L[j*w.w+i]=w.y+j<WY?hoehe(z,w.x+i,w.y+j):null;return L}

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
function abdruck(g,f){f(g.zaehler);schluessel(g.st).forEach(function(k){var o=g.st.get(k);f(k);for(var q=0;q<FELDER;q++)if(o.H[q]||o.B[q]!==OB){f(q);f(o.H[q]|(o.B[q]<<16))}})}
function stand(g){return{format:FORMAT,zaehler:g.zaehler,st:schluessel(g.st).map(function(k){var o=g.st.get(k),L=[];for(var q=0;q<FELDER;q++)if(o.H[q]||o.B[q]!==OB)L.push(q,o.H[q],o.B[q]);return[k,L]})}}
function ausStand(d){if(!d||d.format!==FORMAT||!G(d.zaehler,0,2147483647)||!Array.isArray(d.st))return null;var g=neu();g.zaehler=d.zaehler;
 for(var i=0;i<d.st.length;i++){var e=d.st[i];if(!Array.isArray(e)||e.length!==2||!G(e[0],0,SX*8192)||((e[0]/8192)|0)>=SX||e[0]%8192>=SY||g.st.has(e[0])||!Array.isArray(e[1])||!e[1].length||e[1].length%3)return null;
  var o=leerStk(),L=e[1];for(var j=0;j<L.length;j+=3){if(!G(L[j],0,FELDER-1)||!G(L[j+1],0,65535)||!G(L[j+2],0,255))return null;o.H[L[j]]=L[j+1];o.B[L[j]]=L[j+2]}
  g.st.set(e[0],o);g.neu.add(e[0])}
 return g}
// Höhenstufe einer Ecke (Tests, Vorschau); null, wenn das Stück nicht da ist.
function hoehe(z,X,Y){var s=sicht(z,sk(um(X),Y));return s?stufe(s.H[qi(um(X),Y)]):null}
function bytes(g){return g?g.st.size*FELDER*3:0}

var GM={ARTEN:ARTEN,befehl:befehl,pruefen:pruefen,aufStueck:aufStueck,stueck:stueck,ausPack:ausPack,geaendert:geaendert,abdruck:abdruck,stand:stand,ausStand:ausStand,
 hoehe:hoehe,bytes:bytes,neu:neu,PACK:PACK,PREIS:PREIS,MAX_ECKEN:MAX_ECKEN,SMIN:SMIN,SMAX:SMAX,an:function(v){if(v!=null)AN=!!v;return AN}};
if(typeof module!=='undefined'&&module.exports)module.exports=GM;else root.AT3GELM=GM;
})(typeof self!=='undefined'?self:this);
