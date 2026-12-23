// WAS DIE DATEI TUT: Leute eines Orts aus dem Seed (AT3 Schritt N9a, Rangordnung „The Pecking Order“): Chef, Leiter und Vorarbeiter jedes Gebäudes fest nummeriert,
// die Belegschaft je Gebäude erst bei Bedarf (seitenweise je 20), gleiche Nummer = gleiche Person auf jedem Gerät, gespeichert wird eine Person erst bei Kontakt.
// Grundlage: die Gebäudeliste des Orts (stadtliste.js über ortsbild.js wahl, dieselbe Liste wie im Stadtbild), Personen wie herrscher.js (Namen je Kultur, Zug, Laster,
// Haltung zur Arena); der Chef ist genau der Vorsteher der Stadtkarte (herrscher.vorsteher). Seit N13b: wer reist (reisegruende.js), fehlt daheim, Gäste mit frage 'gaeste'. Wohnort seit N9a2 (wohnort.js, Fragen heim und haus), Anzeige in N9b, Figur und Profil in N9c.
// Nummern (fest für einen Ort, Grundgröße): 0 = Chef, danach je Gebäude (Reihenfolge der Gebäudeliste, Haushalte ausgenommen) Leiter und Vorarbeiter,
// danach die Arbeiter je Gebäude in einem zusammenhängenden Block. Eine Person entsteht nur aus Seed, Ortsnummer und Nummer, nie aus einer Liste aller Leute.
// Zahlen sind Vorschläge (Regel 11): ERWERB (Anteil der Einwohner mit Arbeit), VORARB (ein Vorarbeiter je so viele Plätze), Stand je Zweig, Vermögen und Alter je Stand.
// Kerne: Rechnung im Weltkern (Nachricht „leute“ in weltkern.js, Antwort „leute“), eingebettet ohne eigenen Kern; Abhängigkeiten und Daten erst mit der ersten Anfrage.
// Kosten: Aufbau einmal je angefragtem Ort (Gebäudeliste, höchstens einige Hundert Gebäude), höchstens MERK Orte gemerkt; eine Person wenige Mikrosekunden,
// eine Seite 20 Personen. Nichts hängt von der Weltgröße oder der Zahl der Orte ab (Regel 14). Kontakte: z.leu im Spielstand (kern.js stand/ausStand), nicht im Fingerabdruck.
// GS1 (07.12.2026): jede Person hat ein Talent p.talent (1.0-Skala potential 1–100), gewürfelt wie 1.0 bernoulliValue, aber aus dem Seed und mit Mittelwert je Stand (TALENT,
// Vorschlag Regel 11): einfache Stände meist bis 65 (1.0: „Trottel“), hohe meist darüber, Ausnahmen selten. Besucher haben es über ihre Herkunftsperson (crowdledger.js).
// Der Sklavenmarkt würfelt weiter 1:1 wie 1.0 und liest diese Werte nie. Reiner Zusatz, alle übrigen Angaben einer Person bleiben gleich. Notausschalter ?gs1=0: kein p.talent.
// LW7 (10.12.2026): 'lebenWeg' bringt dazu Abreisende, Heimkehrer und Gäste (stadtleben.js tor). LW6 (10.12.2026): Frage 'leben' (alle Bewohner eines Orts für einen Spieltag, stadtleben.js paket). LW4 (10.12.2026): Fragen 'tag' und 'tagplan' (Tagesablauf aus tagesablauf.js, erst mit der ersten Frage geladen; Notausschalter ?lw4=0).
// LW2b (13.12.2026): Fragen 'umlandOrte' und 'umland' (Nahverkehr rund um die Orte, nahverkehr.js; Notausschalter ?lw2b=0).
// MV3 (16.12.2026): jede gezeigte Person trägt ihr Gebäude (p.haus) und das Klima ihres Orts (p.biom); daraus macht stadtfigur.js figur() überall dieselbe Kleidung. Frage 'person' nennt dazu
// Ortsname und Ortspunkt (für „Show home“ vom Markt). Notausschalter ?mv3=0: beides fehlt, Porträts wie vorher.
// Notausschalter ?n9a=0: Anfrage antwortet „aus“, nichts wird geladen.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n9a=0/.test(root.location.search||''));
var GS1=!/[?&]gs1=0/.test(root.location&&root.location.search||'');   // GS1 Talent je Stand
var AUS14=/[?&]na14b=0(?![0-9])/.test(root.location&&root.location.search||'');   // NA14b Nachgerückte wohnen im Haus ihres Platzes
var MV3=!/[?&]mv3?=0\b/.test(root.location&&root.location.search||'');
function kleid(O,p){if(MV3&&p){var g=p.geb>=0?O.geb[p.geb]:null;if(g)p.haus=g.id;if(O.biom)p.biom=O.biom}return p}   // MV3
var ERWERB=0.45, VORARB=10, SEITE=20, MERK=16, MAX_KONTAKT=100000;
// Stand 1–6 (Wretches … Nobles) der Arbeiter je Hauptzweig/Unterzweig; Leiter einen Stand höher (höchstens 5), Verwaltungsleiter 5
var STAND_ZWEIG={underworld:1,'economy/land':2,'economy/food':2,'economy/entertainment':2,'economy/crafts':3,'economy/trade':3,military:2,faith:3,administration:3};
var GOLD=[[0,5],[2,30],[10,120],[50,600],[300,5000],[2000,50000]];   // je Stand 1–6
// GS1: mittleres Talent je Stand 1–6 und Zahl der Würfe (Streuung rund ±10); dieselben Zahlen und dieselbe Rechnung in stadtfigur.js (Test at3-gs1 vergleicht)
var TALENT=[48,52,58,64,70,76], TWURF=24;
var ALTER={arbeiter:[14,60],vorarbeiter:[22,62],kopf:[25,70]};
// Kontakt-Bits (für spätere Schritte): 1 angegriffen, 2 bestochen, 4 angeworben, 8 wichtig für die Geschichte
var KONTAKT={angegriffen:1,bestochen:2,angeworben:4,geschichte:8};
function H(){return root.AT3HERRSCHER||(typeof module!=='undefined'&&module.exports?require('./herrscher.js'):null)}
function SOM(){return root.AT3SOLDATEN||(typeof module!=='undefined'&&module.exports?require('./soldaten.js'):null)}   // N13c: Soldaten fehlen daheim
function RGM(){return root.AT3REISEGRUND||(typeof module!=='undefined'&&module.exports?require('./reisegruende.js'):null)}   // N13b
function HKW(){if(root.AT3HERKUNFT)return root.AT3HERKUNFT;if(typeof module!=='undefined'&&module.exports)return require('./herkunft.js');if(typeof root.importScripts==='function'){try{root.importScripts('herkunft.js'+(root.location&&root.location.search||''))}catch(x){return null}return root.AT3HERKUNFT}return null}   // N9c2
function MRM(){return root.AT3MARKTREISE||(typeof module!=='undefined'&&module.exports?require('./marktreise.js'):null)}   // MV1
function WOM(){return root.AT3WOHNORT||(typeof module!=='undefined'&&module.exports?require('./wohnort.js'):null)}   // N9a2
function DWM(){if(root.AT3DWI)return root.AT3DWI;if(typeof module!=='undefined'&&module.exports)return require('./dealwithit.js');if(typeof root.importScripts==='function'){try{root.importScripts('dealwithit.js'+(root.location&&root.location.search||''))}catch(x){return null}return root.AT3DWI}return null}   // N10a2
function RLM(){if(root.AT3REICHSLEUTE)return root.AT3REICHSLEUTE.AUS?null:root.AT3REICHSLEUTE;if(typeof module!=='undefined'&&module.exports){var m=require('./reichsleute.js');return m.AUS?null:m}
 if(typeof root.importScripts==='function'){try{root.importScripts('reichsleute.js'+(root.location&&root.location.search||''))}catch(x){return null}return root.AT3REICHSLEUTE&&!root.AT3REICHSLEUTE.AUS?root.AT3REICHSLEUTE:null}return null}   // N9d
