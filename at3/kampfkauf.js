// WAS DIE DATEI TUT: Einen Kampf kaufen (AT3 Schritt P3, AT3_FAHRPLAN.md). Vor einem Kampf in einer fremden Arena den Gegner kaufen: höchstens drei Angebote. self.AT3KAMPFKAUF.
//  angebote(stufe, regel) → Nummern 1–3, die dort Sinn ergeben (ein Helm nur, wo die Gegner einen tragen; nichts an Waffe oder Helm, wenn die Hausregel sie verbietet; gar nichts, wo Tiere mitkämpfen)
//  preis(nr, stufe, n, doppelt) → Gold für n Gegner; doppelt = der Zug gilt den Spielen (doppeltes Preisgeld) · gueltig(kf, stufe, n, regel) prüft {a: Nummer, p: Preis, d: 0/1} aus dem Befehl
//  anlegen(g, nr) ändert NUR die übergebene Kopie eines Gegners · trupps(T, nr) → Mannschaften mit gekauften Gegnern (Kopien, Tiere und eigene Leute unberührt), nach hausregel.js trupps aufrufen
//  Chance: kampfchance.js schaetze(eigene, stufe, regel, nr) zieht hub(nr, stufe, regel) von der Schwelle ab
//  laden(json) → Texte (sprache/kampfkauf-en.json) · text(nr) → {name, satz, kurz} · bild(basis, v, nr) → HTML des Bildchens
// Der Kampf aus 1.0 bleibt unverändert: Gekauft ist nur, womit und wie der Gegner antritt. Die Wirkung ist sicher, niemand merkt es, niemand rächt sich (Spielerschutz).
// Bezahlt wird im Weltkern beim Losschicken, genau einmal (fremdarena.js, Feld kf am Zug); danach hängt der Kauf am Zug, auch nach Abbruch, Speichern und Laden.
// Nie bei Bossen, im Turnier, bei Herausforderungen und in alten Stadtarenen: Nur der Befehl fremdKampf an einen Arena-Park kennt das Feld.
// Keine Goldpresse: PREIS liegt über dem größten Zuwachs an Siegchance, der überhaupt möglich ist (S-Kurve an ihrer steilsten Stelle), mal Preisgeld samt dem, was die Köpfe der Gegner am Markt bringen. tests/at3-p3.cjs rechnet das nach.
// Gemessen an echten Kämpfen (tools/p3-messen.cjs, Tabelle beim Schritt P3). Zahlen sind Vorschläge (Regel 11). Reine Rechnung, kein Math.random, nichts je Bild oder Tick. Notausschalter ?p3=0.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]p3=0(&|$)/.test(root.location.search||''));
var ANGEBOTE=[null,{id:'tired',ab:1},{id:'blade',ab:1,braucht:'weapon'},{id:'helm',ab:2,braucht:'armor'}];
var MUEDE=85, STUMPF=.1, BLIND=.35;      // Erschöpfung · Zustand der Waffe · Rest an Geschick, Beweglichkeit, Genauigkeit, Waffenführung und Kampfzügen unter dem rutschenden Helm
// ── eingemessen (tools/p3-messen.cjs anpassen): um so viel sinkt die Schwelle aus kampfchance.js je Angebot und Stufe ──
var HUB=[null,[0,1.5,1.5,1.5,1.5,1.5],[0,1.4,1.4,1.4,1.4,1.4],[0,0,0.5,0.6,1.1,1.5]];
// Hausregeln, unter denen ein Angebot anders wirkt (gemessen): Fäuste werden schneller müde; ein Netz wirft man auch müde und halb blind
var ANTEIL={1:{1:1.6},5:{1:.45,3:.45}};
// Gold je Gegner und Stufe, einfaches Preisgeld
var PREIS=[null,[0,30,55,115,180,320],[0,25,55,105,170,305],[0,0,20,50,140,320]];

