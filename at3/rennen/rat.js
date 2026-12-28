// WAS DIE DATEI TUT: The Dog Races (HUNDERENNEN_FAHRPLAN.md, Schritt HR8; L4HUNDERENNEN): Quintus rät, welches Hunderennen bald ist, welcher Hund passt, wie er trainiert oder ruht und wann er losläuft. Ein Ja genügt.
// Bau wie The Beast Fair (tierring/rat.js, TK13), eine Datei mit drei Rollen:
//  1. RAT, reine Rechnung (Worker und Node): kein zweites Rechenwerk. Prognose aus rennstall.js, Chance und Liga aus rennwerte.js, Kalender aus hunderennen-termine.js, alle unverändert.
//     Der Hauptkern hat keinen Weltstand, nur Meldungen. prognose(E) stellt daraus für einen Hund so viel Stand her, wie rennstall.js liest (Gesundheit, Frische, Gelerntes, Plan).
//  2. Worker (new Worker('rennen/rat.js')): rechnet neben dem Bild, nur solange die Seite offen ist oder die Wache etwas fragt. Die Hunde malt der Malkern von tierring/rat.js ({tun:'bild'}), danach ist er wieder weg.
//  3. Seite im Hauptkern: L4HUNDERENNEN.auf({termin, id, von}) (feste Schnittstelle), zu(), offen(), lage() für die Missionstafel, knopf(id) für Zwinger- und Hundekarte in spiel.js.
// Rat: Abfahrt = letzter Tag, an dem der Hund sicher rechtzeitig kommt (mindestens HALB Ticks Luft, sonst einen Tag früher). Davor ein bis drei Ruhetage (keiner nur, wenn das mindestens zwei Punkte bringt), davor Lauftage im Wechsel mit Ruhe (nach 1, 2, 3, 5 oder keinem
//  Lauftag ein Ruhetag), Übung nach Rennart. Genommen wird, was im Mittel das meiste Preisgeld bringt (Siegchance × Preis); Laufen gewinnt bei Gleichstand, denn Gelerntes bleibt.
//  Drei Zahlen, alle gegen dasselbe Feld: wie er ist, mit diesem Plan, jeden Tag laufen ohne Pause. Alles geschätzt, darum ~ und gestrichelt.
// Liga: Bis zur Ansage richtet sie sich nach dem besten freien Hund (rennturnier.js liga). Darum rechnet liga() hier den Morgen der Ansage voraus, samt der Eigenheit, dass ein Hund, der an dem Tag im Rad läuft, nicht als frei zählt.
//  Beides wird probiert, am Tag der Ansage ruhen (er bestimmt die Liga selbst) oder laufen; es entscheidet das Preisgeld im Mittel. Fällt die Liga dadurch unter seine, sagt die Seite das (duckt).
// Ja = Befehl hrPlan (Laufen, Ruhe, Reise, Rennen, Heimkehr). Losschicken (hrMeld) macht wache() am Abfahrtstag, einmal je Tagesmeldung des Rennstalls und beim Start. Der Plan steht im Spielstand (z.hr), darum überlebt das Ja Speichern und Laden.
// Ohne MA läuft alles gleich: Gefragt werden nur kern.hunderennen() und kern.rennstall(), nie der gemeinsame Kalender. MA7 führt den Turniertag mit L4HUNDERENNEN.auf({termin:'HR:14'}) hierher.
// Nie ein Weg zum Kaufen (Regel 24): Fehlt ein Hund, führt der Knopf zu Rabies' Gerüchten oder zu Search the Wilds (vorhandene Missionen).
// Kosten: geschlossen nichts je Bild. Notausschalter ?hr8=0, ?hr=0: keine Mission, kein Knopf, niemand läuft los; Pläne laufen im Rennstall einfach aus. Texte sprache/hunderennen-en.json. Zahlen sind Vorschläge (Regel 11).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,D=root.document,WORKER=!NODE&&!D&&typeof root.importScripts==='function',Q=root.location&&root.location.search||'';
var AUS=/[?&]hr8?=0(?![0-9])/.test(Q),TAG=12000,VOR=14,HALB=5000,PUFFER=600,SOLL=70,WUND=50,HEIL=15,GEHJETZT=.05,GLEICH=.98,KURZ=.02,MAXH=6,PAUSEN=[3,2,5,1,99],RUHE=[1,2,3,0];
var RAD={sprint:1,distance:1,both:1,weight:1},UEB=['sprint','distance','both','weight','rest'],WAHL={dash:['sprint','both'],mile:['both','sprint','distance'],long:['distance','both'],weight:['weight','distance']};

