// WAS DIE DATEI TUT: Der Einsatz der Nachtarbeit im Weltkern (AT3 Schritt NA2, NACHTARBEIT_FAHRPLAN.md): 1 bis 5 eigene Gladiatoren gehen in eine Stadt, warten auf die Nacht, stehen um
// 02:00 an der Tür, ihre Entscheidungen und ihr Kampf zählen genau einmal, sie tragen die Beute heim und lernen dabei. Nur Rechnung; Weg NA9, Haus NA10, Kampf NA11, Einräumen NA12.
// Alle Chancen, Würfe, die Automatik, Beute und Lernen kommen aus nachtregeln.js (NA0: neu, tu, allein, nachKampf, beute, lerne), nichts davon wird hier gerechnet.
// Haus und Bewohner sagt nachtziel.js (NA1), Gelerntes bucht nachtlernen.js (NA5; fehlt es noch, wird es in W.lern aufgehoben und nachgeholt).
// ── NA16: das ganze Haus ──
//   Gibt nachtziel.js die Felder aus NA16 mit (N.h.ganz), gilt: naTu nimmt wen (angetippter Schläfer) und die Antworten warten, vorhang, messer, sandsack, reden, e1, e2, e3; naLos nimmt wie 'alle' (Leave nobody). An der Tür fragt der
//   Weltkern nachtziel.js einmal nach den Überraschungen, sie stehen ab da fest in haus.ue. Jeder aus N.z.tote wird in dem Augenblick gebucht, in dem er stirbt, und nie ein zweites Mal; im Haus kämpft genau NR.feinde(N).
//   b.opfer = [Personennummer…] aller, die dieser Einsatz getötet hat. Ab 3 Toten findet man sie am Morgen (3 Tage wachsam), ab 5 sechs Tage, auch wenn niemand etwas hörte; ein Zeuge, der entkam, und z.ws 1 machen auch wachsam,
//   z.ws −1 (Schuldschein, gekaufte Wache) verhindert es. Nachspiel letters: Gold am Tag nach der Heimkehr ins depot (W.brief), no-glory: letzt.ruhm 0.
//   W.ue = {n Nächte an der Tür, l die letzten 20 Überraschungen}. letzt dazu: opfer [{nr, name}], ueberraschungen [Kennung…] (auch die Arten wacher Leute), ruhm 0|1, brief. letzt.tote bleiben die eigenen Verluste.
// Stand st: 1 Hinweg, 2 wartet auf die Nacht, 3 an der Tür, 4 im Haus, 5 Kampf im Haus, 6 Kampf in der Gasse, 7 Heimweg. wie '' = der Spieler entscheidet, sonst ziel|vorsichtig|gierig.
// Genau einmal: naTu gilt nur für i = N.n, naErgebnis nur für i = kampf.i. Der Seed hängt an Welt, Ziel und Zahl der Einsätze, nicht an Zeit, Leuten oder Kennung: neu laden ändert keinen Wurf.
// Beute liegt immer an genau einer Stelle: im Haus, b.v (Trupp, ab dem Heimweg) oder depot (daheim, bis NA12 sie mit nimmDepot(z) abholt). raub und stk merken, was schon geholt wurde (geholt(z) fragt nachtziel.js).
// NA12: Bei der Heimkehr räumt nachtlauf.js das depot im selben Tick ein (Kasse, Lagerhaus, Waffenkammer), letzt.daheim sagt, was wohin kam. Was keinen Platz hat, bleibt liegen, jede Spielstunde ein neuer Versuch (meld.art 'post', dazu daheim).
// NA13 (nachtbericht.js): letzt dazu leute [Kennung der Heimgekehrten], hausart, bewohner [davon tot, alle] (nur, wenn sie an der Tür waren).
// Warum sie heimgehen (grund): recalled, dead (Ziel tot; im Bericht auch: keiner übrig), away, child, street, own, loading, off, not_ready, dawn (niemand hat entschieden), quiet, escaped, won, beaten, scattered (Kampf ohne Ergebnis).
// Spielstand z.gla.na, erst mit dem ersten naLos. Ohne ihn ist nichts anders. Kaputter Stand: Der Trupp fällt weg, seine Leute sind wieder daheim, das Spiel lädt.
// W.wach[k] = Tick, bis zu dem Stadt k nach einem Alarm wachsam ist (auch wachsam(z, k, tag)). Wiederverwendet: Aufbau und Buchungen von wegelager.js (WL3), Reisezeit aus angriffzug.js.
// Kosten: ein Blick alle 20 Ticks, unabhängig von der Weltgröße. Zahlen in daten/nachtzug.json (Vorschläge). Notausschalter ?na=0 oder ?na2=0: niemand zieht los, ein Trupp draußen geht heim; ?na16=0 (nachtziel.js): Häuser wie vor NA16.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',GEH={};
var AUS=/[?&]na2?=0(?![0-9])/.test(Q);
function mod(g,f){if(root[g])return root[g];if(GEH[g])return null;if(NODE){try{return require('./'+f)}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e;GEH[g]=1;return null}}
 if(typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function PERS(){return mod('AT3PERS','personen.js')}
function KA(){return mod('AT3Kampf','kampfanschluss.js')}
function GLA(){return mod('AT3GLAD','gladiatoren.js')}
function RS(){return mod('AT3REISEN','reisen.js')}
function AZ(){return mod('AT3ANGRIFFZUG','angriffzug.js')}
function TOB(){return mod('AT3TOTENBUCH','totenbuch.js')}
function WAF(){return mod('AT3WAFFEN','waffen.js')}
function DWM(){return mod('AT3DWI','dealwithit.js')}
function BAU(){return mod('AT3BAU','bau.js')}
function NR(){return mod('AT3NACHTREGELN','nachtregeln.js')}      // NA0
function ZIEL(){var m=mod('AT3NACHTZIEL','nachtziel.js');return m&&m.haus?m:null}      // NA1
function LERN(){var m=mod('AT3NACHTLERNEN','nachtlernen.js');return m&&m.bucht?m:null}      // NA5
function LAUF(){var m=mod('AT3NACHTLAUF','nachtlauf.js');return m&&!m.AUS?m:null}      // NA12
var STAND=1,TAG=12000,WX=614400,A_ARENA=11,A_FORT=14,M31=2147483647,NRMAX=4194303,BUCH=32,MAX_GEF=60,MAX_HAUS=20000,MAX_RAUB=200;
var HIN=1,WARTET=2,TUER=3,HAUS=4,KAMPF=5,GASSE=6,HEIMWEG=7;
var WAHL=['langsam','schnell','treten','schleichen','still','klinge','vorbei','truhe','raus','kampf','flucht','fenster','dach','warten','vorhang','messer','sandsack','reden','e1','e2','e3'],WIE=['','ziel','vorsichtig','gierig','alle'],MAX_UE=20,MAX_OPFER=200;
var DAT=null;
function lade(){if(NODE)return require('./daten/nachtzug.json');var x=new XMLHttpRequest();x.open('GET','daten/nachtzug.json'+Q,false);x.send();return JSON.parse(x.responseText)}
function D(){return DAT||(DAT=lade())}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length<=n}
function obj(o){return !!o&&typeof o==='object'&&!Array.isArray(o)}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function um(x){return((x%WX)+WX)%WX}
function dxW(a,b){var d=b-a;return d>WX/2?d-WX:d<-WX/2?d+WX:d}
function tagVon(z){return Math.floor(z.tick/TAG)}
function istG(g){return obj(g)&&typeof g.name==='string'&&obj(g.stats)}
function aus(){return AUS||!NR()||NR().AUS}

