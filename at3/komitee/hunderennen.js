// WAS DIE DATEI TUT: Die große Entscheidung „One Good Boy“ (AT3 Schritt HR10, HUNDERENNEN_FAHRPLAN.md): einen Hund 30 Tage zum Champion aufbauen, alle Hunde ein wenig üben lassen oder sie für Hatz und Fighting Pit behalten. Phase HR, Redner Quintus, meldet sich bei AT3KOMITEE an (komitee.js, Schnittstelle Teil 1). Weltkern, nichts zu sehen.
// Drei Wege: boy (ein Hund), pack (alle, jeder jeden zweiten Tag; nur ab zwei Hunden), bite (nichts tun, das Thema ruht 30 Tage). Nichts wird hier gelernt oder gelaufen: Laufplan über AT3RENNSTALL.befehl hrPlan mit ziel 1, Anmeldung über AT3RENNTURNIER.meldeAn. Kein Gold wird gebucht.
// Wann: nach dem ersten eigenen Rennen und nur, wenn ein Hund auf seiner Strecke die Anlage für mindestens eine Liga über seiner heutigen hat. Quintus schlägt den Hund mit dem höchsten erwarteten Preisgeld vor und zeigt höchstens drei.
// Seine Strecke (fav) = die Rennart, auf der er halb fertig gegen dasselbe Feld am ehesten gewinnt. Danach richten sich Übung, Zeit und der Wert auf dem Zettel: dash und mile Speed, long Stamina, weight Strength.
// Der Plan rechnet vom Renntag zurück: Laufen, solange er danach noch bis zum Renntag ganz ausruhen kann und morgens mindestens RUN Frische hat, sonst Ruhe; dazu Ruhe am Tag vor der Abreise und am Tag der Ansage (dann zählt er bei der Liga mit, rennturnier.js liga). Abreise und Heimweg genau wie wache() in rennen/rat.js, darum ändert die den Plan nie.
//  Jeder Tag trägt ein Zeichen, so halten Hatz, Fighting Pit und Übungskampf den Hund von selbst für vergeben (rennstall.js belegt, hatz). Angemeldet wird, was bis zum Ende des Ziels wieder daheim ist. Ein eigener Plantag des Spielers bleibt immer stehen.
//  Aussichtslose Rennen auf einer Strecke, die ihm nie liegen wird, lässt er aus. Hat der Spieler für dasselbe Rennen einen zweiten Hund geplant, fährt der mit.
// Verzicht: Solange boy läuft, lehnt der Rennstall Radtage anderer Hunde ab (Hülle um AT3RENNSTALL.befehl, Quittung busy), schon geplante streicht Quintus jede Nacht.
// BOOKED ist nur, was das Rad eingetragen hat: jede Nacht der Unterschied der Reste rt, ra, rk seit der Nacht davor, Tag für Tag aus der Kurve im Buch, ohne die Tage mit einem Rennen (Rennen lehren auch, das zählt nicht mit; im Zweifel zu wenig, nie zu viel).
//  Zeit, Siege und Preisgeld sind MEASURED, Preisgeld erst, wenn der Hund damit daheim ist. Verlorene Wetten (HR9, Feld wette in z.hrt) stehen im Vortrag neben dem Preisgeld.
// Ende: fertig nach 30 Tagen, Take it down, oder hinfällig (Hund verkauft oder tot, ?hr=0). Die Zeichen des Ziels gehen weg, die des Spielers bleiben; ein laufendes Rennen läuft er zu Ende.
// ziel.d = {t letzter Blick, id, h Name, f Strecke, l:{Hund:[rt, ra, rk]}, g:{Hund: vom Rad in Tausendsteln}, a:[Speed, Stamina vorher], n Hunde, z Zeit vorher, q letztes Turnier, lg Liga vorher, r Rennen, s Siege, p Preisgeld, e:[[Tag, Strecke, Platz]], neu Tag der letzten Heimkehr, w:[q, Einsatz], v verlorene Wetten, x nächstes Rennen (zeile), kein: keins mehr bis zu diesem Tag, nein: verpasst, u:[Renntag, Läufer], o 1 = Plan für heute steht noch aus}
// Schätzung: AT3RENNSTALL.prognose und AT3RENNWERTE.chance über den ganzen Plan, immer OUR GUESS. Messung je Weg: tools/hr10-messen.cjs. Alle Zahlen sind Vorschläge (Regel 11).
// Kosten: themen und tag je Spieltag weit unter 1 ms, der Vortrag nur beim Öffnen. Notausschalter ?hr10=0 (oder ?ko=0): Thema weg, ein laufendes Ziel ruht. ?hr=0: Thema weg, ein laufendes Ziel endet.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,SUCH=root.location&&root.location.search||'',KO=root.AT3KOMITEE;if(!KO)return;
var ID='HR',TAG=12000,TAGE=30,VOR=14,RUN=50,PACK_RUN=40,HALB=5000,PUFFER=600,SPAET=10400,ZEITEN=3;      // HALB, PUFFER wie rennen/rat.js; SPAET: spätestens dann sind die Läufe des Tags gelaufen (rennturnier.js)
var ARTEN=['dash','mile','long','weight'],UEB={dash:'sprint',mile:'both',long:'distance',weight:'weight'},WERT={dash:'tempo',mile:'tempo',long:'ausdauer',weight:'kraft'},NR={tempo:0,ausdauer:1,kraft:2},RAD={sprint:1,distance:1,both:1,weight:1};
function hol(name,pfad){if(root[name])return root[name];if(NODE)return require('../'+pfad);if(typeof root.importScripts==='function'){try{root.importScripts(pfad+SUCH)}catch(e){}}return root[name]||null}
function RS(){var S=hol('AT3RENNSTALL','rennstall.js');if(S&&!S.hr10&&typeof S.schritt==='function'&&typeof S.befehl==='function')huelle(S);return S}
function TS(z){return z.tks||z.tkt?hol('AT3TIERSTALL','tierstall.js'):root.AT3TIERSTALL||null}
function TU(){return hol('AT3RENNTURNIER','rennturnier.js')}
function KT(){return hol('AT3RENNTERMINE','hunderennen-termine.js')}
function RW(){return hol('AT3RENNWERTE','rennwerte.js')}
function an(){var S=RS(),T=TU(),K=KT();return !!(S&&S.hr10&&!S.AUS&&T&&K&&!K.AUS&&RW())}
function heute(z){return Math.floor(z.tick/TAG)}
function rund(x,n){var f=Math.pow(10,n==null?1:n);return Math.round(x*f)/f}
function eins(L,id){for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null}
function werte(x,r){return RW().werte({rasse:x.rasse,seed:x.seed,rt:r?r[0]:x.rt,ra:r?r[1]:x.ra,rk:r?r[2]:x.rk})}
function reste(x){return[x.rt,x.ra,x.rk]}
function luecke(x,w){return werte(x,[0,0,0])[w]-werte(x,[1000,1000,1000])[w]}      // ganze Lücke zwischen ungelernt und Anlage
function kurzName(s){return String(s||'?').slice(0,18)}
function schnitt(L){return L.length?rund(L.reduce(function(a,b){return a+b},0)/L.length,2):null}

