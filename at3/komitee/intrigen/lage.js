// WAS DIE DATEI TUT: Die Lage des Intrigenplaners Cassian Voss (AT3 Schritt PM1, INTRIGENPLANER_FAHRPLAN.md; self.AT3PMLAGE). Weltkern, dazu Node für den Test. Reine Rechnung, im Spiel noch nirgends geladen.
// orte(z, tag) → höchstens 12 Ortsnummern für den heutigen Botengang: reihum, nächste zuerst, aus den Orten in zwei Tagesreisen zu Fuß um den Ludus (z.gla.sx/sy, gleiche Rechnung wie angriffzug.js weit und ticks,
//   Ortspunkt = Mitte der Zelle). Derselbe Ort kommt frühestens nach 14 Tagen wieder. Gleicher Tag = gleiche Liste. Liegen mehr als 168 Orte im Ring, gehen 8 Gänge am Tag an die 112 nächsten (alle 14 Tage)
//   und 4 reihum an den Rest, damit das Nahe frisch bleibt. In der nahen Bahn kommen Städte und Häfen vor den Dörfern.
// lies(z, antwort, leute) → [{k, name, tage, luecken:[{w, g, isst, macht, preis, vorrat, hebel}], betriebe:[{typ, name, n, wert, basis, pmin, wankt}], leute:[{nr, rolle, haus, alter, name}]}].
//   antwort = Liste der Antworten von marktkern.js hebelInfo (Hebel „info“), eine je Ort (oder {a:[…]}); Leeres und Orte außer Reichweite fallen weg. Jede Zahl ist die Zahl aus hebelInfo:
//   isst = be, macht = an, vorrat = v, preis = b × p, hebel = zKauf / p (Preis bei leerem Lager gegen heute). Kein zweiter Wirtschaftskern, nichts wird geschätzt.
//   Lücke: der Ort isst mehr, als er macht, und die Rechnung bewegt den Preis (hebel ≥ HEBEL, Regel 10). Je Warengruppe nur die größte, weil Vorrat und Preis je Gruppe gelten.
//   Betrieb wankt: pmin ≤ PLEITE (dieselbe Zahl wie daten/hebel.json betrieb.pleiteP; der Bote darf sie als antwort.pleiteP mitgeben).
//   leute (wahlweise) = {ort(k) → Überblick von stadtleute.js ueberblick(O, M, true) oder null, name(p)}: daraus der Chef und die Leiter der genannten Betriebe, nur Erwachsene. Ohne leute bleibt die Liste leer; niemand wird erfunden.
//   Was er gelesen hat, merkt er sich klein in z.pm.lage (höchstens MERK Orte, die besten zuerst, Zahlen auf drei Stellen, Leute als Nummer), Felder lage und zuletzt in z.pm gehören diesem Teil, der Rest PM2 (buch.js).
// ziele(z, tag) → alle brauchbaren Ziele aus dem Gemerkten, bestes zuerst: {art:'luecke'|'betrieb', k, name, tage, alt (Tage seit dem Lesen), wert 0–100, …Zahlen (Betrieb: betrieb = Name, tagwert = wert aus hebelInfo), leute:[{nr, rolle, haus, alter}]}. Wertung: wie groß die Lücke ist, wie nah der Ort liegt, ob der Spieler dort schon war, wie alt die Nachricht ist
//   (stadtruf.js bekannt, falls geladen). Sätze stehen hier keine; die Texte kommen mit PM4.
// Kosten: der Ring einmal je Welt und Startplatz (ein Gang über die Ortsliste, danach gemerkt), je Spieltag nur die höchstens 12 Antworten; nichts je Bild, nichts je Tick. Notausschalter ?pm=0 und ?pm1=0: orte, lies und ziele geben [].
// Zahlen sind Vorschläge (Regel 11, Empfehlung ohne Rückfrage): WEIT, JE_TAG, JE_NAH, PAUSE, HEBEL, MIN_GOLD, MERK, FRISCH, MAX_ABZUG und die Gewichte der Wertung.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';
var AUS=/[?&]pm=0(?![0-9])/.test(Q)||/[?&]pm1=0(?![0-9])/.test(Q);
var TAG=12000,GW=600,ZF=1024,WX=GW*ZF,UMWEG=13,TEMPO=20,MIN_T=1200;   // wie angriffzug.js (Straße 1,3 × Luftlinie, zu Fuß 20, mindestens 1.200 Ticks)
var WEIT=2,JE_TAG=12,JE_NAH=8,PAUSE=14,HEBEL=1.2,MIN_GOLD=10,PLEITE=0.6,MERK=16,FRISCH=2,MAX_ABZUG=15,MAX_L=2,MAX_B=2,MAX_P=3,ERWACHSEN=18;
var G_GROSS=50,G_HEBEL=15,G_NAH=25,G_BEKANNT=10,GOLD_VOLL=1000;   // Wertung 0–100

