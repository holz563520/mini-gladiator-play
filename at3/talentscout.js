// WAS DIE DATEI TUT: Der Kaderblick des Talentscouts (AT3 Schritt TS2, TALENTSCOUT_FAHRPLAN.md, Schnittstelle Teil 1): wer wozu taugt, vier Gruppen mit der Zahl, die entschieden hat, Trend, Eignung für Quintus, Schlösser. self.AT3SCOUT.
// Nur Rechnung im Weltkern, nichts zu sehen, kein Zufall. Liest z.gla, z.wk, z.kh, z.ko und schreibt nur z.ts (und nur in tag).
//  blick(z) → {tag, leute:[Mann], zahl:{push, re, keep, spend, offen}} · ändert nichts. Reihenfolge: PUSH, RETRAIN, KEEP, SPEND, dann die Ungeprüften nach Kennung (nie nach einem Wert).
//   Mann = {id, name, gr, satz:[key, {…}], klasse, best, ist, pot, waffe, bestWaffe, chance, chanceBest, trend, neu:{klasse?, waffe?}, zu:[…], lage, bis, stufe, plus, lieb, zeichen:{ist, von, rat, anders}}
//   ist, pot = Eignung der besten Klasse, ganze Zahl wie in der Klassenwahl · chance, chanceBest = Siegchance Stufe 3 in Prozent, heute (mit Wunden) und mit bestWaffe · trend = Punkte Eignung in höchstens fünf Tagen
//   stufe, plus = auf welcher Arenastufe der Wechsel am meisten bringt und wie viele Punkte (steht auch im Satz) · zeichen.von 'spieler' | 'fabian' | null, rat = Fabians Zeichen, anders 1 = er sieht es anders als der Spieler
//   Bei Fragezeichen: gr 'offen', alle Zahlen, best, bestWaffe und trend null, neu leer. Nichts aus den verdeckten Werten geht in Gruppen, Grenzen oder Reihenfolge der anderen ein.
//  mann(z, id) → Mann + {klassen:[{r, ist, pot, w, chance4}], hilft:[Massnahme]} (höchstens 4, auch was sich nicht lohnt: rat 0) · eignung(z, wesen, art) → {wert, satz} | null · tag(z) einmal je Spieltag, doppelt schadet nicht
// Gruppen (erste passende Regel, alle Zahlen Vorschläge nach Regel 11): PUSH = Obergrenze im oberen Viertel der Geprüften, mindestens 1 Punkt über der Mitte und noch 8 Punkte Luft (bleibt bis unter 5) ·
//  RETRAIN = andere Waffe oder Klasse bringt mindestens 10 Punkte Siegchance (bleibt bis unter 7) · SPEND = ab sechs Geprüften: unteres Drittel, mindestens 1 Punkt unter der Mitte, heute nicht unter den besten drei · sonst KEEP.
//  Nie SPEND: Lieblinge, Zeichen Talent oder Supertalent vom Spieler, Männer eines laufenden Ziels, Träger eines Boss-, Turnier- oder Ehrenstücks. Schlösser gewinnen: Ist die Waffe gesperrt, rät er keinen Wechsel.
//  Gerechnet wird für die Gruppen gesund (Wunden heilen, sonst wechselte die Liste mit jedem Kratzer); fehlende Glieder zählen. Ohne Waffe in der Hand gibt es kein RETRAIN, das ist Numerius’ Sache.
//  Ruhe: tag(z) ändert eine Gruppe erst, wenn die Regel drei Tage hintereinander gilt, und frühestens zehn Tage nach dem letzten Wechsel desselben Manns. Sofort gelten: Neue, Tote, frisch Geprüfte, neue Fragezeichen und alles, was der Spieler ändert (Zeichen, Liebling, Schloss, Klasse, Waffe).
// Sätze (Texte in sprache/scout-en.json, TS1/TS5): offen · push.grenze {pot, luft, name, abstand} · re.waffe {a, b, w, v, s} · re.klasse {a, b, k, w, v, s} · spend.grenze {pot, rang, von} · keep.lieb {weil:'lieb'|'zeichen'|'ziel'|'titel', pot}
//  keep.heute {platz, pot} · keep.voll {ist, pot} · keep.wenige {n, pot} · keep.gleich {pot} · keep.mitte {pot, rang, von} · eig.gladiator {chance, s} · eig.archery {bogen, schuetze}
// Klassenwerte: dieselbe Rechnung wie scoutScore in 1.0 (scout.js), hier mit denselben Gewichten nachgerechnet, weil der Weltkern 1.0 nicht lädt; tests/at3-ts2.cjs vergleicht Zahl für Zahl mit 1.0.
//  Beste Waffe: AT3SCOUTRAT.waffe (TS3), wenn geladen, sonst direkt mit kampfchance.js bei gleicher Güte wie die Waffe in der Hand.
// Spielstand z.ts (freiwillig, höchstens 16 KB): {v, t: letzter gerechneter Tag, tr:{pid:[höchstens 6 Tageswerte, Eignung × 10]}, gr:{pid:[Gruppe, seit, Anwärter, Tage, Merkmal]}}; b, warte, kette, markt, kerben, akte, q gehören TS6 und
//  bleiben unberührt. Alte Stände beginnen am Tag des Ladens, ein kaputtes Feld beginnt still neu. Fabians eigene Einstellungen (z.ts.b[pid] = {waffe, klasse, tb, so, lieb}) zählen nicht als Schloss des Spielers.
// TS7 Bedarf und Markt: blick(z).markt = {tag, heute, platz, linie:null, still, b: AT3SCOUTRAT.bedarf, kand:[{wort:'good'|'hard'|'no'}|null] (Platz 0 bis 4, null = verkauft, leer = noch nicht da), treffer:[richtig, geprüft, wartet, voll]}.
//  Von den Kandidaten verlässt nur das Wort den Weltkern, nie eine Zahl. Das Wort hängt an Name, Alter und Ankunftstag (nicht an der Kennung: die würfelt 1.0 bei jedem Laden neu) und bleibt darum beim Neuladen gleich.
//  tag(z) merkt sich jeden Kauf am Sklavenmarkt (glaKauf, egal über welche Seite) in z.ts.markt = [[pid, Ankunftstag, 'g'|'n', null|1|0]] (höchstens 20) und rechnet ab, sobald er geprüft ist:
//  good stimmt ab Obergrenze STAR, no unter der Mitte des Markts (MITTE, gemessen mit tools/ts7-messen.cjs). „hard to say“ ist keine Ansage und zählt nicht. Notausschalter ?ts7=0.
//  Tote: laufende Saison von Quintus (z.ma.saison, erwartete minus schon Gefallene), sonst die Gefallenen der letzten 30 Tage. scoutrat.js lädt der Weltkern dafür eigens; Gruppen und Waffenrat rechnen weiter wie in TS2.
// Kosten: einmal je Spieltag und auf Anfrage, je Mann rund 25 kleine Rechnungen, nichts je Bild, nichts wächst mit der Welt. Kerne: Weltkern und Node. Notausschalter ?ts=0, ?ts2=0: alles ruht, z.ts bleibt gespeichert.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,SUCH=root.location&&root.location.search||'',AUS=/[?&]ts2?=0(?![0-9])/.test(SUCH);
var V=1,TAG=12000,MAXB=16000,TREND=6;
var AUS7=/[?&]ts7=0(?![0-9])/.test(SUCH),STAR=74,MITTE=71.8,MAXM=20,LOT=5;      // TS7: künftiger Star, Mitte des Markts (6.000 Männer), gemerkte Urteile, Kandidaten je Tag
var PUSH_AB=8,PUSH_BLEIB=5,RE_AB=10,RE_BLEIB=7,UEBER=1,MIN_SPEND=6,RUHE=3,HALT=10,SUPER=80,LOHNT=3;      // Vorschläge (Regel 11)
var R3=['Soldat','Fernkämpfer','Assassine'],ZWEI={doubleaxe:1,hammer:1,halberd:1,greatsword:1},FERN={bow:1,crossbow:1,javelin:1,throwaxe:1};
// Gewichte und Waffen je Klasse wie MG.classSpecs im laufenden 1.0 (scout.js samt späterer Anpassung der Waffenlisten), Zahl für Zahl. Aus genau diesen Waffen wählt Fabian
var SPEC={
 Soldat:{stats:{strength:.16,stamina:.11,condition:.08,block:.16,balance:.11,toughness:.11,pain:.07,will:.05,teamwork:.08,tactics:.04,experience:.03},moves:{shieldBash:.20,overhead:.15,thrust:.15,slash:.15,charge:.15,recover:.10,rise:.10},
  weapons:['dagger','short','gladius','long','axe','doubleaxe','club','mace','hammer','spear','trident','halberd','greatsword'],body:['lua','rua','chest','lt','rt']},
 Assassine:{stats:{agility:.22,reflex:.16,dexterity:.16,tactics:.12,experience:.07,teamwork:.08,condition:.08,precision:.06,balance:.05},moves:{rearFinish:.25,dodge:.20,backstep:.15,thrust:.15,charge:.10,spin:.10,sand:.05},
  weapons:['short','gladius','axe'],body:['lt','rt','lf','rf','rh']},
 'Fernkämpfer':{stats:{precision:.25,dexterity:.18,tactics:.13,reflex:.10,agility:.12,condition:.07,experience:.08,teamwork:.07},moves:{backstep:.35,dodge:.30,thrust:.15,sand:.10,recover:.10},
  weapons:['bow','crossbow'],body:['rh','rfa','lua','lf','rf']}};