function SLBM(){if(root.AT3STADTLEBEN)return root.AT3STADTLEBEN;if(typeof module!=='undefined'&&module.exports)return require('./stadtleben.js');if(typeof root.importScripts==='function'){try{root.importScripts('stadtleben.js'+(root.location&&root.location.search||''))}catch(x){return null}return root.AT3STADTLEBEN||null}return null}   // LW6
function NVM(){if(root.AT3NAHVERKEHR)return root.AT3NAHVERKEHR;if(typeof module!=='undefined'&&module.exports)return require('./nahverkehr.js');if(typeof root.importScripts==='function'){try{root.importScripts('nahverkehr.js'+(root.location&&root.location.search||''))}catch(x){return null}return root.AT3NAHVERKEHR||null}return null}   // LW2b
function TAM(){if(root.AT3TAGESABLAUF)return root.AT3TAGESABLAUF;if(typeof module!=='undefined'&&module.exports)return require('./tagesablauf.js');if(typeof root.importScripts==='function'){try{root.importScripts('tagesablauf.js'+(root.location&&root.location.search||''))}catch(x){return null}return root.AT3TAGESABLAUF||null}return null}   // LW4
function HR(){return root.AT3HERRSCHAFT||(typeof module!=='undefined'&&module.exports?require('./herrschaften.js'):null)}
// 32-Bit-Mischung wie herrscher.js (gleiche Zahl auf jedem Gerät)
function mix(a){a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);return(a^a>>>16)>>>0}
function ortSeed(seed,k){return mix((seed>>>0)^mix(Math.imul(k+1,0x9e3779b1)^0x5eed1e75))}
function zz(s,n,k){return mix(s^mix(Math.imul(n,0x85ebca77)+Math.imul(k+1,0xc2b2ae3d)))}
function talentAus(z,stand){var m=TALENT[Math.max(1,Math.min(6,stand|0))-1],g=Math.round(256*(m-1)/99),n=0,i,h;
 for(i=0;i<TWURF;i+=4){h=z(40+i);n+=((h&255)<g)+((h>>>8&255)<g)+((h>>>16&255)<g)+((h>>>24)<g)}
 return Math.max(1,Math.min(100,Math.round(1+99*n/TWURF)+z(39)%5-2))}
