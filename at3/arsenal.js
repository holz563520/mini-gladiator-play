// WAS DIE DATEI TUT: Das große Arsenal (AT3 Schritt NG1, ARSENAL_FAHRPLAN.md): 520 Modelle vorhandener Waffen, Schilde und Rüstungen. Ein Modell ist keine neue Waffenart: Das Stück behält
// def und q aus 1.0 und trägt nur das Feld modell ('nw049') und Werte in rolls, die 1.0 in itemStats (data.js) schon rechnet. Die Kampfrechnung ist unverändert.
// Reine Rechnung ohne Math.random und Uhr, auf jedem Kern gleich. Werte: arsenal/katalog.json, was schon gezeichnet ist: arsenal/index.json (beide erzeugt tools/arsenal-index.cjs, nie von Hand ändern).
//  eintrag(nr) → {nr,kind,def,material,q,stufe,name,rolls,staerke,profil[,voll]} oder null. Rüstung ist ein ganzer Satz: def null, rolls gilt für das Gewicht, teile[def] sind die rolls je Teil.
//  setze(s,nr) → s mit modell und rolls (mal vorhandene rolls, auch in s.grund aus waffengeschichte.js); passt Art, Material oder Güte nicht, bleibt s unverändert. Ein anderes Modell wird vorher
//   herausgerechnet, '' nimmt es ab. Über Legendary und Turnierpreise (voll) bekommen gleich beste Arbeit und Verfeinerung (forgeQuality .1, refinement.bonus .1), mehr geht nicht.
//  wuerfle(s,seed,quelle) → Nummer oder ''. quelle 'grom'|'orontes'|'beute'|'gegner'|'boss'. Hängt nur an Seed, Kennung und Art des Stücks. Nur Gezeichnetes (da), nie Legendary, darüber oder Preise.
//  NG10 Über Legendary spürbar: 6+, 6++ und T haben den Schaden eines gewöhnlichen Legendary und ihren Vorteil auf Tempo und Block (Schilde: Fläche und Gewicht, Rüstung: Schutz), eingemessen auf 54, 58 und 62 %
//   Siege gegen ein gewöhnliches Legendary mit derselben Arbeit. Im Katalog stehen dazu unter alt die Werte bis NG9. erneuere(s) → true, wenn s noch die anderen Werte trug und jetzt die geltenden hat (alte Stände,
//   beide Richtungen; Boni aus waffengeschichte.js bleiben). vorteil(s) → Faktor der Stärke bei Schild und Rüstung für kampfchance.js, sonst 1. merkmale(s) → was am Stück anders ist als am Grundstück, in Prozent,
//   aus denselben rolls, mit denen gekämpft wird (nur 6+, 6++, T). Notausschalter ?ng10=0: überall die alten Werte.
//  alle() → alle Nummern · satz(nr) → der englische Satz des Stücks (steht in index.json) oder '' (NG8)
//  guertel() → die Nummern der 27 Gürtel mit Modell (GU9, GUERTEL_FAHRPLAN.md; eigene Datei arsenal/guertel.json aus tools/guertel-index.cjs). Sie stehen nie in alle(), damit die 520 und ihre Verteilung gleich
//   bleiben. Kein Modell gleicher Stufe: gewürfelt wird bei Gürteln nur die Zwischenstufe. Notausschalter ?gu9=0, ?gu=0: guertel() leer, nichts Neues gewürfelt; was man hat, behält Namen und Werte.
//  da(nr) → Zeichnung gebaut? · rang(s) → Wurf fürs Vergleichen (waffen.js wert): bei Waffen und Schilden zählt die Stärke der Stufe, nicht der verschobene Grundschaden.
//  gueltig(nr,kind) → richtige Form. Unbekanntes Modell: Werte am Stück bleiben, sonst geschieht nichts.
//  laden() → Promise, holt die drei Verzeichnisse vorab (fremdarena-ui.js, wegbeute.js)
// Geladen wird erst, wenn ein Stück ein Modell hat oder gewürfelt wird; der Katalog (rund 100 KB) dann einmal je Kern, wie nachtregeln.js. Kosten je Aufruf fest (Regel 14).
// Anteile sind Vorschläge (Regel 11). Notausschalter ?ng=0 oder ?ng1=0: es wird nichts Neues gewürfelt, vorhandene Stücke behalten ihre Werte.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&!!module.exports,ORT=root.location||{},AUS=/[?&]ng1?=0(?![0-9])/.test(ORT.search||'');
var DOK=root.document,BASIS=DOK&&DOK.currentScript&&DOK.currentScript.src?DOK.currentScript.src.replace(/[^\/]*$/,''):'';      // im Kern: neben dem Kern (at3/)
var AUS10=/[?&]ng10=0(?![0-9])/.test(ORT.search||'');
var AUSG=/[?&]gu9?=0(?![0-9])/.test(ORT.search||''),GKAT=null;      // GU9
var KAT=null,DA=null,SATZ={},TOPF=null,IDX=null,LADEN=null,FORM=/^n[wsrb]\d{3}$/,KIND={weapon:'w',shield:'s',armor:'r'};
// [gleiche Stufe 0–3, Zwischenstufe 0+–3+, gleiche Stufe 4–5, Zwischenstufe 4+–5+]
var ANTEIL={grom:[.17,.03,.10,0],orontes:[.17,.03,.10,0],beute:[.17,.03,.10,.01],gegner:[.17,.03,.10,.01],boss:[.17,.03,.10,.01]};

