// WAS DIE DATEI TUT: Fabians Vorhersage (TALENTSCOUT_FAHRPLAN.md, Schritt TS3): beste Waffe, Stand nach n Übungstagen, Verlauf der drei Ausrichtungen, Bedarf, Blick am Markt. self.AT3SCOUTRAT.
// Reine Rechnung ohne Zufall, ohne Bildschirm, ohne Spielstand, in jedem Kern ladbar; rechnet nur auf Anfrage und ändert nie, was man ihr gibt. Noch von niemandem geladen (kommt mit TS2, TS7, TS11).
//  waffe(g, klasse[, stufe=3])          → [{def, chance, pot}] beste zuerst: Siegchance allein auf der Stufe mit jeder Waffe der Klasse (Güte und Zustand der getragenen), pot = Obergrenze der Führung
//  training(g, klasse, tage[, stufe=3]) → {ist, chance, bereiche:[0–2 Bereiche aus ludus/kellerplan.js]}: Stand nach n Übungstagen (ist = Eignung der Klasse wie 1.0 scoutScore)
//  linie(leute, linie, tage[, wahl])    → {staerke:[[tag, chance]], tote:[[tag, n]], gold}: linie 'stars' | 'crowd' | 'bows' | null. chance = Mittel der besten drei allein auf Stufe 4, tote = erwartete Tote bis zu dem Tag
//  bedarf(z, linie[, wahl])             → {soll, da, verlust, neu, arten:[{art:'star'|'eye'|'body', n, tage}], satz:[Schlüssel, Werte]}
//  blickMarkt(z, i)                     → {wort:'good'|'hard'|'no'} | null, fest aus Gesicht, Seed und Tag; mit Absicht nur zu rund zwei Dritteln richtig (IRRTUM), nie eine Zahl
//  chance(eigene, stufe)                → {sieg, tod} | null: wie AT3CHANCE.schaetze (1–3 Leute, g oder {g, id, u}), aber mit der eingemessenen Abweichung je Waffe und Klasse
// Ist bei einem Mann noch ein Wert „?“ (kampfchance.js kennt), kommt null bzw. fehlt er in der Rechnung, nie eine Zahl (Regel 3).
// Grundlage ist dist/at3/kampfchance.js, UNVERÄNDERT. Was dort in echten Kämpfen danebenlag, steht hier als eigene Tabelle ABWEICHUNG (Punkte Stärke je Klasse und Waffe)
// STUFE (Verschiebung je Arenastufe) und GRUPPE (Zuschlag zu zweit und zu dritt). Alles eingemessen mit tools/ts-messen.cjs an echten 1.0-Kämpfen; Messwerte und ehrliche Lücken stehen beim Schritt TS3 im Fahrplan.
// LERN = Anteil des Wegs zur Obergrenze nach 10, 20, 30, 60 Tagen echter Übungskämpfe (KK.uebung, Faktor 0,5), je Klasse. AUSRICHTUNG und MUT sind Vorschläge (Regel 11), RUHE und VERSCHLEISS an zwölf echten Läufen angepasst; TS13 misst alles im ganzen Spiel ein.
// Kosten (Node, gemessen): waffe 0,23 ms, alle drei Klassen für 30 Männer 6,8 ms, training 0,14 ms, linie für 30 Männer und 60 Tage 62 ms (nur auf Anfrage, einmal je Vortrag). Nichts je Bild, nichts wächst mit der Welt.
// Notausschalter ?ts=0 oder ?ts3=0: alle Aufrufe liefern null.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]ts3?=0(&|$)/.test(root.location.search||''));
function hole(name,datei){return root[name]||(typeof module!=='undefined'&&module.exports?require(datei):null)}
function CH(){return hole('AT3CHANCE','./kampfchance.js')}
function KP(){return hole('L4KPLAN','./ludus/kellerplan.js')}
function AS(){return hole('AT3ARENASTUFE','./arenastufe.js')}