// ── Der Verzicht: solange ein Champion läuft, gehört ihm das Rad ──
function champion(z){var Z=z&&z.ko?z.ko.ziele.filter(function(e){return e.phase===ID&&e.weg==='boy'&&e.d&&e.d.id})[0]:null;return Z&&Z.d}
function huelle(S){var alt=S.befehl;S.hr10=1;S.befehl=function(z,art,w){var d=(art==='hrUebung'&&w&&RAD[w.was]||art==='hrPlan'&&w&&(w.tage||[]).some(function(t){return RAD[t.was]}))&&!S.AUS?champion(z):null;
 if(d&&w.id!==d.id){var M=z.hrM||(z.hrM={n:0,m:null});M.n++;M.m={n:M.n,q:w.q,ok:0,grund:'busy',zahl:0};return}return alt.apply(this,arguments)};
 var nacht=S.schritt;S.schritt=function(z){var r=nacht.apply(this,arguments);if(z&&z.ko&&z.ko.ziele.length&&!S.AUS&&an())arbeite(z);return r}}
// The Beast Fair (TK): Wer für ein Ziel hier läuft, ist dort bis zum Ende fort. Umgekehrt gehört ein Hund, der dort eingeplant ist oder zu einem Ziel von TK15 zählt, nicht hierher
function tierHuelle(z){var T=TS(z),alt;if(!T||T.hr10||typeof T.frei!=='function')return;alt=T.frei;T.hr10=1;T.frei=function(z,id){var Z=zielVon(z,id);return Z?{ok:0,grund:'away',bis:Z.start+Z.tage+Z.pause}:alt.apply(this,arguments)}}
function zielVon(z,id){var L=z&&z.ko&&z.ko.ziele,i,Z;if(!L||root.AT3RENNSTALL&&root.AT3RENNSTALL.AUS)return null;for(i=0;i<L.length;i++){Z=L[i];if(Z.phase===ID&&Z.d&&(Z.weg==='boy'?Z.d.id===id:Z.d.l&&Z.d.l[id]))return Z}return null}
function vergeben(z,id){var T=TS(z);return !!(z.ko&&z.ko.ziele.some(function(Z){return Z.phase!==ID&&Z.d&&Array.isArray(Z.d.m)&&Z.d.m.indexOf(id)>=0})||T&&z.tks&&T.plan(z,id).length)}
function rudel(z){return RS().hunde(z).filter(function(x){return !vergeben(z,x.id)})}
function radWeg(z,id,L){var S=RS();if(!z.hr)return;L.forEach(function(x){if(x.id===id||!z.hr.t||!z.hr.t[x.id]||!z.hr.t[x.id].p)return;S.plan(z,x.id).forEach(function(p){if(RAD[p.was]&&p.tag>heute(z))S.befehl(z,'hrUebung',{q:'gb',id:x.id,tag:p.tag,was:''})})})}

// ── Rennen, die bis zum Ende des Ziels gelaufen und wieder daheim sind ──
function abfahrt(t,z){var luft=t.tag*TAG+KT().BEGINN-t.weg-t.los*TAG,ab=Math.max(t.fest?0:t.ansage,luft>=HALB?t.los:t.los-1),d=heute(z);if(ab>d)return ab;return z.tick+t.weg+PUFFER<=t.tag*TAG+KT().BEGINN?d:-1}
function daheimAm(t){return Math.floor(((t.tag+t.tage-1)*TAG+SPAET+t.weg)/TAG)}
function zeile(t,ab){return{tag:t.tag,ab:ab,ansage:t.fest?-1:t.ansage,tage:t.tage,art:t.rennart,runden:t.runden,n:t.n,k:t.k,arena:t.arena,liga:t.liga,fest:t.fest,form:t.form,heim:Math.max(daheimAm(t),t.tag+t.tage-1+Math.max(1,Math.ceil(t.weg/TAG))),da:daheimAm(t)}}
function kalender(z,bis){var T=z.hrt&&z.hrt.st?z.hrt:null,d=heute(z),R=[],frueh=d,K=KT(),tag,t,ab,r;if(T)frueh=Math.floor(T.heim/TAG)+1;
 for(tag=K.naechster(d+1);tag>0&&tag<bis;tag=K.naechster(tag+1)){if(T&&T.tag===tag)continue;t=TU().termin(z,tag);if(!t)continue;ab=abfahrt(t,z);if(ab<frueh)continue;r=zeile(t,ab);if(r.da>=bis)continue;R.push(r);frueh=r.heim+1}return R}