// ══════ 1. Die Rechnung ══════
function bau(L){      // L = {RS, RW, KT}: rennstall, rennwerte, hunderennen-termine
 var RS=L.RS,RW=L.RW,KT=L.KT;
 // E = {tag, tick, hunde: kern.rennstall().hunde, plan: kern.rennstall().plan, roh: {id: Gesundheit im Kampftraining}, horn, frei: {id: Antwort des Rennstalls}, messe: {id: Tag im Tierturnier}, termin}
 function von(E,id){for(var i=0;i<E.hunde.length;i++)if(E.hunde[i].id===id)return E.hunde[i];return null}
 function wund(E,x){var f=E.frei&&E.frei[x.id];return f&&!f.ok&&f.grund==='hurt'&&f.bis>E.tag+Math.max(1,Math.ceil((WUND-x.hp)/HEIL))?f.bis:0}
 function prognose(E,x,tag,tage){var r=x.id.slice(2),hp=E.roh&&E.roh[r]!=null?Math.max(x.hp,E.roh[r]):x.hp,o={id:r,name:x.name,srt:'hund',rasse:x.rasse,seed:x.seed},p=(E.plan||{})[x.id]||[],a='',b='',i,q,bt={},t={};
  if(x.id.charAt(0)==='h')o.e=[r];else o.t={wund:wund(E,x)};bt[r]={an:0,hp:hp,rest:1000,tag:-1};
  for(i=0;i<VOR;i++){q=p.filter(function(y){return y.tag===E.tag+i})[0];a+=q?{sprint:'s',distance:'d',both:'b',weight:'w',rest:'r',road:'o',race:'c',home:'h'}[q.was]:'.';b+=q?{spieler:'s',ziel:'z'}[q.von]||'p':'.'}
  // Herkunft hier immer Plan: Was der Spieler im Beastrium gesetzt hat, steht schon als eigener Tag im Vorschlag
  t[x.id]={f:x.frische,r:[x.rt,x.ra,x.rk],p:[E.tag,a,b.replace(/s/g,'p')],u:RAD[(p.filter(function(y){return y.tag===E.tag})[0]||{}).was]?E.tag:-1,kd:-1,x:-1,g:hp-x.hp,b:[],bz:[0,0,0,0],k:'',ti:null,ma:null};
  var z={tick:E.tick,gla:{platz:1,bt:{t:bt,p:[]}},dwi:{zw:[]},hr:{tag:E.tag,t:t,q:[]}},alt=root.AT3TIERTRAINING;root.AT3TIERTRAINING={_alle:function(){return[Object.assign({},o)]},horn:function(){return E.horn?1:0}};
  try{return RS.prognose(z,x.id,tag,tage)}finally{if(alt===undefined)delete root.AT3TIERTRAINING;else root.AT3TIERTRAINING=alt}}
 function werte(x){return RW.werte({rasse:x.rasse,seed:x.seed,rt:x.rt,ra:x.ra,rk:x.rk})}
 function chance(w,t,lg,hp){return RW.chance(w,t.rennart,lg,{hp:hp,runden:t.runden})}
 // Abfahrtstag oder -1 (zu spät)
 function abfahrt(t,tag,tick){var luft=t.tag*TAG+KT.BEGINN-t.weg-t.los*TAG,ab=Math.max(t.fest?0:t.ansage,luft>=HALB?t.los:t.los-1);if(ab>tag)return ab;return tick+t.weg+PUFFER<=t.tag*TAG+KT.BEGINN?tag:-1}
 function heim(t){var n=Math.max(1,Math.ceil(t.weg/TAG)),R=[];for(var i=0;i<n;i++)R.push(t.tag+t.tage+i);return R}
 function rest(a,b){var R=[];for(var d=a;d<b;d++)R.push({tag:d,was:'rest'});return R}
 // Der ganze Weg: eigene Tage bis zur Abfahrt, dann Reise, Rennen, Heimkehr
 function ganz(t,ab,tage){var M=tage.slice(),d;for(d=ab;d<t.tag;d++)M.push({tag:d,was:'road'});for(d=0;d<t.tage;d++)M.push({tag:t.tag+d,was:'race'});heim(t).forEach(function(h){M.push({tag:h,was:'home'})});return M}
 // Liga des Rennens: nach der Ansage fest, vorher vorausgerechnet wie rennturnier.js liga(): der beste freie Hund am Morgen der Ansage, ist keiner frei, der beste überhaupt
 function ligaFest(E){return E.termin.fest||E.tag>=E.termin.ansage}
 function liga(E,x,tage,M){var t=E.termin,b=0,a=0;if(ligaFest(E))return t.liga;if(!M.andere)M.andere={};
  function dazu(y,plan){var heute=plan.filter(function(q){return q.tag===t.ansage})[0],p=prognose(E,y,t.ansage,plan),w=p.werte,f=E.frei&&E.frei[y.id],l;if(heute&&RAD[heute.was]){var n=RW.lerne({rt:p.rt,ra:p.ra,rk:p.rk},heute.was);w=RW.werte({rasse:y.rasse,seed:y.seed,rt:n.rt,ra:n.ra,rk:n.rk})}
   l=RW.liga(w,t.rennart);return[l,(f&&!f.ok&&f.grund!=='busy'&&f.bis>t.ansage)||p.gesund<WUND||heute&&RAD[heute.was]?0:l]}
  var o=M.andere[x.id]||(M.andere[x.id]=E.hunde.filter(function(y){return y.id!==x.id}).map(function(y){return dazu(y,(E.plan||{})[y.id]||[])}));o.concat([dazu(x,tage)]).forEach(function(v){a=Math.max(a,v[0]);b=Math.max(b,v[1])});return b||a||1}
 function preis(t,lg){return KT.preise(lg,t.form)[0]}
 // Der Rat für einen Hund. eigene = vom Spieler geänderte Tage {tag: Übung|'rest'}
 var MERK={E:null,m:{}};
 function rat(E,id,eigene,geht){var x=von(E,id),t=E.termin,ab=abfahrt(t,E.tag,E.tick),d1=E.tag+1,f,r,w,S,best;if(!x)return null;if(MERK.E!==E)MERK={E:E,m:{}};f=(E.frei||{})[id];w=werte(x);
  r={id:id,ab:ab,w:{tempo:w.tempo,ausdauer:w.ausdauer,zug:w.zug,kg:w.kg},nicht:'',bis:0,darf:0,tage:[],heute:Math.min(x.hp,x.frische),liga:t.liga,dogLiga:RW.liga(w,t.rennart),talent:RW.liga(Object.assign({},w,w.anlage),t.rennart),ueb:WAHL[t.rennart][0]};
  if(ab<0){r.nicht='spaet';return r}
  if(E.messe&&E.messe[id]!=null&&!geht){r.nicht='messe';r.bis=E.messe[id];return r}
  if(f&&!f.ok&&!geht){r.bis=f.bis|0;if(f.grund==='unfit')r.nicht='gone';else if(f.grund==='away'&&f.bis>ab)r.nicht='away';else if(wund(E,x)>ab)r.nicht='wound';if(r.nicht)return r}
  function los(tage,lg){var G=ganz(t,ab,tage),p=prognose(E,x,t.tag,G),l=lg||liga(E,x,G,MERK.m),c=chance(p.werte,t,l,p.hp);return{tage:tage,p:p,liga:l,c:c,wert:c.sieg*preis(t,l)*(KT.darf(RW.liga(p.werte,t.rennart),l)?1:0)}}
  function muster(ue,ru,n,an){var R=rest(d1,ab),k=0,i,z=0;for(i=R.length-1-ru;i>=0;i--){if(an&&R[i].tag===t.ansage){k=0;continue}if(k===n){k=0;continue}R[i].was=ue;k++;z++}return z?R:null}
  S=MERK.m['s'+id];if(!S){var ruh=los(rest(d1,ab)),lauf=null;RUHE.forEach(function(ru){WAHL[t.rennart].forEach(function(ue){PAUSEN.forEach(function(n){[1,0].forEach(function(an){var R=!an&&(ligaFest(E)||t.ansage>=ab-ru)?null:muster(ue,ru,n,an&&!ligaFest(E)),p;if(!R)return;p=los(R);p.ue=ue;if(!lauf||(ru?p.wert>lauf.wert*(1+1e-9):p.wert>lauf.wert&&p.c.sieg>=lauf.c.sieg+KURZ))lauf=p})})})});
   best=lauf&&lauf.wert>=ruh.wert*GLEICH?lauf:ruh;S=MERK.m['s'+id]={ruh:ruh,lauf:lauf,best:best}}
  best=S.best;r.ueb=S.lauf&&S.lauf.ue||r.ueb;
  if(eigene){var E2=rest(d1,ab);E2.forEach(function(q){if(eigene[q.tag])q.was=eigene[q.tag]});best=los(E2);r.selbst=JSON.stringify(E2)!==JSON.stringify(S.best.tage)?1:0}
  r.liga=best.liga;r.preis=preis(t,best.liga);r.tage=ganz(t,ab,best.tage);r.plan=best.c;r.planW={tempo:best.p.werte.tempo,ausdauer:best.p.werte.ausdauer,zug:best.p.werte.zug};r.hp=best.p.hp;r.frische=best.p.frische;r.wert=best.wert;
  r.jetzt=chance(w,t,best.liga,r.heute);r.ohne=los(rest(d1,ab).map(function(q){return{tag:q.tag,was:r.ueb}}),best.liga).c;
  r.laeuft=best.tage.filter(function(q){return q.was!=='rest'}).length;r.plus=r.plan.sieg-r.jetzt.sieg;
  r.zieldog=RW.liga(best.p.werte,t.rennart);r.steigt=r.liga>r.dogLiga&&!ligaFest(E)&&r.zieldog===r.liga?1:0;
  r.duckt=!ligaFest(E)&&r.liga<r.zieldog&&best.tage.some(function(q){return q.tag===t.ansage&&RAD[q.was]})?1:0;r.fit=prognose(E,x,ab,r.tage).gesund;r.darf=r.fit>=WUND&&KT.darf(r.zieldog,r.liga)?1:0;
  if(!KT.darf(r.zieldog,r.liga))r.nicht='raub';else if(r.fit<WUND)r.nicht='schwach';
  // Aussichtslos = weniger als die Hälfte von reinem Glück (Tag 3: 1 aus 8, Tag 14: 1 aus 24, Tag 26: 1 aus 32)
  // Wer noch chancenlos ist, aber bessere Anlagen hat und bis dahin läuft, darf hin: Es kostet nichts, niemand stirbt, und Gelerntes bleibt (lehrt)
  r.plusF=r.plan.finale-r.jetzt.finale;r.urteil=r.hp<SOLL?'muede':r.plan.sieg<.5/t.n?(r.talent>r.dogLiga&&r.laeuft?'lehrt':'weak'):r.selbst?'selbst':r.plus<GEHJETZT&&r.plusF<GEHJETZT?'go':r.laeuft?'train':'rest';r.passt=passt(r,t,x);return r}
 // Eignung in einem Satz (Schlüssel für die Sprachdatei) und die Strecke, die ihm am besten läge
 function passt(r,t,x){var a=t.rennart,w=r.planW,b='',m=0;if(r.urteil==='lehrt')return{k:'roh'};if(r.urteil==='weak'){['dash','mile','long','weight'].forEach(function(k){var c=RW.chance(Object.assign({},werte(x),w),k,r.liga,{hp:100,runden:1}).sieg;if(c>m+.02&&c>.1){m=c;b=k}});
   if(b&&b!==a)return{k:'will',art:b};return{k:a!=='weight'&&r.w.kg>=45?'schwer':r.w.kg<14?'klein':'nichts'}}
  if(a==='weight')return{k:w.zug>=70?'zug':'zugso'};return{k:w.tempo>=70&&w.ausdauer>=65?'beides':w.tempo>=w.ausdauer+8?'schnell':w.ausdauer>=w.tempo+8?'zaeh':r.w.kg<14?'klein2':'so'}}
 function gut(r){return !!r&&!r.nicht&&r.urteil!=='muede'&&r.urteil!=='weak'}
 // Alle Hunde (höchstens 18), davon höchstens drei: der gefragte zuerst, dann nach der Siegchance am Renntag nach Plan
 function drei(E,wahl,zusage){var Z=zusage||[],L=E.hunde.map(function(x){return rat(E,x.id,null,Z.indexOf(x.id)>=0)}).filter(Boolean);L.sort(function(a,b){return(b.id===wahl)-(a.id===wahl)||(Z.indexOf(b.id)>=0)-(Z.indexOf(a.id)>=0)||gut(b)-gut(a)||(!b.nicht)-(!a.nicht)||(b.plan?b.plan.sieg:0)-(a.plan?a.plan.sieg:0)||(a.id<b.id?-1:1)});
  return{L:L.slice(0,3),n:L.length,gut:L.filter(gut).length,arten:L.map(function(r){return r.nicht||r.urteil})}}
 function naechstes(tag){var n=KT.naechster(tag),p=KT.platz(n);return p?{tag:n,art:p.art,form:p.form}:null}
 // Morgens: Plan nachziehen (neuer Ort, neue Abfahrt, Heimweg jenseits der 14 Tage); eigene Tage bleiben
 function nachziehen(E,alt){var t=E.termin,ab=abfahrt(t,E.tag,E.tick),M={},R=[];if(ab<0)return{ab:-1,tage:[]};(alt||[]).forEach(function(q){if(RAD[q.was]||q.was==='rest')M[q.tag]=q.was});for(var d=E.tag;d<ab;d++)if(d>E.tag||M[d])R.push({tag:d,was:M[d]||'rest'});return{ab:ab,tage:ganz(t,ab,R)}}
 return{prognose:prognose,abfahrt:abfahrt,liga:liga,rat:rat,drei:drei,gut:gut,naechstes:naechstes,nachziehen:nachziehen}}

