// WAS DIE DATEI TUT: Das Tieralbum (AT3 Schritt CE1, BESTIENTAFEL_FAHRPLAN.md „Cage 'Em All“): welche Tierarten und Rassen schon einmal im Beastrium waren, nach Männchen und Weibchen.
// Nur Rechnung im Weltkern, geladen von gladiatoren.js, sobald Zwinger oder Hahnenhof stehen. Anzeige: Tafel (CE3), Liste (CE4), Käfigkarte (CE5), Hähne (CE6).
//   eintragen(z,{klasse, art, rasse, weib})  true, wenn der Haken neu ist. art = Kennung aus tiere.json/tierkatalog.json, rasse = Kennung aus hund.js oder rassen.js
//   liste(z)      {prozent, hat, alle, klassen:[{id, hat, alle}], coop, arten:[{id, klasse, name, gefahr, biome, neu, haken:[{g, st, tag, name, bis}]}]}   st 0 leer, 1 verkauft (blass), 2 ist da
//                 dazu haehne: die 120 Hahnenrassen in derselben Form wie arten (klasse 'hahn', id 'hahn.<Rasse>', kg, cm, text aus hahn/rassen.js), zählen nur in coop. Fehlt mit ?ce6=0 (CE6)
//   kurz(z)       {prozent, hat, alle} für das Schild am Haus · hund(seed, stufe) {rasse, weib} eines Zwingerhunds aus Rabies' Gerüchten, genau wie im Kampf
//   fort(z, t, tot)  ein Tier verlässt den Spieler für immer. tot 1 = gestorben oder geschlachtet: der Haken ist weg, außer es ist noch ein gleiches da oder es wurde früher eins verkauft
//                 (Wunsch von Thomas, 22.12.2026); sonst verkauft: der Haken bleibt blass. t = Eintrag der Tierschau, des Zwingers oder {klasse:'hahn', rasse}. Befehl ceGesehen {}: alle Zettel „New“ sind gelesen.
// Schlüssel: '<Art>:m' '<Art>:w' · Rinder '<Art>' · Hunde 'hund.<Rasse>' · ein Wolf ohne eigene Art (Schwarzer Wolf) 'hund.<Rasse>:m|w' · Hähne 'hahn.<Rasse>'.
// Spielstand z.gla.ce (optional): {f:1, a:{Schlüssel:[erster Tag, letzter Tag, 2 = schon einmal eins verkauft]}, k:[bekannte Arten]}. Unbekannte Schlüssel bleiben und zählen nicht. Kaputtes fällt einzeln weg.
// Keine eigene Tierliste: Arten mit Käfig aus tiere.js, tierkatalog.js und wildfang.js, Hunderassen aus daten/hunderassen.json (erzeugt aus hund.js) und den Arten.
// Alte Spielstände: Haken für alles, was da ist. Geschlecht und Rasse alter Wildtiere stehen im Kartenstück, aus dem sie stammen (gleicher Seed = gleiches Tier); findet es sich dort
// nicht, zählt es, wie es gezeichnet wird (Katzen: Leittier Männchen, sonst Weibchen).
// Kosten: alle 20 Ticks ein Blick auf die eigenen Tiere (höchstens ein paar Dutzend), je altem Tier einmal ein Kartenstück; nichts hängt an der Weltgröße. Notausschalter ?ce=0 oder ?ce1=0.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',GEH={};
var AUS=/[?&]ce1?=0(?![0-9])/.test(Q),AUS6=/[?&]ce6=0(?![0-9])/.test(Q),STAND=1,TAG=12000,TAKT=20,MAX=2000;
var KLASSE={hund:'hund',baer:'baer',katze:'katze',stier:'rind'},FOLGE=['wolf','baer','katze','rind','hund'];
function mod(g,f){if(root[g])return root[g];if(NODE)return require('./'+f);if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function TI(){return mod('AT3TIERE','tiere.js')}
function WF(){return mod('AT3WILDFANG','wildfang.js')}
function WG(){return root.AT3WG||(NODE?require('./weltgen.js'):null)}
var RAS=null;
function rassen(){if(RAS)return RAS;if(NODE)return RAS=require('./daten/hunderassen.json').rassen;var x=new XMLHttpRequest();x.open('GET','daten/hunderassen.json'+Q,false);x.send();return RAS=JSON.parse(x.responseText).rassen}
function setzeRassen(L){RAS=L;KAT=null}
function tagVon(z){return Math.floor((z.tick|0)/TAG)}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function eigen(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function gross(s){return s.charAt(0).toUpperCase()+s.slice(1)}

// ── Alle Arten, die es gibt (einmal gerechnet, neu bei neuen Daten) ──
var KAT=null,RIND=/[?&]tf(13)?=0(?![0-9])/.test(Q)?0:1;      // TF13: Rinder einen ☠ höher, wie suchtrupp.js
function katalog(){var D=TI().D(),R=rassen();if(KAT&&KAT.D===D&&KAT.R===R)return KAT;
 var L=[],nach={},rasseArt={},hunde={},W=WF();
 function dazu(id,klasse,name,gefahr,biome,g){L.push(nach[id]={id:id,klasse:klasse,name:name,gefahr:gefahr,biome:biome,g:g})}
 D.arten.forEach(function(s){var ka=W.kaefigArt(s),q=s.quelle||{};if(!ka||!s.dichte)return;
  if(ka==='hund'&&!q.rasse){(q.rassen||[]).forEach(function(r){hunde[r]=(hunde[r]||[]).concat(s.biome)});return}
  var kl=ka==='hund'?'wolf':KLASSE[ka]||ka;if(kl==='wolf')rasseArt[q.rasse]=s.id;
  dazu(s.id,kl,s.name,kl==='rind'?Math.min(5,Math.max(1,s.gefahr)+RIND):s.gefahr,s.biome.slice(),kl==='rind'?['']:['m','w'])});
 var da={};R.forEach(function(r){da[r.id]=1});
 R.concat(Object.keys(hunde).filter(function(r){return !da[r]}).map(function(r){return{id:r,name:'',skulls:0}})).forEach(function(r){if(rasseArt[r.id])return;
  dazu('hund.'+r.id,r.wolf?'wolf':'hund',r.name||gross(r.id),r.skulls,(hunde[r.id]||[]).filter(function(b,i,A){return A.indexOf(b)===i}),r.wolf?['m','w']:[''])});
 var kl=FOLGE.slice();L.forEach(function(a){if(kl.indexOf(a.klasse)<0)kl.push(a.klasse)});
 L.sort(function(a,b){return kl.indexOf(a.klasse)-kl.indexOf(b.klasse)});      // sonst Reihenfolge der Daten
 return KAT={D:D,R:R,L:L,nach:nach,rasseArt:rasseArt,klassen:kl}}
function schluessel(e){if(!e)return'';if(e.klasse==='hahn')return e.rasse?'hahn.'+e.rasse:'';var K=katalog(),id=e.art;
 if(!id||!K.nach[id]){if(!e.rasse)return'';id=K.rasseArt[e.rasse]||'hund.'+e.rasse}
 var A=K.nach[id];if(!A)return id;if(A.g.length===1)return id;return e.weib===0||e.weib===1?id+(e.weib?':w':':m'):''}

// ── Hund aus Rabies' Gerüchten (hundfang.js): Rasse wie kampfkern.js erzeuge (erster Wurf von arena-challenges.js rngOf), Geschlecht wie hund.js create (913. Wurf) ──
var HUND={};
function hund(seed,stufe){var k=(seed>>>0)+':'+(stufe|0),h=HUND[k];if(h&&h.R===rassen())return h.h;
 var s=Math.imul((seed>>>0)^0x9e3779b9,0x85ebca6b)>>>0||1,q=Math.max(0,Math.min(6,stufe|0)),R=rassen();
 function r(){s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}for(var i=0;i<8;i++)r();
 var P=R.filter(function(b){return Math.abs(b.q-q)<=1.2});if(!P.length)P=R;var b=P[Math.floor(r()*P.length)],a=(Math.floor(r()*4294967295)+Math.imul(913,0x6D2B79F5))|0;
 var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;var w=((t^t>>>14)>>>0)/4294967296;
 var n=0;for(var x in HUND)n++;if(n>64)HUND={};HUND[k]={R:R,h:{rasse:b.id,weib:w<.6?0:1}};return HUND[k].h}

// ── Eintrag eines gefangenen Tiers (z.gla.wf.tiere) → Angaben fürs Album; null = Geschlecht oder Rasse fehlen noch ──
function angaben(t){var s=TI().D().arten[t.wa],q=s&&s.quelle||{};if(!s)return null;if(t.art==='stier')return{art:s.id};
 if(t.art==='hund'&&!q.rasse)return t.rasse?{rasse:t.rasse,weib:t.weib}:null;return t.weib===0||t.weib===1?{art:s.id,weib:t.weib}:null}
function voll(A){return !!(A&&A.E&&A.bio&&A.tmp&&A.feu)}
// altes Tier: im Kartenstück nachsehen, aus dem es stammt. false = die Erde lädt noch
function nachsehen(z,t){var T=TI(),s=T.D().arten[t.wa],q=s&&s.quelle||{},w=z.wg,p=null,h=t.her,gefunden=null;if(!s)return true;
 if(w&&Array.isArray(h)){if(!voll(w.ans))return false;
  try{p=w.stuecke&&w.stuecke.get(h[0]*8192+h[1])||WG()&&WG().stueck(w.seed,w.ans,h[0],h[1]);
   if(p)T.entstehen(w.seed>>>0,h[0],h[1],p).forEach(function(g){if(g.a===t.wa)g.t.forEach(function(m){var id=T.kennung(h[0],h[1],g.g,m.m,g.a);if((mix(id%4294967296^Math.floor(id/4294967296)^0x51f)||1)===t.seed)gefunden=m})})}catch(e){}}
 if(gefunden){t.weib=gefunden.weib?1:0;if(gefunden.rasse)t.rasse=gefunden.rasse}
 else{if(t.weib!==0&&t.weib!==1)t.weib=t.art==='katze'?(t.leit?0:1):t.seed&1;if(!t.rasse&&q.rassen&&q.rassen.length)t.rasse=q.rassen[(t.seed>>>0)%q.rassen.length]}
 return true}

// ── Was gerade da ist: Beastrium, Zwinger, Stall, auf der Fuhre, Fracht zwischen eigenen Parks, Hähne ──
function da(z){var a=z.gla,L=[],F=z.prk&&z.prk.fr;function T(t){var e=t&&angaben(t),k=e&&schluessel(e);if(k)L.push([k,t.name])}
 function H(e){if(!Array.isArray(e))return;var h=hund(e[2],e[3]),k=schluessel(h);if(k)L.push([k,e[1]])}
 function P(x){(x.t||[]).forEach(T);(x.h||[]).forEach(H)}
 if(a.wf)a.wf.tiere.forEach(T);if(z.dwi&&Array.isArray(z.dwi.zw))z.dwi.zw.forEach(H);
 if(F){(F.zug||[]).forEach(P);for(var i in F.bei||{})P(F.bei[i])}
 if(a.hu&&Array.isArray(a.hu.r))a.hu.r.forEach(function(e){var s=e&&e.s||{},r=s.r||s.ganz&&s.ganz.rasse;if(r)L.push(['hahn.'+r,s.ganz&&s.ganz.name||''])});
 return L}

// ── Buch ──
function neuesBuch(){return{f:STAND,a:{},k:katalog().L.map(function(a){return a.id})}}
function buch(z){var a=z.gla;return a.ce||(a.ce=neuesBuch())}
function haken(z,k,still){var a=z.gla,B=buch(z),d=tagVon(z),e=eigen(B.a,k)?B.a[k]:null;if(e){e[1]=d;return false}
 if(Object.keys(B.a).length>=MAX)return false;B.a[k]=[d,d];if(!still){var M=a.ceM||(a.ceM={n:0,neu:[]});M.n++;M.neu.push(k);if(M.neu.length>16)M.neu.shift();a.zaehler++}return true}
function eintragen(z,e){if(AUS||!z||!z.gla)return false;var k=schluessel(e);return !!k&&haken(z,k)}
// gerufen, nachdem das Tier aus seiner Liste ist
function fort(z,t,tot){if(AUS||!z||!z.gla||!z.gla.ce||!t)return;var a=z.gla,e=Array.isArray(t)?hund(t[2],t[3]):t.klasse==='hahn'?t:angaben(t),k=e&&schluessel(e),B=a.ce.a,M;
 if(!k||!eigen(B,k))return;if(!tot){B[k]=[B[k][0],tagVon(z),2];return}
 if(B[k][2]===2||da(z).some(function(x){return x[0]===k}))return;
 delete B[k];M=a.ceM||(a.ceM={n:0,neu:[]});M.n++;(M.weg||(M.weg=[])).push(k);if(M.weg.length>16)M.weg.shift();a.zaehler++}
// Alle 20 Ticks: neue Tiere bekommen ihren Haken, egal auf welchem Weg sie kamen; je Mal höchstens ein altes Tier nachsehen
function schritt(z){var a=z.gla;if(AUS||!a||!a.platz||z.tick%TAKT||!a.zg&&!a.hu&&!a.wf)return;if(!TI()||!WF()||WF().AUS)return;var still=!a.ce;buch(z);
 var L=[],F=z.prk&&z.prk.fr,i;if(a.wf)L=L.concat(a.wf.tiere);if(F){(F.zug||[]).forEach(function(x){L=L.concat(x.t||[])});for(i in F.bei||{})L=L.concat(F.bei[i].t||[])}
 for(i=0;i<L.length;i++)if(L[i]&&!angaben(L[i])){var alt=nachsehen(z,L[i])&&angaben(L[i]);if(alt){var k=schluessel(alt);if(k)haken(z,k,true)}break}      // altes Tier: Haken ohne Fanfare
 da(z).forEach(function(x){haken(z,x[0],still)})}

// ── Auskunft ──
function prozent(hat,alle){return !hat||!alle?0:hat>=alle?100:Math.max(1,Math.floor(hat*100/alle))}
function zahl(L,B){var hat=0,alle=0;L.forEach(function(A){A.g.forEach(function(g){alle++;if(eigen(B,A.id+(g?':'+g:'')))hat++})});return{prozent:prozent(hat,alle),hat:hat,alle:alle}}
function kurz(z){if(AUS||!z||!z.gla)return null;return zahl(katalog().L,(z.gla.ce||{a:{}}).a)}
function HR(){return NODE?require('./hahn/rassen.js'):mod('AT3HAHN','hahn/rassen.js')}
function coop(B){var H=HR(),L=H&&H.RASSEN||[],hat=L.filter(function(r){return eigen(B,'hahn.'+r.id)}).length;return{prozent:prozent(hat,L.length),hat:hat,alle:L.length}}
// CE6 „The Coop“: eine Zeile je Hahnenrasse. Namen stehen nicht im schlanken Hahn, darum hier (nur auf Nachfrage) aufgefaltet, je Hahn etwa 0,1 ms
function haehne(z,B,D){var H=HR(),N={},h=z.gla.hu;if(!H)return[];
 (h&&Array.isArray(h.r)?h.r:[]).forEach(function(e){try{if(!NODE)mod('CF','../hahn-engine.js');var R=H.voll(null,e.s);(N[R.rasse]=N[R.rasse]||[]).push(String(R.name||'?'))}catch(x){}});
 return H.RASSEN.map(function(r){var k='hahn.'+r.id,e=eigen(B,k)?B[k]:null,da=e&&eigen(D,k),o={g:'',st:e?da?2:1:0,tag:e?e[0]:-1,name:da?(N[r.id]||[]).join(' & '):''};if(o.st===1)o.bis=e[1];
  return{id:k,klasse:'hahn',name:r.name,gefahr:r.skulls,biome:[],neu:false,kg:r.kg,cm:r.cm,text:r.text,haken:[o]}})}
function liste(z){if(AUS||!z||!z.gla)return null;var K=katalog(),C=z.gla.ce,B=C?C.a:{},R=zahl(K.L,B),D={},kn=null;if(C){kn={};C.k.forEach(function(i){kn[i]=1})}
 da(z).forEach(function(x){if(!eigen(D,x[0]))D[x[0]]=x[1]||''});
 R.klassen=K.klassen.map(function(id){var n=zahl(K.L.filter(function(A){return A.klasse===id}),B);return{id:id,hat:n.hat,alle:n.alle}});R.coop=coop(B);if(!AUS6)R.haehne=haehne(z,B,D);
 R.arten=K.L.map(function(A){return{id:A.id,klasse:A.klasse,name:A.name,gefahr:A.gefahr,biome:A.biome.slice(),neu:!!kn&&!kn[A.id],haken:A.g.map(function(g){var k=A.id+(g?':'+g:''),e=eigen(B,k)?B[k]:null,o={g:g,st:e?eigen(D,k)?2:1:0,tag:e?e[0]:-1,name:e&&eigen(D,k)?D[k]:''};
  if(o.st===1)o.bis=e[1];return o})}});return R}
// Meldung at3:tieralbum bei jedem neuen und jedem verlorenen Haken: {neu:[Schlüssel], weg:[Schlüssel], prozent, hat, alle}
function meldung(z){var M=z.gla&&z.gla.ceM;if(AUS||!M||!M.neu.length&&!(M.weg&&M.weg.length))return null;var m=kurz(z);m.neu=M.neu.splice(0);m.weg=M.weg?M.weg.splice(0):[];return m}
var ARTEN={ceGesehen:function(w){return !AUS&&!!w&&typeof w==='object'}};
function befehl(z,art){if(AUS||art!=='ceGesehen'||!z.gla||!z.gla.ce)return;var B=z.gla.ce,da={};B.k.forEach(function(i){da[i]=1});katalog().L.forEach(function(A){if(!da[A.id])B.k.push(A.id)})}

// ── Spielstand ──
function stand(B){return B?JSON.parse(JSON.stringify({f:STAND,a:B.a,k:B.k})):null}
function ausStand(d){if(!d||typeof d!=='object'||!d.a||typeof d.a!=='object')return null;var B={f:STAND,a:{},k:[]},n=0;
 for(var k in d.a){var e=d.a[k];if(n>=MAX||!/^[\w.-]{1,40}(:[mw])?$/.test(k)||k==='__proto__'||!Array.isArray(e)||!tagOk(e[0])||!tagOk(e[1])||e[2]===1)continue;B.a[k]=e[2]===2?[e[0],e[1],2]:[e[0],e[1]];n++}      // 1 = gestorben nach der alten Regel: Haken weg
 if(Array.isArray(d.k))B.k=d.k.filter(function(s){return typeof s==='string'&&/^[\w.-]{1,40}$/.test(s)}).slice(0,MAX);return B}
function tagOk(v){return typeof v==='number'&&v===Math.floor(v)&&v>=0&&v<=1e9}
function abdruck(B,f){if(!B)return;f(-4301);var K=Object.keys(B.a).sort();f(K.length);K.forEach(function(k){var h=0;for(var i=0;i<k.length;i++)h=Math.imul(h,31)+k.charCodeAt(i)|0;f(h);f(B.a[k][0]);f(B.a[k][1]);f(B.a[k][2]|0)});f(B.k.length)}

var AL={AUS:AUS,ARTEN:ARTEN,befehl:befehl,schritt:schritt,eintragen:eintragen,fort:fort,liste:liste,kurz:kurz,hund:hund,schluessel:schluessel,katalog:katalog,meldung:meldung,stand:stand,ausStand:ausStand,abdruck:abdruck,setzeRassen:setzeRassen};
if(NODE)module.exports=AL;else root.AT3TIERALBUM=AL;
})(typeof self!=='undefined'?self:this);
