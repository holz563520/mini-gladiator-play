// WAS DIE DATEI TUT: N11b4b Brücken in First Person und Figuren auf dem Deck (Arena Theory 3.0): gemeinsame Rechnung für Bildkern (Ausschnitt), First Person (Zeichnen, Laufen) und Karte (Figurenhöhe).
// Daten wie bruebild.js (keine zweite Wahrheit): je Kartenstück Int16Array, je Stück 4 Zahlen: Feld im Stück (y·64+x), dir | mat<<2 | Geländer<<4 (Bit je Seite 0 +x, 1 +y, 2 −x, 3 −y) | 256 Anfang, h0, h1 (Höhenstufen).
// 1) ausschnitt(hole, ox, oy, WX, WY, N): Brückenstücke im First-Person-Ausschnitt (N × N Felder) als w.bru = {h0, h1, fl} (fl 0 = kein Stück, sonst Rohwert | 512).
// 2) deckH / unterH / pfeiler / gelaender: Höhen im Feld (Deck eben oder geneigt entlang der Achse, Höhenstufe = 4 Geschosse wie fpausschnitt.js), Pfeiler wie bruebild.js an den Ecken 18 % eingerückt.
// 3) schritt(...): Laufen in First Person mit zweiter Ebene (cam.e 1 = oben). Regeln wie wegsuche.js (N11b4a): oben Kante an Kante ohne Geländer bei gleicher Höhe, vorn/hinten
//    auf den Boden, wo das Deck aufliegt; darunter durch ab 2 freien Stufen, Pfeiler sperren; sonst kein Zutritt (Geländer, zu niedrig).
// 4) Karte: kartei() hält eine Kopie der Brückenstücke im Hauptkern (klein, nur Stücke), ebeneFeld() führt je Figur oben/unten von Feld zu Feld nach denselben Regeln mit,
//    stufeBei() gibt die Deckhöhe für die Zeichenhöhe der Figur.
// Kosten: Ausschnitt nur die Stücke der berührten Kartenstücke; je Strahlschritt ein Feldzugriff; je Figur nur beim Feldwechsel eine Suche. Unabhängig von der Weltgröße (Regel 14).
// Notausschalter ?n11b4b=0: First Person und Karte wie vorher (keine Brücken in First Person, Figuren am Boden).
// N11b5b: Flussbrücken der Städte kommen mit Bit STADT (1024) in die Kartei der Karte (bildkern.js „ortNeu“ Feld sbru); auf ihnen gehen Figuren immer oben (die Zellen sind Gasse, Wegsuche wie vorher).
// Zahlen (Dicke, Geländerhöhe, Toleranz) sind Vorschläge (Regel 11).
(function(root){
'use strict';
var STADT=1024, STF=4, WL=.8, DICK=.8, GEL=.45, RM=.12, PF_IN=.09, PF_R=.09, DURCH=2, TOL=4.2, KANT=.6;
var AN=!(root.location&&/[?&]n11b4b=0/.test(root.location.search||''));
var EIN=[[0,3],[0,1],[1,2],[3,2]], ECKE=[[0,0],[1,0],[1,1],[0,1]], DX=[1,0,-1,0], DY=[0,1,0,-1];

// ── 1) Ausschnitt ──
function ausschnitt(hole,ox,oy,WX,WY,N){if(!AN||!hole)return null;var n=0,h0=null,h1=null,fl=null,cx,cy,SX=WX>>6;
 for(cy=oy>>6;cy<=(oy+N-1)>>6;cy++){if(cy<0||cy>=(WY>>6))continue;
  for(var c=0;c<=((N+63)>>6)+1;c++){cx=((ox>>6)+c)%SX;var a=hole(cx,cy);if(!a)continue;
   for(var k=0;k+3<a.length;k+=4){var q=a[k],X=cx*64+(q&63),Y=cy*64+(q>>6),i=((X-ox)%WX+WX)%WX,j=Y-oy;if(i>=N||j<0||j>=N)continue;
    if(!fl){h0=new Int16Array(N*N);h1=new Int16Array(N*N);fl=new Uint16Array(N*N)}var e=j*N+i;if(fl[e])continue;fl[e]=(a[k+1]&511)|512;h0[e]=a[k+2];h1[e]=a[k+3];n++}}}
 return n?{h0:h0,h1:h1,fl:fl,n:n,N:N}:null}

// ── 2) Höhen im Feld (u, v: Lage im Feld 0..1) ──
function lage(dir,u,v){return dir===0?u:dir===1?v:dir===2?1-u:1-v}
function stufeIn(h0,h1,dir,u,v){return h0+(h1-h0)*lage(dir,u,v)}
function fp(s){return s*STF+WL}
function deckH(B,e,u,v){var f=B.fl[e];return f?fp(stufeIn(B.h0[e],B.h1[e],f&3,u,v)):NaN}
function unterH(B,e){return fp(Math.min(B.h0[e],B.h1[e]))-DICK}
// Pfeiler im Punkt (u, v)? → Höhe der Deckunterseite dort, sonst NaN. Pfeiler an jeder Ecke, am Eingang nur beim Anfang (wie bruebild.js).
function pfeiler(B,e,u,v){var f=B.fl[e];if(!f)return NaN;var dir=f&3,an=f&256;
 for(var c=0;c<4;c++){var ein=EIN[dir][0]===c||EIN[dir][1]===c;if(ein&&!an)continue;var px=ECKE[c][0]?1-PF_IN:PF_IN,py=ECKE[c][1]?1-PF_IN:PF_IN;
  if(Math.abs(u-px)<PF_R&&Math.abs(v-py)<PF_R)return fp(ein?B.h0[e]:B.h1[e])-DICK}
 return NaN}
// Geländer im Punkt? → Seite (0–3) oder −1
function gelaender(B,e,u,v){var g=(B.fl[e]>>4)&15;if(!g)return -1;
 if(g&1&&u>1-RM)return 0;if(g&2&&v>1-RM)return 1;if(g&4&&u<RM)return 2;if(g&8&&v<RM)return 3;return -1}
// Deckhöhe (Stufen) an der Kante s des Stücks (Mitte der Kante)
function kantenStufe(h0,h1,dir,s){var u=s===0?1:s===2?0:.5,v=s===1?1:s===3?0:.5;return stufeIn(h0,h1,dir,u,v)}
function vornHinten(dir,s){return(s&1)===(dir&1)}

// ── 3) Laufen in First Person: ein Schritt nur in x oder nur in y (fpwelt.bewegen). boden(x, y) → Bodenhöhe. Gibt null (Brücke nicht beteiligt) oder {ok, e}. ──
function schritt(B,boden,x0,y0,e0,x1,y1){if(!B)return null;var N=B.N,f0x=Math.floor(x0),f0y=Math.floor(y0),f1x=Math.floor(x1),f1y=Math.floor(y1);
 if(f1x<0||f1y<0||f1x>=N||f1y>=N)return null;var a=f0x>=0&&f0y>=0&&f0x<N&&f0y<N?f0y*N+f0x:-1,b=f1y*N+f1x,da=a>=0&&B.fl[a],db=!!B.fl[b];
 if(!da)e0=0;if(!da&&!db)return null;
 var u1=x1-f1x,v1=y1-f1y,s=f1x>f0x?0:f1x<f0x?2:f1y>f0y?1:f1y<f0y?3:-1;
 if(e0){var dA=B.fl[a]&3;
  if(s<0)return{ok:gelaender(B,a,u1,v1)<0||gelaender(B,a,x0-f0x,y0-f0y)>=0,e:1};       // im Feld: nicht ins Geländer laufen
  if((B.fl[a]>>(4+s))&1)return{ok:false,e:1};                                           // Geländer
  if(db){var dB=B.fl[b]&3,ka=kantenStufe(B.h0[a],B.h1[a],dA,s),kb=kantenStufe(B.h0[b],B.h1[b],dB,(s+2)&3);if(Math.abs(ka-kb)<.5)return{ok:true,e:1}}
  if(vornHinten(dA,s)){var g=boden(x1,y1),d=deckH(B,a,x0-f0x,y0-f0y);if(Math.abs(g-d)<=TOL&&!db)return{ok:true,e:0}}   // Abgang, wo das Deck aufliegt
  return{ok:false,e:1}}
 if(!db)return{ok:true,e:0};
 var dBd=B.fl[b]&3,gb=boden(x1,y1);
 if(s>=0&&vornHinten(dBd,(s+2)&3)&&Math.abs(deckH(B,b,u1,v1)-gb)<=TOL)return{ok:true,e:1};   // Aufgang vorn/hinten
 if(unterH(B,b)+DICK-gb>=DURCH*STF-KANT&&isNaN(pfeiler(B,b,u1,v1)))return{ok:true,e:0};   // darunter durch, Pfeiler sperren
 return{ok:false,e:0}}
// Start: im Feld unter einem niedrigen Deck steht man oben (wie wegsuche.js a.e0)
function start(B,boden,x,y){if(!B)return 0;var fx=Math.floor(x),fy=Math.floor(y);if(fx<0||fy<0||fx>=B.N||fy>=B.N)return 0;var e=fy*B.N+fx;if(!B.fl[e])return 0;
 return unterH(B,e)+DICK-boden(x,y)<DURCH*STF-KANT?1:0}
function hoehe(B,boden,x,y,e){if(e&&B){var fx=Math.floor(x),fy=Math.floor(y),q=fy*B.N+fx;if(fx>=0&&fy>=0&&fx<B.N&&fy<B.N&&B.fl[q])return deckH(B,q,x-fx,y-fy)}return boden(x,y)}

// ── 4) Karte (Hauptkern): Kopie der Stücke, Ebene je Figur ──
function kartei(){var M=new Map();
 return{M:M,setze:function(k,a){if(!a){M.delete(k);return}var ix=new Map();for(var i=0;i+3<a.length;i+=4)ix.set(a[i],i);M.set(k,{a:a,ix:ix})},leer:function(){M.clear()},
  stueck:function(X,Y){var s=M.get((X>>6)*8192+(Y>>6));if(!s)return null;var i=s.ix.get(((Y&63)<<6)|(X&63));if(i==null)return null;var a=s.a;return{fl:a[i+1],h0:a[i+2],h1:a[i+3]}}}}
// Feldwechsel einer Figur von (xa, ya, oben) nach (xb, yb). gs(X, Y) → Bodenstufe. Gibt 1 (oben) oder 0.
function ebeneFeld(K,gs,xa,ya,ob,xb,yb){if(!AN||!K||!K.M.size)return 0;var p=K.stueck(xb,yb);if(!p)return 0;if(p.fl&STADT)return 1;   // N11b5b: Stadtbrücke, ihre Felder sind Gasse, ein Darunter gibt es dort nicht
 var g=gs(xb,yb);if(g==null)g=0;if(Math.min(p.h0,p.h1)-g<DURCH)return 1;                       // zu niedrig zum Durchgehen: nur oben
 var dx=xb-xa,dy=yb-ya;if(Math.abs(dx)+Math.abs(dy)!==1)return ob&&xa===xb&&ya===yb?1:0;
 var s=dx>0?0:dx<0?2:dy>0?1:3,dir=p.fl&3,q=K.stueck(xa,ya);
 if(ob&&q&&!((q.fl>>(4+s))&1)&&Math.abs(kantenStufe(q.h0,q.h1,q.fl&3,s)-kantenStufe(p.h0,p.h1,dir,(s+2)&3))<.5)return 1;
 if(vornHinten(dir,(s+2)&3)&&kantenStufe(p.h0,p.h1,dir,(s+2)&3)-g<=1)return 1;                  // Aufgang, wo das Deck aufliegt
 return 0}
function stufeBei(K,x,y){var X=Math.floor(x),Y=Math.floor(y),p=K&&K.stueck(X,Y);return p?stufeIn(p.h0,p.h1,p.fl&3,x-X,y-Y):null}

var BF={STF:STF,WL:WL,DICK:DICK,GEL:GEL,RM:RM,DURCH:DURCH,TOL:TOL,ausschnitt:ausschnitt,deckH:deckH,unterH:unterH,pfeiler:pfeiler,gelaender:gelaender,schritt:schritt,start:start,hoehe:hoehe,
 STADT:STADT,kartei:kartei,ebeneFeld:ebeneFeld,stufeBei:stufeBei,kantenStufe:kantenStufe,an:function(v){if(v!=null)AN=!!v;return AN}};
if(typeof module!=='undefined'&&module.exports)module.exports=BF;else root.AT3BRFP=BF;
})(typeof self!=='undefined'?self:this);
