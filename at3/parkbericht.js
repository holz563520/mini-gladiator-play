// WAS DIE DATEI TUT: Parkbericht „Crowd Complaints“ des Arena-Parks (AT3 Schritt N12g2, AT3_NEUAUSRICHTUNG.md 3.4 „Parkbericht“). Wie bei RollerCoaster Tycoon
// sagen die Besucher, was sie stört; gezählt wird nach acht Ursachen: queue (Schlange zu lang), hunger, thirst, latrine, exit (Ausgang nicht gefunden),
// crowd (Gedränge, ausverkauft), dirt (Dreck), boredom (Langeweile). Überschreitet eine Ursache an einem Spieltag ihre Schwelle, legt der Baumeister daraus einen
// Vorschlag mit Begründung aus dem Bericht an (Idee + Zahl + Besucher des Tags). Texte und Gedanken der Besucher (kurze englische Sätze) zeigt das Spiel aus
// sprache/parkbericht-en.json; hier nur Zahlen und Kennungen. Dieselben Zahlen liest später das Crowd Ledger (N14b) über kurz(), nichts entsteht doppelt.
// Seit N12fb: Vorschläge stehen am Plantisch (Bauvorschlag mit Geistervorschau für Buden und Latrine, sonst Rat); Annehmen und Ablehnen über weg() (Befehle ebBauen,
// pbWeg in einzelbau.js), Später nur am Plantisch. Buden zählt einzelbau.js aus dem Komplettbau (fertig und im Bau). Der Reiter „Complaints“ bleibt vorgemerkt.
// Ursachen aus dem, was der Park heute wirklich hat (besucher.js, attraktion.js, arena.js): Schlange über Q_WARTE Ticks, mehr Wartende als die Schleife fasst,
// kein Platz frei (ausverkauft), Arena zu oder Kampf abgesagt (umsonst angestanden), schwacher Kampf (höchstens 1 Totenkopf), Leichen liegen noch,
// Ankunftsweg größtenteils ohne gebauten Weg, kein Ausgangshäuschen bzw. kein Heimweg. Hunger, Durst und Latrine: Buden kann der Park noch nicht bauen
// (N12e/N12g); buden(z) zählt sie, sobald es sie gibt (Haken budenQuelle), bis dahin melden Gehende sie mit fester Wahrscheinlichkeit.
// Ereignisgesteuert: läuft nur, solange Zuschauer da sind (arena.js, große Arena), einmal je Sekunde (20 Ticks), je Zuschauer ein Blick; Zufall fest aus
// Termin, Zuschauer und Ursache (kein Spielstrom wird berührt). Keine Wirkung auf Spiel, Gold oder Besucher (keine Gameplay-/Balanceänderung).
// Nur der angesehene Park rechnet aus Figuren (heute gibt es einen Park); weitere Parks bekommen ihn als Zahl mit N12h/N14 (Regeln 13, 14).
// Kerne: nur Weltkern. Kosten je Sekunde fest je Zuschauer (höchstens besucher.js MAX_V), je Termin ein Blick je Ankunftsweg; nichts hängt von der Weltgröße ab.
// Zustand z.pb im Spielstand (kern.js), nicht im Fingerabdruck (reiner Bericht). Notausschalter ?n12g2=0 (nichts wird gezählt, Arenakarte wie vorher).
// Alle Zahlen sind Vorschläge (Regel 11). Wiederverwendet: Zustände und Wege der Zuschauer (besucher.js AR2a), Schleife (attraktion.js kette), Leichen (arena.js G9d3),
// Wegtypen (bau.js wegTyp), Muster für Zustand/Spielstand wie einkauf.js (N12b1).
// SB1a: auch die Gäste des Parkbetriebs (parkbetrieb.js) melden über parkGast/parkMeld; kurz() enthält dann betrieb (Gäste, Einnahmen heute/gestern).
(function(root){
'use strict';
function BAU(){return root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null)}
function BES(){return root.AT3BES||(typeof module!=='undefined'&&module.exports?require('./besucher.js'):null)}
var STAND=1, TAG=12000, M31=2147483647, MAX_V=2048, MAX_GED=8, MAX_VOR=4, TAGE=7;
var U=['queue','hunger','thirst','latrine','exit','crowd','dirt','boredom'], NU=U.length;
var Q_=0, HU=1, DU=2, LA=3, EX=4, CR=5, DR=6, BO=7;
// Vorschläge (Regel 11)
var Q_WARTE=750;                                  // Ticks in der Schlange, ab denen gemurrt wird (1,5 Spielstunden)
var P_HUNGER=35, P_DURST=45, P_LATRINE=30;       // % der Gehenden ohne passende Bude im Park
var KUNDEN=60;                                    // Besucher je Bude, darüber murrt der Überschuss im gleichen Verhältnis
var P_LEICHE=10, P_LEICHE_MAX=40;                // % je liegende Leiche, höchstens
var P_DRECK=25, DRECK_ANTEIL=50;                 // % der Ankommenden, wenn mehr als 50 % ihres Wegs kein gebauter Weg ist
var P_LANG=30;                                    // % der Gehenden nach einem Kampf mit höchstens 1 Totenkopf
var SCHWELLE=[12,10,10,10,5,10,10,10];           // Meldungen je Spieltag, ab denen der Baumeister etwas vorschlägt
var PAUSE=2;                                      // Spieltage, bis dieselbe Ursache wieder einen Vorschlag bringt
var AUS=!!(root.location&&/[?&]n12g2=0/.test(root.location.search||''));
var budenQuelle=null;                             // N12e/N12g: function(z) → {essen, trinken, latrine} (Buden im Park); bis dahin keine
function nul(){var a=[];for(var i=0;i<NU;i++)a.push(0);return a}
function neu(){return{format:STAND,tag:-1,heute:nul(),bes:0,hist:[],ges:nul(),gesBes:0,ged:[],vor:[],nv:1,letzt:nul().map(function(){return -99}),tid:'',m:{},zaehler:0}}
// Zufall fest aus Termin, Zuschauer und Ursache (FNV-1a), 0–99
function h100(s,id,u){var h=2166136261,i,t=s+':'+id+':'+u;for(i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h%100}
function normal(t){return(t>=1&&t<=4)||t>10}
// N12fb: ohne eigenen Haken zählt einzelbau.js die Buden des Komplettbaus (fertig und im Bau); erst geladen, wenn es einen Komplettbau gibt
function EBU(z){if(root.AT3EINZELBAU)return root.AT3EINZELBAU;if(!z||!z.kb)return null;if(typeof module!=='undefined'&&module.exports)return require('./einzelbau.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('einzelbau.js'+(root.location&&root.location.search||''))}catch(e){return null}return root.AT3EINZELBAU||null}return null}
function buden(z){var E=budenQuelle?null:EBU(z),b=budenQuelle?budenQuelle(z):E?E.buden(z):null,c=b&&b.bau;
 return{essen:b&&b.essen|0,trinken:b&&b.trinken|0,latrine:b&&b.latrine|0,bau:{essen:c&&c.essen|0,trinken:c&&c.trinken|0,latrine:c&&c.latrine|0}}}
// N12fb: Bedarf mit laufenden Aufträgen: solange eine passende Bude im Bau ist, kein (zweiter) Vorschlag für Hunger, Durst, Latrine
function imBau(z,u){var c=buden(z).bau;return u===HU?c.essen>0:u===DU?c.trinken>0:u===LA?c.latrine>0:false}
// Anteil der Ankunftswege ohne gebauten Weg (%), einmal je Weg und Termin
function dreckig(z,p,C){var n=p.pf.length>>1,o=0,i;if(!BAU()||!z.bau)return 0;for(i=0;i<n;i++)if(!normal(BAU().wegTyp(z,p.pf[i*2],p.pf[i*2+1],C)))o++;return n?Math.floor(o*100/n):0}
function tagWechsel(z,pb){var d=Math.floor(z.tick/TAG);if(d===pb.tag)return;if(pb.tag>=0){pb.hist.push({tag:pb.tag,n:pb.heute.slice(),bes:pb.bes});while(pb.hist.length>TAGE)pb.hist.shift()}
 pb.tag=d;pb.heute=nul();pb.bes=0;pb.zaehler++}
// Eine Meldung: zählen, Gedanke merken, Schwelle prüfen
function melde(z,pb,u,id,typ,anl,r){pb.heute[u]++;pb.ges[u]++;pb.ged.push([u,h100(pb.tid,id,'g'+u),z.tick,typ|0]);while(pb.ged.length>MAX_GED)pb.ged.shift();pb.zaehler++;
 var o=null;pb.vor.forEach(function(v){if(v.u===u)o=v});if(o){if(o.tag===pb.tag){o.n=pb.heute[u];o.bes=pb.bes}return}      // offener Vorschlag des Tags wächst mit
 if(pb.heute[u]>=SCHWELLE[u]&&pb.tag-pb.letzt[u]>=PAUSE&&!imBau(z,u))vorschlag(z,pb,u,anl,r)}
// Vorschlag aus dem Bericht: Idee je Ursache (Kennung für die Texte), Zahl, Besucher des Tags. Höchstens MAX_VOR offen, bei vollem Tisch fällt der schwächste weg (Meldungen je Schwelle).
function idee(z,u,anl,r){var B=buden(z),b=r&&r.bes;
 if(u===Q_)return anl&&anl.schlange>=24?'second_queue':'longer_queue';
 if(u===HU)return B.essen?'second_food':'gruel_cart';if(u===DU)return B.trinken?'second_drink':'beer_tent';if(u===LA)return B.latrine?'second_latrine':'public_latrine';
 if(u===EX)return anl&&!anl.aus?'exit_booth':'exit_path';
 if(u===CR)return z.pb&&z.pb.voll?'bigger_arena':'wider_queue';
 if(u===DR)return r&&r.leichen&&r.leichen.length?'sweeper':'paved_path';
 return 'more_fights'}
function vorschlag(z,pb,u,anl,r){pb.letzt[u]=pb.tag;pb.vor.push({id:pb.nv++,u:u,idee:idee(z,u,anl,r),n:pb.heute[u],bes:pb.bes,tag:pb.tag,tick:z.tick,st:h100(pb.tid,pb.nv,'s')&1});
 while(pb.vor.length>MAX_VOR){var k=0;for(var i=1;i<pb.vor.length;i++)if(pb.vor[i].n*SCHWELLE[pb.vor[k].u]<pb.vor[k].n*SCHWELLE[pb.vor[i].u])k=i;pb.vor.splice(k,1)}pb.zaehler++}      // voll: der schwächste (Meldungen je Schwelle) fällt weg

// ── Eine Sekunde (aus arena.js nach besucher.js schritt, nur große Arena mit Zuschauern) ──
function schritt(z,a,r){if(AUS||z.tick%20)return;var b=r&&r.bes,anl=r&&r.anl;if(!b||!anl)return;var BS=BES();if(!BS)return;
 var pb=z.pb||(z.pb=neu());tagWechsel(z,pb);
 if(pb.tid!==b.id){pb.tid=b.id;pb.m={};pb.mn=0;pb.dr=null;pb.voll=0}
 var K=b.K,fasst=K?Math.max(1,(K.length>>1)-1)*2:0,t=r.termin,schwach=t&&t.id===b.id?(t.skulls|0)<=1:!!(r.letzt&&r.letzt.id===b.id&&(r.letzt.skulls|0)<=1);
 if(!pb.dr){pb.dr={};var C=new Map();for(var j=0;j<b.P.length;j++)pb.dr[j]=dreckig(z,b.P[j],C)}
 var B=buden(z),gehen=0,i,v,f,M,qpos={};
 for(i=0;i<b.Q.length;i++)qpos[b.Q[i]]=i;
 for(i=0;i<b.v.length;i++)if(b.v[i].st===BS.B_SITZT||b.v[i].st===BS.B_HINEIN||b.v[i].st===BS.B_HINAUS)gehen++;
 // Überlast je Bude: Anteil der Besucher über KUNDEN je Bude (ohne Bude: feste Wahrscheinlichkeit)
 function pBude(n,p){if(!n)return p;var ueber=gehen-n*KUNDEN;return ueber>0?Math.floor(p*ueber/gehen):0}
 var pH=pBude(B.essen,P_HUNGER),pD=pBude(B.trinken,P_DURST),pL=pBude(B.latrine,P_LATRINE),pT=Math.min(P_LEICHE_MAX,P_LEICHE*(r.leichen?r.leichen.length:0));
 for(i=0;i<b.v.length;i++){v=b.v[i];M=pb.m[v.id];if(!M){if((pb.mn|0)>=MAX_V)continue;pb.mn=(pb.mn|0)+1;M=pb.m[v.id]=[0,-1,v.st];pb.bes++;pb.gesBes++;pb.zaehler++}
  f=M[0];var st=v.st,al=M[2],id=v.id;
  function einmal(u){if(f&(1<<u))return;f|=1<<u;M[0]=f;melde(z,pb,u,id,v.typ,anl,r)}
  if(st===BS.B_SCHLANGE){if(M[1]<0)M[1]=z.tick;if(z.tick-M[1]>=Q_WARTE)einmal(Q_);if(qpos[id]!=null&&qpos[id]>=fasst&&fasst)einmal(CR);
   if(al===BS.B_HIN&&v.pi>=0&&pb.dr[v.pi]>DRECK_ANTEIL&&h100(b.id,id,'d')<P_DRECK)einmal(DR)}
  else if(st===BS.B_RAUS){pb.voll=1;einmal(CR)}
  else if(st===BS.B_SITZT&&b.ende&&!anl.aus)einmal(EX);                   // kein Ausgangshäuschen: sie finden nicht hinaus
  else if(st===BS.B_KEHRT&&M[1]>=0)einmal(BO);                           // umsonst angestanden (zu, abgesagt, vorbei)
  else if(st===BS.B_HINAUS||(st===BS.B_HEIM&&al!==BS.B_HEIM&&!(f&256))){
   if(!(f&256)){f|=256;M[0]=f;                                            // einmal beim Gehen: Bedürfnisse, Dreck, Langeweile
    if(h100(b.id,id,'h')<pH)einmal(HU);if(h100(b.id,id,'t')<pD)einmal(DU);if(h100(b.id,id,'l')<pL)einmal(LA);
    if(h100(b.id,id,'c')<pT)einmal(DR);if(schwach&&h100(b.id,id,'b')<P_LANG)einmal(BO)}
   if(st===BS.B_HINAUS&&(!anl.aus||b.W[v.sp]===M31))einmal(EX)}
  M[2]=st}
 if(pb.zaehler!==pb.zg){pb.zg=pb.zaehler;a.zaehler++}}

// ── SB1a: Gäste des Parkbetriebs (parkbetrieb.js) zählen und melden wie Arena-Zuschauer; anl und Termin gibt es dort nicht (Ideen wie ohne Anlage) ──
function parkGast(z){if(AUS)return;var pb=z.pb||(z.pb=neu());tagWechsel(z,pb);pb.bes++;pb.gesBes++;pb.zaehler++}
function parkMeld(z,u,id,typ){if(AUS||!G(u,0,NU-1))return;var pb=z.pb||(z.pb=neu());tagWechsel(z,pb);melde(z,pb,u,'p'+id,typ,null,null)}
function PBT(){return root.AT3PARKBETRIEB||(typeof module!=='undefined'&&module.exports?require('./parkbetrieb.js'):null)}
// ── An das Spiel und an N14b (Crowd Ledger): Zahlen des Tags, der Woche und insgesamt, Gedanken, offene Vorschläge ──
function kurz(z){var pb=z&&z.pb;if(!pb||AUS)return null;var w=nul(),wb=pb.bes;pb.hist.forEach(function(h){for(var i=0;i<NU;i++)w[i]+=h.n[i];wb+=h.bes});for(var i=0;i<NU;i++)w[i]+=pb.heute[i];
 return{tag:pb.tag,heute:pb.heute.slice(),bes:pb.bes,woche:w,wocheBes:wb,ges:pb.ges.slice(),gesBes:pb.gesBes,schwelle:SCHWELLE.slice(),
  ged:pb.ged.map(function(g){return{u:U[g[0]],i:g[1],tick:g[2],typ:g[3]}}),vor:pb.vor.map(function(v){return{id:v.id,u:U[v.u],idee:v.idee,n:v.n,bes:v.bes,tag:v.tag,stimme:v.st?'inventor':'builder'}}),betrieb:z.pbt&&PBT()?PBT().kurz(z):null}}      // SB1a: Parkbetrieb
// N12f: Vorschlag erledigt/abgelehnt (bis dahin nur für Tests und den späteren Plantisch)
function weg(z,id){var pb=z&&z.pb;if(!pb)return false;var n=pb.vor.length;pb.vor=pb.vor.filter(function(v){return v.id!==id});if(pb.vor.length!==n){pb.zaehler++;return true}return false}

// ── Spielstand (streng geprüft; kaputt = verworfen, der Bericht beginnt neu, das Spiel lädt trotzdem) ──
function stand(pb){if(!pb)return null;var m=[];Object.keys(pb.m).forEach(function(k){var M=pb.m[k];m.push(+k,M[0],M[1],M[2])});
 return{format:STAND,tag:pb.tag,heute:pb.heute.slice(),bes:pb.bes,hist:pb.hist.map(function(h){return[h.tag,h.bes].concat(h.n)}),ges:pb.ges.slice(),gesBes:pb.gesBes,
  ged:pb.ged.map(function(g){return g.slice()}),vor:pb.vor.map(function(v){return[v.id,v.u,v.idee,v.n,v.bes,v.tag,v.tick,v.st]}),nv:pb.nv,letzt:pb.letzt.slice(),tid:pb.tid,m:m}}
function G(v,a,c){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=c}
function L(a,n,p){return Array.isArray(a)&&(n<0||a.length===n)&&a.every(p)}
var IDEEN={longer_queue:1,second_queue:1,gruel_cart:1,second_food:1,beer_tent:1,second_drink:1,public_latrine:1,second_latrine:1,exit_booth:1,exit_path:1,bigger_arena:1,wider_queue:1,sweeper:1,paved_path:1,more_fights:1};
function ausStand(d){var Z=function(v){return G(v,0,M31)};
 if(!d||d.format!==STAND||!G(d.tag,-1,M31)||!L(d.heute,NU,Z)||!Z(d.bes)||!L(d.ges,NU,Z)||!Z(d.gesBes)||!G(d.nv,1,M31)||!L(d.letzt,NU,function(v){return G(v,-99,M31)})||typeof d.tid!=='string'||d.tid.length>40)return null;
 if(!L(d.hist,-1,function(h){return L(h,NU+2,Z)})||d.hist.length>TAGE)return null;
 if(!L(d.ged,-1,function(g){return Array.isArray(g)&&g.length===4&&G(g[0],0,NU-1)&&G(g[1],0,99)&&Z(g[2])&&G(g[3],0,255)})||d.ged.length>MAX_GED)return null;
 if(!L(d.vor,-1,function(v){return Array.isArray(v)&&v.length===8&&G(v[0],1,M31)&&G(v[1],0,NU-1)&&IDEEN[v[2]]===1&&Z(v[3])&&Z(v[4])&&G(v[5],0,M31)&&Z(v[6])&&G(v[7],0,1)})||d.vor.length>MAX_VOR)return null;
 if(!Array.isArray(d.m)||d.m.length%4||d.m.length>MAX_V*4)return null;
 var pb=neu(),i;pb.tag=d.tag;pb.heute=d.heute.slice();pb.bes=d.bes;pb.ges=d.ges.slice();pb.gesBes=d.gesBes;pb.nv=d.nv;pb.letzt=d.letzt.slice();pb.tid=d.tid;
 pb.hist=d.hist.map(function(h){return{tag:h[0],bes:h[1],n:h.slice(2)}});pb.ged=d.ged.map(function(g){return g.slice()});
 pb.vor=d.vor.map(function(v){return{id:v[0],u:v[1],idee:v[2],n:v[3],bes:v[4],tag:v[5],tick:v[6],st:v[7]}});
 for(i=0;i<d.m.length;i+=4){if(!G(d.m[i],1,M31)||!G(d.m[i+1],0,511)||!G(d.m[i+2],-1,M31)||!G(d.m[i+3],0,8))return null;pb.m[d.m[i]]=[d.m[i+1],d.m[i+2],d.m[i+3]]}
 pb.mn=d.m.length/4;
 return pb}

var PB={STAND:STAND,U:U,SCHWELLE:SCHWELLE,Q_WARTE:Q_WARTE,IDEEN:Object.keys(IDEEN),neu:neu,schritt:schritt,kurz:kurz,weg:weg,stand:stand,ausStand:ausStand,buden:buden,
 setBuden:function(f){budenQuelle=typeof f==='function'?f:null},parkGast:parkGast,parkMeld:parkMeld,an:function(x){AUS=!x}};
if(typeof module!=='undefined'&&module.exports)module.exports=PB;else root.AT3PARKBERICHT=PB;
})(typeof self!=='undefined'?self:this);
