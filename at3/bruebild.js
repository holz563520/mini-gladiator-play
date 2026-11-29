// WAS DIE DATEI TUT: Brücken der Kartenansicht von Arena Theory 3.0 (Schritt N11b3a): zeichnet die Brückenstücke des Weltkerns (bruecke.js, keine zweite Wahrheit) ins Bodenbild:
// Deck, Geländer an den freien Seiten, Pfeiler an jeder Ecke bis zum Boden, alles aus vorgezeichneten Bildern der Kartei (AT3-64): bruecke-holz-/bruecke-stein- deck (+ Variante -a),
// gelaender, pfeiler. Schräge Stücke: das ebene Deck- und Geländerbild wird einmal beim Vorbereiten spaltenweise um eine Höhenstufe geschert (je Achse eben, steigt, fällt;
// die zweite Achse ist das gespiegelte Bild), Pfeiler einmal je Länge 1–9 Stufen gestapelt (Stück + Fuß). Je Bild danach nur noch Kopieren (Regel 20).
// Reihenfolge im Feld mit Natur und Bau (baubild.js o 0–2, Natur 1): Pfeiler 4, Deck 5, hinteres Geländer 6, vorderes 7.
// Daten je Kartenstück (vom Weltkern über den Hauptkern, Nachricht „bau“ Feld bru): Int16Array, je Stück 4 Zahlen: Feld im Stück (y·64+x), dir | mat<<2 | Geländer<<4 (Bit je Seite
// 0 +x, 1 +y, 2 −x, 3 −y) | 256 Anfang (kein Stück schließt hinten an: Pfeiler auch an den Eingangsecken, sonst stehen dort die des Vorgängers), Deckhöhe am Eingang h0, am Ausgang h1 (Höhenstufen wie gelaendemodus.js).
// Kerne: läuft im Bildkern (Hintergrundkern), nie auf dem Hauptkern (Regel 13). Kosten je Bild nur für die Stücke im Bild (höchstens 4 Pfeiler, 1 Deck, 2 Geländer je Stück),
// unabhängig von Ort und Weltgröße (Regel 14). Fehlt ein Bild in der Kartei, steht ein graues Ersatzbild (Regel 20).
// Wiederverwendet: Verkleinern und Spiegeln aus baubild.js, Ecken- und Richtungstabellen aus bruecke.js (2.0 welt-bruecke.js), Feldmaß und Eckhöhen (ECK) aus bodenbild.js.
// Notausschalter ?n11b3=0: keine Brücken im Bild (im Weltkern bleiben sie, wie N11b2).
(function(root){
'use strict';
var ARTEN=['bruecke-holz-deck','bruecke-holz-deck-a','bruecke-holz-gelaender','bruecke-holz-pfeiler','bruecke-stein-deck','bruecke-stein-deck-a','bruecke-stein-gelaender','bruecke-stein-pfeiler'];
var AN=!(typeof location!=='undefined'&&/[?&]n11b3=0/.test(location.search||''));
var ECKE=[[0,0],[1,0],[1,1],[0,1]], EIN=[[0,3],[0,1],[1,2],[3,2]], MAXP=9, EINZUG=.82, VAR_A=7;   // Pfeiler 18 % zur Feldmitte eingerückt; Variante -a etwa jedes 7. Feld (Vorschläge)
function BB(){return root.AT3BAUBILD||(typeof module!=='undefined'&&module.exports?require('./baubild.js'):null)}
function mix(a){a=Math.imul(a^(a>>>16),0x45d9f3b);a=Math.imul(a^(a>>>16),0x45d9f3b);return(a^(a>>>16))>>>0}

// ── Ersatzbilder (grau), wenn die Kartei ein Bild nicht liefert ──
function ersatz(k,grau,dunkel){var w,h,px,x,y;
 if(k===0||k===1){w=64;h=36;px=new Uint8Array(w*h).fill(255);for(y=0;y<h;y++)for(x=0;x<w;x++){var dx=Math.abs(x+.5-32)/2,dy=y+.5;if(dx+Math.abs(dy-16)<=16)px[y*w+x]=dx+Math.abs(dy-16)>15?dunkel:grau;else if(dy>16&&dy<=16+(16-dx)+4&&dy>16+(16-dx))px[y*w+x]=dunkel}return{w:w,h:h,ax:32,ay:16,px:px}}
 if(k===2){w=32;h=26;px=new Uint8Array(w*h).fill(255);for(x=0;x<w;x++){var b=h-1-(x>>1);px[(b-9)*w+x]=grau;if(x%15<2)for(y=b-9;y<=b;y++)px[y*w+x]=dunkel}return{w:w,h:h,ax:0,ay:h-1,px:px}}
 w=7;h=16;px=new Uint8Array(w*h).fill(grau);for(y=0;y<h;y++){px[y*w]=dunkel;px[y*w+6]=dunkel}return{w:w,h:h,ax:3,ay:h-1,px:px}}

// ── Formen einmal vorbereiten (Stufe 1×), danach je Zoomstufe verkleinern ──
// Deck scheren: Paar 1 = Ecken 1,2 eine Stufe höher (steigt nach +x), 2 = Ecken 0,3 höher (fällt nach +x). Fläche spaltenweise rückwärts abgebildet (keine Löcher),
// Stirnseiten wandern mit der Unterkante ihrer Spalte.
function deckSchief(s,paar){var W=s.w,H=s.h+8,px=new Uint8Array(W*H).fill(255),top=s.ay-16;
 function L(x,y){var dx=x+.5-s.ax,dy=y+.5-top,u=dx/64+dy/32;u=u<0?0:u>1?1:u;return paar===1?8*u:8*(1-u)}
 for(var x=0;x<W;x++){var yb=Math.floor(top+32-Math.abs(x+.5-s.ax)/2-.5),lb=Math.round(L(x,yb));
  for(var y=yb+1;y<s.h;y++){var c=s.px[y*W+x];if(c!==255){var y2=y+8-lb;if(y2>=0&&y2<H)px[y2*W+x]=c}}
  var a=L(x,0),b=L(x,1)-a;
  for(var y3=0;y3<H;y3++){var sy=Math.round((y3+.5-8+a)/(1-b)-.5);if(sy<0||sy>yb)continue;var c2=s.px[sy*W+x];if(c2!==255)px[y3*W+x]=c2}}
 return{w:W,h:H,ax:s.ax,ay:s.ay+8,px:px}}
// Geländer scheren: d = Höhe rechtes Ende − linkes Ende (−1, 0, 1), die Pfosten bleiben senkrecht.
function gelSchief(s,d){if(!d)return s;var W=s.w,H=s.h+8,px=new Uint8Array(W*H).fill(255),o0=d>0?8:0;
 for(var x=0;x<W;x++){var off=Math.round(d*8*(x+.5)/W);for(var y=0;y<s.h;y++){var c=s.px[y*W+x];if(c!==255){var y2=y-off+o0;if(y2>=0&&y2<H)px[y2*W+x]=c}}}
 return{w:W,h:H,ax:s.ax,ay:s.ay+o0,px:px}}
// Pfeiler n Stufen lang: oben (n−1) Stücke, unten der Fuß (Bildhälften des Kartei-Bilds), Anker am Fuß.
function pfeiler(s,n){var W=s.w,seg=Math.max(1,s.h>>1),H=n*8,px=new Uint8Array(W*H).fill(255);
 for(var y=0;y<H;y++){var vonU=H-1-y,sy=vonU<8?s.h-1-vonU:(seg-1)-((vonU-8)%seg);if(sy<0)sy=0;for(var x=0;x<W;x++)px[y*W+x]=s.px[sy*W+x]}
 return{w:W,h:H,ax:s.ax,ay:H-1,px:px}}
// Gespiegeltes Deck (Achse y): die Stirnseiten tauschen beim Spiegeln die Seite. Darum vorher am ebenen Bild links eine Stufe dunkler, rechts eine heller (du/he der Palette):
// nach dem Spiegeln kommt das Licht wieder von links oben (Regel 14).
function licht(s,dunk,hell){if(!dunk||!hell)return s;var px=s.px.slice(),top=s.ay-16;
 for(var x=0;x<s.w;x++){var yb=Math.floor(top+32-Math.abs(x+.5-s.ax)/2-.5);for(var y=yb+1;y<s.h;y++){var c=px[y*s.w+x];if(c!==255)px[y*s.w+x]=x<s.ax?dunk[c]:hell[c]}}
 return{w:s.w,h:s.h,ax:s.ax,ay:s.ay,px:px}}
function stufen(s,M){var L=[];for(var lod=0;lod<4;lod++)L.push(M.klein(s,1<<lod));return L}
// liste: rohe Bilder in der Reihenfolge ARTEN (null = fehlt). Ergebnis: je Material {deck:[var][achse][form][lod], gel:[spiegel][d+1][lod], pf:[n][lod]}
function vorbereiten(liste,grau,dunkel,he,du){var M=BB(),R=[];
 for(var mat=0;mat<2;mat++){var o=mat*4,ers=[];function roh(k){var s=liste&&liste[o+k];if(!s){ers.push(ARTEN[o+k]);s=ersatz(k,grau,dunkel)}return s}
  var D=[roh(0),roh(1)],G=roh(2),P=roh(3),m={deck:[],gel:[[],[]],pf:[],ids:ARTEN.slice(o,o+4),ersatz:ers};
  D.forEach(function(s){var s2=licht(s,du,he),ax=[s,deckSchief(s,1),deckSchief(s,2)],ay=[s2,deckSchief(s2,1),deckSchief(s2,2)];
   m.deck.push([ax.map(function(f){return stufen(f,M)}),ay.map(function(f){return stufen(M.spiegel(f),M)})])});
  for(var d=-1;d<=1;d++){var g=gelSchief(G,d);m.gel[0].push(stufen(g,M));m.gel[1].push(stufen(M.spiegel(g),M))}
  for(var n=0;n<=MAXP;n++)m.pf.push(n?stufen(pfeiler(P,n),M):null);
  R.push(m)}
 return R}

// ── Bauteile eines Bodenbilds sammeln (wie baubild.sammeln). hole(cx,cy) → Int16Array der Brückenstücke oder null. Gibt die Zahl der Einträge. ──
function sammeln(hole,B,x0,y0,n,lod,ECK,aus){if(!AN||!B)return 0;var a=hole(x0>>6,y0>>6);if(!a)return 0;
 var m=n+1,hw=32>>lod,hh=16>>lod,st=8>>lod,bx=x0&63,by=y0&63,z=0,hc=[0,0,0,0];
 for(var k=0;k+3<a.length;k+=4){var q=a[k],i=(q&63)-bx,j=(q>>6)-by;if(i<0||j<0||i>=n||j>=n)continue;
  var fl=a[k+1],dir=fl&3,mat=(fl>>2)&1,gel=(fl>>4)&15,h0=a[k+2],h1=a[k+3],T=B[mat],X=x0+i,Y=y0+j,c,hb;
  for(c=0;c<4;c++)hc[c]=EIN[dir].indexOf(c)>=0?h0:h1;hb=Math.min(h0,h1);
  var achse=dir&1,form=0;if(h0!==h1){var r1=hc[1]>hb,r2=hc[2]>hb,r3=hc[3]>hb;form=achse?(r3&&r2?1:2):(r1&&r2?1:2)}
  var v=mix(Math.imul(X,73856093)^Math.imul(Y,19349663))%VAR_A===0?1:0,cx=(i-j)*hw,cy=(i+j+1)*hh;
  for(c=0;c<4;c++){if(!(fl&256)&&EIN[dir].indexOf(c)>=0)continue;var e=(j+ECKE[c][1])*m+i+ECKE[c][0],g=ECK[e],len=hc[c]-g;if(len<=0)continue;if(len>MAXP)len=MAXP;
   var ex=(ECKE[c][0]-ECKE[c][1])*hw,ey=(ECKE[c][0]+ECKE[c][1]-1)*hh;
   aus.push({tief:i+j,i:i,o:4,sp:T.pf[len][lod],x:cx+Math.round(ex*EINZUG),y:cy+Math.round(ey*EINZUG)-g*st,m:0,id:T.ids[3],ersatz:T.ersatz.indexOf(T.ids[3])>=0});z++}
  aus.push({tief:i+j,i:i,o:5,sp:T.deck[v][achse][form][lod],x:cx,y:cy-hb*st,m:0,id:T.ids[v],ersatz:T.ersatz.indexOf(T.ids[v])>=0,bru:1});z++;
  var gid=T.ids[2],ge=T.ersatz.indexOf(gid)>=0;
  // Seite → Kante: 0 SE (Bild an Ecke 2, steigt nach rechts zu Ecke 1), 1 SW (gespiegelt an Ecke 2, links Ecke 3), 2 NW (an Ecke 3, rechts Ecke 0), 3 NE (gespiegelt an Ecke 1, links Ecke 0)
  if(gel&8)aus.push({tief:i+j,i:i,o:6,sp:T.gel[1][hc[0]-hc[1]+1][lod],x:cx+hw,y:cy-hc[1]*st,m:0,id:gid,ersatz:ge});
  if(gel&4)aus.push({tief:i+j,i:i,o:6,sp:T.gel[0][hc[0]-hc[3]+1][lod],x:cx-hw,y:cy-hc[3]*st,m:0,id:gid,ersatz:ge});
  if(gel&1)aus.push({tief:i+j,i:i,o:7,sp:T.gel[0][hc[1]-hc[2]+1][lod],x:cx,y:cy+hh-hc[2]*st,m:0,id:gid,ersatz:ge});
  if(gel&2)aus.push({tief:i+j,i:i,o:7,sp:T.gel[1][hc[3]-hc[2]+1][lod],x:cx,y:cy+hh-hc[2]*st,m:0,id:gid,ersatz:ge});
  z+=((gel&1)+((gel>>1)&1)+((gel>>2)&1)+((gel>>3)&1))}
 return z}

var BRB={ARTEN:ARTEN,vorbereiten:vorbereiten,sammeln:sammeln,deckSchief:deckSchief,gelSchief:gelSchief,pfeiler:pfeiler,MAXP:MAXP,an:function(v){if(v!=null)AN=!!v;return AN}};
if(typeof module!=='undefined'&&module.exports)module.exports=BRB;else root.AT3BRUBILD=BRB;
})(typeof self!=='undefined'?self:this);
