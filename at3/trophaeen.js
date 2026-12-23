// WAS DIE DATEI TUT: Die Trophäen der 90 Berüchtigten in AT3 (Schritt BO1, BOSSE_FAHRPLAN.md): Fund, Lager, Träger und Bonus. +2 je Totenkopf auf die Waffengattung des Besiegten, wie in 1.0 (dist/relics.js).
// Fund: Wer im Verzeichnis der Besiegten steht (beute.js verzeichnis: Kerkerbuch und Boss-Waffen, daheim angekommen), gibt genau eine Trophäe her, egal ob Außenposten, Karawane, Raubzug oder Story. Darum
//   reicht auch nach, wer schon vor BO1 im Kerker saß. Eine Trophäe verschwindet nie; wird der Boss wieder frei und noch einmal besiegt, gibt es keine zweite.
// Spielstand z.tro = [{id, art, tag, von, ort, pid|0}], entsteht mit dem ersten Fund. art = Kennung des Berüchtigten, je art höchstens ein Eintrag, je pid höchstens einer. tag = Tag des Funds, von = sein Name.
// Am Kämpfer liegt das 1.0-Feld g.relic = {id, type, w, n} (n = Bonus in Punkten, nur für kampfchance.js). Die Liste hat immer recht: schritt() gleicht alle eigenen Leute ab, auch nach Kampf und Heilung.
// Nie doppelt: g.mastery wird nie verändert. Im Kampf zählt der Bonus nur über M.mastery, und diese Funktion wird je Fenster oder Kern genau einmal umhüllt: im Kampffenster von relics.js, im Kampfkern
//   („nur Ergebnis“) von kampf(M) hier. Beide setzen und achten dasselbe Kennzeichen M.mastery.relic. Berüchtigte selbst (g.notorious) bekommen nichts.
// Befehl troGib {id, pid}: anlegen, von einem anderen übernehmen, pid 0 = ablegen. Gesperrt, solange Geber oder Nehmer unterwegs ist oder gleich kämpft. Wer stirbt oder verkauft wird, dessen Trophäe liegt wieder im Lager.
// gib(z, art, daten{ort, von}) → Eintrag oder null (gibt es schon) · bonus(g, waffe) → 0, 2 … 10 · daten(z) → {L:[…], meld} für die Anzeige (BO2, über glaDaten {trophaeen:1})
// Kosten: ohne Trophäe ein Vergleich, sonst alle 20 Ticks ein Blick auf die eigenen Leute; wächst nicht mit der Welt, höchstens 90 Einträge. Kein Zufall.
// Notausschalter ?bo1=0, ?bo=0: kein Fund, niemand trägt etwas, kein Bonus; die Liste bleibt im Spielstand.
(function(root){
'use strict';
var AUS=/[?&]bo1?=0(?![0-9])/.test(root.location&&root.location.search||'');
var TAG=12000,JE=2,MELD=null;
// Kennung:Waffe:Name aus daten/beruechtigte.json, je Totenkopf eine Zeile (tests/at3-bo1.cjs vergleicht mit den Daten und mit 1.0)
var T={},ZEILEN=[
 'zahnlos:club:Odo the Toothless|nasenlos:short:Fenn No-Nose|ohren:dagger:Lusk the Ear Collector|bemalt:spear:Wode the Painted|deserteur:gladius:Varro the Deserter|nirgendritter:long:Sir Pell of Nowhere|erbe:greatsword:Lucan the Heir|holzfaeller:axe:Bram the Woodcutter|nordmann:doubleaxe:Ulf the Northman|wirtin:throwaxe:Berta the Innkeeper|bettelkoenig:mace:Crispin the Beggar King|geselle:hammer:Hob the Journeyman|fischkopf:trident:Gill the Fish Head|nachtwaechter:halberd:Dorn the Night Watchman|hirte:javelin:Tam the Shepherd|vogelfaenger:net:Finch the Birdcatcher|wilderer:bow:Rook the Poacher|zoellner:crossbow:Mott the Toll Collector',
 'glasauge:javelin:Marl Glass-Eye|halbe:axe:Stub the Half|grinse:short:Jory Grin|gehaengt:club:Gallus the Hanged|haken:gladius:Corvo Hook-Hand|giftmischerin:dagger:Nella the Poisoner|falschspieler:long:Silas the Cardsharp|landsknecht:greatsword:Gerolt the Sellsword|frostbart:doubleaxe:Hrolf Frostbeard|jongleur:throwaxe:Pippo the Juggler|bruderhieb:mace:Brother Wallop|glockengiesser:hammer:Clem the Bell Founder|saujaeger:spear:Harl the Boar Hunter|aalkoenig:trident:Slith the Eel King|fahnentraeger:halberd:Aldo the Standard Bearer|rattenfaenger:net:Wim the Ratcatcher|fuechsin:bow:Reva the Vixen|tueftler:crossbow:Cog the Tinkerer',
 'verbrannt:doubleaxe:Ash the Burned|gehoernt:spear:Tarrus the Horned|schnabel:dagger:Doctor Beak|schlachter:axe:Gorb the Butcher|bleich:long:Pallas the Pale|kraehe:bow:Morrow the Crowman|meuchler:short:Sable the Cutthroat|gefallener:gladius:Rufus the Fallen Champion|scharfrichter:greatsword:Malchus the Headsman|kopfjaeger:throwaxe:Tzek the Headhunter|hoehlenmensch:club:Ugg the Caveman|kerkermeister:mace:Brock the Jailer|zyklop:hammer:Polph the Cyclops|ertrunkener:trident:Ebb the Drowned|landvogt:halberd:Gisler the Bailiff|wuestenreiter:javelin:Sirocco the Desert Rider|retiarius:net:Nestor the Netman|kopfgeldjaeger:crossbow:Holt the Bounty Hunter',
 'riese:hammer:Gog the Giant|witwe:net:Livia the Black Widow|rotbart:doubleaxe:Ruddock Redbeard|baer:club:Bruin the Bearman|puppenmacher:dagger:Silvan the Dollmaker|pirat:short:Barnaby the Keelhauler|tribun:gladius:Cassian the Renegade Tribune|schwarzritter:long:Mordant the Black Knight|wolfsfuerst:greatsword:Lyall the Wolf Prince|menschenfresser:axe:Gorm the Man-Eater|haeuptling:throwaxe:Brogar the Chieftain|knochenmann:mace:Rattle the Bone Man|hirschkoenig:spear:Herne the Stag King|seehexe:trident:Undra the Sea Witch|gardehauptmann:halberd:Octavian the Guard Captain|amazone:javelin:Thessa the Amazon|gruenermann:bow:Moss the Green Man|belagerer:crossbow:Trebor the Besieger',
 'eisenmaske:greatsword:Anon the Iron Mask|gesichtslos:dagger:Nemo the Faceless|nachtigall:short:Philomena the Nightingale|unbesiegt:gladius:Maximus the Undefeated|koenigohneland:long:Leofric the King of Nothing|berserker:axe:Skagi the Berserker|minotaurus:doubleaxe:Asterion the Minotaur|teufel:throwaxe:Nick the Devil Next Door|troll:club:Grumm the Bridge Troll|vogelscheuche:mace:Straw Jack the Scarecrow|donnergott:hammer:Torrun the Thunderer|drachentoeter:spear:Sigmar the Dragonslayer|seekoenig:trident:Pelagius the Sea King|eisernejungfrau:halberd:Isolde the Iron Maiden|sonnenkoenig:javelin:Auric the Sun King|seelenfischer:net:Charro the Soul Fisher|nebelgeist:bow:Brume the Mist Ghost|eisenbaron:crossbow:Baron Ferrum the Iron'];
ZEILEN.forEach(function(z,i){z.split('|').forEach(function(e){var p=e.split(':');T[p[0]]={stufe:i+1,w:p[1],name:p[2]}})});

function mod(g,f){return root[g]||(typeof module!=='undefined'&&module.exports?require('./'+f):null)}
function kennt(a){return typeof a==='string'&&Object.prototype.hasOwnProperty.call(T,a)}
function text(s,n){return typeof s==='string'?s.slice(0,n):''}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}

// ── Bonus: dieselbe Regel wie relics.js (R.bonus, R.bonusOf) ──
function punkte(a){return JE*(kennt(a)?T[a].stufe:1)}
function bonus(g,waffe){var r=g&&g.relic;if(!r||g.notorious)return 0;var w=r.w||(kennt(r.type)?T[r.type].w:'');return w&&w===waffe?punkte(r.type):0}
// Kampfkern: M.mastery umhüllen. true = jetzt eingebaut, false = war schon (relics.js oder hier)
function kampf(M){if(!M||typeof M.mastery!=='function'||M.mastery.relic)return false;var alt=M.mastery;M.mastery=function(g,id){return alt(g,id)+bonus(g,id)};M.mastery.relic=true;return true}

// ── Lager und Träger (Weltkern) ──
function vonArt(z,a){var L=z.tro||[];for(var i=0;i<L.length;i++)if(L[i].art===a)return L[i];return null}
function gib(z,a,d){if(AUS||!kennt(a)||vonArt(z,a))return null;d=d||{};var e={id:'tro-'+a,art:a,tag:Math.floor(z.tick/TAG),von:text(d.von,60)||T[a].name,ort:text(d.ort,60),pid:0};(z.tro||(z.tro=[])).push(e);stups(z);return e}
function stups(z){if(z.gla)z.gla.zaehler=(z.gla.zaehler|0)+1}      // die Gladiatorenmeldung geht neu hinaus
function person(z,pid){var W=mod('AT3WAFFEN','waffen.js');return W?W.person(z,pid):z.gla&&z.gla.per[pid]||null}      // auch, wer gerade in einem anderen Park ist
function lebt(r){return !!(r&&r.g&&!r.g.dead)}
function weg(z,pid){var W=mod('AT3WAFFEN','waffen.js'),G=mod('AT3GLAD','gladiatoren.js');return !z.gla.per[pid]||!!(W&&W.gesperrt(z,pid))||!!(G&&G.unterwegs(z,pid))}
function trage(r,e){var g=r.g,a=g.relic;if(!e){if(a===undefined)return false;delete g.relic;r.gv=(r.gv|0)+1;return true}
 var w=T[e.art].w,n=punkte(e.art);if(a&&a.id===e.id&&a.type===e.art&&a.w===w&&a.n===n)return false;g.relic={id:e.id,type:e.art,w:w,n:n};r.gv=(r.gv|0)+1;return true}
function abgleich(z){var a=z.gla,P={},ge=false;if(!AUS)z.tro.forEach(function(e){if(!e.pid)return;var r=person(z,e.pid);if(!lebt(r)||P[e.pid]){e.pid=0;ge=true;return}P[e.pid]=e;if(!a.per[e.pid]&&trage(r,e))ge=true});
 for(var id in a.per){var r=a.per[id];if(r&&r.g&&trage(r,P[id]||null))ge=true}if(ge)stups(z)}
function BEU(){var B=mod('AT3BEUTE','beute.js');if(!B&&!BEU.v&&typeof root.importScripts==='function'){BEU.v=1;try{root.importScripts('beute.js'+(root.location&&root.location.search||''))}catch(e){}B=root.AT3BEUTE}return B||null}
// Wer besiegt daheim angekommen ist und noch keine Trophäe hergab
function nachreichen(z){var B=BEU();if(!B)return;B.verzeichnis(z,false).forEach(function(a){if(!kennt(a)||vonArt(z,a))return;var s=z.bg&&z.bg.L.filter(function(e){return e.id===a})[0];gib(z,a,{ort:s&&s.ort})})}
function schritt(z){if(!z.gla)return;if(!AUS&&z.tick%100===0)nachreichen(z);if(z.tro&&z.tro.length)abgleich(z)}

// ── Befehl. Antwort steht in daten(z).meld (nicht gespeichert): '' = erledigt, sonst gone, nobody, away ──
var ARTEN={troGib:function(w){return !!w&&typeof w==='object'&&typeof w.id==='string'&&w.id.length<=60&&ganz(w.pid,0,2147483647)}};
function setze(z,w){var e=(z.tro||[]).filter(function(x){return x.id===w.id})[0];if(!e)return 'gone';if(e.pid===w.pid)return '';
 if(w.pid&&!lebt(z.gla.per[w.pid]))return 'nobody';if(e.pid&&lebt(person(z,e.pid))&&weg(z,e.pid)||w.pid&&weg(z,w.pid))return 'away';
 z.tro.forEach(function(x){if(x.pid===w.pid)x.pid=0});e.pid=w.pid;abgleich(z);return ''}
function befehl(z,art,w){if(AUS||!z.gla||!ARTEN[art]||!ARTEN[art](w))return;MELD={tick:z.tick,id:w.id,pid:w.pid,grund:setze(z,w)};stups(z)}
function daten(z){return AUS||!z||!z.gla?null:{L:(z.tro||[]).map(function(e){var t=T[e.art];return{id:e.id,art:e.art,tag:e.tag,von:e.von,ort:e.ort,pid:e.pid,stufe:t.stufe,w:t.w,bonus:punkte(e.art),fest:e.pid&&weg(z,e.pid)?1:0}}),meld:MELD&&Object.assign({},MELD)}}

// ── Spielstand ──
function stand(L){return L.map(function(e){return{id:e.id,art:e.art,tag:e.tag,von:e.von,ort:e.ort,pid:e.pid}})}
function streu(s){var h=0x811c9dc5;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);return h|0}
function abdruck(L,f){f(-8101);f(streu(JSON.stringify(stand(L))))}
// Kaputtes fällt einzeln weg (Besiegte reichen dann nach), nie ein Grund, nicht zu laden
function ausStand(d){var A={},P={},L=[];(Array.isArray(d)?d:[]).forEach(function(e){if(!e||typeof e!=='object'||!kennt(e.art)||A[e.art])return;A[e.art]=1;var p=ganz(e.pid,1,2147483647)&&!P[e.pid]?e.pid:0;if(p)P[p]=1;
 L.push({id:'tro-'+e.art,art:e.art,tag:ganz(e.tag,0,4e11)?e.tag:0,von:text(e.von,60)||T[e.art].name,ort:text(e.ort,60),pid:p})});return L.length?L:null}

var P={get AUS(){return AUS},schalter:function(v){AUS=!!v},ART:T,ARTEN:ARTEN,punkte:punkte,bonus:bonus,kampf:kampf,gib:gib,befehl:befehl,schritt:schritt,daten:daten,stand:stand,abdruck:abdruck,ausStand:ausStand};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3TROPHAEEN=P;
})(typeof self!=='undefined'?self:this);