// ── Beute {gold, waren:[[Ware, Menge]], stuecke:[…]} ──
function leer(){return{gold:0,waren:[],stuecke:[]}}
function istLeer(v){return !v||!v.gold&&!v.waren.length&&!v.stuecke.length}
function mehr(v,id,m){for(var i=0;i<v.waren.length;i++)if(v.waren[i][0]===id){v.waren[i][1]+=m;return}v.waren.push([id,m])}
function rein(v,u){v.gold+=u.gold;u.waren.forEach(function(e){mehr(v,e[0],e[1])});v.stuecke=v.stuecke.concat(u.stuecke);return v}
function okWare(e){return Array.isArray(e)&&e.length>=2&&txt(e[0],40)&&!!e[0]&&ganz(e[1],1,1e7)}
function okStueck(s){return obj(s)&&JSON.stringify(s).length<=2000}
function ausV(u){if(!obj(u))return null;var v={gold:ganz(u.gold,0,1e12)?u.gold:0,waren:[],stuecke:Array.isArray(u.stuecke)?kopie(u.stuecke.filter(okStueck)):[]};if(Array.isArray(u.waren))u.waren.filter(okWare).forEach(function(e){mehr(v,e[0],e[1])});return istLeer(v)?null:v}
// Was die Überlebenden tragen: Gold wiegt nichts, zuerst die Stücke, dann die Waren in der Reihe der Truhen. rest = Einheiten, die im Haus bleiben
function packen(L,mann){var v=leer(),platz=mann*D().jeMann,rest=0;L.forEach(function(e){v.gold+=e.gold;if(!e.stueck)return;if(platz>0){v.stuecke.push(kopie(e.stueck));platz--}else rest++});
 L.forEach(function(e){e.waren.forEach(function(w){var m=Math.min(platz,w[1]);if(m>0)mehr(v,w[0],m);platz-=m;rest+=w[1]-m})});return{v:istLeer(v)?null:v,rest:rest}}

// ── Schon geholt: raub['Ort.Person'] = {t, g, w:{Ware: Menge}}, wächst nach. stk[Kennung] = Kauftag des geholten Stücks: Erst ein späterer Kauf bringt es wieder zu einem Kunden ──
function abzueglich(z,h){var W=z.gla.na,r=W.raub[h.k+'.'+h.nr],g=0,w={};if(r&&z.tick-r.t<=D().nachfuellen){g=r.g;w=Object.assign({},r.w)}
 h.beute.forEach(function(e){var n=Math.min(g,e.gold),s=e.stueck;e.gold-=n;g-=n;
  e.waren=e.waren.map(function(x){var m=Math.min(w[x[0]]|0,x[1]);if(m)w[x[0]]-=m;return[x[0],x[1]-m]}).filter(function(x){return x[1]>0});
  if(s&&W.stk[s.id]!=null&&!(s.tag>W.stk[s.id]))e.stueck=null});return h}
function deckeln(o,max){var ks=Object.keys(o);if(ks.length>max)delete o[ks[0]]}
function merkeRaub(z,b,v){var W=z.gla.na,s=b.k+'.'+b.nr,r=W.raub[s];if(r)delete W.raub[s];if(!r||z.tick-r.t>D().nachfuellen)r={t:z.tick,g:0,w:{}};
 if(v.gold||v.waren.length){r.t=z.tick;r.g+=v.gold;v.waren.forEach(function(e){r.w[e[0]]=(r.w[e[0]]|0)+e[1]});W.raub[s]=r;deckeln(W.raub,MAX_RAUB)}
 v.stuecke.forEach(function(x){if(x.id==null)return;delete W.stk[x.id];W.stk[x.id]=x.tag==null?tagVon(z):x.tag;deckeln(W.stk,2*MAX_RAUB)})}
// für nachtziel.js: {Kennung des Stücks: Kauftag}
function geholt(z){var W=na(z);return W?W.stk:{}}

// ── Stand, Meldungen ──
function neu(){return{n:0,k:0,b:null,depot:null,raub:{},stk:{},wach:{},lern:null,buch:{erledigt:{}},letzt:null,meld:null}}
function na(z){return z&&z.gla&&z.gla.na||null}
function anders(z){z.gla.na.n++;z.gla.zaehler++}
function melde(z,art,q,grund){z.gla.na.meld={tick:z.tick,art:art,q:q,ok:grund?0:1,grund:grund||''};anders(z)}
function wachsam(z,k,tag){var W=na(z);return W&&W.wach[k]>(tag==null?z.tick:Math.max(z.tick,tag*TAG+1000))?1:0}
function alarmiert(z,k,mal){var W=z.gla.na;for(var i in W.wach)if(W.wach[i]<=z.tick)delete W.wach[i];W.wach[k]=Math.max(W.wach[k]|0,z.tick+D().wachsam*(mal||1))}
// NA16: Was die Stadt am Morgen merkt und was dem Trupp nachläuft. Einmal je Nacht, sobald sie das Haus verlassen (oder keiner mehr lebt)
function ganzesHaus(b){return !!(b.N&&b.N.h.ganz)}
function nachDerNacht(z,b){var W=z.gla.na,x=b.N.z,n,R=D().entdeckt,mal=b.laut>=4?1:0;if(!ganzesHaus(b)){if(mal)alarmiert(z,b.k);return}
 n=b.opfer?b.opfer.length:0;if(n>=R[0]||x.ws===1||x.frist>0)mal=1;if(n>=R[1])mal=2;if(mal&&x.ws!==-1)alarmiert(z,b.k,mal);
 var K={};NR().katalog().forEach(function(e){K[e.id]=1});if(!W.ue)W.ue={n:0,l:[]};W.ue.n++;x.ug.forEach(function(id){if(!K[id])return;var i=W.ue.l.indexOf(id);if(i>=0)W.ue.l.splice(i,1);W.ue.l.push(id)});W.ue.l=W.ue.l.slice(-MAX_UE);
 if(x.nh.indexOf('letters')>=0&&!x.vb&&b.ids.length)b.brief=Math.max(D().brief[0],Math.round(b.haus.beute.reduce(function(s,e){return s+(e.gold|0)},0)*D().brief[1]))}