function hole(f){if(NODE)return require('./arsenal/'+f);try{var x=new XMLHttpRequest();x.open('GET',BASIS+'arsenal/'+f+(ORT.search||''),false);x.send();return JSON.parse(x.responseText)}catch(e){return null}}
// NG10: je nach Schalter gelten die neuen Werte oder alt; die anderen stehen unter anders (für erneuere)
function kat(){if(!KAT)KAT=gelten(hole('katalog.json')||{});return KAT}
function gelten(R){var K=Object.assign({},R);Object.keys(K).forEach(function(n){var e=K[n],a=e.alt,w;if(!a)return;w={staerke:e.staerke};if(e.rolls)w.rolls=e.rolls;if(e.teile)w.teile=e.teile;
  e=K[n]=Object.assign({},e);delete e.alt;if(AUS10){delete e.rolls;delete e.teile;Object.assign(e,a);e.anders=w}else e.anders=a});return K}
function gkat(){if(!GKAT)GKAT=hole('guertel.json')||{};return GKAT}
function guertel(){return AUSG?[]:Object.keys(gkat()).sort()}
// Vorab im Hintergrund holen (Hauptkern, vor Kämpfen gegen Fremde): Danach würfelt wuerfle ohne Nachladen. Scheitert nie, notfalls holt hole() wie bisher
function laden(){return LADEN||(LADEN=NODE||!root.fetch||AUS?Promise.resolve(P):Promise.all(['katalog','guertel','index'].map(function(f){return root.fetch(BASIS+'arsenal/'+f+'.json'+(ORT.search||'')).then(function(r){return r.ok?r.json():null})})).then(function(r){
 if(!KAT&&r[0])KAT=gelten(r[0]);if(!GKAT&&r[1])GKAT=r[1];if(r[2])IDX=r[2];return P},function(){LADEN=null;return P}))}
