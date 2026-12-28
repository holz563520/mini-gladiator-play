// WAS DIE DATEI TUT: Der gemeinsame Terminkalender aller Turnierarten (AT3 Schritt MA2, MANAGER_FAHRPLAN.md, Schnittstelle Teil 1). Nur Rechnung, kein Spielstand, keine Oberfläche. self.AT3TERMINE.
// Der Kalender vergibt feste Startplätze im 30-Tage-Kreis (PLAETZE). Eine Phase wählt Ort, Stufe und Ablauf, nie den Tag. Jede Phase steht mit einer Zeile in termine-liste.js und ruft in ihrer Datei melde.
//  PLAETZE {TR:[6,12,18,24,30], BS:[9,21], HR:[3,14,26], TK:[16,28]} · KREIS 30
//  melde({id, termin, wesen, chance, ueben, meldeAn, stand[, tagesrat, briefe]}) → {ok:1} | {ok:0, grund:'aus'|'platz'|'form'|'doppelt', fehlt}   je Kennung genau einmal
//  liste(z, von, tage) → [Termin] nach Tag, höchstens 30 Tage, nie zwei am selben Tag; Phasen ohne Datei fehlen still · termin(z, id) → Termin oder null
//  briefe(z) → [Termin] ohne Startplatz (offene Herausforderung: steht an ihrem letzten Losschicktag), Kennung '<Phase>:<Wort>', gilt bei termin, chance, meldeAn wie jeder andere
//  frei(z, wesen, von, bis) → {ok:1} | {ok:0, grund:'hurt'|'away'|'busy'|'unfit', bis:Tag|null}   prüft Bett, Reise, Ziele (AT3KOMITEE.gebunden), Pläne (z.ma.plaene[].halt) und Spielerbefehl
//  halte(z, plan, wesen, von, bis) → {ok:1} | {ok:0, grund, wer, bis}   wesen = Kennung oder Liste; schreibt nur plan.halt = [{w, von, bis}]. Sichtbar für frei ist es, sobald der Plan in z.ma.plaene liegt (MA6)
//  los(z, plan) → Zahl der freigegebenen Plätze · zuege(z) → {frei:0–3, naechster:Tag, an dem wieder einer frei ist}
//  ergebnis(z, q) → Ergebnis oder null. Liest nur und gibt für dasselbe q immer dasselbe zurück; jeder Kampf darin ist einmal gezählt (Buch von fremdarena.js). Abhaken, was schon gebucht ist, macht MA6 in z.ma.
//  Fragen an eine Phase, vom Kalender weitergereicht und geschützt: wesen(z, termin) · chance(z, termin, ids, plus) · ueben(z, termin, id) · meldeAn(z, {q, termin, ids}) · stand(z, q) · tagesrat(z) → [Paarung]
//   meldeAn holt den Termin selbst neu (Zahlen von außen glaubt er nicht) und prüft Frist, Einlass, Zahl, frei und Züge, bevor die Phase gefragt wird: grund 'aus'|'form'|'gone'|'late'|'einlass'|'count'|'zuege'|wie frei|'phase'
//  lage() → [{id, art, da, grund, fehler, langsam, ruht:[Fragen, die heute ruhen], letzt}]   was mit jeder Phase los ist (für das Prüfwerkzeug aus MA10)
// Formate Termin, Ergebnis, Paarung, Bild und die Kennungen der Wesen ('m:<pid>', 'h:<id>', 't:<id>') stehen im Fahrplan. Der Kalender setzt id ('TR:12' = Phase und Spieltag), ph, art und tag selbst
//  und gibt nur die Felder des Formats weiter. termin(z, tag, platz) der Phase bekommt als platz den Tag im Kreis (1 bis 30).
// Schutz (eine kaputte Phase stört niemanden): Wirft eine Phase, stimmt die Form nicht oder nennt sie einen anderen Tag als den gefragten, fehlt dieser Termin. Gezählt wird je Phase und Frage:
//  nach STRIKES Fehlern an einem Spieltag ruht diese Frage bis zum nächsten (termin: ihre Termine fehlen), die übrigen Fragen und alle anderen Phasen laufen weiter.
//  Zu langsam: Die Antwort gilt, wird aber gezählt. termin darf MS_TERMIN brauchen; länger zählt nur, wenn derselbe Termin wie beim letzten Mal herauskommt (einmal rechnen und bei echter Änderung
//  neu rechnen darf dauern, dasselbe immer wieder nicht). Andere Fragen dürfen MS_FRAGE brauchen, die erste je Spieltag zählt nicht (Nachladen). Nach STRIKES langsamen Antworten oder einer über
//  MS_SCHLUSS ruht die Frage für den Spieltag; bei termin zeigt der Kalender dann die zuletzt gemerkten Termine.
// Dauer: reicht ein Termin über mehrere Tage (tage), darf er den nächsten Startplatz nicht berühren, sonst fehlt er.
// Kerne: Weltkern oder Node, kein Zufall, nichts je Bild, nichts wächst mit der Welt. Vorschläge (Regel 11): MS_TERMIN 1 (Fahrplan), MS_FRAGE 5, MS_SCHLUSS 20, STRIKES 3.
// Notausschalter ?ma=0, ?ma2=0: liste, briefe und tagesrat sind leer, frei sagt immer ja, meldeAn sagt 'aus'. Einzelne Phasen: ihr eigener Schalter aus termine-liste.js.
(function(root){
'use strict';
var SUCH=(root.location&&root.location.search)||'', NODE=typeof module!=='undefined'&&!!module.exports;
var AUS=/[?&]ma2?=0(&|$)/.test(SUCH);
var TAG=12000, KREIS=30, MAX_TAGE=30, MAXZ=3, MAX_HALT=8, MAX_EIGENE=8, MS_TERMIN=1, MS_FRAGE=5, MS_SCHLUSS=20, STRIKES=3, M31=2147483647;
var PLAETZE={TR:[6,12,18,24,30],BS:[9,21],HR:[3,14,26],TK:[16,28]}, ARTWORT={TR:'gladiator',BS:'archer',HR:'race',TK:'beast'};
var PFLICHT=['termin','wesen','chance','ueben','meldeAn','stand'], GRUND=['hurt','away','busy','unfit'], ZU=['hin','da','heim','fertig'], SINN=['safe','try','home','challenge'];
// Tag im Kreis → Phase, und der Abstand zum nächsten Startplatz
var WEM=[],WEIT=[];(function(){var id,i,d,n;for(id in PLAETZE)for(i=0;i<PLAETZE[id].length;i++)WEM[PLAETZE[id][i]]=id;for(d=1;d<=KREIS;d++)if(WEM[d]){for(n=1;!WEM[(d+n-1)%KREIS+1];n++);WEIT[d]=n}})();

var LISTE=null,PH={},LAGE={},GELADEN=0;
function uhr(){return root.performance&&root.performance.now?root.performance.now():Date.now()}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length<=n}
function heute(z){return Math.floor(((z&&z.tick)||0)/TAG)}
function kreis(tag){return tag<1?0:(tag-1)%KREIS+1}
function wesenOk(w){return typeof w==='string'&&/^[mht]:\d{1,10}$/.test(w)}
function pidVon(w){var m=/^m:(\d+)$/.exec(String(w));return m?+m[1]:null}

// ── Phasen laden und anmelden ──
function liesListe(){if(LISTE)return LISTE;var L=root.AT3TERMINELISTE;if(!L&&NODE){try{L=require('./termine-liste.js')}catch(e){}}
 if(!L&&typeof root.importScripts==='function'){try{root.importScripts('termine-liste.js'+SUCH)}catch(e){}L=root.AT3TERMINELISTE}return LISTE=Array.isArray(L)?L:[]}
function ladeAlle(){if(GELADEN)return;GELADEN=1;liesListe().forEach(function(e){if(!e||!PLAETZE[e.id]||!txt(e.datei,80)||!/^[\w\-\/]+\.js$/.test(e.datei)){if(e&&e.id)LAGE[e.id]='zeile';return}
  if(PH[e.id])return;if(txt(e.aus,12)&&/^\w+$/.test(e.aus)&&new RegExp('[?&]'+e.aus+'=0(&|$)').test(SUCH)){LAGE[e.id]='aus';return}
  try{if(NODE)require('./'+e.datei);else if(typeof root.importScripts==='function')root.importScripts(e.datei+SUCH)}catch(x){LAGE[e.id]='laden';return}
  if(PH[e.id]){if(txt(e.art,20))PH[e.id].art=e.art}else LAGE[e.id]='stumm'})}
function melde(o){if(AUS)return{ok:0,grund:'aus'};if(!o||typeof o!=='object'||!PLAETZE[o.id])return{ok:0,grund:'platz'};
 var fehlt=PFLICHT.filter(function(f){return typeof o[f]!=='function'});if(fehlt.length)return{ok:0,grund:'form',fehlt:fehlt};if(PH[o.id])return{ok:0,grund:'doppelt'};
 PH[o.id]={id:o.id,art:ARTWORT[o.id],f:o,tag:-1,z:{},merk:{},text:{},letzt:''};delete LAGE[o.id];return{ok:1}}

// ── Eine Phase fragen: nie ein Wurf nach außen, Zeit gemessen ──
var FEHLT={ok:0};
// Zähler je Phase und Frage: eine kaputte Frage legt die anderen derselben Phase nicht still
function zahl(z,p,name){var d=heute(z);if(p.tag!==d){p.tag=d;p.z={};p.merk={};p.text={}}return p.z[name]||(p.z[name]={fehler:0,langsam:0,ruht:0,warm:0})}
function merkFehler(z,p,name,was){var c=zahl(z,p,name);c.fehler++;p.letzt=String(was).slice(0,120);if(c.fehler>=STRIKES)c.ruht=1}
function merkLangsam(z,p,name,ms){var c=zahl(z,p,name);c.langsam++;p.letzt=name+': '+ms.toFixed(1)+' ms';if(c.langsam>=STRIKES||ms>MS_SCHLUSS)c.ruht=2}
function ruf(z,p,name,args){var c=zahl(z,p,name);if(c.ruht||typeof p.f[name]!=='function')return FEHLT;var t0=uhr(),r;try{r=p.f[name].apply(p.f,args)}catch(e){merkFehler(z,p,name,name+': '+(e&&e.message||e));return FEHLT}
 var ms=uhr()-t0;if(name!=='termin'){if(!c.warm)c.warm=1;else if(ms>MS_FRAGE)merkLangsam(z,p,name,ms)}
 return{ok:1,r:r,ms:ms}}

// ── Termin prüfen und in die feste Form bringen ──
function form(p,t,tag,id,dauer){if(!t||typeof t!=='object'||Array.isArray(t))return null;if(t.tag!=null&&t.tag!==tag)return'tag';var tage=t.tage==null?1:t.tage;
 if(!txt(t.name,60)||!t.name||!ganz(tage,1,dauer)||!ganz(t.k,0,16777215)||!txt(t.ort,120)||!txt(t.arena,120)||!ganz(t.stufe,1,5)||!ganz(t.weg,0,4e9)||!ganz(t.los,0,tag)||!ganz(t.ansage,0,tag)||
  !(t.fest===0||t.fest===1)||!ganz(t.min,1,MAX_EIGENE)||!ganz(t.max,t.min,MAX_EIGENE)||!ganz(t.preis,0,1e9)||!(t.zug===0||t.zug===1)||!(t.einlass==null||txt(t.einlass,60)&&!!t.einlass))return'form';
 return{id:id,ph:p.id,art:p.art,name:t.name,tag:tag,tage:tage,k:t.k,ort:t.ort,arena:t.arena,stufe:t.stufe,weg:t.weg,los:t.los,ansage:t.ansage,fest:t.fest,min:t.min,max:t.max,preis:t.preis,zug:t.zug,einlass:t.einlass==null?null:t.einlass}}
function hole(z,p,tag){var d=kreis(tag),a=ruf(z,p,'termin',[z,tag,d]);if(!a.ok)return zahl(z,p,'termin').ruht===2&&p.merk[tag]||null;if(a.r==null){delete p.merk[tag];delete p.text[tag];return null}
 var t=form(p,a.r,tag,p.id+':'+tag,WEIT[d]);if(typeof t==='string'||!t){merkFehler(z,p,'termin','termin '+tag+': '+(t||'form'));return null}
 // langsam zählt nur, wenn sich nichts geändert hat: einmal rechnen und bei echter Änderung neu rechnen darf dauern, dasselbe immer wieder nicht
 var s=JSON.stringify(t);if(a.ms>MS_TERMIN&&p.text[tag]===s)merkLangsam(z,p,'termin',a.ms);p.merk[tag]=t;p.text[tag]=s;return t}
function liste(z,von,tage){if(AUS||!z)return[];ladeAlle();von=ganz(von,0,1e9)?von:heute(z);tage=tage==null?MAX_TAGE:Math.max(0,Math.min(MAX_TAGE,Math.floor(+tage||0)));
 for(var L=[],tag=von;tag<von+tage;tag++){var p=PH[WEM[kreis(tag)]],t=p?hole(z,p,tag):null;if(t)L.push(t)}return L}
function briefeVon(z,p){var a=ruf(z,p,'briefe',[z]),L=[];if(!a.ok||!Array.isArray(a.r))return L;a.r.slice(0,4).forEach(function(b){var id=b&&txt(b.id,40)&&b.id.indexOf(p.id+':')===0&&!/^\w+:\d+$/.test(b.id)?b.id:null,t=id&&ganz(b.tag,0,1e9)?form(p,b,b.tag,id,3):null;
  if(t&&typeof t==='object')L.push(t)});return L}
function briefe(z){if(AUS||!z)return[];ladeAlle();var L=[],id;for(id in PH)L=L.concat(briefeVon(z,PH[id]));return L.sort(function(a,b){return a.tag-b.tag||(a.id<b.id?-1:1)})}
function termin(z,id){if(AUS||!z||!txt(id,40))return null;ladeAlle();var m=/^([A-Z]+):(.+)$/.exec(id),p=m&&PH[m[1]];if(!p)return null;
 if(/^\d+$/.test(m[2])){var tag=+m[2];return WEM[kreis(tag)]===p.id?hole(z,p,tag):null}return briefeVon(z,p).filter(function(t){return t.id===id})[0]||null}

// ── Wer ist frei? ──
function LADE(g,f){if(root[g])return root[g];if(NODE){try{return require('./'+f)}catch(e){}}return null}
function plaene(z){var L=z&&z.ma&&z.ma.plaene;return Array.isArray(L)?L.filter(function(p){return !!p&&typeof p==='object'&&Array.isArray(p.halt)}):[]}
// Tag, an dem ein Zug wieder daheim ist; null = unbekannt
function heimTag(z,t){if(!t)return null;if(t.zu===2&&ganz(t.heim,0,4e15))return Math.floor(t.heim/TAG);var id,s;if(t.q)for(id in PH){s=stand(z,t.q,PH[id]);if(s)return s.heim}
 return ganz(t.an,1,4e15)&&ganz(t.ab,0,t.an)?Math.floor((2*t.an-t.ab)/TAG):null}
function frei(z,w,von,bis,ohne){if(AUS)return{ok:1};if(!z||!wesenOk(w))return{ok:0,grund:'unfit',bis:null};var d=heute(z);von=ganz(von,0,1e9)?Math.max(von,d):d;bis=ganz(bis,von,1e9)?bis:von;
 var pid=pidVon(w),a=z.gla,L=plaene(z),i,j,h;
 if(pid!=null){var p=a&&a.per&&a.per[pid];if(!p||!p.g||p.g.dead||(p.zustand&&p.zustand.tot))return{ok:0,grund:'unfit',bis:null};
  var KH=LADE('AT3KH','krankenhaus.js'),n=0;try{n=KH&&KH.bettruhe?KH.bettruhe(z,pid)|0:0}catch(e){}
  if(n>0?d+n>von:p.ruht)return{ok:0,grund:'hurt',bis:n>0?d+n:null};
  var Z=a.fa&&Array.isArray(a.fa.zug)?a.fa.zug:[];for(i=0;i<Z.length;i++)if(Z[i]&&Array.isArray(Z[i].ids)&&Z[i].ids.indexOf(pid)>=0){h=heimTag(z,Z[i]);if(h==null||h>=von)return{ok:0,grund:'away',bis:h}}
  if(a.ang&&Array.isArray(a.ang.zug)&&a.ang.zug.some(function(t){return t&&Array.isArray(t.ids)&&t.ids.indexOf(pid)>=0}))return{ok:0,grund:'away',bis:null};
  var KO=root.AT3KOMITEE,g=null;try{g=KO&&KO.gebunden?KO.gebunden(z,pid):null}catch(e){}if(g&&!(ohne&&ohne.ziel===g))return{ok:0,grund:'busy',bis:null}}      // MA8b: für einen Plan seines eigenen Ziels ist ein gebundener Mann frei (Notiz MA6, Punkt 12)
 for(i=0;i<L.length;i++){if(L[i]===ohne)continue;for(j=0;j<L[i].halt.length;j++){h=L[i].halt[j];if(h&&h.w===w&&ganz(h.von,0,1e9)&&ganz(h.bis,h.von,1e9)&&h.von<=bis&&h.bis>=von)return{ok:0,grund:'busy',bis:h.bis}}}
 // Spielerbefehl: was er heute schon für den Mann bestimmt hat (Termin in der eigenen Arena, Hilfe in der Schmiede, unterwegs zum Tor)
 if(pid!=null&&von<=d){var FA=LADE('AT3FREMDARENA','fremdarena.js'),ok=true;try{ok=!FA||!z.per||FA.frei(z,a,pid)}catch(e){}if(!ok)return{ok:0,grund:'busy',bis:d}}
 return{ok:1}}
function halte(z,plan,wesen,von,bis){var W=Array.isArray(wesen)?wesen:[wesen],i,f;if(AUS)return{ok:0,grund:'aus'};
 if(!z||!plan||typeof plan!=='object'||!W.length||W.length>MAX_HALT||!W.every(function(w,j){return wesenOk(w)&&W.indexOf(w)===j})||!ganz(von,0,1e9)||!ganz(bis,von,1e9))return{ok:0,grund:'form'};
 for(i=0;i<W.length;i++){f=frei(z,W[i],von,bis,plan);if(!f.ok)return{ok:0,grund:f.grund,wer:W[i],bis:f.bis}}
 var H=(Array.isArray(plan.halt)?plan.halt:[]).filter(function(h){return h&&W.indexOf(h.w)<0});if(H.length+W.length>MAX_HALT)return{ok:0,grund:'form'};
 W.forEach(function(w){H.push({w:w,von:von,bis:bis})});plan.halt=H;return{ok:1}}
function los(z,plan){var n=plan&&Array.isArray(plan.halt)?plan.halt.length:0;if(plan&&typeof plan==='object')delete plan.halt;return n}
function zuege(z){var F=z&&z.gla&&z.gla.fa,Z=F&&Array.isArray(F.zug)?F.zug:[],d=heute(z),n=Math.max(0,MAXZ-Z.length),b=null;if(n>0)return{frei:n,naechster:d};
 Z.forEach(function(t){var h=heimTag(z,t);if(h!=null&&(b==null||h<b))b=h});return{frei:0,naechster:b==null?null:Math.max(d,b+1)}}

// ── Fragen weiterreichen ──
function phaseVon(t){var m=t&&txt(t.id,40)&&/^([A-Z]+):/.exec(t.id);return m&&PH[m[1]]||null}
function wesen(z,t){var p=!AUS&&z&&phaseVon(t),a=p?ruf(z,p,'wesen',[z,t]):FEHLT;if(!a.ok||!Array.isArray(a.r))return[];
 return a.r.slice(0,128).filter(function(e){return !!e&&wesenOk(e.id)&&(e.ok===1||e.ok===0&&GRUND.indexOf(e.grund)>=0)}).map(function(e){return e.ok?{id:e.id,ok:1}:{id:e.id,ok:0,grund:e.grund,bis:ganz(e.bis,0,1e9)?e.bis:null}})}
function chance(z,t,ids,plus){var un={unbekannt:1},p=!AUS&&z&&phaseVon(t);if(!p||!Array.isArray(ids)||!ids.length||!ids.every(wesenOk))return un;
 var a=ruf(z,p,'chance',[z,t,ids.slice(),Math.max(0,Math.min(30,Math.floor(+plus||0)))]),c=a.ok&&a.r;
 return c&&!c.unbekannt&&c.sieg>=0&&c.sieg<=1&&(c.tod==null||c.tod>=0&&c.tod<=1)&&ganz(c.skulls,1,5)&&txt(c.wort,40)?{sieg:c.sieg,tod:c.tod==null?null:c.tod,wort:c.wort,skulls:c.skulls}:un}
function ueben(z,t,id){var p=!AUS&&z&&phaseVon(t),a=p&&wesenOk(id)?ruf(z,p,'ueben',[z,t,id]):FEHLT,u=a.ok&&a.r;
 return u&&Array.isArray(u.bereiche)&&u.bereiche.length<=8&&ganz(u.tage,0,30)&&txt(u.satz,60)?{bereiche:u.bereiche.slice(),tage:u.tage,satz:u.satz}:null}
function ergOk(e,q){return !!e&&typeof e==='object'&&(e.sieg===0||e.sieg===1)&&ganz(e.platz,1,64)&&ganz(e.kaempfe,0,64)&&ganz(e.siege,0,e.kaempfe)&&ganz(e.gold,0,1e9)&&ganz(e.ruhm,0,1e6)&&Array.isArray(e.tot)&&Array.isArray(e.schwer)&&
 e.tot.concat(e.schwer).every(wesenOk)?{q:q,sieg:e.sieg,platz:e.platz,kaempfe:e.kaempfe,siege:e.siege,gold:e.gold,ruhm:e.ruhm,tot:e.tot.slice(),schwer:e.schwer.slice()}:null}
function stand(z,q,nur){if(AUS||!z||!txt(q,40)||!q)return null;ladeAlle();for(var id in PH){if(nur&&PH[id]!==nur)continue;var a=ruf(z,PH[id],'stand',[z,q]),s=a.ok&&a.r;
  if(s&&ZU.indexOf(s.zu)>=0&&ganz(s.heim,0,1e9))return{ph:id,zu:s.zu,heim:s.heim,erg:s.erg==null?null:ergOk(s.erg,q)}}return null}
// Tote und Schwerverletzte unter den Männern eines Plans stehen im Spielstand selbst: wer fehlt, ist tot, wer liegt, ist schwer verletzt
function ergebnis(z,q){var s=stand(z,q),e=s&&s.erg,P=z&&z.ma&&Array.isArray(z.ma.plaene)?z.ma.plaene.filter(function(p){return !!p&&p.q===q&&Array.isArray(p.ids)})[0]:null;if(!e)return null;
 if(P&&z.gla&&z.gla.per&&!e.tot.length&&!e.schwer.length)P.ids.forEach(function(w){var pid=wesenOk(w)?pidVon(w):null,p=pid==null?null:z.gla.per[pid];if(pid==null)return;if(!p||!p.g||p.g.dead)e.tot.push(w);else if(p.ruht)e.schwer.push(w)});
 return e}
function meldeAn(z,o){if(AUS)return{ok:0,grund:'aus'};if(!z||!o||typeof o!=='object'||!txt(o.q,40)||!o.q||!Array.isArray(o.ids)||!o.ids.every(function(w,i){return wesenOk(w)&&o.ids.indexOf(w)===i}))return{ok:0,grund:'form'};
 var t=termin(z,typeof o.termin==='string'?o.termin:o.termin&&o.termin.id),p=t&&PH[t.ph],d=heute(z),i,f,Z;if(!t)return{ok:0,grund:'gone'};if(d>t.los)return{ok:0,grund:'late'};if(t.einlass)return{ok:0,grund:'einlass',key:t.einlass};
 if(o.ids.length<t.min||o.ids.length>t.max)return{ok:0,grund:'count'};
 for(i=0;i<o.ids.length;i++){f=frei(z,o.ids[i],d,t.tag+t.tage-1+Math.ceil(t.weg/TAG),o.plan);if(!f.ok)return{ok:0,grund:f.grund,wer:o.ids[i],bis:f.bis}}
 if(t.zug){Z=zuege(z);if(Z.frei<1)return{ok:0,grund:'zuege',bis:Z.naechster}}
 var w={q:o.q,termin:t,ids:o.ids.slice()};if(o.tor!=null)w.tor=o.tor;if(o.hoch)w.hoch=1;var a=ruf(z,p,'meldeAn',[z,w]),r=a.ok&&a.r;
 return r&&r.ok===1?{ok:1}:{ok:0,grund:r&&txt(r.grund,40)&&r.grund?r.grund:'phase'}}
function paarOk(k,p){return !!k&&typeof k==='object'&&txt(k.id,60)&&SINN.indexOf(k.sinn)>=0&&Array.isArray(k.wir)&&k.wir.length>=1&&k.wir.length<=MAX_EIGENE&&k.wir.every(wesenOk)&&k.sieg>=0&&k.sieg<=1&&ganz(k.skulls,1,5)&&Array.isArray(k.satz)?Object.assign({},k,{ph:p.id}):null}
function tagesrat(z){if(AUS||!z)return[];ladeAlle();var L=[],id;for(id in PH){var a=ruf(z,PH[id],'tagesrat',[z]),k=a.ok?paarOk(Array.isArray(a.r)?a.r[0]:a.r,PH[id]):null;if(k)L.push(k)}return L}
function lage(){ladeAlle();return Object.keys(PLAETZE).map(function(id){var p=PH[id],r={id:id,art:p?p.art:ARTWORT[id],da:p?1:0,grund:p?'':LAGE[id]||'fehlt',fehler:0,langsam:0,ruht:[],letzt:p?p.letzt:''},n;
  if(p)for(n in p.z){r.fehler+=p.z[n].fehler;r.langsam+=p.z[n].langsam;if(p.z[n].ruht)r.ruht.push(n)}return r})}

var P={PLAETZE:PLAETZE,KREIS:KREIS,MAX_TAGE:MAX_TAGE,MS_TERMIN:MS_TERMIN,MS_FRAGE:MS_FRAGE,MS_SCHLUSS:MS_SCHLUSS,STRIKES:STRIKES,melde:melde,liste:liste,termin:termin,briefe:briefe,frei:frei,halte:halte,los:los,zuege:zuege,ergebnis:ergebnis,
 wesen:wesen,chance:chance,ueben:ueben,meldeAn:meldeAn,stand:function(z,q){return stand(z,q)},tagesrat:tagesrat,lage:lage,kreis:kreis,
 aus:function(v){if(v!=null)AUS=!!v;P.AUS=AUS;return AUS},
 // nur für Tests: alles vergessen und mit einer anderen Liste (oder ohne) neu beginnen; uhr = eigene Uhr
 _neu:function(L,u){PH={};LAGE={};GELADEN=0;LISTE=Array.isArray(L)?L:null;if(L===false){LISTE=[];GELADEN=1}uhr=typeof u==='function'?u:UHR}};
var UHR=uhr;P.AUS=AUS;
if(NODE)module.exports=P;else root.AT3TERMINE=P;
})(typeof self!=='undefined'?self:this);
