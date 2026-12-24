// WAS DIE DATEI TUT: Das Kerkerbuch im Weltkern (AT3 Schritt BG2, GEFAENGNIS_FAHRPLAN.md): Jeder besiegte Berüchtigte sitzt genau einmal darin, aus Angriff (angriffzug.js) und Raubzug (raubzug.js).
// Weg: Nach einem Sieg steht im Ergebnis boss {id, wer, waffe, wunden} (beute.js bossAus). nimm() hängt ihn an den Trupp (t.boss, „unterwegs“), heim() schreibt ihn bei der Heimkehr ins Buch.
//   Kommt niemand lebend heim, ist er wieder frei, und seine Waffe, falls Fremde sie doch bringen, ist gewöhnliche Beute (sonst gälte er im Verzeichnis weiter als besiegt).
// Genau einmal: Das Ergebnis selbst gilt je Kampfkennung einmal (Buch in beiden Zügen), im Kerkerbuch steht jede Kennung einmal. Eine kaputte Angabe fällt weg, der Kampf wird trotzdem gebucht.
// Spielstand z.bg = {v:1, L:[{id, tick, ort, wer, waffe, wunden:[[Körperteil, Art]]}], pfahl:[höchstens eine Kennung]}, entsteht mit dem ersten Insassen. tick = Augenblick der Niederlage, 0 = unbekannt.
//   Körperteil = Kennung aus 1.0 (head, chest, lua …), Art = cut, stab, break, bruise oder wound. Unbekanntes ist leer, nichts wird erfunden.
// Früher Besiegte (alte Stände, Verzeichnis in z.gla.ang.beute) ziehen beim Laden ohne Einzelheiten ein; das läuft bei jedem Laden und ändert nichts, wenn sie schon sitzen.
// Befehle: kerkerPfahl {id} schickt ihn zu den Barden, der bisherige Gast geht im selben Zug in seine Zelle; kerkerZelle {id} holt ihn zurück. daten(z) dazu: stufe, tage (null = unbekannt), heil
//   (0 liegt, 1 sitzt mit Verband, 2 steht mit Narben), unterwegs, meld = Antwort auf den letzten Befehl (nicht gespeichert). Meldung an den Hauptkern: zustand.kerker, Ereignis at3:kerker.
// Kosten: nichts je Tick, höchstens 90 Einträge, unter 20 KB. Kein Zufall. Notausschalter ?bg=0, ?bg2=0: niemand Neues, keine Befehle, keine Meldung; wer sitzt oder schon gefesselt unterwegs ist, bleibt erhalten.
(function(root){
'use strict';
var AUS=/[?&]bg2?=0(?![0-9])/.test(root.location&&root.location.search||'');
var TAG=12000,MAX_TICK=4e15,LANG=36,WUNDEN=4,LIEGT=3,SITZT=10;      // Tage: Vorschlag (Regel 11)
// Die 90 aus daten/beruechtigte.json, je Stufe eine Zeile (der Test vergleicht)
var S={};[
 'zahnlos nasenlos ohren bemalt deserteur nirgendritter erbe holzfaeller nordmann wirtin bettelkoenig geselle fischkopf nachtwaechter hirte vogelfaenger wilderer zoellner',
 'glasauge halbe grinse gehaengt haken giftmischerin falschspieler landsknecht frostbart jongleur bruderhieb glockengiesser saujaeger aalkoenig fahnentraeger rattenfaenger fuechsin tueftler',
 'verbrannt gehoernt schnabel schlachter bleich kraehe meuchler gefallener scharfrichter kopfjaeger hoehlenmensch kerkermeister zyklop ertrunkener landvogt wuestenreiter retiarius kopfgeldjaeger',
 'riese witwe rotbart baer puppenmacher pirat tribun schwarzritter wolfsfuerst menschenfresser haeuptling knochenmann hirschkoenig seehexe gardehauptmann amazone gruenermann belagerer',
 'eisenmaske gesichtslos nachtigall unbesiegt koenigohneland berserker minotaurus teufel troll vogelscheuche donnergott drachentoeter seekoenig eisernejungfrau sonnenkoenig seelenfischer nebelgeist eisenbaron'
].forEach(function(z,i){z.split(' ').forEach(function(id){S[id]=i+1})});
var TEIL='head neck chest belly ls rs lua rua lfa rfa lh rh lt rt lsh rsh lf rf'.split(' '),ART=['cut','stab','break','bruise','wound'];
function kennt(id){return typeof id==='string'&&Object.prototype.hasOwnProperty.call(S,id)}
// BG10: Lange Ortsnamen enden am Wort und ohne den Nachsatz hinter dem Komma („Hunter's Lodge, Where Arro“); auch in alten Ständen. Zweimal gekürzt ist wie einmal
function text(s){if(typeof s!=='string'||s.length<LANG)return typeof s==='string'?s:'';var t=s.slice(0,LANG),i=t.lastIndexOf(', ');if(i>7)return t.slice(0,i);i=s.length>LANG?t.lastIndexOf(' '):0;return i>7?t.slice(0,i):t}
function kopie(x){return JSON.parse(JSON.stringify(x))}
// Lesbare Fassung einer Angabe oder null
function form(b){if(!b||typeof b!=='object'||!kennt(b.id))return null;var t=b.tick;
 return{id:b.id,tick:typeof t==='number'&&t===Math.floor(t)&&t>=0&&t<=MAX_TICK?t:0,ort:text(b.ort),wer:text(b.wer),waffe:text(b.waffe).slice(0,20),
  wunden:(Array.isArray(b.wunden)?b.wunden:[]).filter(function(w){return Array.isArray(w)&&TEIL.indexOf(w[0])>=0&&ART.indexOf(w[1])>=0}).slice(0,WUNDEN).map(function(w){return[w[0],w[1]]})}}
function hat(z,id){return !!z.bg&&z.bg.L.some(function(e){return e.id===id})}
// Ins Buch, höchstens einmal je Kennung. ort und boss.tick dürfen fehlen (dann hier und jetzt)
function fange(z,boss,ort){var e=form(boss);if(!e||hat(z,e.id))return false;if(boss.tick==null)e.tick=z.tick;if(ort!=null)e.ort=text(ort);
 if(!z.bg)z.bg={v:1,L:[],pfahl:[],n:0};z.bg.L.push(e);z.bg.n=(z.bg.n|0)+1;return true}
// Nach dem Kampf: t = Trupp (ids = Überlebende), w = Ergebnis
function nimm(z,t,w,ort){var b=AUS||!w||w.sieger!==0||!t.ids.length?null:form(w.boss);if(!b||hat(z,b.id))return false;b.tick=z.tick;b.ort=text(ort);t.boss=b;return true}
// Heimkehr: stuecke = Waffen, die der Trupp mitbringt (vor dem Einräumen)
function heim(z,t,stuecke){var b=t.boss,W=(stuecke||[]).filter(function(s){return s&&s.src==='boss'});delete t.boss;
 if(!t.ids.length){if(b||!AUS)W.forEach(function(s){s.src='loot';s.forgeQuality=-.1;delete s.boss;delete s.story});return false}
 if(b)return fange(z,b,b.ort);
 return !AUS&&W.length>0&&fange(z,{id:W[0].boss,tick:0})}      // Trupp aus einem Stand vor BG2: besiegt ist er, mehr weiß niemand
function trupps(z){var a=z.gla,L=a&&a.ang?a.ang.zug.slice():[];if(a&&a.rz&&a.rz.b)L.push(a.rz.b);return L}
function unterwegs(z){var L=[];trupps(z).forEach(function(t){if(t.boss&&t.ids.length&&!hat(z,t.boss.id)&&L.indexOf(t.boss.id)<0)L.push(t.boss.id)});return L}

function okId(w){return !!w&&typeof w==='object'&&!Array.isArray(w)&&kennt(w.id)}
var ARTEN={kerkerPfahl:okId,kerkerZelle:okId};
function befehl(z,art,w){var B=z.bg;if(AUS||!B||!ARTEN[art]||!okId(w))return;var g=B.pfahl[0]||'',m={tick:z.tick,art:art,id:w.id,ok:1,zurueck:''};
 if(art==='kerkerPfahl'){if(!hat(z,w.id))m.ok=0;else if(g!==w.id){B.pfahl=[w.id];m.zurueck=g}}
 else if(g!==w.id)m.ok=0;else{B.pfahl=[];m.zurueck=g}
 B.m=m;B.n=(B.n|0)+1}

function daten(z){var B=z.bg,h=Math.floor(z.tick/TAG);
 return{L:B?B.L.map(function(e){var r=kopie(e);r.stufe=S[e.id];r.tage=e.tick?Math.max(0,h-Math.floor(e.tick/TAG)):null;r.heil=r.tage==null||r.tage>=SITZT?2:r.tage>=LIEGT?1:0;return r}):[],
  pfahl:B?B.pfahl.slice():[],unterwegs:unterwegs(z),meld:B&&B.m?kopie(B.m):null}}
// Ändert sich genau dann, wenn der Hauptkern Neues wissen muss; '' = noch nie ein Gefangener
function schluessel(z){var U=AUS?[]:unterwegs(z);return AUS||!z.bg&&!U.length?'':z.version+':'+(z.bg?z.bg.L.length+':'+(z.bg.n|0)+':'+z.bg.pfahl.join():'')+':'+Math.floor(z.tick/TAG)+':'+U.join()}

function streu(s){var h=0x811c9dc5;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);return h|0}
function stand(B){return kopie({v:1,L:B.L,pfahl:B.pfahl})}
function abdruck(B,f){f(-7872);f(streu(JSON.stringify(stand(B))))}
// Laden: d = z.bg im Stand (oder nichts), z = Welt mit fertigem z.gla, roh = ganzer Stand. Nie ein Grund, das Spiel nicht zu laden
function ausStand(d,z,roh){z.bg=null;(d&&Array.isArray(d.L)?d.L:[]).forEach(function(e){var f=form(e);if(f)fange(z,f)});
 trupps(z).forEach(function(t){if(t.boss==null)return;var f=form(t.boss);if(f)t.boss=f;else delete t.boss});
 var a=z.gla,r=roh&&roh.gla&&roh.gla.rz&&roh.gla.rz.b,b=r&&a&&!(a.rz&&a.rz.b)?form(r.boss):null;if(b)fange(z,b);      // unlesbarer Raubzug: Die Leute sind daheim, er auch
 if(!AUS&&a&&a.ang)(a.ang.beute||[]).forEach(function(e){(e.boss||[]).forEach(function(id){fange(z,{id:id,tick:0})})});
 if(z.bg){z.bg.n=0;z.bg.pfahl=(d&&Array.isArray(d.pfahl)?d.pfahl:[]).filter(function(id){return hat(z,id)}).slice(0,1)}return z.bg}

var P={get AUS(){return AUS},schalter:function(v){AUS=!!v},STUFE:S,TEIL:TEIL,ART:ART,ARTEN:ARTEN,fange:fange,hat:hat,daten:daten,nimm:nimm,heim:heim,befehl:befehl,schluessel:schluessel,stand:stand,abdruck:abdruck,ausStand:ausStand};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3KERKER=P;
})(typeof self!=='undefined'?self:this);