// ── eingemessen (tools/ts-messen.cjs tabelle), Punkte Stärke wie GEWICHT in kampfchance.js; javelin und throwaxe = Zuschlag zur Nahkampfwaffe des Assassinen ──
// 20.800 echte Kämpfe (28.12.2026): 22 Trageweisen × Stufe 2–5 × allein, zu zweit, zu dritt. Mittlerer Abstand zur Messung vorher 13,8 Punkte, mit Tabelle 5,4;
// Gegenprobe mit 48 anderen Männern (3.520 Kämpfe, allein): vorher 14,7, mit Tabelle 6,9 (Zufall allein rund 6).
var ABWEICHUNG={
 Soldat:{gladius:-.19,dagger:-1.18,short:-.42,long:-.13,axe:-.12,doubleaxe:-.03,club:-1.21,mace:-.59,hammer:-.77,spear:.16,trident:.51,halberd:.79,greatsword:.92},
 'Fernkämpfer':{bow:.04,crossbow:-.12},
 Assassine:{short:-.45,gladius:-.32,axe:-.38,javelin:.12,throwaxe:-.27},
 'Fernkämpfer+':{bow:.24,crossbow:.2}},      // Schütze mit Dolch (so rüstet 1.0 ihn aus): eigene Zeile, der Dolch zählt nicht noch einmal
// je Arenastufe 0–5 (Stufe 1 nicht gemessen, gilt wie 2): Neulinge mit Güte 1 gewinnen auf Stufe 2 öfter als gerechnet, Ausgelernte auf Stufe 4 und 5 seltener; bei Schützen umgekehrt
    STUFE={Soldat:[0,.99,.99,-.2,-.33,-.46],'Fernkämpfer':[0,-.68,-.68,-.46,.15,.98],Assassine:[0,.89,.89,.11,-.6,-.4],'Fernkämpfer+':[0,-.26,-.26,-.45,-.03,.74]},
// allein, zu zweit, zu dritt (Platz 1–3): Schützen ohne Vordermann sind in der Gruppe deutlich schwächer
    GRUPPE={Soldat:[0,0,-.11,.05],'Fernkämpfer':[0,0,-.63,-.95],Assassine:[0,0,.22,-.02],'Fernkämpfer+':[0,0,0,.26]};
var TOD=null;      // Todesgefahr aus kampfchance.js: passt auch mit der berichtigten Siegchance (gemessen 33/24/17/10/3 % allein, gerechnet 35/25/16/9/3 %)
var LERN={tage:[0,10,20,30,60],
 Soldat:{stats:[0,.13,.249,.352,.585],moves:[0,.064,.118,.164,.257],waffe:[0,.528,.848,.975,1],koerper:[0,.64,.869,.951,.999]},
 'Fernkämpfer':{stats:[0,.061,.135,.218,.448],moves:[0,.011,.03,.057,.147],waffe:[0,.205,.422,.617,.951],koerper:[0,.428,.707,.855,.996]},
 Assassine:{stats:[0,.155,.286,.396,.635],moves:[0,.068,.125,.17,.261],waffe:[0,.669,.94,.992,1],koerper:[0,.706,.901,.964,.999]}};
var STEIL=[0,1,1.023,1.127];      // wie kampfchance.js (dort nicht herausgegeben); tools/ts-messen.cjs pruefen vergleicht
var FERN={bow:1,crossbow:1,javelin:1,throwaxe:1}, ZWEI={doubleaxe:1,hammer:1,halberd:1,greatsword:1};
// Waffen je Klasse wie 1.0 (school.js, data.js allowedRanged, allowedMelee)
var WAFFEN={Soldat:['gladius','dagger','short','long','axe','doubleaxe','club','mace','hammer','spear','trident','halberd','greatsword'],'Fernkämpfer':['bow','crossbow'],Assassine:['short','gladius','axe']};
// Klassenwertung: Kopie der Gewichte aus 1.0 (Modul scout, classSpecs), nur für „ist“ in training(), wenn 1.0 (MG.scoutScore) im Kern nicht geladen ist; pruefen vergleicht
var KLASSE={
 Soldat:{stats:{strength:.16,stamina:.11,condition:.08,block:.16,balance:.11,toughness:.11,pain:.07,will:.05,teamwork:.08,tactics:.04,experience:.03},moves:{shieldBash:.20,overhead:.15,thrust:.15,slash:.15,charge:.15,recover:.10,rise:.10},body:['lua','rua','chest','lt','rt']},
 Assassine:{stats:{agility:.22,reflex:.16,dexterity:.16,tactics:.12,experience:.07,teamwork:.08,condition:.08,precision:.06,balance:.05},moves:{rearFinish:.25,dodge:.20,backstep:.15,thrust:.15,charge:.10,spin:.10,sand:.05},body:['lt','rt','lf','rf','rh']},
 'Fernkämpfer':{stats:{precision:.25,dexterity:.18,tactics:.13,reflex:.10,agility:.12,condition:.07,experience:.08,teamwork:.07},moves:{backstep:.35,dodge:.30,thrust:.15,sand:.10,recover:.10},body:['rh','rfa','lua','lf','rf']}};
