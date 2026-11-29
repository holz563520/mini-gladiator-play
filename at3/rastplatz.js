// WAS DIE DATEI TUT: Rast- und Handelsplätze am Weg (AT3 Schritt N7e1, 28.11.2026). Die Haltepunkte des Straßennetzes (strassen.js N5d, je Erdzelle einer:
// Raststation, Zoll, Brunnen, Karawanserei, Herberge, Fort, Wachturm, Wegweiser) stehen als vorgezeichnete Kartei-Bilder neben der Straße im Bodenbild der
// Kartenansicht (1× bis ⅛), mit Tiefe zwischen Natur und Bau, und sind antippbar (Name, Beschreibung, Spruch des Haltepunkts).
// Lage je Zelle fest aus Seed und Straßenlauf (weltgen.js wegLinienFein, Schritt 8 = genau der Lauf des Kartenstücks): Punkt auf der wichtigsten Straße der Zelle
// (Kreuzungsplätze nahe der Kreuzung, sonst knapp vor der Mitte des Laufs), seitlich daneben auf trockenem, nicht zu steilem Land ohne Weg; Seite aus dem Seed,
// sonst die andere Seite oder etwas weiter weg. Ortsflächen und Gebautes bleiben frei. Auf dem Platz wächst keine Natur.
// N7e2a (29.11.2026): eigene Bilder für Herberge (weg-inn, 2 × 2), Karawanserei (weg-caravanserai, 3 × 3) und Fort (weg-fort, 2 × 2), je mit Variante
// (Karawanserei und Fort: auffällige Variante in einem Drittel der Plätze). Notausschalter ?n7e2a=0: Ersatzbilder aus N7e1 (Raststation mit rotem Dach,
// Handelsposten, Wachturm). First Person: N7e2c (bild() auch außen, Dachfarbe für bildkern.js rastFp).
// N7e2b (29.11.2026): rechtecke() liefert die Felder der Plätze (und Fährhütten) für die Sperrkarte der Wegsuche (ortskern.js, Weltkern); dort sperren sie wie ein Haus.
// Kosten: einmal je Zelle mit Haltepunkt (Lauf und, falls nicht geladen, ein Kartenstück ≈ 2 ms), gemerkt; je Bild nur Nachschlagen. Nichts hängt an der Weltgröße.
// Kerne: läuft im Bildkern (bildkern.js), nie auf dem Hauptkern (Regel 13). Notausschalter ?n7e1=0 (Bildkern lädt die Datei dann nicht).
// Wiederverwendet: Haltepunkte aus strassen.js (N5d), Straßenlauf aus weltgen.js, Kartei-Bilder weg-* und posten-* (übernommen), Kartei-Lader (N7a2b1),
// Verkleinern mit der häufigsten Farbe wie N7a3, Element-Format und Tiefe wie natur.js sammeln.
(function(root){
'use strict';
var ZF=1024, ST=64, LEER=255;
// Haltepunkt (strassen.js HALT) → Bildvarianten und Fläche (Felder). ersatz: kein eigenes Bild in der Kartei (kommt mit N7e2).
var N7E2A=!(root.location&&/[?&]n7e2a=0/.test(root.location.search||''));
var ART={
 rest:{ids:['weg-way-station','weg-way-station-b'],w:1},
 toll:{ids:['posten-toll-station-a','posten-toll-station-b'],w:2},
 well:{ids:['weg-roadside-well','weg-roadside-well-a','weg-roadside-well-b'],w:1},
 caravanserai:N7E2A?{ids:['weg-caravanserai','weg-caravanserai','weg-caravanserai-a'],w:3}:{ids:['posten-trading-post-a','posten-trading-post-b','posten-trading-post-c'],w:3,ersatz:true},
 inn:N7E2A?{ids:['weg-inn','weg-inn-a'],w:2}:{ids:['weg-way-station-a'],w:1,ersatz:true},
 fort:N7E2A?{ids:['weg-fort','weg-fort','weg-fort-a'],w:2}:{ids:['weg-watchtower-a'],w:1,ersatz:true},
 watchtower:{ids:['weg-watchtower','weg-watchtower-b'],w:1},
 signpost:{ids:['weg-signpost','weg-signpost-a','weg-signpost-b','weg-signpost-c'],w:1}};
var KREUZ={caravanserai:1,inn:1,signpost:1};      // stehen an Kreuzungen: nahe am Knoten
var NASS={0:1,1:1,2:1,10:1,11:1};                 // Biome im Kartenstück, auf denen nichts steht (Meer, Strand, Fluss, See)
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}

// Ein Kartei-Objekt als Bild {w,h,ax,ay,px} (Palettennummern, 255 durchsichtig)
function malbild(o,ZEI){var b=o&&o.bild;if(!b||!b.z)return null;var px=new Uint8Array(b.w*b.h).fill(LEER);
 for(var y=0;y<b.h;y++){var z=b.z[y]||'';for(var x=0;x<b.w;x++){var c=z.charAt(x);if(c&&c!=='.'){var n=ZEI.indexOf(c);if(n>=0)px[y*b.w+x]=n}}}
 return{w:b.w,h:b.h,ax:b.ax,ay:b.ay,px:px}}
// halbe Größe: je 2 × 2 die häufigste Farbe, durchsichtig nur, wenn die Mehrheit durchsichtig ist (wie N7a3)
function halb(s){var w=Math.max(1,(s.w+1)>>1),h=Math.max(1,(s.h+1)>>1),px=new Uint8Array(w*h),c=[0,0,0,0],n=[0,0,0,0];
 for(var y=0;y<h;y++)for(var x=0;x<w;x++){var k=0,leer=0;
  for(var dy=0;dy<2;dy++)for(var dx=0;dx<2;dx++){var X=2*x+dx,Y=2*y+dy;if(X>=s.w||Y>=s.h){leer++;continue}var v=s.px[Y*s.w+X];if(v===LEER){leer++;continue}
   var f=-1;for(var q=0;q<k;q++)if(c[q]===v){f=q;break}if(f<0){c[k]=v;n[k]=1;k++}else n[f]++}
  if(leer>2||!k){px[y*w+x]=LEER;continue}var b=0;for(var q2=1;q2<k;q2++)if(n[q2]>n[b])b=q2;px[y*w+x]=c[b]}
 return{w:w,h:h,ax:s.ax>>1,ay:s.ay>>1,px:px}}

// o: {G: weltgen.js, A: Erdansicht, J: fertiges Netz (strassen.js), HALT: Namen der Haltepunkte, seed, sicht: bodenbild.sicht, stufe: bodenbild.stufe,
//     hole(cx,cy) → Kartenstück oder null, stueck(cx,cy) → Kartenstück (rechnet es notfalls selbst), kartei(id) → Kartei-Objekt oder null (merkt sich den Wunsch),
//     ZEICHEN: Zeichen der Palette, ortFrei(X,Y) → false in einer Ortsfläche (optional)}
function neu(o){var G=o.G,A=o.A,J=o.J,seed=o.seed>>>0,GW=G.GW,GH=G.GH,WX=GW*ZF,LAGE=new Map(),BILD=new Map(),WART=new Set(),st={zellen:0,gesetzt:0,ohne:0,ms:0};
 var jetzt=typeof performance!=='undefined'?function(){return performance.now()}:function(){return Date.now()};
 // Feld trocken, ohne Weg, nicht zu steil? (Kartenstück aus o.stueck)
 function frei1(X,Y){if(Y<0||Y>=GH*ZF-1)return false;X=((X%WX)+WX)%WX;var p=o.stueck(X>>6,Y>>6);if(!p)return false;var s=o.sicht(p),q=((Y&63)<<6)|(X&63);
  return !s.W[q]&&!NASS[s.B[q]]}
 function hoehe(X,Y){X=((X%WX)+WX)%WX;var p=o.stueck(X>>6,Y>>6);return p?o.stufe(o.sicht(p).H[((Y&63)<<6)|(X&63)]):0}
 function platzOk(x,y,w){for(var j=0;j<w;j++)for(var i=0;i<w;i++)if(!frei1(x+i,y+j))return false;
  var mn=1e9,mx=-1e9;for(var j2=0;j2<=w;j2++)for(var i2=0;i2<=w;i2++){var h=hoehe(x+i2,y+j2);if(h<mn)mn=h;if(h>mx)mx=h}if(mx-mn>1)return false;
  if(o.ortFrei)for(var j3=0;j3<w;j3++)for(var i3=0;i3<w;i3++)if(!o.ortFrei(x+i3,y+j3))return false;
  return true}
 // N7d2b: Fährhütten und Floß (faehre.js) in derselben Liste, wenn o.faehre gesetzt ist
 var FA=o.faehre&&!o.faehre.AUS?o.faehre.neu(o,{platzOk:platzOk,halb:halb}):null;
 // Lage des Haltepunkts der Zelle z (oder null): {x,y,w,halt,id,ersatz}
 function lage(z){if(LAGE.has(z))return LAGE.get(z);var h=J.halt[z],r=null;if(!h){LAGE.set(z,null);return null}
  var t0=jetzt(),name=o.HALT[h],a=ART[name];st.zellen++;
  if(a){var zx=z%GW,zy=(z/GW)|0,L=G.wegLinienFein(seed,A,zx,zy,8).filter(function(l){return !l.see}),best=null;
   for(var k=0;k<L.length;k++)if(!best||L[k].kl>best.kl)best=L[k];
   if(best&&best.x.length>2){var X=best.x,Y=best.y,n=X.length,len=0,d=[0];for(var k2=n-1;k2>0;k2--){len+=Math.hypot(X[k2]-X[k2-1],Y[k2]-Y[k2-1]);d.push(len)}   // d: Länge vom Knoten (Ende) aus
    var hs=mix(seed^Math.imul(z+1,0x9e3779b1)^0x52a5),ziel=KREUZ[name]?10+a.w*2:len*(0.38+(hs%16)/100),m=1;while(m<d.length-1&&d[m]<ziel)m++;
    var hsS=(hs>>>8)&1?1:-1,VS=[0,3,-3,6,-6];   // Lage entlang der Straße (Punkte zu 8 Feldern), Seite aus dem Seed
    for(var v=0;v<VS.length&&!r;v++){var pi=Math.max(1,Math.min(n-2,n-1-m+VS[v])),px=X[pi],py=Y[pi],ux=X[pi-1]-X[pi+1],uy=Y[pi-1]-Y[pi+1],ul=Math.hypot(ux,uy)||1;ux/=ul;uy/=ul;
     var nx=-uy,ny=ux,w=a.w,ab=1+(best.kl+1)/2+w/2;   // Abstand Straßenmitte → Platzmitte (Felder), Vorschlag
     for(var e=0;e<3&&!r;e++)for(var sd=0;sd<2&&!r;sd++){var s=sd?-hsS:hsS,cx=px+nx*(ab+e*2)*s,cy=py+ny*(ab+e*2)*s,fx=Math.round(cx-w/2),fy=Math.round(cy-w/2);
      if(platzOk(fx,fy,w)){var ids=a.ids;r={x:((fx%WX)+WX)%WX,y:fy,w:w,halt:name,id:ids[(hs>>>12)%ids.length],ersatz:!!a.ersatz,z:z}}}}}}
  if(r)st.gesetzt++;else st.ohne++;st.ms+=jetzt()-t0;
  if(LAGE.size>8192)LAGE.clear();LAGE.set(z,r);return r}
 // Lagen der Zellen, die das Feldrechteck [x0, x0+n) × [y0, y0+n) berühren können (Fläche höchstens 3 Felder)
 function imBereich(x0,y0,n,f){var zx0=Math.floor((x0-3)/ZF),zx1=Math.floor((x0+n+3)/ZF),zy0=Math.max(0,Math.floor((y0-3)/ZF)),zy1=Math.min(GH-1,Math.floor((y0+n+3)/ZF));
  for(var zy=zy0;zy<=zy1;zy++)for(var zx=zx0;zx<=zx1;zx++){var z=zy*GW+(((zx%GW)+GW)%GW);if(!J.halt[z])continue;var l=lage(z);if(l)f(l)}
  if(FA)FA.imBereich(x0,y0,n,f)}
 function lok(x,x0){var d=x-x0;d=((d%WX)+WX)%WX;if(d>WX/2)d-=WX;return d}
 // Bild einer Stufe (1× … ⅛) oder null (Kartei-Objekt fehlt noch: Wunsch gemerkt)
 function bild(id,lod){if(FA&&id.charCodeAt(0)===102&&id.indexOf('floss-')===0)return FA.bild(id,lod);var e=BILD.get(id);if(!e){var ob=o.kartei(id);if(!ob)return null;var b0=malbild(ob,o.ZEICHEN);if(!b0)return null;e=[b0];BILD.set(id,e)}
  for(var l=e.length;l<=lod;l++)e.push(halb(e[l-1]));return e[lod]}
 var KZ=-1,KL=null;   // letzte Zelle für frei()
 // N7e2b (29.11.2026): Rechtecke der Plätze und Fährhütten, die das Feldrechteck [x0, x0+n) × [y0, y0+n) berühren (ohne Floß: das liegt auf gesperrtem Wasser),
 // für die Sperrkarte der Wegsuche (ortskern.js sperre). Genau die Felder, auf denen das Bild steht (Bild und Begehbarkeit gleich). Braucht keine Kartei.
 function rechtecke(x0,y0,n){var L=[],S=new Set();imBereich(x0,y0,n,function(l){if(l.floss)return;var dx=lok(l.x,x0);if(dx>=n||dx+l.w<=0||l.y>=y0+n||l.y+l.w<=y0)return;
   var k=l.y*WX+l.x;if(S.has(k))return;S.add(k);L.push({x:l.x,y:l.y,w:l.w,id:l.tid||l.id,halt:l.halt||''})});
  L.sort(function(a,b){return a.y-b.y||a.x-b.x});return L}
 return{lage:lage,faehre:FA,rechtecke:rechtecke,bild:bild,stand:function(){return{zellen:st.zellen,gesetzt:st.gesetzt,ohne:st.ohne,ms:st.ms,bilder:BILD.size,faehre:FA?FA.stand():null}},A:A,J:J,
  // false, wo ein Platz steht (dort keine Natur)
  frei:function(X,Y){var zx=Math.floor(X/ZF),zy=Math.floor(Y/ZF),fr=true;
   for(var dy=0;dy<=1&&fr;dy++)for(var dx=0;dx<=1&&fr;dx++){var Zy=zy-((Y&1023)<4?dy:0)+((Y&1023)>1019?dy:0),Zx=zx-((X&1023)<4?dx:0)+((X&1023)>1019?dx:0);if(Zy<0||Zy>=GH)continue;
    var z=Zy*GW+(((Zx%GW)+GW)%GW);if(!J.halt[z])continue;var l=z===KZ?KL:(KZ=z,KL=lage(z));if(l&&lok(X,l.x)>=0&&lok(X,l.x)<l.w&&Y>=l.y&&Y<l.y+l.w)fr=false}
   if(fr&&FA)fr=FA.frei(X,Y);
   return fr},
  // Elemente in die Liste des Bodenbilds (Format wie natur.js sammeln): Platz gehört in das Bild seines vordersten Felds. ok(X,Y): Feld frei (Gebautes).
  sammeln:function(x0,y0,n,lod,ECK,aus,ok){var hw=32>>lod,hh=16>>lod,stp=8>>lod,m=n+1,z=0;
   imBereich(x0,y0,n,function(l){var vi=lok(l.x+l.w-1,x0),vj=l.y+l.w-1-y0;if(vi<0||vj<0||vi>=n||vj>=n)return;if(ok&&!ok(l.x,l.y))return;
    var sp=bild(l.id,lod);if(!sp){WART.add(((x0>>6)%(WX>>6))*8192+(y0>>6));return}
    var e=vj*m+vi,hgt=ECK[e]+ECK[e+1]+ECK[e+m]+ECK[e+m+1],ci=vi+1-l.w/2,cj=vj+1-l.w/2;
    aus.push({tief:vi+vj,i:vi,o:1,m:0,sp:sp,x:Math.round((ci-cj)*hw),y:Math.round((ci+cj)*hh)-((hgt*stp+2)>>2),rast:l});z++});
   return z},
  // Antippen (Stufe 1×): vorderster Platz unter dem Finger. fx (darf über die Naht reichen), fy: Feld unter dem Finger (bodenbild.feld)
  treffer:function(PX,PY,fx,fy){var best=null,bt=-1e9;if(fx==null||fy==null)return null;
   imBereich(fx-4,fy-4,16,function(l){var XU=fx+lok(l.x,fx),vx=XU+l.w-1,vy=l.y+l.w-1;if(vx+vy<=bt)return;var sp=bild(l.id,0);if(!sp)return;
    var hgt=hoehe(vx,vy)+hoehe(vx+1,vy)+hoehe(vx,vy+1)+hoehe(vx+1,vy+1),ci=vx+1-l.w/2,cj=vy+1-l.w/2;
    var ax=Math.round((ci-cj)*32),ay=Math.round((ci+cj)*16)-((hgt*8+2)>>2),lx=Math.floor(PX-ax+sp.ax),ly=Math.floor(PY-ay+sp.ay);
    if(lx<0||ly<0||lx>=sp.w||ly>=sp.h||sp.px[ly*sp.w+lx]===LEER)return;bt=vx+vy;best={id:l.tid||l.id,halt:l.halt,ersatz:false,haltErsatz:l.ersatz,x:l.x,y:l.y,w:l.w,tief:vx+vy,rast:true}});
   return best},
  // Kartenstücke, deren Bild auf ein Kartei-Bild wartet (einmal abholen)
  wartende:function(){var L=[];WART.forEach(function(k){L.push(k)});WART.clear();return L}}}

var R={N7E2A:N7E2A,ART:ART,neu:neu,halb:halb,malbild:malbild};
if(typeof module!=='undefined'&&module.exports)module.exports=R;else root.AT3RAST=R;
})(typeof self!=='undefined'?self:this);