var LIB={},VERSUCHT={};
function lib(name,datei,nurNode){if(root[name])return root[name];if(NODE){if(!(name in LIB))try{LIB[name]=require('./'+datei)}catch(e){LIB[name]=null}return LIB[name]}
 if(!nurNode&&!VERSUCHT[name]&&typeof root.importScripts==='function'){VERSUCHT[name]=1;try{root.importScripts(datei+SUCH)}catch(e){}}return root[name]||null}      // im Weltkern lädt er nur reine Rechnungen nach
function CH(){if(!NODE&&!root.AT3ARSENAL)lib('AT3ARSENAL','arsenal.js');return lib('AT3CHANCE','kampfchance.js')}
function ASS(){return lib('AT3ASSESS','assessment.js',1)} function GL(){return lib('AT3GLAD','gladiatoren.js',1)} function KH(){return lib('AT3KH','krankenhaus.js',1)}
function KO(){return lib('AT3KOMITEE','komitee.js',1)} function WAF(){return lib('AT3WAFFEN','waffen.js',1)} function RAT(){return root.AT3SCOUTRAT||null}
// TS7: eigene Fassung der Vorhersage. Sie wird nach dem Laden wieder abgehängt, sonst rechneten Gruppen (RAT) und Umsetzer anders, sobald jemand den Markt ansieht
var MRAT=null,MRV=0;function MR(){if(root.AT3SCOUTRAT)return root.AT3SCOUTRAT;if(MRAT)return MRAT;if(NODE)return MRAT=require('./scoutrat.js');if(!MRV&&typeof root.importScripts==='function'){MRV=1;try{root.importScripts('scoutrat.js'+SUCH);MRAT=root.AT3SCOUTRAT;delete root.AT3SCOUTRAT}catch(e){}}return MRAT}
function tagVon(z){return Math.floor((z.tick|0)/TAG)}
function kl(x,a,b){return Math.max(a,Math.min(b,x))}
function r1(x){return Math.round(x*10)/10}
function versuch(f,sonst){try{return f()}catch(e){return sonst}}