// Beutel anderer Leute sind nicht das Gold des Hausherrn: Sie fehlen beim nächsten Besuch nicht in seinen Truhen
function nurSeins(b,v){if(!ganzesHaus(b))return v;var B=b.N.h.beutel,g=0;b.N.z.tote.forEach(function(nr){if(nr!==b.nr)g+=B[nr]|0});return Object.assign({},v,{gold:Math.max(0,v.gold-g)})}

// ── Wer ist fort? (wie wegelager.js) ──
function weg(z,id){var W=na(z);return !!W&&!!W.b&&W.b.ids.indexOf(+id)>=0}
function gesund(z,id){var r=z.gla.per[id];return !!r&&!!r.g&&!r.g.dead&&!(r.zustand&&r.zustand.tot)&&!r.ruht}
function SMH(z,id){var S=z.smi&&(root.AT3SCHMIED||(typeof module!=='undefined'&&module.exports?require('./schmied.js'):null));return !!S&&S.hilft(z,id)}      // ML1: wer malt (oder Grom hilft), geht nachts nicht auf Tour
function frei(z,id){if(SMH(z,id))return false;var a=z.gla,c=z.per&&PERS().finde(z.per,id),T=a.ar&&a.ar.termin;if(!c||!gesund(z,id)||c.auf===A_FORT||c.auf===A_ARENA||T&&T.ids.indexOf(id)>=0)return false;return !weg(z,id)&&!GLA().unterwegs(z,id)}
function haken(){var A=root.AT3ANGRIFFZUG||(NODE?require('./angriffzug.js'):null);if(!A||A._na)return;var alt=A.weg;A._na=1;A.weg=function(z,id){return weg(z,id)||alt(z,id)}}
// Befehle, die selbst nicht nachsehen (Arena, Angriff): ja = hier abgelehnt
function sperrt(z,art,w){if(art!=='arenaTermin'&&art!=='angriff'||!w.ids.some(function(id){return weg(z,id)}))return false;var a=z.gla,m={tick:z.tick,ok:0,grund:'nobody'};
 if(art==='angriff'){m.ang=1;m.q=w.q}else m.arena=1;if(!a.meld)a.meld=[];a.meld.push(m);if(a.meld.length>8)a.meld.shift();a.zaehler++;return true}
function start(z){return GLA().ludTor(z)||[z.gla.sx,z.gla.sy]}
function fortSchicken(z,ids){var P=PERS(),h=start(z);ids.forEach(function(id){var c=P.finde(z.per,id);P.los(z.per,c);c.auf=A_FORT;P.geh(z,c,h[0],h[1])})}
function freigeben(z,ids){var P=PERS();ids.forEach(function(id){var c=z.per&&P.finde(z.per,id);if(c&&c.auf===A_FORT)P.los(z.per,c)});z.gla.zaehler++}

// ── Wege: gerade Linie von (x0, y0) nach (x, y) zwischen den Ticks ab und an ──
function lage(t,tk){var T=Math.max(1,t.an-t.ab),e=Math.max(0,Math.min(T,tk-t.ab));return tk>=t.an?[t.x,t.y]:[um(t.x0+Math.trunc(dxW(t.x0,t.x)*e/T)),t.y0+Math.trunc((t.y-t.y0)*e/T)]}
function stadt(z,k){if(!z.wg||!RS()||!RS().netzWeltkern(z))return null;var P=RS().netz().pkt;return k*2+1<P.length?[P[k*2],P[k*2+1]]:null}
// nächstes 02:00 (Uhr aus nachtregeln.json) ab Tick t
function nachtAb(t){var u=Math.round(NR().D().uhr*TAG/1440),d=Math.floor(t/TAG)*TAG+u;return d>=t?d:d+TAG}
function saat(z,k,nr,n){return mix((z.wg.seed>>>0)^mix(Math.imul(k+1,0x9e3779b1)^mix(Math.imul(nr+1,0x85ebca6b)^mix(n+0x4e41))))}

// ── Das Haus (NA1), geprüft: {h} oder {grund} ──
function hausVon(z,k,nr,tag){var M=ZIEL(),h=null;if(!M)return{grund:'not_ready'};var X=DWM();if(X&&X.istTot&&X.istTot(z,k,nr))return{grund:'dead'};try{h=M.haus(z,k,nr,tag)}catch(e){if(root.console)console.warn('Night work:',e)}
 if(h&&h.grund&&!h.raeume)return{grund:String(h.grund).slice(0,20)};if(!okHaus(h))return{grund:'not_ready'};h=kopie(h);h.k=k;h.nr=nr;h.wachsam=h.wachsam||wachsam(z,k,tag)?1:0;
 h.beute=h.beute.map(function(e){e=e||{};return{gold:Math.max(0,Math.round(+e.gold||0)),waren:(Array.isArray(e.waren)?e.waren:[]).map(function(w){return[w[0],Math.floor(w[1])]}).filter(okWare),stueck:okStueck(e.stueck)?e.stueck:null}});return{h:abzueglich(z,h)}}