// ── Vorschläge (Regel 11) ──
// soll = Sollstärke, kern = wer gefördert und zuerst geschickt wird, zuege = Dreierzüge je Tag, guete = [Güte der Ausrüstung, ab Tag] (dasselbe Gold reicht für wenige gute oder viele schlechte Sätze)
var AUSRICHTUNG={
 ohne:{soll:9,kern:9,zuege:1,guete:[2,10],arten:[['body',2/3],['star',1/3]]},
 stars:{soll:8,kern:6,zuege:1,guete:[3,10],arten:[['star',1]]},
 crowd:{soll:14,kern:14,zuege:3,guete:[1,0],arten:[['body',1]]},
 bows:{soll:10,kern:10,vorn:3,zuege:1,guete:[2,10],arten:[['eye',.7],['body',.3]]}};
var MUT=.6;                      // ein Zug geht auf die höchste Stufe, auf der er laut Vorhersage mindestens so oft gewinnt, sonst bleibt er daheim und übt
var RUHE=[1,11], VERSCHLEISS=[.3,.9];      // Wunden: jeder Kampf kostet so viele Punkte Stärke, davon bleibt je Tag dieser Anteil (angepasst an die 12 Läufe von ts-messen.cjs linie)                 // Tage, die ein Mann nach einem Sieg / einer Niederlage im Mittel fehlt (gemessen in tools/ts-messen.cjs linie)
var PREIS_MANN=100, MARKT={star:.2,eye:.15,body:1}, LOT=5;      // Preis und Kandidaten je Tag wie gladiatoren.js; Anteil am Markt gemessen (ts-probe.cjs markt)
var IRRTUM=18, GUT=72, SCHLECHT=62;      // Blick am Markt: Talent plus fester Irrtum bis ±IRRTUM, ab GUT 'good', unter SCHLECHT 'no'

function kl(x,a,b){return Math.max(a,Math.min(b,x))}
function sig(z){return 1/(1+Math.exp(-z))}
function daten(x){return x&&x.g&&typeof x.g==='object'?x.g:x}
function mitG(x,g){return x&&x.g&&typeof x.g==='object'?{g:g,id:x.id,u:x.u}:g}
// Kopien: flach = neuer Mann mit eigenem Ausrüstungsfach (die Stücke selbst bleiben dieselben und werden nie geändert), tief = dazu eigene Werte, Züge, Waffenführung, Körper
function flach(g){var h={},k,e=g.enemyGear||{};for(k in g)h[k]=g[k];h.enemyGear={weapon:e.weapon||null,secondary:e.secondary||null,shield:e.shield||null,armor:e.armor||{}};return h}
function karte(o){var h={},k;for(k in o)h[k]=o[k];return h}
function tief(g){var h=flach(g),p;h.stats=karte(g.stats);h.moves=karte(g.moves);h.mastery=karte(g.mastery);h.body={};for(p in g.body)h.body[p]=karte(g.body[p]);return h}
function waffenVon(g){var e=g.enemyGear||{},nah=e.secondary&&!FERN[e.secondary.def]?e.secondary:e.weapon&&!FERN[e.weapon.def]&&e.weapon.def!=='net'?e.weapon:null,fern=e.weapon&&FERN[e.weapon.def]?e.weapon:null;return{nah:nah,fern:fern}}
function zeile(g,w){return g.role==='Fernkämpfer'&&w.nah&&w.fern?'Fernkämpfer+':ABWEICHUNG[g.role]?g.role:'Soldat'}
// Abweichung eines Manns auf einer Stufe in einer Gruppe von n, in Punkten Stärke
function abw(g,n,stufe){var w=waffenVon(g),k=zeile(g,w),T=ABWEICHUNG[k],a=(GRUPPE[k][n]||0)+(STUFE[k][stufe]||0);if(k==='Fernkämpfer+')return a+(T[w.fern.def]||0);
 if(w.nah)a+=T[w.nah.def]!=null?T[w.nah.def]:ABWEICHUNG.Soldat[w.nah.def]||0;if(w.fern)a+=T[w.fern.def]||0;return a}
