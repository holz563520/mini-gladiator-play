// WAS DIE DATEI TUT: Das große Arsenal (AT3 Schritt NG1, ARSENAL_FAHRPLAN.md): 520 Modelle vorhandener Waffen, Schilde und Rüstungen. Ein Modell ist keine neue Waffenart: Das Stück behält
// def und q aus 1.0 und trägt nur das Feld modell ('nw049') und Werte in rolls, die 1.0 in itemStats (data.js) schon rechnet. Die Kampfrechnung ist unverändert.
// Reine Rechnung ohne Math.random und Uhr, auf jedem Kern gleich. Werte: arsenal/katalog.json, was schon gezeichnet ist: arsenal/index.json (beide erzeugt tools/arsenal-index.cjs, nie von Hand ändern).
//  eintrag(nr) → {nr,kind,def,material,q,stufe,name,rolls,staerke,profil[,voll]} oder null. Rüstung ist ein ganzer Satz: def null, rolls gilt für das Gewicht, teile[def] sind die rolls je Teil.
//  setze(s,nr) → s mit modell und rolls (mal vorhandene rolls, auch in s.grund aus waffengeschichte.js); passt Art, Material oder Güte nicht, bleibt s unverändert. Ein anderes Modell wird vorher
//   herausgerechnet, '' nimmt es ab. Über Legendary und Turnierpreise (voll) bekommen gleich beste Arbeit und Verfeinerung (forgeQuality .1, refinement.bonus .1), mehr geht nicht.
//  wuerfle(s,seed,quelle) → Nummer oder ''. quelle 'grom'|'orontes'|'beute'|'gegner'|'boss'. Hängt nur an Seed, Kennung und Art des Stücks. Nur Gezeichnetes (da), nie Legendary, darüber oder Preise.
//  alle() → alle Nummern · satz(nr) → der englische Satz des Stücks (steht in index.json) oder '' (NG8)
//  da(nr) → Zeichnung gebaut? · rang(s) → Wurf fürs Vergleichen (waffen.js wert): bei Waffen und Schilden zählt die Stärke der Stufe, nicht der verschobene Grundschaden.
//  gueltig(nr,kind) → richtige Form. Unbekanntes Modell: Werte am Stück bleiben, sonst geschieht nichts.
// Geladen wird erst, wenn ein Stück ein Modell hat oder gewürfelt wird; der Katalog (rund 100 KB) dann einmal je Kern, wie nachtregeln.js. Kosten je Aufruf fest (Regel 14).
// Anteile sind Vorschläge (Regel 11). Notausschalter ?ng=0 oder ?ng1=0: es wird nichts Neues gewürfelt, vorhandene Stücke behalten ihre Werte.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&!!module.exports,ORT=root.location||{},AUS=/[?&]ng1?=0(?![0-9])/.test(ORT.search||'');
var DOK=root.document,BASIS=DOK&&DOK.currentScript&&DOK.currentScript.src?DOK.currentScript.src.replace(/[^\/]*$/,''):'';      // im Kern: neben dem Kern (at3/)
var KAT=null,DA=null,SATZ={},TOPF=null,FORM=/^n[wsrb]\d{3}$/,KIND={weapon:'w',shield:'s',armor:'r'};
// [gleiche Stufe 0–3, Zwischenstufe 0+–3+, gleiche Stufe 4–5, Zwischenstufe 4+–5+]
var ANTEIL={grom:[.17,.03,.10,0],orontes:[.17,.03,.10,0],beute:[.17,.03,.10,.01],gegner:[.17,.03,.10,.01],boss:[.17,.03,.10,.01]};

function hole(f){if(NODE)return require('./arsenal/'+f);try{var x=new XMLHttpRequest();x.open('GET',BASIS+'arsenal/'+f+(ORT.search||''),false);x.send();return JSON.parse(x.responseText)}catch(e){return null}}
function kat(){if(!KAT)KAT=hole('katalog.json')||{};return KAT}
function gebaut(){if(!DA){DA={};var L=hole('index.json');(L&&L.da||[]).forEach(function(n){DA[n]=1});SATZ=L&&L.satz||{}}return DA}
function alle(){return Object.keys(kat()).sort()}
function satz(nr){gebaut();return hat(SATZ,nr)?String(SATZ[nr]):''}
function hat(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function gueltig(nr,kind){return typeof nr==='string'&&FORM.test(nr)&&(kind==null||nr[1]===KIND[kind]||kind==='armor'&&nr[1]==='b')}
function eintrag(nr){return gueltig(nr)&&hat(kat(),nr)?kat()[nr]:null}
function da(nr){return gueltig(nr)&&hat(gebaut(),nr)}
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
function rang(s){var k=s.kind==='weapon'?'damage':'protection',v=s.rolls&&s.rolls[k]||1,e=s.modell&&s.kind!=='armor'?eintrag(s.modell):null;return e&&e.rolls[k]?v/e.rolls[k]*e.staerke:v}

function schluessel(kind,art,q,plus){return kind+'/'+art+'/'+q+(plus?'+':'')}
function topf(){if(TOPF)return TOPF;TOPF={};var K=kat();Object.keys(K).sort().forEach(function(n){var e=K[n];if(e.q>5||!da(n))return;var k=schluessel(e.kind,e.def||e.material,e.q,e.stufe.length>1);(TOPF[k]||(TOPF[k]=[])).push(n)});return TOPF}
function wuerfle(s,seed,quelle){var A=hat(ANTEIL,quelle)?ANTEIL[quelle]:null;if(AUS||!A||!s||s.modell||!(s.q>=0&&s.q<=5))return '';
 var hoch=s.q>=4,t='ng:'+(seed>>>0)+':'+s.id+':'+s.kind+':'+s.def,u=hash(t)/4294967296,plus=u<A[hoch?3:1];if(!plus&&u>=A[hoch?3:1]+A[hoch?2:0])return '';
 var L=topf()[schluessel(s.kind,s.kind==='armor'?s.material||'leather':s.def,s.q,plus)];return L?L[hash(t+':n')%L.length]:''}

var P={eintrag:eintrag,setze:setze,wuerfle:wuerfle,da:da,alle:alle,satz:satz,rang:rang,gueltig:gueltig,ANTEIL:ANTEIL,get AUS(){return AUS},aus:function(v){AUS=!!v},
 probe:function(L){DA=null;TOPF=null;if(L){DA={};L.forEach(function(n){DA[n]=1})}}};      // probe(Nummern): nur für Tests, tut so, als wären diese gezeichnet
if(NODE)module.exports=P;else root.AT3ARSENAL=P;
})(typeof self!=='undefined'?self:this);