// Das nächste Rennen des Ziels, in ziel.d gemerkt. Bis zur Ansage ist nur der Tag bekannt (ab offen, im Plan kein Zeichen für Reise und Rennen, damit wache() in rat.js nichts nachzieht), der Ort wird genau einmal gefragt, wenn er feststeht.
//  Solange ein Turnier läuft, wird nicht gesucht: Das nächste ist mindestens eine Woche hin. d.vl = wie viele Tage früher als üblich hier angesagt wird (weite Wege)
function naechstes(z,d,bis,passt){var t=heute(z),x=d.x,K=KT(),tag,p,v,T=z.hrt;if(x?x.tag>t&&(x.fest||t<x.ansage):d.kein===bis)return x;if(T&&T.st)return d.x=null;d.x=null;
 for(tag=K.naechster(t+1);tag>0&&tag<bis;tag=K.naechster(tag+1)){if(tag===d.nein)continue;p=K.platz(tag);v=tag-(p.form==='gross'?5:3)-(d.vl|0);if(t<v){x={tag:tag,ab:1e9,ansage:v,tage:p.tage,art:p.art,runden:p.runden,n:p.n,k:-1,fest:0,liga:0,heim:1e9};if(tag+p.tage>=bis||!passt(x))continue;return d.x=x}
  v=TU().termin(z,tag);if(!v)continue;x=zeile(v,abfahrt(v,z));if(!v.fest){x.ab=1e9;x.ansage=t+1;return d.x=x}if(x.ab<t||x.da>=bis||!passt(x))continue;x.arena=String(x.arena||'').slice(0,28);return d.x=x}
 d.kein=bis;return null}
function unterwegs(z,id){var T=z.hrt,p;if(!T||!T.st||!Array.isArray(T.ids)||T.ids.indexOf(id)<0)return null;p=KT().platz(T.tag);return p&&{tag:T.tag,ab:heute(z),ansage:-1,tage:p.tage,art:p.art,runden:p.runden,n:p.n,k:T.k,heim:Math.max(Math.floor(T.heim/TAG),T.tag+p.tage-1+Math.max(1,Math.ceil(T.weg/TAG)))}}
// Wie rat.js: Ein Rennen kostet nichts und lehrt. Ohne ihn läuft nur, wo er aussichtslos ist (weniger als die Hälfte von reinem Glück) und auch keine besseren Anlagen hat, oder was in dieser Liga nicht erlaubt ist
function lohnt(x,w,r,fav,lg){var W=RW();if(!KT().darf(W.liga(w,r.art),lg))return false;return r.art===fav||talent(x,r.art)>0||W.chance(w,r.art,lg,{hp:100,runden:r.runden}).sieg>=.5/r.n}

// ── Laufplan: ein Zeichen je Tag. o = {f Frische heute, ue Übung, run ab welcher Frische, jeden 1 = nur jeden zweiten Tag, nr} ──
function laufplan(von,bis,R,o){var L=[],f=o.f,t,r,i,was,n;for(t=von;t<=bis;t++){f=Math.min(100,f+15);was='';n=null;for(i=0;i<R.length;i++){r=R[i];if(t>=r.ab&&t<=r.heim){was=t<r.tag?'road':t<r.tag+r.tage?'race':'home';break}if(r.ab>t&&!n)n=r}
  if(was==='race')f-=30*(r.runden-(r.tage>1?t===r.tag?1:r.runden-1:0));else if(was)f-=5;else{was=n&&(t===n.ab-1||t===n.ansage||f-20+15*(n.tag-t)-5*Math.min(2,n.tag-t)<100)||f<o.run||o.jeden&&(t+o.nr)%2?'rest':o.ue;if(was!=='rest')f-=20}
  f=Math.max(0,f);L.push({tag:t,was:was})}return L}
// Nur neu schreiben, wenn sich in den nächsten Tagen etwas ändert: so bleiben es wenige Befehle
function schreibe(z,x,L,blick){var S=RS(),d=heute(z),M={},anders=false;S.plan(z,x.id).forEach(function(p){M[p.tag]=p});L=L.filter(function(p){return p.tag<d+VOR});
 L.forEach(function(p){var m=M[p.tag];if(p.tag<=d+blick&&!(m&&(m.was===p.was||m.von==='spieler')))anders=true});if(!anders)return;if(M[d]&&L[0].tag!==d)L.unshift({tag:d,was:M[d].was});S.befehl(z,'hrPlan',{q:'gb',id:x.id,tage:L,ziel:1})}      // der heutige Tag bleibt, wie er ist
function raeume(z,id){var S=RS();if(S&&!S.AUS&&S.plan(z,id).some(function(p){return p.von!=='spieler'}))S.befehl(z,'hrPlan',{q:'gb',id:id,tage:[]})}
function melde(z,Z,r,ids){var T=z.hrt;if(r.ab>heute(z)||T&&T.st)return false;var S=RS();if(z.hr)S.hunde(z).forEach(function(x){if(ids.length<2&&z.hr.t[x.id]&&z.hr.t[x.id].p&&ids.indexOf(x.id)<0&&S.plan(z,x.id).some(function(p){return p.was==='race'&&p.tag===r.tag})&&S.frei(z,x.id).ok&&KT().darf(RW().liga(werte(x),r.art),r.liga))ids.push(x.id)});
 var o={q:'gb'+Z.id+'s'+Z.start+'t'+r.tag,termin:'HR:'+r.tag,ids:ids};if(TU().meldeAn(z,o).ok)return true;if(ids.length<2)return false;o.ids=ids.slice(0,1);return !!TU().meldeAn(z,o).ok}      // true: der Plan mit Reise, Rennen und Heimweg steht schon
// Klappt die Anmeldung am Abreisetag und am Tag danach nicht (verletzt, noch fort, zu spät), findet dieses Rennen ohne ihn statt
function verpasst(z,d,r){if(r.ab<heute(z)){d.nein=r.tag;d.x=null;return true}return false}