function chance(eigene,stufe){if(AUS)return null;var C=CH(),c=C&&C.schaetze(eigene,stufe);if(!c||c.unbekannt)return null;var n=eigene.length,k=0,i;for(i=0;i<n;i++)k+=abw(daten(eigene[i]),n,stufe);
 var p0=kl(c.sieg,1e-9,1-1e-9),z=Math.log(p0/(1-p0))+STEIL[n]*k/n,T=TOD;
 return{sieg:sig(z),tod:T?kl(T[0]/(1+Math.exp(T[1]*(z-T[2]-(n>1?T[3]:0)))),0,1):c.tod}}

// ---------- Waffe ----------
function stueck(g,def,vor){var q=vor?vor.q:0,m=vor?vor.maxDurability:100,i={id:(g.id||'x')+':'+def,kind:'weapon',def:def,q:q,durability:vor?vor.durability:m,maxDurability:m,up:{sharp:0,durable:0,balance:0,penetration:0}};if(def==='bow')i.lb=vor&&vor.lb||50;return i}
// Kopie des Manns in der Klasse mit dieser Waffe; Güte und Zustand von dem, was er heute führt. Ein Schütze trägt dazu den Dolch (1.0: „im Nahkampf nur der Dolch“)
function mit(g,klasse,def){var w=waffenVon(g),vor=w.nah||w.fern||null,e;g=flach(g);e=g.enemyGear;g.role=klasse;
 if(klasse==='Fernkämpfer'){e.weapon=stueck(g,def,w.fern||vor);e.secondary=w.nah&&w.nah.def==='dagger'?w.nah:stueck(g,'dagger',vor);e.shield=null}
 else{if(e.weapon&&(klasse!=='Assassine'||e.weapon.def!=='javelin'&&e.weapon.def!=='throwaxe'))e.weapon=null;e.secondary=stueck(g,def,w.nah||vor);if(klasse!=='Soldat'||ZWEI[def])e.shield=null}
 return g}
function waffe(x,klasse,stufe){if(AUS)return null;var g=daten(x),L=WAFFEN[klasse],r=[],i,c;if(!g||!L)return null;
 for(i=0;i<L.length;i++){c=chance([mitG(x,mit(g,klasse,L[i]))],stufe||3);if(!c)return null;r.push({def:L[i],chance:c.sieg,pot:g.caps&&g.caps.weapons?+g.caps.weapons[L[i]]||0:0})}
 return r.sort(function(a,b){return b.chance-a.chance||b.pot-a.pot||(a.def<b.def?-1:1)})}

// ---------- Training ----------
function anteil(klasse,gruppe_,tage){var K=LERN[klasse]||LERN.Soldat,A=K[gruppe_],T=LERN.tage,t=Math.max(0,+tage||0),i;if(t>=T[T.length-1]){i=T.length-1;return kl(A[i]+(A[i]-A[i-1])*(t-T[i])/(T[i]-T[i-1])*.5,0,1)}
 for(i=1;i<T.length;i++)if(t<=T[i])return A[i-1]+(A[i]-A[i-1])*(t-T[i-1])/(T[i]-T[i-1]);return 0}
function geuebt(g,klasse,tage){g=tief(g);var c=g.caps,k,p,w=waffenVon(g),f,hin=function(a,b,f){a=+a||0;return b>a?a+f*(b-a):a};if(!c)return g;
 f=anteil(klasse,'stats',tage);for(k in g.stats)if(k!=='morale'&&c.stats)g.stats[k]=hin(g.stats[k],c.stats[k],f);
 f=anteil(klasse,'moves',tage);for(k in g.moves)if(c.moves)g.moves[k]=hin(g.moves[k],c.moves[k],f);
 f=anteil(klasse,'waffe',tage);[w.nah,w.fern].forEach(function(i){if(i&&c.weapons&&g.mastery)g.mastery[i.def]=hin(g.mastery[i.def],c.weapons[i.def],f)});
 f=anteil(klasse,'koerper',tage);for(p in g.body)if(c.body&&c.body[p])['strength','agility','robust'].forEach(function(k){g.body[p][k]=hin(g.body[p][k],c.body[p][k],f)});
 return g}
