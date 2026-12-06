// WAS DIE DATEI TUT: Herrschaften über mehrere Städte (AT3 Schritt N9d): eine Ebene über der Stadtansicht. Je Einheit der Erde (Reich, Herzogtum, Grafschaft …,
// weltgen.js „Herrschaften“) der Herrscher, seine eigene Verwaltung (Hof), die Äste zu Vasallen und Unter-Einheiten und zu den Orten, die ihr direkt gehören.
// Vom Kaiser über Vasallen und Orte bis zum Arbeiter durchklickbar (Anzeige in stadtansicht.js, Ansicht „reich“). Alle Personen aus Seed und Nummer (herrscher.js),
// nichts gespeichert. Kerne: Rechnung im Weltkern (Frage „reich“ der Nachricht „leute“, stadtleute.js). Kosten: Verzeichnis einmal je Welt (Einheiten + Orte,
// unter 1 ms), danach je Antwort nur die gezeigte Seite (höchstens 20 Orte, 20 Äste, 5 Hofämter), unabhängig von der Weltgröße. Notausschalter ?n9d=0.
// Vorschläge (Regel 11, Empfehlung ohne Rückfrage): Hof je Rang (Reich 5 Ämter, mittlere Einheit 4, unterste 3), Hofleute einen Rang unter dem Herrscher,
// Stand Reich 6 (Noble), sonst 5 (Notable); Orte zeigen ihre Art (Dorf, Stadt, Hafen) und ihre Nummer, keine teure Ortsbilanz.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n9d=0/.test(root.location.search||''));
var SEITE=20;
// Hofämter: Schlüssel (Text reich.hof.<id> in sprache/leute-en.json) und Zweig, je Rang die ersten n
var HOF=[{id:'chancellor',zweig:'administration'},{id:'treasurer',zweig:'economy'},{id:'marshal',zweig:'military'},{id:'priest',zweig:'faith'},{id:'spymaster',zweig:'underworld'}];
var HOFZAHL=[5,4,3];
function HR(){return root.AT3HERRSCHAFT||(typeof module!=='undefined'&&module.exports?require('./herrschaften.js'):null)}
function H(){return root.AT3HERRSCHER||(typeof module!=='undefined'&&module.exports?require('./herrscher.js'):null)}

// ── Verzeichnis je Welt: Kinder je Einheit und Orte je Einheit (CSR), Orte im ganzen Ast ──
var VZ=new WeakMap();
function verzeichnis(A){var hs=A.hs,v=VZ.get(hs);if(v)return v;var n=hs.zahl[0],T=hs.tab,no=A.kopf[0],i,u;
 var ka=new Uint32Array(n+1),oa=new Uint32Array(n+1);
 for(u=0;u<n;u++){var o=T[u*4]-1;if(o>=0&&o<n)ka[o+1]++}
 for(i=0;i<no;i++){u=hs.ort[i]-1;if(u>=0&&u<n)oa[u+1]++}
 for(u=0;u<n;u++){ka[u+1]+=ka[u];oa[u+1]+=oa[u]}
 var kl=new Uint32Array(ka[n]),ol=new Uint32Array(oa[n]),kp=ka.slice(0,n),op=oa.slice(0,n);
 for(u=0;u<n;u++){var o2=T[u*4]-1;if(o2>=0&&o2<n)kl[kp[o2]++]=u}
 for(i=0;i<no;i++){u=hs.ort[i]-1;if(u>=0&&u<n)ol[op[u]++]=i}
 // Orte im ganzen Ast: eigene Orte nach oben aufaddieren (Kette höchstens 8)
 var ast=new Uint32Array(n);for(u=0;u<n;u++){var d=oa[u+1]-oa[u],w=u,s=0;while(w>=0&&s++<9){ast[w]+=d;w=T[w*4]-1}}
 v={ka:ka,kl:kl,oa:oa,ol:ol,ast:ast};VZ.set(hs,v);return v}