// ── Klassenwert wie 1.0 scoutScore ──
function gew(K,W){var n=0,k;for(k in K)n+=(W&&W[k]||1)*K[k];return n}
function klassenwert(g,r,pot){var d=SPEC[r]||SPEC.Soldat,C=g.caps||{},st=pot?C.stats:g.stats,mv=pot?C.moves:g.moves,ws=pot?C.weapons:g.mastery,B=pot?C.body:g.body,w=0,b=0,i,p;
 for(i=0;i<d.weapons.length;i++)w=Math.max(w,ws&&ws[d.weapons[i]]||1);
 for(i=0;i<d.body.length;i++){p=B&&B[d.body[i]]||{};b+=((+p.strength||0)+(+p.agility||0))/2}
 return kl(gew(d.stats,st)*.55+gew(d.moves,mv)*.15+w*.20+b/d.body.length*.10,1,100)}

// ── Waffe in der Hand und gedachte Waffe ──
function hand(g){var e=g.enemyGear||{};return e.secondary&&!FERN[e.secondary.def]?e.secondary:e.weapon&&e.weapon.def!=='net'?e.weapon:null}
function gesund(g){var B={},k,p,q;for(k in g.body){p=g.body[k];if(p&&!p.missing){q={};for(var a in p)q[a]=p[a];q.hp=100-(+p.chronic||0);B[k]=q}else B[k]=p}
 var h={};for(k in g)h[k]=g[k];h.body=B;h.blood=100;h.fatigue=0;return h}
function mit(g,def){var e=g.enemyGear||{},alt=hand(g),h={},k,E={};if(alt&&alt.def===def)return g;for(k in g)h[k]=g[k];for(k in e)E[k]=e[k];
 var it={id:'ts',kind:'weapon',def:def,q:alt?alt.q:1,durability:alt?alt.durability:100,maxDurability:alt?alt.maxDurability:100,up:alt&&alt.up||{sharp:0,durable:0,balance:0,penetration:0}};
 if(alt&&alt.forgeQuality)it.forgeQuality=alt.forgeQuality;
 if(FERN[def]){it.lb=50;E.weapon=it;E.secondary=null;E.shield=null}else{E.secondary=it;if(E.weapon===alt)E.weapon=null;if(ZWEI[def])E.shield=null}      // sonst bleibt alles, auch das Netz: verglichen wird nur die Waffe
 h.enemyGear=E;return h}
function prozent(g,s){var c=CH().schaetze([g],s);return c&&!c.unbekannt?c.sieg*100:0}
// Auf welcher Stufe der Unterschied am größten ist: die, deren Schwelle der Mitte beider Stärken am nächsten liegt
function stufeFuer(a,b){var S=CH().SCHWELLE,m=(a+b)/2,s,best=3,d=1e9;for(s=1;s<S.length;s++)if(S[s]!=null&&Math.abs(S[s]-m)<d){d=Math.abs(S[s]-m);best=s}return best}

// ── Schlösser, Zeichen, Lage ──
function befehlVon(p){var b=p&&p.tb&&(Array.isArray(p.tb)?p.tb:p.tb.b);return Array.isArray(b)?b:[]}
function schloss(z,id,p){var wk=z.wk||{},E=wk.gm||{},b=z.ts&&z.ts.b&&z.ts.b[id]||{},zu={},k,s,W=WAF(),A=E.a&&E.a[id],L=wk.leer&&wk.leer[id];
 if(A)for(k in A)if(A[k]!==b.waffe)zu.waffe=1;
 if(L)for(k in L){zu.waffe=1;zu.klasse=1}
 if(wk.fest)for(k in wk.fest)if(+wk.fest[k]===+id){s=W&&versuch(function(){return W.stueck(z,k)},null);if(!s||s.kind==='weapon')zu.waffe=1;if(!s||s.kind!=='weapon')zu.klasse=1}
 var tb=befehlVon(p);if(tb.length&&JSON.stringify(tb)!==JSON.stringify(b.tb||null))zu.training=1;
 if(p.so&&p.so!==b.so)zu.zeichen=1;
 return zu}
