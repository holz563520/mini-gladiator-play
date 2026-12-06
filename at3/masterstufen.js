// WAS DIE DATEI TUT: Ausbaustufen ohne Obergrenze (Schritt N12d2b3, Planzusatz Thomas 29.11.2026, Ziel 50.000 Besucher). Nach den festen Stufen aus
// daten/masterplan.json (First Loop … Grand Circuit) kommt jede weitere Stufe aus einer Regel statt aus einer Liste (Block „ohneEnde“): sie bringt mehr
// Besucher (besucherPlus), eine größere Geldreserve (reservePlus), Attraktionen reihum aus dem wachsenden Katalog als neues Viertel (Kampf, Tiere,
// Vergnügen: Fighting Pit, Slave Market, Hall of the Fallen, Beastrium, Dog Track, Menagerie, Oil & Massage, Theatre, Arena Baths; jedes Gebäude darf
// mehrfach stehen) und genau so viele Buden und Latrinen, wie die Erfolgsprüfung für die neue Besucherzahl verlangt (dazu je Stufe eine Nebenbude).
// Gebaut wird jede solche Stufe nur als Anbauring am gebauten Park (masterwachsen.js anbauen über masterpark.js wachsGebaut); der Rahmen wächst mit dem
// Park (rahmen(): Rechteck um alles Gebaute plus Rand), die Kosten wachsen also nur mit der Parkfläche, nie mit der Welt (Regel 14). Die Besucherzahl ist
// nur durch Gelände und Versorgung begrenzt: passt kein Anbau mehr, bleibt die Stufe stehen und sagt warum. Reine Rechnung ohne Bildschirm, jeder Kern.
// Erweitert wird nur bis zur Stufe nach der gebauten (erweitern(M,bis)), nie im Voraus. Alle Zahlen und Namen sind Vorschläge (Regel 11).
// Notausschalter ?n12d2b3=0 (Masterplan endet wie vorher nach Grand Circuit). Wiederverwendet: Stufenform aus masterplan.json, Versorgungsgruppen aus
// parkgrundriss.json, Anbau aus masterwachsen.js, Erfolgsprüfung aus masterplan.js.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n12d2b3=0/.test(root.location.search||''));
// Ersatzwerte, falls die Datentafel fehlt (parkbetrieb.js fragt ohne Tafel); Test at3-n12d2b3 prüft, dass sie mit daten/masterplan.json übereinstimmen
var DEF={besucherPlus:1000,reservePlus:500,schlange:6,attraktionenJe:2,rand:56,maxStufe:999};
var ROEM=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
function roem(n){var s='';ROEM.forEach(function(r){while(n>=r[0]){s+=r[1];n-=r[0]}});return s}
function E(M){var o=(M&&M.ohneEnde)||{},r={};for(var k in DEF)r[k]=typeof o[k]==='number'&&o[k]>0?o[k]:DEF[k];
 r.viertel=Array.isArray(o.viertel)?o.viertel:[];r.versorgung=o.versorgung||{};r.extra=Array.isArray(o.extra)?o.extra:[];r.an=o.an!==false&&!AUS;return r}
function an(M){return E(M).an&&!!(M&&M.ohneEnde&&M.stufen&&M.stufen.length)}
function basis(M){return M.ohneEnde&&M.ohneEnde.ab>1?M.ohneEnde.ab-1:4}
function MAXS(M){return an(M)?E(M).maxStufe:basis(M||{})}

// ── Besucher einer Stufe n (1-basiert): fest aus der Tafel, danach je Stufe besucherPlus mehr ──
function besucher(M,n){var b=M&&M.stufen?basis(M):4,e=E(M);if(M&&M.stufen&&n<=M.stufen.length)return M.stufen[n-1].besucher|0;
 var last=M&&M.stufen?M.stufen[b-1].besucher|0:3000;return last+e.besucherPlus*Math.max(0,n-b)}

// ── Eine Stufe n (1-basiert, n > basis) aus der Regel; vorher = alle Stufen davor (für die Zählung der Buden) ──
function stufe(M,n,vorher){var e=E(M),b=basis(M),last=M.stufen[b-1],k=n-b-1,V=e.viertel,PW=(M.werte&&M.werte.proBude)||{};
 var v=V.length?V[k%V.length]:null,zyk=V.length?Math.floor(k/V.length):k,neu=[];
 if(v&&v.ids&&v.ids.length)for(var a=0;a<e.attraktionenJe;a++)neu.push(v.ids[(zyk*e.attraktionenJe+a)%v.ids.length]);
 var bes=(last.besucher|0)+e.besucherPlus*(n-b),gruppe={},hat={};
 Object.keys(e.versorgung).forEach(function(g){hat[g]=0;(e.versorgung[g]||[]).forEach(function(id){gruppe[id]=g})});
 (M.gruppenAlle||[]).forEach(function(x){if(!gruppe[x[0]])gruppe[x[0]]=x[1]});
 vorher.forEach(function(st){(st.neu||[]).forEach(function(id){var g=gruppe[id];if(g)hat[g]=(hat[g]|0)+1})});
 Object.keys(e.versorgung).forEach(function(g){var L=e.versorgung[g]||[],soll=Math.max(1,Math.ceil(bes/Math.max(1,PW[g]||1)));for(var i=0;hat[g]<soll&&L.length;i++){neu.push(L[(hat[g]+k)%L.length]);hat[g]++}});
 if(e.extra.length)neu.push(e.extra[k%e.extra.length]);
 return{nr:n,id:'sprawl-'+n,name:(v?v.name:'Sprawl')+' '+roem(zyk+2),grundriss:'ring',besucher:bes,schlange:e.schlange,
  reserve:(last.reserve|0)+e.reservePlus*(n-b),neu:neu,viertel:v?v.viertel:null,ohneEnde:true}}

