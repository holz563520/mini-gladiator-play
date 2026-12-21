// WAS DIE DATEI TUT: Tiere im Sichtbereich für Karte und Tierprofil (AT3 Schritt T1b, 28.11.2026), läuft im Weltkern neben tiere.js (T1a).
// sammeln(): alle lebenden Tiere der Kartenstücke im Fenster des Weltstroms (z.wg.stuecke, 7 × 7 um den Blick) als eine Zahlenliste für die Karte, aber nur,
// wenn sich etwas geändert hat (neue Stücke, andere Welt, ein Tier erlegt, gefangen, verletzt, nachgewachsen, geheilt). Sonst null: nichts geht an den Hauptkern.
// profil(): Tierprofil auf Nachfrage (tiere.js profil) mit dem Kartenstück aus z.wg.stuecke; liegt es nicht mehr im Fenster, wird es einmal aus der Erde gerechnet.
// Liste: Float64Array [n, je Tier 6 Zahlen: Kennung, x, y (Feld), Art, hp (100 gesund), Leittier 0/1]. Kennungen sind bis 1,5 · 10¹², darum Float64 statt Int32.
// Kosten (Regel 14): Prüfung je Takt nur über die höchstens 49 Stücke des Fensters und ihre Änderungen (Mikrosekunden). Neu gerechnet wird ein Stück einmal,
// gemerkt bis es das Fenster verlässt (48 µs je Stück, T1a-Messung). Nichts hängt an der Weltgröße. Verhalten (Grasen, Fliehen …) kommt mit T2.
// TF0: dieselben Tiere wie tiere.js lebend(), also nur Gruppen, die nach wildnis.js dort leben (fern von Orten).
// Kerne: nur Weltkern (Zustand z.tie lebt dort, Regel 13). Notausschalter ?t1b=0: der Weltkern lädt die Datei nicht, die Karte zeigt keine Wildtiere.
// Wiederverwendet: Entstehen, Änderungen und Profil aus tiere.js (T1a), Fenster und Kartenstücke aus weltstrom.js, Ganzzahl-Mischer wie weltgen.js.
(function(root){
'use strict';
var SX=9600, MAX=4096;
function TI(){return root.AT3TIERE||(typeof module!=='undefined'&&module.exports?require('./tiere.js'):null)}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function neu(){return{sig:'',C:new Map(),n:0,ms:0}}
// Fingerabdruck des Fensters: Welt, Stücke (unabhängig von der Reihenfolge) und die Änderungen der Tiere darin
function signatur(z){var w=z.wg,t=z.tie,s1=0,s2=0,s3=0,n=0;
 w.stuecke.forEach(function(b,k){var cx=(k/8192)|0,cy=k%8192;s1=(s1+mix(k))>>>0;s2=(s2^mix(k*3+1))>>>0;n++;
  var L=t&&t.a.get(cy*SX+cx);if(L)for(var i=0;i<L.length;i++){var e=L[i];s3=(s3+mix(mix(k)^e[0]*131^e[1]*7^e[2]*977^e[4]*31^(e[3]>>>0)))>>>0}});
 return w.gen+':'+w.seed+':'+n+':'+s1+':'+s2+':'+s3}
// Lebende Tiere des Fensters oder null, wenn sich nichts geändert hat. Merkt die ursprünglichen Gruppen je Stück (C), Stücke außerhalb fliegen raus.
function sammeln(S,z,immer){var w=z&&z.wg,T=TI();if(!w||!w.an||!T)return null;var sig=signatur(z);if(sig===S.sig&&!immer)return null;S.sig=sig;
 var t0=Date.now(),R=[],t=z.tie,d=T.D();
 S.C.forEach(function(v,k){if(!w.stuecke.has(k)||v.gen!==w.gen)S.C.delete(k)});
 w.stuecke.forEach(function(b,k){var cx=(k/8192)|0,cy=k%8192,c=S.C.get(k);
  if(!c||c.b!==b){c={b:b,gen:w.gen,G:T.wild(z,T.entstehen(w.seed,cx,cy,b),w.seed,cx,cy)};S.C.set(k,c)}
  var L=t&&t.a.get(cy*SX+cx);
  for(var i=0;i<c.G.length;i++){var g=c.G[i],s=d.arten[g.a];for(var j=0;j<g.t.length;j++){var a=g.t[j],hp=100;
    if(L){var e=T.aenderung(z,T.kennung(cx,cy,g.g,a.m,g.a));if(e){if(e[2]!==3)continue;hp=e[4]}}
    if(R.length<MAX*6)R.push(T.kennung(cx,cy,g.g,a.m,g.a),a.x,a.y,g.a,hp,s.leit&&a.m===0?1:0)}}});
 var out=new Float64Array(1+R.length);out[0]=R.length/6;out.set(R,1);S.n=out[0];S.ms=Date.now()-t0;return out}
function arten(){var T=TI();return T?T.D().arten.map(function(s){return s.id}):[]}
// Tierprofil (tiere.js profil) mit Kartenstück aus dem Fenster oder einmal frisch aus der Erde. null: Kennung ungültig oder Tier gab es nie.
function profil(z,id,G){var w=z&&z.wg,T=TI();if(!w||!w.an||!T)return null;var P=T.teile(id);if(!P||P.a>=T.D().arten.length)return null;
 var p=w.stuecke.get(P.cx*8192+P.cy);
 if(!p&&G&&w.ans&&G.ausschnitt){try{p=G.ausschnitt(w.ans,P.cx,P.cy,new Uint8Array(G.GEL_BYTES));G.gelaende({seed:w.seed,cx:P.cx,cy:P.cy,daten:p})}catch(x){p=null}}
 if(!p)return null;var r=T.profil(z,w.seed,id,p);if(!r)return null;var s=T.D().arten[P.a];
 r.leitArt=!!s.leit;r.tick=z.tick;r.tag=T.TAG;r.kartei='tier-'+s.id;return r}
var WS={neu:neu,sammeln:sammeln,arten:arten,profil:profil,signatur:signatur,MAX:MAX};
if(typeof module!=='undefined'&&module.exports)module.exports=WS;else root.AT3WILD=WS;
})(typeof self!=='undefined'?self:this);
