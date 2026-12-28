// WAS DIE DATEI TUT: Der Tierstall für Tierturniere im Weltkern (Schritt TK8, TIERTURNIER_FAHRPLAN.md; self.AT3TIERSTALL): wer kann, Pläne, Trainingsschalter an und aus, Prognose, Buchung, Tod, Buch.
// Nur Rechnung, keine Oberfläche. Spielstand z.tks (entsteht mit dem ersten Plan oder Turnierkampf, höchstens 14 KB); ohne ihn wird nichts gerechnet und der Fingerabdruck der Welt bleibt gleich.
//
// Kennungen: h:<id> Hund aus dem Zwinger · t:<id> anderes gefangenes Tier · t:hahn:<id> Hahn aus dem Hof.
// Schnittstelle (fest, siehe Fahrplan):
//  tiere(z) → [{id, name, sorte, klasse, rasse, seed, kg, stufe, gelernt, hp, titel, art}]; stufe mit Gelerntem, gelernt in Prozent, art = Feld sorte für tierring.js. Startmeute und Hähne eingeschlossen
//  frei(z, id) → {ok:1} | {ok:0, grund:'hurt'|'away'|'busy'|'unfit', bis:tag}: hurt unter 90 % · away unterwegs, Hatz, Fuhre · busy heute schon gekämpft, in der Sandgrube, Fighting Pit oder im Joch · unfit gibt es nicht
//  fort(z, id) → 1 = heute im Plan auf Ruhe, unterwegs, im Ring oder auf der Heimreise. Fragt tiertraining.js
//  dran(z, id) → fort oder als geplantes Tier heute schon in der Sandgrube. Fragen Fighting Pit, Fuhre und Verkauf; die Hatz fragt hatz(z, w, bisTag) für alle Tage bis zur Heimkehr
//  plan(z, id) → die nächsten 14 Tage [{tag, was:'spar'|'rest'|'road'|'fight'|'home', von:'spieler'|'plan'|'ziel'}], leere Tage fehlen
//  prognose(z, id, tag, tage) → {hp, stufe, partner} am Morgen von tag; tage = Plan zum Ausprobieren wie bei tkPlan, sonst der gespeicherte. Ändert nichts
//  buche(z, id, q, {sieg:1|0|-1, hp, tot, lern, gegner, runde, tuch, hahn, kills}) → 1 genau einmal je q und Tier, sonst 0. hahn, kills = a.hahn und a.kills aus dem Ring (TK6): dann bucht der Hahnenhof (huErgebnis, Preis 0)
//  buch(z, id) → {kaempfe:[höchstens 12 {tag, gegner, runde, sieg, hp, tuch}], kurve:[höchstens 30 [tag, hp, gelernt]], rivalen:{id:[Siege, Niederlagen]}, tot:tag|null}
//  TK14, Titel: Der Titel (Feld ti) bleibt am Namen. Zum Titel merkt sich der Eintrag Name und Art (nm), denn ein verkauftes oder totes Tier steht in keiner Liste mehr. Ein Champion, der verkauft wird oder
//  dessen Buch nach 30 Tagen schließt, bleibt als eine Zeile in z.tks.ehre [id, name, art, titel, tag, 's' verkauft | 'x' tot] (höchstens 8). daten(z).ehre = alle Champions, die fort sind;
//  daten(z, id) dazu wer {Kennung:{name, besitzer}} für bekannte Gegner (tierfeld.js), tier {name, sorte, titel, da, tot, fort …} und vor [[tag, hp]] = Prognose der Plantage (geschätzt, die Oberfläche zeichnet sie gestrichelt).
// Befehle: tkTag {q, id, tag, was 'spar'|'rest'|''} Tag des Spielers · tkPlan {q, id, tage:[{tag, was}]} ersetzt den Plan, Tage des Spielers bleiben, außer Reise und Kampf fallen darauf · tkFrei {q, id} Plan weg.
//  Quittung in daten(z).meld {n, q, ok, grund: '' | gone | late (nicht in den nächsten 14 Tagen) | busy | away | full | off, zahl}. Meldung at3:tierstall, Frage kern.tierstall(id)
//
// Geübt wird mit tiertraining.js über den Befehl btFrei: am Tag spar an, an jedem anderen Plantag aus, an Tagen ohne Plan wie vorher. e.alt = Schalter vor dem Plan. Stellt der Spieler während des Plans selbst um,
// gilt seine Stellung als neue alte. Ist der Plan zu Ende, abgebrochen oder ausgeschaltet, steht der Schalter wieder auf e.alt.
// Unterwegs ist ein Tier auch, wenn es im laufenden Turnier steht (z.tkt.ids mit z.tkt.st, TK10). Übungs- und Ruhetage aus AT3EINSATZ.liste (MA6) gelten wie eigene, eigene gehen vor.
// Gemessen (300 echte Übungskämpfe je Art, 27.12.2026): NACH = Gesundheit danach in Zehnteln der Kämpfe, VORTEIL = Gewicht eines Stufenunterschieds. Zahlen sind Vorschläge (Regel 11).
// Kosten: einmal je Spieltag höchstens MAXE Einträge, jede Abfrage ein Blick in einen Eintrag, prognose unter 1 ms im vollen Beastrium. Nichts wächst mit der Welt.
// Notausschalter ?tk8=0, ?tk=0: Pläne enden, Schalter zurück, Buch bleibt liegen.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';
var AUS=/[?&]tk8?=0(?![0-9])/.test(Q),TAG=12000,STAND=1,VOR=14,MAXE=16,KAEMPFE=12,KURVE=30,RIVALEN=8,MAXQ=64,MAXB=13000,TOTTAGE=30,EHRE=8,BEREIT=90,HEIL=15,WEGHEIL=5,WASSER=8,PLATZ=9;
var WAS={spar:'s',rest:'r',road:'o',fight:'f',home:'h'},WORT={s:'spar',r:'rest',o:'road',f:'fight',h:'home'},VON={s:'spieler',p:'plan',z:'ziel'},FORT='rofh',TEIL={train:'s',rest:'r',road:'o',fight:'f',home:'h'};
var NACH={hund:[[65,74,80,86,90,94,96,98,100,100],[50,50,52,54,55,57,57,58,59,60]],katze:[[64,70,76,80,83,87,89,91,94,97],[51,53,54,56,57,57,58,59,59,60]],baer:[[64,72,77,80,84,86,89,93,95,98],[50,52,55,56,57,57,58,59,59,60]],
 rind:[[93,96,97,98,98,98,99,99,99,100],[91,93,94,95,95,96,96,97,97,98]],hahn:[[61,64,67,70,73,76,79,83,88,95],[57,58,58,59,59,59,60,60,61,64]]};