function okHaus(h){return obj(h)&&Array.isArray(h.raeume)&&h.raeume.length>=1&&h.raeume.length<=12&&h.raeume.every(function(r){return obj(r)&&txt(r.art,20)&&Array.isArray(r.schlaefer)&&r.schlaefer.length<=20&&r.schlaefer.every(function(i){return ganz(i,0,NRMAX)})})&&
 Array.isArray(h.schloss)&&Array.isArray(h.beute)&&h.beute.length<=16&&ganz(h.ziel,0,h.raeume.length-1)&&(h.ue==null||okUe(h.ue))&&h.raeume.every(function(r){return r.wach==null||okWach(r.wach)})&&(h.beutel==null||obj(h.beutel)&&Object.keys(h.beutel).every(function(k){return ganz(h.beutel[k],0,1e9)}))&&JSON.stringify(h).length<=MAX_HAUS}

// ── Ablauf ──
function lebende(z,ids){return ids.filter(function(id){return !!z.gla.per[id]})}
function heim(z,b,grund){var h=start(z),L=lage(b,z.tick),t=b.st===HIN?Math.min(b.weg,Math.max(20,z.tick-b.ab)):b.weg;
 if(b.N){var P=packen(NR().beute(b.N),b.ids.length);b.v=P.v;b.rest=P.rest;if(P.v)merkeRaub(z,b,nurSeins(b,P.v));nachDerNacht(z,b)}
 b.grund=grund;b.st=HEIMWEG;b.kampf=null;b.frist=0;b.x0=L[0];b.y0=L[1];b.x=um(h[0]);b.y=h[1];b.ab=z.tick;b.an=z.tick+t;anders(z)}
// NA13, für den Tagesbericht: [Tote, die hier wohnten oder wachten, alle Bewohner samt Hauswachen]
function bewohner(b){var h=b.haus,da={},n=0;function w(nr){if(ganz(nr,0,NRMAX)&&!da[nr]){da[nr]=1;n++}}w(b.nr);(Array.isArray(h.wache)?h.wache:[]).forEach(w);h.raeume.forEach(function(r){r.schlaefer.forEach(w);(r.wach||[]).forEach(function(e){w(e.nr)})});return[(b.opfer||(b.tot?[b.nr]:[])).filter(function(nr){return da[nr]}).length,n]}
function ende(z,b){var W=z.gla.na,N=b.N,zu={},v=b.v;if(N&&b.ids.length){var A=NR().lerne(N);b.ids.forEach(function(id){if(A[id]&&Object.keys(A[id]).length)zu[id]=A[id]})}
 if(Object.keys(zu).length){if(!W.lern)W.lern={};for(var id in zu){var e=W.lern[id]||(W.lern[id]={});for(var f in zu[id])e[f]=Math.round(((e[f]||0)+zu[id][f])*10)/10}}
 if(b.ids.length){freigeben(z,b.ids);if(v)W.depot=rein(W.depot||leer(),v)}else v=null;
 W.letzt={q:b.q,k:b.k,nr:b.nr,name:b.name,ort:b.ort,grund:b.grund,tot:b.tot,laut:b.laut,wahlen:N?N.n:0,beute:v?{gold:v.gold,waren:kopie(v.waren),stuecke:v.stuecke.length}:null,rest:b.rest,gelernt:kopie(zu),tote:b.tote,heim:b.ids.length,tag0:Math.floor(b.los/TAG),tag:tagVon(z),leute:b.ids.slice(),hausart:b.haus?String(b.haus.id||'').slice(0,20):''};if(N)W.letzt.bewohner=bewohner(b);
 if(ganzesHaus(b)){W.letzt.opfer=(b.opfer||[]).map(function(nr){return{nr:nr,name:String(b.haus.namen&&b.haus.namen[nr]||'').slice(0,80)}});W.letzt.ueberraschungen=N.z.ug.slice();W.letzt.ruhm=b.tot&&!N.z.nat&&N.z.nh.indexOf('no-glory')<0?1:0;if(b.brief&&b.ids.length){W.letzt.brief=b.brief;W.brief=(W.brief||[]).concat([[z.tick+TAG,b.brief]]).slice(-MAX_UE)}}
 W.b=null;var D12=v&&LAUF()?LAUF().raeume(z,W):null;if(D12)W.letzt.daheim=D12;anders(z);lernen(z,W)}
function lernen(z,W){var L=W.lern&&LERN(),o={},n=0;if(!L)return;for(var id in W.lern)if(z.gla.per[id]){o[id]=W.lern[id];n++}W.lern=null;if(n)L.bucht(z,o);anders(z)}
function aufloesen(z,b){b.ids=[];if(b.v)b.v.stuecke.forEach(function(s){delete z.gla.na.stk[s.id]});b.v=null;b.grund='dead';if(b.N&&b.st!==HEIMWEG)nachDerNacht(z,b);else if(b.laut>=4)alarmiert(z,b.k);ende(z,b)}

var VOR=false;
function schritt(z){var W=na(z);if(!W||z.tick%20)return;haken();
 if(W.los){freigeben(z,z.per?z.per.p.map(function(c){return c.id}).filter(function(id){return !weg(z,id)&&!GLA().unterwegs(z,id)}):[]);delete W.los}
 if(W.brief){var da=W.brief.filter(function(e){return e[0]<=z.tick});if(da.length){W.depot=W.depot||leer();da.forEach(function(e){W.depot.gold+=e[1]});W.brief=W.brief.filter(function(e){return e[0]>z.tick});if(!W.brief.length)delete W.brief;anders(z)}}
 if(W.depot&&z.tick%500===0&&LAUF()){var P12=LAUF().raeume(z,W);if(P12){melde(z,'post','','');W.meld.daheim=P12}}      // NA12: Briefgeld, Liegengebliebenes, Beute aus Ständen vor NA12
 if(W.lern)lernen(z,W);var b=W.b;if(!b)return;
 if(!VOR){VOR=true;var V=aus()?null:ZIEL();if(V&&V.bereit)V.bereit().then(null,function(){})}      // NA1: Daten laden, solange der Trupp noch läuft (nach dem Laden eines Spielstands)
 var L=lebende(z,b.ids);if(L.length<b.ids.length){b.ids=L;anders(z)}if(!L.length){aufloesen(z,b);return}
 var d=tagVon(z);b.ids.forEach(function(id){var r=z.gla.per[id];if(r.fut!==d)r.fut=d});      // wer fort ist, trainiert nicht (training.js, wie fuhren.js)
 if(b.st===HEIMWEG){if(z.tick>=b.an)ende(z,b);return}
 if(aus()){if(b.N&&(b.st===KAMPF||b.st===GASSE))b.N=NR().nachKampf(b.N,{sieg:false,ids:b.ids})||b.N;heim(z,b,'off');return}
 if(b.st===HIN){if(z.tick<b.an)return;b.st=WARTET;b.nacht=nachtAb(z.tick);anders(z);pruefen(z,b,false);return}
 if(b.st===WARTET){if(z.tick>=b.nacht)pruefen(z,b,true);return}
 if(b.st===KAMPF||b.st===GASSE){if(z.tick>=b.frist){b.N=NR().nachKampf(b.N,{sieg:false,ids:b.ids})||b.N;heim(z,b,'scattered')}return}
 if(b.st===TUER&&!b.N.n&&DWM()&&DWM().istTot&&DWM().istTot(z,b.k,b.nr)){heim(z,b,'dead');return}
 if(b.wie){while((b.st===TUER||b.st===HAUS)&&z.tick>=b.tuer+(b.N.z.u-NR().D().uhr)*TAG/1440){var w=NR().allein(b.N,b.wie);if(!w||!entscheide(z,b,w))break}return}
 if(z.tick>=b.frist)verlassen(z,b)}
