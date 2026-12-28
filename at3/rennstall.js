// WAS DIE DATEI TUT: Der Rennstall für die Hunderennen im Weltkern (Schritt HR3, HUNDERENNEN_FAHRPLAN.md; self.AT3RENNSTALL): Frische, Lauftraining im Rad, Pläne, Prognose, Buch.
// Nur Rechnung, keine Oberfläche. Spielstand z.hr (entsteht mit dem ersten Plan, Lauftag, Rennen oder Renneinsatz, höchstens 12 KB); ohne ihn wird nichts gerechnet und der Fingerabdruck der Welt bleibt gleich.
// Das Kampftraining (tiertraining.js, z.gla.bt) wird hier nie geschrieben: Gelerntes vom Laufen steht nur in z.hr (rt, ra, rk), getrennt vom Kampftraining.
//
// Kennungen: h:<id> Hund aus dem Zwinger (auch die Startmeute, solange der Spielstand noch keinen Zwinger hat) · t:<id> gefangener Hund oder Wolf aus dem Wildfang.
// Schnittstelle (fest, siehe Fahrplan):
//  hunde(z) → [{id, name, rasse, seed, hp, frische, rt, ra, rk, macke|null, titel|null}]; hp = Gesundheit aus dem Kampftraining, seed = Seed des Hunds selbst (wie rennwerte.js werte)
//  frei(z, id) → {ok:1} | {ok:0, grund:'hurt'|'away'|'busy'|'unfit', bis:tag}: hurt verwundet oder Gesundheit unter WUND · away Hatz, Rennreise, Tierturnier · busy heute schon gelaufen, gerannt, geübt oder in der Fighting Pit · unfit kein Hund
//  fort(z, id) → 1 = heute im Rad (geplant oder schon gelaufen), unterwegs, am Start oder auf der Heimreise. Fragt der Verkauf
//  belegt(z, id) → fort oder heute Ruhetag im Plan. Fragen Übungskampf (grund(z, id) → '' | 'away' | 'rest') und Fighting Pit; die Hatz fragt hatz(z, w, bisTag) für alle Tage bis zur Heimkehr
//  plan(z, id) → die nächsten 14 Tage [{tag, was:'sprint'|'distance'|'both'|'weight'|'rest'|'road'|'race'|'home', von:'spieler'|'plan'|'ziel'}], leere Tage fehlen
//  prognose(z, id, tag, tage) → {hp, frische, gesund, rt, ra, rk, werte} am Morgen von tag, vor dem, was an dem Tag selbst geschieht; hp = der kleinere Wert aus Gesundheit und Frische (geht so ins Rennen).
//                tage = Plan zum Ausprobieren wie bei hrPlan, sonst der gespeicherte. Ändert nichts. Angenommen: an Tagen ohne Plan kein Übungskampf, jedes Rennen im Plan all out ohne Sieg
//  buch(z, id) → {rennen:[höchstens 12 {tag, art, liga, platz, zeit, k}], best:{dash, mile, long, weight}, kurve:[höchstens 30 [tag, frische, rt, ra]]}
//  eintrag(z, id, {tag, art, liga, platz, zeit, k, frische, sieg, tempo, q, pfote}) → 1 genau einmal je Lauf, sonst 0: lernt (race 4 %, mit sieg 7 %), ermüdet, schreibt ins Buch.
//                pfote 1 (HR2: gezerrte Pfote) = Gesundheit −PFOTE; der Abzug steht hier in z.hr (g) und heilt je Nacht wie die Gesundheit, das Kampftraining wird nicht angefasst.
//                Ermüdung: tempo 0 = Easy (15), tempo 1 = All out (30); ohne tempo gilt frische, wenn es genau 15 oder 30 ist, sonst 30. Ein Lauf ist derselbe, wenn Hund, tag, art, liga, k, platz, zeit und q gleich sind
// Befehle: hrUebung {q, id, tag, was 'sprint'|'distance'|'both'|'weight'|'rest'|''} Tag des Spielers · hrPlan {q, id, tage:[{tag, was}], ziel} ersetzt den Plan, Tage des Spielers bleiben, außer Reise und Rennen
//  fallen darauf (ziel 1 = Herkunft 'ziel') · hrFrei {q, id} Plan weg. Quittung in daten(z).meld {n, q, ok, grund: '' | gone | late (nicht in den nächsten 14 Tagen) | busy | away | hurt (heute verwundet, kein Rad) | full | off, zahl}.
//  Meldung at3:rennstall, Frage kern.rennstall(id)
//
// Tageslauf: einmal je Spieltag, gleich am Morgen (kern.js, nach dem Training, das zuvor heilt): Frische +NACHT je Nacht, dann der Plantag: Übung im Rad (lernt über AT3RENNWERTE.lerne, Frische −LAUF),
//  Reise oder Heimreise (−REISE; auch ohne Planzeichen, wenn der Hund im Turnier z.hrt mit st hin oder heim steht). Wer morgens verwundet, auf der Hatz, im Tierturnier oder schon in der Sandgrube ist, läuft nicht: der Tag fällt aus.
//  Ein Befehl für heute läuft sofort, wenn der Hund frei ist; danach ist der Tag fest. Jeder Tag mit Planzeichen gehört dem Plan: kein Übungskampf, keine Hatz, keine Fighting Pit; verkauft wird nicht, wer fort ist.
// Übungs-, Ruhe- und Reisetage aus AT3EINSATZ.liste (MA6) gelten wie eigene, eigene gehen vor. Gelesen werden nur Einsätze für Rennen: x.art 'race', x.ph 'HR' oder x.termin (Kennung oder {id, art}) mit 'HR…' oder art 'race'.
//  train = Übung aus teil.k ('sprint' …), sonst nach der Rennart (x.termin.rennart|rennen|strecke oder der Termin 'HR:<tag>' aus AT3RENNTERMINE: dash → sprint, mile → both, long → distance, weight → weight), sonst both · fight = race.
// Kosten: einmal je Spieltag höchstens MAXE Einträge, fort und belegt ein Blick in einen Eintrag, prognose unter 0,1 ms. Nichts wächst mit der Welt. Alle Zahlen sind Vorschläge (Regel 11).
// Notausschalter ?hr3=0, ?hr=0: Pläne enden, niemand ist fort, Gelerntes und Buch bleiben liegen.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';
var AUS=/[?&]hr3?=0(?![0-9])/.test(Q),TAG=12000,STAND=1,VOR=14,MAXE=18,RENNEN=12,KURVE=30,MAXQ=64,MAXB=10800,NACHT=15,LAUF=20,REISE=5,EASY=15,ALLOUT=30,WUND=50,HEIL=15,PFOTE=25;
var WAS={sprint:'s',distance:'d',both:'b',weight:'w',rest:'r',road:'o',race:'c',home:'h'},WORT={s:'sprint',d:'distance',b:'both',w:'weight',r:'rest',o:'road',c:'race',h:'home'},VON={s:'spieler',p:'plan',z:'ziel'};
var RAD='sdbw',WEG='och',FORT=RAD+WEG,TEIL={rest:'r',road:'o',fight:'c',race:'c',home:'h'},NACHART={dash:'s',mile:'b',long:'d',weight:'w'},ARTEN=['dash','mile','long','weight'];
var GEH={};
function mod(g,f){if(root[g])return root[g];if(NODE)return require('./'+f);if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function TT(){return mod('AT3TIERTRAINING','tiertraining.js')}
function RW(){return mod('AT3RENNWERTE','rennwerte.js')}
function TST(z){return z.tks||z.tkt||root.AT3EINSATZ?mod('AT3TIERSTALL','tierstall.js'):null}      // TK8: Tierturniere, nur gefragt, wenn es dort etwas gibt
var DAT=null;
function handlungen(){if(DAT)return DAT;if(NODE)return DAT=require('./daten/handlungen.json');var x=new XMLHttpRequest();x.open('GET','daten/handlungen.json'+Q,false);x.send();return DAT=JSON.parse(x.responseText)}
function eigen(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&!!s&&s.length<=n}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function tagVon(z){return Math.floor((z.tick|0)/TAG)}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function hash(s){var h=2166136261,i;for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function zwei(n){return('0'+Math.max(0,Math.min(1295,n|0)).toString(36)).slice(-2)}

// ── Die Hunde: Liste aus tiertraining.js, dazu die Startmeute, solange der Spielstand noch keinen Zwinger hat (gleiche Formel wie zwinger() in dealwithit.js und start() in tierstall.js) ──
function start(z){if(!z.gla||z.dwi&&Array.isArray(z.dwi.zw))return[];var S=(handlungen().hunde||{}).spiel,seed=z.wg?z.wg.seed>>>0:z.seed>>>0;
 return(S&&S.start||[]).slice(0,6).map(function(d,i){return[d.id,d.name,mix((seed>>>0)^mix(Math.imul(i+1,0x9e3779b1)^0x6d0c))||1,d.stufe|0,0,0]})}
function alle(z){var T=TT();if(!z||!z.gla||!T)return[];var L=T._alle(z),S=start(z);if(S.length)L=L.concat(T._alle({gla:{},dwi:{zw:S}}));
 L=L.filter(function(o){return o.srt==='hund'&&!o.h});L.forEach(function(o){o.k=(o.e?'h:':'t:')+o.id});return L}
function eins(L,id){for(var i=0;i<L.length;i++)if(L[i].k===id)return L[i];return null}
function bt(z){var S=z.gla&&z.gla.bt;return S&&!S.roh?S:null}
function gesund(z,o,e){return Math.max(0,lern(z,o).hp-(e&&e.g||0))}      // Gesundheit aus dem Kampftraining, abzüglich einer gezerrten Pfote vom Rennen
function lern(z,o){var S=bt(z);return S&&eigen(S.t,o.id)?S.t[o.id]:{an:0,hp:100,rest:1000,tag:-1}}
var LEER={f:100,r:[1000,1000,1000],p:null,u:-1,kd:-1,x:-1,g:0,b:[],bz:[0,0,0,0],k:'',ti:null,ma:null};
function hunde(z){if(AUS)return[];return alle(z).map(function(o){var e=ein(z,o.k)||LEER;return{id:o.k,name:o.name,rasse:o.rasse,seed:o.seed,hp:gesund(z,o,e),frische:e.f,rt:e.r[0],ra:e.r[1],rk:e.r[2],macke:e.ma||null,titel:e.ti||null}})}

// ── Stand ── z.hr = {tag, t:{Kennung:Eintrag}, q:[gebuchte Läufe als Prüfzahl]}
// Eintrag: f Frische · r [rt, ra, rk] · p [erster Tag, Zeichen je Tag, Herkunft je Tag] | null · u letzter Tag im Rad · kd letzter Renntag · x Tag, an dem der Plantag ausfiel · g Abzug von der Gesundheit (gezerrte Pfote), heilt je Nacht um HEIL
//  b Rennen [tag, Rennart 0–3, liga, platz, zeit, k] · bz Bestzeiten [dash, mile, long, weight], 0 = keine · k Kurve, je Tag acht Zeichen (Tag, Frische, rt, ra zur Basis 36) · ti Titel (HR11) · ma Macke
function neu(z){return{tag:tagVon(z),t:{},q:[]}}
function ein(z,id){var S=z&&z.hr;return S&&S.t&&eigen(S.t,id)?S.t[id]:null}
function anlegen(z,id){var S=z.hr||(z.hr=neu(z));if(eigen(S.t,id))return S.t[id];if(Object.keys(S.t).length>=MAXE)return null;return S.t[id]={f:100,r:[1000,1000,1000],p:null,u:-1,kd:-1,x:-1,g:0,b:[],bz:[0,0,0,0],k:'',ti:null,ma:null}}
function leer(e,d){return !e.p&&e.f>=100&&!e.g&&e.r[0]===1000&&e.r[1]===1000&&e.r[2]===1000&&!e.b.length&&!e.ti&&e.u<d&&e.kd<d}
function aufraeumen(z){var S=z.hr;if(S&&S.t&&!Object.keys(S.t).length&&!S.q.length){z.hr=null}}

// ── Plan ──
function zeichen(e,d,nr){var p=e&&e.p,i=p?d-p[0]:-1;return p&&i>=0&&i<p[1].length?p[nr].charAt(i):'.'}
function einsatz(z){var E=root.AT3EINSATZ,L=null;if(!E||!E.liste)return[];try{L=E.liste(z)}catch(x){}return Array.isArray(L)?L.filter(rennen):[]}
function rennen(x){if(!x||!Array.isArray(x.ids))return false;var t=x.termin;return x.art==='race'||x.ph==='HR'||typeof t==='string'&&/^HR/i.test(t)||!!t&&typeof t==='object'&&(t.art==='race'||/^HR/i.test(String(t.id||'')))}
function uebung(z,x,T){if(eigen(WAS,T.k)&&RAD.indexOf(WAS[T.k])>=0)return WAS[T.k];var t=x.termin&&typeof x.termin==='object'?x.termin:x,K=root.AT3RENNTERMINE,m;
 if(!t.rennart&&K&&K.termin&&(m=/^HR:(\d+)$/.exec(String(x.termin||''))))try{t=K.termin(z,+m[1])||t}catch(e){}return NACHART[t.rennart]||NACHART[t.rennen]||NACHART[t.strecke]||'b'}
function ausEinsatz(E,id,d,z){for(var i=0;i<E.length;i++){var x=E[i];if(x.ids.indexOf(id)<0)continue;var T=x.teile||x.plan&&x.plan.teile||[];
  for(var j=0;j<T.length;j++)if(T[j]&&T[j].von<=d&&d<=T[j].bis){var c=T[j].art==='train'?uebung(z,x,T[j]):TEIL[T[j].art];if(c)return[c,x.ziel?'z':'p']}}return null}
function was(z,id,d,E){var e=ein(z,id),c,x;if(e&&e.x===d&&d===tagVon(z))return '.';c=zeichen(e,d,1);if(c!=='.')return c;x=ausEinsatz(E||einsatz(z),id,d,z);return x?x[0]:'.'}
function voraus(z,id,d,E){for(var i=0;i<VOR;i++)if(was(z,id,d+i,E)!=='.')return true;return false}
function plan(z,id){var d=tagVon(z),E,e=ein(z,id),R=[];if(AUS||!z.hr&&!root.AT3EINSATZ)return R;E=einsatz(z);
 for(var i=0;i<VOR;i++){var c=zeichen(e,d+i,1),v=zeichen(e,d+i,2),x=c==='.'?ausEinsatz(E,id,d+i,z):null;if(x){c=x[0];v=x[1]}if(!i&&e&&e.x===d)c='.';if(c!=='.')R.push({tag:d+i,was:WORT[c],von:VON[v]||'plan'})}return R}
function schreibe(e,M,d){var a='',b='';for(var i=0;i<VOR;i++){var x=M[d+i];a+=x?x[0]:'.';b+=x?x[1]:'.'}var n=a.replace(/\.+$/,'').length;e.p=n?[d,a.slice(0,n),b.slice(0,n)]:null}
function lies(e,d){var M={};for(var i=0;i<VOR;i++){var c=zeichen(e,d+i,1);if(c!=='.')M[d+i]=[c,zeichen(e,d+i,2)]}return M}

// ── Wer ist fort? ──
function turnier(z,id){var t=z.hrt;return !!(t&&!t.roh&&Array.isArray(t.ids)&&t.ids.indexOf(id)>=0&&!!t.st)}      // HR2: im laufenden Rennturnier
function reist(z,id){return turnier(z,id)&&z.hrt.st!=='da'}
function nichts(z){return AUS||!z||!z.hr&&!z.hrt&&!root.AT3EINSATZ}
function fort(z,id){if(nichts(z))return 0;if(turnier(z,id))return 1;var d=tagVon(z),e=ein(z,id);if(e&&(e.u===d||e.kd===d))return 1;return FORT.indexOf(was(z,id,d))>=0?1:0}
function belegt(z,id){if(nichts(z))return 0;return fort(z,id)||was(z,id,tagVon(z))==='r'?1:0}
function grund(z,id){if(nichts(z))return '';return fort(z,id)?'away':was(z,id,tagVon(z))==='r'?'rest':''}
function inGrube(z,r){var v=z.pbt&&z.pbt.kg&&z.pbt.kg.v;for(var a in v||{})if(v[a]&&v[a].tk&&v[a].ti&&String(v[a].ti).split(',').indexOf(r)>=0)return true;return false}
function aufHatz(z,o){var hz=o.e&&z.gla.hz&&z.gla.hz.zug;if(hz)for(var i=0;i<hz.length;i++)if((hz[i].hunde||[]).some(function(h){return h[0]===o.id}))return Math.floor((hz[i].zu===2?hz[i].heim:hz[i].an+hz[i].t)/TAG)+1;return 0}
// Was hält den Hund heute vom Rad ab? '' = nichts. Gesundheit zählt hier nicht, nur eine Wunde aus der Fighting Pit
function haelt(z,o){var d=tagVon(z),id=o.k,T=lern(z,o),S=bt(z),W=TST(z);if(turnier(z,id)||aufHatz(z,o)||W&&W.fort(z,id))return 'away';
 if(T.tag>=d||T.pit===d||inGrube(z,o.id)||S&&S.p.some(function(p){return !p.e&&!p.x&&(p.a===o.id||p.b===o.id)}))return 'busy';return o.t&&(o.t.wund|0)>d?'hurt':''}
function frei(z,id){return freiVon(z,AUS?null:eins(alle(z),id))}
function freiVon(z,o){var d=tagVon(z),nein=function(g,b){return{ok:0,grund:g,bis:Math.max(d+1,b|0)}};if(!o)return nein('unfit',d+1);var id=o.k,e=ein(z,id),h=aufHatz(z,o),x;
 if(turnier(z,id))return nein('away',z.hrt.heim>0?Math.ceil(z.hrt.heim/TAG):d+1);if(h)return nein('away',h);x=haelt(z,o);if(x==='away')return nein('away',d+1);
 if(e&&(e.u===d||e.kd===d)||x==='busy')return nein('busy',d+1);if(x==='hurt')return nein('hurt',o.t.wund|0);var hp=gesund(z,o,e);if(hp<WUND)return nein('hurt',d+Math.ceil((WUND-hp)/HEIL));return{ok:1}}

// ── Laufen ──
function laufe(e,c,d){var r=RW().lerne({rt:e.r[0],ra:e.r[1],rk:e.r[2]},WORT[c]);e.r=[r.rt,r.ra,r.rk];e.f=Math.max(0,e.f-LAUF);e.u=d}
function punkt(e,d){var t=zwei(d%1296);if(e.k.length>=8&&e.k.substr(e.k.length-8,2)===t)e.k=e.k.slice(0,-8);e.k=(e.k+t+zwei(e.f)+zwei(e.r[0])+zwei(e.r[1])).slice(-8*KURVE)}      // ein Punkt je Tag, der letzte Stand des Tags gilt

// ── Einmal je Spieltag ──
function schritt(z){var S=z.hr,E,L,d=tagVon(z);if(!z.gla||S&&S.roh)return;if(AUS){if(S&&S.t)aus(z);return}
 if(S&&S.tag>=d)return;if(!S&&z.tick%TAG>=20)return;E=einsatz(z);if(!S&&!E.length&&!z.hrt)return;L=alle(z);      // ohne Stand nur ein Blick am Morgen
 E.forEach(function(x){x.ids.forEach(function(id){if(!ein(z,id)&&eins(L,id)&&voraus(z,id,d,E))anlegen(z,id)})});
 if(z.hrt&&Array.isArray(z.hrt.ids))z.hrt.ids.forEach(function(id){if(turnier(z,id)&&!ein(z,id)&&eins(L,id))anlegen(z,id)});
 S=z.hr;if(!S)return;var n=Math.max(1,d-S.tag),D=null,H=TT().horn(z);S.tag=d;
 Object.keys(S.t).forEach(function(id){var e=S.t[id],o=eins(L,id);
  if(!o){D=D||TT().lebt(z);if(!D['$'+id.slice(2)])delete S.t[id];else e.p=null;return}      // verkauft oder tot: vergessen · auf Reise zwischen eigenen Parks: nur der Plan endet
  e.f=Math.min(100,e.f+NACHT*n);if(e.g)e.g=H?0:Math.max(0,e.g-HEIL*n);var M=lies(e,d),c=was(z,id,d,E);
  if(RAD.indexOf(c)>=0){if(e.u!==d&&!haelt(z,o))laufe(e,c,d);else if(e.u!==d){e.x=d;delete M[d]}}
  else if(c==='o'||c==='h'||c==='.'&&reist(z,id))e.f=Math.max(0,e.f-REISE);
  schreibe(e,M,d);if(leer(e,d)){delete S.t[id];return}punkt(e,d)});
 schlank(S);melden(z);aufraeumen(z)}
function aus(z){var S=z.hr,d=tagVon(z);Object.keys(S.t).forEach(function(id){var e=S.t[id];e.p=null;if(leer(e,d))delete S.t[id]});aufraeumen(z)}
// Höchstens MAXB Zeichen: zuerst gehen die ältesten Rennen der längsten Bücher, dann die ältesten Punkte der längsten Kurven
function schlank(S){var n=0;while(JSON.stringify(S.t).length>MAXB&&n++<600){var g=null,id;for(id in S.t)if(S.t[id].b.length>1&&(!g||S.t[id].b.length>g.b.length))g=S.t[id];if(g){g.b.shift();continue}
  for(id in S.t)if(S.t[id].k.length>8&&(!g||S.t[id].k.length>g.k.length))g=S.t[id];if(!g)break;g.k=g.k.slice(8)}}

// ── Befehle ──
var RADWORT=['sprint','distance','both','weight','rest',''];
var BEFEHLE={hrUebung:function(w){return !!w&&txt(w.q,40)&&txt(w.id,48)&&ganz(w.tag,0,1e6)&&RADWORT.indexOf(w.was)>=0},
 hrPlan:function(w){return !!w&&txt(w.q,40)&&txt(w.id,48)&&Array.isArray(w.tage)&&w.tage.length<=30&&w.tage.every(function(t){return !!t&&ganz(t.tag,0,1e6)&&typeof t.was==='string'&&eigen(WAS,t.was)})},
 hrFrei:function(w){return !!w&&txt(w.q,40)&&txt(w.id,48)}};
function melden(z,w,g,zahl){var M=z.hrM||(z.hrM={n:0,m:null});M.n++;if(w)M.m={n:M.n,q:w.q,ok:g?0:1,grund:g||'',zahl:zahl|0}}
function befehl(z,art,w){if(!z.gla||!z.gla.platz)return;var d=tagVon(z),L,o,e,M,n=0,zu;if(AUS||z.hr&&z.hr.roh)return melden(z,w,'off');
 if(z.hr&&z.hr.tag<d)schritt(z);      // Befehl im ersten Tick des Tags: erst die Nacht, dann der Befehl
 L=alle(z);o=eins(L,w.id);if(!o)return melden(z,w,'gone');e=ein(z,w.id);
 if(art==='hrFrei'){if(turnier(z,w.id))return melden(z,w,'away');if(e){n=e.p?e.p[1].replace(/\./g,'').length:0;e.p=null;if(leer(e,d))delete z.hr.t[w.id];aufraeumen(z)}return melden(z,w,'',n)}
 zu=haelt(z,o);var wund=zu==='hurt',lauf=function(c){return RAD.indexOf(c)>=0};zu=e&&(e.u===d||e.kd===d)?'busy':wund?'':zu;M=lies(e,d);
 if(art==='hrUebung'){if(w.tag<d||w.tag>=d+VOR)return melden(z,w,'late');if(M[w.tag]&&WEG.indexOf(M[w.tag][0])>=0)return melden(z,w,'away');if(w.tag===d&&(zu||wund&&lauf(WAS[w.was])))return melden(z,w,zu||'hurt');
  if(w.was)M[w.tag]=[WAS[w.was],'s'];else delete M[w.tag];n=1}
 else{var N={},k;for(k in M)if(M[k][1]==='s'||+k===d&&zu)N[k]=M[k];
  w.tage.forEach(function(t){var c=WAS[t.was];if(t.tag<d||t.tag>=d+VOR||t.tag===d&&(zu||wund&&lauf(c))||N[t.tag]&&N[t.tag][1]==='s'&&WEG.indexOf(c)<0)return;N[t.tag]=[c,w.ziel?'z':'p'];n++});if(!n&&w.tage.length)return melden(z,w,zu||'late');M=N}
 e=anlegen(z,w.id);if(!e)return melden(z,w,'full');if(e.x===d&&M[d])e.x=-1;
 if(M[d]&&lauf(M[d][0])&&e.u!==d&&!zu&&!wund)laufe(e,M[d][0],d);      // heute: läuft sofort
 schreibe(e,M,d);if(leer(e,d))delete z.hr.t[w.id];else if(e.u===d)punkt(e,d);aufraeumen(z);melden(z,w,'',n)}
// Hatz (hatzzug.js): Hunde, die bis zur Heimkehr einen Plantag haben oder heute schon gelaufen sind, bleiben daheim, auch im Abzug für den Kampf, und kosten nichts. null = keiner kann
function hatz(z,w,bis){if(nichts(z))return w;var d=tagVon(z),E=einsatz(z),fehlt={},n=0,H=w.hunde.filter(function(h){var id='h:'+h[0],x=fort(z,id);for(var i=d;i<=bis&&!x;i++)x=was(z,id,i,E)!=='.';if(x){fehlt[h[0]]=1;n++}return !x});
 if(!H.length)return null;if(n){var r={},k;for(k in w)r[k]=w[k];r.hunde=H;r.preis=Math.max(0,w.preis-n*((handlungen().hunde||{}).jeHund|0));
  try{var W=JSON.parse(w.snap);(W.zwinger||[]).forEach(function(h){if(fehlt[h.id])h.weg=true});r.snap=JSON.stringify(W)}catch(x){}w=r}
 return w}
// Verkauf und Parkfracht auf Wegen ohne eigene Abfrage (kern.js): 1 = der Befehl fällt aus, die Quittung geht an seine eigene Seite
var SPERRE={wfVerkauf:1,tierVerkauf:1,tierGeschenk:1,parkFracht:1};
function sperrt(z,art,w){var a=z.gla,x;if(nichts(z)||!a||!SPERRE[art]||!w)return 0;
 if(art==='parkFracht'){if(w.von!==0||!(w.tiere||[]).some(function(i){return fort(z,'t:'+i)})&&!(w.hunde||[]).some(function(i){return fort(z,'h:'+i)}))return 0;if(z.prk&&z.prk.fr)z.prk.fr.meld=(w.hunde||[]).length?'pack':'nobody';return 1}
 if(!fort(z,'t:'+w.id))return 0;
 if(art==='wfVerkauf'){if(a.wf){x=a.wf.tiere.filter(function(t){return t.id===w.id})[0];a.wf.log.push({tag:tagVon(z),vk:1,ok:0,grund:'away',name:x?x.name:'?'});if(a.wf.log.length>12)a.wf.log.shift()}}
 else if(z.thd&&Array.isArray(z.thd.log)){z.thd.log.push({tag:tagVon(z),was:art==='tierGeschenk'?'gs':'vk',ok:0,id:w.id,grund:'away'});if(z.thd.log.length>12)z.thd.log.shift();z.thd.n=(z.thd.n|0)+1}
 a.zaehler=(a.zaehler|0)+1;return 1}

// ── Ein Lauf: genau einmal ──
function eintrag(z,id,r){if(AUS||!z||!z.gla||z.hr&&z.hr.roh||!r||!ganz(r.tag,0,1e9))return 0;var o=eins(alle(z),id),d=tagVon(z),ai=ARTEN.indexOf(r.art),S,e,zeit,k;if(!o||ai<0)return 0;
 if(z.hr&&z.hr.tag<d)schritt(z);zeit=Math.max(0,Math.min(9999,Math.round((+r.zeit||0)*100)/100));k=typeof r.k==='string'?r.k.slice(0,24):ganz(r.k,0,1e9)?r.k:'';
 var key=hash([id,r.tag,ai,r.liga|0,k,r.platz|0,zeit,typeof r.q==='string'?r.q:''].join('|')).toString(36);if(z.hr&&z.hr.q.indexOf(key)>=0)return 0;
 e=anlegen(z,id);if(!e)return 0;S=z.hr;S.q.push(key);if(S.q.length>MAXQ)S.q.shift();
 var ab=r.tempo===0?EASY:r.tempo===1?ALLOUT:r.frische===EASY?EASY:ALLOUT,n=RW().lerne({rt:e.r[0],ra:e.r[1],rk:e.r[2]},r.sieg?'win':'race');
 e.r=[n.rt,n.ra,n.rk];e.f=Math.max(0,e.f-ab);e.kd=r.tag;if(r.pfote)e.g=Math.min(100,(e.g||0)+PFOTE);e.b.push([r.tag,ai,Math.max(1,Math.min(5,r.liga|0)),Math.max(0,Math.min(99,r.platz|0)),zeit,k]);if(e.b.length>RENNEN)e.b.shift();
 if(zeit>0&&(!e.bz[ai]||zeit<e.bz[ai]))e.bz[ai]=zeit;punkt(e,d);schlank(S);melden(z);z.gla.zaehler=(z.gla.zaehler|0)+1;return 1}
function best(e){var B={};ARTEN.forEach(function(a,i){if(e.bz[i])B[a]=e.bz[i]});return B}
function buch(z,id){var e=ein(z,id),d=tagVon(z),K=[],i;if(!e)return{rennen:[],best:{},kurve:[]};
 for(i=0;i<e.k.length;i+=8){var t=parseInt(e.k.substr(i,2),36);K.push([d-((d-t)%1296+1296)%1296,parseInt(e.k.substr(i+2,2),36),parseInt(e.k.substr(i+4,2),36),parseInt(e.k.substr(i+6,2),36)])}
 return{rennen:e.b.map(function(b){return{tag:b[0],art:ARTEN[b[1]],liga:b[2],platz:b[3],zeit:b[4],k:b[5]}}),best:best(e),kurve:K}}

// ── Prognose: gerechnet wie der Tageslauf, Tag für Tag ──
function prognose(z,id,tag,tage){var o=AUS?null:eins(alle(z),id);if(!o)return null;var d=tagVon(z),T=TT(),R=RW(),E=einsatz(z),n=Math.max(0,Math.min(60,(tag|0)-d)),P=null,e=ein(z,id)||LEER,f=e.f,r={rt:e.r[0],ra:e.r[1],rk:e.r[2]},
  g=lern(z,o).hp,pf=e.g||0,wund=o.t?o.t.wund|0:0,horn=T.horn(z),i,t,c;
 if(tage){P={};tage.forEach(function(x){if(x&&WAS[x.was])P[x.tag]=WAS[x.was]});for(i=0;i<VOR;i++){c=zeichen(e,d+i,1);if(c!=='.'&&(zeichen(e,d+i,2)==='s'&&WEG.indexOf(P[d+i]||'.')<0||!P[d+i]&&!i&&e.u===d))P[d+i]=c}}
 for(i=0;i<n;i++){t=d+i;c=P?P[t]||'.':was(z,id,t,E);
  if(!i){if(P&&RAD.indexOf(c)>=0&&e.u!==d&&e.kd!==d&&!haelt(z,o)){r=R.lerne(r,WORT[c]);f=Math.max(0,f-LAUF)}}      // heute ist der Morgen schon vorbei: nur ein neuer Befehl liefe noch
  else if(RAD.indexOf(c)>=0){if(wund<=t){r=R.lerne(r,WORT[c]);f=Math.max(0,f-LAUF)}}
  else if(c==='o'||c==='h')f=Math.max(0,f-REISE);
  else if(c==='c'){r=R.lerne(r,'race');f=Math.max(0,f-ALLOUT)}
  f=Math.min(100,f+NACHT);g=horn?100:Math.min(100,g+HEIL);pf=horn?0:Math.max(0,pf-HEIL)}
 g=Math.max(0,g-pf);return{hp:Math.min(f,g),frische:f,gesund:g,rt:r.rt,ra:r.ra,rk:r.rk,werte:R.werte({rasse:o.rasse,seed:o.seed,rt:r.rt,ra:r.ra,rk:r.rk})}}

// ── Auskunft, Meldung, Spielstand ──
function daten(z,id){if(AUS||!z||!z.gla)return null;var S=z.hr,P={},i;if(id)return kopie({tag:tagVon(z),plan:plan(z,id),buch:buch(z,id),frei:frei(z,id),fort:fort(z,id)});if(S&&S.t)for(i in S.t)if(S.t[i].p)P[i]=plan(z,i);return kopie({tag:tagVon(z),hunde:hunde(z),plan:P,meld:z.hrM?z.hrM.m:null})}
function kennung(z){return z.hrM?z.hrM.n+':'+tagVon(z)+':'+z.version:''}
function stand(S){return kopie(S.roh||Object.assign({format:STAND},S))}
function abdruck(S,f){f(hash(JSON.stringify(stand(S))))}
// Verhindert nie das Laden: Kaputtes fällt einzeln weg, eine neuere Fassung bleibt unangetastet liegen
function ausStand(d){if(!d||typeof d!=='object'||Array.isArray(d))return null;if(ganz(d.format,STAND+1,1e6))return{roh:kopie(d)};
 var S={tag:ganz(d.tag,-1,1e9)?d.tag:-1,t:{},q:[]},id,n=0,t0=function(v){return ganz(v,-1,1e9)?v:-1},t1=function(v){return ganz(v,0,1000)?v:1000};
 if(Array.isArray(d.q))S.q=d.q.filter(function(q){return txt(q,8)}).slice(-MAXQ);
 for(id in d.t||{}){var e=d.t[id],o,p;if(!/^[ht]:./.test(id)||id.length>48||!e||typeof e!=='object'||n>=MAXE)continue;p=e.p;
  o=S.t[id]={f:ganz(e.f,0,100)?e.f:100,r:Array.isArray(e.r)&&e.r.length===3?e.r.map(t1):[1000,1000,1000],p:null,u:t0(e.u),kd:t0(e.kd),x:t0(e.x),g:ganz(e.g,0,100)?e.g:0,b:[],bz:[0,0,0,0],k:'',ti:txt(e.ti,80)?e.ti:null,ma:txt(e.ma,40)?e.ma:null};n++;
  if(Array.isArray(p)&&p.length===3&&ganz(p[0],0,1e9)&&/^[.sdbwroch]{1,14}$/.test(p[1])&&/^[.spz]{1,14}$/.test(p[2])&&p[1].length===p[2].length)o.p=p.slice();
  if(Array.isArray(e.b))o.b=kopie(e.b.filter(function(b){return Array.isArray(b)&&b.length===6&&ganz(b[0],0,1e9)&&ganz(b[1],0,3)&&ganz(b[2],1,5)&&ganz(b[3],0,99)&&typeof b[4]==='number'&&b[4]>=0&&b[4]<=9999&&(b[5]===''||txt(b[5],24)||ganz(b[5],0,1e9))}).slice(-RENNEN));
  if(Array.isArray(e.bz))ARTEN.forEach(function(a,i){var v=e.bz[i];if(typeof v==='number'&&v>0&&v<=9999)o.bz[i]=v});
  if(typeof e.k==='string'&&/^([0-9a-z]{8}){0,30}$/.test(e.k))o.k=e.k}
 return S}

var A={AUS:AUS,VOR:VOR,ARTEN:BEFEHLE,SPERRE:SPERRE,ZAHLEN:{NACHT:NACHT,LAUF:LAUF,REISE:REISE,EASY:EASY,ALLOUT:ALLOUT,WUND:WUND},hunde:hunde,frei:frei,fort:fort,belegt:belegt,grund:grund,plan:plan,prognose:prognose,buch:buch,eintrag:eintrag,
 hatz:hatz,sperrt:sperrt,befehl:befehl,schritt:schritt,daten:daten,kennung:kennung,stand:stand,ausStand:ausStand,abdruck:abdruck};
if(NODE)module.exports=A;else root.AT3RENNSTALL=A;
})(typeof self!=='undefined'?self:this);
