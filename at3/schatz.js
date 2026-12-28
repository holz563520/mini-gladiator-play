// WAS DIE DATEI TUT: Die Rechnung der Schatzkammer (AT3 Schritt SC2, SCHATZKAMMER_FAHRPLAN.md, Schnittstelle Teil 1). self.AT3SCHATZ, nur Weltkern und Node. Nichts zu sehen:
// der Hauptkern fragt über kern.schatz() (kernstart.js) und fragt nur beim Ereignis at3:kassenbuch neu.
// LIEST NUR: SC zählt nie selbst und ändert nie Gold. Jede Zahl kommt aus AT3KASSENBUCH (kasse, tage, summe, sack, unterwegs) und AT3FINANZRAT (bild, sektoren); z.bau.gold wird nur gelesen,
// reserve() nie gerufen (tests/at3-sc2.cjs sucht danach und spielt mit einer eingefrorenen Kasse).
//  AB = Grenzen der zehn Füllstufen · stufe(gold, alt) → 1–10: hinauf sofort, hinunter erst unter 95 % der Grenze von alt (Vorbild tools/sc-stufen.cjs)
//  fuellung(gold7) → 0–4: leer · 1–99 · 100–499 · 500–1.999 · ab 2.000 · traene(aus, morgens) → 0–3: Ausgaben von heute gegen die Kasse am Morgen (5 %/100, 15 %/250, 40 %/500)
//  tag(z): kern.js ruft es nach jedem Tick (Uhr schon weitergestellt) und jedem Befehl, gleich nach dem Kassenbuch. Solange sich weder Kasse noch Viertelstunde ändern, kehrt es sofort um.
//   Sonst: Stufe (mit dem Spielraum nach unten), höchste Stufe, tiefster Stand, erste Münze; einmal je Spieltag (beim Tageswechsel) bester Tag, teuerste Ausgabe und Morgenstand.
//  bild(z) → alles für die Kammer, ändert nichts: {gold, haufen, unterwegs, reserve, stufe, hoechste, tag, heute:{ein, aus, rest}, verlauf:[[tag, gold]], seit, truhen:[{id, ein, voll}] immer acht,
//   abfluss, traene, sack:{summe, fest}, trauertag, stuecke:[{id, tag, gold, quelle}|null] immer sechs, buch:0|1}. gold = haufen + unterwegs (unterwegs ist nie größer als die Kasse).
//   truhen und abfluss: sieben Tage wie „The Books“; die acht ein zusammen sind genau dessen Einnahmen. buch:0 = kein Kassenbuch (?fi=0): nur die Kasse stimmt, Truhen zu.
//   stuecke: coin (erste Einnahme) · mistake (teuerste Ausgabe einer Quelle an einem Tag) · tooth (ab Stufe 7, gold = Grenze der höchsten Stufe) · best (bester Tag nach Ausgaben) · low (tiefster Kassenstand) · null (Vorhang).
// Spielstand: freiwilliges Feld z.sc {v, s: Stufe, h:[höchste Stufe, Tag], e: erste Münze [Tag, Gold, Quelle]|null, r: bester Tag [Tag, Gold]|null, t: teuerste Ausgabe [Tag, Gold, Quelle]|null,
//  n: tiefster Stand [Tag, Gold], m: Morgenstand [Tag, Gold]}. Höchstens 1 KB, nicht im Fingerabdruck. Alte Stände beginnen am Tag des ersten Ladens mit leeren Nischen; ein kaputtes Feld beginnt still neu.
// Notausschalter: ?sc=0 (und ?sc2=0): Datei wird nicht geladen, z.sc unberührt mitgespeichert, kern.schatz() liefert null.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports, SUCH=root.location&&root.location.search||'', AUS=/[?&]sc2?=0(?![0-9])/.test(SUCH);
var TAG=12000, VIERTEL=250, V=1, MAXB=1000, GROSS=9007199254740991;
var AB=[0,100,500,1500,3000,6000,12000,22000,35000,70000], VOLL=[1,100,500,2000], TRUHEN=['sand','raubgut','kunst','vieh','eisen','reste','plaene','sonst'], STUECKE=['coin','mistake','tooth','best','low',null];

// ── Reine Rechnung ──
function endlich(x){return typeof x==='number'&&x===x&&x!==Infinity&&x!==-Infinity}
function roh(g){var s=1,i;if(!endlich(g))return 1;for(i=1;i<AB.length;i++)if(g>=AB[i])s=i+1;return s}
function stufe(gold,alt){var s=roh(gold);return alt===Math.floor(alt)&&alt>=1&&alt<=AB.length&&s<alt&&endlich(gold)&&gold*20>=AB[alt-1]*19?alt:s}
function fuellung(g){var f=0,i;if(!endlich(g))return 0;for(i=0;i<VOLL.length;i++)if(g>=VOLL[i])f=i+1;return f}
function traene(aus,vor){if(!endlich(aus)||aus<100)return 0;vor=endlich(vor)&&vor>0?vor:0;return aus>=500&&aus*5>=vor*2?3:aus>=250&&aus*20>=vor*3?2:aus*20>=vor?1:0}