// Ist das Ziel noch da? Beim Ankommen und um 02:00; dann steht der Trupp an der Tür. Laden die Daten von NA1 noch, wartet er bis zum Morgen
function pruefen(z,b,tuer){var o=hausVon(z,b.k,b.nr,Math.floor(b.nacht/TAG));if(o.grund==='loading'){if(tuer&&z.tick>=b.nacht+D().geduld)heim(z,b,'loading');return}if(o.grund){heim(z,b,o.grund);return}if(!tuer)return;
 var T=b.ids.map(function(id){return{id:id,w:NR().werte(z.gla.per[id].g)}}),N=NR().neu(o.h,T,b.sd);if(!N){heim(z,b,'not_ready');return}
 if(N.h.ganz&&dazwischen(z,b,o.h,N))N=NR().neu(o.h,T,b.sd);
 b.haus=o.h;b.N=N;b.tuer=z.tick;b.st=TUER;b.frist=z.tick+D().geduld;anders(z)}

// NA16: Was in dieser Nacht dazwischenkommt, einmal an der Tür gefragt und im Haus festgehalten. Geht dabei etwas schief, bleibt es eine ruhige Nacht
function dazwischen(z,b,h,N){var M=ZIEL(),W=z.gla.na,U=null;if(!M||!M.ueberraschungen)return false;
 try{U=M.ueberraschungen(z,h,{N:N,sd:b.sd,tag:Math.floor(b.nacht/TAG),naechte:W.ue?W.ue.n:0,zuletzt:W.ue?W.ue.l:[],leute:b.ids.map(function(id){var p=z.gla.per[id];return{id:id,g:p.g,her:p.her,geb:p.geb}})})}catch(e){if(root.console)console.warn('Night work:',e)}
 if(!U||!U.ue.length&&!U.wach.length)return false;var alt=kopie(h);h.ue=kopie(U.ue);U.wach.forEach(function(w){var r=h.raeume[w.raum];r.wach=(r.wach||[]).concat({nr:w.nr,art:w.art,nach:w.nach,warum:w.warum})});h.namen=Object.assign({},U.namen,h.namen);
 if(okHaus(h))return true;for(var k in h)delete h[k];Object.assign(h,alt);return false}

// ── Eine Entscheidung (Regeln: nachtregeln.js tu). Falsch, wenn sie gerade nicht geht ──
// Wer ist seit dem Stand alt neu gestorben? Im ganzen Haus jeder aus z.tote, sonst nur das Ziel
function neueTote(b,alt){var x=b.N.z;return x.tote?x.tote.filter(function(nr){return alt.tote.indexOf(nr)<0}):x.tot&&!alt.tot?[b.nr]:[]}
function entscheide(z,b,id,wer,wen){var e=NR().tu(b.N,id,wer,wen),alt=b.N.z,T;if(!e)return false;b.N=e.N;var N=e.N;b.laut=Math.max(b.laut,N.z.g);T=neueTote(b,alt);if(T.length)totBuchen(z,b,T);
 if(!N.z.aus){b.st=N.z.r>=0?HAUS:TUER;b.frist=z.tick+D().geduld;anders(z)}
 else if(N.z.aus==='kampf'||N.z.aus==='gestellt')kaempfen(z,b);
 else heim(z,b,N.z.aus==='entwischt'?'escaped':b.muede?'dawn':'quiet');return true}
// Niemand hat entschieden: leise gehen, notfalls fliehen, mit denselben Würfen wie sonst
function verlassen(z,b){b.muede=1;for(var i=0;i<20&&(b.st===TUER||b.st===HAUS);i++)if(!entscheide(z,b,b.N.z.w?NR().allein(b.N,'ziel'):'raus'))break}
// Wer steht gegenüber? Im Haus alle auf dem Weg, die Hauswachen und bei Stufe 4 die Stadtwache, in der Gasse die Stadtwache (ohne Garnison: wer im Haus wach ist)
function gegner(z,b){var h=b.haus,X=DWM(),tot=function(nr){return !!X&&!!X.istTot&&X.istTot(z,b.k,nr)},L=[],S=[],i,w=function(a,n,wer){for(i=0;i<n;i++){var nr=Array.isArray(wer)&&ganz(wer[i],0,NRMAX)?wer[i]:null;if(nr===null||!da[nr]&&!tot(nr))L.push({art:a,nr:nr});if(nr!==null)da[nr]=1}},da={};da[b.nr]=1;
 if(b.N.z.aus==='gestellt')w('stadtwache',h.stadtwache|0,h.stadt);
 if(!L.length){if(ganzesHaus(b))NR().feinde(b.N).forEach(function(e){if(e.nr===null||!tot(e.nr)){L.push({art:e.art,nr:e.nr});if(e.nr!==null)da[e.nr]=1}});else{if(!tot(b.nr))L.push({art:'ziel',nr:b.nr});w('wache',h.wachen|0,h.wache);h.raeume.forEach(function(r){r.schlaefer.forEach(function(nr){if(!da[nr]&&!tot(nr))S.push({art:'haus',nr:nr});da[nr]=1})});L=L.concat(S)}if(b.N.z.g>=4&&b.N.z.aus==='kampf')w('stadtwache',h.stadtwache|0,h.stadt)}
 return L.slice(0,D().gegner)}