function titel(z,id){var wk=z.wk,W=WAF(),T=wk&&wk.trag&&wk.trag[id],k,s;if(!T||!W)return 0;
 for(k in T){s=versuch(function(){return W.stueck(z,T[k])},null);if(s&&(s.src==='boss'||W.ehrenpreis&&W.ehrenpreis(s)||W.ehre&&W.ehre(s)))return 1}return 0}
function lage(z,id,p,d){var K=KH(),G=GL(),O=KO(),n=K?versuch(function(){return K.bettruhe(z,+id)},0):0,zi;
 if(p.ruht||n>0||K&&versuch(function(){return K.imBett(z,+id)>=0},false))return['bed',n>0?d+n:null];
 if(G&&G.unterwegs&&versuch(function(){return G.unterwegs(z,+id)},false))return['away',null];
 zi=O&&versuch(function(){return O.gebunden(z,+id)},null);
 if(zi!=null){var Z=versuch(function(){return z.ko.ziele.filter(function(x){return x.id===zi})[0]},null);return['goal',Z&&Z.start>=0&&Z.tage>0?Z.start+Z.tage+(Z.pause|0):null]}
 return[null,null]}

// ── Ein Mann: alles, was über ihn zu rechnen ist. Bei Fragezeichen nur, was jeder sieht ──
function einer(z,id,p,d){var g=p.g,A=ASS(),u=A?versuch(function(){return A.unbekannt(z,+id)},0):0,E=z.wk&&z.wk.gm||{},b=z.ts&&z.ts.b&&z.ts.b[id]||{},h=hand(g),L=lage(z,id,p,d),zu=schloss(z,id,p);
 var m={id:+id,name:g.name||'',unb:u?1:0,klasse:g.role,waffe:h?h.def:null,zu:zu,lage:L[0],bis:L[1],lieb:E.l&&E.l[id]?1:0,so:p.so||'',von:p.so?(p.so===b.so?'fabian':'spieler'):null};
 m.schutz=m.lieb&&!b.lieb?'lieb':m.von==='spieler'&&(m.so==='talent'||m.so==='super')?'zeichen':L[0]==='goal'?'ziel':titel(z,id)?'titel':'';
 m.merk=(g.role||'').charAt(0)+(m.waffe||'-')+'|'+(m.von==='spieler'?m.so:'')+'|'+m.lieb+(zu.waffe?'w':'')+(zu.klasse?'k':'')+(m.schutz?m.schutz.charAt(0):'');
 if(u)return m;
 var C=CH(),G=gesund(g),K={},i,j,r,best=null,S,w,x,st,R=RAT();
 for(i=0;i<3;i++){r=R3[i];S=SPEC[r];w=null;st=-1e9;
  var vor=R&&R.waffe?versuch(function(){var q=R.waffe(G,r);return q&&q[0]&&S.weapons.indexOf(q[0].def)>=0?q[0].def:null},null):null;
  if(vor){w=vor;st=C.staerke(mit(G,vor))}else for(j=0;j<S.weapons.length;j++){x=C.staerke(mit(G,S.weapons[j]));if(x>st){st=x;w=S.weapons[j]}}
  K[r]={r:r,ist:klassenwert(g,r,false),pot:klassenwert(g,r,true),w:w,st:st};
  if(!best||K[r].pot>best.pot+1e-9||Math.abs(K[r].pot-best.pot)<=1e-9&&r===g.role)best=K[r]}
 m.K=K;m.best=best.r;m.istR=best.ist;m.potR=best.pot;m.talent=+g.potential||0;m.G=G;
 m.stHeute=C.staerke(G);      // gesund, mit dem, was er trägt
 var eig=K[g.role]||K.Soldat,and=null;for(i=0;i<3;i++){r=R3[i];if(r!==eig.r&&K[r].st>eig.st+1e-9&&(!and||K[r].st>and.st))and=K[r]}
 m.eigen=eig;m.ander=and;m.bestWaffe=eig.w;
 // Was er ändern dürfte: Waffe in der eigenen Klasse, sonst Klasse samt Waffe. Schlösser gewinnen, ohne Waffe in der Hand kein Vergleich
 var ziel=null;if(h){if(and&&!zu.klasse&&!zu.waffe)ziel={klasse:and.r,waffe:and.w,st:and.st};else if(eig.w!==h.def&&eig.st>m.stHeute+1e-9&&!zu.waffe)ziel={waffe:eig.w,st:eig.st}}
 m.ziel=ziel;m.stufe=ziel?stufeFuer(m.stHeute,ziel.st):3;m.plus=0;
 if(ziel){var gz=mit(G,ziel.waffe);m.a=prozent(gz,m.stufe);m.b=prozent(G,m.stufe);m.plus=m.a-m.b}
 m.chance=prozent(g,3);m.chanceBest=eig.w!==(h&&h.def)?prozent(mit(g,eig.w),3):m.chance;
 return m}