function kopie(x){return JSON.parse(JSON.stringify(x))}
function angebote(stufe,regel){if(AUS||!(stufe>=1&&stufe<=5))return[];var H=regel?root.AT3HAUSREGEL||(typeof module!=='undefined'&&module.exports?require('./hausregel.js'):null):null,R=H&&H.REGELN[regel],L=[];if(R&&R.tier)return L;      // Hunde und Löwen kauft niemand; mit ihnen im Sand wäre die Wirkung auch nicht mehr sicher
 for(var i=1;i<ANGEBOTE.length;i++){var A=ANGEBOTE[i];if(stufe<A.ab)continue;if(A.braucht&&R&&R.leer.indexOf(A.braucht)>=0&&!(A.braucht==='weapon'&&R.leih))continue;L.push(i)}return L}
function preis(nr,stufe,n,doppelt){return PREIS[nr]&&PREIS[nr][stufe]?PREIS[nr][stufe]*Math.max(1,n|0)*(doppelt?2:1):0}
function hub(nr,stufe,regel){return AUS||!HUB[nr]?0:(HUB[nr][stufe]||0)*(regel&&ANTEIL[regel]&&ANTEIL[regel][nr]||1)}
function gueltig(kf,stufe,n,regel){return !!kf&&angebote(stufe,regel).indexOf(kf.a)>=0&&(kf.d===0||kf.d===1)&&kf.p===preis(kf.a,stufe,n,kf.d)}
// Form allein, ohne Stufe: für Befehl und Spielstand
function form(kf){return !!kf&&typeof kf==='object'&&!Array.isArray(kf)&&(kf.a===1||kf.a===2||kf.a===3)&&(kf.d===0||kf.d===1)&&typeof kf.p==='number'&&kf.p===Math.floor(kf.p)&&kf.p>0&&kf.p<=1e6}

function blind(o,k){if(o&&typeof o[k]==='number')o[k]=Math.max(1,Math.round(o[k]*BLIND))}
function anlegen(g,nr){var e=g&&g.enemyGear,st=g&&g.stats;if(!g||!ANGEBOTE[nr])return g;
 if(nr===1)g.fatigue=Math.max(+g.fatigue||0,MUEDE);
 else if(nr===2)['weapon','secondary'].forEach(function(p){var i=e&&e[p];if(i)i.durability=Math.max(1,Math.round(Math.min(i.durability,i.maxDurability*STUMPF)))});
 else{var h=e&&e.armor&&e.armor.helm;if(h){h.q=0;h.durability=Math.max(1,Math.round(h.maxDurability*.1))}['dexterity','agility','precision'].forEach(function(k){blind(st,k)});['mastery','moves'].forEach(function(o){for(var k in g[o]||{})blind(g[o],k)})}
 return g}
function trupps(T,nr){if(AUS||!ANGEBOTE[nr])return T;return{blau:T.blau,rot:T.rot.map(function(x){var k=x.kaempfer,K={},f;if((k.art||'human')!=='human')return x;for(f in k)K[f]=k[f];K.g=anlegen(kopie(k.g),nr);return{kaempfer:K,reihe:x.reihe}})}}

var T=null,L=null;
function laden(json){return L||(L=json('sprache/kampfkauf-en.json').then(function(d){T=d.texte;return true},function(e){L=null;throw e}))}
function tx(k,w){return(T&&T[k]!=null?T[k]:k).replace(/\{(\w+)\}/g,function(_,n){return w&&w[n]!=null?w[n]:''})}
function text(nr){var A=ANGEBOTE[nr];return A&&T?{name:tx(A.id+'.name'),satz:tx(A.id+'.satz'),kurz:tx(A.id+'.kurz')}:null}

var P={ANGEBOTE:ANGEBOTE,HUB:HUB,PREIS:PREIS,angebote:angebote,preis:preis,hub:hub,gueltig:gueltig,form:form,anlegen:anlegen,trupps:trupps,laden:laden,tx:tx,text:text,bereit:function(){return !AUS&&!!T},
 aus:function(v){if(v!=null)AUS=!!v;P.AUS=AUS;return AUS}};
P.AUS=AUS;
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3KAMPFKAUF=P;
})(typeof self!=='undefined'?self:this);