// ── Quellen der Zahlen ──
var versucht={};
function lade(name,datei){if(root[name])return root[name];if(NODE){try{return require('./'+datei)}catch(e){return null}}
 if(!versucht[datei]&&typeof root.importScripts==='function'){versucht[datei]=1;try{root.importScripts(datei+SUCH)}catch(e){}}return root[name]||null}
function KB(){var B=NODE?lade('AT3KASSENBUCH','kassenbuch.js'):root.AT3KASSENBUCH;return B&&!B.AUS?B:null}      // im Weltkern lädt weltkern.js das Buch; mit ?fi=0 gibt es keins
function FR(){return lade('AT3FINANZRAT','finanzrat.js')}
function goldVon(z){var b=z&&z.bau,g=b?b.gold:null;return endlich(g)?g:null}
function tagVon(t){return Math.floor(t/TAG)}

// ── Fortschreiben ──
var MERK=typeof WeakMap==='function'?new WeakMap():null;      // je Zustand: zuletzt gesehene Kasse und Einnahmen von heute; steht nie im Spielstand
function rekorde(S,d){var ein=0,aus=0,q,e,bq=null,ba=0;for(q in d.q){e=d.q[q]||[];ein+=+e[0]||0;aus+=+e[1]||0;if(e[1]>ba||(e[1]===ba&&ba>0&&q<bq)){ba=e[1];bq=q}}
 if(ein-aus>0&&(!S.r||ein-aus>S.r[1]))S.r=[d.tag,ein-aus];if(ba>0&&(!S.t||ba>S.t[1]))S.t=[d.tag,ba,String(bq).slice(0,40)]}
function tag(z){
 if(AUS||!z)return;var g=goldVon(z);if(g===null)return;var S=z.sc,c=MERK&&MERK.get(z);
 if(c&&c.S===S&&c.g===g&&z.tick<c.bis&&z.tick>=c.ab)return;
 var B=KB(),buch=!!(B&&z.fi),L=buch?B.tage(z,2):null,heute=L?L[L.length-1].tag:tagVon(z.tick),gestern=L&&L.length>1&&L[0].tag===heute-1?L[0].kasse:null,i,q;
 if(!S||typeof S!=='object'){var net=0;if(L){q=L[L.length-1].q;for(i in q)net+=q[i][0]-q[i][1]}S=z.sc={v:V,s:0,h:[0,heute],e:null,r:null,t:null,n:[heute,g],m:[heute,gestern!==null?gestern:g-net]}}
 // einmal je Spieltag: die Tage, die seit dem letzten Blick zu Ende gingen
 if(S.m[0]!==heute){if(buch&&S.m[0]<heute){var T=B.tage(z,Math.min(60,heute-S.m[0]+1));for(i=0;i<T.length;i++)if(T[i].tag>=S.m[0]&&T[i].tag<heute)rekorde(S,T[i])}S.m=[heute,gestern!==null?gestern:g]}
 var u=buch?B.unterwegs(z):0,s=stufe(Math.max(0,g-(u>0?u:0)),S.s);
 if(s!==S.s){S.s=s;if(s>S.h[0])S.h=[s,heute]}
 if(g<S.n[1])S.n=[heute,g];
 var ein=null;
 if(!S.e&&L){ein={};q=L[L.length-1].q;var bq=null,bd=0,d;for(i in q){ein[i]=q[i][0];if(c&&c.ein){d=q[i][0]-(c.tag===heute?c.ein[i]||0:0);if(d>bd||(d===bd&&bd>0&&i<bq)){bd=d;bq=i}}}
  if(bq){S.e=[heute,bd,String(bq).slice(0,40)];ein=null}}
 if(MERK)MERK.set(z,{S:S,g:g,tag:heute,ein:ein,ab:z.tick,bis:(Math.floor(z.tick/VIERTEL)+1)*VIERTEL})}

// ── Bild: alles für die Kammer, ändert nichts ──
function trauer(z,t){var T=z.tb&&z.tb.t,i,e;if(!Array.isArray(T))return 0;for(i=T.length-1;i>=0&&i>=T.length-60;i--){e=T[i];if(!e||typeof e.t!=='number')continue;if(e.t===t)return 1;if(e.t<t)break}return 0}
function stuecke(S,st){var h=S?Math.max(S.h[0],st):st;
 return[S&&S.e?{id:'coin',tag:S.e[0],gold:S.e[1],quelle:S.e[2]}:null,S&&S.t?{id:'mistake',tag:S.t[0],gold:S.t[1],quelle:S.t[2]}:null,
  S&&h>=7?{id:'tooth',tag:S.h[0]>=h?S.h[1]:null,gold:AB[h-1],quelle:null}:null,S&&S.r?{id:'best',tag:S.r[0],gold:S.r[1],quelle:null}:null,S&&S.n?{id:'low',tag:S.n[0],gold:S.n[1],quelle:null}:null,null]}
