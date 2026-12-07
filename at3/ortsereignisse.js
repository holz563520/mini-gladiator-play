// WAS DIE DATEI TUT: Ereignisse in den Ortsbilanzen (AT3 Schritt B11d, AT3_GEBAEUDE.md 5 Punkt 6 „Ereignisse statt Dauerprüfung“, Neuausrichtung 5.4, 9a.1, 14.1).
// Datensatz und Tagesrechnung je Ort (markt.js, stadtrechnung.js), die Rechnung reihum im Hintergrundkern (marktkern.js), Handelsflüsse (handel.js) und das sichtbare Stadtbild gibt es
// schon; in der Natur passierte aber nie etwas. Jetzt trifft eine Missernte, Viehseuche oder Rekordernte eine ganze Gegend (alle Orte, die davon leben), eine Seuche, ein
// Grubenunglück oder ein Fest einen einzelnen Ort: Angebot bzw. Bedarf einzelner Warengruppen ändern sich für 10–20 Spieltage, Preise, Versorgung, Händler und der Einkauf des Parks folgen
// von selbst. Nur Ursachen in der Natur oder im Ort selbst, kein Angriff auf den Spieler; Streit zwischen Reichen bleibt in handel.js (Fehden) und in Phase D/P.
// Reine Folge aus Seed, Gegend bzw. Ort und Spieltag (wie Wachstum und Fehden): nichts im Spielstand, gleich ob Tag für Tag oder in einem Zug gerechnet. Darum beginnen und enden
// Ereignisse nur an Epochengrenzen (markt.bis springt in Ruhe höchstens bis dorthin). Haken M.ere(k, t) in markt.bis liefert {a, b} (Faktoren je Gruppe) oder null.
// Kerne: Marktkern. Kosten: je Ort einmal je Epoche ein paar Würfe, sonst ein Vergleich; Speicher 5 Byte je Ort. Zahlen in daten/ortsereignisse.json (Vorschläge, Regel 11).
// Anzeige im Hauptkern: satz() für das Stadtfenster und den Verwalter (Texte sprache/ortsereignisse-en.json). Notausschalter ?b11=0.
(function(root){
'use strict';
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function zz(s,a,b,c){return mix(mix((s>>>0)^mix(Math.imul(a+1,0x9e3779b1)^Math.imul(b+1,0x85ebca6b)))+Math.imul(c+1,0xc2b2ae35))}
function daten(J,MD){var G=MD.NG;function fak(o){var f=new Float64Array(G).fill(1);Object.keys(o||{}).forEach(function(id){if(MD.gi[id]!=null)f[MD.gi[id]]=o[id]});return f}
 var A=J.arten.map(function(x){return{id:x.id,wo:x.wo,los:x.los,d:x.dauer,w:{a:fak(x.an),b:fak(x.be)},nur:(x.nur||[]).map(function(id){return MD.gi[id]}).filter(function(g){return g!=null}),leit:x.leit||null,abG:x.abG|0}});
 return{J:J,A:A,gegend:A.filter(function(x){return x.wo==='gegend'}),ort:A.filter(function(x){return x.wo==='ort'})}}
// Zustand: A = Erde (orte), leit(k) → {g, leit: [Kennungen]} (nur gefragt, wenn ein örtliches Ereignis fällig ist), GW = Erdzellen je Reihe
function neu(ED,seed,A,n,M,ort,GW){return{ED:ED,seed:seed>>>0,A:A,n:n,M:M,ort:ort,GW:GW,ep:new Int32Array(n).fill(-1),typ:new Uint8Array(n)}}
function wurf(L,h){var s=0,i;for(i=0;i<L.length;i++)s+=L[i].los;h%=s;for(i=0;i<L.length;i++){if(h<L[i].los)return L[i];h-=L[i].los}return L[0]}
// Läuft in Runde r am Abschnitt q (0…runde−1) das Ereignis mit den Würfen aus kennung? Rückgabe Art oder null
function lauf(Z,L,ch,r,q,kenn,salz){var J=Z.ED.J;if(zz(Z.seed,kenn,r,salz)%100>=ch)return null;var x=wurf(L,zz(Z.seed,kenn,r,salz+1)),h=zz(Z.seed,kenn,r,salz+2),d=x.d[0]+h%(x.d[1]-x.d[0]+1),v=(h>>>8)%(J.runde-d+1);return q>=v&&q<v+d?x:null}
function passt(Z,x,k){var M=Z.M,o=k*M.NG;if(x.nur.length&&!x.nur.some(function(g){return M.an[o+g]>0}))return false;if(!x.leit&&!x.abG)return true;var b=Z.ort(k);return b.g>=x.abG&&(!x.leit||b.leit.some(function(id){return x.leit.indexOf(id)>=0}))}
function gegendVon(Z,k){var c=Z.A.orte[k]&0xffffff,R=Z.ED.J.gegend;return Math.floor(Math.floor(c/Z.GW)/R)*4096+Math.floor(c%Z.GW/R)}
function rechne(Z,k,e){var J=Z.ED.J;if(e<J.ab)return 0;var r=Math.floor(e/J.runde),q=e%J.runde,x=lauf(Z,Z.ED.gegend,J.chance.gegend,r,q,gegendVon(Z,k),11);
 if(!x||!passt(Z,x,k)){x=lauf(Z,Z.ED.ort,J.chance.ort,r,q,Z.A.orte[k]&0xffffff,23);if(x&&!passt(Z,x,k))x=null}return x?Z.ED.A.indexOf(x)+1:0}
function typ(Z,k,t){var e=Math.floor(Math.max(0,t)/Z.ED.J.epoche);if(Z.ep[k]!==e){Z.typ[k]=rechne(Z,k,e);Z.ep[k]=e}return Z.typ[k]}
function wirkung(Z,k,t){var x=typ(Z,k,t);return x?Z.ED.A[x-1].w:null}
// Auskunft: laufendes Ereignis {id, wo, rest} (rest = Spieltage bis zum Ende) oder null
function info(Z,k,t){var x=typ(Z,k,t);if(!x)return null;var E=Z.ED.J.epoche,e=Math.floor(Math.max(0,t)/E),f=e+1;while(f<e+4&&rechne(Z,k,f)===x)f++;return{id:Z.ED.A[x-1].id,wo:Z.ED.A[x-1].wo,rest:f*E-t}}
// ── Hauptkern ──
var TX=null,LAD=null;
function hole(json){if(!TX&&!LAD)LAD=json('sprache/ortsereignisse-en.json').then(function(j){TX=j},function(){LAD=null})}
function satz(er,name,T0){if(T0)TX=T0;if(!er||!TX||!TX[er.id])return'';return TX[er.id].replace(/\{ort\}/g,name||'?').replace(/\{t\}/g,er.rest)}
// Nachrichten des Verwalters aus der Preisantwort [{name, er}]: je Ereignis einer Gegend nur ein Satz, höchstens 3
function neues(L){var da={},R=[];(L||[]).forEach(function(x){if(!x.er||x.er.wo==='gegend'&&da[x.er.id])return;da[x.er.id]=1;var s=satz(x.er,x.name);if(s&&R.length<3)R.push(s)});return R}
var OE={daten:daten,neu:neu,typ:typ,wirkung:wirkung,info:info,rechne:rechne,hole:hole,satz:satz,neues:neues};
if(typeof module!=='undefined'&&module.exports)module.exports=OE;root.AT3EREIGNIS=OE;
})(typeof self!=='undefined'?self:this);