// ── Schätzung ──
var STR=new Map();
function strecke(x){var k=x.rasse+':'+x.seed,b=STR.get(k);if(b)return b;if(STR.size>200)STR.clear();var W=RW(),w=werte(x,[400,400,400]),lg=0,best='dash',m=-1;ARTEN.forEach(function(a){lg=Math.max(lg,W.liga(w,a))});ARTEN.forEach(function(a){var c=W.chance(w,a,lg,{hp:100,runden:1}).sieg;if(c>m){m=c;best=a}});STR.set(k,best);return best}
function talent(x,fav){var a=werte(x,[0,0,0]);return RW().liga(a,fav)-RW().liga(werte(x),fav)}
function gold(c,r,lg){var P=KT().preise(lg,r.form),f=r.runden>1?c.finale:1;return c.sieg*P[0]+Math.max(0,f-c.sieg)/7*(P[1]+P[2])}
function ligaDa(z,L,r,id,w){var W=RW();if(r.fest)return r.liga;return L.reduce(function(m,x){return x.id===id?m:Math.max(m,W.liga(werte(x),r.art))},W.liga(w,r.art))}
function schaetze(z,x,L,R){var S=RS(),d=heute(z),W=RW(),w=werte(x),fav=strecke(x),mid=werte(x,reste(x).map(function(v){return v*.6})),K=R.filter(function(r){return lohnt(x,mid,r,fav,ligaDa(z,L,r,x.id,mid))}),P=laufplan(d+1,d+TAGE,K,{f:x.frische,ue:UEB[fav],run:RUN}),g=0;
 K.forEach(function(r){var p=S.prognose(z,x.id,r.tag,P),lg=p&&ligaDa(z,L,r,x.id,p.werte);if(p&&KT().darf(W.liga(p.werte,r.art),lg))g+=gold(W.chance(p.werte,r.art,lg,{hp:p.hp,runden:r.runden}),r,lg)});
 var e=S.prognose(z,x.id,d+TAGE,P),k=WERT[fav];return{x:x,w30:e.werte,fav:fav,wert:k,gold:g,rennen:K.length,jetzt:RW().zeit(w,fav,100),dann:RW().zeit(e.werte,fav,100),vor:w[k],plus:e.werte[k]-w[k],liga:W.liga(e.werte,fav),mehr:W.liga(e.werte,fav)-W.liga(w,fav),lauf:P.filter(function(p){return RAD[p.was]}).length}}
// Alle üben: jeder jeden zweiten Tag seine Strecke, für jedes Rennen der mit der besten Chance
function schaetzeAlle(z,L,R){var W=RW(),n=Math.floor(TAGE/2)-1,E=L.map(function(x){var f=strecke(x),r={rt:x.rt,ra:x.ra,rk:x.rk},i;for(i=0;i<n;i++)r=W.lerne(r,UEB[f]);return{x:x,f:f,w0:werte(x),w:werte(x,[r.rt,r.ra,r.rk]),m:werte(x,reste(x).map(function(v,i){return(v+[r.rt,r.ra,r.rk][i])/2}))}}),g=0,wer={};
 R.forEach(function(r){var b=null,lg=E.reduce(function(m,e){return Math.max(m,W.liga(e.m,r.art))},r.fest?r.liga:1);if(r.fest)lg=r.liga;E.forEach(function(e){if(!KT().darf(W.liga(e.m,r.art),lg))return;var c=W.chance(e.m,r.art,lg,{hp:100,runden:r.runden});if(!b||c.sieg>b.c.sieg)b={e:e,c:c}});if(b){g+=gold(b.c,r,lg);wer[b.e.x.id]=1}});
 function m(k){return schnitt(E.map(function(e){return e.w[k]-e.w0[k]}))||0}return{gold:g,tempo:m('tempo'),ausdauer:m('ausdauer'),E:E,laeufer:Object.keys(wer).length}}
var MERK={z:null,k:'',e:null};
function auswahl(z){tierHuelle(z);var k=[z.tick,z.hrM?z.hrM.n:0,z.hrt?z.hrt.n:0,z.gla.zaehler|0].join();if(MERK.z===z&&MERK.k===k)return MERK.e;
 var L=rudel(z),R=kalender(z,heute(z)+TAGE),K=L.filter(function(x){return kann(z,x)}).map(function(x){return{x:x,t:RW().rwArt(werte(x,[0,0,0]),strecke(x))}}).sort(function(a,b){return b.t-a.t||(a.x.id<b.x.id?-1:1)}).slice(0,6)
  .map(function(e){return schaetze(z,e.x,L,R)}).sort(function(a,b){return b.gold-a.gold||b.mehr-a.mehr||(a.x.id<b.x.id?-1:1)}).slice(0,3),e=K.length?{K:K,b:K[0],L:L,R:R,alle:schaetzeAlle(z,L,R)}:null;MERK={z:z,k:k,e:e};return e}
function kann(z,x){if(talent(x,strecke(x))<1||vergeben(z,x.id))return false;var f=RS().frei(z,x.id);return !!(f.ok||f.grund==='busy'||f.grund==='hurt'||unterwegs(z,x.id))}
function gerannt(z){var k;if(z.hrt&&z.hrt.letzt&&(z.hrt.letzt.hunde||[]).some(function(h){return h.laeufe>0}))return true;for(k in z.hr&&z.hr.t||{})if(z.hr.t[k].b.length)return true;return false}