function gebaut(){if(!DA){DA={};var L=IDX||hole('index.json');(L&&L.da||[]).forEach(function(n){DA[n]=1});SATZ=L&&L.satz||{}}return DA}
function alle(){return Object.keys(kat()).sort()}
function satz(nr){if(gueltig(nr)&&nr[1]==='b')return hat(gkat(),nr)?String(gkat()[nr].satz):'';gebaut();return hat(SATZ,nr)?String(SATZ[nr]):''}
function hat(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function gueltig(nr,kind){return typeof nr==='string'&&FORM.test(nr)&&(kind==null||nr[1]===KIND[kind]||kind==='armor'&&nr[1]==='b')}
function eintrag(nr){if(!gueltig(nr))return null;var K=nr[1]==='b'?gkat():kat();return hat(K,nr)?K[nr]:null}
function da(nr){return gueltig(nr)&&hat(nr[1]==='b'?gkat():gebaut(),nr)}      // alle 27 Gürtel sind gezeichnet (GU6 bis GU8)
function hash(t){for(var h=2166136261,i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);return(h^h>>>16)>>>0}
function rund(x){return Math.round(x*1e6)/1e6}

function rolls(e,def){return e.teile?e.teile[def]||e.rolls:e.rolls}
function mal(r,f,hin){r=Object.assign({},r);for(var k in f){if(k==='hold'||k==='glance'){r[k]=rund((r[k]||0)+(hin?f[k]:-f[k]));if(!r[k])delete r[k];continue}      // GU1, Gürtel: Zuschläge in Prozentpunkten
 r[k]=rund((r[k]==null?1:r[k])*(hin?f[k]:1/f[k]));if(!hin&&Math.abs(r[k]-1)<2e-6)delete r[k]}return r}
function rechne(s,e,hin){var f=rolls(e,s.def),g=s.grund;function neu(o){var r=mal(o.rolls,f,hin);if(Object.keys(r).length)o.rolls=r;else delete o.rolls}neu(s);if(g)neu(g)}
function passt(s,e){return s.kind===e.kind&&(e.def?s.def===e.def&&(s.kind!=='armor'||(s.material||'leather')===e.material):!!e.teile[s.def]&&(s.material||'leather')===e.material)&&(s.q|0)===e.q}
function setze(s,nr){if(!s||s.modell===nr)return s;var e=nr?eintrag(nr):null,alt;if(nr&&(!e||!passt(s,e)))return s;
 if(s.modell){alt=eintrag(s.modell);if(alt)rechne(s,alt,false);delete s.modell}
 if(!e)return s;rechne(s,e,true);s.modell=nr;if(e.voll){s.forgeQuality=.1;s.refinement=Object.assign({},s.refinement,{bonus:.1})}return s}
function gleich(r,f){r=r||{};var k,K=Object.assign({},r,f);for(k in K)if(Math.abs((r[k]==null?1:r[k])-(f[k]==null?1:f[k]))>2e-5)return false;return true}
function erneuere(s){var e=s&&s.q===6&&s.modell?eintrag(s.modell):null,a=e&&e.anders;if(!a||!passt(s,e)||!gleich((s.grund||s).rolls,rolls(a,s.def)))return false;rechne(s,a,false);rechne(s,e,true);return true}
function vorteil(s){var e=!AUS10&&s&&s.kind!=='weapon'&&s.modell&&s.rolls?eintrag(s.modell):null;return e&&e.anders?e.staerke:1}
var FOLGE=['damage','speed','block','area','protection','range','pen','crit','weight'];
function merkmale(s){var e=!AUS10&&s&&s.modell?eintrag(s.modell):null,r=s&&s.rolls||{};return e&&e.anders?FOLGE.filter(function(k){return r[k]!=null&&Math.abs(r[k]-1)>.0005}).map(function(k){return[k,Math.round((r[k]-1)*1000)/10]}):[]}
function rang(s){var k=s.kind==='weapon'?'damage':'protection',v=s.rolls&&s.rolls[k]||1,e=s.modell&&s.kind!=='armor'?eintrag(s.modell):null;return e&&e.rolls[k]?v/e.rolls[k]*e.staerke:v}

function schluessel(kind,art,q,plus){return kind+'/'+art+'/'+q+(plus?'+':'')}
function topf(){if(TOPF)return TOPF;TOPF={};var K=kat();Object.keys(K).sort().forEach(function(n){var e=K[n];if(e.q>5||!da(n))return;var k=schluessel(e.kind,e.def||e.material,e.q,e.stufe.length>1);(TOPF[k]||(TOPF[k]=[])).push(n)});
 guertel().forEach(function(n){var e=gkat()[n];if(e.q<=5)TOPF[schluessel('armor','belt/'+e.material,e.q,true)]=[n]});return TOPF}
function wuerfle(s,seed,quelle){var A=hat(ANTEIL,quelle)?ANTEIL[quelle]:null;if(AUS||!A||!s||s.modell||AUSG&&s.def==='belt'||!(s.q>=0&&s.q<=5))return '';
 var hoch=s.q>=4,t='ng:'+(seed>>>0)+':'+s.id+':'+s.kind+':'+s.def,u=hash(t)/4294967296,plus=u<A[hoch?3:1];if(!plus&&u>=A[hoch?3:1]+A[hoch?2:0])return '';
 var L=topf()[schluessel(s.kind,s.kind==='armor'?(s.def==='belt'?'belt/':'')+(s.material||'leather'):s.def,s.q,plus)];return L?L[hash(t+':n')%L.length]:''}

var P={laden:laden,eintrag:eintrag,setze:setze,wuerfle:wuerfle,da:da,alle:alle,guertel:guertel,satz:satz,rang:rang,erneuere:erneuere,vorteil:vorteil,merkmale:merkmale,get AUS10(){return AUS10},aus10:function(v){AUS10=!!v;KAT=null;TOPF=null},gueltig:gueltig,ANTEIL:ANTEIL,get AUS(){return AUS},aus:function(v){AUS=!!v},get AUSG(){return AUSG},ausG:function(v){AUSG=!!v;TOPF=null},
 probe:function(L){DA=null;TOPF=null;if(L){DA={};L.forEach(function(n){DA[n]=1})}}};      // probe(Nummern): nur für Tests, tut so, als wären diese gezeichnet
if(NODE)module.exports=P;else root.AT3ARSENAL=P;
})(typeof self!=='undefined'?self:this);