function rund(g){var s=g<100?1:g<1000?5:g<10000?50:500;return Math.round(g/s)*s}
function standVon(zweig){var u=zweig.split('/').slice(0,2).join('/'),h=zweig.split('/')[0];return STAND_ZWEIG[u]||STAND_ZWEIG[h]||2}

// Aufbau eines Orts. L = Gebäudeliste (stadtliste.liste/ausBilanz), G = Gebäude nach Kennung (stadtliste.daten().G), o = {seed, k, kultur, einw, chef (herrscher.vorsteher, wahlweise)}
function aufbau(o,L,G){var seed=o.seed>>>0,k=o.k|0,geb=[],i,j,sw=0;
 L.gebaeude.forEach(function(e){if(e.haupt==='households')return;var x=G[e.id]||{},w=0;(x.arbeit||[]).forEach(function(a){w+=a.n|0});if(w<1)w=1;var t=x.arbeit&&x.arbeit[0]?x.arbeit[0].t:'';
  for(var q=0;q<e.n;q++){geb.push({nr:geb.length,id:e.id,i:q,zweig:e.zweig,lage:e.lage,t:t,w:w,plaetze:0,vor:0,kopf:0,f0:0,ab:0,arb:0});sw+=w}});
 // Plätze: ERWERB der Einwohner ohne Chef und Leiter, nach Gewicht (Arbeitsplätze in gebaeude.json) verteilt, Rest nach größtem Bruchteil (gleichauf: Liste)
 var W=Math.max(0,Math.round(o.einw*ERWERB)-1-geb.length),rest=W,fr=[];
 for(i=0;i<geb.length;i++){var e=W*geb[i].w/sw,f=Math.floor(e);geb[i].plaetze=f;rest-=f;fr.push([e-f,i])}
 fr.sort(function(a,b){return b[0]-a[0]||a[1]-b[1]});for(i=0;i<rest&&i<fr.length;i++)geb[fr[i][1]].plaetze++;
 // Nummern: 0 Chef, je Gebäude Leiter + Vorarbeiter, dann Arbeiterblöcke
 var nf=1,fG=[-1],fR=[0];
 for(i=0;i<geb.length;i++){var g=geb[i];g.vor=Math.floor(g.plaetze/VORARB);g.arb=g.plaetze-g.vor;g.kopf=nf;fG.push(i);fR.push(1);nf++;g.f0=nf;for(j=0;j<g.vor;j++){fG.push(i);fR.push(2);nf++}}
 var n=nf,ab=new Int32Array(geb.length);for(i=0;i<geb.length;i++){geb[i].ab=n;ab[i]=n;n+=geb[i].arb}
 var sitz=-1;['royal-palace','governor','senate','forum','beggar-guild'].some(function(id){for(var q=0;q<geb.length;q++)if(geb[q].id===id){sitz=q;return true}return false});
 return{seed:seed,ps:ortSeed(seed,k),k:k,kultur:Math.max(1,Math.min(24,o.kultur|0||1)),g:L.g,einw:o.einw|0,chef:o.chef||null,geb:geb,nf:nf,n:n,fG:Int32Array.from(fG),fR:Int8Array.from(fR),ab:ab,sitz:sitz,wohnen:L.wohnen||[],hausLos:(L.gebaeude.filter(function(e){return e.haupt==='households'})[0]||{}).id||null}}