function gewogen(K,V){var s=0,k;for(k in K)s+=(+V[k]||1)*K[k];return s}
function eignung(g,klasse){var M=root.MG;if(M&&M.scoutScore)try{return M.scoutScore(g,klasse,false).score}catch(e){}
 var d=KLASSE[klasse]||KLASSE.Soldat,b=0,best=1;WAFFEN[klasse==='Soldat'?'Soldat':klasse].concat(klasse==='Fernkämpfer'?['javelin','throwaxe','net']:[]).forEach(function(id){best=Math.max(best,+g.mastery[id]||1)});
 if(klasse==='Fernkämpfer'){best=1;['bow','crossbow'].forEach(function(id){best=Math.max(best,+g.mastery[id]||1)})}
 d.body.forEach(function(id){b+=(g.body[id].strength+g.body[id].agility)/2});return kl(gewogen(d.stats,g.stats)*.55+gewogen(d.moves,g.moves)*.15+best*.20+b/d.body.length*.10,1,100)}
// Wo üben? Je Bereich aus kellerplan.js: was ein Stück Weg zur Obergrenze in seinen Werten an Stärke bringt (Rechnung von kampfchance.js), die besten zwei
function bereiche(g,klasse){var K=KP(),C=CH(),r=[],b,c=g.caps;if(!K||!K.WIRKUNG||!C||!c)return[];var s0=C.staerke(g),P=K.PROGRAMM&&K.PROGRAMM[klasse]||{};
 for(b in K.WIRKUNG){var W=K.WIRKUNG[b];if(W.wenig||W.alles||!(b in P))continue;var h=tief(g),w=waffenVon(h);
  (W.stats||[]).forEach(function(k){if(c.stats[k]>h.stats[k])h.stats[k]+=.3*(c.stats[k]-h.stats[k])});(W.moves||[]).forEach(function(k){if(h.moves[k]!=null&&c.moves[k]>h.moves[k])h.moves[k]+=.3*(c.moves[k]-h.moves[k])});
  if(W.koerper)W.koerper[0].forEach(function(p){W.koerper[1].forEach(function(k){if(h.body[p]&&c.body[p]&&c.body[p][k]>h.body[p][k])h.body[p][k]+=.3*(c.body[p][k]-h.body[p][k])})});
  var i=W.waffe==='fern'?w.fern:W.waffe==='eigen'?w.nah:null;if(i&&c.weapons[i.def]>h.mastery[i.def])h.mastery[i.def]+=.3*(c.weapons[i.def]-h.mastery[i.def]);
  r.push([b,C.staerke(h)-s0])}
 return r.filter(function(x){return x[1]>.005}).sort(function(a,b){return b[1]-a[1]||(a[0]<b[0]?-1:1)}).slice(0,2).map(function(x){return x[0]})}
function training(x,klasse,tage,stufe){if(AUS)return null;var g=daten(x);if(!g||!KLASSE[klasse])return null;var v=flach(g);v.role=klasse;var h=geuebt(v,klasse,tage),c=chance([mitG(x,h)],stufe||3);if(!c)return null;
 return{ist:eignung(h,klasse),chance:c.sieg,bereiche:bereiche(v,klasse)}}

// ---------- Ausrichtung ----------
function preis(s,n){var A=AS();return A&&A.preis?A.preis(s,n):[0,50,100,200,300,500][s]*n}
// Ausrüstung auf mindestens Güte q (voll = auch die Rüstung): ersetzt die Stücke durch neue, ändert nie ein vorhandenes Stück
function hebe(g,q,voll){var e=g.enemyGear,k,A;if(!e)return g;var f=function(i){if(!i||i.def==='net'||(i.q|0)>=q)return i;var j=karte(i);j.q=q;j.maxDurability=100+q*10;j.durability=j.maxDurability;return j};
 e.weapon=f(e.weapon);e.secondary=f(e.secondary);e.shield=f(e.shield);if(voll){A={};for(k in e.armor)A[k]=f(e.armor[k]);e.armor=A}return g}
