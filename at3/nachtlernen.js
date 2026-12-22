// WAS DIE DATEI TUT: Lernen für die Nachtarbeit (AT3 Schritt NA5, NACHTARBEIT_FAHRPLAN.md): vier Fähigkeiten je Gladiator (Locks, Soft Feet, Quiet Hands, Fast Exit), gelernt in der Nachtschule und im echten Haus. self.AT3NACHTLERNEN, Weltkern.
//   Feld am Gladiator: g.na = [s, l, k, f] in Zehnteln (0 bis 1000). Fehlt es, gilt start(g) aus nachtregeln.js; es entsteht erst mit dem ersten Gelernten. Ohne Zuschlag für Assassinen und Rüstung, den rechnet werte(g) dazu.
//   tag(z, td, orte) → {pid: {s, l, k, f}} Punkte: die Nachtschule des Spieltags td, gerufen von training.js nach dem Tageswechsel, sobald das Training eingetragen wird. orte = {pid: {bereich: Schichten}} (kellerplan.js tag).
//     Ein ganzer Tag dort bringt D.tag Zehntel (+1,0), ein halber die Hälfte, verteilt auf die besuchten Bereiche, nur bis D.ende (60). Um denselben Anteil lernt er an dem Tag weniger anderes (training.js), also nie mehr als ohne Schule.
//   bucht(z, {pid: {s, l, k, f}}) → was wirklich dazukam: Gelerntes aus dem echten Haus (nachtregeln.js lerne, schon gebremst) nur dazuzählen, ohne Grenze bei 60. Für NA2, genau einmal je Einsatz rufen, erst nach dem Buchen der Kämpfe.
//   koennen(z, pid) → {s, l, k, f, best, haus:{s, l, k, f}, stufen:{s, l, k, f}} (Frage nachtkoennen {pid} über gladiatoren.js daten); haus = mit Zuschlägen, wie nachtregeln.js rechnet, dazu plus (Assassine) und minus (Metallrüstung), nur wenn sie gelten; {u:1} vor dem Assessment Center (KH2); null = unbekannt oder aus.
//   merke(r): am Tagesanfang, was die Schule ihn noch lehren kann (Bits 1 s, 2 l, 4 k, 8 f), als sechstes Feld in r.ks, nur wenn nicht alles offen ist; kellerplan.js teilt danach ein, im Bild und in der Rechnung gleich.
// Bruchteile gehen nicht verloren: Der Rest unter einem Zehntel wird je Mann und Tag ausgelost (aus Seed, Kennung, Tag), im Mittel stimmt es genau. Neu laden ändert nichts.
// Kosten: einmal je Spieltag wenige Mikrosekunden je Gladiator, sonst nur auf Nachfrage; hängt nicht von der Weltgröße ab. Zahlen in D sind Vorschläge (Regel 11), D.anteil = Anteil der Kellerschichten eines Assassinen.
// Wiederverwendet: start, werte (NA0), Einteilung und Befehle (UG0, UG5b). Notausschalter ?na=0 oder ?na5=0: niemand geht hin, gespeicherte Werte und Befehle ruhen.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',AUS=/[?&]na5?=0(?![0-9])/.test(Q),FK=['s','l','k','f'],BER=['nlocks','nfloor','nbeds','nroof'];
var D={tag:10,ende:600,anteil:.25},STUFEN=[20,35,50,65,80];
function laden(name,datei){if(root[name])return root[name];if(NODE)return require('./'+datei);if(typeof root.importScripts==='function')root.importScripts(datei+Q);return root[name]||null}
function RG(){return laden('AT3NACHTREGELN','nachtregeln.js')}
function streu(a,b,c){var h=Math.imul((a|0)^0x9E3779B9,0x85EBCA6B);h^=h>>>15;h=Math.imul(h^(b|0),0xC2B2AE35);h^=h>>>13;h=Math.imul(h^(c|0),0x27D4EB2F);h^=h>>>16;h=Math.imul(h,0x165667B1);return(h^(h>>>15))>>>0}
function ganz(v){v=Math.round(Number(v));return v>0?Math.min(1000,v):0}      // auch NaN wird 0