// Gebäude eines Arbeiters (Nummer ≥ nf): Suche in den Blockanfängen
function gebVon(O,nr){var a=0,b=O.ab.length-1;while(a<b){var m=(a+b+1)>>1;if(O.ab[m]<=nr)a=m;else b=m-1}return a}
// Person Nummer nr (0 … n−1) oder null. M = Kontaktspeicher (z.leu, wahlweise)
function person(O,nr,M){nr=nr|0;if(nr<0||nr>=O.n)return null;var p;
 if(nr===0){var c=O.chef;if(c){p={};for(var x in c)p[x]=c[x]}else p=gen(O,0,'chef',O.g>=5?5:4,ALTER.kopf);
  p.nr=0;p.rolle='chef';p.geb=O.sitz;p.stand=O.g>=5?5:4;p.t='govern';if(GS1)p.talent=talentAus(function(q){return zz(O.ps,0,q)},p.stand)}
 else{var gi,r;if(nr<O.nf){gi=O.fG[nr];r=O.fR[nr]===1?'kopf':'vorarbeiter'}else{gi=gebVon(O,nr);r='arbeiter'}
  var g=O.geb[gi],st=standVon(g.zweig);if(r!=='arbeiter')st=g.zweig.indexOf('administration')===0&&r==='kopf'?5:Math.min(5,st+1);
  p=gen(O,nr,r,st,ALTER[r]);p.geb=gi;p.t=g.t}
 p.k=O.k;var m=M&&hole(M,O.k,nr);if(m)p.kontakt=m.was;return p}
function gen(O,nr,rolle,stand,A){var s=O.ps,r=function(q){return zz(s,nr,q)},HE=H(),c=O.kultur;
 var lo=GOLD[stand-1][0],hi=GOLD[stand-1][1],f=(r(6)%1000)/1000,gold=rund(lo+(hi-lo)*f*f*(0.6+0.2*HE.GIER[c-1]));
 var sp=[-2,-1,-1,0,0,0,0,1,1,2][r(5)%10];
 var p={nr:nr,rolle:rolle,kultur:c,vor:r(1)%8,fam:r(2)%6,alter:A[0]+r(3)%(A[1]-A[0]+1),zug:r(4)%HE.ZUEGE,laster:r(7)%HE.LASTER,arena:Math.max(1,Math.min(5,HE.ARENA[c-1]+sp)),gold:gold,stand:stand};if(GS1)p.talent=talentAus(r,stand);return p}
// Neueingestellter (Nummer ab dealwithit.js ERS0) auf Platz s: eigene Person, Rolle, Gebäude und Stand des Platzes (N10b2b2; NA14b auch für nachtziel.js)
function neuling(O,nr,s,M){var b=s!=null?person(O,s,M):null;if(!b)return null;
 var q=gen(O,nr,b.rolle,b.stand,ALTER[b.rolle==='chef'?'kopf':b.rolle]);q.rolle=b.rolle;q.geb=b.geb;q.t=b.t;q.k=O.k;var m=M&&hole(M,O.k,nr);if(m)q.kontakt=m.was;return q}
function name(p){return H().name(p)}
// Gebäude gi mit Leiter, Vorarbeitern und Zahl der Arbeiter (ohne die Arbeiter selbst)
function gebaeude(O,gi,M){var g=O.geb[gi];if(!g)return null;var V=[];for(var j=0;j<g.vor;j++)V.push(person(O,g.f0+j,M));
 return{nr:gi,id:g.id,i:g.i,zweig:g.zweig,lage:g.lage,t:g.t,plaetze:g.plaetze,kopf:person(O,g.kopf,M),vorarbeiter:V,arbeiter:g.arb,seiten:Math.ceil(g.arb/SEITE)}}
// Seite s (ab 0) der Arbeiter von Gebäude gi: höchstens SEITE Personen
function seite(O,gi,s,M){var g=O.geb[gi];if(!g||s<0)return[];var L=[],a=s*SEITE;for(var j=a;j<g.arb&&j<a+SEITE;j++)L.push(person(O,g.ab+j,M));return L}
// Überblick: Chef, Zahlen, alle Gebäude kurz (Leiter als Nummer; Leiter-Personen nur mit mitKopf)
function ueberblick(O,M,mitKopf){return{k:O.k,g:O.g,einw:O.einw,leute:O.n,funktion:O.nf,arbeiter:O.n-O.nf,chef:person(O,0,M),
 geb:O.geb.map(function(g){var e={nr:g.nr,id:g.id,i:g.i,zweig:g.zweig,plaetze:g.plaetze,kopf:g.kopf};if(mitKopf)e.kopfP=person(O,g.kopf,M);return e})}}