// ── Der Vortrag ──
function po(k,n,e,ehr){return{k:'hr.gb.'+k,n:n,e:e,ehr:ehr}}
function runde(n){return n>=100?Math.round(n/10)*10:Math.round(n/5)*5}
function wahl(z){var A=auswahl(z);if(!A)throw new Error('kein Hund');var b=A.b,h=kurzName(b.x.name),n=A.L.length,E=A.alle,selbst=eins(E.E.map(function(e){return{id:e.x.id,e:e}}),b.x.id).e,mit=n>1,P=[{k:h,vor:rund(b.plus),nach:rund(selbst.w[b.wert]-selbst.w0[b.wert]),ehr:'s'}];
 if(mit){var o=E.E.filter(function(e){return e.x.id!==b.x.id});P.push({k:'hr.gb.andere',vor:0,nach:schnitt(o.map(function(e){var k=WERT[e.f];return e.w[k]-e.w0[k]})),ehr:'s'})}
 var T=[{d:{art:'vergleich',titel:'hr.gb.t1.'+b.fav,einheit:'s',paare:A.K.map(function(e){return{k:kurzName(e.x.name),vor:rund(RW().zeit(werte(e.x),b.fav,100)),nach:rund(RW().zeit(e.w30,b.fav,100)),ehr:'s'}})},satz:['hr.gb.s1',{h:h}],zeig:0,rufe:[['keeneye','hr.gb.r1']]}];
 if(mit)T.push({d:{art:'vergleich',titel:'hr.gb.t2',einheit:'wert',namen:['hr.gb.w.boy','hr.gb.w.pack'],paare:P},satz:['hr.gb.s2',{h:h}],zeig:0,rufe:[['bliss','hr.gb.r2']]});
 var W=[{k:'hr.gb.b.boy',n:(n-1)*TAGE,ehr:'s'}];if(mit)W.push({k:'hr.gb.b.pack',n:0,ehr:'s'});W.push({k:'hr.gb.b.bite',n:n*TAGE,ehr:'s'});
 T.push({d:{art:'balken',titel:'hr.gb.t3',einheit:'days',werte:W},satz:['hr.gb.s3',{}],zeig:W.length-1,rufe:[['greasepalm','hr.gb.r3']]});
 var wege=[{id:'boy',name:'hr.gb.w.boy',tage:TAGE,gewinn:[b.mehr>0?po('g.liga'+(b.mehr>1?'en':''),b.mehr,'wert','s'):po('g.'+b.wert,rund(b.plus),'wert','s'),po('g.gold',runde(b.gold),'gold','s')],preis:[po('p.boy',TAGE,'days','w'),po('p.rennen',b.rennen,'wert','s')],verzicht:[po('v.boy',0,'wert','w')].concat(mit?[po('v.rad',n-1,'wert','w')]:[])}];
 if(mit)wege.push({id:'pack',name:'hr.gb.w.pack',tage:TAGE,gewinn:[po('g.pack',rund((E.tempo+E.ausdauer)/2),'wert','s'),po('g.gold',runde(E.gold),'gold','s')],preis:[po('p.pack',n,'wert','w')],verzicht:[po('v.pack',0,'wert','w'),po('v.jagd',n,'wert','w')]});
 wege.push({id:'bite',name:'hr.gb.w.bite',tage:TAGE,gewinn:[po('g.bite',n,'wert','w')],preis:[po('p.bite',0,'gold','w')],verzicht:[po('v.bite',0,'wert','w'),po('v.ruhe',TAGE,'days','w')]});
 return{titel:'hr.gb.titel',kurz:['hr.gb.kurz.'+(b.mehr>1?'viel':b.mehr===1?'eins':'keine'),{h:h,n:b.mehr}],tafeln:T,wege:wege}}

// ── Buch führen: was das Rad eingetragen hat, welche Rennen heimkamen ──
function radTage(z,d,x){var id=x.id,l=d.l[id],jetzt=reste(x),B,g,K,R,t,p,i,frei=true,vor;if(!l){d.l[id]=jetzt;return}if(l[0]===jetzt[0]&&l[1]===jetzt[1]&&l[2]===jetzt[2])return;
 g=d.g[id]||(d.g[id]=[0,0,0]);d.l[id]=jetzt;p=z.hr&&z.hr.t[id];if(p&&p.kd<d.t){for(i=0;i<3;i++)g[i]+=Math.max(0,l[i]-jetzt[i]);return}      // seit dem letzten Blick kein Rennen: alles kam vom Rad
 B=RS().buch(z,id);K={};B.kurve.forEach(function(k){K[k[0]]=k});R={};B.rennen.forEach(function(r){R[r.tag]=1});vor=[l[0],l[1]];
 for(t=d.t;t<=heute(z);t++){p=t===heute(z)?jetzt:K[t]?[K[t][2],K[t][3]]:vor;if(R[t])frei=false;else for(i=0;i<2;i++)g[i]+=Math.max(0,vor[i]-p[i]);vor=p}
 if(frei)g[2]+=Math.max(0,l[2]-jetzt[2])}
function heimkehr(z,d,meins){var T=z.hrt,l,H,p,m;if(!T)return;if(T.st&&T.wette&&T.wette.gold>0&&T.ids.some(meins))d.w=[T.q,T.wette.gold];l=T.letzt;if(!l||l.q+':'+l.tag===d.q)return;d.q=l.q+':'+l.tag;
 if(d.w&&d.w[0]===l.q){if(!l.sieg&&(!l.aus||l.aus==='auf'))d.v+=d.w[1];d.w=null}      // zurückgezahlt wird nur, wenn das Rennen ausfiel (rennturnier.js daheim)
 H=l.hunde.filter(function(h){return meins(h.id)&&h.laeufe>0});if(!H.length)return;m=0;p=KT().preise(l.liga,l.form);H.forEach(function(h){if(h.platz===1)d.s++;if(h.platz>0&&h.platz<=3)d.p+=p[h.platz-1];if(h.platz&&(!m||h.platz<m))m=h.platz});d.r++;d.e.push([l.tag,ARTEN.indexOf(l.art),m]);if(d.e.length>4)d.e.shift();d.neu=heute(z)}
function zeiten(z,id,fav,von,bis){var m=schnitt(RS().buch(z,id).rennen.filter(function(r){return r.art===fav&&r.tag>=von&&r.tag<=bis&&r.zeit>0}).slice(-ZEITEN).map(function(r){return r.zeit}));return m==null?null:rund(m)}

// ── Stand ──
function vom(z,Z){return Z&&Z.d&&Z.d.l?Z.d:null}
function schritt(z,Z,d,x){var T=z.hrt,p={h:d.h||'',n:Math.max(0,Z.tage-Z.n),t:d.x?d.x.tag:0,v:d.v,r:d.r,lg:d.lg},k;if(!an())k='aus';else if(Z.weg==='boy'&&!x)k='weg';else if(!Z.n)k=Z.weg==='boy'?'start':'startalle';
 else if(T&&T.st&&T.ids.some(function(i){return Z.weg!=='boy'||i===d.id})){k=T.st;p.t=T.tag;var y=x||eins(RS().hunde(z),T.ids[0]);p.h=kurzName(y&&y.name)}
 else if(!d.x)k='keins';else k=Z.weg!=='boy'?'alle':RS().plan(z,d.id).some(function(q){return q.tag===heute(z)&&RAD[q.was]})?'rad':'ruhe';return['hr.gb.s.'+k,p]}