function roh(g){if(Array.isArray(g.na)&&g.na.length===4)return g.na.map(ganz);var s=RG().start(g);return FK.map(function(k){return ganz(s[k]*10)})}
function offen(g){return roh(g).reduce(function(m,v,i){return v<D.ende?m|1<<i:m},0)}
function merke(r){if(AUS||!r||!r.g||!Array.isArray(r.ks)||!r.ks[0])return;var m=offen(r.g);if(m!==15)r.ks[0][5]=m}

// Zuwachs eines Tags in Zehnteln: u verschiebt alle Grenzen gemeinsam, die Summe bleibt darum höchstens D.tag
function schule(g,seed,pid,td,B){var n=0,b,s=0,u=streu(seed^0x4e41,pid,td)/4294967296,W=roh(g);for(b in B)if(b!=='benches')n+=B[b];
 return BER.map(function(b,i){if(!n||!(B[b]>0))return 0;var a=Math.floor(s+u);s+=D.tag*B[b]/n;return Math.max(0,Math.min(Math.floor(s+u+1e-9)-a,D.ende-W[i]))})}
function dazu(p,x){var W=roh(p.g),neu=W.map(function(v,i){return Math.min(1000,v+x[i])}),o={},da=false;neu.forEach(function(v,i){if(v>W[i]){o[FK[i]]=(v-W[i])/10;da=true}});if(!da)return null;p.g.na=neu;return o}
function lebt(z,id){var p=z&&z.gla&&z.gla.per[id];return p&&p.g&&!p.g.dead?p:null}

function tag(z,td,orte){var o={},seed=z.wg?z.wg.seed|0:0;if(AUS)return o;for(var id in orte||{}){var p=lebt(z,id),B=orte[id];if(!p||!BER.some(function(b){return B[b]>0}))continue;var x=dazu(p,schule(p.g,seed,+id,td,B));if(x)o[id]=x}return o}
function bucht(z,zuwachs){var o={};if(AUS)return o;for(var id in zuwachs||{}){var p=lebt(z,id),e=zuwachs[id];if(!p||!e)continue;var x=dazu(p,FK.map(function(k){return ganz(Number(e[k])*10)}));if(!x)continue;o[id]=x;p.gv=(p.gv|0)+1;z.gla.zaehler++}return o}

function stufe(v){var i=0;while(i<STUFEN.length&&v>=STUFEN[i])i++;return i}
function verborgen(z,pid){if(!(z.kh&&z.kh.u&&z.kh.u[pid]))return false;var A=laden('AT3ASSESS','assessment.js'),S=RG().D().start;return !!A&&FK.some(function(k){return S[k].some(function(w){return !A.bekannt(pid,'stats:'+w,z)})})}
function koennen(z,pid){var p=!AUS&&pid!=null&&lebt(z,pid);if(!p)return null;if(verborgen(z,pid))return{u:1};var W=roh(p.g),h=RG().werte(p.g),o={best:'s',haus:{},stufen:{}},d=RG().D(),as=p.g.role==='Assassine',leicht=RG().werte(Object.assign({},p.g,{enemyGear:null}));if(as)o.plus=d.assassine;if(leicht.l>h.l||leicht.f>h.f)o.minus=-d.metall;
 FK.forEach(function(k,i){o[k]=W[i]/10;o.haus[k]=h[k];o.stufen[k]=stufe(o[k]);if(o[k]>o[o.best])o.best=k});return o}
function abdruck(g,f){if(!Array.isArray(g.na))return;f(-5300);roh(g).forEach(function(v){f(v)})}

var A={AUS:AUS,D:D,STUFEN:STUFEN,stufe:stufe,roh:roh,offen:offen,merke:merke,schule:schule,tag:tag,bucht:bucht,koennen:koennen,abdruck:abdruck};
if(NODE)module.exports=A;else root.AT3NACHTLERNEN=A;
})(typeof self!=='undefined'?self:globalThis);
