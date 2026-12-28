// WAS DIE DATEI TUT: Die Bogenturniere im gemeinsamen Terminkalender (AT3 Schritt BS10, BOGENTURNIER_FAHRPLAN.md): meldet die Phase BS bei AT3TERMINE an, damit Quintus die Schützen kennt. Nur Rechnung, kein Spielstand, self.AT3BOGENTERMINE.
// Alles kommt aus bogenfeld.js (Ort, Weg, Ansage), bogenkern.js (Zielwert, Siegchance) und bogenturnier.js (Schild, Anmeldung, Ablauf, Ergebnis), alle drei bleiben unverändert.
//  termin: Tage 9 und 21 im Kreis. Tinte (fest 1), sobald das Schild hängt (z.bs.plan) oder die Männer gemeldet sind (z.bs.t), sonst Bleistift für die Stufe, auf der das Schild heute hinge (höchste Feder).
//   name 'bs.name.<city|province>.<spez>' oder 'bs.name.final', dazu gehört der Regelsatz 'bs.regel.…' · preis = was der Sieger mitnimmt (Stadt mit Vorrunde) · einlass 'bs.einlass.nobody', solange kein Fernkämpfer mit Bogen
//   oder Armbrust im Haus ist (dann hängt nie ein Schild) · los = letzter Tag, an dem der Weg noch reicht.
//  wesen: alle lebenden Männer. Wer kein Schütze ist: 'unfit', sonst die Gründe aus AT3TERMINE.frei. NIE ein Träger: meldeAn gibt jedem Mann ein Feld, wer keins hätte (Träger), wird abgelehnt.
//  Feld: 'gross' mit der Feder der Stufe, sonst 'offen' (dort gilt immer Stufe 1). Beides wie bsMeld.
//  chance: AT3BOGEN.sieg für das Feld des Manns, tod immer 0. plus = Übungstage: Werte wachsen mit LERN bis zur Obergrenze (g.caps). Zwei Mann: einer von beiden gewinnt. Ungeprüfte („?“) → unbekannt.
//  ueben: 'range' und höchstens ein zweiter Bereich aus ZWEIT, nämlich der, mit dem die Siegchance (bei Gleichstand der Zielwert) am Losschicktag am höchsten ist; allein, wenn keiner etwas bringt. satz 'bs.ueben.<zweiter|range>'.
//  meldeAn: der vorhandene Befehl bsMeld, dasselbe q wirkt einmal. Vor dem Schild 'early', ein anderes Treffen läuft noch 'busy'.
//  stand: aus dem Zug von fremdarena.js (bs=1) und z.bs.t, Ergebnis aus z.bs.letzt (nur das jüngste Treffen). heim rechnet den Tag mit, den die Apfelbude nach dem letzten Pfeil noch steht. Ein Treffen zählt als ein Wettbewerb
//   (kaempfe 1), im Kampfbuch steht nichts davon. Geschossen wird erst, wenn der Spieler zusieht oder „nur Ergebnis“ sagt (bsSehen): das schickt diese Datei nie von selbst.
//  tagesrat: einen Tag vor dem letzten Losschicktag der beste freie Schütze ab 40 %, solange kein Plan für das Treffen läuft und ein Zug frei ist.
// LERN: gemessen mit tools/bs10-messen.cjs (Mühe je Tag in der Lernkurve von training.js; Vorhersage nach 12 Tagen im Mittel 0,1, je Mann 1,4 bis 2,5 Punkte Zielwert daneben). Kerne: Weltkern oder Node, kein Zufall. Kosten: jeder Ort je Heimat, Tag und Stufe einmal, nichts wächst mit der Welt.
// Notausschalter ?bs=0 (Kalender lädt die Datei dann gar nicht), ?bs10=0, ?ma=0. Vorschläge (Regel 11): ZWEIT, VERSUCH, MIN_WERT.
(function(root){
'use strict';
var SUCH=(root.location&&root.location.search)||'',AUS=/[?&]bs(10)?=0(?![0-9])/.test(SUCH),NODE=typeof module!=='undefined'&&!!module.exports;
var TAG=12000,WX=614400,VERSUCH=.4,MIN_WERT=.5,ZWEIT=['strength','beam','fists'];
var LERN={range:{precision:2.98,dexterity:2.03,strength:1.70,will:1.38,balance:.55,bow:2.95},
 strength:{precision:2.15,dexterity:1.32,strength:2.08,will:1.32,balance:.50,bow:2.29},
 beam:{precision:2.65,dexterity:1.74,strength:1.43,will:1.41,balance:.85,bow:2.71},
 fists:{precision:2.58,dexterity:1.71,strength:1.41,will:1.66,balance:.54,bow:2.66}};      // Mühe je Tag und Wert, gemessen an sechs frischen und sechs weit fortgeschrittenen Schützen je Weg, 12 Tage
// wie training.js zuwachs (tests/at3-bs10.cjs vergleicht): Mühe m ab Wert v mit Obergrenze c
function zuwachs(v,c,m){if(!(c>0)||!(v<c)||!(m>0))return 0;var x=Math.min(1,(c-v)/c),y=Math.pow(x,.35)-.35*m/c;return c*(x-(y>0?Math.pow(y,1/.35):0))}
var MOD={};
function lade(g,f){if(root[g])return root[g];if(NODE){try{return MOD[g]||(MOD[g]=require('./'+f))}catch(e){return null}}
 if(typeof root.importScripts==='function'){try{root.importScripts(f+SUCH)}catch(e){return null}}return root[g]||null}
function T(){return lade('AT3TERMINE','termine.js')}
function BT(){return lade('AT3BOGENTURNIER','bogenturnier.js')}
function BK(){return lade('AT3BOGEN','bogenkern.js')}
function BF(){return lade('AT3BOGENFELD','bogenfeld.js')}
function FA(){return lade('AT3FREMDARENA','fremdarena.js')}
function AP(){return lade('AT3ARENAPARK','arenapark.js')}
function GLA(){return root.AT3GLAD||(NODE?lade('AT3GLAD','gladiatoren.js'):null)}
function ASSESS(){return root.AT3ASSESS||(NODE?lade('AT3ASSESS','assessment.js'):null)}
function heute(z){return Math.floor((z.tick||0)/TAG)}
function pidVon(w){var m=/^m:(\d+)$/.exec(String(w));return m?+m[1]:null}
function mann(z,w){var p=z.gla&&z.gla.per&&z.gla.per[pidVon(w)];return p&&p.g&&!p.g.dead&&!(p.zustand&&p.zustand.tot)?p:null}
function welt(z){return z.wg&&z.wg.ans&&z.wg.ans.kopf&&z.wg.ans.orte?{seed:z.wg.seed>>>0,A:z.wg.ans}:null}
// wie bogenturnier.js heimat (dort nicht nach außen gegeben)
function heimat(z){var F=FA(),a=z.gla,p=F&&F._parkKn?F._parkKn(z,a):null;if(!p)return null;var G=GLA(),h=G&&G.ludTor&&G.ludTor(z)||[a.sx,a.sy],d=Math.abs(h[0]-p.x);if(d>WX/2)d=WX-d;return{k:p.k,m:F.meile(Math.max(d,Math.abs(h[1]-p.y)))}}
function feder(z,id){var f=z.bs&&z.bs.federn&&z.bs.federn[id];return f?f[1]?2:f[0]?1:0:0}
// Stufe des nächsten Schilds: höchste Feder unter den gesunden Schützen, liegen alle, unter allen; 0 = kein Schütze im Haus
function stufe(z){var P=z.gla.per,g=0,a=0,id;for(id in P)if(mann(z,'m:'+id)&&BT().schuetze(P[id])){a=Math.max(a,1+feder(z,id));if(!P[id].ruht)g=Math.max(g,1+feder(z,id))}return g||a}

// ── Kalender: je Heimatort, Tag und Stufe einmal gerechnet (reine Formel) ──
var MERK={q:'',A:null,K:{},n:0};
function treffen(z,tag,st){var w=welt(z),h=w&&heimat(z);if(!h||!BF()||!BK())return null;var q=w.seed+'|'+h.k+'|'+h.m,key=tag+'.'+st,K,v;if(MERK.q!==q||MERK.A!==w.A||MERK.n>200)MERK={q:q,A:w.A,K:{},n:0};
 if(!(key in MERK.K)){K=BF().treffen(w,h,tag,st);if(K&&K.tag===tag){v=null;try{v=AP().von(w,K.k)}catch(e){}K={k:K.k,ort:String(K.ort||'').slice(0,80),spez:K.spez,weg:K.weg,ansage:K.ansage,arena:String(v&&v.name||'').slice(0,120)}}else K=null;MERK.K[key]=K;MERK.n++}return MERK.K[key]}
function termin(z,tag){var B=BT();if(AUS||!B||B.AUS||!z.gla||!z.gla.per)return null;var M=z.bs,t=M&&M.t&&M.t.tag===tag?M.t:null,p=!t&&M&&M.plan&&M.plan.tag===tag?M.plan:null,da=stufe(z),st=t?t.stufe:p?p.stufe:da||1,K=treffen(z,tag,st);if(!K)return null;
 var fest=t||p&&p.k===K.k?1:0,k=t?t.k:K.k,spez=t?t.spez:K.spez,weg=t?t.weg:K.weg;
 return{name:st===3?'bs.name.final':'bs.name.'+(st===2?'province.':'city.')+spez,tag:tag,tage:1,k:k,ort:t?t.ort:K.ort,arena:K.arena,stufe:st,weg:weg,los:Math.max(0,Math.min(tag,Math.floor(((tag+1)*TAG-weg-1)/TAG))),ansage:Math.min(tag,K.ansage),fest:fest,
  min:1,max:2,preis:B.PREIS[st]+(st===1?B.VORRUNDE:0),zug:1,einlass:!t&&!da?'bs.einlass.nobody':null}}

// ── Wer könnte schießen? Träger kommen hier nie vor ──
function wesen(z,t){var C=T(),von=Math.max(heute(z),t.los),bis=t.tag+t.tage-1+Math.ceil(t.weg/TAG),L=[],id,w,f;
 for(id in z.gla.per){w='m:'+id;if(!mann(z,w))continue;if(!BT().schuetze(z.gla.per[id])){L.push({id:w,ok:0,grund:'unfit',bis:null});continue}f=C.frei(z,w,von,bis);L.push(f.ok?{id:w,ok:1}:{id:w,ok:0,grund:f.grund,bis:f.bis})}
 return L}

// ── Chance heute und nach dem Üben ──
function bekannt(z,pid){var A=ASSESS();return !A||!A.bekannt||!!A.bekannt(pid,'kampfwert',z)}
function spezVon(t){return String(t.name).split('.')[3]||''}
function feld(z,t,pid){return t.stufe>1&&feder(z,pid)>=t.stufe-1&&z.bs.federn[pid][t.stufe-2]?'gross':'offen'}
// Mann nach n Tagen auf der Bahn, dazu der zweite Bereich zwei; ohne Obergrenzen bleibt er, wie er ist
function nach(g,n,zwei){var C=g.caps,L=LERN[zwei||'range'],w=g.enemyGear&&g.enemyGear.weapon&&g.enemyGear.weapon.def,r,k;if(!(n>0)||!C)return g;function auf(v,c,m){return typeof v==='number'&&c>v?v+zuwachs(v,c,m*n):v}
 r=Object.assign({},g,{stats:Object.assign({},g.stats),mastery:Object.assign({},g.mastery)});for(k in L)if(k!=='bow')r.stats[k]=auf(r.stats[k],C.stats&&C.stats[k],L[k]);r.mastery[w]=auf(r.mastery[w],C.weapons&&C.weapons[w],L.bow);return r}
function eine(z,t,pid,n,zwei){var S=BK().schuetze(nach(z.gla.per[pid].g,n,zwei),'m:'+pid),f=feld(z,t,pid);return{wert:S.wert,c:BK().sieg(S,f==='gross'?t.stufe:1,spezVon(t))}}
// der beste zweite Bereich für n Tage: erst Siegchance (ganze Punkte), dann Zielwert
function beste(z,t,pid,n){var b=eine(z,t,pid,n,''),i,x;b.zwei='';if(!(n>0)||!z.gla.per[pid].g.caps)return b;
 for(i=0;i<ZWEIT.length;i++){x=eine(z,t,pid,n,ZWEIT[i]);x.zwei=ZWEIT[i];var d=Math.round(100*x.c.sieg)-Math.round(100*b.c.sieg);if(d>0||!d&&x.wert>b.wert+.05)b=x}return b}
function chance(z,t,ids,plus){var un={unbekannt:1},weg=1,L=[],i,pid,p,W;if(!Array.isArray(ids)||ids.length<1||ids.length>2)return un;
 for(i=0;i<ids.length;i++){pid=pidVon(ids[i]);p=mann(z,ids[i]);if(!p||!BT().schuetze(p)||!bekannt(z,pid))return un;L.push(beste(z,t,pid,plus|0).c);weg*=1-L[i].sieg}
 if(L.length===1)return{sieg:L[0].sieg,tod:0,wort:L[0].wort,skulls:L[0].skulls};var s=1-weg;W=STUFEN.filter(function(x){return s>=x[0]})[0];return{sieg:s,tod:0,wort:W[2],skulls:W[1]}}
var STUFEN=[[.8,1,'Likely win'],[.6,2,'Good odds'],[.4,3,'Coin toss'],[.15,4,'Bring a cushion'],[0,5,'Enjoy the trip']];      // wie WORTE in bogenkern.js, nur für zwei Mann
function ueben(z,t,id){var n=Math.min(30,t.los-heute(z)),pid=pidVon(id),p=mann(z,id),h,b;if(!(n>0)||!p||!BT().schuetze(p))return null;
 if(!bekannt(z,pid)||!p.g.caps)return{bereiche:['range'],tage:n,satz:'bs.ueben.range'};      // ungeprüft: Quintus rät nichts, was sein Talent verriete
 h=eine(z,t,pid,0,'');b=beste(z,t,pid,n);if(b.wert-h.wert<MIN_WERT&&b.c.sieg-h.c.sieg<.01)return null;return{bereiche:b.zwei?['range',b.zwei]:['range'],tage:n,satz:'bs.ueben.'+(b.zwei||'range')}}

// ── Anmelden: der vorhandene Befehl. Jeder Mann bekommt ein Feld, also steht nie einer unter dem Apfel ──
function meldeAn(z,o){var t=o.termin,ids=o.ids.map(pidVon),F={},M=z.bs,w,m;if(M&&M.q&&M.q.indexOf(o.q)>=0)return{ok:1};      // dasselbe q nur einmal
 if(ids.some(function(i,j){return i==null||!mann(z,o.ids[j])||!BT().schuetze(z.gla.per[i])}))return{ok:0,grund:'unfit'};
 if(M&&M.t)return{ok:0,grund:'busy'};if(!M||!M.plan||M.plan.tag!==t.tag)return{ok:0,grund:'early'};
 ids.forEach(function(i){F[i]=feld(z,t,i)});w={q:o.q,tag:t.tag,k:t.k,ids:ids,feld:F};if(t.arena)w.arena=t.arena;if(Array.isArray(o.tor)&&o.tor.length===2)w.tor=[o.tor[0],o.tor[1]];
 if(!BT().ARTEN.bsMeld(w))return{ok:0,grund:'invalid'};BT().befehl(z,'bsMeld',w);m=z.bs.meld;return m&&m.q===o.q&&m.ok?{ok:1}:{ok:0,grund:m&&m.q===o.q&&m.grund||'invalid'}}

// ── Stand und Ergebnis ──
function ergVon(z,q){var l=z.bs&&z.bs.letzt,B=BT(),r=0,E,P;if(!l||l.q!==q)return null;E=l.E.filter(function(e){return e.f});P=E.map(function(e){return e.p}).filter(function(p){return p>0});
 E.forEach(function(e){if(e.p===1)r+=B.RUHM[e.f==='gross'?l.stufe:1]});var s=P.indexOf(1)>=0?1:0,wer=function(N){return l.E.filter(function(e){return N.indexOf(e.nm)>=0}).map(function(e){return'm:'+e.pid})};
 return{q:q,sieg:s,platz:P.length?Math.min.apply(null,P):12,kaempfe:1,siege:s,gold:l.gold|0,ruhm:r,tot:wer(l.tote),schwer:wer(l.verl)}}
function stand(z,q){var F=z.gla&&z.gla.fa,x=F&&F.zug?F.zug.filter(function(e){return e&&e.bs&&e.q===q})[0]:null,t=z.bs&&z.bs.t&&z.bs.t.q===q?z.bs.t:null,d=heute(z),e=ergVon(z,q);
 if(x){if(x.zu===2)return{zu:'heim',heim:Math.max(d,Math.floor(x.heim/TAG)),erg:e};if(x.zu!==0&&x.zu!==1)return null;var weg=t?t.weg:Math.max(0,x.an-x.ab),ende=t&&t.st===2&&t.bis?Math.max(t.bis,z.tick):Math.max(x.an,z.tick,t?t.tag*TAG:0)+TAG;
  return{zu:x.zu?'da':'hin',heim:Math.max(d,Math.floor((ende+weg)/TAG)),erg:null}}
 return e?{zu:'fertig',heim:d,erg:e}:null}

// ── Eine Karte für den Tageszettel, nur am Tag vor dem letzten Losschicktag (dem Abreisetag von Quintus' Plänen): am letzten selbst wäre es ab Mittag oft zu spät ──
function tagesrat(z){var C=T(),d=heute(z),M=z.bs,p=M&&!M.t&&M.plan,t=p?C.termin(z,'BS:'+p.tag):null,L;if(!t||!t.fest||d!==Math.max(t.ansage,t.los-1)||t.einlass||C.zuege(z).frei<1)return null;
 if(z.ma&&Array.isArray(z.ma.plaene)&&z.ma.plaene.some(function(x){return x&&x.termin===t.id}))return null;
 L=wesen(z,t).filter(function(e){return e.ok}).map(function(e){return{id:e.id,c:chance(z,t,[e.id],0)}}).filter(function(e){return !e.c.unbekannt}).sort(function(a,b){return b.c.sieg-a.c.sieg||pidVon(a.id)-pidVon(b.id)});
 if(!L.length||L[0].c.sieg<VERSUCH)return null;var b=L[0],g=feld(z,t,pidVon(b.id))==='gross',B=BT();
 return{id:'BS:rat:'+d,ph:'BS',sinn:b.c.sieg>=.8?'safe':'try',wir:[b.id],sie:{name:'bs.rivals',ort:t.ort,bild:{art:'field',n:g?7:11}},arena:{k:t.k,name:t.arena},sieg:b.c.sieg,tod:0,skulls:b.c.skulls,preis:g?t.preis:B.PREIS[1]+B.VORRUNDE,mal:1,
  heim:t.tag+t.tage-1+Math.ceil(t.weg/TAG),satz:['bs.rat',{}],tat:{art:'maPlan',wahl:{termin:t.id,ids:[b.id],ersatz:L.slice(1,2).map(function(e){return e.id})}}}}

var P={id:'BS',termin:termin,wesen:wesen,chance:chance,ueben:ueben,meldeAn:meldeAn,stand:stand,tagesrat:tagesrat};
var K=AUS?null:T(),M0=K&&K.melde?K.melde(P):null,X={phase:P,gemeldet:M0,LERN:LERN,ZWEIT:ZWEIT,_nach:nach,_feld:feld,_zuwachs:zuwachs};
if(NODE)module.exports=X;else root.AT3BOGENTERMINE=X;
})(typeof self!=='undefined'?self:this);