function stand(z,Z){var d=vom(z,Z),W=[],F=[],L=an()&&!d?rudel(z):[],x,A,vor;
 if(Z.weg==='boy'){if(!d){A=auswahl(z);if(!A)return leer();x=A.b.x;d=frisch(z,x,A.b.fav,L)}else x=eins(RS().hunde(z),d.id);var k=WERT[d.f],kk='hr.gb.k.'+k,nach=x?zeiten(z,d.id,d.f,Z.start+1,1e9):Z.letzt&&Z.letzt.wirkung[0]?Z.letzt.wirkung[0].nach:null;
  vor=typeof Z.vor[kk]==='number'?Z.vor[kk]:x?werte(x)[k]:0;W=[{k:'hr.gb.k.zeit.'+d.f,vor:d.z,nach:nach,e:'wert',ehr:'w',quelle:'hr.gb.q.zeit'},{k:kk,vor:vor,nach:rund(vor+(d.g[d.id]||[0,0,0])[NR[k]]*d.a[0]/1000),e:'wert',ehr:'b',quelle:'hr.gb.q.rad'}];F=[{art:'wert',id:d.id,k:d.h},{art:'wert',id:k,k:kk}]}
 else if(Z.weg==='pack'){if(!d)d=frisch(z,null,'',L);W=['tempo','ausdauer'].map(function(k,i){var q='hr.gb.k.'+k+'.alle',v=typeof Z.vor[q]==='number'?Z.vor[q]:d.a[i],s=0,h;for(h in d.g)s+=d.g[h][i]*d.c[h][i]/1000;return{k:q,vor:v,nach:rund(v+s/d.n),e:'wert',ehr:'b',quelle:'hr.gb.q.rad'}});F=[{art:'wert',id:'tempo',k:W[0].k},{art:'wert',id:'ausdauer',k:W[1].k}]}
 else return leer();
 W.push({k:'hr.gb.k.siege',vor:0,nach:d.s,e:'wert',ehr:'w',quelle:'hr.gb.q.siege'},{k:'hr.gb.k.preis',vor:0,nach:d.p,e:'gold',ehr:'w',quelle:'hr.gb.q.preis'});F.push({art:'wert',id:'gold',k:'hr.gb.k.preis'});
 if(d.x&&d.x.fest)F.push({art:'stadt',id:String(d.x.k),k:d.x.arena});return{teil:Z.tage?Z.n/Z.tage:0,schritt:schritt(z,Z,d,x),spieler:null,faeden:F,wirkung:W}}
function leer(){return{teil:0,schritt:['hr.gb.s.startalle',{}],spieler:null,faeden:[],wirkung:[]}}
function frisch(z,x,fav,L){var l=z.hrt&&z.hrt.letzt,D={t:heute(z),id:x?x.id:'',h:x?kurzName(x.name):'',f:fav,l:{},g:{},a:[],n:L.length,z:null,q:l?l.q+':'+l.tag:'',lg:x?RW().liga(werte(x),fav):0,r:0,s:0,p:0,e:[],neu:-1,w:null,v:0,x:null,kein:0,vl:0,nein:0,u:null,o:0};
 if(x){D.l[x.id]=reste(x);D.g[x.id]=[0,0,0];D.a=[rund(luecke(x,WERT[fav]))];D.z=zeiten(z,x.id,fav,0,heute(z))}
 else{D.c={};L.forEach(function(y){D.l[y.id]=reste(y);D.c[y.id]=[rund(luecke(y,'tempo')),rund(luecke(y,'ausdauer'))]});D.a=['tempo','ausdauer'].map(function(k){return rund(schnitt(L.map(function(y){return werte(y)[k]}))||0)})}return D}

// ── Ein Tag ──
// Um Mitternacht nur das Buch (tag). Suchen, anmelden und Plan schreiben folgen 20 Ticks später im Takt des Rennstalls (Hülle um AT3RENNSTALL.schritt, wie MA8a beim Einsatzplaner): zwei kleine Stücke statt eines großen, in tag ist nur 1 ms erlaubt.
//  d.o 1 = heute noch offen. Bleibt es offen (gleich danach gespeichert und geladen), holt die nächste Nacht es nach
function tag(z,Z){var d=Z.d,L,x;if(!an()||!vom(z,Z))return'hinfaellig';if(d.o){d.o=0;if(Z.weg==='boy')boyPlan(z,Z,d);else packPlan(z,Z,d)}L=RS().hunde(z);if(Z.weg==='boy'){x=eins(L,d.id);if(!x)return'hinfaellig';radTage(z,d,x)}else{if(!L.length)return'hinfaellig';L.forEach(function(y){if(d.c[y.id])radTage(z,d,y)})}
 d.t=heute(z);heimkehr(z,d,function(i){return Z.weg!=='boy'||i===d.id});d.o=1;tierHuelle(z)}
function arbeite(z){var i,Z,L=z.ko&&z.ko.ziele;if(L)for(i=0;i<L.length;i++){Z=L[i];if(Z.phase!==ID||!Z.d||!Z.d.o)continue;Z.d.o=0;z.ko.n++;if(Z.weg==='boy')boyPlan(z,Z,Z.d);else packPlan(z,Z,Z.d)}}
function boyPlan(z,Z,d){var L=RS().hunde(z),x=eins(L,d.id),t=heute(z),R,u,w;if(!x)return;radWeg(z,d.id,L);w=werte(x);R=naechstes(z,d,Z.start+Z.tage+Z.pause,function(r){return lohnt(x,w,r,d.f,r.liga||RW().liga(w,r.art))});
 if(R&&R.fest&&R.ab<=t&&!(z.hrt&&z.hrt.st)){if(melde(z,Z,R,[d.id]))return;if(verpasst(z,d,R))R=null}u=unterwegs(z,d.id);R=(u?[u]:[]).concat(R&&!(u&&R.tag===u.tag)?[R]:[]);schreibe(z,x,laufplan(t+1,t+VOR-1,R,{f:x.frische,ue:UEB[d.f],run:RUN}),6)}
