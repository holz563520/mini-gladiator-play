// WAS DIE DATEI TUT: Parkbetrieb des Arena-Parks (AT3 Schritt SB1a, Blocker aus dem Spielbarkeits-Durchlauf 1): der fertige Komplettbau (komplettbau.js,
// First Loop und weitere Stufen) bekommt Gäste. Sie zahlen am Parkeingang Eintritt, stellen sich an einer fertigen Attraktion an (Vorstellungen in festen
// Abständen, Plätze je Vorstellung, Schlange mit Obergrenze), kaufen bei fertigen Buden Essen und Trinken, gehen auf die Latrine und gehen wieder. Das Gold
// kommt in die Kasse (z.bau.gold), was fehlt oder überläuft, melden die Gäste dem Parkbericht (parkbericht.js parkGast/parkMeld: Hunger, Durst, Latrine,
// Schlange, Gedränge, Langeweile), daraus macht der Baumeister wie bisher Vorschläge am Plantisch. Reine Zahlenrechnung ohne Figuren (die kommen mit SB1b).
// Ablauf: Park offen, sobald mindestens ein Gebäude des Komplettbaus fertig ist (Gebäude entstehen erst nach allen Wegen ihrer Stufe). Gäste je Spieltag = Besucher der gebauten Stufe
// (daten/masterplan.json „besucher“, hier als Tafel BESUCHER) × Anteil fertiger Attraktionen (ohne fertige Attraktion ANTEIL_OHNE %), gleichmäßig über den
// Tag. Jeder Gast bleibt DAUER Ticks; bei 15 % seines Besuchs stellt er sich an einer fertigen Attraktion an, bei 40/55/75 % prüft er Hunger, Durst und Latrine
// (Wahrscheinlichkeiten wie parkbericht.js). Eine Bude bedient höchstens KUNDEN_TAG Gäste je Spieltag, danach murrt der Überschuss.
// Zufall fest aus Seed, Gast und Zweck (FNV-1a), kein Spielstrom wird berührt. Gold wird alle ZAHLTAKT Ticks gesammelt gutgeschrieben (wenige Meldungen).
// Kerne: nur Weltkern, einmal je Sekunde (z.tick % 20), Kosten fest je anwesendem Gast (höchstens MAX_GAESTE) und je Attraktion; nie mit der Welt (Regel 14).
// Spielstand z.pbt (kern.js), Fingerabdruck über Zähler und Gäste. Notausschalter ?sb1=0 (keine Gäste, kein Gold, alles wie vorher).
// Alle Zahlen sind Vorschläge (Regel 11). Wiederverwendet: Gebäude und Fertig-Stand aus komplettbau.js, Budenarten aus einzelbau.js (GRUPPE über buden()),
// Ursachen, Schwellen und Vorschläge aus parkbericht.js, Zufall wie parkbericht.js h100, Spielstand-Muster wie parkbericht.js.
(function(root){
'use strict';
var STAND=1, TAG=12000, SEK=20, M31=2147483647, MAX_GOLD=100000000;
// Vorschläge (Regel 11)
var BESUCHER=[0,200,600,1500,3000];      // Gäste je Spieltag bei voll fertiger Stufe (wie daten/masterplan.json „besucher“)
var ANTEIL_OHNE=25;                       // % der Gäste, solange keine Attraktion fertig ist
var EINTRITT=1, ATTR_PREIS=1, ESSEN_PREIS=1, TRINKEN_PREIS=1, LATRINE_PREIS=0;
var DAUER_MIN=2400, DAUER_MAX=4800;       // Ticks im Park (120–240 s)
var SHOW=600, PLAETZE=20, FASST=24, Q_WARTE=750;   // Vorstellung alle 30 s, Plätze je Vorstellung, Schlange höchstens, Murren ab Wartezeit (wie parkbericht.js)
var P_HUNGER=35, P_DURST=45, P_LATRINE=30;
var KUNDEN_TAG=150;                       // Gäste je Bude und Spieltag (eine alle 4 s)
var MAX_GAESTE=1024, ZAHLTAKT=200, V=7;   // V = Werte je Gast: id, ab, bis, f, typ, wo, qt
var Q_=0, HU=1, DU=2, LA=3, CR=5, BO=7;
var F_ATTR=1, F_HU=2, F_DU=4, F_LA=8, F_GESEHEN=16, F_AP=32, F_VZ=64, F_X=128, F_MURR=256;      // N15e3b: F_AP schon an der Apotheke gewesen · N15e4c: F_VZ am Vice Tent
var AUS=!!(root.location&&/[?&]sb1=0/.test(root.location.search||''));
function PBR(){return root.AT3PARKBERICHT||(typeof module!=='undefined'&&module.exports?require('./parkbericht.js'):null)}
function EBU(){if(root.AT3EINZELBAU)return root.AT3EINZELBAU;if(typeof module!=='undefined'&&module.exports)return require('./einzelbau.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('einzelbau.js'+(root.location&&root.location.search||''))}catch(e){return null}}return root.AT3EINZELBAU||null}
// N12i2a: Shows im Theater (theatershow.js, erst geladen, wenn ein Theater im Park steht). Notausschalter ?n12i2=0
function THS(){if(root.AT3THEATERSHOW)return root.AT3THEATERSHOW;if(typeof module!=='undefined'&&module.exports)return require('./theatershow.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('theatershow.js'+(root.location&&root.location.search||''))}catch(e){return null}}return root.AT3THEATERSHOW||null}
// N12k2c1: Hunderennen auf dem Dog Track (rennen.js, erst geladen, wenn eine Rennbahn im Park steht). Notausschalter ?n12k2c=0
function RNN(){if(root.AT3RENNEN)return root.AT3RENNEN;if(typeof module!=='undefined'&&module.exports)return require('./rennen.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('rennen.js'+(root.location&&root.location.search||''))}catch(e){return null}}return root.AT3RENNEN||null}
function istRb(z,a){var b=z.kb&&z.kb.bauten[a];return !!b&&b.id==='racetrack'}
// N12k1c: Kampfgrube (kampfgrube-betrieb.js, erst geladen, wenn eine Kampfgrube im Park steht). Notausschalter ?n12k1c=0
function KGB(){if(root.AT3KAMPFGRUBEBETRIEB)return root.AT3KAMPFGRUBEBETRIEB;if(typeof module!=='undefined'&&module.exports)return require('./kampfgrube-betrieb.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('kampfgrube-betrieb.js'+(root.location&&root.location.search||''))}catch(e){return null}}return root.AT3KAMPFGRUBEBETRIEB||null}
// N12k5c: Hall of the Fallen (totenhalle-betrieb.js, erst geladen, wenn eine Halle im Park steht): Besuche, Kerzen gegen Kupfer, Ruhm. Notausschalter ?n12k5c=0
function TFB(){if(root.AT3TOTENHALLEBETRIEB)return root.AT3TOTENHALLEBETRIEB;if(typeof module!=='undefined'&&module.exports)return require('./totenhalle-betrieb.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('totenhalle-betrieb.js'+(root.location&&root.location.search||''))}catch(e){return null}}return root.AT3TOTENHALLEBETRIEB||null}
// N12k4c1: Arena Baths und Oil & Massage (bad-betrieb.js, erst geladen, wenn einer davon im Park steht): Verbrauch je Vorstellung, Zahlen. Notausschalter ?n12k4c=0
function BDB(){if(root.AT3BADBETRIEB)return root.AT3BADBETRIEB;if(typeof module!=='undefined'&&module.exports)return require('./bad-betrieb.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('bad-betrieb.js'+(root.location&&root.location.search||''))}catch(e){return null}}return root.AT3BADBETRIEB||null}
function istBd(z,a){var b=z.kb&&z.kb.bauten[a];return !!b&&(b.id==='arena-bath'||b.id==='massage')}
function istTf(z,a){var b=z.kb&&z.kb.bauten[a];return !!b&&b.id==='hall-of-dead'}
function istKg(z,a){var b=z.kb&&z.kb.bauten[a];return !!b&&b.id==='fighting-pit'}
function istTh(z,a){var b=z.kb&&z.kb.bauten[a];return !!b&&b.id==='park-theatre'}
// N15e3b: Apotheke (apotheke.js theke) im Weltkern, geladen wie in waren.js; ?n15e3b=0 oder ?n15e3=0: keine Theke
function APO(){if(/[?&]n15e3b?=0/.test(root.location&&root.location.search||''))return null;if(root.AT3APOTHEKE)return root.AT3APOTHEKE;if(typeof module!=='undefined'&&module.exports)return require('./apotheke.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('apotheke.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3APOTHEKE||null}
function VZM(){if(/[?&]n15e4c=0/.test(root.location&&root.location.search||''))return null;if(root.AT3VICEZELT)return root.AT3VICEZELT;if(typeof module!=='undefined'&&module.exports)return require('./vicezelt.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('vicezelt.js'+((root.location&&root.location.search)||''))}catch(e){}}return root.AT3VICEZELT||null}      // N15e4c: Vice Tent und Mutmacher
function BUD(){if(/[?&]b8=0/.test(root.location&&root.location.search||''))return null;if(root.AT3BUDEN)return root.AT3BUDEN;if(typeof module!=='undefined'&&module.exports)return require('./budenbetrieb.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('budenbetrieb.js'+(root.location&&root.location.search||''))}catch(e){return null}}return root.AT3BUDEN||null}      // B8: Buden mit Ware, Wettbude, Zulauf
// B19 Teil A: Freiwillige (freiwillige.js, erst geladen, wenn Kampfgrube oder Theater und Beer Tent oder Wine Stall im Park stehen). Notausschalter ?b19=0
function FWV(){if(/[?&]b19=0/.test(root.location&&root.location.search||''))return null;if(root.AT3FREIWILLIGE)return root.AT3FREIWILLIGE;if(typeof module!=='undefined'&&module.exports)return require('./freiwillige.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('freiwillige.js'+(root.location&&root.location.search||''))}catch(e){return null}}return root.AT3FREIWILLIGE||null}
function fwBereit(z,P){var B=z.kb.bauten;return P.attr.some(function(a){return B[a].id==='fighting-pit'||B[a].id==='park-theatre'})&&P.bud.trinken.some(function(a){return B[a].id==='stall-beer'||B[a].id==='stall-wine'})}
function GR(id){var E=EBU();return E&&E.GRUPPE?E.GRUPPE[id]||null:null}
function h100(seed,id,s){var h=2166136261,i,t=seed+':'+id+':'+s;for(i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
function nulZ(){return{gaeste:0,eintritt:0,attr:0,essen:0,trinken:0,latrine:0,gold:0}}
function neu(){return{format:STAND,n:1,acc:0,tag:-1,v:[],q:{},kd:{},heute:nulZ(),gestern:null,ges:nulZ(),offen:0,zl:0,zaehler:0}}

// Was der Park heute hat: fertige Attraktionen (Index in kb.bauten), fertige Buden je Gruppe, Stufe
function park(z){var k=z.kb,r={attr:[],bud:{essen:[],trinken:[],latrine:[]},apo:[],vz:[],mehr:[],alle:0,fertig:0,nAttr:0};if(!k||!k.stufe)return r;      // Wege einer neuen Stufe im Bau schließen den Park nicht
 k.bauten.forEach(function(b,i){r.alle++;if(b.art==='attraktion')r.nAttr++;if(!b.fertig)return;r.fertig++;
  if(b.art==='attraktion')r.attr.push(i);else{var g=GR(b.id);if(g)r.bud[g].push(i);else if(b.id==='apothecary-stall')r.apo.push(i);else if(b.id==='vice-tent')r.vz.push(i);else{var BX=BUD();if(BX&&BX.MEHR[b.id])r.mehr.push(i)}}});return r}      // N15e3b
// N12d2b3: ab Stufe 5 Gäste aus masterstufen.js (Grand Circuit 3000, je weiterer Stufe mehr; nur geladen, wenn der Park so groß ist), ohne Datei wie Stufe 4
function besN3(s){var S=root.AT3STUFEN;if(!S)try{if(typeof require==='function')S=require('./masterstufen.js');else{importScripts('masterstufen.js'+(self.location.search||''));S=root.AT3STUFEN}}catch(x){}
 return S&&!S.aus()?S.besucher(null,s):BESUCHER[4]}
function ziel(z,P){var k=z.kb;if(!P.fertig)return 0;var B=(k.stufe>4?besN3(k.stufe):BESUCHER[Math.min(4,k.stufe)])|0,BX=z.ek?BUD():null;if(BX)B=Math.floor(B*BX.zulauf(z)/100);      // B8: Zulauf aus den Orten

 return P.attr.length?Math.floor(B*P.attr.length/Math.max(1,P.nAttr)):Math.floor(B*ANTEIL_OHNE/100)}

function tagWechsel(z,t){var d=Math.floor(z.tick/TAG);if(d===t.tag)return;if(t.tag>=0)t.gestern={tag:t.tag,z:t.heute};t.tag=d;t.heute=nulZ();t.kd={};t.zaehler++}
function kasse(t,feld,preis){t.heute[feld]++;t.ges[feld]++;if(preis>0){t.heute.gold+=preis;t.ges.gold+=preis;t.offen+=preis}}
function murr(z,t,g,u){var bit=F_MURR<<u;if(g[3]&bit)return;g[3]|=bit;var P=PBR();if(P&&P.parkMeld)P.parkMeld(z,u,g[0],g[4])}
// Bude der Gruppe mit freier Kapazität heute (reihum nach Index), sonst -1
// B8: mit z nur Buden, die noch Ware haben; -2 = Platz wäre da, aber alles ausverkauft (kein Murren nach einer weiteren Bude)
function bude(t,L,z){var BX=z&&z.ek?BUD():null,leer=false;for(var i=0;i<L.length;i++){var k=L[i],n=t.kd[k]|0;if(n<KUNDEN_TAG){if(BX&&!BX.hat(z,z.kb.bauten[k].id)){leer=true;continue}if(BX)BX.nimm(z,z.kb.bauten[k].id);t.kd[k]=n+1;return k}}if(leer){BX.leer(z);return -2}return -1}

// ── Eine Sekunde (aus kern.js nach dem Komplettbau) ──
function schritt(z){if(AUS||z.tick%SEK||!z.kb||!z.kb.stufe)return;var t=z.pbt;
 var P=park(z),zl=ziel(z,P);if(!t){if(!zl)return;t=z.pbt=neu()}
 tagWechsel(z,t);var seed=z.seed>>>0,i,g,a,BX=z.ek?BUD():null;if(BX)BX.schritt(z,P,zl);      // B8
 // Ankunft: zl Gäste je Spieltag = zl je TAG/SEK Sekunden
 if(zl){t.acc+=zl;var je=TAG/SEK;while(t.acc>=je){t.acc-=je;if(t.v.length/V>=MAX_GAESTE)continue;
  var id=t.n++,hh=h100(seed,id,'d'),dauer=DAUER_MIN+hh%(DAUER_MAX-DAUER_MIN+1);
  t.v.push(id,z.tick,z.tick+dauer,0,h100(seed,id,'t')%20,-1,0);kasse(t,'gaeste',0);kasse(t,'eintritt',EINTRITT);
  var PB=PBR();if(PB&&PB.parkGast)PB.parkGast(z)}}
 else t.acc=0;
 // Vorstellungen: alle SHOW Ticks je Attraktion bis PLAETZE Gäste von vorn
 Object.keys(t.q).forEach(function(k){var Q=t.q[k];if(P.attr.indexOf(+k)<0){t.q[k]=[];return}if((((z.tick-(+k)*37)%SHOW)+SHOW)%SHOW>=SEK)return;
  var n=Math.min(PLAETZE,Q.length);for(var j=0;j<n;j++){var gi=suche(t,Q[j]);if(gi>=0){t.v[gi+3]|=F_GESEHEN;t.v[gi+5]=-1;kasse(t,'attr',ATTR_PREIS)}}t.q[k]=Q.slice(n);if(n&&istTh(z,+k)&&THS())THS().einlass(z,+k,n);if(n&&istRb(z,+k)&&RNN())RNN().einlass(z,+k,n);if(n&&istKg(z,+k)&&KGB())KGB().einlass(z,+k,n);if(n&&istTf(z,+k)&&TFB())TFB().einlass(z,+k,Q.slice(0,n));if(n&&istBd(z,+k)&&BDB())BDB().einlass(z,+k,Q.slice(0,n))});      // N12k4c1      // N12k5c      // N12i2a, N12k2c1, N12k1c
 // Gäste
 var bleib=[];for(i=0;i<t.v.length;i+=V){g=t.v.slice(i,i+V);var alter=z.tick-g[1],dauer=Math.max(1,g[2]-g[1]),p=alter*100/dauer;
  if(!(g[3]&F_ATTR)&&p>=15){g[3]|=F_ATTR;
   if(P.attr.length){a=P.attr[h100(seed,g[0],'a')%P.attr.length];var Q=t.q[a]||(t.q[a]=[]);
    if(Q.length>=FASST)murr(z,t,g,CR);else{Q.push(g[0]);g[5]=a;g[6]=z.tick}}}
  if(g[5]>=0&&P.attr.indexOf(g[5])<0)g[5]=-1;      // Attraktion weg (versetzt, abgerissen)
  if(g[5]>=0&&z.tick-g[6]>=Q_WARTE)murr(z,t,g,Q_);
  if(!(g[3]&F_HU)&&p>=40){g[3]|=F_HU;if(h100(seed,g[0],'h')%100<P_HUNGER){var be=bude(t,P.bud.essen,z);if(be>=0)kasse(t,'essen',ESSEN_PREIS);else if(be===-1)murr(z,t,g,HU)}}
  if(!(g[3]&F_DU)&&p>=55){g[3]|=F_DU;if(h100(seed,g[0],'u')%100<P_DURST){var bt=bude(t,P.bud.trinken,z);if(bt>=0){kasse(t,'trinken',TRINKEN_PREIS);if(t.fw&&FWV())FWV().trinkt(z,g[0],bt)}else if(bt===-1)murr(z,t,g,DU)}}
  if(!(g[3]&F_LA)&&p>=75){g[3]|=F_LA;if(h100(seed,g[0],'l')%100<P_LATRINE){if(bude(t,P.bud.latrine)>=0)kasse(t,'latrine',LATRINE_PREIS);else murr(z,t,g,LA)}}
  if(BX&&P.mehr.length&&!(g[3]&F_X)&&p>=70){g[3]|=F_X;var xa=BX.wahl(z,P,g[0]);if(xa>=0&&(t.kd[xa]|0)<KUNDEN_TAG){t.kd[xa]=(t.kd[xa]|0)+1;var px=BX.mehr(z,xa,g[0]);if(px>0){t.heute.gold+=px;t.ges.gold+=px;t.offen+=px}}}      // B8: Andenken, Wahrsagerin, Quacksalber, Wettbude
  if(P.apo.length&&!(g[3]&F_AP)&&p>=65){g[3]|=F_AP;var AP=APO();if(AP&&z.apo&&h100(seed,g[0],'m')%100<AP.THEKE_P&&bude(t,P.apo)>=0){var pa=AP.theke(z,g[0]);if(pa>0){t.heute.gold+=pa;t.ges.gold+=pa;t.offen+=pa}}}      // N15e3b: Medizin an der Theke
  if(P.vz.length&&!(g[3]&F_VZ)&&p>=60){g[3]|=F_VZ;var VZ=VZM();if(VZ&&z.apo&&h100(seed,g[0],'v')%100<VZ.chance(z)&&bude(t,P.vz)>=0){var pv=VZ.verkauf(z,g[0]);if(pv>0){t.heute.gold+=pv;t.ges.gold+=pv;t.offen+=pv}}}      // N15e4c: Vice Tent
  if(z.tick>=g[2]&&g[5]<0||z.tick>=g[2]+Q_WARTE){      // Gehen (wer noch ansteht, wartet höchstens Q_WARTE länger)
   if(g[5]>=0){var QQ=t.q[g[5]];if(QQ){var qi=QQ.indexOf(g[0]);if(qi>=0)QQ.splice(qi,1)}murr(z,t,g,Q_)}
   if(!(g[3]&F_GESEHEN))murr(z,t,g,BO);continue}
  for(var j2=0;j2<V;j2++)bleib.push(g[j2])}
 t.v=bleib;
 if((t.th||P.attr.some(function(a){return istTh(z,a)}))&&THS())THS().schritt(z,t,P);      // N12i2a: Shows im Theater
 if((t.rn||P.attr.some(function(a){return istRb(z,a)}))&&RNN())RNN().schritt(z,t,P);      // N12k2c1: Hunderennen
 if((t.kg||P.attr.some(function(a){return istKg(z,a)}))&&KGB())KGB().schritt(z,t,P);      // N12k1c: Kämpfe in der Kampfgrube
 if((t.fw||fwBereit(z,P))&&FWV())FWV().schritt(z,P);      // B19: Anwerber an Beer Tent und Wine Stall
 // Kasse sammeln, Meldung bündeln
 if(z.tick-t.zl>=ZAHLTAKT){t.zl=z.tick;if(t.offen){if(!z.bau&&root.AT3BAU)z.bau=root.AT3BAU.neu();if(z.bau){z.bau.gold=Math.min(MAX_GOLD,z.bau.gold+t.offen);z.bau.zaehler++}t.offen=0}
  t.zaehler++;if(z.gla)z.gla.zaehler++}}
function suche(t,id){for(var i=0;i<t.v.length;i+=V)if(t.v[i]===id)return i;return -1}

// ── An das Spiel (über parkbericht.js kurz → Arena-Meldung → Plantisch) ──
function kurz(z){var t=z&&z.pbt;if(AUS||!t)return null;var P=park(z),Q=0;Object.keys(t.q).forEach(function(k){Q+=t.q[k].length});
 var r={offen:P.fertig>0?1:0,ziel:ziel(z,P),da:t.v.length/V,schlange:Q,heute:Object.assign({},t.heute),gestern:t.gestern?Object.assign({tag:t.gestern.tag},t.gestern.z):null,ges:Object.assign({},t.ges),
  preise:{eintritt:EINTRITT,attr:ATTR_PREIS,essen:ESSEN_PREIS,trinken:TRINKEN_PREIS,latrine:LATRINE_PREIS},show:t.th&&THS()?THS().kurz(z):null,grube:t.kg&&KGB()?KGB().kurz(z):null};if(t.fw&&FWV())r.fw=FWV().kurz(z);return r}      // B19: fw      // N12i2a: show, N12k1c: grube

// ── Spielstand (streng geprüft; kaputt = verworfen, das Spiel lädt trotzdem) ──
var FELDER=['gaeste','eintritt','attr','essen','trinken','latrine','gold'];
function zArr(s){return FELDER.map(function(f){return s[f]})}
function arrZ(a){var s=nulZ();FELDER.forEach(function(f,i){s[f]=a[i]});return s}
function stand(t){if(!t)return null;var q=[];Object.keys(t.q).forEach(function(k){if(t.q[k].length)q.push([+k].concat(t.q[k]))});var kd=[];Object.keys(t.kd).forEach(function(k){kd.push(+k,t.kd[k])});
 return{format:STAND,n:t.n,acc:t.acc,tag:t.tag,v:t.v.slice(),q:q,kd:kd,heute:zArr(t.heute),gestern:t.gestern?[t.gestern.tag].concat(zArr(t.gestern.z)):null,ges:zArr(t.ges),offen:t.offen,zl:t.zl,th:t.th&&THS()?THS().stand(t.th):undefined,rn:t.rn&&RNN()?RNN().stand(t.rn):undefined,kg:t.kg&&KGB()?KGB().stand(t.kg):undefined,tf:t.tf&&TFB()?TFB().stand(t.tf):undefined,bd:t.bd&&BDB()?BDB().stand(t.bd):undefined,bu:t.bu&&BUD()?BUD().stand(t.bu):undefined,fw:t.fw&&FWV()?FWV().stand(t.fw):undefined}}      // B19: fw      // B8: bu      // N12k4c1: bd      // N12k5c: tf      // N12k1c: kg      // N12k2c1: rn      // N12i2a: th
function G(v,a,c){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=c}
function Lz(a,n){return Array.isArray(a)&&a.length===n&&a.every(function(v){return G(v,0,M31)})}
function ausStand(d){if(!d||d.format!==STAND||!G(d.n,1,M31)||!G(d.acc,0,M31)||!G(d.tag,-1,M31)||!G(d.offen,0,MAX_GOLD)||!G(d.zl,0,M31))return null;
 if(!Lz(d.heute,FELDER.length)||!Lz(d.ges,FELDER.length)||(d.gestern!==null&&!(Array.isArray(d.gestern)&&d.gestern.length===FELDER.length+1&&d.gestern.every(function(v){return G(v,0,M31)}))))return null;
 if(!Array.isArray(d.v)||d.v.length%V||d.v.length>MAX_GAESTE*V||!d.v.every(function(x,i){return i%V===5?G(x,-1,255):G(x,0,M31)}))return null;
 if(!Array.isArray(d.q)||d.q.length>255||!d.q.every(function(e){return Array.isArray(e)&&e.length>=2&&e.length<=FASST+1&&e.every(function(v,i){return i?G(v,1,M31):G(v,0,255)})}))return null;
 if(!Array.isArray(d.kd)||d.kd.length%2||d.kd.length>512||!d.kd.every(function(v){return G(v,0,M31)}))return null;
 var t=neu(),i;t.n=d.n;t.acc=d.acc;t.tag=d.tag;t.v=d.v.slice();t.offen=d.offen;t.zl=d.zl;t.heute=arrZ(d.heute);t.ges=arrZ(d.ges);
 t.gestern=d.gestern?{tag:d.gestern[0],z:arrZ(d.gestern.slice(1))}:null;d.q.forEach(function(e){t.q[e[0]]=e.slice(1)});for(i=0;i<d.kd.length;i+=2)t.kd[d.kd[i]]=d.kd[i+1];if(d.th&&THS())t.th=THS().ausStand(d.th)||undefined;if(d.rn&&RNN())t.rn=RNN().ausStand(d.rn)||undefined;if(d.kg&&KGB())t.kg=KGB().ausStand(d.kg)||undefined;if(d.tf&&TFB())t.tf=TFB().ausStand(d.tf)||undefined;if(d.bd&&BDB())t.bd=BDB().ausStand(d.bd)||undefined;if(d.bu&&BUD())t.bu=BUD().ausStand(d.bu)||undefined;if(d.fw&&FWV())t.fw=FWV().ausStand(d.fw)||undefined;return t}      // B19      // B8      // N12k4c1      // N12k5c      // N12i2a: kaputte Shows beginnen neu
function abdruck(t,f){f(-2101);f(t.n);f(t.acc);f(t.tag);f(t.offen);f(t.ges.gold);f(t.ges.gaeste);for(var i=0;i<t.v.length;i++)f(t.v[i]);if(t.th&&THS())THS().abdruck(t.th,f);if(t.rn&&RNN())RNN().abdruck(t.rn,f);if(t.kg&&KGB())KGB().abdruck(t.kg,f);if(t.tf&&TFB())TFB().abdruck(t.tf,f);if(t.bd&&BDB())BDB().abdruck(t.bd,f);if(t.bu&&BUD())BUD().abdruck(t.bu,f);if(t.fw&&FWV())FWV().abdruck(t.fw,f)}      // B19      // B8      // N12k4c1      // N12k5c      // N12i2a, N12k1c

// B8: Buden einmal je Spieltag versorgen (einkauf.js), Gewinn der Wettkasse in die Parkkasse. Gibt die Kosten der Ware zurück
function budenTag(z){var BX=BUD(),t=z.pbt,P;if(AUS||!BX||!BX.aktiv(z)||!z.kb.stufe)return 0;P=park(z);if(t.bu){var g=BX.wettkasse(t.bu);if(g){t.heute.gold+=g;t.ges.gold+=g;t.offen+=g}}
 return P.bud.essen.length+P.bud.trinken.length+P.mehr.length?BX.einkauf(z,P,ziel(z,P)):0}

var PBT={budenTag:budenTag,STAND:STAND,BESUCHER:BESUCHER,EINTRITT:EINTRITT,ATTR_PREIS:ATTR_PREIS,ESSEN_PREIS:ESSEN_PREIS,TRINKEN_PREIS:TRINKEN_PREIS,KUNDEN_TAG:KUNDEN_TAG,FASST:FASST,PLAETZE:PLAETZE,SHOW:SHOW,
 neu:neu,schritt:schritt,kurz:kurz,stand:stand,ausStand:ausStand,abdruck:abdruck,park:park,ziel:ziel,an:function(x){AUS=!x}};
if(typeof module!=='undefined'&&module.exports)module.exports=PBT;else root.AT3PARKBETRIEB=PBT;
})(typeof self!=='undefined'?self:this);