function bild(z){
 if(AUS||!z)return null;var g=goldVon(z);if(g===null)return null;
 var B=KB(),R=B&&z.fi?FR():null,buch=R?1:0,S=heil(z.sc)?z.sc:null,t=tagVon(z.tick),truhen=[],i,M={};
 var o={gold:g,haufen:Math.max(0,g),unterwegs:0,reserve:0,stufe:1,hoechste:1,tag:t,heute:{ein:0,aus:0,rest:0},verlauf:[[t,Math.max(0,g)]],seit:t,truhen:truhen,abfluss:0,traene:0,sack:{summe:0,fest:0},trauertag:0,stuecke:null,buch:buch};
 var morgens=S&&S.m[0]===t?S.m[1]:g;
 if(buch){var L=B.tage(z,14),ka=B.kasse(z),F=R.bild(L,ka,{tage:7}),h=B.summe(z,null,1),sk=R.sektoren(F),sa=B.sack(z),u=B.unterwegs(z),n=L.length;
  o.tag=t=L[n-1].tag;o.reserve=ka.reserve;o.seit=ka.seit;o.unterwegs=Math.max(0,Math.min(u>0?u:0,g));o.haufen=Math.max(0,g)-o.unterwegs;
  o.heute={ein:h.ein,aus:h.aus,rest:h.ein-h.aus};o.verlauf=F.verlauf;o.abfluss=F.aus;o.sack={summe:sa.summe,fest:sa.fest?1:0};
  for(i=0;i<sk.length;i++){var id=TRUHEN.indexOf(sk[i].id)<0?'sonst':sk[i].id;M[id]=(M[id]||0)+sk[i].ein}
  morgens=S&&S.m[0]===t?S.m[1]:n>1&&L[n-2].tag===t-1?L[n-2].kasse:g-o.heute.rest}
 for(i=0;i<TRUHEN.length;i++)truhen.push({id:TRUHEN[i],ein:M[TRUHEN[i]]||0,voll:buch?fuellung(M[TRUHEN[i]]||0):0});
 o.stufe=stufe(o.haufen,S?S.s:0);o.hoechste=S?Math.max(S.h[0],o.stufe):o.stufe;o.traene=traene(o.heute.aus,morgens);o.trauertag=trauer(z,t);o.stuecke=stuecke(S,o.stufe);return o}

// ── Spielstand ──
function ganz(v,min,max){return typeof v==='number'&&v===Math.floor(v)&&v>=min&&v<=max}
function paar(p,min,quelle){return Array.isArray(p)&&p.length===(quelle?3:2)&&ganz(p[0],0,GROSS)&&endlich(p[1])&&p[1]>=min&&p[1]<=GROSS&&(!quelle||(typeof p[2]==='string'&&p[2].length>0&&p[2].length<=40))}
function heil(d){try{return!!d&&typeof d==='object'&&d.v===V&&ganz(d.s,1,AB.length)&&Array.isArray(d.h)&&d.h.length===2&&ganz(d.h[0],d.s,AB.length)&&ganz(d.h[1],0,GROSS)
  &&(d.e===null||paar(d.e,1,1))&&(d.r===null||paar(d.r,1,0))&&(d.t===null||paar(d.t,1,1))&&paar(d.n,-GROSS,0)&&paar(d.m,-GROSS,0)&&JSON.stringify(d).length<=MAXB}catch(e){return false}}
function stand(S){return S?JSON.parse(JSON.stringify(S)):undefined}
// Laden: kaputt beginnt still neu (null, tag() legt das Feld frisch an). Lief die Uhr zurück, zählt der Morgen ab jetzt.
function ausStand(d,z){if(!heil(d))return null;var S={v:V,s:d.s,h:d.h.slice(),e:d.e&&d.e.slice(),r:d.r&&d.r.slice(),t:d.t&&d.t.slice(),n:d.n.slice(),m:d.m.slice()},g=goldVon(z);
 if(z&&typeof z.tick==='number'&&S.m[0]>tagVon(z.tick)&&g!==null)S.m=[tagVon(z.tick),g];return S}

var P={AUS:AUS,AB:AB,VOLL:VOLL,TRUHEN:TRUHEN,STUECKE:STUECKE,stufe:stufe,fuellung:fuellung,traene:traene,tag:tag,bild:bild,stand:stand,ausStand:ausStand,heil:heil};
if(NODE)module.exports=P;root.AT3SCHATZ=P;
})(typeof self!=='undefined'?self:typeof globalThis!=='undefined'?globalThis:this);