function kaempfen(z,b){var G=gegner(z,b),gasse=b.N.z.aus==='gestellt',alt=b.N.z,T;
 if(!G.length){b.N=NR().nachKampf(b.N,{sieg:true,ids:b.ids})||b.N;T=neueTote(b,alt);if(T.length)totBuchen(z,b,T);heim(z,b,gasse?'escaped':'won');return}      // niemand da, der sie aufhält
 if(!(ganzesHaus(b)&&b.N.z.ws===-1))alarmiert(z,b.k);b.st=gasse?GASSE:KAMPF;b.frist=z.tick+D().kampf;b.kampf={i:b.N.n,seed:mix(b.N.sd^Math.imul(b.N.n+1,0x9e3779b1))||1,ort:gasse?'gasse':'raum',raum:Math.max(0,b.N.z.r),ids:b.ids.slice(),gegner:G};anders(z)}
// Tote fehlen in ihrer Stadt und werden ersetzt wie nach einem Angriff (dealwithit.js, Preis 0). Wer schon tot ist, stirbt nicht noch einmal
function totBuchen(z,b,L){var X=DWM(),da={},T;if(L.indexOf(b.nr)>=0)b.tot=1;if(!b.opfer)b.opfer=[];L.forEach(function(nr){if(b.opfer.indexOf(nr)<0&&b.opfer.length<MAX_OPFER)b.opfer.push(nr)});if(!X||X.AUS)return;T=L.filter(function(nr){if(da[nr]||X.istTot(z,b.k,nr))return false;da[nr]=1;return true});if(!T.length)return;if(!z.bau&&BAU())z.bau=BAU().neu();
 for(var i=0;i<T.length;i+=12){var t=T.slice(i,i+12);X.befehl(z,'dwi',{k:b.k,h:'angreifen',a:'',q:b.q,ziel:{art:'person',id:'p'+b.nr},preis:0,per:[],gef:[],ein:[],ger:[],bez:[],kon:[],pat:[],tot:t,nf:t.map(function(n){return[n,-1]})},null)}}

// ── Befehle ──
function okIds(L){return Array.isArray(L)&&L.length>=1&&L.length<=5&&L.every(function(i,j){return ganz(i,1,M31)&&L.indexOf(i)===j})}
function okQ(w){return obj(w)&&txt(w.q,40)&&!!w.q}
var ARTEN={
 naLos:function(w){return okQ(w)&&ganz(w.k,0,1048575)&&ganz(w.nr,0,NRMAX)&&okIds(w.ids)&&WIE.indexOf(w.wie)>=0},
 naTu:function(w){return okQ(w)&&ganz(w.i,0,1000)&&WAHL.indexOf(w.id)>=0&&(w.wer==null||ganz(w.wer,1,M31))&&(w.wen==null||ganz(w.wen,0,NRMAX))},
 naErgebnis:function(w){return okQ(w)&&ganz(w.i,0,1000)&&ganz(w.sieger,-1,2)&&Array.isArray(w.einheiten)&&w.einheiten.length<=5&&w.einheiten.every(function(e){return obj(e)&&txt(e.key,40)&&(e.g===null||istG(e.g))})&&
  (w.tote==null||Array.isArray(w.tote)&&w.tote.length<=24&&w.tote.every(function(i){return ganz(i,0,NRMAX)}))&&(w.flucht==null||w.flucht===0||w.flucht===1&&w.sieger!==0)&&KA().killsOk(w.wk)},
 naHeim:function(w){return okQ(w)}};
function befehl(z,art,w){var a=z.gla;if(!a||!a.platz||!ARTEN[art])return;var W=a.na;if(!W){if(art!=='naLos')return;W=a.na=neu()}haken();
 if(art==='naLos'){melde(z,art,w.q,losziehen(z,W,w));return}
 var b=W.b;if(!b||b.q!==w.q)return;
 if(art==='naErgebnis'){if((b.st===KAMPF||b.st===GASSE)&&b.kampf.i===w.i)ergebnis(z,W,b,w);return}
 if(art==='naTu'){if((b.st!==TUER&&b.st!==HAUS)||b.N.n!==w.i)return;melde(z,art,w.q,aus()?'off':b.wie?'auto':entscheide(z,b,w.id,w.wer,w.wen)?'':'invalid');return}
 var g=b.st===HEIMWEG?'going_home':b.st===KAMPF||b.st===GASSE?'fight':b.st===HAUS||b.N&&b.N.n?'inside':'';if(!g)heim(z,b,'recalled');melde(z,art,w.q,g)}
function losziehen(z,W,w){if(aus())return'off';if(W.b)return'busy';if(W.letzt&&W.letzt.q===w.q)return'invalid';if(!z.per||!w.ids.every(function(id){return frei(z,id)}))return'nobody';
 var p=stadt(z,w.k);if(!p)return'no_town';var h=start(z),t=AZ().ticks(AZ().weit(h,p)),o=hausVon(z,w.k,w.nr,Math.floor(nachtAb(z.tick+t)/TAG));if(o.grund)return o.grund;fortSchicken(z,w.ids);
 W.b={q:w.q,k:w.k,nr:w.nr,name:String(o.h.name||'').slice(0,80),ort:txt(o.h.ort,80)?o.h.ort:'',wie:w.wie,st:HIN,ids:w.ids.slice(),sd:saat(z,w.k,w.nr,W.k),los:z.tick,x:um(p[0]),y:p[1],x0:um(h[0]),y0:h[1],ab:z.tick,an:z.tick+t,weg:t,nacht:0,tuer:0,frist:0,
  haus:null,N:null,kampf:null,v:null,rest:0,tot:0,laut:0,muede:0,grund:'',tote:[],opfer:[]};W.k++;return''}