// ── M (Kopie) um die Stufen bis „bis“ (1-basiert) verlängern; die festen Stufen bleiben unverändert ──
function erweitern(M,bis){if(!an(M))return M;var b=basis(M),mx=MAXS(M);bis=Math.min(bis|0,mx);if(bis<=M.stufen.length)return M;
 if(M.stufen.length>b)M.stufen=M.stufen.slice(0,b);
 // Versorgungsgruppen aller Buden (auch die der festen Stufen) aus parkgrundriss.json, wenn sie mitgegeben wurde (M.gruppenAlle), sonst aus ohneEnde
 for(var n=b+1;n<=bis;n++)M.stufen.push(stufe(M,n,M.stufen));return M}
function gruppen(M,P){if(M&&P&&P.versorgung){var L=[];Object.keys(P.versorgung).forEach(function(g){P.versorgung[g].forEach(function(id){L.push([id,g])})});M.gruppenAlle=L}return M}

// ── Rahmen um den gebauten Park (Welt-Umrundung in x): {x,y,w,h} mit Mitte und Rand; d = bisheriger Rahmen (nie kleiner) ──
var WX=64*9600;
function um(X){X%=WX;return X<0?X+WX:X}
function rahmen(k,d,M){var e=E(M),x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,i;function f(X,Y){var dx=um(X-k.x0);if(dx>WX/2)dx-=WX;if(dx<x0)x0=dx;if(dx>x1)x1=dx;if(Y<y0)y0=Y;if(Y>y1)y1=Y}
 k.bauten.forEach(function(b){f(k.x0+b.x,k.y0+b.y);f(k.x0+b.x+b.w-1,k.y0+b.y+b.h-1);[b.ein,b.aus].forEach(function(p){if(p)f(k.x0+p[0],k.y0+p[1])})});
 for(i=0;i<k.wege.length;i+=2)f(k.wege[i],k.wege[i+1]);if(x0>x1)return d;
 var w=Math.max(d.w|0,x1-x0+1+2*e.rand),h=Math.max(d.h|0,y1-y0+1+2*e.rand);
 return Object.assign({},d,{x:um(k.x0+Math.round((x0+x1)/2)),y:Math.round((y0+y1)/2),w:w,h:h})}
// Standortsuche im gewachsenen Rahmen erlauben (sonst „too_big“): suchFlaecheMax mindestens Rahmen plus 48 Felder je Seite (für den größeren Rahmen aus SB20)
function datenFuer(D,d){var F=(d.w+96)*(d.h+96),P=D.P;if(P&&P.werte&&(P.werte.suchFlaecheMax||65536)>=F)return D;
 var P2=Object.assign({},P,{werte:Object.assign({},P.werte,{suchFlaecheMax:F})});return Object.assign({},D,{P:P2})}

// ── masterpark.js: alles für eine Anfrage bei gebautem Park ab der letzten festen Stufe; null = nichts zu tun (vorher wie bisher) ──
// Statt den ganzen Masterplan auf dem großen Rahmen neu zu rechnen (sinnlos, alle festen Stufen stehen; wäre „too_big“), gilt ein Plan ohne Vorschläge:
// die nächste Stufe kommt nur als Anbau (masterpark.js anbauGrenze/wachsGebaut).
function vorbereiten(k,d,D,M){if(!k||!k.stufe||!an(M)||k.stufe<basis(M))return null;gruppen(M,D.P);erweitern(M,k.stufe+1);
 var d2=rahmen(k,d,M);return{d:d2,D:datenFuer(D,d2),M:M,plan:{ok:true,top:basis(M)-1,dir:null,ohneEnde:true,stufen:M.stufen.map(function(st){return{name:st.name,grund:'later',korridore:[],vorschlag:null}})}}}
// Nach der Auswertung: Stufen ohne Plan heißen „later“ (hinter der nächsten) bzw. „annex“ (die nächste, solange der Anbau noch nicht gefunden ist)
function nachher(e,M){if(!e||!e.stufen)return e;var b=basis(M);e.stufen.forEach(function(st,i){if(st.gebaut&&!st.passt)st.grund='built';if(i<b||st.gebaut||st.passt)return;
 st.grund=e.pruef&&e.pruef.gruen&&i===e.gebaut&&e.naechste==null?'no_annex_fit':'later'});return e}

var ST={an:an,basis:basis,besucher:besucher,stufe:stufe,erweitern:erweitern,gruppen:gruppen,rahmen:rahmen,datenFuer:datenFuer,vorbereiten:vorbereiten,nachher:nachher,
 maxStufe:MAXS,roem:roem,DEF:DEF,aus:function(){return AUS}};
root.AT3STUFEN=ST;if(typeof module!=='undefined'&&module.exports)module.exports=ST;
})(typeof self!=='undefined'?self:typeof window!=='undefined'?window:globalThis);