// ── Der Kader: Grenzen nur aus den Geprüften ──
function kader(z){var P=z.gla&&z.gla.per||{},d=tagVon(z),L=[],Kn,i,ids=Object.keys(P).map(Number).sort(function(a,b){return a-b});
 for(i=0;i<ids.length;i++){var p=P[ids[i]];if(p&&p.g&&!p.g.dead)L.push(einer(z,ids[i],p,d))}
 Kn=L.filter(function(m){return !m.unb});var n=Kn.length,c={n:n,med:0,min:0,max:0,tag:d};
 if(n){var nachPot=Kn.slice().sort(function(a,b){return b.potR-a.potR||a.id-b.id}),nachHeute=Kn.slice().sort(function(a,b){return b.stHeute-a.stHeute||a.id-b.id});
  nachPot.forEach(function(m,i){m.rang=i;m.unten=n-1-i});nachHeute.forEach(function(m,i){m.platz=i});
  c.med=n%2?nachPot[(n-1)/2].potR:(nachPot[n/2-1].potR+nachPot[n/2].potR)/2;c.max=nachPot[0].potR;c.min=nachPot[n-1].potR;c.nachPot=nachPot}
 return{L:L,c:c}}

function satzFuer(gr,m,c,weil){var P=Math.round(m.potR);
 if(gr==='offen')return['offen',{}];
 if(gr==='push'){var o=c.nachPot[m.rang-1],u=c.nachPot[m.rang+1],nb=o&&u?(o.potR-m.potR<=m.potR-u.potR?o:u):o||u||null;      // der Nächste nach der Obergrenze, drüber oder drunter
  return['push.grenze',{pot:P,luft:Math.round(m.potR-m.istR),name:nb?nb.name:null,abstand:nb?Math.round(Math.abs(m.potR-nb.potR)):null}]}
 if(gr==='re'&&m.ziel)return m.ziel.klasse?['re.klasse',{a:Math.round(m.a),b:Math.round(m.b),k:m.ziel.klasse,w:m.ziel.waffe,v:m.waffe,s:m.stufe}]:['re.waffe',{a:Math.round(m.a),b:Math.round(m.b),w:m.ziel.waffe,v:m.waffe,s:m.stufe}];
 if(gr==='spend')return['spend.grenze',{pot:P,rang:m.rang+1,von:c.n}];
 if(weil==='schutz')return['keep.lieb',{weil:m.schutz,pot:P}];
 if(weil==='wenige')return['keep.wenige',{n:c.n,pot:P}];
 if(weil==='heute')return['keep.heute',{platz:m.platz+1,pot:P}];
 if(weil==='voll')return['keep.voll',{ist:Math.round(m.istR),pot:P}];
 if(c.max-c.min<2*UEBER&&c.n>1)return['keep.gleich',{pot:P}];
 return['keep.mitte',{pot:P,rang:m.rang+1,von:c.n}]}
// Die Regel für heute. alt = Gruppe von gestern: wer drin ist, bleibt bis zur unteren Schwelle (sonst kippt die Liste an der Grenze täglich)
function urteil(m,c,alt){if(m.unb)return{gr:'offen',hart:1,satz:satzFuer('offen',m,c)};
 var n=c.n,oben=m.rang<Math.ceil(n/4)&&m.potR>=c.med+UEBER,luft=m.potR-m.istR,unten=m.unten<Math.floor(n/3)&&m.potR<=c.med-UEBER&&m.platz>=3,gr='keep',weil='',hart=0;
 if(oben&&luft>=(alt==='push'?PUSH_BLEIB:PUSH_AB))gr='push';
 else if(m.ziel&&m.plus>=(alt==='re'?RE_BLEIB:RE_AB))gr='re';
 else if(unten&&n>=MIN_SPEND&&!m.schutz)gr='spend';
 else{if(unten&&m.schutz){weil='schutz';hart=1}else if(unten){weil='wenige';hart=1}else if(m.platz<3&&n>3)weil='heute';else if(oben)weil='voll';if(alt==='re'&&!m.ziel)hart=1}
 return{gr:gr,hart:hart,satz:satzFuer(gr,m,c,weil),weil:weil}}
function rat(gr,m){return gr==='offen'?'':gr==='push'?(m.talent>=SUPER?'super':'talent'):gr==='spend'?'muell':'talent'}

function feld(z){var T=z.ts;return T&&typeof T==='object'&&T.gr&&T.tr?T:null}
// Gruppe, die gilt: die gemerkte, solange nichts sofort gilt
function gilt(m,c,e){var u=urteil(m,c,e?e[0]:null);if(!e||e[0]===u.gr)return u;
 if(u.gr==='offen'||e[0]==='offen'||e[4]!==m.merk||u.hart&&e[0]!=='keep'||e[0]==='spend'&&(c.n<MIN_SPEND||m.schutz)||e[0]==='re'&&!m.ziel)return u;
 return{gr:e[0],satz:satzFuer(e[0],m,c,''),wartet:u.gr}}

