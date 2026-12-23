// WAS DIE DATEI TUT: Heimbringen (AT3 Schritt TF3b, TIERFANG_FAHRPLAN.md): was mit einem Tier geschieht, das der Suchtrupp (suchtrupp.js, TF3a) auf dem Karren mitbringt, und welches
// eigene Rind den Karren zieht. Nur Rechnung im Weltkern, geladen vom Suchtrupp bei Bedarf. Kein eigener Spielstand (Tiere in z.gla.wf, Rinder in z.ost).
//   platz(z, klasse, art)   freie Plätze für dieses Tier (0 = Rabies würde es kaufen). art = Artnummer aus tiere.js, darf fehlen
//   fasst(klasse)           so viele nimmt eine Fahrt mit: ein großes Tier, drei Hunde oder Wölfe, zwei Rinder hinterher
//   ochse(z, nr)            {ok, tempo, grund}: nr 0 = Karren und Ochse von Rabies (Tempo 15), sonst Nummer aus dem Stall ('w<nr>'), Gründe wie ochsenstall.js frei(), dazu too_weak
//   ochseLos(z, nr) · ochseHeim(z, nr, tage)   einspannen und ausspannen: unterwegs steht das Rind weder im Stall noch vor einer Fuhre; je Reisetag ein Arbeitstag
//   bringe(z, tier)         {wo:'zwinger'|'beastrium'|'stall'|'rabies', gold}; bucht Käfig oder Gold selbst. tier = {id, art, stufe, hp, w …}, schon aus der Welt
// Hunde und Wölfe kommen in den Hundekäfig (zwinger), Bären, Katzen und Rinder ins Beastrium; ein Rind geht in den Stall, wenn im Park kein Käfig dafür frei ist und eine Box leer steht.
// Alle Käfige voll oder kein Zwinger: Rabies kauft zum Zwingerpreis (wildfang.js ankauf; tier.raub = 1 für Ochsen aus Überfällen, dann nur 40 %, WL13). Streuner aus Rabies' Gerüchten bucht hundfang.js selbst (z.dwi.zw).
// Wiederverwendet (Regel 17): Käfig, Name, Preis wildfang.js; Stall, Zugkraft, Müdigkeit ochsenstall.js; Belegung tierschau.js. Kosten: nur beim Aufbruch und bei der Heimkehr, nie je Tick.
// Notausschalter ?tf=0, ?tf3=0, ?tf3b=0: nur der Ochse von Rabies, Unterbringung wie in TF3a, keine Käfige für die neuen Bären und Katzen (wildfang.js). Wer unterwegs ist, kommt heim.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',GEH={};
var AUS=/[?&]tf(3b?)?=0(?![0-9])/.test(Q);
// Vorschläge (Regel 11, Empfehlung ohne Rückfrage)
var Z={
 tempo:15,                     // Karren mit dem Ochsen von Rabies (daten/suchtrupp.json tempo) = ein mittlerer eingearbeiteter Ochse, 1.500 Promille in ochsenstall.js team()
 min:5, max:25,                // langsamstes und schnellstes eigenes Rind
 fasst:{streuner:3,wildhund:3,wolf:3,rind:2,baer:1,katze:1},
 wund:50, wundTage:2           // unter 50 % Leben kämpft das Tier zwei Spieltage nicht in der Grube (tierkampf.js Feld wund)
};
function mod(g,f){if(root[g])return root[g];if(NODE)return require('./'+f);if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function WF(){var w=mod('AT3WILDFANG','wildfang.js');return w&&!w.AUS?w:null}
function TI(){return mod('AT3TIERE','tiere.js')}
function OST(){return mod('AT3OCHSENSTALL','ochsenstall.js')}
function BAU(){return mod('AT3BAU','bau.js')}
function TS(){return mod('AT3TIERSCHAU','tierschau.js')}
function artVon(nr){return TI().D().arten[nr]||null}

// ── Platz ──
function platz(z,klasse,art){var a=z&&z.gla,W=WF();if(!a||!a.zg||!W||!Z.fasst[klasse])return 0;if(art!=null){var s=artVon(art);if(!s||!W.kaefigArt(s))return 0}
 return Math.max(0,W.D().maxGefangen-(a.wf?a.wf.tiere.length:0))}
function fasst(klasse){return Z.fasst[klasse]||0}
// Steht dieses gefangene Tier in einem Käfig von Menagerie oder Beastrium? (frisch gerechnet, tierschau.js merkt sich seine Belegung 32 Ticks lang)
function imKaefig(z,id){var B=z.kb&&z.kb.bauten;if(!B||!B.some(function(b){return b.id==='menagerie'||b.id==='beastrium'}))return false;var T=TS();if(!T||T.AUS)return false;
 var L=T.gefangene(z),weg={};return B.some(function(b){var l=b.fertig&&T.BAUTEN.indexOf(b.id)>=0?T.lage(b.id,b.dreh):null;if(!l)return false;var P=T.belegung(l,L,weg).plaetze;for(var k in P)if(P[k].id===id)return true;return false})}
function kaufe(z,t){var W=WF(),g=W?W.ankauf({wa:t.art,stufe:t.stufe,raub:t.raub},TI().D().arten):0;if(!z.bau&&BAU())z.bau=BAU().neu();if(z.bau){z.bau.gold+=g;z.bau.zaehler=(z.bau.zaehler|0)+1}return{wo:'rabies',gold:g}}
function bringe(z,t){if(AUS||!z||!z.gla||!t||!artVon(t.art))return null;var W=WF(),e=z.gla.zg&&W?W.einsperren(z,{id:t.id,wa:t.art,w:t.w,weib:t.weib,rasse:t.rasse}):null;if(!e)return kaufe(z,t);
 if(t.raub)e.raub=1;                                                          // WL13: Brandzeichen, bleibt am Eintrag
 if(t.hp<Z.wund)e.wund=Math.floor(z.tick/12000)+Z.wundTage;
 if(e.art==='hund')return{wo:'zwinger',gold:0};
 var O=e.art==='stier'?OST():null;if(O&&!O.AUS&&!imKaefig(z,e.id)&&O.einstallen(z,e.id))return{wo:'stall',gold:0};
 return{wo:'beastrium',gold:0}}

// ── Wer zieht ──
function ochse(z,nr){if(!nr)return{ok:true,tempo:Z.tempo,grund:''};var O=OST(),nein=function(g){return{ok:false,tempo:0,grund:g}};if(AUS||!O)return nein('off');
 var g=O.frei(z,nr);if(g)return nein(g);var T=O.team(z,[nr]);if(!T||!T.tf)return nein('too_weak');
 return{ok:true,tempo:Math.max(Z.min,Math.min(Z.max,Math.round(T.tf/100))),grund:''}}
function ochseLos(z,nr){var O=OST();if(nr&&O&&O.lebt(z,nr))O.los(z,[nr],O.SUCHE)}
function ochseHeim(z,nr,tage){var O=OST();if(nr&&O&&O.lebt(z,nr))O.heim(z,[nr],Math.round(Math.max(0,+tage||0)*4000))}      // 4.000 Ticks auf der Straße = 1 Arbeitstag

var H={AUS:AUS,Z:Z,platz:platz,fasst:fasst,bringe:bringe,ochse:ochse,ochseLos:ochseLos,ochseHeim:ochseHeim};
if(NODE)module.exports=H;else root.AT3HEIM=H;
})(typeof self!=='undefined'?self:this);