if(NODE){module.exports={AUS:AUS,SOLL:SOLL,bau:function(){return bau({RS:require('../rennstall.js'),RW:require('../rennwerte.js'),KT:require('../hunderennen-termine.js')})}};return}

// ══════ 2. Worker ══════
if(WORKER){var R0=null,ORTE='../',ORIG=root.importScripts;
 // Die Dateien des Weltkerns nennen ihre Nachbarn ab at3/, dieser Worker wohnt eins tiefer
 var drauf=function(u){return/^([a-z]+:|\/)/.test(u)?u:ORTE+u};root.importScripts=function(){return ORIG.apply(root,[].map.call(arguments,drauf))};
 var XH=root.XMLHttpRequest;root.XMLHttpRequest=function(){var x=new XH(),o=x.open;x.open=function(m,u,a){return o.call(x,m,drauf(u),a)};return x};
 var EE=null;root.onmessage=function(e){var d=e.data,t0=root.performance.now(),a,R;try{
   if(!R0){root.importScripts('rennwerte.js'+Q,'rennstall.js'+Q,'hunderennen-termine.js'+Q);R0=bau({RS:root.AT3RENNSTALL,RW:root.AT3RENNWERTE,KT:root.AT3RENNTERMINE})}R=R0;if(d.E)EE=d.E;
   if(d.tun==='drei'){a=R.drei(EE,d.wahl,d.zusage);a.naechstes=R.naechstes(EE.termin.tag+EE.termin.tage)}else if(d.tun==='rat')a=R.rat(EE,d.id,d.eigene,d.geht);else if(d.tun==='wache')a=d.L.map(function(x){return Object.assign({id:x.id},R.nachziehen(EE,x.plan))});
   root.postMessage({nr:d.nr,erg:a,ms:root.performance.now()-t0})}catch(x){root.postMessage({nr:d.nr,fehler:String(x&&x.stack||x)})}};
 return}
if(!D||root.L4HUNDERENNEN)return;