function AZ(){return root.AT3ANGRIFFZUG||null}
function ticks(d){var a=AZ();return a&&a.ticks?a.ticks(d):Math.max(MIN_T,Math.ceil(d*UMWEG/TEMPO))}
function r3(x){return Math.round(x*1000)/1000}

// ── Ring: Orte in WEIT Tagesreisen, nächster zuerst; einmal je Welt und Startplatz ──
var RING=null;
function ring(z){var w=z&&z.wg,A=w&&w.ans,g=z&&z.gla;if(!A||!A.kopf||!A.orte||!g)return null;
 var key=(w.seed>>>0)+':'+(w.gen|0)+':'+(g.sx|0)+':'+(g.sy|0)+':'+A.kopf[0];if(RING&&RING.key===key)return RING;
 var n=A.kopf[0],L=[],T={},max=WEIT*TAG;
 for(var k=0;k<n;k++){var c=A.orte[k]&0xFFFFFF,dx=Math.abs((c%GW+0.5)*ZF-g.sx);dx=Math.min(dx,WX-dx);var d=Math.max(dx,Math.abs((Math.floor(c/GW)+0.5)*ZF-g.sy));
  if(d*UMWEG/TEMPO>max)continue;var t=ticks(d);if(t<=max)L.push([t,k])}
 L.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});
 var K=L.map(function(e){T[e[1]]=Math.round(e[0]*100/TAG)/100;return e[1]});
 // Zwei Bahnen, sobald der Ring für eine Runde in PAUSE Tagen zu groß ist: die NAH nächsten Orte alle PAUSE Tage (JE_NAH am Tag), der Rest reihum mit den übrigen Gängen
 var zwei=K.length>PAUSE*JE_TAG,nah=zwei?PAUSE*JE_NAH:K.length,fern=K.length-nah,pos={};K.forEach(function(k,i){pos[k]=i});
 // In der nahen Bahn zuerst Städte und Häfen (Art 2 bis 4 der Erde), dann die Dörfer, je nächster zuerst: so kennt er schon am ersten Tag Orte, in denen sich etwas bewegen lässt
 K=K.slice(0,nah).sort(function(a,b){return((A.orte[a]>>>24)===1)-((A.orte[b]>>>24)===1)||pos[a]-pos[b]}).concat(K.slice(nah));
 RING={key:key,k:K,tage:T,nah:nah,zyk:zwei?PAUSE:Math.max(PAUSE,Math.ceil(K.length/JE_TAG)),zykFern:zwei?Math.max(PAUSE,Math.ceil(fern/(JE_TAG-JE_NAH))):0};return RING}

function pm(z){if(!z.pm||typeof z.pm!=='object')z.pm={};return z.pm}
function orte(z,tag){if(AUS)return[];var R=ring(z);if(!R||!R.k.length)return[];tag=tag|0;
 var P=pm(z),u=P.zuletzt;if(!Array.isArray(u)||u.length<2||!(u[0]<=tag)){u=P.zuletzt=[tag,tag]}else u[1]=tag;   // [erster Tag, letzter Tag]
 var d=tag-u[0],j=d%R.zyk;if(!R.zykFern)return R.k.slice(j*JE_TAG,j*JE_TAG+JE_TAG);
 var f=JE_TAG-JE_NAH,i=R.nah+(d%R.zykFern)*f;return R.k.slice(j*JE_NAH,j*JE_NAH+JE_NAH).concat(R.k.slice(i,i+f))}