// ── Kontakt: gespeichert wird eine Person erst, wenn der Spieler etwas mit ihr getan hat ──
function neuSpeicher(){return{m:new Map()}}
function schl(k,nr){return k*4194304+nr}
function hole(M,k,nr){return M&&M.m.get(schl(k,nr))||null}
function merke(z,k,nr,was,tick){if(!z.leu)z.leu=neuSpeicher();var M=z.leu,s=schl(k,nr),e=M.m.get(s);
 if(!e){if(M.m.size>=MAX_KONTAKT)return false;e={k:k,nr:nr,seit:tick|0,was:0};M.m.set(s,e)}e.was|=was|0;return true}
function stand(M){var L=[];M.m.forEach(function(e){L.push([e.k,e.nr,e.seit,e.was])});L.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});return{format:1,k:L}}
function ausStand(d){if(!d||d.format!==1||!Array.isArray(d.k)||d.k.length>MAX_KONTAKT)return null;var M=neuSpeicher();
 for(var i=0;i<d.k.length;i++){var e=d.k[i];if(!Array.isArray(e)||e.length!==4||!e.every(function(v){return v===(v|0)&&v>=0})||e[1]>=4194304)return null;M.m.set(schl(e[0],e[1]),{k:e[0],nr:e[1],seit:e[2],was:e[3]})}return M}

// ── Im Weltkern: Daten und Abhängigkeiten erst mit der ersten Anfrage ──
var DATEN=null, LADEN=null, CACHE=new Map();
function setzeDaten(D){DATEN=D;LADEN=Promise.resolve(D)}
function bereit(){if(LADEN)return LADEN;var s=root,q=s.location&&s.location.search||'',L=[];
 [['orte.js','AT3ORTE'],['ortsnamen.js','AT3ORTSNAMEN'],['stadtliste.js','AT3_STADTLISTE'],['ortsbild.js','AT3ORTSBILD'],['herrschaften.js','AT3HERRSCHAFT'],['herrscher.js','AT3HERRSCHER'],['wohnort.js','AT3WOHNORT']].forEach(function(d){if(!s[d[1]])L.push(d[0]+q)});
 if(L.length)s.importScripts.apply(s,L);
 var json=function(f){return s.fetch('daten/'+f+'.json'+q).then(function(r){if(!r.ok)throw new Error(f+' '+r.status);return r.json()})};
 LADEN=Promise.all(['gebaeude','rezepte','kulturen','religionen'].map(json)).then(function(r){var O=s.AT3ORTE,SL=s.AT3_STADTLISTE;
  DATEN={O:O,DD:O.daten(r[0],r[1],r[2]),SL:SL,SLD:SL.daten(r[0]),REL:r[3].religionen,KK:r[2].kulturkreise,OB:s.AT3ORTSBILD,ON:s.AT3ORTSNAMEN};return DATEN});
 LADEN.catch(function(){LADEN=null});return LADEN}
// Ort k der Welt (seed, gen, A = Ansicht der Erde) mit den Daten D, gemerkt (höchstens MERK Orte)
function ortVon(seed,gen,A,k,D){var key=gen+':'+(seed>>>0)+':'+k,O=CACHE.get(key);if(O){CACHE.delete(key);CACHE.set(key,O);return O}
 if(!A||!A.orte||k<0||k>=A.kopf[0])return null;
 var w=D.OB.wahl(seed,A,k,D,D.ON),r=w.roh,u=A.hs&&A.hs.ort?A.hs.ort[k]:0,chef=null;
 if(u&&HR()&&H()&&!H().AUS){var e=HR().einheit(A.hs,A.vk,u-1);chef=H().vorsteher(seed,k,A.orte[k]>>>24,e)}
 O=aufbau({seed:seed,k:k,kultur:r.kultur,einw:w.bilanz.einwohner,chef:chef},w.opt.liste,D.SLD.G);O.name=w.name;O.biom=w.opt.biom||'';   // N9c2: Biom für die Herkunftsgeschichte
 CACHE.set(key,O);if(CACHE.size>MERK)CACHE.delete(CACHE.keys().next().value);return O}