function aussen(m,u,T){var k=!m.unb,tr=k&&T&&T.tr[m.id],r=rat(u.gr,m),neu={},zu=[];
 if(k&&m.ziel&&Math.round(m.plus)>=LOHNT){if(m.ziel.klasse)neu.klasse=m.ziel.klasse;neu.waffe=m.ziel.waffe}      // unter drei Punkten rät er nichts
 ['waffe','klasse','training','zeichen'].forEach(function(x){if(m.zu[x])zu.push(x)});
 return{id:m.id,name:m.name,gr:u.gr,satz:u.satz,klasse:m.klasse,best:k?m.best:null,ist:k?Math.round(m.istR):null,pot:k?Math.round(m.potR):null,waffe:m.waffe,bestWaffe:k?m.bestWaffe:null,
  chance:k?Math.round(m.chance):null,chanceBest:k?Math.round(m.chanceBest):null,trend:tr&&tr.length>1?r1((tr[tr.length-1]-tr[0])/10):null,neu:neu,zu:zu,lage:m.lage,bis:m.bis,
  stufe:k?m.stufe:null,plus:k?Math.round(m.plus):null,lieb:m.lieb,zeichen:{ist:m.so,von:m.von,rat:r,anders:m.von==='spieler'&&k&&r!==m.so?1:0}}}
var ORD={push:0,re:1,keep:2,spend:3,offen:4};
function ordne(a,b){var x=a.o,y=b.o;if(ORD[x.gr]!==ORD[y.gr])return ORD[x.gr]-ORD[y.gr];
 if(x.gr==='offen')return x.id-y.id;if(x.gr==='spend')return a.m.potR-b.m.potR||x.id-y.id;if(x.gr==='re')return b.m.plus-a.m.plus||x.id-y.id;if(x.gr==='keep')return b.m.stHeute-a.m.stHeute||x.id-y.id;return b.m.potR-a.m.potR||x.id-y.id}
function sicht(z){var K=kader(z),T=feld(z),R=K.L.map(function(m){return{m:m,o:aussen(m,gilt(m,K.c,T&&T.gr[m.id]),T)}});R.sort(ordne);return{K:K,R:R}}

function leer(z){return{tag:tagVon(z||{tick:0}),leute:[],zahl:{push:0,re:0,keep:0,spend:0,offen:0}}}
function blick(z){if(AUS||!z||!z.gla||!CH())return leer(z);var S=sicht(z),MK=versuch(function(){return markt(z)},null),Z={push:0,re:0,keep:0,spend:0,offen:0};S.R.forEach(function(e){Z[e.o.gr]++});
 return{tag:S.K.c.tag,leute:S.R.map(function(e){return e.o}),zahl:Z,markt:MK}}

function mann(z,id){if(AUS||!z||!z.gla||!CH())return null;var S=sicht(z),e=S.R.filter(function(x){return x.o.id===+id})[0];if(!e)return null;
 var o=e.o,m=e.m,g=z.gla.per[id].g,H=[];o.klassen=[];o.hilft=[];if(m.unb)return o;
 R3.forEach(function(r){var k=m.K[r];o.klassen.push({r:r,ist:Math.round(k.ist),pot:Math.round(k.pot),w:k.w,chance4:Math.round(prozent(mit(g,k.w),4))})});
 function gewinn(st,w){var s=stufeFuer(m.stHeute,st);return{s:s,plus:Math.round(prozent(mit(m.G,w),s)-prozent(m.G,s))}}
 if(m.eigen.w!==m.waffe){var a=m.waffe?gewinn(m.eigen.st,m.eigen.w):{s:3,plus:Math.round(prozent(mit(m.G,m.eigen.w),3)-prozent(m.G,3))};
  H.push({art:'waffe',plus:a.plus,tage:0,gold:0,risiko:0,rat:a.plus>=LOHNT&&!m.zu.waffe?1:0,w:{def:m.eigen.w,von:m.waffe,s:a.s,zu:m.zu.waffe?1:0}})}
 var and=null;R3.forEach(function(r){if(r!==m.klasse&&(!and||m.K[r].st>and.st))and=m.K[r]});
 if(and){var c=gewinn(and.st,and.w),zuK=m.zu.klasse||m.zu.waffe?1:0;H.push({art:'klasse',plus:c.plus,tage:0,gold:0,risiko:0,rat:and.st>m.eigen.st&&c.plus>=LOHNT&&!zuK?1:0,w:{klasse:and.r,def:and.w,s:c.s,zu:zuK}})}
 var R=RAT(),t=R&&R.training?versuch(function(){return R.training(g,m.klasse,10)},null):null;
 if(t&&isFinite(t.chance)){var tp=Math.round((t.chance<=1?t.chance*100:t.chance)-m.chance);H.push({art:'training',plus:tp,tage:10,gold:0,risiko:0,rat:tp>=LOHNT&&!m.zu.training?1:0,w:{bereiche:(t.bereiche||[]).slice(0,2),zu:m.zu.training?1:0}})}
 H.sort(function(x,y){return y.plus-x.plus});o.hilft=H.slice(0,4);return o}