// ── Ergebnis: genau einmal (Stand 5 oder 6, Nummer, Buch). Wer nach einer Niederlage liegt, ist verloren ──
function ergebnis(z,W,b,w){var a=z.gla,P=PERS(),K=b.kampf,k={},id='na'+W.k+'.'+K.i,name='Night work',ort=b.ort||'a dark alley',skulls=ganz(b.haus.skulls,0,9)?b.haus.skulls:0,sieg=w.sieger===0;
 K.ids.forEach(function(i){var p=a.per[i];if(p&&p.g&&p.g.id!=null)k[String(p.g.id)]=p});
 var E=w.einheiten.filter(function(e){return k[e.key]}).map(function(e){var da=!sieg&&!!e.unten&&!e.tot;return{key:e.key,g:e.g,tot:!!e.tot||da,unten:!!e.unten,leben:+e.leben||0,verletzt:!!e.verletzt,schwer:!!e.schwer,
  verletzungen:Array.isArray(e.verletzungen)?e.verletzungen:[],ursache:da?'Left behind':txt(e.ursache,120)?e.ursache:'',toeter:e.toeter,waffe:e.waffe}});
 if(!KA().zurueckschreiben(W.buch,{id:id,ch:{z:z,art:'nacht',sg:w.sieger,w:w.einheiten,tag:tagVon(z),kampf:name,skulls:skulls,sieg:sieg}},{auftrag:id,sieger:w.sieger,zeit:0,einheiten:E},k))return;
 var ks=Object.keys(W.buch.erledigt);if(ks.length>BUCH)ks.slice(0,ks.length-BUCH).forEach(function(x){delete W.buch.erledigt[x]});
 if(WAF()&&w.wk)WAF().ausErgebnis(z,K.ids,w,{ort:ort});      // Kills und Träger je Waffe, vor dem Streichen der Toten
 var da={};E.forEach(function(e){da[e.key]=e});
 K.ids.forEach(function(i){var p=a.per[i],e=p&&p.g&&da[String(p.g.id)];if(!e)return;p.gv=(p.gv|0)+1;
  if(e.tot||p.g.dead){p.g.dead=true;var nm=String(p.g.name||'?').slice(0,80),r=a.ar;if(TOB())TOB().eintragen(z,{g:p.g,r:p,pid:i,e:e,ursache:e.ursache,ort:ort,kampf:name,skulls:skulls});
   if(P.finde(z.per,i))P.weg(z,i);delete a.per[i];b.tote.push(nm);if(r&&r.gef){r.gef.push({name:nm,ursache:e.ursache,tag:tagVon(z),kampf:name,skulls:skulls});if(r.gef.length>MAX_GEF)r.gef.shift()}return}
  if(!e.g)return;var hp=Math.round(e.leben);p.hp=hp>=0&&hp<=100?hp:100;p.ruht=e.schwer?1:0});
 b.ids=lebende(z,b.ids);sieg=sieg&&b.ids.length>0;var alt=b.N.z;b.N=NR().nachKampf(b.N,{sieg:sieg,ids:b.ids,flucht:!sieg&&w.flucht===1})||b.N;totBuchen(z,b,neueTote(b,alt).concat(w.tote||[]));
 if(!b.ids.length){aufloesen(z,b);return}heim(z,b,sieg?'won':w.flucht===1?'escaped':'beaten')}

// ── Auskunft ──
// kurz: Meldung bei jeder Änderung (Ereignis at3:nacht), null = noch nie ein Einsatz, st 0 = niemand draußen. x0, y0, ab, x, y, an = laufende Strecke (lage(t, tick)); zur Stadt oder heim
function kurz(z){var W=na(z);if(!W)return null;var b=W.b,R={n:W.n,st:b?b.st:0,depot:W.depot,letzt:W.letzt,meld:W.meld};
 if(b){['q','k','nr','name','ort','wie','ids','an','ab','x','y','x0','y0','nacht','frist','haus','N','kampf','rest','tot','laut','grund','tote'].forEach(function(k){R[k]=b[k]});R.beute=b.v;if(ganzesHaus(b))R.opfer=b.opfer||[]}return kopie(R)}
// Frage „nacht“: wie oben, im Kampf dazu die 1.0-Daten der Kämpfer
function daten(z){var R=kurz(z);if(R&&R.kampf)R.kader=R.kampf.ids.map(function(id){var p=z.gla.per[id];return p&&p.g?kopie({pid:id,gv:p.gv|0,g:p.g,her:p.her,geb:p.geb,hp:p.hp==null?100:p.hp}):null}).filter(Boolean);return R}
// Für NA12: Was daheim am Tor liegt, genau einmal abholen (null = nichts da)
function nimmDepot(z){var W=na(z),v=W&&W.depot;if(!v)return null;W.depot=null;anders(z);return v}

// ── Fingerabdruck und Spielstand ──
// Nur eine Absage, nie ein Einsatz: nichts zu speichern, Fingerabdruck wie ohne
function nichts(W){return !W||!W.b&&!W.k&&!W.letzt&&!W.depot&&!W.lern&&!W.los}
function abdruck(W,f){if(nichts(W))return;var s=JSON.stringify(stand(W)),h=0x811c9dc5;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);f(-7861);f(h|0)}
function stand(W){if(nichts(W))return null;var r=kopie({format:STAND,n:W.n,k:W.k,b:W.b,depot:W.depot,raub:W.raub,stk:W.stk,wach:W.wach,lern:W.lern,buch:W.buch,letzt:W.letzt});if(W.los)r.los=1;if(W.ue)r.ue=kopie(W.ue);if(W.brief)r.brief=kopie(W.brief);return r}
function okN(N){if(!obj(N)||!obj(N.h)||!obj(N.z)||!Array.isArray(N.p)||!Array.isArray(N.t)||!N.t.length||!Array.isArray(N.h.raeume)||!N.h.raeume.length||!Array.isArray(N.h.schloss)||!Array.isArray(N.h.beute)||!Array.isArray(N.z.tw))return false;
 return N.t.every(function(m){return obj(m)&&ganz(m.id,1,M31)&&obj(m.w)&&['s','l','k','f'].every(function(f){return typeof m.w[f]==='number'})})&&ganz(N.n,0,1000)&&ganz(N.wn,0,1000)&&ganz(N.sd,0,4294967295)&&ganz(N.z.r,-1,N.h.raeume.length-1)&&ganz(N.z.g,0,4)&&ganz(N.z.u,0,1440)&&txt(N.z.aus,12)&&(!N.h.ganz||okGanz(N))}
