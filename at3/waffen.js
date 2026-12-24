// WAS DIE DATEI TUT: Jede Waffe, jeder Schild und jedes Rüstungsteil ist ein eigenes Stück mit Kennung (AT3 Schritt WS0, WAFFEN_FAHRPLAN.md). Hier liegt die Waffenkammer des
// Ludus (z.wk): Liste aller Stücke, wer welches trägt, was von Hand festgehalten wird, Verteilung von selbst und von Hand, Übernahme alter Spielstände.
// Ein Stück ist ein unveränderter 1.0-Gegenstand (makeItem) mit wenigen Feldern dazu (src, maker, forgedDay, story; Schnittstelle im Fahrplan). Am Mann liegt eine Abschrift im
// 1.0-Feld g.enemyGear, damit reist es in jeden Kampf. Die Liste hat immer recht: Aus einem Kampf kommt nur der Zustand zurück (ausKampf), nie Werte oder Geschichte; was dem
// Mann im Ergebnis fehlt, bekommt er wieder, Fremdes fällt weg. Wer tot ist, dessen Stücke gehen mit höchstens halbem Zustand in die Kammer zurück (wie B6).
// Aus 1.0 übernommen (data.js, Zahlen unverändert): Klassenregeln (allowedMelee, allowedRanged, allowedShield, classArmor), Preis (gearPrices, itemPrice), Ankauf 42 % (sellItem),
// Reparaturpreis (repairCost), Güteschritt 4^((q−1)/5) als feste Tabelle. Vorschläge (Regel 11): Grundbestand, Mitgebrachtes, Schwelle 2 %, Reihenfolge nach Talent.
// Ablauf einmal je Spielstunde (ausruestung.js schritt): Tote, Abgleich (nur wo der Datensatz neu ist), Verteilung (nur wenn sich etwas geändert hat, sonst einmal je Tag).
// Kerne: nur Weltkern (Regel 13), kein Zufall (Regel 4 des Fahrplans). Kosten hängen nur an den eigenen Leuten und höchstens MAX Stücken (Regel 14).
// WS4: ausErgebnis bucht nach Missionen und fremden Arenen Träger, Kämpfe und Kills (Rechnung: waffengeschichte.js), Notausschalter ?ws4=0.
// NG1: Feld modell (arsenal.js, erst geladen, wenn ein Stück eins hat) läuft überall mit; wert() rechnet dann mit der Stärke seiner Stufe.
// GU3 (GUERTEL_FAHRPLAN.md): optionales Feld wk.leer {pid:{platz:1}} = von Hand abgelegt, diesen Platz lässt die Automatik frei, bis man dort wieder etwas anlegt oder sie wieder machen lässt.
// Notausschalter ?gu3=0 (die Automatik beachtet das Feld nicht, es bleibt gespeichert).
// NG8 (ARSENAL_FAHRPLAN.md): wk.ng {Modell: Tag} (optional) = welche Arsenal-Stücke je in der Kammer waren; schild(s) → [Name, Stufe, Satz] oder null, ehre(s) = Legendäres oder Turnierpreis
// (Sammelknöpfe und volle Kammer lassen es aus). Notausschalter ?ng8=0, ?ng=0 (gemerkt wird weiter).
// GM1 (GLADIATORMENUE_FAHRPLAN.md): Wer zuerst zugreift, gesperrte Waffenart, Talentwaffe zuerst und die Verteilung selbst liegen in rangfolge.js (wk.gm, optional). verteilen hier unten ist die
// alte Fassung und läuft nur noch mit ?gm=0 oder ?gm1=0.
// NG7: Turnierpreise (Stufe T) sind unverkäuflich: ehrenpreis(s); der Marktstand (waffenstand.js hin) weist sie ab, eine volle Kammer gibt sie nie weg. Gilt auch mit ?ng7=0.
// Notausschalter ?ws=0 und ?ws0=0 (alles wie B6, die Stücke bleiben im Spielstand liegen); ?park=1 (alte Parks) behält den Markteinkauf.
(function(root){
'use strict';
function mod(g,f){return root[g]||(typeof module!=='undefined'&&module.exports?require('./'+f):null)}
function RU(){return mod('AT3RUEST','ausruestung.js')}
function GES(){if(!root.AT3GESCHICHTE&&typeof module!=='undefined'&&module.exports)return require('./waffengeschichte.js');if(!root.AT3GESCHICHTE&&typeof root.importScripts==='function'){try{root.importScripts('waffengeschichte.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3GESCHICHTE||null}      // WS1, erst beim ersten Kampf geladen
function ARS(){if(!root.AT3ARSENAL&&typeof module!=='undefined'&&module.exports)return require('./arsenal.js');if(!root.AT3ARSENAL&&typeof root.importScripts==='function'){try{root.importScripts('arsenal.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3ARSENAL||null}      // NG1
function RANG(){if(!root.AT3RANGFOLGE&&typeof module!=='undefined'&&module.exports)return require('./rangfolge.js');if(!root.AT3RANGFOLGE&&typeof root.importScripts==='function'){try{root.importScripts('rangfolge.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3RANGFOLGE||null}      // GM1
function NUM(){if(!root.AT3NUMERIUS&&typeof module!=='undefined'&&module.exports)return require('./numerius-kern.js');if(!root.AT3NUMERIUS&&typeof root.importScripts==='function'){try{root.importScripts('numerius-kern.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3NUMERIUS||null}      // GM7
function modellOk(s){if(s.modell!==undefined&&(typeof s.modell!=='string'||!/^n[wsrb]\d{3}$/.test(s.modell)))delete s.modell;if(s.modell&&s.q===6&&ARS())ARS().erneuere(s);return s}      // NG10: alte Werte von 6+, 6++ und T beim Laden und Einräumen umstellen
function ANG(){var a=mod('AT3ANGRIFFZUG','angriffzug.js');return a&&!a.AUS?a:null}
var AUS=!!(root.location&&/[?&](ws0?=0|park=1)\b/.test(root.location.search||''));
var AUS4=!!(root.location&&/[?&]ws4=0\b/.test(root.location.search||''));
var AUSK=!!(root.location&&/[?&]wk0?=0\b/.test(root.location.search||''));      // WK0: Rente aus      // WS4: keine Kills, Träger, Kämpfe; Waffen Gefallener kommen immer zurück
var AUSL=!!(root.location&&/[?&]gu3=0(?![0-9])/.test(root.location.search||''));      // GU3
var AUS8=!!(root.location&&/[?&]ng8?=0(?![0-9])/.test(root.location.search||''));      // NG8
var STAND=1,TAG=12000,M31=2147483647,MAX=10000,MAX_STAND=20000,MORGEN=1200,VOR_KAMPF=600;
var ANKAUF=42,KAPUTT=60,TOT=50,STUFE1=5,SCHWELLE=1020;      // STUFE1: ab so vielen Kills hat eine Waffe Geschichte (Stufe „Blooded“ in waffengeschichte.js)
// 1.0 weaponDefs [Schaden, –, Fernwaffe], shieldDefs [Schutz, Gewicht], armorDefs [Schutz, Gewicht]
var DEF={weapon:{dagger:[13],short:[16],gladius:[18],long:[20],axe:[24],doubleaxe:[33],club:[23],mace:[28],hammer:[39],spear:[18],trident:[20],halberd:[30],greatsword:[32],javelin:[25,0,1],throwaxe:[23,0,1],net:[0,0,1],bow:[19,0,1],crossbow:[40,0,1]},
 shield:{buckler:[8,1.5],smallshield:[12,2.5],roundshield:[18,4],scutum:[26,7],tower:[33,11]},
 armor:{helm:[10,2.5],chestplate:[15,7],leftarm:[9,2],rightarm:[9,2],leftleg:[11,3],rightleg:[11,3],leftshoulder:[10,1.5],rightshoulder:[10,1.5],belt:[5,1]}};      // belt: GU1, der neunte Platz (GUERTEL_FAHRPLAN.md)
var GEAR=[35,100,300,900,3000,12000,60000],GUETE=[780,1000,1320,1741,2297,3031,4000];
var FERN={'Fernkämpfer':['bow','crossbow'],'Soldat':['net'],'Assassine':['javelin','throwaxe']},NAH={'Fernkämpfer':['dagger'],'Assassine':['short','gladius','axe']},MAT={'Fernkämpfer':'leather','Assassine':'medium','Soldat':'metal'};
var PLATZ=['secondary','weapon','shield'].concat(Object.keys(DEF.armor));
var GRUND=['gladius','spear','gladius','spear','gladius'];      // einmaliger Grundbestand, dazu je ein Rundschild, Güte Improvised
// Marktwaren aus B6 (ausruestung.js WAREN) als Stücke [Art, Kennung]
var WARE=[[['weapon','gladius']],[['weapon','spear']],[['weapon','trident']],[['shield','roundshield']],[['armor','helm']],[['armor','leftleg'],['armor','rightleg']],[['weapon','net']],[['weapon','bow']]];

function kopie(x){return JSON.parse(JSON.stringify(x))}
// Abschrift eines Stücks: Felder einzeln, nur Verschachteltes (up, rolls, story …) tief. Viel schneller als über Text, wichtig bei 10.000 Stücken
function tief(x){if(Array.isArray(x)){var a=[];for(var i=0;i<x.length;i++)a.push(tief(x[i]));return a}if(x&&typeof x==='object'){var o={};for(var k in x)if(x[k]!==undefined)o[k]=tief(x[k]);return o}return x}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function Z(v,a,b){return typeof v==='number'&&isFinite(v)&&v>=a&&v<=b}
function tag(z){return Math.floor(z.tick/TAG)}
function neu(){return{nr:1,teile:[],trag:{},fest:{},np:0,h:0,t:-1,neu:1,alt:0}}
function wkVon(z){return z.wk||(z.wk=neu())}

// ── Regeln und Werte ──
function def(s){return s&&DEF[s.kind]&&Object.prototype.hasOwnProperty.call(DEF[s.kind],s.def)?DEF[s.kind][s.def]:null}
function platzVon(s){var d=def(s);return !d?'':s.kind==='armor'?s.def:s.kind==='shield'?'shield':d[2]?'weapon':'secondary'}
function passt(g,s){var p=platzVon(s),R=g&&g.role;if(!p)return false;if(s.kind==='shield')return R!=='Fernkämpfer';if(s.kind==='armor')return !MAT[R]||(s.material||'leather')===MAT[R];
 return p==='weapon'?(FERN[R]||[]).indexOf(s.def)>=0:!NAH[R]||NAH[R].indexOf(s.def)>=0}
function preis(s){var d=def(s);return d?Math.round(GEAR[s.q]*(s.kind==='weapon'?d[0]/16*.8+.2:s.kind==='armor'?d[1]/9+.3:d[1]/10+.55)):0}      // 1.0 itemPrice
function zustand(s){return Math.max(0,Math.min(1,s.durability/(s.maxDurability||1)))}
// Rang für die Automatik: Güte × Arbeitsqualität × Wurf × Schliff × Zustand (ab 60 % zählt er nicht: so weit repariert der Schmied von selbst). Alle Waffenarten gelten
// gleich viel, welche zu wem passt, sagt sein Talent; Schilde und Rüstung nach Schutz.
function wert(s){var d=def(s),v=zustand(s),u=s.up||{};return (s.kind==='weapon'?10:d[0])*GUETE[s.q]*(1+(s.forgeQuality||0)+(s.refinement&&s.refinement.bonus||0))*(s.modell&&ARS()?ARS().rang(s):s.rolls&&(s.kind==='weapon'?s.rolls.damage:s.rolls.protection)||1)*(1+(u.sharp||0)*.005)*(v*100>=KAPUTT?1:.55+.45*v)}
function talent(g,s){if(s.kind!=='weapon')return 1;var c=g.caps&&g.caps.weapons;return .6+.004*Math.max(0,Math.min(100,c&&+c[s.def]||0))}
function ehrenpreis(s){var A=s&&s.modell?ARS():null,e=A&&A.eintrag(s.modell);return !!e&&e.stufe==='T'}      // NG7
function geschuetzt(wk,s){return s.src==='boss'||ehrenpreis(s)||!!wk.fest[s.id]||!!(wk.ruhe&&wk.ruhe[s.id])||!!s.story&&(s.story.kills|0)>=STUFE1}

// NG8: Name und Seltenheit eines Arsenal-Stücks, Ehrenplatz, Verzeichnis
function schild(s){var A=!AUS8&&s&&s.modell?ARS():null,e=A&&A.eintrag(s.modell);return e?[e.name,e.stufe,A.satz(s.modell)]:null}
function ehre(s){return !AUS8&&s.q===6&&!!s.modell}      // GU9: auch die neun einmaligen Gürtel
function buch(wk,nr,t){var B=wk.ng||(wk.ng={});if(!(B[nr]>=0))B[nr]=t==null?-1:t}      // -1: der Tag kommt mit der nächsten Spielstunde

// ── Liste ──
var IDX=typeof WeakMap==='function'?new WeakMap():null;
function idx(wk){var m=IDX&&IDX.get(wk);if(!m||m.size!==wk.teile.length){m=new Map();wk.teile.forEach(function(s){m.set(s.id,s)});if(IDX)IDX.set(wk,m)}return m}
function stueck(z,id){return z.wk&&idx(z.wk).get(id)||null}
function traeger(wk){var T={};for(var p in wk.trag)for(var k in wk.trag[p])T[wk.trag[p][k]]=[+p,k];return T}
// Alle Stücke mit Träger (pid, platz) und festgehalten (fest), als Abschrift
function liste(z){var wk=z.wk;if(!wk)return[];var T=traeger(wk);return wk.teile.map(function(s){var r=tief(s),t=T[s.id];if(t){r.pid=t[0];r.platz=t[1]}if(wk.fest[s.id])r.fest=wk.fest[s.id];if(ruht(wk,s.id))r.ruhe=1;return r})}
function okS(s){if(!s||typeof s!=='object'||!def(s)||!G(s.q,0,6)||!Z(s.maxDurability,1,10000)||!Z(s.durability,0,s.maxDurability)||(s.forgeQuality!=null&&!Z(s.forgeQuality,-.1,.1))||(s.id!=null&&(typeof s.id!=='string'||s.id.length>60)))return false;
 return s.kind!=='armor'||['leather','medium','metal'].indexOf(s.material||'leather')>=0}
function hinzu(wk,s,t){var m=idx(wk),r=modellOk(kopie(s));['pid','platz','fest'].forEach(function(k){delete r[k]});if(!r.up)r.up={sharp:0,durable:0,balance:0,penetration:0};while(!r.id||m.has(r.id))r.id='w'+wk.nr++;wk.teile.push(r);m.set(r.id,r);if(r.modell)buch(wk,r.modell,t);wk.neu=1;return r.id}
function streichen(wk,id){var m=idx(wk),i=wk.teile.indexOf(m.get(id));if(i<0)return null;var s=wk.teile.splice(i,1)[0];m.delete(id);delete wk.fest[id];if(wk.ruhe){delete wk.ruhe[id];if(!Object.keys(wk.ruhe).length)delete wk.ruhe}wk.neu=1;return s}
// Neues Stück in die Kammer. Rückgabe: Kennung, '' = abgelehnt oder gleich wieder verkauft. Volle Kammer: das schlechteste freie Stück ohne Geschichte geht zu 42 % weg.
function rein(z,s){if(!okS(s))return '';var wk=wkVon(z),id=hinzu(wk,s,tag(z));if(wk.teile.length<=MAX)return id;
 var T=traeger(wk),b=null,bw=0;wk.teile.forEach(function(x){if(T[x.id]||geschuetzt(wk,x)||ehre(x))return;var w=wert(x);if(!b||w<bw){b=x;bw=w}});if(!b)return id;      // nur Geschütztes: nichts wird weggeworfen
 var v=Math.round(preis(b)*ANKAUF/100*zustand(b));streichen(wk,b.id);if(z.bau){z.bau.gold+=v;z.bau.zaehler++}if(z.gla&&z.gla.rue)z.gla.rue.erl+=v;return b.id===id?'':id}
// WK6: Eine Legende (Stufe 5), die beim Feind bleibt, hinterlässt in der Halle der Namen ein Schild. Optionales Feld wk.leg, höchstens LEGMAX, die neueste vorn.
var LEGMAX=2;
function legende(wk,s,t,wer,durch){var L=wk.leg||(wk.leg=[]);L.unshift({id:String(s.id),name:String(s.story&&s.story.name||'').slice(0,80),def:s.def,q:s.q|0,kills:s.story&&s.story.kills|0,tag:t|0,wer:String(wer||'').slice(0,80),durch:String(durch||'').slice(0,80)});if(L.length>LEGMAX)L.length=LEGMAX}
function okLeg(e){return e&&typeof e==='object'&&typeof e.id==='string'&&typeof e.def==='string'&&G(e.q,0,M31)&&G(e.kills,0,M31)&&G(e.tag,-1,M31)}
// Stück ganz herausnehmen (verkauft, eingeschmolzen, beim Feind geblieben), auch vom Träger
function raus(z,id){var wk=z.wk;if(!wk||!stueck(z,id))return null;var t=traeger(wk)[id];if(t)ablegen(z,t[0],t[1]);return streichen(wk,id)}

// ── Am Mann ──
// Wer lebt, aber gerade nicht in z.gla.per steht: zwischen den eigenen Parks unterwegs oder dort wohnend (parkreise.js), auf Turnier oder Gastspiel (parkturnier.js)
function woanders(z){var R={},P=z.prk;function nimm(e){if(e&&e.r)R[e.id]=e.r}if(!P)return R;
 if(P.gr){P.gr.zug.forEach(function(t){t.L.forEach(nimm)});for(var k in P.gr.bei)P.gr.bei[k].forEach(nimm)}
 if(P.tu){if(P.tu.t)P.tu.t.L.forEach(function(x){nimm(x.e)});P.tu.gs.forEach(function(g){g.L.forEach(function(x){nimm(x.e)})})}return R}
// NG10: nach dem Laden auch, was die Leute gerade am Leib haben (sonst käme es erst mit der nächsten Spielstunde)
function nachLaden(z){var wk=z.wk,p,r;if(wk)for(p in wk.trag)if((r=rec(z,p))&&r.g&&r.g.enemyGear)RU().stuecke(r.g).forEach(modellOk)}
function rec(z,pid){return z.gla&&z.gla.per[pid]||woanders(z)[pid]||null}
function setze(g,p,s){var e=g.enemyGear;if(!e){if(!s)return;e=g.enemyGear={weapon:null,secondary:null,shield:null,armor:{}}}if(DEF.armor[p]){if(!e.armor)e.armor={};if(s)e.armor[p]=kopie(s);else delete e.armor[p]}else e[p]=s?kopie(s):null}
function ablegen(z,pid,p){var wk=z.wk,T=wk.trag[pid],id=T&&T[p];if(!id)return '';delete T[p];if(!Object.keys(T).length)delete wk.trag[pid];var r=rec(z,pid);if(r&&r.g){setze(r.g,p,null);r.gv=(r.gv|0)+1}wk.neu=1;return id}
function anlegen(z,pid,s){var wk=z.wk,p=platzVon(s),T=wk.trag[pid]||(wk.trag[pid]={}),alt=T[p]||'',r=rec(z,pid);T[p]=s.id;setze(r.g,p,s);r.gv=(r.gv|0)+1;wk.neu=1;return alt}
// Nicht anfassen: unterwegs, auf Turnier, oder der Kampf steht kurz bevor (die Daten sind schon im Kampffenster)
function gesperrt(z,pid){var a=z.gla,T=a.ar&&a.ar.termin,A=ANG(),P=root.AT3PARKTURNIER;pid=+pid;return !a.per[pid]||!!(A&&A.weg(z,pid))||!!(z.prk&&z.prk.tu&&P&&P.weg(z,pid))||!!T&&z.tick>=T.tag*TAG+TAG/2-VOR_KAMPF&&T.ids.indexOf(pid)>=0}
// Von Hand: '' = gegeben, sonst der Grund (gone, nobody, away, class). Was er dort trug, geht in die Kammer.
function gib(z,pid,id){var wk=z.wk,s=stueck(z,id),p=z.gla.per[pid];if(!s)return 'gone';if(ruht(wk,id))return 'retired';if(!p||!p.g||p.g.dead)return 'nobody';if(gesperrt(z,pid))return 'away';if(!passt(p.g,s))return 'class';
 var t=traeger(wk)[id];if(t){if(t[0]===+pid)return '';if(gesperrt(z,t[0]))return 'away';ablegen(z,t[0],t[1])}leer(wk,pid,platzVon(s),0);anlegen(z,pid,s);return ''}
function nimm(z,pid,p){if(!z.wk||gesperrt(z,pid))return '';return ablegen(z,pid,p)}
// GU3 Platz von Hand leer lassen (an = 1) oder wieder der Automatik überlassen
function istLeer(wk,pid,p){return !AUSL&&!!(wk.leer&&wk.leer[pid]&&wk.leer[pid][p])}
function leer(wk,pid,p,an){var L=wk.leer;if(an){L=wk.leer||(wk.leer={});(L[pid]||(L[pid]={}))[p]=1;wk.neu=1}else if(L&&L[pid]&&L[pid][p]){delete L[pid][p];if(!Object.keys(L[pid]).length)delete L[pid];if(!Object.keys(L).length)delete wk.leer;wk.neu=1}}
// Festhalten: die Automatik gibt das Stück nur noch diesem Mann und ersetzt es nie; pid 0 = loslassen. Je Mann und Platz ein Stück.
function festhalten(z,id,pid){var wk=z.wk,s=stueck(z,id);if(!s)return false;if(!pid){delete wk.fest[id];wk.neu=1;return true}if(!z.gla.per[pid])return false;
 var p=platzVon(s);for(var k in wk.fest)if(wk.fest[k]===+pid&&platzVon(idx(wk).get(k))===p)delete wk.fest[k];wk.fest[id]=+pid;wk.neu=1;return true}
// WK0 In Rente (WAFFENKAMMER_FAHRPLAN.md): die Automatik gibt das Stück niemandem mehr, von Hand nur nach „Back to work“. Wer es trägt, legt es ab (nicht, wenn er unterwegs ist).
// Rückgabe '' = erledigt, sonst gone oder away. Feld wk.ruhe ist optional (alte Stände haben es nicht). Notausschalter ?wk=0 oder ?wk0=0: Automatik wie vorher, das Feld bleibt gespeichert.
function ruht(wk,id){return !AUSK&&!!(wk.ruhe&&wk.ruhe[id])}
function rente(z,id,an){var wk=z.wk,s=stueck(z,id);if(!s)return 'gone';if(!an){if(wk.ruhe){delete wk.ruhe[id];if(!Object.keys(wk.ruhe).length)delete wk.ruhe}wk.neu=1;return ''}
 var t=traeger(wk)[id];if(t){if(gesperrt(z,t[0]))return 'away';ablegen(z,t[0],t[1])}delete wk.fest[id];(wk.ruhe||(wk.ruhe={}))[id]=1;wk.neu=1;return ''}
// Klassenwechsel (UG5a, ausruestung.js ablegen): was zur neuen Klasse R nicht passt, geht in die Kammer. Rückgabe: Zahl der Stücke
function klasse(z,pid,R){var wk=z.wk,T=wk.trag[pid],n=0;for(var p in T||{}){var id=T[p];if(passt({role:R},idx(wk).get(id)))continue;ablegen(z,pid,p);delete wk.fest[id];n++}if(wk.gm&&RANG())RANG().klasse(z,HAND,pid,R);return n}
// Nach einem Kampf: nur der Zustand der eigenen Stücke, erkannt an der Kennung
function ausKampf(z,pid,g){var wk=z.wk,T=wk&&wk.trag[pid];if(!T||!g||!g.enemyGear)return;var am={};RU().stuecke(g).forEach(function(i){am[i.id]=i});
 for(var p in T){var s=idx(wk).get(T[p]),i=am[T[p]];if(s&&i&&Z(i.durability,-1e6,1e6))s.durability=Math.max(0,Math.min(s.maxDurability,i.durability))}}
// Datensatz am Mann nach der Liste richten. auf = wahr: Unbekanntes an freien Plätzen gehört ihm (Übernahme, neuer Mann), sonst fällt es weg.
var SEHEN=typeof WeakSet==='function'?new WeakSet():null;
function abgleich(z,pid,r,auf){var wk=z.wk,g=r&&r.g;if(!g||(SEHEN&&SEHEN.has(g)&&!auf))return false;if(SEHEN)SEHEN.add(g);ausKampf(z,pid,g);var e=g.enemyGear,T=wk.trag[pid]||{},ge=false;if(!e&&!wk.trag[pid])return false;
 if(auf&&e)PLATZ.forEach(function(p){var i=DEF.armor[p]?e.armor&&e.armor[p]:e[p];if(!i||T[p]||!okS(i)||platzVon(i)!==p||(i.id&&traeger(wk)[i.id]))return;var n=kopie(i);if(!n.src)n.src='old';T[p]=i.id&&idx(wk).has(i.id)?i.id:hinzu(wk,n);wk.trag[pid]=T;ge=true});
 PLATZ.forEach(function(p){var i=e&&(DEF.armor[p]?e.armor&&e.armor[p]:e[p]),s=T[p]&&idx(wk).get(T[p]);if(!i&&!s)return;if(!i||!s||i.id!==s.id)ge=true;setze(g,p,s||null)});
 if(g.enemyGear&&g.enemyGear.armor)for(var k in g.enemyGear.armor)if(!T[k]){delete g.enemyGear.armor[k];ge=true}
 return ge}

// ── WS4: Ergebnis einer Mission oder fremden Arena (angriffzug.js, fremdarena.js; genau einmal je Kampfkennung, weil hinter KA.zurueckschreiben) ──
// ids = Nummern der Kämpfer (stehen noch in z.gla.per), w = Befehl mit sieger, einheiten (key, tot, toeter) und wk.kills, o = {ort}. Jedes getragene Stück bekommt Träger und Kampf, die
// Waffe dazu ihre Opfer; ein Kill zählt nur, wenn einer aus dem Trupp diese Waffe laut Liste trägt. Fällt der Träger, steht es in der Chronik; nach einer Niederlage (sieger 1) bleibt
// seine Waffe beim Feind (Festlegung 9), Schild und Rüstung kommen wie bisher zurück. story.owner ist, wer das Stück zuletzt in einen Kampf trug (Nummer aus z.gla.per); wer es gerade
// trägt, sagt liste(z). Ohne Feld wk (älterer Stand, altes Ergebnis) geschieht nichts. Rückgabe für Bericht und Anzeige: {kills, neu:[[Kennung, Stufe, Name]], weg:[Name oder Art]}
function ausErgebnis(z,ids,w,o){var wk=z.wk,H=!AUS&&!AUS4&&wk&&w.wk?GES():null;if(!H||H.AUS)return null;
 var R={kills:0,neu:[],weg:[]},K={},U={},belegt={},t=tag(z),seed=z.wg&&z.wg.seed>>>0||0;
 (w.wk.kills||[]).forEach(function(k){(K[k.id]=K[k.id]||[]).push({name:k.opfer,art:k.art,ort:o.ort})});
 w.einheiten.forEach(function(e){U[e.key]=e});wk.teile.forEach(function(s){if(s.story&&s.story.name)belegt[s.story.name]=1});
 ids.forEach(function(pid){var r=z.gla.per[pid],T=wk.trag[pid],g=r&&r.g;if(!g||!T)return;ausKampf(z,pid,g);
  var e=U[String(g.id)]||{},tot=!!(g.dead||r.zustand&&r.zustand.tot),durch=typeof e.toeter==='string'&&e.toeter!=='Unbekannt'?e.toeter.slice(0,80):'';
  PLATZ.forEach(function(p){var s=T[p]&&idx(wk).get(T[p]);if(!s)return;var opfer=s.kind==='weapon'?K[s.id]||[]:[];
   H.traeger(s,{id:+pid,name:String(g.name||'?').slice(0,80)},t);var n=H.kampf(s,{tag:t,sieg:w.sieger===0,opfer:opfer,seed:seed,belegt:belegt});
   if(s.def!=='net')R.kills+=opfer.length;if(n&&n.zu>n.von)R.neu.push([s.id,n.zu,s.story.name||'']);if(n&&n.name)belegt[n.name]=1;
   if(!tot)return;H.gefallen(s,{tag:t,durch:durch,ort:o.ort});if(w.sieger===1&&s.kind==='weapon'){R.weg.push(s.story.name||s.def);if(H.stufe(s.story.kills|0)>=5)legende(wk,s,t,g.name,durch);raus(z,s.id)}});
  abgleich(z,pid,r,false)});
 wk.neu=1;return R}

// ── Übernahme: alter Spielstand (B6, SL3), neues Spiel, Rückkehr von ?ws=0 ──
function ausWare(z,k,src){var wk=z.wk,a=z.gla;WARE[k[0]].forEach(function(t){var m=100+k[1]*10,s={kind:t[0],def:t[1],q:k[1],durability:Math.round(m*k[2]/100),maxDurability:m,up:{sharp:0,durable:0,balance:0,penetration:0},src:src};
  if(t[0]==='armor'){s.material='metal';var offen=[],da={};for(var id in a.per){var g=a.per[id].g;if(g&&!g.dead&&!(wk.trag[id]&&wk.trag[id][t[1]]))offen.push(MAT[g.role]||'metal')}      // B6 merkte sich das Material nicht: nach dem, wer noch keins hat
   var T=traeger(wk);wk.teile.forEach(function(x){if(x.def===t[1]&&!T[x.id])da[x.material]=(da[x.material]|0)+1});for(var i=0;i<offen.length;i++){if(da[offen[i]]>0){da[offen[i]]--;continue}s.material=offen[i];break}}
  if(t[1]==='bow'){s.lb=50;s.rolls={damage:1}}hinzu(wk,s)})}
function ausBogen(z,k,src,wer,d){var m=100+k[1]*10,s={kind:'weapon',def:['bow','crossbow'][k[0]],q:k[1],lb:k[2],rolls:{damage:k[4]/1000},durability:Math.round(m*k[3]/100),maxDurability:m,up:{sharp:0,durable:0,balance:0,penetration:0},src:src};if(wer){s.maker=wer;s.forgedDay=d}if(k[5]&&ARS())ARS().setze(s,k[5]);return rein(z,s)}
function uebernehmen(z,a){var wk=wkVon(z),r=a.rue,wo=woanders(z),id,p,T,alle={};for(id in a.per)alle[id]=a.per[id];for(id in wo)if(!alle[id])alle[id]=wo[id];
 if(wk.alt)for(id in wk.trag){T=wk.trag[id];var g=alle[id]&&alle[id].g,am={};if(g)RU().stuecke(g).forEach(function(i){am[i.id]=1});      // ?ws=0 lief: was er nicht mehr trägt, hat die alte Rechnung schon in ihre Kammer gebucht
  for(p in T)if(!am[T[p]]){streichen(wk,T[p]);delete T[p]}if(!Object.keys(T).length)delete wk.trag[id]}
 for(id in alle)abgleich(z,id,alle[id],true);
 if(r){for(id in r.per)if(!alle[id])r.per[id].forEach(function(e){ausWare(z,[e[0],e[1],TOT],'old')});for(id in r.bt||{})if(!alle[id]){var b=r.bt[id];ausBogen(z,[b[0],b[1],b[2],TOT,b[3],b[4]],'old')}
  r.ka.forEach(function(k){ausWare(z,k,'old')});r.ka=[];(r.bo||[]).forEach(function(k){ausBogen(z,k,'old')});r.bo=[];r.per={};r.bt={}}
 wk.alt=0;wk.neu=1;
 if(!wk.teile.some(function(s){return s.kind==='weapon'}))GRUND.forEach(function(d){hinzu(wk,einfach(d));hinzu(wk,einfach('roundshield'))})}
function einfach(d){var s={kind:DEF.shield[d]?'shield':'weapon',def:d,q:0,durability:100,maxDurability:100,up:{sharp:0,durable:0,balance:0,penetration:0},src:'old'};if(d==='bow'){s.lb=50;s.rolls={damage:1}}return s}

// ── Automatik ──
// Wer zur Aufstellung gehört, ist zuerst dran (ausruestung.js leute). Je Platz das beste freie Stück, das zu Klasse und Talent passt, wenn es mindestens 2 % besser ist.
// Dreizack mit Netz statt Schild. Festgehaltenes und Waffen mit Geschichte ersetzt sie nie. Ein neuer Mann, für den nichts da ist, bringt einmal eine einfache Waffe mit.
// GM1: Handgriffe für rangfolge.js
var HAND={DEF:DEF,PLATZ:PLATZ,passt:passt,platzVon:platzVon,wert:wert,talent:talent,geschuetzt:geschuetzt,ruht:ruht,istLeer:istLeer,leer:leer,traeger:traeger,idx:idx,gesperrt:gesperrt,ablegen:ablegen,anlegen:anlegen,festhalten:festhalten,
 mitbringen:function(z,pid,g){var wk=z.wk,s=einfach(['gladius','spear','trident','','','','','bow'][RU().satz(g)[0]]);s.mit=1;anlegen(z,pid,idx(wk).get(hinzu(wk,s)))}};
function verteilen(z){var wk=z.wk,a=z.gla,RF=RANG();if(RF&&!RF.AUS)return RF.verteilen(z,HAND);if(!wk||!a||z.tick%TAG<MORGEN)return false;
 var L=RU().leute(z,a).filter(function(l){return !gesperrt(z,l.id)}),h=0x811c9dc5,d=tag(z);L.forEach(function(l){h=Math.imul(h^(l.id*4+l.v),0x01000193);h=Math.imul(h^String(l.p.g.role||'').charCodeAt(0),0x01000193)});h|=0;
 if(!wk.neu&&wk.h===h&&wk.t===d)return false;wk.neu=0;wk.h=h;wk.t=d;
 // Freie Stücke je Platz und Sorte (bei Rüstung auch Material): in einer Sorte passt jedes Stück gleich gut, darum genügt der Blick auf ihr bestes. Festgehaltene liegen getrennt (FE).
 var T=traeger(wk),F={},FE={},ge=false;PLATZ.forEach(function(p){F[p]={}});
 function vor(x,y){return x.w>y.w||(x.w===y.w&&x.s.id<y.s.id)}
 function liste0(s){var P=F[platzVon(s)],k=s.kind==='armor'?s.material||'leather':s.def;return P[k]||(P[k]=[])}
 function frei(s){var e={s:s,w:wert(s)};if(ruht(wk,s.id))return;if(wk.fest[s.id]){FE[s.id]=e;return}var R=liste0(s),lo=0,hi=R.length;while(lo<hi){var m=(lo+hi)>>1;if(vor(R[m],e))lo=m+1;else hi=m}R.splice(lo,0,e)}
 wk.teile.forEach(function(s){if(T[s.id]||ruht(wk,s.id))return;var e={s:s,w:wert(s)};if(wk.fest[s.id])FE[s.id]=e;else liste0(s).push(e)});
 PLATZ.forEach(function(p){for(var k in F[p])F[p][k].sort(function(x,y){return vor(x,y)?-1:1})});
 L.forEach(function(l){var pid=l.id,g=l.p.g;function hat(p){var t=wk.trag[pid];return t&&t[p]?idx(wk).get(t[p]):null}
  function weg(p){var s=hat(p);if(!s||wk.fest[s.id])return;ablegen(z,pid,p);frei(s);ge=true}
  function best(p){if(istLeer(wk,pid,p))return;var h0=hat(p),b=null,R0=null,bw=0,k;for(k in FE)if(wk.fest[k]===pid&&platzVon(FE[k].s)===p&&passt(g,FE[k].s)&&(!b||vor(FE[k],b)))b=FE[k];
   if(b)delete FE[b.s.id];else{if(h0&&geschuetzt(wk,h0))return;bw=h0?wert(h0)*talent(g,h0)*SCHWELLE/1000:0;
    for(k in F[p]){var e=F[p][k][0],w;if(!e||!passt(g,e.s))continue;w=e.w*talent(g,e.s);if(w>bw||(b&&w===bw&&vor(e,b))){b=e;bw=w;R0=F[p][k]}}if(!b)return;R0.shift()}
   anlegen(z,pid,b.s);if(h0)frei(h0);ge=true}
  best('secondary');var drei=(hat('secondary')||{}).def==='trident',netz;
  if(g.role==='Soldat'&&!drei&&(hat('weapon')||{}).def==='net')weg('weapon');
  if(g.role!=='Soldat'||drei)best('weapon');netz=(hat('weapon')||{}).def==='net';
  if(netz)weg('shield');else best('shield');
  for(var k in DEF.armor)best(k);
  if(pid>wk.np&&!hat(g.role==='Fernkämpfer'?'weapon':'secondary')){var s=einfach(['gladius','spear','trident','','','','','bow'][RU().satz(g)[0]]);s.mit=1;anlegen(z,pid,idx(wk).get(hinzu(wk,s)));ge=true}});
 L.forEach(function(l){if(l.id>wk.np)wk.np=l.id});wk.neu=ge?1:0;return ge}      // getauscht: nächste Stunde noch einmal, bis nichts mehr besser geht
// Unter 60 % Zustand repariert der Schmied zum Preis aus 1.0, bis zur Rücklage des Verwalters (wie B6); seit WS9a umsonst, solange Grom selbst schmiedet
function reparieren(z,a,r,ruecklage){if(!z.bau)return;var S=mod('AT3SCHMIED','schmied.js'),frei=!!S&&!S.AUS&&!S.AUS9,n=0,k=0,geld=z.bau.gold-ruecklage;RU().leute(z,a).forEach(function(l){var T=wkVon(z).trag[l.id];if(!T||gesperrt(z,l.id))return;var ge=false;
  for(var p in T){var s=idx(z.wk).get(T[p]);if(zustand(s)*100>=KAPUTT)continue;var c=frei?0:Math.max(1,Math.ceil((s.maxDurability-s.durability)*(.3+s.q*.6)*.25));if(!frei&&k+c>geld)continue;k+=c;n++;s.durability=s.maxDurability;setze(l.p.g,p,s);ge=true}if(ge)l.p.gv=(l.p.gv|0)+1});
 if(n){z.bau.gold-=k;z.bau.zaehler++;r.gold+=k;r.rep+=n;a.zaehler++}}
// Einmal je Spielstunde
function schritt(z,a,ruecklage){if(AUS)return;var ge=false,wo=null,id;if(!z.wk||z.wk.alt){uebernehmen(z,a);ge=true}var wk=z.wk;if(wk.ng)for(id in wk.ng)if(wk.ng[id]<0)wk.ng[id]=tag(z);      // NG8
 for(id in a.per)if(a.per[id]&&abgleich(z,id,a.per[id],+id>wk.np&&!wk.trag[id]&&!!(a.per[id].g&&a.per[id].g.enemyGear)))ge=true;
 for(id in wk.trag)if(!a.per[id]){if(!wo)wo=woanders(z);if(wo[id]){abgleich(z,id,wo[id],false);continue}
  for(var p in wk.trag[id]){var s=idx(wk).get(wk.trag[id][p]);s.durability=Math.min(s.durability,Math.round(s.maxDurability*TOT/100));delete wk.fest[s.id]}delete wk.trag[id];wk.neu=1;ge=true}
 if(wk.leer)for(id in wk.leer)if(!a.per[id]&&!(wo||(wo=woanders(z)))[id]){delete wk.leer[id];if(!Object.keys(wk.leer).length){delete wk.leer;break}}      // GU3: Tote und Verkaufte vergessen
 if(wk.gm&&RANG())RANG().vergiss(wk,function(id){return !!(a.per[id]||(wo||(wo=woanders(z)))[id])});      // GM1
 if(a.rue&&z.tick%TAG>=MORGEN)reparieren(z,a,a.rue,ruecklage|0);      // vor der Verteilung: sonst griffe jeder zu einem anderen Stück und das beschädigte bliebe liegen
 if(verteilen(z))ge=true;if(wk.gm&&wk.gm.vk&&z.tick%TAG>=MORGEN&&NUM()&&NUM().verkaufen(z))ge=true;/* GM7 */if(ge)a.zaehler++}

// ── Befehle von Hand ──
var ARTEN={waffeGib:function(w){return !!w&&typeof w.id==='string'&&w.id.length<=60&&G(w.pid,1,M31)},waffeNimm:function(w){return !!w&&G(w.pid,1,M31)&&PLATZ.indexOf(w.platz)>=0&&(w.leer==null||w.leer===0||w.leer===1)},waffeFest:function(w){return !!w&&typeof w.id==='string'&&w.id.length<=60&&G(w.pid,0,M31)},waffeRuhe:function(w){return !!w&&typeof w.id==='string'&&w.id.length<=60&&(w.an===0||w.an===1||typeof w.an==='boolean')}};
['rangArt','rangLieb','waffeArt','ruestFest'].forEach(function(k){ARTEN[k]=function(w){var R=RANG();return !!R&&R.ARTEN[k](w)}});      // GM1
ARTEN.numerius=function(w){var N=NUM();return !!N&&N.gueltig(w)};      // GM7
var QNR=0;      // Quittung wk.q (nicht im Spielstand)
function befehl(z,a,art,w){if(AUS||!z.wk)return;var e='';if(art==='waffeGib'){e=gib(z,w.pid,w.id);if(!e)festhalten(z,w.id,w.pid)}      // von Hand gegeben heißt festgehalten, sonst nähme es die Automatik zur nächsten Stunde wieder weg
 else if(art==='waffeNimm'&&w.leer===0)leer(z.wk,w.pid,w.platz,0);      // GU3: Platz wieder der Automatik überlassen
 else if(art==='waffeNimm'){var id=nimm(z,w.pid,w.platz);if(!id){if(gesperrt(z,w.pid))e='away';else if(w.leer&&z.gla.per[w.pid])leer(z.wk,w.pid,w.platz,1);else e='gone'}else{delete z.wk.fest[id];if(w.leer)leer(z.wk,w.pid,w.platz,1)}}else if(art==='waffeFest')e=festhalten(z,w.id,w.pid)?'':'gone';else if(art==='waffeRuhe')e=AUSK?'off':rente(z,w.id,!!w.an);else if(art==='numerius')e=NUM()?NUM().befehl(z,HAND,w):'off';/* GM7 */else if(RANG()&&RANG().ARTEN[art])e=RANG().befehl(z,HAND,art,w);      // GM1
 z.wk.q={n:++QNR,art:art,ok:e?0:1,grund:e};a.zaehler++}
// ── An das Spiel: kurz mit der Gladiatorenmeldung, die ganze Liste nur auf Nachfrage (gladiatoren.js daten {waffen:1}) ──
function meld(z){var wk=z.wk;if(AUS||!wk)return null;var n=0,nackt=0,a=z.gla;for(var p in wk.trag)n+=Object.keys(wk.trag[p]).length;for(var id in a.per){var g=a.per[id]&&a.per[id].g,T=wk.trag[id]||{};if(g&&!g.dead&&!T[g.role==='Fernkämpfer'?'weapon':'secondary'])nackt++}
 return{n:wk.teile.length,frei:wk.teile.length-n,nackt:nackt,q:wk.q||null}}
// Freie Stücke im Format der B6-Anzeige: ka = [Ware, Güte, Zustand %], bo = Bögen und Armbrüste mit Pfundzahl
// kurz = wahr (Meldung an das Spiel, geht bei jeder Änderung hinaus): statt ka nur die Zahl je Ware (kz), von Orontes höchstens 64 Stücke
function alteForm(z,kurz){var R={ka:[],bo:[],kz:{}},wk=z.wk;if(!wk)return R;var T=traeger(wk);wk.teile.forEach(function(s){if(T[s.id]||s.def==='rightleg')return;var v=Math.round(zustand(s)*100);if(s.lb!=null&&s.src!=='old'){if(!kurz||R.bo.length<64){var e=s.modell&&ARS()?ARS().eintrag(s.modell):null,b=[s.def==='bow'?0:1,s.q,s.lb,v,Math.round((s.rolls&&s.rolls.damage||1)/(e?e.rolls.damage:1)*1000)];if(s.modell)b.push(s.modell);R.bo.push(b)}return}
  for(var w=0;w<WARE.length;w++)if(WARE[w][0][1]===s.def){if(kurz)R.kz[w]=(R.kz[w]|0)+1;else R.ka.push([w,s.q,v]);break}});return R}

// ── Fingerabdruck und Spielstand ──
function txt(f,s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);f(h|0)}
function abdruck(wk,f){f(-5500);f(wk.nr);f(wk.np);f(wk.h);f(wk.t);f(wk.neu);f(wk.alt);f(wk.teile.length);wk.teile.forEach(function(s){txt(f,s.id+s.def);f(s.q);f(Math.round(s.durability*100));f(Math.round((s.forgeQuality||0)*1000));f(s.story?s.story.kills|0:-1);if(s.modell)txt(f,s.modell)});
 Object.keys(wk.trag).sort().forEach(function(p){f(+p);Object.keys(wk.trag[p]).sort().forEach(function(k){txt(f,k+wk.trag[p][k])})});Object.keys(wk.fest).sort().forEach(function(k){txt(f,k);f(wk.fest[k])});if(wk.ruhe){f(-5501);Object.keys(wk.ruhe).sort().forEach(function(k){txt(f,k)})}if(wk.leg&&wk.leg.length){f(-5502);wk.leg.forEach(function(e){txt(f,e.id+'|'+e.name+'|'+e.wer);f(e.kills);f(e.tag)})}if(wk.leer){f(-5503);Object.keys(wk.leer).sort().forEach(function(p){f(+p);Object.keys(wk.leer[p]).sort().forEach(function(k){txt(f,k)})})}if(wk.ng){f(-5504);Object.keys(wk.ng).sort().forEach(function(k){txt(f,k);f(wk.ng[k])})}if(wk.gm&&RANG())RANG().abdruck(wk.gm,f)}
function stand(wk){var d=tief({format:STAND,nr:wk.nr,teile:wk.teile,trag:wk.trag,fest:wk.fest,np:wk.np,h:wk.h,t:wk.t,neu:wk.neu,alt:wk.alt});if(wk.ruhe&&Object.keys(wk.ruhe).length)d.ruhe=tief(wk.ruhe);if(wk.leg&&wk.leg.length)d.leg=tief(wk.leg);if(wk.leer&&Object.keys(wk.leer).length)d.leer=tief(wk.leer);if(wk.ng)d.ng=tief(wk.ng);if(wk.gm)d.gm=tief(wk.gm);return d}
// Kaputte Einträge fallen einzeln weg, das Spiel lädt immer; ein kaputter Abschnitt beginnt neu (was die Gladiatoren tragen, steht in ihren Daten und wird übernommen)
function ausStand(d){if(!d||d.format!==STAND||!Array.isArray(d.teile)||d.teile.length>MAX_STAND||!G(d.nr,1,M31))return null;var wk=neu(),da={},ge={},p,k;wk.nr=d.nr;
 d.teile.forEach(function(s){if(okS(s)&&s.id&&!da[s.id]){da[s.id]=s;wk.teile.push(modellOk(kopie(s)))}});
 for(p in d.trag||{})if(G(+p,1,M31)&&d.trag[p]&&typeof d.trag[p]==='object'){var T={};for(k in d.trag[p]){var id=d.trag[p][k];if(da[id]&&!ge[id]&&platzVon(da[id])===k){T[k]=id;ge[id]=1}}if(Object.keys(T).length)wk.trag[p]=T}
 for(k in d.fest||{})if(da[k]&&G(d.fest[k],1,M31))wk.fest[k]=d.fest[k];
 if(d.ruhe&&typeof d.ruhe==='object')for(k in d.ruhe)if(da[k]){(wk.ruhe||(wk.ruhe={}))[k]=1;delete wk.fest[k]}
 if(Array.isArray(d.leg)){var lg=d.leg.filter(okLeg).slice(0,LEGMAX).map(function(e){return{id:e.id.slice(0,80),name:String(e.name||'').slice(0,80),def:e.def.slice(0,20),q:e.q,kills:e.kills,tag:e.tag,wer:String(e.wer||'').slice(0,80),durch:String(e.durch||'').slice(0,80)}});if(lg.length)wk.leg=lg}
 if(d.leer&&typeof d.leer==='object')for(p in d.leer)if(G(+p,1,M31)&&d.leer[p]&&typeof d.leer[p]==='object')for(k in d.leer[p])if(PLATZ.indexOf(k)>=0&&!(wk.trag[p]&&wk.trag[p][k]))leer(wk,p,k,1);      // GU3
 if(d.ng&&typeof d.ng==='object')for(k in d.ng)if(/^n[wsrb]\d{3}$/.test(k)&&G(d.ng[k],-1,M31))(wk.ng||(wk.ng={}))[k]=d.ng[k];wk.teile.forEach(function(s){if(s.modell)buch(wk,s.modell)});      // NG8
 if(d.gm&&RANG()){var gm=RANG().ausStand(d.gm,HAND);if(gm)wk.gm=gm}      // GM1
 wk.np=G(d.np,0,M31)?d.np:0;wk.h=G(d.h,-M31-1,M31)?d.h:0;wk.t=G(d.t,-1,M31)?d.t:-1;wk.neu=d.neu?1:0;wk.alt=d.alt?1:0;return wk}

var W={NUM:NUM,MAX:MAX,PLATZ:PLATZ,DEF:DEF,ARTEN:ARTEN,neu:neu,rein:rein,raus:raus,stueck:stueck,liste:liste,gib:gib,nimm:nimm,festhalten:festhalten,klasse:klasse,gesperrt:gesperrt,person:rec,istLeer:function(z,pid,p){return !!z.wk&&istLeer(z.wk,pid,p)},talent:talent,verteilen:verteilen,ausKampf:ausKampf,ausErgebnis:ausErgebnis,schritt:schritt,ausWare:ausWare,ausBogen:ausBogen,
 modellOk:modellOk,nachLaden:nachLaden,passt:passt,platzVon:platzVon,preis:preis,wert:wert,zustand:zustand,rente:rente,ruht:function(z,id){return !!z.wk&&ruht(z.wk,id)},schild:schild,ehre:ehre,ehrenpreis:ehrenpreis,arsenal:ARS,geschuetzt:function(z,s){return !!z.wk&&(geschuetzt(z.wk,s)||ehre(s))},traeger:function(z){return z.wk?traeger(z.wk):{}},rang:function(z){return RANG()?RANG().auskunft(z,HAND):null},STUFE1:STUFE1,ANKAUF:ANKAUF,befehl:befehl,meld:meld,alteForm:alteForm,abdruck:abdruck,stand:stand,ausStand:ausStand,get AUS(){return AUS},aus:function(v){AUS=!!v},aus4:function(v){AUS4=!!v},aus8:function(v){AUS8=!!v}};
if(typeof module!=='undefined'&&module.exports)module.exports=W;else root.AT3WAFFEN=W;
})(typeof self!=='undefined'?self:this);