// Für Quintus (MA) und das Bogenturnier (BS). wesen = Kennung oder {pid | id, stufe}; Tiere, Fremde, Tote und Fragezeichen → null
function eignung(z,wesen,art){if(AUS||!z||!z.gla||wesen==null||!CH())return null;var w=typeof wesen==='object'?wesen:{pid:wesen};
 if(w.tier||w.art&&w.art!=='human'||w.kind&&w.kind!=='human')return null;
 var id=w.pid!=null?w.pid:w.id,p=z.gla.per[id],A=ASS();if(!p||!p.g||p.g.dead||A&&versuch(function(){return A.unbekannt(z,+id)},0))return null;
 if(art==='gladiator'){var s=w.stufe>=1&&w.stufe<=5?w.stufe|0:3,c=Math.round(prozent(p.g,s));return{wert:c,satz:['eig.gladiator',{chance:c,s:s}]}}
 if(art==='archery'){var b=+(p.g.caps&&p.g.caps.weapons&&p.g.caps.weapons.bow)||1,f=klassenwert(p.g,'Fernkämpfer',false);return{wert:Math.round(kl((b+f)/2,0,100)),satz:['eig.archery',{bogen:Math.round(b),schuetze:Math.round(f)}]}}
 return null}

// ── Einmal je Spieltag: Trend fortschreiben, Gruppen mit Drei-Tage-Regel. Gibt 1 zurück, wenn sich eine Gruppe geändert hat ──
function tag(z){if(AUS||!z||!z.gla||!CH())return 0;var d=tagVon(z),T=feld(z);if(T&&T.t===d)return 0;
 if(!T){var alt=z.ts&&typeof z.ts==='object'?z.ts:{};T=z.ts=alt;T.v=V;T.tr={};T.gr={}}
 var K=kader(z),da={},n=0;
 K.L.forEach(function(m){var e=T.gr[m.id],u=urteil(m,K.c,e?e[0]:null),g=gilt(m,K.c,e);da[m.id]=1;
  if(m.unb)delete T.tr[m.id];else{var tr=T.tr[m.id]||(T.tr[m.id]=[]);tr.push(Math.round(m.istR*10));while(tr.length>TREND)tr.shift()}
  if(!e){T.gr[m.id]=[u.gr,d,'',0,m.merk];n++;return}
  if(g.gr!==e[0]){T.gr[m.id]=[g.gr,d,'',0,m.merk];n++;return}      // gilt sofort
  e[4]=m.merk;
  if(u.gr===e[0]){e[2]='';e[3]=0}
  else if(e[2]===u.gr){if(e[3]<RUHE)e[3]++;if(e[3]>=RUHE&&d-e[1]>=HALT){T.gr[m.id]=[u.gr,d,'',0,m.merk];n++}}      // drei Tage hintereinander und frühestens zehn Tage nach dem letzten Wechsel
  else{e[2]=u.gr;e[3]=1}});
 for(var k in T.gr)if(!da[k]){delete T.gr[k];n++}
 for(k in T.tr)if(!da[k])delete T.tr[k];
 T.t=d;return n?1:0}

// ── TS7: Bedarf, Blick am Markt, Trefferliste ──
function bedarf(z){var R=AUS7?null:MR(),S=z.ma&&z.ma.saison,d=tagVon(z),w=null,su=function(o){var n=0,k;for(k in o||{})n+=+o[k]||0;return n};
 if(S&&S.erw&&S.bis>=d)w={verlust:Math.max(0,su(S.erw)-su(S.tote))};return R?R.bedarf(z,null,w):null}
// Die feste Schnittstelle AT3SCOUTRAT.blickMarkt, gefragt mit genau dem, was beim Neuladen gleich bleibt
function wort(z,g,d){var R=MR(),e=R&&R.blickMarkt({seed:z.seed,tick:d*TAG,gla:{lot:[{g:{potential:g.potential,appearance:{faceSeed:g.name+'|'+g.age}}}]}},0);return e?e.wort:'hard'}
function treffer(z){var M=z.ts&&Array.isArray(z.ts.markt)?z.ts.markt:[],r=0,n=0;M.forEach(function(e){if(e[3]!=null){n++;r+=e[3]}});return[r,n,M.length-n,M.length>=MAXM?1:0]}
function markt(z){var a=z.gla,b=bedarf(z),d=tagVon(z);if(!b)return null;
 return{tag:a.tag,heute:d,platz:a.platz?1:0,linie:null,still:z.tb&&Array.isArray(z.tb.t)&&z.tb.t.some(function(e){return e&&e.t===d})?1:0,b:b,
  kand:a.tag===d&&Array.isArray(a.lot)?a.lot.slice(0,LOT).map(function(r){return r&&r.g?{wort:wort(z,r.g,d)}:null}):[],treffer:treffer(z)}}
function merke(z){if(AUS7||!z||!z.gla||!z.ts||!MR())return;var a=z.gla,T=z.ts,A=ASS(),M=Array.isArray(T.markt)?T.markt:[],alt=JSON.stringify(M);
 (a.meld||[]).forEach(function(m){if(!m||m.ok!==1||!m.id||m.tick<z.tick-100||m.q!=null||m.rk||m.bm||m.med||m.arena||!a.per[m.id]||M.some(function(e){return e[0]===m.id}))return;      // nur glaKauf meldet so
  var w=wort(z,a.per[m.id].g,Math.floor(m.tick/TAG));if(w!=='hard')M.push([m.id,Math.floor(m.tick/TAG),w==='good'?'g':'n',null])});
 M=M.filter(function(e){return e[3]!=null||a.per[e[0]]&&!a.per[e[0]].g.dead});      // wer vor der Prüfung stirbt, zählt nicht
 M.forEach(function(e){if(e[3]!=null||A&&A.unbekannt(z,e[0]))return;var g=a.per[e[0]].g,p=Math.max.apply(null,R3.map(function(r){return klassenwert(g,r,true)}));e[3]=(e[2]==='g'?p>=STAR:p<MITTE)?1:0});
 while(M.length>MAXM)M.shift();if(M.length?JSON.stringify(M)!==alt:T.markt)if(M.length)T.markt=M;else delete T.markt}