var VORTEIL={hund:.8,katze:.05,baer:.15,rind:.25,hahn:.1};
var GEH={};
function mod(g,f){if(root[g])return root[g];if(NODE)return require('./'+f);if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function TT(){return mod('AT3TIERTRAINING','tiertraining.js')}
function HOF(){return mod('AT3HAHNHOF','hahn/hahnhof.js')}
function ALB(){return mod('AT3TIERALBUM','tieralbum.js')}
var DAT=null;
function handlungen(){if(DAT)return DAT;if(NODE)return DAT=require('./daten/handlungen.json');var x=new XMLHttpRequest();x.open('GET','daten/handlungen.json'+Q,false);x.send();return DAT=JSON.parse(x.responseText)}
function eigen(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&!!s&&s.length<=n}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function tagVon(z){return Math.floor((z.tick|0)/TAG)}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function hash(s){var h=2166136261,i;for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function zwei(n){return('0'+Math.max(0,Math.min(1295,n)).toString(36)).slice(-2)}

// ── Die Tiere: Liste aus tiertraining.js, dazu die Startmeute, solange der Spielstand noch keinen Zwinger hat ──
function schluessel(o){return(o.h?'t:hahn:':o.e?'h:':'t:')+o.id}
function roh(id){return id.slice(0,7)==='t:hahn:'?id.slice(7):id.slice(2)}
function start(z){if(!z.gla||z.dwi&&Array.isArray(z.dwi.zw))return[];var S=(handlungen().hunde||{}).spiel,seed=z.wg?z.wg.seed>>>0:z.seed>>>0;      // wie zwinger() in dealwithit.js
 return(S&&S.start||[]).slice(0,6).map(function(d,i){return[d.id,d.name,mix((seed>>>0)^mix(Math.imul(i+1,0x9e3779b1)^0x6d0c))||1,d.stufe|0,0,0]})}
function alle(z){var T=TT();if(!z||!z.gla||!T)return[];var L=T._alle(z),S=start(z);if(S.length)L=L.concat(T._alle({gla:{},dwi:{zw:S}}));L.forEach(function(o){o.k=schluessel(o)});return L}
function eins(L,id){for(var i=0;i<L.length;i++)if(L[i].k===id)return L[i];return null}
// Die Startmeute wird erst beim ersten Plan oder Kampf eines ihrer Hunde fest in den Spielstand geschrieben (wie hundfang.js beim ersten Fang)
function festhalten(z,o){if(!o.e||z.dwi&&Array.isArray(z.dwi.zw))return;var S=start(z);if(!z.dwi){var DW=mod('AT3DWI','dealwithit.js');z.dwi=DW&&DW.neu?DW.neu():{format:1,o:{},log:[],n:0}}z.dwi.zw=S}
function bt(z){var S=z.gla&&z.gla.bt;return S&&!S.roh?S:null}
function lern(z,o){var S=bt(z);return S&&eigen(S.t,o.id)?S.t[o.id]:{an:0,hp:100,rest:1000,tag:-1}}
function hpVon(z,o){var h=lern(z,o).hp;return o.h?Math.min(h,o.h.gesund):h}
function restVon(z,o){return o.h?o.h.rest:lern(z,o).rest}
function stufeVon(z,o){return TT().stufe({stufe:o.stufe,rest:restVon(z,o)})}
function tiere(z){if(AUS)return[];var T=TT();return alle(z).map(function(o){var e=ein(z,o.k);return{id:o.k,name:o.name,sorte:o.srt,klasse:o.klasse,rasse:o.rasse,seed:o.seed,kg:o.h?o.h.kg:T._kilo(o.srt,o.rasse,o.seed),
 stufe:Math.round(stufeVon(z,o)*100)/100,gelernt:Math.round((1000-restVon(z,o))/10),hp:hpVon(z,o),titel:e&&e.ti||null,art:o.sorte}})}

// ── Stand ── z.tks = {tag, t:{Kennung:Eintrag}, q:[gebuchte Kämpfe als Prüfzahl], erben:{} (tierfeld.js)}
// Eintrag: p [erster Tag, Zeichen je Tag, Herkunft je Tag] | null · alt, soll = Trainingsschalter vor dem Plan und wie er jetzt stehen soll · j 1 = für den Plan aus dem Joch · kd letzter Tag im Ring · w mit der Meute fort bis Tag
//  b Kämpfe [tag, gegner, runde, sieg, hp, tuch] · k Kurve, je Tag sechs Zeichen (Tag, Gesundheit, Gelerntes zur Basis 36) · r Rivalen · ti Titel (TK14) · x Todestag
function neu(z){return{tag:tagVon(z)-1,t:{},q:[]}}
function ein(z,id){var S=z&&z.tks;return S&&S.t&&eigen(S.t,id)?S.t[id]:null}
function anlegen(z,id){var S=z.tks||(z.tks=neu(z)),k;if(!S.t){S.t={};S.q=S.q||[];S.tag=S.tag==null?tagVon(z)-1:S.tag}if(eigen(S.t,id))return S.t[id];
 var L=Object.keys(S.t);if(L.length>=MAXE){L=L.filter(function(i){return !S.t[i].p&&S.t[i].alt==null&&!S.t[i].ti}).sort(function(a,b){var A=S.t[a],B=S.t[b];return(B.x!=null)-(A.x!=null)||A.kd-B.kd||(a<b?-1:1)});if(!L.length)return null;delete S.t[L[0]]}
 k=S.t[id]={p:null,alt:null,soll:null,j:0,kd:-1,w:-1,b:[],k:'',r:{},ti:null,x:null};return k}
function leer(e){return !e.p&&e.alt==null&&!e.b.length&&!e.ti&&e.x==null}
function aufraeumen(z){var S=z.tks;if(S&&S.t&&!Object.keys(S.t).length&&!S.q.length&&!(S.erben&&Object.keys(S.erben).length)&&!(S.ehre&&S.ehre.length))z.tks=null}
// ── TK14: Titel bleibt am Namen ──
function merke(e,o){if(e&&e.ti&&o&&!e.nm)e.nm=[String(o.name||'').slice(0,40)||'?',String(o.srt||'').slice(0,12)||'?']}
function nameAus(z,id){var L=z.tkt&&!z.tkt.roh&&z.tkt.letzt&&z.tkt.letzt.tiere||[];for(var i=0;i<L.length;i++)if(L[i]&&L[i].id===id&&txt(L[i].name,40))return[L[i].name,String(L[i].sorte||'?').slice(0,12)];return null}
function ehren(z,id,e,wie,tag){var n=e.nm||nameAus(z,id),S=z.tks;if(!e.ti||!n)return;S.ehre=(S.ehre||[]).filter(function(r){return r[0]!==id});S.ehre.push([id,n[0],n[1],e.ti,Math.max(0,tag),wie]);if(S.ehre.length>EHRE)S.ehre.shift()}
function werVon(b){var F=mod('AT3TIERFELD','tierfeld.js'),W={},L=Object.keys(b.rivalen).concat(b.kaempfe.map(function(k){return k.gegner}));if(!F||!F.wer)return W;      // bekannte fremde Tiere: Name und Besitzer zur Kennung
 L.forEach(function(g){if(!g||W[g]||g==='men')return;var x=null;try{x=F.wer(g)}catch(e){}if(x&&x.name)W[g]={name:String(x.name),besitzer:String(x.besitzer||'')}});return W}
function ehre(z){var S=z.tks,R=[],da={},id;if(!S||S.roh||!S.t)return R;(S.ehre||[]).forEach(function(r){R.push({id:r[0],name:r[1],sorte:r[2],titel:r[3],tag:r[4],wie:r[5],buch:0})});
 var L=null;for(id in S.t){var e=S.t[id];if(!e.ti)continue;if(e.x==null){L=L||alle(z);if(eins(L,id))continue}var n=e.nm||nameAus(z,id);if(n)R.push({id:id,name:n[0],sorte:n[1],titel:e.ti,tag:e.x!=null?e.x:tagVon(z),wie:e.x!=null?'x':'s',buch:1})}
 return R.sort(function(a,b){return b.tag-a.tag||(a.id<b.id?-1:1)})}

// ── Plan ──
function zeichen(e,d,nr){var p=e&&e.p,i=p?d-p[0]:-1;return p&&i>=0&&i<p[1].length?p[nr].charAt(i):'.'}
function einsatz(z){var E=root.AT3EINSATZ,L=null;if(!E||!E.liste)return[];try{L=E.liste(z)}catch(x){}return Array.isArray(L)?L:[]}
function ausEinsatz(E,id,d){for(var i=0;i<E.length;i++){var x=E[i];if(!x||!Array.isArray(x.ids)||x.ids.indexOf(id)<0)continue;var T=x.teile||x.plan&&x.plan.teile||[];
  for(var j=0;j<T.length;j++)if(T[j].von<=d&&d<=T[j].bis&&TEIL[T[j].art])return[TEIL[T[j].art],x.ziel?'z':'p']}return null}
function was(z,id,d,E){var c=zeichen(ein(z,id),d,1),x;if(c!=='.')return c;x=ausEinsatz(E||einsatz(z),id,d);return x?x[0]:'.'}
function voraus(z,id,d,E){for(var i=0;i<VOR;i++)if(was(z,id,d+i,E)!=='.')return true;return false}
function plan(z,id){var d=tagVon(z),E=einsatz(z),e=ein(z,id),R=[];if(AUS)return R;for(var i=0;i<VOR;i++){var c=zeichen(e,d+i,1),v=zeichen(e,d+i,2),x=c==='.'?ausEinsatz(E,id,d+i):null;if(x){c=x[0];v=x[1]}if(c!=='.')R.push({tag:d+i,was:WORT[c],von:VON[v]||'plan'})}return R}
// Plan neu schreiben: M = {tag: [Zeichen, Herkunft]}; Vergangenes fällt weg
function schreibe(e,M,d){var a='',b='';for(var i=0;i<VOR;i++){var x=M[d+i];a+=x?x[0]:'.';b+=x?x[1]:'.'}var n=a.replace(/\.+$/,'').length;e.p=n?[d,a.slice(0,n),b.slice(0,n)]:null}
function lies(e,d){var M={};for(var i=0;i<VOR;i++){var c=zeichen(e,d+i,1);if(c!=='.')M[d+i]=[c,zeichen(e,d+i,2)]}return M}

// ── Wer ist fort? ──
function turnier(z,id){var t=z.tkt;return !!(t&&!t.roh&&Array.isArray(t.ids)&&t.ids.indexOf(id)>=0&&['hin','da','nacht','heim'].indexOf(t.st)>=0)}
function fort(z,id){if(AUS||!z||!z.tks&&!z.tkt&&!root.AT3EINSATZ)return 0;if(turnier(z,id))return 1;var d=tagVon(z),e=ein(z,id);if(e&&(e.kd===d||e.w>=d))return 1;return FORT.indexOf(was(z,id,d))>=0?1:0}
function dran(z,id){if(fort(z,id))return 1;var e=!AUS&&ein(z,id),S=e&&e.p&&bt(z),r=roh(id);if(!S)return 0;return eigen(S.t,r)&&S.t[r].tag>=tagVon(z)||paarLaeuft(z,S,r)?1:0}
function paarLaeuft(z,S,r){return S.p.some(function(p){return !p.e&&!p.x&&(p.a===r||p.b===r)&&z.tick>=p.von})}
// Heilung über Nacht (fragt tiertraining.js, r = Kennung ohne Vorsatz): unterwegs nur WEGHEIL. d = der Tag vor der Nacht
function heilt(z,r,d){var id=['h:','t:','t:hahn:'].map(function(v){return v+r}).filter(function(i){return ein(z,i)||turnier(z,i)})[0],e=ein(z,id);return !AUS&&(e&&zeichen(e,d,1)==='o'||z.tkt&&turnier(z,id)&&(z.tkt.st==='hin'||z.tkt.st==='heim'))?WEGHEIL:HEIL}
function inGrube(z,r){var v=z.pbt&&z.pbt.kg&&z.pbt.kg.v;for(var a in v||{})if(v[a]&&v[a].tk&&v[a].ti&&String(v[a].ti).split(',').indexOf(r)>=0)return true;return false}
function frei(z,id){return freiVon(z,AUS?null:eins(alle(z),id))}
function freiVon(z,o){var d=tagVon(z),nein=function(g,b){return{ok:0,grund:g,bis:Math.max(d+1,b)}};if(!o)return nein('unfit',d+1);var id=o.k,e=ein(z,id),x,T=lern(z,o),S=bt(z),hz;
 if(turnier(z,id))return nein('away',z.tkt.heim>0?Math.ceil(z.tkt.heim/TAG):d+1);if(e&&e.w>=d)return nein('away',e.w+1);
 hz=o.e&&z.gla.hz&&z.gla.hz.zug;if(hz)for(var i=0;i<hz.length;i++)if((hz[i].hunde||[]).some(function(h){return h[0]===o.id}))return nein('away',Math.floor((hz[i].zu===2?hz[i].heim:hz[i].an+hz[i].t)/TAG)+1);
 if(o.srt==='rind'){x=z.ost&&z.ost.t&&z.ost.t[o.id];if(x&&x.k>0)return nein('away',d+1);if(o.t.joch>0)return nein('busy',d+1)}
 if(T.tag>=d||T.pit===d||e&&e.kd===d||inGrube(z,o.id)||S&&paarLaeuft(z,S,o.id))return nein('busy',d+1);
 if(o.t&&(o.t.wund|0)>d)return nein('hurt',o.t.wund|0);var hp=hpVon(z,o);if(hp<BEREIT)return nein('hurt',d+Math.ceil((BEREIT-hp)/HEIL));return{ok:1}}

// ── Trainingsschalter (Befehl btFrei) ── die Quittung der Trainingsseite bleibt, wie sie war
function schalte(z,o,an){var a=z.gla,m=a.btM;if(lern(z,o).an===an)return;TT().befehl(z,'btFrei',{q:'tk8',id:o.id,an:an});if(m)a.btM=m;else delete a.btM}
function zurueck(z,id,e){var S=bt(z),r=roh(id);if(e.alt==null)return;if(S&&eigen(S.t,r)){if(e.soll!=null&&S.t[r].an!==e.soll)e.alt=S.t[r].an;if(S.t[r].an!==e.alt){S.t[r].an=e.alt;S.n++;z.gla.zaehler=(z.gla.zaehler|0)+1}}e.alt=e.soll=null}      // auch auf Reise zwischen Parks, wo btFrei das Tier nicht findet
function joch(e,o,los){if(!o||!o.t||o.srt!=='rind')return;if(los){if(o.t.joch!==-1){o.t.joch=-1;delete o.t.jh;e.j=1}}else if(e.j){if(o.t.joch===-1)delete o.t.joch;e.j=0}}
function stelle(z,e,o,d,E){var ist=lern(z,o).an,c=was(z,o.k,d,E),hat=voraus(z,o.k,d,E);if(e.soll!=null&&ist!==e.soll)e.alt=ist;
 if(!hat){if(e.alt!=null){schalte(z,o,e.alt);if(lern(z,o).an===e.alt||!bt(z))e.alt=null}e.soll=null;joch(e,o,0);return}
 if(e.alt==null)e.alt=ist;schalte(z,o,c==='s'?1:c==='.'?e.alt:0);e.soll=lern(z,o).an;joch(e,o,c!=='.')}

// ── Einmal je Spieltag (kern.js, nach dem Training, das zuvor heilt) ──
function schritt(z){var S=z.tks,E,L,d=tagVon(z);if(!z.gla||S&&S.roh)return;if(AUS){if(S&&S.t)aus(z);return}
 if(S&&S.t&&S.tag>=d)return;E=einsatz(z);if(!S&&!E.length)return;L=alle(z);
 E.forEach(function(x){(x&&x.ids||[]).forEach(function(id){if(!ein(z,id)&&eins(L,id)&&voraus(z,id,d,E))anlegen(z,id)})});S=z.tks;if(!S||!S.t)return;S.tag=d;
 var D=TT().lebt(z);Object.keys(S.t).forEach(function(id){var e=S.t[id],o=eins(L,id);merke(e,o);if(e.x!=null){if(d-e.x>TOTTAGE){ehren(z,id,e,'x',e.x);delete S.t[id]}return}
  if(!o){if(!D['$'+roh(id)]){ehren(z,id,e,'s',d-1);delete S.t[id]}else{e.p=null;zurueck(z,id,e)}return}
  var M=lies(e,d),f=freiVon(z,o);if(M[d]&&f.grund==='away'&&!turnier(z,id))delete M[d];      // mit der Meute oder einer Fuhre fort: dieser Plantag fällt aus
  schreibe(e,M,d);stelle(z,e,o,d,E);if(leer(e)){delete S.t[id];return}
  e.k=(e.k+zwei(d%1296)+zwei(hpVon(z,o))+zwei(Math.round((1000-restVon(z,o))/10))).slice(-6*KURVE)});
 schlank(S);melden(z);aufraeumen(z)}
function aus(z){var S=z.tks,L=null;Object.keys(S.t).forEach(function(id){var e=S.t[id];if(e.p||e.alt!=null||e.j){e.p=null;zurueck(z,id,e);if(e.j){L=L||alle(z);joch(e,eins(L,id),0)}}if(leer(e))delete S.t[id]});aufraeumen(z)}
// Höchstens MAXB Zeichen: zuerst gehen die ältesten Kämpfe der längsten Bücher
function schlank(S){var n=0;while(JSON.stringify(S.t).length+(S.ehre?JSON.stringify(S.ehre).length:0)>MAXB&&n++<400){var g=null;for(var id in S.t)if(S.t[id].b.length>1&&(!g||S.t[id].b.length>g.b.length))g=S.t[id];if(!g)break;g.b.shift()}}

// ── Befehle ──
var ARTEN={tkTag:function(w){return !!w&&txt(w.q,40)&&txt(w.id,48)&&ganz(w.tag,0,1e6)&&['spar','rest',''].indexOf(w.was)>=0},
 tkPlan:function(w){return !!w&&txt(w.q,40)&&txt(w.id,48)&&Array.isArray(w.tage)&&w.tage.length<=30&&w.tage.every(function(t){return !!t&&ganz(t.tag,0,1e6)&&typeof t.was==='string'&&eigen(WAS,t.was)})},
 tkFrei:function(w){return !!w&&txt(w.q,40)&&txt(w.id,48)}};
function melden(z,w,grund,zahl){var M=z.tksM||(z.tksM={n:0,m:null});M.n++;if(w)M.m={n:M.n,q:w.q,ok:grund?0:1,grund:grund||'',zahl:zahl|0}}
function befehl(z,art,w){if(!z.gla||!z.gla.platz)return;var d=tagVon(z),L,o,e,M,f,n=0;if(AUS||z.tks&&z.tks.roh)return melden(z,w,'off');
 L=alle(z);o=eins(L,w.id);if(!o)return melden(z,w,'gone');
 if(art==='tkFrei'){e=ein(z,w.id);if(e&&(e.kd===d||e.w>=d)||turnier(z,w.id))return melden(z,w,'away');if(e){n=e.p?e.p[1].replace(/\./g,'').length:0;e.p=null;stelle(z,e,o,d,einsatz(z));if(leer(e))delete z.tks.t[w.id];aufraeumen(z)}return melden(z,w,'',n)}
 f=freiVon(z,o);var zu=f.grund==='away'?'away':f.grund==='busy'&&!(o.t&&o.t.joch>0)?'busy':'';e=ein(z,w.id);M=lies(e,d);
 if(art==='tkTag'){if(w.tag<d||w.tag>=d+VOR)return melden(z,w,'late');if(M[w.tag]&&'ofh'.indexOf(M[w.tag][0])>=0)return melden(z,w,'away');if(w.tag===d&&zu)return melden(z,w,zu);
  if(w.was)M[w.tag]=[WAS[w.was],'s'];else delete M[w.tag];n=1}
 else{var N={};for(var k in M)if(M[k][1]==='s'||+k===d&&zu)N[k]=M[k];w.tage.forEach(function(t){var c=WAS[t.was];if(t.tag<d||t.tag>=d+VOR||t.tag===d&&zu||N[t.tag]&&N[t.tag][1]==='s'&&'ofh'.indexOf(c)<0)return;N[t.tag]=[c,'p'];n++});if(!n&&w.tage.length)return melden(z,w,zu||'late');M=N}
 festhalten(z,o);e=anlegen(z,w.id);if(!e)return melden(z,w,'full');schreibe(e,M,d);stelle(z,e,o,d,einsatz(z));if(leer(e))delete z.tks.t[w.id];aufraeumen(z);melden(z,w,'',n)}
// Hatz (hatzzug.js): Hunde, die bis zur Heimkehr etwas anderes vorhaben, bleiben daheim, auch im Abzug für den Kampf, und kosten nichts. null = keiner kann. Wer mitläuft, hat bis dahin nichts anderes vor
function hatz(z,w,bis){if(AUS||!z.tks&&!z.tkt&&!root.AT3EINSATZ)return w;var d=tagVon(z),E=einsatz(z),fehlt={},n=0,H=w.hunde.filter(function(h){var id='h:'+h[0],x=dran(z,id);for(var i=d;i<=bis&&!x;i++)x=FORT.indexOf(was(z,id,i,E))>=0;if(x){fehlt[h[0]]=1;n++}return !x});
 if(!H.length)return null;if(n){var r={},k;for(k in w)r[k]=w[k];r.hunde=H;r.preis=Math.max(0,w.preis-n*((handlungen().hunde||{}).jeHund|0));
  try{var W=JSON.parse(w.snap);(W.zwinger||[]).forEach(function(h){if(fehlt[h.id])h.weg=true});r.snap=JSON.stringify(W)}catch(x){}w=r}
 return w}
function mit(z,H,bis){H.forEach(function(h){var e=ein(z,'h:'+h[0]);if(e)e.w=bis})}
// Verkauf und Parkfracht auf Wegen ohne eigene Abfrage (kern.js): 1 = der Befehl fällt aus, die Quittung geht an seine eigene Seite
var SPERRE={wfVerkauf:1,huVerkauf:1,huSchlacht:1,parkFracht:1};
function sperrt(z,art,w){var a=z.gla,x;if(AUS||!a||!SPERRE[art])return 0;
 if(art==='parkFracht'){if(w.von!==0||!(w.tiere||[]).some(function(i){return dran(z,'t:'+i)})&&!(w.hunde||[]).some(function(i){return dran(z,'h:'+i)}))return 0;if(z.prk&&z.prk.fr)z.prk.fr.meld=(w.hunde||[]).length?'pack':'nobody';return 1}
 if(!dran(z,(art==='wfVerkauf'?'t:':'t:hahn:')+w.id))return 0;
 if(art==='wfVerkauf'&&a.wf){x=a.wf.tiere.filter(function(t){return t.id===w.id})[0];a.wf.log.push({tag:tagVon(z),vk:1,ok:0,grund:'away',name:x?x.name:'?'});if(a.wf.log.length>12)a.wf.log.shift()}
 else a.huM={z:(a.huM?a.huM.z:0)+1,m:{tick:z.tick,q:w.q,art:art,ok:0,grund:'away'}};a.zaehler=(a.zaehler|0)+1;return 1}

// ── Buchen ──
function buche(z,id,q,r){if(AUS||!z||!z.gla||z.tks&&z.tks.roh||!txt(q,80)||!r)return 0;var o=eins(alle(z),id),d=tagVon(z),k=hash(id+'|'+q).toString(36),S,e,hp;if(!o||z.tks&&z.tks.q&&z.tks.q.indexOf(k)>=0)return 0;
 festhalten(z,o);e=anlegen(z,id)||{p:null,alt:null,soll:null,j:0,kd:-1,w:-1,b:[],k:'',r:{},ti:null,x:null};S=z.tks;S.q.push(k);if(S.q.length>MAXQ)S.q.shift();merke(e,o);
 hp=Math.max(0,Math.min(100,Math.round(+r.hp||0)));var s=r.sieg===-1?-1:r.sieg?1:0,g=typeof r.gegner==='string'?r.gegner.slice(0,24):'';
 if(o.h&&r.hahn&&z.gla.hu){var w={q:'tk'+k,k:'tk'+k,sieg:s===1?1:0,preis:0,tag:d,haehne:[{id:o.id,hahn:r.hahn,kills:Math.max(0,Math.min(99,r.kills|0))}]};if(HOF()&&HOF().ARTEN.huErgebnis(w))HOF().befehl(z,'huErgebnis',w)}
 if(r.tot)sterben(z,o);else TT().turnier(z,o.id,{sieg:s,hp:o.h&&r.hahn?null:hp,lern:r.hahn?null:r.lern,wasser:WASSER});
 e.kd=d;e.b.push([d,g,r.runde|0,s,r.tot?0:hp,r.tuch|0]);if(e.b.length>KAEMPFE)e.b.shift();
 if(g){var R=e.r[g]||(e.r[g]=[0,0]);if(s===1)R[0]++;else if(!s)R[1]++;var N=Object.keys(e.r);if(N.length>RIVALEN){N.sort(function(a,b){return a===g?1:b===g?-1:e.r[a][0]+e.r[a][1]-e.r[b][0]-e.r[b][1]});delete e.r[N[0]]}}
 if(r.tot){e.x=d;e.p=null;e.alt=e.soll=null}schlank(S);melden(z);z.gla.zaehler=(z.gla.zaehler|0)+1;return 1}
function sterben(z,o){var L=o.h?z.gla.hu&&z.gla.hu.r:o.e?z.dwi.zw:z.gla.wf.tiere,i;for(i=0;i<(L||[]).length;i++)if((o.e?L[i][0]:L[i].id)===o.id){var t=L.splice(i,1)[0];if(o.h){z.gla.hu.n=(z.gla.hu.n|0)+1;z.gla.hu.tot.push({name:o.name,rasse:o.rasse,tag:tagVon(z),ursache:'Beast tournament',toeter:''})}
  if(z.ost&&z.ost.t&&!o.e)delete z.ost.t[o.id];if(ALB())ALB().fort(z,o.h?{klasse:'hahn',rasse:o.rasse}:t,1);return}}
function buch(z,id){var e=ein(z,id),d=tagVon(z),K=[],i;if(!e)return{kaempfe:[],kurve:[],rivalen:{},tot:null};
 for(i=0;i<e.k.length;i+=6){var t=parseInt(e.k.substr(i,2),36);K.push([d-((d-t)%1296+1296)%1296,parseInt(e.k.substr(i+2,2),36),parseInt(e.k.substr(i+4,2),36)])}
 return{kaempfe:e.b.map(function(b){return{tag:b[0],gegner:b[1],runde:b[2],sieg:b[3],hp:b[4],tuch:b[5]}}),kurve:K,rivalen:kopie(e.r),tot:e.x}}

// ── Prognose: Verteilung der Gesundheit jedes Tiers derselben Art, Tag für Tag, mit der Aussicht auf einen Partner ──
// Mit k bereiten Partnern bleibt bei ungerader Zahl aller Bereiten eins übrig. hp = Median, das trifft am häufigsten
function prognose(z,id,tag,tage){var L=AUS?[]:alle(z),o=eins(L,id);if(!o)return null;var d=tagVon(z),T=TT(),E=einsatz(z),n=Math.max(0,Math.min(60,(tag|0)-d)),neuP=null,S=bt(z),durch=!!S&&S.pt>=d,summe=0,mal=0,horn=T.horn(z)&&o.srt==='hund';
 if(tage){neuP={};tage.forEach(function(t){if(t&&WAS[t.was])neuP[t.tag]=WAS[t.was]})}
 var G=L.filter(function(x){return x.srt===o.srt&&T.KANN[x.srt]}).map(function(x){var h=new Float64Array(101),e=ein(z,x.k),u=x.srt==='rind'&&z.ost&&z.ost.t&&z.ost.t[x.id];h[hpVon(z,x)]=1;
  return{x:x,ich:x.k===id,h:h,an:e&&e.alt!=null?e.alt:lern(z,x).an,kg:x.h?x.h.kg:T._kilo(x.srt,x.rasse,x.seed),rest:restVon(z,x),nie:u&&(u.o===1||u.k>0)||x.t&&(x.t.wund|0)>d+n}});
 if(!G.length)return{hp:hpVon(z,o),stufe:Math.round(stufeVon(z,o)*100)/100,partner:0};
 for(var i=0;i<n;i++){var t=d+i,B=G.map(function(g){g.c=g.ich&&neuP?neuP[t]||'.':was(z,g.x.k,t,E);var q=0,k;g.s=T.stufe({stufe:g.x.stufe,rest:g.rest});if(g.nie||!(g.c==='s'||g.c==='.'&&g.an))return 0;for(k=BEREIT;k<=100;k++)q+=g.h[k];return q}),alleB=B.reduce(function(a,b){return a+b},0);
  G.forEach(function(g,j){var p=0,st=0,sg=0;if(!i&&durch){var pr=S.p.some(function(q){return !q.e&&!q.x&&(q.a===g.x.id||q.b===g.x.id)});g.f=pr?1:0;g.w=.5;return}
   if(!B[j]&&!g.ich){g.f=0;g.w=.5;return}var V=[1];G.forEach(function(q,m){if(m===j||!B[m]||Math.min(q.kg,g.kg)<.4*Math.max(q.kg,g.kg))return;st+=B[m]*q.s;sg+=B[m];var N=new Array(V.length+1).fill(0);for(var a=0;a<V.length;a++){N[a]+=V[a]*(1-B[m]);N[a+1]+=V[a]*B[m]}V=N});
   for(var k=1;k<V.length;k++)p+=V[k]*(k%2?1:k/(k+1));if(alleB>2*PLATZ)p*=2*PLATZ/alleB;g.f=p;g.w=1/(1+Math.exp(-VORTEIL[g.x.srt]*(g.s-(sg?st/sg:g.s))));
   if(g.ich&&(g.c==='s'||g.c==='.'&&g.an)){summe+=g.nie?0:p;mal++}});
  G.forEach(function(g,j){var h=new Float64Array(101),heil=horn?100:g.c==='o'?WEGHEIL:HEIL,Z=NACH[g.x.srt],kampf=0,k,m,y,v;
   for(k=0;k<=100;k++)if(v=g.h[k]){y=(B[j]||!i&&durch&&g.f)&&k>=BEREIT?g.f:0;h[Math.min(100,k+heil)]+=v*(1-y);if(y){kampf+=v*y;for(m=0;m<10;m++){h[Math.min(100,Math.round(Z[0][m]*k/100)+heil)]+=v*y*g.w/10;h[Math.min(100,Math.round(Z[1][m]*k/100)+heil)]+=v*y*(1-g.w)/10}}}
   g.h=h;g.rest*=1-kampf*(1-g.w*T.offenNach(g.x.srt,true)-(1-g.w)*T.offenNach(g.x.srt,false))})}
 var g=G.filter(function(g){return g.ich})[0],q=0,k;for(k=0;k<=100;k++){q+=g.h[k];if(q>=.5)break}
 return{hp:Math.min(100,k),stufe:Math.round(T.stufe({stufe:o.stufe,rest:g.rest})*100)/100,partner:mal?Math.round(summe/mal*100)/100:0}}

// ── Auskunft, Meldung, Spielstand ──
function daten(z,id){if(AUS||!z||!z.gla)return null;var S=z.tks,P={};if(id){var e=ein(z,id),o=tiere(z).filter(function(t){return t.id===id})[0]||null,E=ehre(z),g=E.filter(function(r){return r.id===id})[0]||null,pl=plan(z,id),vor=[];
  if(o&&pl.length)for(var t=tagVon(z)+1,bis=Math.min(tagVon(z)+VOR,pl[pl.length-1].tag+1);t<=bis;t++){var pr=prognose(z,id,t);if(pr)vor.push([t,Math.round(pr.hp)])}
  return kopie({tag:tagVon(z),plan:pl,buch:buch(z,id),frei:frei(z,id),tier:o?Object.assign({da:1,tot:null},o):g?{id:id,name:g.name,sorte:g.sorte,titel:g.titel,da:0,tot:g.wie==='x'?g.tag:null,fort:g.wie==='s'?g.tag:null}:e&&e.x!=null?{id:id,name:e.nm?e.nm[0]:'',sorte:e.nm?e.nm[1]:'',titel:null,da:0,tot:e.x,fort:null}:null,vor:vor,ehre:E,wer:werVon(buch(z,id))})}if(S&&S.t)for(var i in S.t)if(S.t[i].p)P[i]=plan(z,i);return kopie({tag:tagVon(z),tiere:tiere(z),plan:P,meld:z.tksM?z.tksM.m:null,ehre:ehre(z)})}
function kennung(z){return z.tksM?z.tksM.n+':'+tagVon(z)+':'+z.version:''}
function stand(S){return kopie(S.roh||Object.assign({format:STAND},S))}
function abdruck(S,f){f(hash(JSON.stringify(stand(S))))}
// Verhindert nie das Laden: Kaputtes fällt einzeln weg, eine neuere Fassung bleibt unangetastet liegen
function ausStand(d){if(!d||typeof d!=='object'||Array.isArray(d))return null;if(ganz(d.format,STAND+1,1e6))return{roh:kopie(d)};
 var S={tag:ganz(d.tag,-1,1e9)?d.tag:-1,t:{},q:[]},id,n=0;if(Array.isArray(d.q))S.q=d.q.filter(function(q){return txt(q,8)}).slice(-MAXQ);
 for(id in d.t||{}){var e=d.t[id],o,p;if(!/^[ht]:./.test(id)||id.length>48||!e||typeof e!=='object'||n>=MAXE)continue;var b01=function(v){return v===0||v===1?v:null},t0=function(v){return ganz(v,-1,1e9)?v:-1};p=e.p;
  o=S.t[id]={p:null,alt:b01(e.alt),soll:b01(e.soll),j:e.j===1?1:0,kd:t0(e.kd),w:t0(e.w),b:[],k:'',r:{},ti:txt(e.ti,80)?e.ti:null,x:ganz(e.x,0,1e9)?e.x:null};n++;if(o.ti&&Array.isArray(e.nm)&&e.nm.length===2&&txt(e.nm[0],40)&&txt(e.nm[1],12))o.nm=e.nm.slice();
  if(Array.isArray(p)&&p.length===3&&ganz(p[0],0,1e9)&&/^[.srofh]{1,14}$/.test(p[1])&&/^[.spz]{1,14}$/.test(p[2])&&p[1].length===p[2].length)o.p=p.slice();
  if(Array.isArray(e.b))o.b=kopie(e.b.filter(function(b){return Array.isArray(b)&&b.length===6&&ganz(b[0],0,1e9)&&typeof b[1]==='string'&&b[1].length<=24&&ganz(b[2],0,99)&&ganz(b[3],-1,1)&&ganz(b[4],0,100)&&ganz(b[5],0,100)}).slice(-KAEMPFE));
  if(typeof e.k==='string'&&/^([0-9a-z]{6}){0,30}$/.test(e.k))o.k=e.k;var m=0;for(var g in e.r||{}){var r=e.r[g];if(m<RIVALEN&&g.length<=24&&Array.isArray(r)&&r.length===2&&ganz(r[0],0,1e6)&&ganz(r[1],0,1e6)){o.r[g]=r.slice();m++}}}
 if(Array.isArray(d.ehre)){var H=d.ehre.filter(function(r){return Array.isArray(r)&&r.length===6&&txt(r[0],48)&&txt(r[1],40)&&txt(r[2],12)&&txt(r[3],80)&&ganz(r[4],0,1e9)&&(r[5]==='s'||r[5]==='x')}).slice(-EHRE);if(H.length)S.ehre=kopie(H)}      // TK14
 if(d.erben&&typeof d.erben==='object'){S.erben={};for(id in d.erben)if(id.length<=24&&ganz(d.erben[id],1,1e6))S.erben[id]=d.erben[id]}      // Zähler der Erben gehört tierfeld.js (TK3)
 return S}

var A={AUS:AUS,VOR:VOR,ARTEN:ARTEN,SPERRE:SPERRE,tiere:tiere,frei:frei,fort:fort,dran:dran,heilt:heilt,plan:plan,prognose:prognose,buche:buche,buch:buch,hatz:hatz,mit:mit,sperrt:sperrt,befehl:befehl,schritt:schritt,daten:daten,kennung:kennung,stand:stand,ausStand:ausStand,abdruck:abdruck};
if(NODE)module.exports=A;else root.AT3TIERSTALL=A;
})(typeof self!=='undefined'?self:this);
