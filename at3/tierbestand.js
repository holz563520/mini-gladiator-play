// WAS DIE DATEI TUT: Ferne Tierbestände je Region und Tiergruppe (AT3 Schritt T6d, AT3_GEBAEUDE.md 9a Punkt 2 „fern nur Bestandszahlen je Region und Tiergruppe“) und der Bezug der
// Tierereignisse (Wölfe in den Herden, Bär plündert Vorräte, gute Wildsaison, Rudel überfallen NPC-Karawanen) auf diese Bestände.
// Region = Gegend aus ortsereignisse.js: Block von `gegend` × `gegend` Erdzellen (Schlüssel ry × 4096 + rx), damit Bestände und Ereignisse dieselbe Fläche meinen.
// Grundbestand einer Region: einmal ihre Erdzellen (höchstens gegend², 625) nach Biom zählen und mit den Arten aus daten/tiere.json + daten/tierkatalog.json (Dichte, Herdengröße,
// Biome) zu „Tieren je Landkartenstück“ je Gruppe rechnen; klein gemerkt (Map, gedeckelt). Dazu ein Faktor je Epoche rein aus Seed, Region und Epoche: das Wild schwankt, die Raubtiere
// folgen dem Wild der Vorepoche (Räuber-Beute grob), nie unter `min` (Bestände werden geschont, nichts stirbt aus). Nichts im Spielstand, gleich ob Tag für Tag oder in einem Zug.
// Was der Spieler selbst erlegt oder fängt, bleibt nah in tiere.js (wächst dort nach); fern ist das gegen Hunderttausende Tiere je Region verschwindend und wird nicht abgezogen.
// Gruppen, Stufen und Ereignisse in daten/tierbestand.json (Vorschläge, Regel 11). Tierereignisse treffen nur NPC-Orte und NPC-Händler, nie Personen, Karawanen oder Gladiatoren des Spielers.
// Kerne: Marktkern (Ereignisse, Rudel, Auskunft „tb“ in der Marktantwort); Hauptkern nur Text (zeile). Kosten (Regel 14): je Region einmal ≤ 625 Zellen zählen, dann je Frage ein paar
// Würfe; Speicher ≤ `deckel` Regionen, unabhängig von der Weltgröße. Notausschalter ?t6d=0 (Marktkern lädt die Datei nicht, alles wie vor T6d).
(function(root){
'use strict';
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function zz(s,a,b,c){return mix(mix((s>>>0)^mix(Math.imul(a+1,0x9e3779b1)^Math.imul(b+1,0x85ebca6b)))+Math.imul(c+1,0xc2b2ae35))}
var AUS=!!(root.location&&/[?&]t6d=0/.test(root.location.search||''));
var ZP2=256, LAND_NICHT=[0,1,10,11,12];   // Kartenstücke je Erdzelle (16 × 16); Meer, Fluss, See, Eis zählen nicht als Land
// Daten: J = daten/tierbestand.json, arten = Arten aus tiere.json (und Katalog) [{id, gruppe, biome, dichte, herde, nahMensch}]
function daten(J,arten){var G=J.gruppen.map(function(g,i){return{id:g.id,i:i,aus:g.aus||null,arten:g.arten||null,st:g.stufen,lo:g.schwank[0],hi:g.schwank[1],folgt:null,fa:g.folgtAnteil||0,mensch:g.mensch==null?1:g.mensch,folgtId:g.folgt||null}}),gi={};
 G.forEach(function(g){gi[g.id]=g.i});G.forEach(function(g){if(g.folgtId!=null)g.folgt=gi[g.folgtId]});
 var D=new Float64Array(32*G.length);   // Tiere je Kartenstück je (Biom, Gruppe), wenn die ganze Zelle dieses Biom hat
 (arten||[]).forEach(function(s){if(!s||!(s.dichte>0)||!Array.isArray(s.biome))return;var h=Array.isArray(s.herde)?(s.herde[0]+s.herde[1])/2:1,v=s.dichte/1000*h;
  G.forEach(function(g){if(g.arten?g.arten.indexOf(s.id)<0:(g.aus||[]).indexOf(s.gruppe)<0)return;s.biome.forEach(function(b){if(b>=0&&b<32)D[b*G.length+g.i]+=v*g.mensch})})});
 return{J:J,G:G,gi:gi,D:D,R:J.gegend,E:J.epoche,min:J.min,deckel:J.deckel||4096,ru:J.rudel||null}}
// Katalogarten zu den Grundarten (wie tierkatalog.js; ?t4=0 → Katalog entsteht nicht)
function arten(TJ,KJ,ohneKatalog){return(TJ&&TJ.arten||[]).concat(!ohneKatalog&&KJ&&KJ.arten||[])}
function neu(TD,seed,A,GW){return{TD:TD,seed:seed>>>0,A:A,GW:GW,GH:Math.floor(A.bio.length/GW),B:new Map()}}
// ── Regionen ──
function regionVonZelle(Z,c){var R=Z.TD.R;return Math.floor(Math.floor(c/Z.GW)/R)*4096+Math.floor(c%Z.GW/R)}
function regionVon(Z,k){return regionVonZelle(Z,Z.A.orte[k]&0xffffff)}
function regionVonFeld(Z,x,y){var c=Math.floor(y/1024)*Z.GW+Math.floor(x/1024);return regionVonZelle(Z,c)}   // Feld der Welt (Erdzelle = 1.024 Felder)
// Grundbestand: {n: Landzellen, v: Tiere je Landkartenstück je Gruppe}
function basis(Z,r){var b=Z.B.get(r);if(b)return b;var TD=Z.TD,R=TD.R,NG=TD.G.length,rx=r%4096,ry=Math.floor(r/4096),v=new Float64Array(NG),n=0,x,y,g;
 for(y=ry*R;y<Math.min(Z.GH,ry*R+R);y++)for(x=rx*R;x<Math.min(Z.GW,rx*R+R);x++){var bi=Z.A.bio[y*Z.GW+x];if(LAND_NICHT.indexOf(bi)>=0)continue;n++;for(g=0;g<NG;g++)v[g]+=TD.D[bi*NG+g]}
 if(n)for(g=0;g<NG;g++)v[g]/=n;if(Z.B.size>=TD.deckel)Z.B.clear();b={n:n,v:v};Z.B.set(r,b);return b}
// Faktor einer Gruppe in Epoche e (rein aus Seed, Region, Gruppe, Epoche)
function faktor(Z,r,g,e){var G=Z.TD.G[g];if(e<0)e=0;var u=G.lo+(G.hi-G.lo)*(zz(Z.seed^0x7d6b,r,g,e)%10001)/10000;
 if(G.folgt!=null&&G.folgt!==g&&G.fa>0)u=(1-G.fa)*u+G.fa*faktor(Z,r,G.folgt,e-1);return u<Z.TD.min?Z.TD.min:u}
function gruppe(Z,g){return typeof g==='number'?g:Z.TD.gi[g]}
function stufeVon(G,w){var s=0;while(s<G.st.length&&w>=G.st[s])s++;return s}
// Bestand einer Gruppe in Region r am Spieltag t: {n: Tiere (grob), w: je Landkartenstück, stufe 0…4}
function bestand(Z,r,g,t){g=gruppe(Z,g);if(g==null)return null;var b=basis(Z,r),w=b.v[g]*faktor(Z,r,g,Math.floor(Math.max(0,t)/Z.TD.E));
 return{n:Math.round(w*b.n*ZP2),w:w,stufe:b.n?stufeVon(Z.TD.G[g],w):0}}
function stufe(Z,r,g,e){g=gruppe(Z,g);if(g==null)return 0;var b=basis(Z,r);return b.n?stufeVon(Z.TD.G[g],b.v[g]*faktor(Z,r,g,e)):0}
function stufeOrt(Z,k,g,e){return stufe(Z,regionVon(Z,k),g,e)}
// Auskunft für die Marktantwort: Stufen je Gruppe in der Region des Orts (klein, Zahlen)
function info(Z,k,t){var r=regionVon(Z,k),e=Math.floor(Math.max(0,t)/Z.TD.E);return Z.TD.G.map(function(G){return stufe(Z,r,G.i,e)})}
// Ortsereignisse (ortsereignisse.js) an die Bestände hängen: Z.tb(k, Gruppe, Epoche) → Stufe
function anOE(Z,OEZ){if(OEZ)OEZ.tb=function(k,g,e){return stufeOrt(Z,k,g,e)};return OEZ}
// Rudel greifen beladene NPC-Karawanen an (handel.js, wie B13 Banden; nie Spielerfahrten): Chance in ‰ für eine Fahrt ab Ort k
function rudelProm(Z,k,tage,abT){var U=Z.TD.ru;if(!U)return 0;var s=stufeOrt(Z,k,U.gruppe,Math.floor(Math.max(0,abT||0)/12000/Z.TD.E))-U.ab+1;if(s<=0)return 0;var p=U.prom*s*(1+U.jeTag*Math.max(0,tage));return p>U.max?U.max:p}
function rudelTrifft(Z,k,key,abT,tage){var p=rudelProm(Z,k,tage,abT);return p>0&&zz(Z.seed^0x76d0,key>>>0,abT>>>0)%1000<p}
// ── Hauptkern: Zeile fürs Stadtfenster ──
var TX=null,LAD=null;
function hole(json){if(!TX&&!LAD)LAD=json('sprache/tierbestand-en.json').then(function(j){TX=j},function(){LAD=null})}
function zeile(tb,T0){if(T0)TX=T0;if(!TX||!Array.isArray(tb)||!tb.length)return'';var T=[];TX.gruppen.forEach(function(id,i){var s=tb[i];if(s==null)return;var w=TX.stufen[s];if(w)T.push(w.replace(/\{g\}/g,TX.namen[id]||id))});
 return T.length?TX.zeile.replace(/\{l\}/g,T.join(', ')):''}
var TB={AUS:AUS,daten:daten,arten:arten,neu:neu,regionVon:regionVon,regionVonFeld:regionVonFeld,regionVonZelle:regionVonZelle,basis:basis,faktor:faktor,bestand:bestand,stufe:stufe,stufeOrt:stufeOrt,
 info:info,anOE:anOE,rudelProm:rudelProm,rudelTrifft:rudelTrifft,hole:hole,zeile:zeile};
if(typeof module!=='undefined'&&module.exports)module.exports=TB;root.AT3TIERBESTAND=TB;
})(typeof self!=='undefined'?self:this);