// Aufstellung einer Ausrichtung: wer zum Kern gehört, welche Klasse und Waffe er bekommt (nach Siegchance mit Training, nicht nach Obergrenze)
function aufstellung(leute,linie){var A=AUSRICHTUNG[linie]||AUSRICHTUNG.ohne,L=[],i,g,x;
 for(i=0;i<leute.length;i++){x=leute[i];g=daten(x);if(!g||!g.stats||!g.body||g.dead)continue;if(!chance([x],3))continue;L.push({i:i,x:x,g:g,klasse:g.role||'Soldat',t:0,ab:0,kern:0})}
 if(linie==='bows'){L.sort(function(a,b){return (b.g.caps.weapons.bow||0)-(a.g.caps.weapons.bow||0)||a.i-b.i});L.forEach(function(m,k){if(k<A.kern-A.vorn){m.klasse='Fernkämpfer';m.g=mit(m.g,'Fernkämpfer','bow');m.kern=1}else if(k<A.kern)m.kern=1})}
 else{var wert=function(m){var t=training(m.x,m.klasse,30,4);return t?t.chance:0};L.forEach(function(m){m.w=wert(m)});L.sort(function(a,b){return b.w-a.w||a.i-b.i});L.forEach(function(m,k){m.kern=k<A.kern?1:0})}
 return L}
function linie(leute,linie_,tage,wahl){if(AUS)return null;var A=AUSRICHTUNG[linie_]||AUSRICHTUNG.ohne,L=aufstellung(leute||[],linie_),T=Math.max(0,Math.min(120,tage|0)),st=[],to=[],gold=0,tot=0,ersetzt=0,d,i;
 var mut=wahl&&wahl.mut!=null?wahl.mut:MUT,neu=wahl&&wahl.neu||null;      // neu = Musterdaten eines Neuen vom Markt; ohne sie rückt der Schwächste des ersten Tags als Muster nach
 var mitWund=function(E,W,s){var c=chance(E,s);if(!c)return null;var w=0,i,p=kl(c.sieg,1e-9,1-1e-9);for(i=0;i<W.length;i++)w+=W[i];return{sieg:sig(Math.log(p/(1-p))-STEIL[E.length]*w/W.length),tod:c.tod}};
 var heute=function(m,d){var h=geuebt(m.g,m.klasse,m.t);h.role=m.klasse;if(d>=A.guete[1])hebe(h,A.guete[0],linie_==='stars'&&m.kern);return h};
 for(d=0;d<=T;d++){var H=L.map(function(m){return{m:m,h:heute(m,d)}}),c4=H.map(function(e){var c=mitWund([e.h],[e.m.wund||0],4);return c?c.sieg:0}).sort(function(a,b){return b-a});
  st.push([d,c4.length?(c4[0]+(c4[1]||0)+(c4[2]||0))/Math.min(3,c4.length):0]);to.push([d,Math.round(tot*10)/10]);if(d===T)break;
  // Züge: die Besten des Kerns, die frei sind, in Dreiergruppen; bei 'bows' zwei Schützen hinter einem Vordermann
  var frei=H.filter(function(e){return e.m.kern&&e.m.ab<=d}).map(function(e){var c=mitWund([e.h],[e.m.wund||0],3);e.c=c?c.sieg:0;return e}).sort(function(a,b){return b.c-a.c||a.m.i-b.m.i}),fort={};
  for(var zug=0;zug<A.zuege&&frei.length>=3;zug++){var Z;if(linie_==='bows'){var S=frei.filter(function(e){return e.m.klasse==='Fernkämpfer'}).slice(0,2),V=frei.filter(function(e){return e.m.klasse!=='Fernkämpfer'}).slice(0,3-S.length);Z=S.concat(V);if(Z.length<3)break}else Z=frei.slice(0,3);
   frei=frei.filter(function(e){return Z.indexOf(e)<0});var s,best=0,cb=null;for(s=5;s>=1;s--){var c=mitWund(Z.map(function(e){return e.h}),Z.map(function(e){return e.m.wund||0}),s);if(c&&c.sieg>=mut){best=s;cb=c;break}}if(!best)continue;
   gold+=cb.sieg*preis(best,3);tot+=3*cb.tod;Z.forEach(function(e){fort[e.m.i]=1;e.m.wund=(e.m.wund||0)+VERSCHLEISS[0];e.m.ab=d+1+Math.round(cb.sieg*RUHE[0]+(1-cb.sieg)*RUHE[1])});
   // ein Toter: reihum einer aus dem Zug, auch der Beste (der Tod fragt nicht nach Talent); ein Neuer vom Markt rückt nach, kostet PREIS_MANN und beginnt bei null
   while(tot-ersetzt>=1){ersetzt++;gold-=PREIS_MANN;var w=Z[ersetzt%Z.length].m,muster=neu?daten(neu):null;if(!muster){var schw=L.slice().sort(function(a,b){return (a.w||0)-(b.w||0)})[0];muster=schw.g}
    w.g=w.klasse==='Fernkämpfer'?mit(muster,'Fernkämpfer','bow'):muster;w.t=0;w.wund=0;w.ab=d+2}}
  L.forEach(function(m){m.t+=1;m.wund=(m.wund||0)*VERSCHLEISS[1]});}      // Üben daheim und Lernen im Kampf zählen hier gleich
 return{staerke:st,tote:to,gold:Math.round(gold)}}