// ── Lesen einer Antwort von hebelInfo ──
function liste(x){return Array.isArray(x)?x:[]}
function luecken(info){var B={};liste(info.waren).forEach(function(w){if(!w||typeof w.id!=='string'||!(w.be>w.an)||!(w.p>0)||!(w.zKauf>=HEBEL*w.p))return;
  var e={w:w.id,g:w.g,isst:w.be,macht:w.an,preis:r3(w.b*w.p),vorrat:w.v,hebel:r3(w.zKauf/w.p)},gold=(w.be-w.an)*w.b*w.p,a=B[w.g];
  if(gold>=MIN_GOLD&&(!a||gold>a[0]||(gold===a[0]&&w.id<a[1].w)))B[w.g]=[gold,e]});
 return Object.keys(B).map(function(g){return B[g]}).sort(function(a,b){return b[0]-a[0]||(a[1].w<b[1].w?-1:1)}).slice(0,MAX_L).map(function(a){return a[1]})}
function betriebe(info,pl){return liste(info.betriebe).filter(function(b){return b&&b.n>0&&b.wert>0&&b.pmin>0}).map(function(b){return{typ:b.typ,name:b.name,n:b.n,wert:b.wert,basis:b.basis,pmin:b.pmin,wankt:b.pmin<=pl?1:0}})
 .sort(function(a,b){return b.wankt-a.wankt||b.wert*b.n-a.wert*a.n||(a.typ<b.typ?-1:1)}).slice(0,MAX_B)}
function leuteVon(k,B,L){if(!L||typeof L.ort!=='function')return[];var U=null;try{U=L.ort(k)}catch(e){}if(!U||!U.chef)return[];var R=[],hat={};
 function dazu(p,rolle,haus){if(!p||!(p.alter>=ERWACHSEN)||hat[p.nr]||R.length>=MAX_P)return;hat[p.nr]=1;R.push({nr:p.nr,rolle:rolle,haus:haus,alter:p.alter,name:L.name?String(L.name(p)||''):''})}
 dazu(U.chef,'chef','');
 B.forEach(function(b){for(var G=liste(U.geb),i=0;i<G.length;i++){var g=G[i];if(g.id===b.typ&&g.kopfP){dazu(g.kopfP,'kopf',g.id);break}}});return R}

function bekannt(z){var S=root.AT3STADTRUF,M={};if(!S||!S.antwort)return M;try{var a=S.antwort(z,{liste:1});(a&&a.bekannt||[]).forEach(function(k){M[k|0]=1})}catch(e){}return M}
function goldL(l){return(l.isst-l.macht)*l.preis}
function gross(gold){return Math.min(1,Math.log(1+Math.max(0,gold))/Math.log(1+GOLD_VOLL))}
function wertL(l,tage,bek){return Math.round(G_GROSS*gross(goldL(l))+G_HEBEL*Math.min(1,Math.max(0,l.hebel-1))+G_NAH*Math.max(0,1-tage/WEIT)+(bek?G_BEKANNT:0))}
function wertB(b,tage,bek){return Math.round(G_GROSS*gross(b.wert*b.n)+G_HEBEL*Math.min(1,Math.max(0,1-b.pmin))+G_NAH*Math.max(0,1-tage/WEIT)+(bek?G_BEKANNT:0))}

function lies(z,antwort,L){if(AUS||!z)return[];var R=ring(z);if(!R)return[];
 var A=Array.isArray(antwort)?antwort:antwort&&Array.isArray(antwort.a)?antwort.a:[],pl=antwort&&antwort.pleiteP>0?+antwort.pleiteP:PLEITE,E=[],hat={};
 A.slice(0,JE_TAG).forEach(function(info){if(!info||typeof info!=='object')return;var k=info.k|0;if(R.tage[k]==null||hat[k])return;hat[k]=1;
  var B=betriebe(info,pl);E.push({k:k,name:String(info.name||''),tag:info.tag|0,tage:R.tage[k],luecken:luecken(info),betriebe:B,leute:leuteVon(k,B,L)})});
 E.sort(function(a,b){return a.k-b.k});merke(z,E);return E}