// Anfrage d = {art:'leute', id, k, frage: 'ort' | 'geb' | 'seite' | 'person', geb, seite, nr}. Antwort {art:'leute', id, frage, k, ms, …} (Promise)
function anfrage(z,d){var a={art:'leute',id:d.id,frage:d.frage,k:d.k};
 if(AUS){a.fehler='aus';return Promise.resolve(a)}
 if(!z||!z.wg||!z.wg.ans){a.fehler='keine Welt';return Promise.resolve(a)}
 return bereit().then(function(D){var t=Date.now(),w=z.wg,HKM=d.frage==='herkunft'?HKW():null;if(HKM&&!HKM.AUS){d.k=HKM.kVon(w.ans,d.zelle|0);a.k=d.k}   // N9c2: Herkunft eines Gladiators (Erdzelle → Ort)
  // N9d: Herrschaft über mehrere Orte (reichsleute.js): Herrscher, Hof, Äste zu Vasallen und Orten
  if(d.frage==='reich'||d.frage==='ortreich'){var RL=RLM();if(!RL){a.fehler='aus';return a}var r=RL.reich(w.seed>>>0,w.ans,d,D.ON);if(r.fehler)a.fehler=r.fehler;else a.reich=r;a.ms=Date.now()-t;return a}
  if(d.frage==='umlandOrte'){var NVO=NVM();if(!NVO||NVO.AUS){a.fehler='aus';return a}a.orte=NVO.orte(z,d);a.ms=Date.now()-t;return a}   // LW2b: Orte, deren Umland den Ausschnitt berührt (nahverkehr.js)
  var O=ortVon(w.seed>>>0,w.gen,w.ans,d.k|0,D),M=z.leu||null;
  if(!O){a.fehler='kein Ort';return a}
  // N13b: Reisende fehlen daheim (p.reise: Grund, zu 'bald'|'weg'|'gast'|'heim', von, nach), Gäste aus anderen Orten tauchen hier auf (frage 'gaeste')
  var DW=d.dwi?DWM():null,RG=z.rei?RGM():null,AB=RG?RG.abwesend(z,O):null,SOA=z.rei&&z.rei.so&&AB&&SOM()?SOM().abwesend(z,O,AB):null,WO=WOM(),an=function(p){var r=p&&AB&&AB.get(p.nr);if(r)p.reise={grund:r.grund,zu:r.zu,von:r.von,nach:r.nach,heim:r.heim};
   if(p&&WO&&!WO.AUS&&p.k===O.k){var hs=sitz(p.nr),h=hs<O.n?WO.heim(O,P,hs):null;if(h)p.wohn=h}if(p&&p.k===O.k)kleid(O,p);if(p&&DW&&z.dwi)DW.an(z,p.k,p);if(p&&z.mr&&MRM())MRM().an(z,p);return p};   // MV1: was er am Markt des Ludus gekauft hat
  // N10b2b2: Nachfolger an Stelle des Toten (dealwithit.js nachruecken). wer(nr): Person auch für Neueingestellte (Nummer ab ERS0, Rolle und Gebäude ihres Platzes);
  // statt(p): Platz p.nr zeigt den heutigen Inhaber mit Rolle, Gebäude und Stand des Platzes, dazu p.statt {tag, art, vor (Name des Vorgängers), vtot}. sa = statt + an.
  var NF=DW&&!DW.AUS&&z.dwi&&DW.inhaber&&!/[?&]n10b2b2=0/.test(root.location&&root.location.search||'')?DW:null,wer=function(nr){return nr<O.n?person(O,nr,M):neuling(O,nr,NF?NF.ersatzPlatz(z,O.k,nr):null,M)},
   // NA14b: Wer nachgerückt ist, wohnt im Haus seines Platzes. Tote und Verdrängte behalten ihr altes Haus. Notausschalter ?na14b=0
   SI=null,sitz=function(nr){if(!NF||AUS14)return nr;if(!SI){SI=new Map();var o=z.dwi.o[String(O.k)],nf=o&&o.nf||{};for(var s in nf)SI.set(nf[s][0],+s)}var q=SI.get(nr);return q==null?nr:q},
   statt=function(p){if(!NF||!p||p.k!==O.k)return p;var r=NF.inhaber(z,O.k,p.nr);if(!r)return p;var q=wer(r[0]);if(!q)return p;var v=wer(r[2]),ro=p.rolle,gb=p.geb,tt=p.t,st=p.stand,x;
    for(x in p)delete p[x];for(x in q)p[x]=q[x];p.rolle=ro;p.geb=gb;p.t=tt;p.stand=st;p.statt={tag:r[1],art:r[3],vor:v?name(v):'?',vtot:NF.istTot(z,O.k,r[2])};return p},
   sa=function(p){return an(statt(p))};   // N9a2: Wohnort jeder gezeigten Person (wenige Mikrosekunden)
  if(d.frage==='ort'){a.ort=ueberblick(O,M,!!d.mitKopf);sa(a.ort.chef);if(a.ort.geb)a.ort.geb.forEach(function(e){sa(e.kopfP)});if(DW&&!DW.AUS)a.ort.dwi=DW.fuerOrt(z,O.k);if(RG){a.ort.reise=RG.zahlen(z,O.k);a.ort.weg=0;AB.forEach(function(r){if(r.zu!=='bald')a.ort.weg++})}}
  else if(d.frage==='geb'){a.geb=gebaeude(O,d.geb|0,M);if(a.geb){sa(a.geb.kopf);a.geb.vorarbeiter.forEach(sa)}}
  else if(d.frage==='seite'){a.geb=d.geb|0;a.seite=d.seite|0;a.leute=seite(O,d.geb|0,d.seite|0,M).map(sa)}
  else if(d.frage==='person'){var pn=d.nr|0,ps=NF?NF.platz(z,O.k,pn):pn;a.person=ps==null?an(wer(pn)):ps!==pn?sa(person(O,ps,M)):sa(person(O,pn,M));
   if(MV3){a.ortName=O.name;var WGm=root.AT3WG;if(WGm&&WGm.ortPunkt){var zl=w.ans.orte[O.k]&0xffffff,pp=WGm.ortPunkt(w.seed>>>0,w.ans,zl%WGm.GW,(zl/WGm.GW)|0);a.punkt=[pp[0],pp[1]]}}}   // MV3  N10b2b2: Tote mit „Dead since“, Nachgerückte auf ihrem neuen Platz
  else if(d.frage==='ziel'){var ze=null;if(AB&&d.platz!=null)AB.forEach(function(r){if(r.platz===(d.platz|0))ze=r});a.person=ze?sa(person(O,ze.nr,M)):null;a.ort={einw:O.einw|0,n:O.n|0,dwi:DW&&!DW.AUS?DW.fuerOrt(z,O.k):null}}   // N10b2b1: Ziel auf der Weltkarte (Karawane: Reisender auf Platz platz; Außenposten: nur Stand von Deal with it)
  else if(d.frage==='gaeste'){var GL=RG?RG.gaeste(z,O.k):[],s0=(d.seite|0)*SEITE;a.zahl=GL.length;a.seite=d.seite|0;a.gaeste=[];
   for(var q=s0;q<GL.length&&q<s0+SEITE;q++){var e=GL[q],HO=ortVon(w.seed>>>0,w.gen,w.ans,e.heim,D);if(!HO)continue;var hp=person(HO,RG.person(HO,e.gi,e.los),M);
    hp.reise={grund:e.grund,zu:e.zu,von:e.von,nach:e.nach,heim:e.heim};hp.heimName=HO.name;kleid(HO,hp);a.gaeste.push(hp)}}
  else if(d.frage==='heim'){a.nr=d.nr|0;a.wohn=WO&&!WO.AUS?WO.heim(O,P,sitz(d.nr|0)):null}
  // N9a2: Bewohner eines Wohnhauses hid. Aus dem Plan (hid, m, M: Planhaus m von M) oder aus der Liste (id, q); seitenweise je SEITE
  else if(d.frage==='haus'){if(!WO||WO.AUS){a.fehler='aus';return a}var ar=WO.arten(O,P),art=ar.filter(function(x){return x.haus===d.hid})[0];
   if(!art){a.haus={id:d.hid,leer:true,qs:[],zahl:0,leute:[]};a.ms=Date.now()-t;return a}
   var qs=d.M!=null?WO.listeVonPlan(d.m|0,d.M|0,art.n):[d.q|0].filter(function(q){return q>=0&&q<art.n}),nrs=[];qs.forEach(function(q){var b=WO.bewohner(O,P,d.hid,q);if(b)nrs=nrs.concat(b.nr)});
   var s1=Math.max(0,d.seite|0),L1=[];for(var q1=s1*SEITE;q1<nrs.length&&q1<s1*SEITE+SEITE;q1++)L1.push((AUS14?an:sa)(person(O,nrs[q1],M)));
   a.haus={id:d.hid,qs:qs,n:art.n,je:art.je,stand:art.stand,zahl:nrs.length,seite:s1,seiten:Math.max(1,Math.ceil(nrs.length/SEITE)),leute:L1}}
  else if(d.frage==='herkunft'){if(!HKM||HKM.AUS){a.fehler='aus';return a}a.her=HKM.weltkern(z,O,P,WO,d,root.AT3WG)}   // N9c2: früheres Wohnhaus, Arbeitsplatz, Geschichte
  // LW4: Tagesablauf (tagesablauf.js): 'tag' = wo ist Person nr (oder Gast d.gast) zum Tick d.tick (sonst Weltuhr), 'tagplan' = ganzer Tag
  else if(d.frage==='tag'||d.frage==='tagplan'){var TA=TAM();if(!TA||TA.AUS){a.fehler='aus';return a}return TA.bereit().then(function(TD){var tk=d.tick!=null?+d.tick:(z.tick|0),tg=Math.floor(tk/TA.TAG);
    if(d.gast!=null){var e=(RG?RG.gaeste(z,O.k):[])[d.gast|0];if(!e){a.fehler='kein Gast';return a}a.tag=d.frage==='tag'?TA.gastort(TD,O,e,tk):TA.gastTag(TD,O,e,tg)}
    else{var p=sa(person(O,d.nr|0,M));if(!p){a.fehler='keine Person';return a}var c={L:P,WO:WO,p:p,wohn:p.wohn||null};a.person=p;a.tag=d.frage==='tag'?TA.tagesort(TD,O,d.nr|0,tk,c):TA.tag(TD,O,d.nr|0,tg,c)}
    a.ms=Date.now()-t;return a})}
  // LW6: alle Bewohner des Orts für einen Spieltag auf einmal (Tagespläne kompakt, Stand, Haltung, Gang, wer verreist ist), stadtleben.js paket; Notausschalter ?lw6=0
  else if(d.frage==='leben'){var TA6=TAM(),SLB=SLBM();if(!TA6||TA6.AUS||!SLB||SLB.AUS){a.fehler='aus';return a}return TA6.bereit().then(function(TD){a.leben=SLB.paket({TA:TA6,TD:TD,O:O,L:P,WO:WO,tag:d.tag|0,von:d.von|0,bis:d.bis==null?null:d.bis|0,wer:function(nr){return an(person(O,nr,M))}});a.ms=Date.now()-t;return a})}
  else if(d.frage==='umland'){var TA2=TAM(),NV2=NVM();if(!TA2||TA2.AUS||!NV2||NV2.AUS){a.fehler='aus';return a}return TA2.bereit().then(function(TD){a.umland=NV2.paket({z:z,TA:TA2,TD:TD,O:O,L:P,WO:WO,tag:d.tag|0,von:d.von|0,bis:d.bis==null?null:d.bis|0,eilig:!!d.eilig,wer:function(nr){return an(person(O,nr,M))}});a.ms=Date.now()-t;return a})}   // LW2b: Nahverkehr eines Orts für einen Spieltag (nahverkehr.js paket), ?lw2b=0 aus
  else if(d.frage==='lebenWeg'){var SLI1=root.AT3STRASSENLINIE;if(SLI1&&SLI1.tore){if(d.tore)SLI1.tore(d.k|0,d.tore);a.lw1b=SLI1.toreZahl(d.k|0)}var SLW=SLBM();      // LW1b: Tore der offenen Stadt für die Reisenden auf der Karte
   if(!SLW||SLW.AUS){a.fehler='aus';return a}a.fehlt=SLW.abwesend(O,AB);      // LW6: nur wer gerade verreist ist
   var TA7=!SLW.AUS7&&RG?TAM():null;if(TA7&&!TA7.AUS)return TA7.bereit().then(function(TD){      // LW7: wer abreist, heimkommt, zu Gast ist oder gleich ankommt (stadtleben.js tor)
    a.tor=SLW.tor({z:z,O:O,AB:AB,RG:RG,RS:root.AT3REISEN||null,TA:TA7,TD:TD,ortVon:function(h){return ortVon(w.seed>>>0,w.gen,w.ans,h,D)},person:function(HO,nr){return person(HO,nr,M)}});a.ms=Date.now()-t;return a})}
  else a.fehler='unbekannte Frage';
  a.ms=Date.now()-t;return a},function(e){a.fehler=String(e&&e.message||e);return a})}

var P={AUS:AUS,GS1:GS1,TALENT:TALENT,talentAus:talentAus,ERWERB:ERWERB,VORARB:VORARB,SEITE:SEITE,MERK:MERK,GOLD:GOLD,ALTER:ALTER,STAND_ZWEIG:STAND_ZWEIG,KONTAKT:KONTAKT,
 ortSeed:ortSeed,aufbau:aufbau,person:person,neuling:neuling,name:name,gebaeude:gebaeude,seite:seite,ueberblick:ueberblick,
 standVon:standVon,merke:merke,hole:hole,stand:stand,ausStand:ausStand,setzeDaten:setzeDaten,bereit:bereit,ortVon:ortVon,anfrage:anfrage,_cache:CACHE};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3LEUTE=P;
})(typeof self!=='undefined'?self:this);
