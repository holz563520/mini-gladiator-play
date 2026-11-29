// WAS DIE DATEI TUT: Besucher-Lasttest für den AT3-Master-Editor (Rückmeldung Thomas zu N12d2a, 29.11.2026: „der Park soll gigantisch werden, aber nicht
// laggen“). Aus dem Baupaket der Stufe Grand Circuit (masterplan.js auf dem Probegelände „weit“) wird ein Riesenpark aus K × K Parks gesetzt, verbunden
// durch Straßen; darauf laufen 500 bis 20.000 Besucher Feld für Feld über Ring, Nebenwege, Schleifen und Straßen (in Schleifen langsamer, an Kreuzungen
// zufällig, selten umkehren). Reine Rechnung mit festen Zahlenfeldern (keine Objekte je Besucher), Kosten je Schritt fest je Besucher, unabhängig von
// der Parkgröße. Läuft als eigener Hintergrundkern (new Worker('besucherlast.js')): Auftrag {art:'start',w,h,lauf,n,seed}, {art:'anzahl',n},
// {art:'stopp'}; antwortet 10-mal je Sekunde mit {art:'pos',xy:Uint16Array (Position in 1/16 Feld, übertragen statt kopiert),n,ms}. Nur Test: kein
// Spielstand, kein Gameplay; die echten Parkbesucher kommen mit N12e. Notausschalter ?last=0 (Menü zeigt den Knopf nicht).
(function(root){
'use strict';
var DX=[1,0,-1,0],DY=[0,1,0,-1],TEMPO={1:40,2:12,3:48};   // Fortschritt je Schritt in 1/256 Feld: Weg, Schleife, Straße (10 Schritte/s ≈ 1,6 · 0,5 · 1,9 Felder/s)

// ── Gelände: K × K Parks aus einem Baupaket, Straßen dazwischen ──
// v = Vorschlag (masterplan.js), PG = parkgrundriss.js (Feldcodes). lauf: 0 nichts, 1 Weg, 2 Schleife, 3 Straße. bauten: Rechtecke fürs Hintergrundbild.
function gelaende(v,K,PG){var xs=[v.x],ys=[v.y],xe=[v.x+v.w],ye=[v.y+v.h];(v.anschluss||[]).forEach(function(f){xs.push(f[0]);ys.push(f[1]);xe.push(f[0]+1);ye.push(f[1]+1)});
 var x0=Math.min.apply(null,xs)-2,y0=Math.min.apply(null,ys)-2,tw=Math.max.apply(null,xe)+2-x0,th=Math.max.apply(null,ye)+1-y0,w=tw*K+1,h=(th+1)*K+1,lauf=new Uint8Array(w*h),art=new Uint8Array(w*h),bauten=[],ringe=[],a,b,x,y;
 // N12e0a: art = Herkunft je Feld für die echte Wegschicht (1 Ring, 2 Nebenweg, 3 Schleife, 4 Dienstweg, 5 Straße, 6 Anschluss, 7 Häuschen); lauf bleibt wie bisher
 function setz(x,y,c,o){if(x>=0&&y>=0&&x<w&&y<h&&(!lauf[y*w+x]||c!==3)){lauf[y*w+x]=c;if(o)art[y*w+x]=o}}
 function dienst(x,y){if(x>=0&&y>=0&&x<w&&y<h&&!art[y*w+x])art[y*w+x]=4}
 for(y=0;y<h;y++)for(a=0;a<=K;a++){lauf[y*w+Math.min(w-1,a*tw)]=3;art[y*w+Math.min(w-1,a*tw)]=5}      // Straßen senkrecht
 for(b=0;b<=K;b++){y=Math.min(h-1,b*(th+1));for(x=0;x<w;x++){lauf[y*w+x]=3;art[y*w+x]=5}}           // Straßen waagerecht
 for(b=0;b<K;b++)for(a=0;a<K;a++){var ox=a*tw-x0,oy=b*(th+1)-y0+1;
  v.wege.forEach(function(f){if(f[2]!==PG.DW)setz(f[0]+ox,f[1]+oy,f[2]===PG.WS?2:1,f[2]===PG.WS?3:f[2]===PG.HR?1:2);else dienst(f[0]+ox,f[1]+oy)});
  (v.anschluss||[]).forEach(function(f){setz(f[0]+ox,f[1]+oy,1,6)});
  if(v.ring)ringe.push({x:v.ring.x+ox,y:v.ring.y+oy,w:v.ring.w,h:v.ring.h});
 var ly=(v.anschluss&&v.anschluss.length)?v.anschluss[v.anschluss.length-1]:null;
  if(ly){var sx=ly[0]+ox,sy=ly[1]+oy;for(y=sy+1;y<(b+1)*(th+1)&&y<h;y++){if(lauf[y*w+sx]===3)break;setz(sx,y,1,6)}}
  v.gebaeude.forEach(function(g){bauten.push({x:g.x+ox,y:g.y+oy,w:g.w,h:g.h,art:g.art,id:g.id,dreh:g.dreh|0,haus:g.haus?{ein:[g.haus.ein[0]+ox,g.haus.ein[1]+oy],aus:[g.haus.aus[0]+ox,g.haus.aus[1]+oy]}:null});if(g.haus){setz(g.haus.ein[0]+ox,g.haus.ein[1]+oy,1,7);setz(g.haus.aus[0]+ox,g.haus.aus[1]+oy,1,7)}})}
 return{w:w,h:h,lauf:lauf,art:art,bauten:bauten,ringe:ringe,K:K,tw:tw,th:th}}

// ── Besucher als Zahlenfelder ──
function zz(s){s.r^=s.r<<13;s.r>>>=0;s.r^=s.r>>>17;s.r^=s.r<<5;s.r>>>=0;return s.r}
function neu(G,seed){var Z=[];for(var i=0;i<G.w*G.h;i++)if(G.lauf[i])Z.push(i);
 return{G:G,frei:Int32Array.from(Z),n:0,max:0,cx:null,cy:null,nx:null,ny:null,t:null,dir:null,typ:null,r:(seed>>>0)||1,schritte:0}}
function platz(S,m){if(m<=S.max)return;var k=Math.max(m,S.max*2|0,1024);
 ['cx','cy','nx','ny'].forEach(function(f){var a=new Int16Array(k);if(S[f])a.set(S[f]);S[f]=a});
 var t=new Uint8Array(k),d=new Uint8Array(k),ty=new Uint8Array(k);if(S.t){t.set(S.t);d.set(S.dir);ty.set(S.typ)}S.t=t;S.dir=d;S.typ=ty;S.max=k}
function weiter(S,i){var G=S.G,w=G.w,x=S.nx[i],y=S.ny[i],d=S.dir[i],L=G.lauf,c=[],j,k;
 for(j=0;j<4;j++){if(j===((d+2)&3))continue;var X=x+DX[j],Y=y+DY[j];if(X>=0&&Y>=0&&X<w&&Y<G.h&&L[Y*w+X])c.push(j)}
 if(!c.length||zz(S)%200===0)k=(d+2)&3;else if(c.indexOf(d)>=0&&zz(S)%4)k=d;else k=c[zz(S)%c.length];
 var X2=x+DX[k],Y2=y+DY[k];if(X2<0||Y2<0||X2>=w||Y2>=G.h||!L[Y2*w+X2]){X2=x;Y2=y}
 S.cx[i]=x;S.cy[i]=y;S.nx[i]=X2;S.ny[i]=Y2;S.dir[i]=k}
function anzahl(S,n){n=Math.max(0,n|0);platz(S,n);var G=S.G,F=S.frei;
 for(var i=S.n;i<n;i++){var c=F[zz(S)%F.length],x=c%G.w,y=(c/G.w)|0;S.nx[i]=x;S.ny[i]=y;S.dir[i]=zz(S)&3;S.typ[i]=zz(S)%20;S.t[i]=zz(S)&255;weiter(S,i)}
 S.n=n;return n}
function schritt(S){var G=S.G,w=G.w,L=G.lauf,n=S.n,i;
 for(i=0;i<n;i++){var v=S.t[i]+TEMPO[L[S.ny[i]*w+S.nx[i]]||1];if(v>=256){v-=256;weiter(S,i)}S.t[i]=v}S.schritte++}
// Positionen in 1/16 Feld (x, y abwechselnd) und Typ in den oberen 5 Bits von x ab Feld 2048 nicht nötig: Typ wird einmal mitgegeben
// N12e0b: Fächer für die Karte (nur wenn beim Start bestellt): Besucher nach Feldblock C × C geordnet (Zählsortierung, O(n)), damit die Karte je Bild nur die
// Blöcke im Bild ansieht. ord = Nummern nach Block, fach[b]..fach[b+1] = Bereich von Block b (b = by·bw + bx, bw = ceil(w/C)).
function faecher(S,C){var G=S.G,bw=Math.ceil(G.w/C),bh=Math.ceil(G.h/C),nb=bw*bh,n=S.n,f=new Uint32Array(nb+1),o=new Uint32Array(n),i,b;
 for(i=0;i<n;i++){b=((S.cy[i]/C)|0)*bw+((S.cx[i]/C)|0);f[b+1]++}for(i=0;i<nb;i++)f[i+1]+=f[i];var p=f.slice(0,nb);
 for(i=0;i<n;i++){b=((S.cy[i]/C)|0)*bw+((S.cx[i]/C)|0);o[p[b]++]=i}return{ord:o,fach:f,C:C,bw:bw,bh:bh}}
function positionen(S,A){var n=S.n,i;A=A&&A.length>=2*n?A:new Uint16Array(2*n);
 for(i=0;i<n;i++){var t=S.t[i];A[2*i]=(S.cx[i]*16+(((S.nx[i]-S.cx[i])*t)>>4))+8;A[2*i+1]=(S.cy[i]*16+(((S.ny[i]-S.cy[i])*t)>>4))+8}return A}

var BL={gelaende:gelaende,neu:neu,anzahl:anzahl,schritt:schritt,positionen:positionen,faecher:faecher,TEMPO:TEMPO};
if(typeof module!=='undefined'&&module.exports)module.exports=BL;else root.AT3LAST=BL;

// ── als eigener Hintergrundkern ──
if(typeof WorkerGlobalScope!=='undefined'&&root instanceof WorkerGlobalScope){var S=null,uhr=0;
 function takt(){if(!S)return;var t0=performance.now();schritt(S);var xy=positionen(S,null),ms=performance.now()-t0;
  var m={art:'pos',xy:xy,n:S.n,ms:ms,schritte:S.schritte},tr=[xy.buffer];if(S.fachC){var F=faecher(S,S.fachC);m.ord=F.ord;m.fach=F.fach;m.C=F.C;m.bw=F.bw;m.bh=F.bh;tr.push(F.ord.buffer,F.fach.buffer);m.ms=performance.now()-t0}
  root.postMessage(m,tr)}
 root.onmessage=function(e){var d=e.data;
  if(d.art==='start'){S=neu({w:d.w,h:d.h,lauf:d.lauf},d.seed||7);S.fachC=d.faecher|0;anzahl(S,d.n);root.postMessage({art:'typ',typ:S.typ.slice(0,S.max)});clearInterval(uhr);uhr=setInterval(takt,100);takt()}
  else if(d.art==='anzahl'&&S){anzahl(S,d.n);root.postMessage({art:'typ',typ:S.typ.slice(0,S.max)})}
  else if(d.art==='stopp'){clearInterval(uhr);S=null}}}
})(typeof self!=='undefined'?self:this);