// ── Meldung, Fingerabdruck, Spielstand ──
// Meldung für at3:scout aus dem gemerkten Stand (nur Zählen): Zahlen je Gruppe, Kette, bedarf = so viele Neue braucht die Schule, markt = Trefferliste, sobald es eine gibt (TS7). schluessel ändert sich nur, wenn sich daran etwas ändert
function meld(z){var T=!AUS&&z&&z.gla&&feld(z),Z={push:0,re:0,keep:0,spend:0,offen:0},k;if(!T)return null;for(k in T.gr)if(Z[T.gr[k][0]]!=null)Z[T.gr[k][0]]++;
 var b=versuch(function(){return bedarf(z)},null),o={tag:T.t,zahl:Z,bedarf:b?b.neu:0,kette:T.kette?{pid:T.kette.pid,schritt:T.kette.schritt,warte:T.kette.warte}:null};if(T.markt&&!AUS7)o.markt=treffer(z);return o}
function schluessel(z){var m=meld(z);return m?JSON.stringify([m.zahl,m.bedarf,m.kette,m.markt]):''}
function abdruck(T,f){if(AUS||!T||!T.gr)return;var s=JSON.stringify(T.markt?[T.t,T.gr,T.tr,T.markt]:[T.t,T.gr,T.tr]),h=7;for(var i=0;i<s.length;i++)h=Math.imul(h,31)+s.charCodeAt(i)|0;f(-2171);f(h);f(s.length)}
function stand(T){if(!T||typeof T!=='object')return undefined;var s=JSON.stringify(T);if(s.length>MAXB){var K=JSON.parse(s);K.tr={};s=JSON.stringify(K);if(s.length>MAXB)return undefined;return K}return JSON.parse(s)}
function ganz(x){return typeof x==='number'&&x===Math.floor(x)&&x>=-1e9&&x<=1e9}
function ausStand(d,z){if(AUS)return d;try{if(!d||typeof d!=='object'||Array.isArray(d)||d.v!==V||JSON.stringify(d).length>MAXB)return undefined;var T=JSON.parse(JSON.stringify(d)),k,e,G={},R={};
  if(!ganz(T.t))T.t=-1;
  if(T.gr&&typeof T.gr==='object')for(k in T.gr){e=T.gr[k];if(Array.isArray(e)&&ORD[e[0]]!=null&&ganz(e[1])&&(e[2]===''||ORD[e[2]]!=null)&&ganz(e[3])&&typeof e[4]==='string'&&e[4].length<=40&&+k>=1)G[k]=e.slice(0,5)}
  if(T.tr&&typeof T.tr==='object')for(k in T.tr){e=T.tr[k];if(Array.isArray(e)&&e.length<=TREND&&e.every(ganz)&&+k>=1)R[k]=e}
  if(T.markt!==undefined){T.markt=Array.isArray(T.markt)?T.markt.filter(function(e,i,L){return Array.isArray(e)&&e.length===4&&ganz(e[0])&&e[0]>=1&&ganz(e[1])&&(e[2]==='g'||e[2]==='n')&&(e[3]===null||e[3]===0||e[3]===1)&&L.findIndex(function(x){return x&&x[0]===e[0]})===i}).slice(-MAXM):[];if(!T.markt.length)delete T.markt}
  T.gr=G;T.tr=R;return T}catch(x){return undefined}}

// Nach außen wirft nichts: Mit unvollständigen Daten (Probewelten, fremde Stände) gibt es eine leere Liste und keinen Tageswechsel
function heil(f,sonst){return function(){try{return f.apply(null,arguments)}catch(e){return typeof sonst==='function'?sonst(arguments[0]):sonst}}}
var P={V:V,SPEC:SPEC,blick:heil(blick,leer),mann:heil(mann,null),eignung:heil(eignung,null),tag:heil(function(z){var n=tag(z);versuch(function(){merke(z)});return n},0),meld:meld,schluessel:schluessel,rat:heil(MR,null),abdruck:abdruck,stand:stand,ausStand:ausStand,klassenwert:klassenwert,
 ZAHLEN:{PUSH_AB:PUSH_AB,PUSH_BLEIB:PUSH_BLEIB,RE_AB:RE_AB,RE_BLEIB:RE_BLEIB,UEBER:UEBER,MIN_SPEND:MIN_SPEND,RUHE:RUHE,HALT:HALT,SUPER:SUPER,STAR:STAR,MITTE:MITTE},get AUS(){return AUS},aus:function(v){if(v!=null)AUS=!!v;return AUS}};
if(NODE)module.exports=P;else root.AT3SCOUT=P;
})(typeof self!=='undefined'?self:this);