// ══════ 3. Seite und Wache im Hauptkern ══════
var SRC=D.currentScript&&D.currentScript.src||'',V=(SRC.match(/[?&]v=([^&#]+)/)||[])[1]||'',VV=V?'?v='+V:'',AT3=SRC.replace(/rennen\/[^/]*([?#].*)?$/,'');
var TX=null,O=null,FOKUS=null,NR=0,W=null,WART={},STAND=null,HOLT=false,PROBE=null,UHR=0,LETZTM={rat:0,bild:0,bau:0},NAMEN=null,KOPF=null,BILDER={},BILDW=null,ZULETZT=null;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function hat(k){return !!TX&&typeof TX[k]==='string'}
function t(k,w){return String(hat(k)?TX[k]:k).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function kern(){if(PROBE)return PROBE;var S=root.AT3SPIEL,k=S&&S.kern&&S.kern();return k&&k.hunderennen&&k.rennstall?k:null}
function ruhig(){return !!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches)}
function tickJetzt(d){var k=kern(),z=k&&k.zustand;return z&&z.tick>=d*TAG&&z.tick<(d+1)*TAG?z.tick:d*TAG+TAG/2}
function heute(){var k=kern(),z=k&&k.zustand;return z&&z.tick>0?Math.floor(z.tick/TAG):STAND?STAND.tag:0}

// ── Rechner ──
function werker(){if(!W){W=new root.Worker(AT3+'rennen/rat.js'+(Q?Q+(V?'&v='+V:''):VV));W.onmessage=function(e){var d=e.data,f=WART[d.nr];delete WART[d.nr];if(!f)return;if(d.fehler)f[1](new Error(d.fehler));else{LETZTM.rat=d.ms;f[0](d.erg)}};
  W.onerror=function(e){var L=WART;WART={};for(var k in L)L[k][1](new Error(e&&e.message||'worker'));werkerWeg()}}return W}
function werkerWeg(){if(W){W.terminate();W=null}}
function frage(d){return new Promise(function(ja,nein){d.nr=++NR;WART[d.nr]=[ja,nein];werker().postMessage(d)})}

// ── Daten holen ──
function lies(kurz){var k=kern();if(!k)return Promise.reject(new Error('no core'));return Promise.all([k.rennstall(),k.hunderennen(),!kurz&&k.tiertraining?k.tiertraining():null,!kurz&&k.tierstall?k.tierstall():null]).then(function(r){var S=r[0],T=r[1];if(!S||!T)return null;STAND={tag:S.tag,termin:T.naechster,lauf:T.lauf,plan:S.plan,hunde:S.hunde};
  var bq=k.zustand&&k.zustand.bossquest,E={tag:S.tag,tick:tickJetzt(S.tag),hunde:S.hunde,plan:S.plan,roh:{},horn:bq&&bq.faden&&bq.faden.horn?1:0,frei:{},messe:{},termin:T.naechster};((r[2]||{}).tiere||[]).forEach(function(x){E.roh[x.id]=x.hp});
  var P=r[3]&&r[3].plan||{};Object.keys(P).forEach(function(id){var f=P[id].filter(function(q){return q.was==='fight'||q.was==='road'||q.was==='spar'}).pop();if(f)E.messe[id]=f.tag});
  if(kurz)return{S:S,T:T,E:E};return Promise.all(S.hunde.map(function(x){return k.rennstall(x.id)})).then(function(F){F.forEach(function(f,i){E.frei[S.hunde[i].id]=f&&f.frei||null});return{S:S,T:T,E:E}})})}
// Wer hat schon zugesagt: Plan mit Rennen am Tag dieses Termins
function zusagen(S,T){return T?Object.keys(S.plan||{}).filter(function(id){return S.plan[id].some(function(q){return q.was==='race'&&q.tag===T.tag})&&(S.hunde||[]).some(function(x){return x.id===id})}):[]}

// ── Missionstafel, Zwinger- und Hundekarte ──
function lage(){if(!TX||!kern())return{ja:false,warum:t('mission.frage')};var d=heute(),s=STAND;if(!s||s.tag!==d){if(!HOLT){HOLT=true;lies(1).then(function(x){HOLT=false;if(!x)STAND={tag:d,nie:1};var M=root.L4MISSION;if(M&&M.offen&&M.offen()){var e=D.querySelector('#ludus4 .l4m-liste'),y=e&&e.scrollTop;M.tafel(M.offen());e=D.querySelector('#ludus4 .l4m-liste');if(e)e.scrollTop=y||0}},function(){HOLT=false})}
   if(!s)return{ja:true,warum:t('mission.frage')}}
 if(s.lauf)return{ja:true,warum:t('mission.weg')};if(!s.termin)return{ja:false,warum:t(s.nie?'aus':'mission.nie')};var n=s.termin.tag-d,z=zusagen(s,s.termin)[0],x=z&&s.hunde.filter(function(a){return a.id===z})[0];
 return{ja:true,warum:n<=0?t('mission.heute'):x?t('mission.plan',{n:n,name:x.name}):n===1?t('mission.1'):t('mission.n',{n:n})}}
// Knopf in die Karte e vor das Element vor (spiel.js). id leer = ohne bestimmten Hund
function knopf(e,vor,id){if(AUS||!TX||!e||!kern()||e.querySelector('[data-hr8]'))return null;var b=D.createElement('button');b.type='button';b.className='knopf klein';b.setAttribute('data-hr8',id||'');b.style.minHeight='44px';b.textContent=t('karte.knopf');b.onclick=function(){auf({id:id||null,von:'karte'})};
 e.insertBefore(b,vor||null);e.insertBefore(D.createElement('br'),vor||null);return b}

// ── Sprüche: keiner kommt wieder, bevor alle passenden dran waren ──
var DRAN={};function merkeL(){try{return JSON.parse(root.localStorage.getItem('at3hr8q')||'{}')||{}}catch(e){return DRAN}}
function spruch(k,w){var L=TX.q[k]||[],M,n;if(!L.length)return '';M=merkeL();n=(M[k]|0)%L.length;M[k]=n+1;DRAN=M;try{root.localStorage.setItem('at3hr8q',JSON.stringify(M))}catch(e){}return L[n].replace(/\{(\w+)\}/g,function(m,a){return w&&w[a]!=null?w[a]:m})}
function sagt(k,w){var s=k+(w&&w.name||'');if(O.q&&O.q.k===s)return O.q.s;O.q={k:s,s:spruch(k,w)};O.redet=20;return O.q.s}

// ── Aufbau ──
function hundVon(id){return O.d.S.hunde.filter(function(x){return x.id===id})[0]||null}
function rasse(x){return NAMEN&&NAMEN['hund.'+x.rasse]||NAMEN&&NAMEN[x.rasse]||t('hund')}
function proz(p){return Math.round(p*100)}
function meter(a){return{dash:200,mile:400,long:800,weight:150}[a]}
function schaedel(c){var n=c.skulls,h='<span class="hr8sk" role="img" aria-label="'+esc(t('schwer',{n:n,wort:c.wort}))+'">';for(var i=0;i<5;i++)h+='<svg viewBox="0 0 7 7" width="21" height="21" class="'+(i<n?'':'o')+'"><path fill-rule="evenodd" d="M1 0h5v1h1v3h-1v1h-1v2h-1v-1h-1v1h-1v-2h-1v-1h-1v-3h1zM1 2v2h2v-2zM4 2v2h2v-2z"/></svg>';return h+'</span>'}
var MUENZE='<svg viewBox="0 0 11 11" width="22" height="22" aria-hidden="true"><path fill="#4a3408" d="M3 0h5v1h2v2h1v5h-1v2h-2v1h-5v-1h-2v-2h-1v-5h1v-2h2z"/><path fill="#f0cc5a" d="M3 1h5v1h1v1h1v5h-1v1h-1v1h-5v-1h-1v-1h-1v-5h1v-1h1z"/><path fill="#b08a2a" d="M8 2h1v1h1v5h-1v1h-1v1h-5v-1h4v-1h1zM5 3h2v5h-2z"/><path fill="#fff1b0" d="M3 2h3v1h-3v3h-1v-3h1z"/></svg>';
// Balken: voll = heute, blass = dazu nach dem gezeigten Plan
function balken(k,p,neu){p=Math.max(0,Math.min(100,Math.round(p)));neu=Math.max(p,Math.min(100,Math.round(neu||0)));return '<span class="hr8b"><span>'+esc(t(k))+'</span><span class="hr8r" role="meter" aria-label="'+esc(t(k))+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+p+'"><i class="'+k+'" style="width:'+p+'%"></i><i class="'+k+' neu" style="width:'+(neu-p)+'%"></i></span></span>'}
function satz(r){if(r.geht)return t('geht');var w={tag:r.bis,hp:Math.round(r.hp||0),fit:Math.round(r.fit||0),soll:SOLL,wer:r.wer};if(r.nicht)return t('nicht.'+r.nicht,w);if(r.urteil==='muede')return t('muede',w);return t('passt.'+r.passt.k,{m:meter(r.passt.art)})+(r.heute<SOLL?' · '+t('heute',{hp:Math.round(r.heute)}):'')}
function hundKarte(r){var x=hundVon(r.id),wahl=r.id===O.wahl,zug=O.d.T.naechster.rennart==='weight',N=wahl&&r.planW||{};return '<button type="button" class="hr8p hr8t'+(wahl?' wahl':'')+(r.nicht?' zu':'')+'" aria-pressed="'+wahl+'" data-hund="'+esc(r.id)+'"><canvas width="176" height="124" data-bild="'+esc(r.id)+'" aria-hidden="true"></canvas><span class="hr8i"><span class="n"><b>'+esc(x.name)+'</b> <small>'+esc(rasse(x))+'</small></span>'+
  (zug?balken('pull',r.w.zug,N.zug):balken('speed',r.w.tempo,N.tempo))+balken('stamina',r.w.ausdauer,N.ausdauer)+'<small class="f">'+esc(satz(r))+'</small></span></button>'}
function eigen(q){return RAD[q.was]||q.was==='rest'}
function band(r,fest){var h='<div class="hr8d">';r.tage.forEach(function(q){var tp=eigen(q)&&!fest;h+=(tp?'<button type="button" data-tag="'+q.tag+'" aria-label="'+esc(t('tag.aria',{tag:q.tag,was:t('ue.'+q.was)}))+'"':'<span')+' class="'+q.was+(tp&&O.tagw===q.tag?' an':'')+'"><small>'+q.tag+'</small><b>'+esc(t('was.'+q.was))+'</b></'+(tp?'button>':'span>')});h+='</div>';
 var q=r.tage.filter(function(a){return a.tag===O.tagw&&eigen(a)})[0];if(q&&!fest)h+='<div class="hr8u"><p>'+esc(t('tag.wahl',{tag:q.tag}))+'</p><div>'+UEB.map(function(u){return '<button type="button" class="'+u+'" data-ue="'+u+'" aria-pressed="'+(q.was===u)+'"><b>'+esc(t('was.'+u))+'</b><small>'+esc(t('lernt.'+u))+'</small></button>'}).join('')+'</div></div>';return h}
function zahl(k,c){return '<div class="'+k+'"><span>'+esc(t('zahl.'+k))+'</span><b>'+esc(c.sieg<.005?t('zahl.kaum'):t('zahl.prozent',{p:proz(c.sieg)}))+'</b></div>'}
function naechstText(){return O.naechstes?t('naechstes',{rennen:t('rennen.'+O.naechstes.art),tag:O.naechstes.tag}):''}
function urteil(x,r){var L=[],T=O.d.T.naechster,w={name:x.name,p:Math.max(0,proz(r.plus)),hp:Math.round(r.hp),soll:SOLL,ab:r.ab,liga:r.liga,talent:r.talent,f:Math.max(0,proz(r.plusF))},lauf=r.tage.filter(function(q){return RAD[q.was]});if(r.urteil==='selbst')w.p=(r.plus<0?'-':'+')+Math.abs(proz(r.plus));
 L.push(t('urteil.'+r.urteil+((r.urteil==='train'||r.urteil==='rest')&&T.runden>1?'.runden':''),w)+((r.urteil==='muede'||r.urteil==='weak')&&O.naechstes?' '+naechstText():''));
 // Wann losschicken und wie bis dahin
 w.letzt=lauf.length?lauf[lauf.length-1].tag:0;L.push(r.ab<=O.d.S.tag?t('weg.heute',w):t(!lauf.length?'weg.ruhe':w.letzt===r.ab-1?'weg.direkt':'weg.lauf',w));
 if(r.steigt)L.push(t('steigt',w));if(r.duckt)L.push(t('duckt',{tag:T.ansage,liga:r.liga}));return L.map(function(s){return '<p class="u">'+esc(s)+'</p>'}).join('')}
function quintus(s){return '<div class="hr8p hr8q"><canvas width="112" height="112" role="img" aria-label="Quintus Synergus"></canvas><p>“'+esc(s)+'”</p></div>'}
function rennen(r){var T=O.d.T.naechster,c=r&&r.plan,stift=O.d.S.tag<T.ansage&&!T.fest,lg=r&&r.liga||T.liga,g=r&&r.preis||T.preis;
 return '<div class="hr8p hr8f"><div class="z"><h2>'+esc(t('rennen.'+T.rennart))+'</h2><span>'+esc(t('tag',{tag:T.tag}))+'</span></div><div class="z"><span class="l"><span'+(stift?' class="stift"':'')+'>'+esc(T.arena||'')+'</span> · '+esc(t('meter',{m:T.strecke}))+' · '+esc(t('form.'+T.form))+'</span><span class="g" role="img" aria-label="'+esc(t('preis',{g:g}))+'">'+MUENZE+'<b>'+g.toLocaleString('en-US')+'</b></span></div>'+
  '<div class="z">'+(c?schaedel(c):'<span></span>')+'<span class="l re">'+esc(t('liga',{n:lg}))+'</span></div><p class="l"><small>'+(stift?esc(t('bleistift',{tag:T.ansage}))+' ':'')+esc(t('niemand'))+'</small></p></div>'}
function plan(x,r){var ja=O.zusage.indexOf(r.id)>=0,eig=r.tage.some(eigen),T=O.d.T.naechster;return '<div class="hr8p hr8pl"><h3>'+esc(t(ja?'plan.titel.ja':'plan.titel'))+'</h3>'+band(r,O.wartet)+'<p class="l">'+esc(t(eig?'plan.tippe':r.ab<=O.d.S.tag?'plan.heute':'plan.keine'))+'</p><div class="hr8z">'+zahl('jetzt',r.jetzt)+zahl('plan',r.plan)+zahl('ohne',r.ohne)+'</div>'+
  '<p class="l">'+esc(t('zahl.'+T.form,{f:proz(r.plan.finale)}))+'</p>'+urteil(x,r)+'</div>'}
function kn(k,w,tu,rot,zu){return '<button type="button" class="hr8kn'+(rot?' rot':'')+'" data-tu="'+tu+'"'+(zu?' disabled':'')+'>'+esc(t(k,w))+'</button>'}
// Wo ein Hund herkommt: Rabies' Gerüchte (Zwinger, sechs Plätze), sonst Search the Wilds (Käfige), sonst der Beastmaster. Immer fangen, nie kaufen
function voll(){return O.d.S.hunde.filter(function(x){return x.id.charAt(0)==='h'}).length>=MAXH}
function jagd(){var M=root.L4MISSION,A=M&&M.arten?M.arten():[],grund='',i,W=[['catch-dogs','rabies'],['search-wilds','suchen'],['hunt-beasts','jagen']];if(voll())W.shift();for(i=0;i<W.length;i++){var a=A.filter(function(a){return a.id===W[i][0]&&(!a.zeigt||a.zeigt())})[0],b=a&&a.bereit();if(b&&b.ja)return{id:W[i][0],k:W[i][1]};if(b&&!grund)grund=b.warum}return{id:'',k:W[0][1],grund:grund||t('grund.x')}}
function seite(){var o=O,d=o.d,h='',fuss='',S=d&&d.S,T=d&&d.T,T0=T&&T.naechster,l=T&&T.lauf,r=o.L&&o.L.filter(function(a){return a.id===o.wahl})[0]||null,x=r&&hundVon(r.id),J=null,nach=function(k,w){return quintus(sagt(k,w))};
 if(o.fehler)return{h:'<div class="hr8p"><p>'+esc(t(o.fehler))+'</p></div>',f:kn('fertig',null,'zu',1)};
 if(!d)return{h:'<div class="hr8p"><p>'+esc(t('laedt'))+' …</p></div>',f:''};
 if(l){var n=l.hunde.map(function(a){return a.name}).filter(Boolean).join(' & ');h=nach('unterwegs',{name:n})+'<div class="hr8p"><h2>'+esc(t('rennen.'+l.art))+'</h2><p class="gr">'+esc(n)+'</p><p>'+esc(t('lauf.'+l.st,{ab:Math.floor(l.ab/TAG),tag:l.st==='heim'?Math.floor(l.heim/TAG):l.tag}))+'</p>'+(l.gold?'<p>'+esc(t('lauf.gold',{g:l.gold}))+'</p>':'')+(T0&&T0.tag!==l.tag?'<p class="l">'+esc(t('naechstes',{rennen:t('rennen.'+T0.rennart),tag:T0.tag}))+'</p>':'')+'</div>';return{h:h,f:kn('fertig',null,'zu',1)}}
 if(!T0)return{h:'<div class="hr8p"><p>'+esc(t('mission.nie'))+'</p></div>',f:kn('fertig',null,'zu',1)};
 if(!S.hunde.length){J=jagd();h=nach('keinhund')+rennen(null)+'<div class="hr8p"><h3>'+esc(t('keinhund.titel'))+'</h3><p>'+esc(t('keinhund.text'))+' '+esc(t('sucht.'+T0.rennart))+'</p>'+(J.id?'':'<p class="l">'+esc(t('suchen.zu',{grund:J.grund}))+'</p>')+'</div>';return{h:h,f:kn('spaeter',null,'zu')+kn(J.k,null,'jagd',1,!J.id)}}
 var L=o.L,A=o.arten||[],alle=function(M){return A.length&&A.every(function(a){return M.indexOf(a)>=0})},spaet=alle(['spaet']),ja=o.zusage.indexOf(o.wahl)>=0,nix=!o.gut&&!spaet&&!ja,k;
 if(ja)k='zugesagt';else if(o.ab)k='abgesagt';else if(spaet)k='spaet';else if(nix&&!o.gefragt)k=alle(['wound','schwach'])?'alleVerletzt':alle(['wound','schwach','muede'])?'alleMuede':'unpassend';
 else k=r.nicht==='raub'?'raub':r.nicht==='wound'||r.nicht==='schwach'||r.urteil==='muede'?'muede':r.nicht?'weg':r.urteil==='weak'?(r.passt.k==='schwer'?'schwer':'schwach'):r.urteil==='lehrt'?'roh':T0.rennart==='weight'?'zug':'gut';
 h=nach(k,{name:x.name});if(o.meld)h+='<div class="hr8p hr8m" role="status"><p>'+esc(o.meld)+'</p></div>';if(o.anders)h+='<div class="hr8p hr8m"><p>'+esc(t('anders',{tag:T0.tag}))+'</p></div>';h+=rennen(spaet?null:r);
 if(spaet)h+='<div class="hr8p"><p>'+esc(t('spaet'))+' '+esc(naechstText())+' '+esc(t('spaet.wann',{tag:T0.tag+T0.tage}))+'</p></div>';
 // Niemand passt: sagen, was fehlt und wo es herkommt
 var such=nix&&!alle(['wound','schwach','muede']);if(such){J=jagd();h+='<div class="hr8p"><h3>'+esc(t('unpassend.titel'))+'</h3><p>'+esc(t('sucht.'+T0.rennart))+(voll()?' '+esc(t('voll')):'')+'</p>'+(J.id?'':'<p class="l">'+esc(t('suchen.zu',{grund:J.grund}))+'</p>')+'</div>'}
 h+=L.map(hundKarte).join('');if(o.n>L.length)h+='<p class="hr8mehr">'+esc(t(o.n-L.length===1?'mehr.1':'mehr',{n:o.n-L.length}))+'</p>';
 if(r.tage.length&&(!r.nicht||r.geht))h+=plan(x,r);else if(r.nicht==='raub'||r.nicht==='schwach')h+='<div class="hr8p"><p>'+esc(t('urteil.'+r.nicht,{name:x.name,fit:Math.round(r.fit||0),dog:r.zieldog,liga:r.liga}))+' '+esc(naechstText())+'</p></div>';
 if(spaet)fuss=kn('fertig',null,'zu',1);
 else if(ja)fuss=kn('absagen',null,'absagen',0,o.wartet)+kn(o.wartet?'moment':'fertig',null,'zu',1,o.wartet);
 else if(such&&J.id&&(!o.gefragt||r.nicht))fuss=kn('nein',null,'nein')+kn(J.k,null,'jagd',1);      // wer trotzdem will, tippt den Hund an
 else if(r.nicht)fuss=kn('nein',null,'nein')+kn('fertig',null,'zu',1);
 else{var rot=r.urteil!=='muede'&&r.urteil!=='weak';fuss=kn('nein',null,'nein')+kn(o.wartet?'moment':!rot?'ja.trotz':r.ab<=S.tag?'ja.los':o.zusage.length?'ja.auch':'ja',{name:x.name},'ja',rot,o.wartet||!r.darf)}
 return{h:h,f:fuss}}
function zeichne(){if(!O)return;var t0=root.performance.now(),e=O.el,I=e.querySelector('.hr8in'),y=I.scrollTop,ak=D.activeElement,fo=ak&&e.contains(ak)?['data-hund','data-tag','data-ue','data-tu'].map(function(a){var v=ak.getAttribute(a);return v!=null?'['+a+'="'+v.replace(/["\\]/g,'\\$&')+'"]':''}).join(''):'',s=seite();
 I.innerHTML=s.h;e.querySelector('.hr8fu').innerHTML=s.f;e.querySelector('.hr8tag').textContent=O.d?t('tag',{tag:O.d.S.tag}):'';I.scrollTop=y;if(fo){var f=e.querySelector(fo);if(f&&!f.disabled)f.focus({preventScroll:true})}
 LETZTM.bau=root.performance.now()-t0;male();bilderHolen()}

// ── Bilder: Quintus aus dem Bildbogen des Komitees, Hunde vom Malkern der Beast Fair. Acht Bilder je Sekunde, bei „Bewegung reduzieren“ still ──
function male(){if(!O)return;var e=O.el,n=O.takt|0,still=ruhig(),q=e.querySelector('.hr8q canvas'),g;
 if(q&&KOPF){var j=KOPF.j,fo=j.folgen[O.redet>0&&!still?'reden':n%96>84&&!still?'zaehne':'stehen'],b=j.b[fo.b[still?1:n%fo.b.length]],ge=b[10]||[0,-88],z=q.width/56;g=q.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#3a2616';g.fillRect(0,0,112,112);
  g.drawImage(KOPF.img,b[0],b[1],b[2],b[3],Math.round(-(b[4]+ge[0]-28+4)*z),Math.round(-(b[5]+ge[1]-28-2)*z),b[2]*z,b[3]*z)}
 [].forEach.call(e.querySelectorAll('canvas[data-bild]'),function(c,i){var id=c.getAttribute('data-bild'),B=BILDER[id],w=c.width,h=c.height,p=(n+i*17)%72,f=still||id!==O.wahl?6:p<48?p%6:6,k;if(c._f===f&&c._b===B)return;c._f=f;c._b=B;g=c.getContext('2d');g.imageSmoothingEnabled=false;
  g.fillStyle='#8f9f55';g.fillRect(0,0,w,h);for(k=0;k<90;k++){g.fillStyle=['#839349','#9bab60','#788842'][k%3];g.fillRect(k*53%w&~1,(k*k*7+k*29)%h&~1,k%4?2:6,k%4?4:2)}g.fillStyle='#b98f52';g.fillRect(0,h-16,w,16);for(k=0;k<34;k++){g.fillStyle=k%2?'#a87f45':'#c79f62';g.fillRect(k*37%w&~1,h-14+k*5%12&~1,8,2)}      // Wiese und Laufspur
  if(B&&B!==1){g.fillStyle='rgba(58,34,16,.35)';g.fillRect(w*.2|0,h-10,w*.6|0,4);g.drawImage(B,f*w,0,w,h,0,0,w,h)}})}
function bilderHolen(){if(!O||!O.L||!root.OffscreenCanvas)return;O.L.forEach(function(r){var x=hundVon(r.id);if(!x||BILDER[r.id])return;BILDER[r.id]=1;
  if(!BILDW)try{BILDW=new root.Worker(AT3+'tierring/rat.js'+VV);BILDW.n=0;BILDW.onmessage=function(e){var d=e.data;if(d.erg){BILDER[d.nr]=d.erg;LETZTM.bild=d.ms;male()}else if(root.console)console.warn('HR8 picture:',d.fehler);if(BILDW&&--BILDW.n<=0){BILDW.terminate();BILDW=null}};BILDW.onerror=function(){if(BILDW)BILDW.terminate();BILDW=null}}catch(e){return}
  BILDW.n++;BILDW.postMessage({tun:'bild',nr:r.id,klasse:'hund',rasse:x.rasse,seed:x.seed,weib:0,w:176,h:124})})}
function takt(){if(!O)return;O.takt=(O.takt|0)+1;if(O.redet>0)O.redet--;if(!D.hidden&&!ruhig())male()}
function kopfLaden(){if(KOPF)return;Promise.all([root.fetch(AT3+'komitee/synergus.json'+VV).then(function(r){return r.json()}),new Promise(function(ok,no){var i=new root.Image();i.onload=function(){ok(i)};i.onerror=no;i.src=AT3+'komitee/synergus.png'+VV})]).then(function(r){KOPF={j:r[0],img:r[1]};male()}).catch(function(){})}
function namenLaden(){var k=kern();if(NAMEN||!k||!k.album)return Promise.resolve();return Promise.resolve(k.album()).then(function(a){if(!a||!a.arten)return;NAMEN={};a.arten.forEach(function(x){NAMEN[x.id]=x.name})}).catch(function(){})}

// ── Öffnen, rechnen, bedienen ──
function laden(){var o=O,nr=++o.lade;return Promise.all([lies(),namenLaden()]).then(function(a){var d=a[0];if(O!==o||nr!==o.lade)return;if(!d){o.fehler='aus';zeichne();return}
  if(o.termin&&d.T.naechster&&o.termin!==d.T.naechster.id)o.anders=1;
  if(d.T.lauf||!d.T.naechster||!d.S.hunde.length){o.d=d;o.L=[];zeichne();return}
  if(o.d&&o.d.S.tag!==d.S.tag){o.eigene={};o.tagw=0}var Z=zusagen(d.S,d.T.naechster);
  return frage({tun:'drei',E:d.E,wahl:o.wahl||Z[0]||'',zusage:Z}).then(function(v){if(O!==o||nr!==o.lade)return;var L=v.L;
    // Zugesagte zeigen ihren echten Plan; höchstens zwei eigene Hunde je Rennen. Tage, die der Spieler im Beastrium gesetzt hat, stehen im Vorschlag schon drin
    return Promise.all(L.map(function(r,i){var P=d.S.plan[r.id]||[],M={},n=0,geht=Z.indexOf(r.id)>=0;if(r.nicht&&!geht)return;P.forEach(function(q){if(eigen(q)&&(geht||q.von==='spieler')){M[q.tag]=q.was;n++}});if(!geht&&!n){if(o.eigene[r.id])M=o.eigene[r.id];else return}
      return frage({tun:'rat',id:r.id,eigene:M,geht:geht}).then(function(q){if(!q)return;q.geht=geht?1:0;L[i]=q})})).then(function(){if(O!==o||nr!==o.lade)return;
     if(Z.length>1)L.forEach(function(r){if(!r.geht){r.nicht='karte';r.wer=Z.map(function(id){return d.S.hunde.filter(function(a){return a.id===id})[0].name}).join(' & ')}});
     o.d=d;o.naechstes=v.naechstes;o.zusage=Z;o.L=L;o.n=v.n;o.gut=v.gut;o.arten=v.arten;if(!L.some(function(r){return r.id===o.wahl}))o.wahl=L.length?L[0].id:null;zeichne()})})}).catch(function(e){if(O!==o)return;if(root.console)console.warn('HR8:',e);o.fehler='fehler';zeichne()})}
function aktuell(){return O.L.filter(function(r){return r.id===O.wahl})[0]}
function neuRechnen(){var o=O,r=aktuell(),id=o.wahl,nr=o.rnr=(o.rnr|0)+1;return frage({tun:'rat',id:id,eigene:o.eigene[id]||null,geht:r.geht}).then(function(q){if(O!==o||nr!==o.rnr||!q)return;q.geht=r.geht;o.L[o.L.indexOf(r)]=q;zeichne()})}
var BN=0;function kennung(a){return 'hr8'+a+Date.now().toString(36)+(++BN)}
// Befehl schicken und auf seine Quittung warten (Meldung des Rennstalls oder des Turniers)
function befehl(art,w,ev,frageF){var k=kern(),q=w.q=kennung(art.charAt(2));return new Promise(function(ok){var fertig=false,U=[];function da(m){if(fertig||!m||m.q!==q)return;fertig=true;root.removeEventListener(ev,hoer);U.forEach(root.clearTimeout);ok(m)}
  function hoer(e){da(e.detail&&e.detail.meld)}root.addEventListener(ev,hoer);k.befehl(art,w);[400,1500,4000].forEach(function(ms){U.push(root.setTimeout(function(){Promise.resolve(k[frageF]()).then(function(d){da(d&&d.meld)},function(){})},ms))});U.push(root.setTimeout(function(){da({q:q,ok:0,grund:'x'})},9000))})}
function frei(id){return befehl('hrFrei',{id:id},'at3:rennstall','rennstall')}
// Tage des Spielers gehen im Rennstall vor. Der gezeigte Plan enthält sie schon, darum zuerst alles frei, dann der ganze Plan
function planen(id,tage,P){var los=function(){return befehl('hrPlan',{id:id,tage:tage.map(function(q){return{tag:q.tag,was:q.was}})},'at3:rennstall','rennstall')};return (P||[]).some(function(q){return q.von==='spieler'})?frei(id).then(los):los()}
function planVon(id){return O&&O.d&&O.d.S.plan[id]||[]}
function grund(m){return t(hat('grund.'+m.grund)?'grund.'+m.grund:'grund.x')}
function jaSagen(){var o=O,r=aktuell(),x=r&&hundVon(r.id);if(!r||r.nicht||o.wartet)return;o.wartet=1;zeichne();planen(r.id,r.tage,planVon(r.id)).then(function(m){if(O===o){o.wartet=0;o.ab=0;o.tagw=0;o.eigene[r.id]=null;o.meld=m.ok?t('zugesagt',{ab:r.ab,tag:o.d.T.naechster.tag}):t('los.fehl',{name:x.name,grund:grund(m)})}
  return(m.ok?wache():Promise.resolve()).then(function(){if(O===o)return laden().then(function(){if(O===o)O.el.querySelector('.hr8in').scrollTop=0})})})}
function absagen(){var o=O,id=o.wahl,x=hundVon(id);if(o.wartet)return;o.wartet=1;zeichne();frei(id).then(function(m){if(O!==o)return;o.wartet=0;o.ab=m.ok?1:0;o.eigene[id]=null;o.tagw=0;o.meld=m.ok?t('abgesagt',{name:x.name}):grund(m);laden()})}
// Tag antippen: Laufen und Ruhe wechseln, darunter stehen alle fünf Übungen für diesen Tag
function tagSetzen(tag,was){var o=O,r=aktuell(),id=o.wahl,M=o.eigene[id]||(o.eigene[id]={});if(o.wartet)return;r.tage.forEach(function(q){if(eigen(q))M[q.tag]=q.was});M[tag]=was||(M[tag]==='rest'?r.ueb:'rest');o.tagw=tag;
 neuRechnen().then(function(){var q=O===o&&aktuell();if(q&&q.id===id&&o.zusage.indexOf(id)>=0)planen(id,q.tage,planVon(id))},function(e){if(root.console)console.warn('HR8:',e)})}
function klick(e){if(!O)return;var b=e.target.closest?e.target.closest('button'):null;if(!b||b.disabled)return;var tu=b.getAttribute('data-tu'),id=b.getAttribute('data-hund'),tag=b.getAttribute('data-tag'),ue=b.getAttribute('data-ue');
 if(id){if(id!==O.wahl||!O.gefragt){O.wahl=id;O.gefragt=1;O.meld='';O.ab=0;O.tagw=0;zeichne()}return}if(tag){tagSetzen(+tag);return}if(ue){tagSetzen(O.tagw,ue);return}
 if(tu==='zu')zu();else if(tu==='zurueck'){var v=O.von;zu();if(v==='tafel'&&root.L4MISSION)root.L4MISSION.tafel('mission-board')}else if(tu==='ja')jaSagen();else if(tu==='absagen')absagen();
 else if(tu==='nein'){var s=naechstText();zu();if(s)melde(s)}else if(tu==='jagd'){var J=jagd();if(!J.id)return;zu();root.L4MISSION.go(J.id)}}
function melde(s){var L4=root.L4;if(L4&&L4.zeige)try{L4.zeige('mission-board',s,{ms:5000})}catch(e){}}
function taste(e){if(e.key==='Escape'&&O){e.preventDefault();e.stopPropagation();zu()}}
function auf(o){if(AUS||!TX||!kern())return false;o=o||{};if(O)zu();stil();kopfLaden();FOKUS=D.activeElement;var el=D.createElement('div');el.id='hr8';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',t('titel'));
 el.innerHTML='<div class="hr8bl"><header><button type="button" class="hr8kn" data-tu="zurueck">'+esc(t('zurueck'))+'</button><h1>'+esc(t('titel'))+'</h1><span class="hr8tag"></span><button type="button" class="hr8kn x" data-tu="zu" aria-label="'+esc(t('zu'))+'">X</button></header><div class="hr8in"></div><footer class="hr8fu"></footer></div>';
 D.body.appendChild(el);O={el:el,von:o.von||'',wahl:o.id||null,gefragt:o.id?1:0,termin:o.termin?String(o.termin.id||o.termin):'',eigene:{},zusage:[],L:null,lade:0,takt:0,tagw:0};el.addEventListener('click',klick);root.addEventListener('keydown',taste,true);UHR=root.setInterval(takt,125);zeichne();el.querySelector('[data-tu="zu"]').focus({preventScroll:true});laden();return true}
function zu(){if(!O)return;root.clearInterval(UHR);root.removeEventListener('keydown',taste,true);O.el.remove();O=null;werkerSparen();for(var k in BILDER)if(BILDER[k]&&BILDER[k].close)BILDER[k].close();BILDER={};if(BILDW){BILDW.terminate();BILDW=null}if(FOKUS&&FOKUS.focus&&D.contains(FOKUS))try{FOKUS.focus({preventScroll:true})}catch(e){}FOKUS=null}
function werkerSparen(){if(!O&&!WACHT)werkerWeg()}

// ══════ Wache: führt das Ja aus ══════
var WACHT=null,KERNALT=null,NOCH=0,TAGALT=-1;
function wache(){if(AUS||!TX||!kern())return Promise.resolve();if(WACHT)return WACHT;WACHT=wacheLauf().catch(function(e){if(root.console)console.warn('HR8 watch:',e)}).then(function(){WACHT=null;werkerSparen()});return WACHT}
function wacheLauf(){return lies(1).then(function(d){if(!d||d.T.lauf||!d.T.naechster)return;var T=d.T.naechster,Z=zusagen(d.S,T);if(!Z.length)return;var name=function(id){return d.S.hunde.filter(function(a){return a.id===id})[0].name};
  return frage({tun:'wache',E:d.E,L:Z.map(function(id){return{id:id,plan:d.S.plan[id]}})}).then(function(R){var weg=[],p=Promise.resolve();
   R.forEach(function(r){if(r.ab<0){p=p.then(function(){return raus(r.id,name(r.id),{grund:'late'})});return}if(r.ab<=d.S.tag){weg.push(r.id);return}
    var alt=d.S.plan[r.id],soll=r.tage.filter(function(q){return q.tag<d.S.tag+VOR}),anders=soll.some(function(q){return !alt.some(function(a){return a.tag===q.tag&&a.was===q.was})});if(anders)p=p.then(function(){return planen(r.id,r.tage,alt)})});
   return weg.length?p.then(function(){return meldeAn(T,weg.slice(0,2),name)}):p})})}
function raus(id,name,m){return frei(id).then(function(){var s=t('los.fehl',{name:name,grund:grund(m)});ZULETZT={ok:0,ids:[id],grund:m.grund,satz:s};melde(s);if(O)O.meld=s})}
function meldeAn(T,ids,name){return befehl('hrMeld',{termin:T.id,ids:ids},'at3:hunderennen','hunderennen').then(function(m){if(m.ok){ZULETZT={ok:1,ids:ids};STAND=null;melde(t('los.gut',{name:ids.map(name).join(' & ')}));if(O)laden();return}
  if(m.grund==='busy'||m.grund==='away'||m.grund==='early'||m.grund==='x'){NOCH=Date.now()+4000;return}      // heute noch im Rad oder mit der Meute fort: gleich noch einmal, bis er zu spät käme
  if(ids.length>1)return raus(ids[1],name(ids[1]),m).then(function(){return meldeAn(T,[ids[0]],name)});return raus(ids[0],name(ids[0]),m)})}

function stil(){if(D.getElementById('hr8Css'))return;var c=D.createElement('style');c.id='hr8Css';c.textContent=
 '#hr8{position:fixed;inset:0;z-index:55;background:#0e0c0b;color:#24140a;font:20px/1.12 var(--schrift);-webkit-font-smoothing:none;-webkit-tap-highlight-color:transparent}#hr8 *{box-sizing:border-box}#hr8 button{font:inherit;color:inherit;touch-action:manipulation;cursor:pointer;border-radius:0}#hr8 p,#hr8 h1,#hr8 h2,#hr8 h3{margin:0;font-weight:normal}#hr8 b{font-weight:normal}#hr8 small{font-size:18px}'+
 '#hr8 .hr8bl{display:flex;flex-direction:column;width:100%;max-width:520px;height:100%;margin:0 auto;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}'+
 '#hr8 header{flex:none;display:flex;align-items:center;gap:8px;padding:5px 6px 8px;background:#d8c499;border:3px solid #412614;box-shadow:inset 0 0 0 3px #b49c6c}#hr8 h1{flex:1;min-width:0;font-size:24px;line-height:1;color:#8e1f2a}#hr8 .hr8tag{white-space:nowrap}'+
 '#hr8 .hr8kn{flex:1;min-height:50px;padding:4px 10px;background:#c09a6c;border:3px solid;border-color:#f6ecd0 #5f3d23 #5f3d23 #f6ecd0;box-shadow:0 3px 0 #0e0c0b;font-size:21px;line-height:1.05;overflow-wrap:anywhere}#hr8 .hr8kn:active{background:#f6ecd0}#hr8 .hr8kn.rot{flex:1.5;background:#8e1f2a;color:#fff4d8;border-color:#d8b04a #5d0b07 #5d0b07 #d8b04a}#hr8 .hr8kn.rot:active{background:#5d0b07}#hr8 .hr8kn:disabled{opacity:.5;cursor:default}#hr8 header .hr8kn{flex:none;min-height:44px;min-width:44px}'+
 '#hr8 button:focus-visible{outline:3px solid #fff4d8;outline-offset:-1px}'+
 '#hr8 .hr8in{flex:1;min-height:0;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;padding:7px 8px;display:flex;flex-direction:column;gap:7px}#hr8 .hr8in>*{flex:none}#hr8 .hr8fu{flex:none;display:flex;gap:8px;padding:6px 8px 9px}#hr8 .hr8fu:empty{display:none}'+
 '#hr8 .hr8p{display:block;width:100%;padding:9px 11px;background:#d8c499;border:3px solid #412614;box-shadow:inset 0 0 0 3px #b49c6c}#hr8 .hr8p p+p{margin-top:5px}#hr8 .l{color:#5f3d23}#hr8 h2{font-size:24px;line-height:1;color:#8e1f2a}#hr8 h3{font-size:22px;color:#8e1f2a}#hr8 .gr{font-size:22px}'+
 '#hr8 .hr8q{display:flex;align-items:center;gap:11px}#hr8 .hr8q canvas{flex:none;width:56px;height:56px;box-shadow:0 0 0 3px #b49c6c;image-rendering:pixelated}#hr8 .hr8q p{font-size:21px}#hr8 .hr8m{background:#efe0b4}'+
 '#hr8 .hr8f .z{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:25px}#hr8 .hr8f .z>:last-child{white-space:nowrap}#hr8 .hr8f .g{display:flex;align-items:center;gap:6px;font-size:22px}#hr8 .stift{border-bottom:2px dashed #5f3d23}#hr8 .hr8sk{display:inline-flex;gap:3px}#hr8 .hr8sk path{fill:#24140a}#hr8 .hr8sk .o{opacity:.25}'+
 '#hr8 .hr8t{display:flex;align-items:center;gap:10px;text-align:left;padding:8px 10px}#hr8 .hr8t.wahl{background:#efe0b4;border-color:#d8b04a;box-shadow:inset 0 0 0 3px #b98a2c}#hr8 .hr8t canvas{flex:none;width:88px;height:62px;border:3px solid #5f3d23;image-rendering:pixelated}#hr8 .hr8t.wahl canvas{border-color:#2f7fc0}#hr8 .hr8t.zu canvas{filter:grayscale(.8)}'+
 '#hr8 .hr8i{flex:1;min-width:0;display:block}#hr8 .hr8i .n{display:block;overflow-wrap:anywhere}#hr8 .hr8t.wahl .n b{color:#8e1f2a}#hr8 .hr8i small{color:#5f3d23}#hr8 .hr8i .f{display:block}#hr8 .hr8b{display:grid;grid-template-columns:62px 1fr;align-items:center;font-size:18px;line-height:1}#hr8 .hr8r{display:flex;height:8px;background:#b49c6c}#hr8 .hr8r i{display:block;height:8px}#hr8 .hr8r .speed{background:#2f7fc0}#hr8 .hr8r .pull{background:#8e1f2a}#hr8 .hr8r .stamina{background:#4a7a2a}#hr8 .hr8r .neu{opacity:.5}'+
 '#hr8 .hr8mehr{color:#d8c499;font-size:18px;padding:0 4px}'+
 '#hr8 .hr8d{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;margin:5px 0}#hr8 .hr8d>*{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:44px;padding:0;border:0;line-height:.95}#hr8 .hr8d small,#hr8 .hr8u small{font-size:17px}#hr8 .hr8pl .rest{background:#dcb75a;color:#24140a}#hr8 .hr8pl .sprint,#hr8 .hr8pl .distance,#hr8 .hr8pl .both,#hr8 .hr8pl .weight{background:#3f6b22;color:#fff4d8}#hr8 .hr8d .road,#hr8 .hr8d .home{background:#1c527c;color:#fff4d8}#hr8 .hr8d .race{background:#8e1f2a;color:#fff4d8}#hr8 .hr8d button{box-shadow:inset 0 0 0 2px #41261488}#hr8 .hr8d button.an{box-shadow:inset 0 0 0 3px #24140a}'+
 '#hr8 .hr8u{border:3px solid #24140a;padding:5px 6px 6px;margin-bottom:5px}#hr8 .hr8u>div{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:3px;margin-top:4px}#hr8 .hr8u button{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:46px;padding:0;border:0;line-height:.95}#hr8 .hr8u button[aria-pressed=true]{box-shadow:inset 0 0 0 3px #f6ecd0}#hr8 .hr8u .rest[aria-pressed=true]{box-shadow:inset 0 0 0 3px #24140a}'+
 '#hr8 .hr8z{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:6px 0}#hr8 .hr8z div{border:2px dashed #5f3d23;text-align:center;padding:4px 2px}#hr8 .hr8z span{display:block;font-size:19px}#hr8 .hr8z b{font-size:26px;line-height:1}#hr8 .hr8z .plan{border-color:#3b5517;color:#3b5517}#hr8 .hr8z .ohne{border-color:#8e1f2a;color:#8e1f2a}';D.head.appendChild(c)}

// Der Rennstall meldet sich nach jedem Befehl, jeder Buchung und an jedem neuen Tag, solange es einen Stand gibt; das Turnier bei jedem Wechsel
if(!AUS){root.addEventListener('at3:rennstall',function(e){if(!TX||PROBE)return;var d=e.detail;STAND=null;if(d&&d.tag!==TAGALT){TAGALT=d.tag;wache().then(function(){if(O&&!O.wartet)laden()})}});
 root.addEventListener('at3:hunderennen',function(){STAND=null;if(!PROBE&&O&&!O.wartet&&!WACHT)laden()});
 root.setInterval(function(){var k=!PROBE&&TX&&kern();if(!k||!(k.zustand&&k.zustand.tick>0))return;if(k!==KERNALT){KERNALT=k;STAND=null;wache()}else if(NOCH&&Date.now()>NOCH){NOCH=0;wache()}else if(O&&O.d&&!O.wartet&&heute()>O.d.S.tag)laden()},1000)}
root.L4HUNDERENNEN={AUS:AUS,da:function(){return !AUS&&!!TX},auf:auf,zu:zu,lage:lage,knopf:knopf,wache:wache,offen:function(){return O?{wahl:O.wahl,L:O.L,n:O.n,zusage:O.zusage,naechstes:O.naechstes,bilder:Object.keys(BILDER).filter(function(k){return BILDER[k]!==1}).length,wartet:!!O.wartet}:null},mess:LETZTM,zuletzt:function(){return ZULETZT},
 probe:function(k){zu();PROBE=k||null;STAND=null;NAMEN=null},gruppe:function(){return t('mission.gruppe')},name:function(){return t('mission.name')},text:function(){return t('mission.text')},
 bereit:AUS?Promise.resolve():root.fetch(AT3+'sprache/hunderennen-en.json'+VV).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j}).catch(function(e){if(root.console)console.warn('HR8 texts:',e)})};
})(typeof self!=='undefined'?self:this);
