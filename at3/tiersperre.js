// WAS DIE DATEI TUT: Wo Wildtiere nicht hindürfen (Phase NK, NK14b1, NAHANSICHT_FAHRPLAN.md). Läuft im Weltkern und fasst zusammen, was es dort schon gibt: die Sperrkarten der Wegsuche
// (ortssperre.js: Städte, Dörfer, Außenposten, Gehöfte, Rastplätze, Häfen, Arenen; über ortsweg.js vom Ortskern), den eigenen Ludus (ludusplatz.js) und alles Gebaute (bau.js, auch aus alten Ständen).
// Ergebnis für das Fenster der Wildtiere (7 × 7 Kartenstücke um den Blick): je Kartenstück mit etwas darin ein Byte je Feld. 0 frei · 1 Gebäude, Mauer, Zaun, Ding · 2 Ort (Garten, Wiese, Flur) · 3 Straße, Platz, Kai, Tor im Ort.
// Es geht über den Hauptkern (nur durchgereicht, Puffer ohne Kopie) an den Tierkern (tierwelt-kern.js frei()). Neu gerechnet nur, wenn sich Fenster, Bau, Ludus oder ein Ort ändern; geprüft höchstens 2× je Sekunde.
// Nur lesen: Spielstand, Fingerabdruck und Wegsuche bleiben unberührt. Notausschalter ?nk14b=0 (auch ?t1b=0): nichts geladen, die Tiere laufen wie vorher.
(function(root){
'use strict';
var ST=64, FF=4096, SX=9600, SY=4800, WX=ST*SX, FEN=5, PK=1048576, RK=1e12;
var FREI=0, ZU=1, ORT=2, STRASSE=3;
// Feldklasse aus ortssperre.js → Zeichen in einem Ort: 1 Gasse, 2 Platz, 3 Kai, 4 Tor sind Straße, 0 gesperrt und 7 Haus sind zu, alles andere gehört zum Ort
var KLASSE=[ZU,STRASSE,STRASSE,STRASSE,STRASSE,ORT,ORT,ZU,ORT,ORT,ORT,ORT,ORT,ORT,ORT,ORT];
function neu(){return{offen:false,sig:'',zeit:-1e9,n:0,ms:0}}
function um(c){return((c%SX)+SX)%SX}
// Karten aller Orte im Fenster oder null, solange der Ortskern noch rechnet. K = ortsweg.js (karten); Fenster fest im Raster zu 5 Stücken, damit beim Ziehen nichts doppelt bestellt wird
function karten(z,K,kx,ky,H){var R=[],da=new Set(),fehlt=false,X=new Set(),Y=new Set(),i;
 for(i=-H;i<=H;i++){X.add(um(Math.floor(um(kx+i)/FEN)*FEN));var y=ky+i;if(y>=0&&y<SY)Y.add(Math.floor(y/FEN)*FEN)}
 X.forEach(function(cx){Y.forEach(function(cy){var L=K.karten(z,cx,cy);if(!L){fehlt=true;return}L.forEach(function(e){var k=e.k+'|'+(e.sig||'');if(!da.has(k)){da.add(k);R.push(e)}})})});
 return fehlt?null:R}
// e = {x0, y0, W, D?, m, k}: k < PK Ort, < RK Posten, darüber Rastplatz, Arena, Ludus (dort sperrt nur, was gesperrt ist)
function lege(C,F,e,bau){var W=e.W,D=e.D||W,ort=e.k<PK,m=e.m;
 for(var j=0;j<D;j++){var Y=e.y0+j;if(Y<0||Y>=ST*SY)continue;for(var i=0;i<W;i++){var v=m[j*W+i]&15,c=ort?KLASSE[v]:v===0||v===7?ZU:FREI;if(!c)continue;
   var x=((e.x0+i)%WX+WX)%WX,k=(x>>6)*8192+(Y>>6);if(!F.has(k))continue;var p=C.get(k);if(!p)C.set(k,p=new Uint8Array(FF));var q=((Y&63)<<6)|(x&63);
   if(c===STRASSE&&bau&&bau.has(k))c=ORT;      // Kartenstück mit Gebautem: die Stadt ist dort nicht zu sehen (Park gewinnt), also auch keine Straße für Köter
   if(p[q]!==ZU)p[q]=c}}}
// o = {K: ortsweg.js oder null, ludus: Karte aus ludusplatz.js oder null, halb: halbe Fensterbreite, tag}. Ergebnis {gen, keys, buf} oder null (nichts Neues oder noch nicht fertig)
function sammeln(S,z,o){var w=z&&z.wg;if(!w||!w.an||!w.ans)return null;var H=o.halb||3,b=z.bau,l=o.ludus,sig=w.gen+':'+w.kx+':'+w.ky+':'+(b?b.zaehler:-1)+':'+(l?[l.x0,l.y0].join():'')+':'+(o.tag|0);S.offen=false;if(sig===S.sig)return null;
 var L=o.K?karten(z,o.K,w.kx,w.ky,H):[];if(!L){S.offen=true;return null}var t0=Date.now(),C=new Map(),F=new Set(),i,j;
 for(j=-H;j<=H;j++)for(i=-H;i<=H;i++){var cy=w.ky+j;if(cy>=0&&cy<SY)F.add(um(w.kx+i)*8192+cy)}
 var st=b&&b.st;L.forEach(function(e){lege(C,F,e,st)});if(l)lege(C,F,l,null);
 if(st)F.forEach(function(k){var s=st.get(k),a=s&&s.art;if(!a)return;var p=C.get(k);for(var q=0;q<FF;q++)if(a[q]){if(!p)C.set(k,p=new Uint8Array(FF));p[q]=ZU}});
 var keys=new Float64Array(F.size*2),buf=new Uint8Array(C.size*FF),n=0,m=0;F.forEach(function(k){var p=C.get(k);keys[n++]=k;keys[n++]=p?m:-1;if(p){buf.set(p,m*FF);m++}});
 S.sig=sig;S.n=C.size;S.ms=Date.now()-t0;return{gen:w.gen,keys:keys,buf:buf,ms:S.ms}}
var R={neu:neu,sammeln:sammeln,lege:lege,FREI:FREI,ZU:ZU,ORT:ORT,STRASSE:STRASSE};
if(typeof module!=='undefined'&&module.exports)module.exports=R;else root.AT3TIERSPERRE=R;
})(typeof self!=='undefined'?self:this);
