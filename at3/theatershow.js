// WAS DIE DATEI TUT: Shows im Theater des Parks (AT3 Schritt N12i2a, Fahrplan N12i2): Spielplan, Ablauf und Wirkung der Vorstellungen im Theater (park-theatre).
// Je Theater läuft alle PERIODE Ticks eine Vorstellung: Einlass (die drei Einlässe des Parkbetriebs, parkbetrieb.js SHOW = 600, höchstens 3 × 20 = 60 Gäste,
// so viele wie die Schleife aus N12i1a fasst), Show, Reaktion (Applaus oder faules Obst), Auslass. Gespielt werden reihum vier Stücke: The Execution, Volunteer
// Execution, Tragedy with Real Knives, Comedy. Ob das Publikum klatscht oder wirft, kommt aus Stück, Ruf des Theaters, Füllung und einem festen Zufall (FNV-1a aus
// Seed, Theater und Vorstellung). Wirkung (Vorschläge, Regel 11): Applaus bringt Hutgeld in die Kasse (je 2 Zuschauer 1 Gold) und Ruf +2, faules Obst kostet
// das Putzen der Bühne (je 4 Zuschauer 1 Gold) und Ruf −3; die Laune des Publikums (0–100) steht auf der Objektkarte. Leeres Haus: keine Wirkung.
// Zwei Teile in einer Datei (wie crowdledger.js):
//  · Weltkern: einlass(z,a,n) aus parkbetrieb.js (Gäste einer Vorstellung), schritt(z,t,P) einmal je Sekunde aus parkbetrieb.js, kurz(z) für die Meldung,
//    reaktion(z,a) und ende(z,a) für theatergaeste.js (Gäste stehen beim Applaus auf, sitzen bis zum Auslass). Spielstand im Parkbetrieb (z.pbt.th), Fingerabdruck.
//  · Hauptkern: zeile(th,T) macht die Zeilen der Objektkarte „Theatre“ (Texte sprache/theatershow-en.json).
// Kerne: Rechnung nur im Weltkern (Regel 13). Kosten (Regel 14): je Sekunde fest je fertigem Theater (höchstens 4 gemeldet), nichts wächst mit der Welt.
// Notausschalter ?n12i2=0 (keine Shows, Gäste sitzen wie in N12i1b, keine Wirkung). Wiederverwendet: Vorstellungstakt, Kasse und Zufall aus parkbetrieb.js.
// N12i2c1 (Rückmeldung Thomas 07.12.2026): Länge der Show je Stück (LANG, Volunteer Execution 228 s, Vorstellung 300 s), lauf(tick, a, Versatz), beginn(nr), jetzt(z, a);
// wer während der langen Show eingelassen wird, zählt zu ihr (bis VOLL), lang() für theatergaeste.js. Spielstand unverändert, alte Stände laden.
// N12i2c2: wahl() sucht den Freiwilligen unter den echten Gästen der Vorstellung, kurz() meldet ihn (Kennung, Besuchertyp, Weg vom Platz zur Orchestra) und den Seed.
// B19 Teil B: Wartet ein angeworbener Freiwilliger (freiwillige.js, Angebot execution), nimmt die Volunteer Execution beim Vorhang ihn (Spielstand v[a][9] = {n Vorstellung,
// t Tod 0/1, r Freiwilliger}); ob er stirbt, steht vorab fest: todErlaubt(z) und 1 von FW_TOD Vorstellungen (fester Zufall), sonst Holzbeil und Ohnmacht (theaterbuehne.js).
// Ausgang genau einmal am Ende der Show (ausgang). Sitzt er im Theater, kommt er von seinem Platz, sonst vom Bühnenrand. Ohne Modul oder mit ?b19=0 alles wie vorher.
// N12i2c3: Alle vier Stücke sind lange Nummern (LANG 4560 = 228 s, Vorstellung 300 s, Umlauf ZYK 24000 Ticks = 1200 s); „langes Stück“ heißt LANG[s] > KURZ (360).
// Spielstand unverändert, alte Stände laden (Nummern laufen im neuen Takt weiter wie bei N12i2c1). Notausschalter ?n12i2c3=0: wieder [360,4560,360,360]; c3(an) für Tests.
(function(root){
'use strict';
var STAND=1, SEK=20, M31=2147483647, MAX_GOLD=100000000;
// Vorschläge (Regel 11)
var PERIODE=1800, EINLASS=1240, SHOW_ENDE=1600, REAKT_ENDE=1700;      // 90 s: Einlass 62 s (3 Einlässe), Show 18 s, Reaktion 5 s, Auslass 5 s (Standardstück)
// N12i2c1 (Rückmeldung Thomas 07.12.2026, Vorschlag Regel 11): Länge der Show je Stück. Volunteer Execution 228 s (3:48), damit die Vorstellung 300 s = 10 Einlass-Takte
// des Parkbetriebs dauert und die Einlässe weiter auf den Anfang jeder Vorstellung fallen. Reihenfolge reihum wie bisher (Versatz je Theater), ein Umlauf = 4 Vorstellungen.
var LANG=[4560,4560,4560,4560], KURZ=360, REAKT=100, AUSL=100, ZYK=0, TS=null;      // N12i2c3: alle Stücke lang (vorher [360,4560,360,360])
function dauer(s){return EINLASS+LANG[s]+REAKT+AUSL}
// N12i2c3: Notausschalter ?n12i2c3=0 und c3(an) (Tests): kurze Stücke wie in N12i2c1. ZYK 24.000 Ticks = 1200 s (alt 11.400)
function c3(an){var k=[360,4560,360,360];for(var s=0;s<4;s++)LANG[s]=an?4560:k[s];ZYK=0;LANG.forEach(function(x,s){ZYK+=dauer(s)});if(TS)TS.ZYK=ZYK;return ZYK}
c3(!(root.location&&/[?&]n12i2c3=0/.test(root.location.search||'')));
var STUECKE=['execution','volunteer','tragedy','comedy'], GRUND=[70,60,55,45];      // Grundwert der Stücke (Komödie: die Witze sind älter als die Bühne)
var RUF0=50, RUF_PLUS=2, RUF_MINUS=3, HUT=2, PUTZ=4, VOLL=60, STREU=25;
var PH_EIN=0, PH_SHOW=1, PH_REAKT=2, PH_AUS=3;
// N12i2c2: Der Freiwillige der Volunteer Execution ist ein echter Gast der Vorstellung. Gewählt beim Vorhang (sonst, solange noch niemand sitzt, jede Sekunde neu) unter den
// Sitzenden des Theaters (theatergaeste.js gaeste), fest aus Seed, Theater und Vorstellung; ab FW_AUF Sekunden nach dem Vorhang steht er nicht mehr auf seinem Platz, sondern
// auf der Bühne (theaterbuehne.js). Nur Darstellung: nicht im Spielstand, nicht im Fingerabdruck, der Gast bleibt Parkgast (Kasse, Laune, Zahl der Gäste unverändert).
var FW_AUF=18, FW={}, KENNUNG=0x40000000;
function TGA(){if(root.AT3THEATERGAESTE)return root.AT3THEATERGAESTE;if(typeof module!=='undefined'&&module.exports){try{return require('./theatergaeste.js')}catch(e){return null}}return null}
function wahl(z,a,L){if(L.st!==1||L.ph<EINLASS||L.ph>=EINLASS+FW_AUF*20)return;var t0=z.pbt&&z.pbt.th,e0=t0&&t0.v[a],R=e0&&e0[9]&&e0[9].n===L.nr?e0[9]:null;      // B19: angeworbener Freiwilliger
 var f=FW[a];if(f&&f.nr===L.nr&&f.z===z&&(R?f.R===R:!f.R&&f.v.th&&f.v.th.a===a))return;var G=TGA(),S=G&&G.gaeste?G.gaeste(a):[];if(R){fwGast(z,a,L,R,S);return}if(!S.length)return;      // neue Welt oder Spielstand: neu wählen
 var q=S[h32(z.seed>>>0,a,'fw'+L.nr)%S.length],v=q[1],t=v.th,W=t.W.slice(3).reverse().map(function(p){return[Math.round(p[0]*10)/10,Math.round(p[1]*10)/10,Math.round(p[2]*10)/10]});
 t.fw=z.tick-L.ph+EINLASS+FW_AUF*20;FW[a]={z:z,v:v,nr:L.nr,kenn:KENNUNG+(v.id&0x3fffffff),typ:(v.typ*3+v.id%3)%60,s:q[0],d:t.d,W:W}}
var AUS=!!(root.location&&/[?&]n12i2=0/.test(root.location.search||''));
// ── B19: angeworbene Freiwillige (freiwillige.js, Lader wie THS in parkbetrieb.js, null-sicher) ──
var FW_TOD=6, B19AUS=!!(root.location&&/[?&]b19=0/.test(root.location.search||'')), FWX=0;      // Vorschlag (Regel 11): bei erlaubtem Tod stirbt er in 1 von 6 Vorstellungen
function FWM(){if(B19AUS)return null;var g=typeof globalThis!=='undefined'?globalThis:root;if(root.AT3FREIWILLIGE||g.AT3FREIWILLIGE)return root.AT3FREIWILLIGE||g.AT3FREIWILLIGE;if(FWX)return null;
 if(typeof module!=='undefined'&&module.exports){try{return require('./freiwillige.js')}catch(e){FWX=1;return null}}
 if(typeof root.importScripts==='function'){try{root.importScripts('freiwillige.js'+((root.location&&root.location.search)||''))}catch(e){FWX=1;return null}}return root.AT3FREIWILLIGE||(FWX=1,null)}
function nm(s){return String(s==null?'':s).replace(/[<>]/g,'').slice(0,40)}
// Vorhang auf der Volunteer Execution: Freiwilligen nehmen und vorab festlegen, ob er stirbt
function fwNimm(z,a,nr,e){var M=FWM();try{if(!M||!M.aktiv||!M.aktiv(z))return}catch(x){return}var rec=M.naechster(z,a,['execution']);if(!rec||typeof rec!=='object')return;
 var tod=M.todErlaubt&&M.todErlaubt(z)&&h32(z.seed>>>0,a,'fwt'+nr)%FW_TOD===0?1:0;e[9]={n:nr,t:tod,r:JSON.parse(JSON.stringify(rec))}}
// Ende der Show (ab = abgesagt, etwa Vorstellung verpasst): Ausgang genau einmal, danach ist der Eintrag wieder wie vorher (9 Werte)
function fwEnde(z,e,ab){var F=e[9];e.length=9;var M=FWM();if(!M||!M.ausgang)return;try{M.ausgang(z,F.r,ab?{ueberlebt:true,verletzt:0}:{ueberlebt:!F.t,verletzt:0,geld:Math.max(0,e[6]|0)})}catch(x){}}
// Wahl auf der Bühne: sitzt der Freiwillige im Theater, kommt er von seinem Platz (wie N12i2c2), sonst vom Bühnenrand (kein Weg); Name und Herkunft aus dem Freiwilligen
function fwGast(z,a,L,R,S){var r=R.r,q=null;for(var i=0;i<S.length;i++)if(S[i][1].id===r.gid)q=S[i];var o={z:z,R:R,nr:L.nr,name:nm(r.name),ort:nm(r.ortName||r.ort),ueb:R.t?0:1};
 if(q){var v=q[1],t=v.th;t.fw=z.tick-L.ph+EINLASS+FW_AUF*20;o.v=v;o.kenn=KENNUNG+(v.id&0x3fffffff);o.typ=(v.typ*3+v.id%3)%60;o.s=q[0];o.d=t.d;
  o.W=t.W.slice(3).reverse().map(function(p){return[Math.round(p[0]*10)/10,Math.round(p[1]*10)/10,Math.round(p[2]*10)/10]})}
 else{var k=h32(0,'',String(r.gid!=null?r.gid:r.name));o.v=null;o.kenn=KENNUNG+(k&0x3fffffff);o.typ=k%60;o.s=0;o.W=[]}FW[a]=o}
function h32(seed,a,s){var h=2166136261,i,t=seed+':'+a+':'+s;for(i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
function ist(z,a){var k=z&&z.kb,b=k&&k.bauten[a];return !AUS&&!!b&&b.id==='park-theatre'}
// Takt des Theaters: Versatz wie parkbetrieb.js (Index × 37), damit die Einlässe bei 0, 600 und 1200 liegen
// N12i2c1: o = Versatz des Theaters (versatz), Stück der Vorstellung nr ist (nr + o) % 4 wie bisher. Rückgabe: nr, ph (Ticks ab Beginn der Vorstellung), st (Stück 0–3),
// se/re/pe = Ende von Show, Reaktion und Vorstellung in Ticks ab Beginn
function lauf(tick,a,o){var x=tick-a*37,k=Math.floor(x/ZYK),r=x-k*ZYK;o=o|0;for(var j=0;j<4;j++){var s=(j+o)%4,d=dauer(s);if(r<d||j===3)return{nr:k*4+j,ph:r,st:s,se:EINLASS+LANG[s],re:EINLASS+LANG[s]+REAKT,pe:d};r-=d}}
function versatz(z,a){return h32((z&&typeof z==='object'?z.seed:z)>>>0,a,'th')%4}
function jetzt(z,a){return lauf(z.tick,a,versatz(z,a))}
// Erster Tick der Vorstellung nr (Bühnen-Probe, Tests)
function beginn(nr,a,o){var k=Math.floor(nr/4),j=nr-k*4,x=k*ZYK;o=o|0;for(var i=0;i<j;i++)x+=dauer((i+o)%4);return x+a*37}
function phase(L){if(typeof L==='number')L={ph:L,se:SHOW_ENDE,re:REAKT_ENDE};var ph=L.ph;return ph<EINLASS?PH_EIN:ph<L.se?PH_SHOW:ph<L.re?PH_REAKT:PH_AUS}
function stueck(z,a,nr){return(nr+versatz(z,a))%4}
function neu(){return{format:STAND,v:{},ges:{shows:0,applaus:0,obst:0,leer:0,hut:0,putz:0}}}      // v[a] = [ruf, n jetzt, nr, n gezählt, Stück, Ergebnis, Gold, Laune, nrL]
function T(z){var t=z.pbt;if(!t)return null;return t.th||(t.th=neu())}
function eintrag(t,a){return t.v[a]||(t.v[a]=[RUF0,0,-1,0,0,0,0,0,-1])}
// Gäste einer Vorstellung (parkbetrieb.js beim Einlass); wer während Show und Reaktion kommt, zählt zur nächsten
function einlass(z,a,n){if(!n||!ist(z,a))return;var t=T(z);if(!t)return;var e=eintrag(t,a),L=jetzt(z,a);
 if(LANG[L.st]>KURZ&&e[2]===L.nr&&L.ph>=EINLASS&&L.ph<L.se){var m=Math.min(n,VOLL-e[3]);e[3]+=m;n-=m;if(!n)return}      // N12i2c1: wer in die lange Show kommt, sieht den Rest und zählt zu ihr (bis VOLL)
 e[1]=Math.min(VOLL*2,e[1]+n)}
// Ergebnis: Laune 0–100 aus Stück, Ruf, Füllung und festem Zufall; ≥ 50 Applaus (1), sonst faules Obst (2); leeres Haus 3
function bewerten(z,a,nr,s,n,ruf){if(!n)return{erg:3,laune:0};var r=h32(z.seed>>>0,a,'r'+nr)%(2*STREU+1)-STREU,f=Math.round(Math.min(n,VOLL)*10/VOLL);      // volles Haus bis +10
 var l=Math.max(0,Math.min(100,GRUND[s]+Math.round((ruf-RUF0)/4)+f+r));return{erg:l>=50?1:2,laune:l}}
// ── Eine Sekunde (aus parkbetrieb.js nach den Vorstellungen; P = park(z)) ──
function schritt(z,t,P){if(AUS||!t)return;var th=t.th;
 for(var i=0;i<P.attr.length;i++){var a=P.attr[i];if(!ist(z,a))continue;if(!th)th=T(z);var e=eintrag(th,a),L=jetzt(z,a);
  if(L.ph>=EINLASS&&e[2]!==L.nr){if(e[9])fwEnde(z,e,true);e[2]=L.nr;e[3]=Math.min(VOLL,e[1]);e[1]=Math.max(0,e[1]-e[3]);e[4]=stueck(z,a,L.nr);if(e[4]===1)fwNimm(z,a,L.nr,e)}      // Vorhang auf: Publikum steht fest (B19: Freiwilliger auch)
  if(L.ph>=L.se&&e[2]===L.nr&&e[8]!==L.nr){e[8]=L.nr;var b=bewerten(z,a,L.nr,e[4],e[3],e[0]),g=0;e[5]=b.erg;e[7]=b.laune;th.ges.shows++;
   if(b.erg===1){g=Math.ceil(e[3]/HUT);e[0]=Math.min(100,e[0]+RUF_PLUS);th.ges.applaus++;th.ges.hut+=g;t.heute.gold+=g;t.ges.gold+=g;t.offen=Math.min(MAX_GOLD,t.offen+g)}
   else if(b.erg===2){var c=Math.ceil(e[3]/PUTZ),bau=z.bau;g=bau?-Math.min(bau.gold,c):0;if(bau&&g){bau.gold+=g;bau.zaehler++}e[0]=Math.max(0,e[0]-RUF_MINUS);th.ges.obst++;th.ges.putz-=g}
   else th.ges.leer++;e[6]=g;if(e[9])fwEnde(z,e,e[9].n!==L.nr)}
  wahl(z,a,L)}}
// Für theatergaeste.js: 1 = Applaus (aufstehen), 2 = faules Obst, 0 = keine Reaktion jetzt
function reaktion(z,a){var t=z.pbt&&z.pbt.th,e=t&&t.v[a];if(AUS||!e)return 0;var L=jetzt(z,a);if(phase(L)!==PH_REAKT||e[8]!==L.nr)return 0;return e[5]===3?0:e[5]}
// Tick, an dem der Auslass der laufenden (im Einlass: der kommenden) Vorstellung beginnt; null = keine Shows (Notausschalter)
function ende(z,a){if(AUS||!ist(z,a))return null;var L=jetzt(z,a);return z.tick+(L.ph<L.re?L.re-L.ph:L.pe-L.ph+EINLASS+LANG[(L.st+1)%4]+REAKT)}
// N12i2c1: true, solange die Show eines langen Stücks läuft (theatergaeste.js: wer vom Betrieb entlassen wird, bleibt bis zur Pointe sitzen; reine Darstellung)
function lang(z,a){if(AUS||!ist(z,a))return false;var L=jetzt(z,a);return LANG[L.st]>KURZ&&L.ph>=EINLASS&&L.ph<L.se}
// Meldung an den Hauptkern (über parkbetrieb.js kurz): höchstens 4 Theater
function kurz(z){var t=z.pbt&&z.pbt.th;if(AUS||!z.kb)return null;var L=[];
 z.kb.bauten.forEach(function(b,a){if(L.length>=4||!b.fertig||!ist(z,a))return;var e=t&&t.v[a]||[RUF0,0,-1,0,0,0,0,0,-1],o=versatz(z,a),R=lauf(z.tick,a,o),ph=phase(R),jetzt=e[2]===R.nr&&ph>PH_EIN;
  L.push({a:a,o:o,nr:R.nr,ph:ph,rest:Math.ceil(((ph===PH_EIN?EINLASS:ph===PH_SHOW?R.se:ph===PH_REAKT?R.re:R.pe)-R.ph)/SEK),st:STUECKE[jetzt?e[4]:stueck(z,a,R.nr)],
   n:jetzt?e[3]:Math.min(VOLL,e[1]),ruf:e[0],erg:ph>=PH_REAKT&&jetzt?e[5]:0,fw:FW[a]&&FW[a].nr===R.nr&&FW[a].z===z&&R.st===1?fwMeld(FW[a]):null,      // N12i2c2 (B19: mit Name, Herkunft und ueb)
letzt:e[8]>=0&&!(e[8]===R.nr&&ph<=PH_SHOW)?{st:STUECKE[e[4]],n:e[3],erg:e[5],gold:e[6],laune:e[7]}:null})});
 return{th:L,ges:t?Object.assign({},t.ges):null,seed:z.seed>>>0}}      // N12i2c2: seed für die Blätter der Besuchertypen (figurbild.js bseed)
function fwMeld(f){var o={kenn:f.kenn,typ:f.typ,s:f.s,d:f.d,W:f.W};if(f.R){o.name=f.name;o.ort=f.ort;o.ueb=f.ueb}return o}
// ── Spielstand (im Parkbetrieb; kaputt = verworfen, Theater beginnt neu) ──
function G(v,a,c){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=c}
function stand(th){if(!th)return null;var v=[];Object.keys(th.v).forEach(function(a){var e=th.v[a],q=[+a].concat(e.slice(0,9));if(e[9])q.push({n:e[9].n,t:e[9].t,r:JSON.parse(JSON.stringify(e[9].r))});v.push(q)});var g=th.ges;      /* B19: Freiwilliger hinten dran, nur wenn es ihn gibt */return{format:STAND,v:v,ges:[g.shows,g.applaus,g.obst,g.leer,g.hut,g.putz]}}
function fwOk(o){return !!o&&typeof o==='object'&&!Array.isArray(o)&&G(o.n,-M31,M31)&&G(o.t,0,1)&&!!o.r&&typeof o.r==='object'}
function ausStand(d){if(!d||d.format!==STAND||!Array.isArray(d.v)||d.v.length>255||!Array.isArray(d.ges)||d.ges.length!==6||!d.ges.every(function(x){return G(x,0,M31)}))return null;
 if(!d.v.every(function(e){return Array.isArray(e)&&(e.length===10||e.length===11&&fwOk(e[10]))&&G(e[0],0,255)&&G(e[1],0,100)&&G(e[2],0,VOLL*2)&&G(e[3],-M31,M31)&&G(e[4],0,VOLL)&&G(e[5],0,3)&&G(e[6],0,3)&&G(e[7],-MAX_GOLD,MAX_GOLD)&&G(e[8],0,100)&&G(e[9],-M31,M31)}))return null;
 var th=neu(),g=d.ges;d.v.forEach(function(e){th.v[e[0]]=e.slice(1,10);if(e[10])th.v[e[0]][9]={n:e[10].n,t:e[10].t,r:JSON.parse(JSON.stringify(e[10].r))}});th.ges={shows:g[0],applaus:g[1],obst:g[2],leer:g[3],hut:g[4],putz:g[5]};return th}
function abdruck(th,f){if(!th)return;f(-2121);f(th.ges.shows);f(th.ges.hut);f(th.ges.putz);Object.keys(th.v).forEach(function(a){var e=th.v[a];f(+a);for(var i=0;i<9;i++)f(e[i]);if(e[9]){f(-1919);f(e[9].n);f(e[9].t);f(h32(0,'',String(e[9].r.gid!=null?e[9].r.gid:e[9].r.name)))}})}      // B19: nur mit Freiwilligem
// ── Hauptkern: Zeilen der Objektkarte (T = Texte aus sprache/theatershow-en.json) ──
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fuell(s,o){return String(s||'').replace(/\{(\w+)\}/g,function(m,k){return o[k]!=null?o[k]:m})}
function zeile(d,T){if(!d||!d.th||!d.th.length||!T)return null;var H=[],S=[];
 d.th.forEach(function(x,i){var st=T['stueck.'+x.st]||x.st,ph=T['phase.'+x.ph]||'',pre=d.th.length>1?fuell(T.nr,{n:i+1})+' ':'';
  var z1=pre+fuell(T.jetzt,{stueck:st,phase:ph,s:x.rest>=60?Math.floor(x.rest/60)+':'+('0'+x.rest%60).slice(-2)+' min':x.rest+' s',n:x.n,ruf:x.ruf}),z2=x.erg?T['erg.'+x.st+'.'+x.erg]||T['erg.'+x.erg]||'':T['info.'+x.st]||'';
  if(x.fw&&x.fw.name&&x.st==='volunteer'&&T.fw)z2=(z2?z2+' ':'')+fuell(T.fw,{name:x.fw.name,ort:x.fw.ort});      // B19
  H.push('<b>'+esc(z1)+'</b>'+(z2?'<br><span class="leise">'+esc(z2)+'</span>':''));S.push(z1+(z2?' '+z2:''));
  if(x.letzt&&!x.erg){var l=x.letzt,z3=fuell(T['letzt.'+l.erg],{stueck:T['stueck.'+l.st]||l.st,n:l.n,gold:Math.abs(l.gold),laune:l.laune});if(z3)H.push('<span class="leise">'+esc(z3)+'</span>')}});
 return{html:H.join('<br>'),text:S.join(' ')}}
TS={FW_TOD:FW_TOD,fwModul:FWM,fwNeu:function(){FWX=0},FW_AUF:FW_AUF,wahl:wahl,freiwilliger:function(a){return FW[a]||null},LANG:LANG,KURZ:KURZ,c3:c3,ZYK:ZYK,REAKT:REAKT,AUSL:AUSL,dauer:dauer,versatz:versatz,jetzt:jetzt,beginn:beginn,lang:lang,STAND:STAND,PERIODE:PERIODE,EINLASS:EINLASS,SHOW_ENDE:SHOW_ENDE,REAKT_ENDE:REAKT_ENDE,STUECKE:STUECKE,RUF0:RUF0,HUT:HUT,PUTZ:PUTZ,VOLL:VOLL,
 lauf:lauf,phase:phase,stueck:stueck,bewerten:bewerten,einlass:einlass,schritt:schritt,reaktion:reaktion,ende:ende,kurz:kurz,stand:stand,ausStand:ausStand,abdruck:abdruck,zeile:zeile,
 an:function(x){AUS=!x},aus:function(){return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=TS;else root.AT3THEATERSHOW=TS;
})(typeof self!=='undefined'?self:this);