// ── Gedächtnis z.pm.lage: höchstens MERK Orte, klein gehalten (Zahlen auf drei Stellen, Leute nur als Nummer; rund 3 KB) ──
// Eintrag: [k, name, tag, tage, [[w, g, isst, macht, preis, vorrat, hebel]], [[typ, name, n, wert, basis, pmin]] (nur wankende), [[nr, rolle 0 Chef | 1 Leiter, haus, alter]]]
function pack(e){return[e.k,e.name,e.tag,e.tage,e.luecken.map(function(l){return[l.w,l.g,r3(l.isst),r3(l.macht),l.preis,l.vorrat,l.hebel]}),
 e.betriebe.filter(function(b){return b.wankt}).map(function(b){return[b.typ,b.name,b.n,r3(b.wert),r3(b.basis),b.pmin]}),e.leute.map(function(p){return[p.nr,p.rolle==='chef'?0:1,p.haus,p.alter]})]}
function gut(m){return Array.isArray(m)&&m.length===7&&Array.isArray(m[4])&&Array.isArray(m[5])&&Array.isArray(m[6])}
function lMemo(a){return{w:a[0],g:a[1],isst:a[2],macht:a[3],preis:a[4],vorrat:a[5],hebel:a[6]}}
function bMemo(a){return{typ:a[0],betrieb:a[1],n:a[2],tagwert:a[3],basis:a[4],pmin:a[5]}}
function abzug(alt){return Math.min(MAX_ABZUG,Math.max(0,Math.floor(alt/FRISCH)))}   // Altes zählt weniger: ein Punkt je FRISCH Tage
function bester(m,bek,tag){var w=0;m[4].forEach(function(a){w=Math.max(w,wertL(lMemo(a),m[3],bek))});m[5].forEach(function(a){var b=bMemo(a);b.wert=b.tagwert;w=Math.max(w,wertB(b,m[3],bek))});return w-abzug(tag-m[2])}
function merke(z,E){if(!E.length)return;var P=pm(z),R=ring(z),bek=bekannt(z),neu={},tag=0,alt=(R.zykFern||R.zyk)+1;E.forEach(function(e){neu[e.k]=1;if(e.tag>tag)tag=e.tag});
 var M=(Array.isArray(P.lage)?P.lage:[]).filter(function(m){return gut(m)&&!neu[m[0]]&&tag-m[2]<=alt});
 E.forEach(function(e){var m=pack(e);if(m[4].length||m[5].length)M.push(m)});
 var W=M.map(function(m){return[bester(m,bek[m[0]],tag),m]});W.sort(function(a,b){return b[0]-a[0]||a[1][0]-b[1][0]});P.lage=W.slice(0,MERK).map(function(a){return a[1]})}

function ziele(z,tag){if(AUS||!z||!z.pm||!Array.isArray(z.pm.lage))return[];tag=tag|0;var bek=bekannt(z),Z=[];
 z.pm.lage.forEach(function(m){if(!gut(m))return;var b=bek[m[0]]?1:0,alt=Math.max(0,tag-m[2]),ab=abzug(alt),
  leute=m[6].map(function(p){return{nr:p[0],rolle:p[1]?'kopf':'chef',haus:p[2],alter:p[3]}});
  function dazu(art,x,wert){x.art=art;x.wert=Math.max(0,wert-ab);x.k=m[0];x.name=m[1];x.tage=m[3];x.alt=alt;x.bekannt=b;x.leute=leute;Z.push(x)}
  m[4].forEach(function(a){var l=lMemo(a);l.gold=r3(goldL(l));dazu('luecke',l,wertL(l,m[3],b))});
  m[5].forEach(function(a){var g=bMemo(a);g.wert=g.tagwert;var w=wertB(g,m[3],b);dazu('betrieb',g,w)})});
 Z.sort(function(a,b){return b.wert-a.wert||a.k-b.k||(a.art<b.art?1:a.art>b.art?-1:0)||(String(a.w||a.typ)<String(b.w||b.typ)?-1:1)});return Z}

var P={AUS:AUS,WEIT:WEIT,JE_TAG:JE_TAG,PAUSE:PAUSE,HEBEL:HEBEL,MIN_GOLD:MIN_GOLD,PLEITE:PLEITE,MERK:MERK,JE_NAH:JE_NAH,orte:orte,lies:lies,ziele:ziele,ring:function(z){var R=ring(z);return R?{k:R.k.slice(),tage:R.tage,nah:R.nah,zyk:R.zyk,zykFern:R.zykFern}:null}};
if(NODE)module.exports=P;else root.AT3PMLAGE=P;
})(typeof self!=='undefined'?self:globalThis);