// ---------- Bedarf ----------
function tagVon(z){return Math.floor((+z.tick||0)/12000)}
function bedarf(z,linie_,wahl){if(AUS||!z)return null;var A=AUSRICHTUNG[linie_]||AUSRICHTUNG.ohne,a=z.gla||{},per=a.per||{},da=0,k,r,tag=tagVon(z),verlust=0,arten=[],rest;
 for(k in per){r=per[k];if(r&&r.g&&!r.g.dead&&!r.ruht)da++}
 if(wahl&&wahl.verlust!=null)verlust=+wahl.verlust||0;else if(z.tb&&Array.isArray(z.tb.t))z.tb.t.forEach(function(e){if(e&&e.t>tag-30&&e.t<=tag)verlust++});
 verlust=Math.round(verlust);var neu=Math.max(0,A.soll-da+verlust);rest=neu;
 A.arten.forEach(function(x,i){var n=i===A.arten.length-1?rest:Math.min(rest,Math.round(neu*x[1]));rest-=n;if(n>0)arten.push({art:x[0],n:n,tage:Math.ceil(n/(LOT*MARKT[x[0]]))})});
 return{soll:A.soll,da:da,verlust:verlust,neu:neu,arten:arten,satz:neu?['need.calc',{soll:A.soll,da:da,verlust:verlust,neu:neu}]:['need.none',{soll:A.soll,da:da}]}}

// ---------- Blick am Markt ----------
function streu(s){var h=2166136261,i;s=String(s);for(i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,0x85EBCA6B);h^=h>>>13;h=Math.imul(h,0xC2B2AE35);return((h^(h>>>16))>>>0)/4294967296}
function blick(g,seed,tag){var pot=+g.potential;if(pot!==pot)return'hard';var key=String(g.appearance&&g.appearance.faceSeed!=null?g.appearance.faceSeed:g.id!=null?g.id:g.name||'x')+'|'+(seed|0)+'|'+(tag|0),x=pot+(streu(key)+streu(key+'|b')-1)*IRRTUM;return x>=GUT?'good':x<SCHLECHT?'no':'hard'}
function blickMarkt(z,i){if(AUS||!z||!z.gla)return null;var a=z.gla,k=i<LOT?a.lot&&a.lot[i]:a.zl&&a.zl[i-LOT]&&a.zl[i-LOT].r;if(!k||!k.g)return null;return{wort:blick(k.g,z.seed!=null?z.seed:z.welt&&z.welt.seed,tagVon(z))}}

var P={waffe:waffe,training:training,linie:linie,bedarf:bedarf,blickMarkt:blickMarkt,chance:chance,
 ABWEICHUNG:ABWEICHUNG,STUFE:STUFE,GRUPPE:GRUPPE,LERN:LERN,AUSRICHTUNG:AUSRICHTUNG,WAFFEN:WAFFEN,KLASSE:KLASSE,STEIL:STEIL,RUHE:RUHE,MUT:MUT,VERSCHLEISS:VERSCHLEISS,abweichung:abw,
 mit:mit,geuebt:geuebt,eignung:eignung,aufstellung:aufstellung,hebe:hebe,blick:blick,
 aus:function(v){if(v!=null)AUS=!!v;P.AUS=AUS;return AUS}};
P.AUS=AUS;
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3SCOUTRAT=P;
})(typeof self!=='undefined'?self:this);