function packPlan(z,Z,d){var S=RS(),W=RW(),L=rudel(z),t=heute(z),r=naechstes(z,d,Z.start+Z.tage+Z.pause,function(){return true}),b=null,da;
 function geht(x,w){return KT().darf(W.liga(w,r.art),r.liga)&&(r.ab>t||S.frei(z,x.id).ok)}
 if(r&&r.fest&&!(z.hrt&&z.hrt.st)){da=d.u&&d.u[0]===r.tag&&eins(L,d.u[1]);if(!da||!geht(da,werte(da))){L.forEach(function(x){var w=werte(x),c;if(!geht(x,w))return;c=W.chance(w,r.art,r.liga,{hp:100,runden:r.runden}).sieg;if(!b||c>b[0])b=[c,x.id]});d.u=b?[r.tag,b[1]]:null}
  if(r.ab<=t){if(d.u&&melde(z,Z,r,[d.u[1]]))return;if(verpasst(z,d,r))r=null}}
 da=null;if(r&&!r.fest)L.forEach(function(x){var v=W.rwArt(werte(x),r.art);if(!da||v>da[0])da=[v,x.id]});      // bis zur Ansage ruht nur der Beste am Ansagetag, damit die Liga zu ihm passt
 L.forEach(function(x,i){var laeufer=d.u&&d.u[1]===x.id,u,P;if((t+i)%5&&!laeufer)return;u=unterwegs(z,x.id);P=u?[u]:r&&(r.fest?laeufer&&d.u[0]===r.tag:da[1]===x.id)?[r]:[];      // reihum: jeder Hund ist alle fünf Nächte dran, der Läufer jede
  schreibe(z,x,laufplan(t+1,t+VOR-1,P,{f:x.frische,ue:UEB[strecke(x)],run:PACK_RUN,jeden:1,nr:i}),11)})}
function start(z,weg,Z){if(weg==='bite')return{ok:1,ohne:1};if(!an())return{ok:0,grund:'closed'};var A=auswahl(z),L=rudel(z),x;if(!A)return{ok:0,grund:'nobody'};
 if(weg==='boy'){x=A.b.x;Z.d=frisch(z,x,A.b.fav,L)}else if(weg==='pack'&&L.length>1)Z.d=frisch(z,null,'',L);else return{ok:0,grund:'closed'};
 var d=Z.d,t=heute(z);kalender(z,t+TAGE).forEach(function(r){if(r.ansage>=0)d.vl=Math.max(d.vl,r.tag-r.ansage-(r.form==='gross'?5:3))});var w=x&&werte(x),u=x&&unterwegs(z,x.id),R=naechstes(z,d,t+TAGE,function(r){return !x||lohnt(x,w,r,d.f,r.liga||RW().liga(w,r.art))});R=(u?[u]:[]).concat(R?[R]:[]);
 (x?[x]:L).forEach(function(y,i){var P=laufplan(t+1,t+VOR-1,x?R:[],x?{f:y.frische,ue:UEB[d.f],run:RUN}:{f:y.frische,ue:UEB[strecke(y)],run:PACK_RUN,jeden:1,nr:i});schreibe(z,y,[{tag:t,was:'rest'}].concat(P),VOR)});if(x){radWeg(z,x.id,L);if(!u&&R[0]&&R[0].fest&&R[0].ab<=t)melde(z,Z,R[0],[x.id])}return{ok:1}}      // heute kein Übungskampf und keine Hatz mehr, das Rad dreht sich ab morgen
function ende(z,Z){var d=vom(z,Z),S=RS();if(!d||!S||S.AUS)return;if(Z.weg==='boy')raeume(z,d.id);else S.hunde(z).forEach(function(x){raeume(z,x.id)})}

// ── Zwischenstand nach jedem Rennen und Schlussvortrag. Beim Schluss gibt es ziel.d nicht mehr: Hund und Zahlen stehen im eingefrorenen Stand ──
function platz(n){return n===1?'1st':n===2?'2nd':n===3?'3rd':n>3?n+'th':'no final'}
function verlauf(z,Z,s){var id=s.faeden[0]&&s.faeden[0].id,x=an()&&eins(RS().hunde(z),id),k=s.wirkung[1].k.split('.').pop(),B,P;if(!x)return null;if(k==='kraft')k='ausdauer';B=RS().buch(z,id);      // Kraft steht nicht in der Kurve des Rennstalls

 P=B.kurve.filter(function(p){return p[0]>=Z.start&&p[0]<=(Z.ende||1e9)});if(P.length<3)return null;var R={},T;B.rennen.forEach(function(r){var t=KT().platz(r.tag)?r.tag:r.tag-1;if(r.tag>Z.start&&r.tag<=(Z.ende||1e9)){R[t]=R[t]||[];R[t].push(r)}});T=Object.keys(R).map(Number).sort(function(a,b){return a-b});      // ein Turnier von Tag 26 hat sein Finale am Tag danach; so viele Läufe wie Runden = Finale erreicht
 return{d:{art:'verlauf',titel:'hr.gb.b1.'+k,einheit:'wert',reihen:[{k:'hr.gb.lern.'+k,p:P.map(function(p){return[p[0],werte(x,[p[2],p[3],1000])[k]]}),ehr:'w'},{k:'hr.gb.frische',p:P.map(function(p){return[p[0],p[1]]}),ehr:'w'}]},satz:T.length?['hr.gb.bs1',{a:T.map(function(t){return t+' ('+(R[t].length>=KT().platz(t).runden?platz(R[t][R[t].length-1].platz):'out')+')'}).join(', '),n:rund(s.wirkung[1].nach-s.wirkung[1].vor)}]:['hr.gb.bs1.0',{n:rund(s.wirkung[1].nach-s.wirkung[1].vor)}],zeig:0,rufe:[['bliss','hr.gb.r4']]}}