// NA16: alles, worauf sich der zweite Teil von nachtregeln.js verlässt
function nrn(L,n){return Array.isArray(L)&&L.length<=(n||60)&&L.every(function(i){return ganz(i,0,NRMAX)})}
function okGanz(N){var h=N.h,x=N.z,e=x.er;return obj(h.beutel)&&ganz(h.nr,0,NRMAX)&&ganz(h.wachen,0,60)&&Array.isArray(h.wache)&&okUe(h.ue)&&h.raeume.every(function(r){return okWach(r.wach)})&&Array.isArray(h.leute)&&h.leute.length>0&&h.leute.every(function(p){return Array.isArray(p)&&ganz(p[0],0,NRMAX)&&ganz(p[1],-1,11)})&&
 nrn(x.tote)&&nrn(x.fort)&&nrn(x.wf)&&obj(x.bv)&&['ug','si','nh'].every(function(f){return Array.isArray(x[f])&&x[f].length<=60&&x[f].every(function(s){return txt(s,40)})})&&Array.isArray(x.pl)&&x.pl.every(obj)&&Array.isArray(x.wn)&&x.wn.every(function(w){return obj(w)&&ganz(w.nr,0,NRMAX)&&txt(w.art,20)&&ganz(w.raum,0,11)})&&
 ['frist','fs','lm','tl'].every(function(f){return ganz(x[f],0,2880)})&&['dn','hh','zh','tz','sk','ws'].every(function(f){return ganz(x[f],-1,16)})&&ganz(x.gb,-1e9,1e12)&&
 (e===null||obj(e)&&(e.art==='wach'?!!NR().D().wach.arten[e.id]&&nrn(e.nrs)&&Array.isArray(e.x):(e.art==='ue'||e.art==='zeuge')&&txt(e.id,40)))}
function okWach(L){return Array.isArray(L)&&L.length<=12&&L.every(function(w){return obj(w)&&ganz(w.nr,0,NRMAX)&&!!NR().D().wach.arten[w.art]&&(w.nach==null||txt(w.nach,40))})}
function okUe(L){return Array.isArray(L)&&L.length<=12&&L.every(function(u){return obj(u)&&txt(u.id,40)&&ganz(u.raum,-1,11)&&(u.nr==null||ganz(u.nr,0,NRMAX))})}
function okKampf(K,b){return obj(K)&&K.i===b.N.n&&ganz(K.seed,1,4294967295)&&K.ort===(b.st===GASSE?'gasse':'raum')&&ganz(K.raum,0,12)&&okIds(K.ids)&&Array.isArray(K.gegner)&&K.gegner.length>0&&K.gegner.every(function(g){return obj(g)&&txt(g.art,12)&&(g.nr===null||ganz(g.nr,0,NRMAX))})}
function okTrupp(b){return obj(b)&&okQ(b)&&ganz(b.st,HIN,HEIMWEG)&&okIds(b.ids)&&ganz(b.k,0,1048575)&&ganz(b.nr,0,NRMAX)&&WIE.indexOf(b.wie)>=0&&ganz(b.sd,0,4294967295)&&ganz(b.x,0,WX-1)&&ganz(b.x0,0,WX-1)&&
 ['y','y0','ab','an','los','weg','nacht','tuer','frist','rest'].every(function(k){return ganz(b[k],0,M31)})&&ganz(b.laut,0,4)&&txt(b.name,80)&&txt(b.ort,80)&&txt(b.grund,20)&&Array.isArray(b.tote)&&b.tote.every(function(s){return txt(s,80)})&&(b.opfer==null||nrn(b.opfer,MAX_OPFER))&&(b.brief==null||ganz(b.brief,0,1e9))&&
 (b.st<TUER?b.N===null:b.st===HEIMWEG&&b.N===null||okN(b.N)&&okHaus(b.haus))&&(b.st===KAMPF||b.st===GASSE?okKampf(b.kampf,b):b.kampf===null)&&(b.v===null||!!ausV(b.v))}
// Nie ein Grund, das Spiel nicht zu laden: Was unlesbar ist, fällt weg. los = beim nächsten Blick ist jeder wieder daheim, der als fort gilt, ohne irgendwo dabei zu sein
function ausStand(d){if(d==null)return null;var W=neu(),k;if(!obj(d)){W.los=1;return W}
 var ok=d.format===STAND&&obj(d.buch)&&obj(d.buch.erledigt);W.n=ganz(d.n,0,M31)?d.n:0;W.k=ganz(d.k,0,M31)?d.k:0;if(ok)W.buch.erledigt=kopie(d.buch.erledigt);
 if(d.b!=null){if(ok&&okTrupp(d.b)){W.b=kopie(d.b);if(W.b.v)W.b.v=ausV(d.b.v)}else W.los=1}if(!ok||d.los)W.los=1;
 W.depot=ausV(d.depot);if(obj(d.letzt)&&txt(d.letzt.q,40))W.letzt=kopie(d.letzt);
 if(obj(d.wach))for(k in d.wach)if(/^\d+$/.test(k)&&ganz(d.wach[k],0,M31))W.wach[k]=d.wach[k];
 if(obj(d.raub))for(k in d.raub){var r=d.raub[k];if(/^\d+\.\d+$/.test(k)&&obj(r)&&ganz(r.t,0,M31)&&ganz(r.g,0,1e12)&&obj(r.w))W.raub[k]={t:r.t,g:r.g,w:kopie(r.w)}}
 if(obj(d.stk))for(k in d.stk)if(ganz(d.stk[k],0,M31))W.stk[k]=d.stk[k];
 if(obj(d.lern))for(k in d.lern)if(/^\d+$/.test(k)&&obj(d.lern[k])&&Object.keys(d.lern[k]).every(function(f){return typeof d.lern[k][f]==='number'})){if(!W.lern)W.lern={};W.lern[k]=kopie(d.lern[k])}
 if(obj(d.ue)&&ganz(d.ue.n,0,M31)&&Array.isArray(d.ue.l))W.ue={n:d.ue.n,l:d.ue.l.filter(function(s){return txt(s,40)}).slice(-MAX_UE)};
 if(Array.isArray(d.brief)){var B=d.brief.filter(function(e){return Array.isArray(e)&&ganz(e[0],0,M31)&&ganz(e[1],0,1e9)}).slice(0,MAX_UE);if(B.length)W.brief=B.map(function(e){return[e[0],e[1]]})}
 return W}

haken();
var API={get AUS(){return AUS},schalter:function(v){AUS=!!v},STAND:STAND,ARTEN:ARTEN,D:D,neu:neu,befehl:befehl,schritt:schritt,weg:weg,frei:frei,sperrt:sperrt,lage:lage,kurz:kurz,daten:daten,wachsam:wachsam,geholt:geholt,nimmDepot:nimmDepot,saat:saat,abdruck:abdruck,stand:stand,ausStand:ausStand};
if(NODE)module.exports=API;else root.AT3NACHTZUG=API;
})(typeof self!=='undefined'?self:this);
