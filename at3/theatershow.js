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
(function(root){
'use strict';
var STAND=1, SEK=20, M31=2147483647, MAX_GOLD=100000000;
// Vorschläge (Regel 11)
var PERIODE=1800, EINLASS=1240, SHOW_ENDE=1600, REAKT_ENDE=1700;      // 90 s: Einlass 62 s (3 Einlässe), Show 18 s, Reaktion 5 s, Auslass 5 s
var STUECKE=['execution','volunteer','tragedy','comedy'], GRUND=[70,60,55,45];      // Grundwert der Stücke (Komödie: die Witze sind älter als die Bühne)
var RUF0=50, RUF_PLUS=2, RUF_MINUS=3, HUT=2, PUTZ=4, VOLL=60, STREU=25;
var PH_EIN=0, PH_SHOW=1, PH_REAKT=2, PH_AUS=3;
var AUS=!!(root.location&&/[?&]n12i2=0/.test(root.location.search||''));
function h32(seed,a,s){var h=2166136261,i,t=seed+':'+a+':'+s;for(i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
function ist(z,a){var k=z&&z.kb,b=k&&k.bauten[a];return !AUS&&!!b&&b.id==='park-theatre'}
// Takt des Theaters: Versatz wie parkbetrieb.js (Index × 37), damit die Einlässe bei 0, 600 und 1200 liegen
function lauf(tick,a){var x=tick-a*37;return{nr:Math.floor(x/PERIODE),ph:((x%PERIODE)+PERIODE)%PERIODE}}
function phase(ph){return ph<EINLASS?PH_EIN:ph<SHOW_ENDE?PH_SHOW:ph<REAKT_ENDE?PH_REAKT:PH_AUS}
function stueck(z,a,nr){return(nr+h32(z.seed>>>0,a,'th')%4+4)%4}
function neu(){return{format:STAND,v:{},ges:{shows:0,applaus:0,obst:0,leer:0,hut:0,putz:0}}}      // v[a] = [ruf, n jetzt, nr, n gezählt, Stück, Ergebnis, Gold, Laune, nrL]
function T(z){var t=z.pbt;if(!t)return null;return t.th||(t.th=neu())}
function eintrag(t,a){return t.v[a]||(t.v[a]=[RUF0,0,-1,0,0,0,0,0,-1])}
// Gäste einer Vorstellung (parkbetrieb.js beim Einlass); wer während Show und Reaktion kommt, zählt zur nächsten
function einlass(z,a,n){if(!n||!ist(z,a))return;var t=T(z);if(!t)return;var e=eintrag(t,a);e[1]=Math.min(VOLL*2,e[1]+n)}
// Ergebnis: Laune 0–100 aus Stück, Ruf, Füllung und festem Zufall; ≥ 50 Applaus (1), sonst faules Obst (2); leeres Haus 3
function bewerten(z,a,nr,s,n,ruf){if(!n)return{erg:3,laune:0};var r=h32(z.seed>>>0,a,'r'+nr)%(2*STREU+1)-STREU,f=Math.round(Math.min(n,VOLL)*10/VOLL);      // volles Haus bis +10
 var l=Math.max(0,Math.min(100,GRUND[s]+Math.round((ruf-RUF0)/4)+f+r));return{erg:l>=50?1:2,laune:l}}
// ── Eine Sekunde (aus parkbetrieb.js nach den Vorstellungen; P = park(z)) ──
function schritt(z,t,P){if(AUS||!t)return;var th=t.th;
 for(var i=0;i<P.attr.length;i++){var a=P.attr[i];if(!ist(z,a))continue;if(!th)th=T(z);var e=eintrag(th,a),L=lauf(z.tick,a);
  if(L.ph>=EINLASS&&e[2]!==L.nr){e[2]=L.nr;e[3]=Math.min(VOLL,e[1]);e[1]=Math.max(0,e[1]-e[3]);e[4]=stueck(z,a,L.nr)}      // Vorhang auf: Publikum steht fest
  if(L.ph>=SHOW_ENDE&&e[2]===L.nr&&e[8]!==L.nr){e[8]=L.nr;var b=bewerten(z,a,L.nr,e[4],e[3],e[0]),g=0;e[5]=b.erg;e[7]=b.laune;th.ges.shows++;
   if(b.erg===1){g=Math.ceil(e[3]/HUT);e[0]=Math.min(100,e[0]+RUF_PLUS);th.ges.applaus++;th.ges.hut+=g;t.heute.gold+=g;t.ges.gold+=g;t.offen=Math.min(MAX_GOLD,t.offen+g)}
   else if(b.erg===2){var c=Math.ceil(e[3]/PUTZ),bau=z.bau;g=bau?-Math.min(bau.gold,c):0;if(bau&&g){bau.gold+=g;bau.zaehler++}e[0]=Math.max(0,e[0]-RUF_MINUS);th.ges.obst++;th.ges.putz-=g}
   else th.ges.leer++;e[6]=g}}}
// Für theatergaeste.js: 1 = Applaus (aufstehen), 2 = faules Obst, 0 = keine Reaktion jetzt
function reaktion(z,a){var t=z.pbt&&z.pbt.th,e=t&&t.v[a];if(AUS||!e)return 0;var L=lauf(z.tick,a);if(phase(L.ph)!==PH_REAKT||e[8]!==L.nr)return 0;return e[5]===3?0:e[5]}
// Tick, an dem der Auslass der laufenden (im Einlass: der kommenden) Vorstellung beginnt; null = keine Shows (Notausschalter)
function ende(z,a){if(AUS||!ist(z,a))return null;var L=lauf(z.tick,a);return z.tick+(L.ph<REAKT_ENDE?REAKT_ENDE-L.ph:PERIODE-L.ph+REAKT_ENDE)}
// Meldung an den Hauptkern (über parkbetrieb.js kurz): höchstens 4 Theater
function kurz(z){var t=z.pbt&&z.pbt.th;if(AUS||!z.kb)return null;var L=[];
 z.kb.bauten.forEach(function(b,a){if(L.length>=4||!b.fertig||!ist(z,a))return;var e=t&&t.v[a]||[RUF0,0,-1,0,0,0,0,0,-1],R=lauf(z.tick,a),ph=phase(R.ph),jetzt=e[2]===R.nr&&ph>PH_EIN;
  L.push({a:a,ph:ph,rest:Math.ceil(((ph===PH_EIN?EINLASS:ph===PH_SHOW?SHOW_ENDE:ph===PH_REAKT?REAKT_ENDE:PERIODE)-R.ph)/SEK),st:STUECKE[jetzt?e[4]:stueck(z,a,R.nr)],
   n:jetzt?e[3]:Math.min(VOLL,e[1]),ruf:e[0],erg:ph>=PH_REAKT&&jetzt?e[5]:0,letzt:e[8]>=0&&!(e[8]===R.nr&&ph<=PH_SHOW)?{st:STUECKE[e[4]],n:e[3],erg:e[5],gold:e[6],laune:e[7]}:null})});
 return{th:L,ges:t?Object.assign({},t.ges):null}}
// ── Spielstand (im Parkbetrieb; kaputt = verworfen, Theater beginnt neu) ──
function G(v,a,c){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=c}
function stand(th){if(!th)return null;var v=[];Object.keys(th.v).forEach(function(a){v.push([+a].concat(th.v[a]))});var g=th.ges;return{format:STAND,v:v,ges:[g.shows,g.applaus,g.obst,g.leer,g.hut,g.putz]}}
function ausStand(d){if(!d||d.format!==STAND||!Array.isArray(d.v)||d.v.length>255||!Array.isArray(d.ges)||d.ges.length!==6||!d.ges.every(function(x){return G(x,0,M31)}))return null;
 if(!d.v.every(function(e){return Array.isArray(e)&&e.length===10&&G(e[0],0,255)&&G(e[1],0,100)&&G(e[2],0,VOLL*2)&&G(e[3],-M31,M31)&&G(e[4],0,VOLL)&&G(e[5],0,3)&&G(e[6],0,3)&&G(e[7],-MAX_GOLD,MAX_GOLD)&&G(e[8],0,100)&&G(e[9],-M31,M31)}))return null;
 var th=neu(),g=d.ges;d.v.forEach(function(e){th.v[e[0]]=e.slice(1)});th.ges={shows:g[0],applaus:g[1],obst:g[2],leer:g[3],hut:g[4],putz:g[5]};return th}
function abdruck(th,f){if(!th)return;f(-2121);f(th.ges.shows);f(th.ges.hut);f(th.ges.putz);Object.keys(th.v).forEach(function(a){f(+a);th.v[a].forEach(function(x){f(x)})})}
// ── Hauptkern: Zeilen der Objektkarte (T = Texte aus sprache/theatershow-en.json) ──
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fuell(s,o){return String(s||'').replace(/\{(\w+)\}/g,function(m,k){return o[k]!=null?o[k]:m})}
function zeile(d,T){if(!d||!d.th||!d.th.length||!T)return null;var H=[],S=[];
 d.th.forEach(function(x,i){var st=T['stueck.'+x.st]||x.st,ph=T['phase.'+x.ph]||'',pre=d.th.length>1?fuell(T.nr,{n:i+1})+' ':'';
  var z1=pre+fuell(T.jetzt,{stueck:st,phase:ph,s:x.rest,n:x.n,ruf:x.ruf}),z2=x.erg?T['erg.'+x.st+'.'+x.erg]||T['erg.'+x.erg]||'':T['info.'+x.st]||'';
  H.push('<b>'+esc(z1)+'</b>'+(z2?'<br><span class="leise">'+esc(z2)+'</span>':''));S.push(z1+(z2?' '+z2:''));
  if(x.letzt&&!x.erg){var l=x.letzt,z3=fuell(T['letzt.'+l.erg],{stueck:T['stueck.'+l.st]||l.st,n:l.n,gold:Math.abs(l.gold),laune:l.laune});if(z3)H.push('<span class="leise">'+esc(z3)+'</span>')}});
 return{html:H.join('<br>'),text:S.join(' ')}}
var TS={STAND:STAND,PERIODE:PERIODE,EINLASS:EINLASS,SHOW_ENDE:SHOW_ENDE,REAKT_ENDE:REAKT_ENDE,STUECKE:STUECKE,RUF0:RUF0,HUT:HUT,PUTZ:PUTZ,VOLL:VOLL,
 lauf:lauf,phase:phase,stueck:stueck,bewerten:bewerten,einlass:einlass,schritt:schritt,reaktion:reaktion,ende:ende,kurz:kurz,stand:stand,ausStand:ausStand,abdruck:abdruck,zeile:zeile,
 an:function(x){AUS=!x},aus:function(){return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=TS;else root.AT3THEATERSHOW=TS;
})(typeof self!=='undefined'?self:this);