function kinder(V,u){return V.kl.subarray(V.ka[u],V.ka[u+1])}
function orte(V,u){return V.ol.subarray(V.oa[u],V.oa[u+1])}
function rang(e){var P=H();return e.stufe===0?0:e.stufe>=P.TIEF[e.sys]?2:1}

// Herrscher und Hof einer Einheit (Personen mit k = −(u+1), Nummer 0 Herrscher, 1… Hofleute)
function herr(seed,e){var P=H();if(!P||P.AUS)return null;var p=P.herrscher(seed,e);if(!p)return null;
 p.k=-(e.u+1);p.nr=0;p.rolle='herr';p.reich=e.u;p.stand=e.stufe===0?6:5;return p}
function hof(seed,e){var P=H();if(!P||P.AUS||!e.kultur)return[];var r=rang(e),L=[];
 for(var i=0;i<HOFZAHL[r];i++){var p=P.person(seed,5,e.u*8+i,e.kultur,Math.min(4,r+1));p.k=-(e.u+1);p.nr=1+i;p.rolle='hof';p.hof=HOF[i].id;p.zweig=HOF[i].zweig;
  p.reich=e.u;p.sys=e.sys;p.stand=e.stufe===0?6:5;L.push(p)}
 return L}
// Kurzangaben einer Einheit für eine Zeile
function kurz(hs,vk,orteA,V,u,seed,ON){var e=HR().info(hs,vk,orteA,u,seed,ON)[0];e.orte=V.oa[u+1]-V.oa[u];e.ast=V.ast[u];e.kinder=V.ka[u+1]-V.ka[u];return e}
function seite(n,s){var z=Math.max(1,Math.ceil(n/SEITE));s=Math.max(0,Math.min(z-1,s|0));return{s:s,n:z,von:s*SEITE,bis:Math.min(n,s*SEITE+SEITE)}}

// Antwort auf d = {frage:'reich', u, seite (Orte), seitev (Äste)} bzw. {frage:'ortreich', k}: Einheit, Kette, Herrscher, Hof, Äste und Orte seitenweise
function reich(seed,A,d,ON){if(AUS)return{fehler:'aus'};var hs=A&&A.hs;if(!hs||!hs.zahl||!hs.zahl[0])return{fehler:'keine Herrschaften'};
 var n=hs.zahl[0],u=d.frage==='ortreich'?(hs.ort&&hs.ort[d.k|0]||0)-1:d.u|0;if(u<0||u>=n)return{fehler:'keine Einheit'};
 var V=verzeichnis(A),kette=HR().info(hs,A.vk,A.orte,u,seed,ON),e=kette[0];e.orte=V.oa[u+1]-V.oa[u];e.ast=V.ast[u];e.kinder=V.ka[u+1]-V.ka[u];
 var K=kinder(V,u),SK=seite(K.length,d.seitev),O=orte(V,u),SO=seite(O.length,d.seite),ast=[],ort=[],i;
 for(i=SK.von;i<SK.bis;i++)ast.push(kurz(hs,A.vk,A.orte,V,K[i],seed,ON));
 for(i=SO.von;i<SO.bis;i++){var k=O[i],c=A.orte[k];ort.push({k:k,name:ON?ON.name(seed,c&0xffffff,c>>>24,A.vk):String(k),art:c>>>24,sitz:k===e.sitz})}
 return{einheit:e,kette:kette,herr:herr(seed,e),hof:hof(seed,e),ast:ast,astSeite:SK.s,astSeiten:SK.n,orte:ort,ortSeite:SO.s,ortSeiten:SO.n,ks:O.slice(0,20000)}}   // ks: alle Orte der Einheit (N15e5 Suchtstatistik)

var R={AUS:AUS,SEITE:SEITE,HOF:HOF,HOFZAHL:HOFZAHL,verzeichnis:verzeichnis,kinder:kinder,orte:orte,herr:herr,hof:hof,reich:reich};
if(typeof module!=='undefined'&&module.exports)module.exports=R;else root.AT3REICHSLEUTE=R;
})(typeof self!=='undefined'?self:this);