function bericht(z,Z,ende){var s=ende&&Z.stand?Z.stand:stand(z,Z),w=s.wirkung,boy=Z.weg==='boy',p=s.schritt&&s.schritt[1]||{},T=[],v,d=Z.d,k;if(!w||w.length<4)return{titel:'hr.gb.titel',kurz:['hr.gb.e.weg',{h:p.h||''}],tafeln:[],wege:[]};
 if(boy){v=verlauf(z,Z,s);if(v)T.push(v);if(w[0].nach!=null)T.push({d:{art:'vergleich',titel:'hr.gb.b2',einheit:'s',paare:[w[0]].map(function(e){return{k:e.k,vor:e.vor,nach:e.nach,ehr:'w'}})},satz:w[0].vor==null?['hr.gb.bs2.neu',{b:rund(w[0].nach)}]:['hr.gb.bs2.'+(w[0].nach<w[0].vor?'gut':'arm'),{a:rund(w[0].vor),b:rund(w[0].nach)}],zeig:0,rufe:[['keeneye','hr.gb.r5']]})}
 else{if(Z.lauf&&Z.lauf.p.length>=3)T.push({d:{art:'verlauf',titel:'hr.gb.b1.alle',einheit:'wert',reihen:[{k:Z.lauf.k,p:Z.lauf.p,ehr:Z.lauf.ehr}]},satz:['hr.gb.bs1.alle',{}],zeig:0,rufe:[['bliss','hr.gb.r4']]});T.push({d:{art:'vergleich',titel:'hr.gb.b2.alle',einheit:'wert',paare:w.slice(0,2).map(function(e){return{k:e.k,vor:e.vor,nach:e.nach,ehr:e.ehr}})},satz:['hr.gb.bs2.alle',{}],zeig:0,rufe:[['keeneye','hr.gb.r7']]})}
 var G=[{k:'hr.gb.k.preis',n:w[3].nach,ehr:'w'}];if(ende)G.unshift({k:'hr.gb.geschaetzt',n:goldGesagt(Z),ehr:'s'});if(p.v>0)G.push({k:'hr.gb.wetten',n:p.v,ehr:'w'});
 T.push({d:{art:'balken',titel:'hr.gb.b3',einheit:'gold',werte:G},satz:p.v>0?['hr.gb.bs3.wette',{a:w[3].nach,b:p.v}]:['hr.gb.bs3.'+(w[2].nach?'sieg':w[3].nach?'geld':'0'),{n:w[2].nach,r:p.r||0,g:w[3].nach}],zeig:ende?1:0,rufe:[['greasepalm','hr.gb.r6']]});
 if(ende)k=schluss(z,Z,s,p);else{var e=d&&d.e[d.e.length-1]||[0,0,0];k=['hr.gb.halb.'+(e[2]===1?'sieg':e[2]===2||e[2]===3?'geld':e[2]?'hinten':'raus'),{h:boy?d.h:'',p:platz(e[2]),t:e[0],n:Math.max(0,Z.tage-Z.n)}];if(!boy)k[0]+='.alle'}
 return{titel:'hr.gb.titel',kurz:k,tafeln:T,wege:[]}}
function goldGesagt(Z){return Z.gewinn.filter(function(g){return g.k==='hr.gb.g.gold'})[0].n}
// Stimmte seine Schätzung? boy: Ligen gegen Ligen (oder Punkte), pack: Preisgeld gegen Preisgeld
function schluss(z,Z,s,p){if(Z.weg!=='boy'){var a=goldGesagt(Z),b=s.wirkung[3].nach;return['hr.gb.e.alle'+(b>=a*.8?'':'.arm'),{a:a,b:b}]}if(Z.wie==='hinfaellig')return['hr.gb.e.weg',{h:p.h||''}];
 var fav=s.wirkung[0].k.split('.').pop(),x=an()&&eins(RS().hunde(z),s.faeden[0].id),g=Z.gewinn[0],W=RW(),k=WERT[fav],ist=rund(s.wirkung[1].nach-s.wirkung[1].vor),mehr;if(!x)return['hr.gb.e.weg',{h:p.h||''}];if(!/liga/.test(g.k))return['hr.gb.e.punkte'+(ist>=g.n*.8?'':'.arm'),{h:s.faeden[0].k,a:g.n,b:ist}];
 mehr=W.liga(werte(x),fav)-(p.lg||1);return['hr.gb.e.liga'+(mehr>=g.n?'':mehr>0?'.arm':'.null'),{h:s.faeden[0].k,a:g.n,b:mehr}]}

function themen(z){var L=[],O=KO.offen(z).filter(function(Z){return Z.phase===ID});if(!an())return L;O.forEach(function(Z){if(Z.d&&Z.d.neu===heute(z)&&Z.n<Z.tage)L.push({id:'boy',art:'stand',rang:2,ziel:Z.id,titel:'hr.gb.titel'})});
 if(!O.length&&gerannt(z)&&RS().hunde(z).some(function(x){return kann(z,x)}))L.push({id:'boy',art:'wahl',rang:3,titel:'hr.gb.titel'});return L}
function vortrag(z,t){if(t.art==='wahl')return wahl(z);var Z=KO.ziel(z,t.ziel);if(!Z)throw new Error('Ziel fehlt: '+t.ziel);return bericht(z,Z,t.art==='ende')}
KO.melde({id:ID,themen:themen,vortrag:vortrag,start:start,tag:tag,stand:stand,ende:ende});RS();
var P={TAGE:TAGE,RUN:RUN,strecke:strecke,talent:talent,auswahl:auswahl,kalender:kalender,laufplan:laufplan,champion:champion};if(NODE)module.exports=P;root.AT3KOHR=P;
})(typeof self!=='undefined'?self:globalThis);
