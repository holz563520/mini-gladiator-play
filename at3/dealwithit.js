// WAS DIE DATEI TUT: „Deal with it“ im Spiel (AT3 Schritt N10a2, baut auf N10a1 handlungen.js auf). Zwei Teile in einer Datei:
// 1) Weltkern (kern.js, Befehl „dwi“): Folgen im Spielstand je Ort (z.dwi.o[k]): Ruf und Haltung je Person (absolut), Gefälligkeiten auf Zeit, Eingriffe in die
//    Ortsbilanz, Gerüchte, geänderte Beziehungen, kurzes Protokoll. Gold zieht der Weltkern selbst ab (z.bau.gold, wie glaBehandle), bei zu wenig Gold nichts.
//    Spieltage (12.000 Ticks) lassen alles mit „bis“ ablaufen, geprüft erst beim Zugriff (kein Aufwand je Tick). Kontakt-Bit 2 „bestochen“ in stadtleute.js.
// 2) Hauptkern (Stadtansicht N9b): Knopf „Deal with it“ an Ort, Gruppe (Unterzweig), Gebäude und Person. Baut aus den gezeigten Leuten eine kleine Welt
//    für handlungen.js (Chef, Leiter, Vorarbeiter, geladene Arbeiter, Beziehungen nach „Answers to“), Menü, Gerüchtwahl, Beratersatz, „Do it“.
//    Ortsbilanz aus dem Seed (Vorschlag, Regel 11) plus laufende Eingriffe; Ruf und Haltung jeder Person im Profil.
// Kosten: nur je angetipptem Ort und seinen gezeigten Leuten, nie je Weltgröße; der Spielstand wächst nur mit Handlungen des Spielers (gedeckelt).
// Notausschalter ?dealWithIt=0 (wie N10a1) oder ?n10a2=0: kein Knopf, nichts geladen, kein Befehl.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&](dealWithIt|n10a2)=0/.test(root.location.search||''));
var HATZ_AUS=!!(root.location&&/[?&](n10c2|hundeHetzen)=0/.test(root.location.search||''));   // N10c2: ohne Zwinger zeigt Hunde hetzen wieder „kommt“
var TAG=12000, MAXLOG=50, MAXORT=4000, MAXPER=2000, MAXL=200, BILANZ=['wohlstand','stimmung','handel'], HAND=['bestechen','geruecht','erpressen','anwerben','hunde','sabotage','ueberfall','angreifen','entfuehren','einladen','einfluss'];   // N10e3b: Einladen, Druck aus dem Buch (lupanarbuch.js)   // N10d3a: Entführen (handlungen-n10d3.js)   // N10b2: Angreifen (Folgen aus dem Kampf, Preis schon beim Aufbruch bezahlt)   // N10c2: Hunde hetzen (hundehatz.js)   // N10d1: Erpressen, Anwerben (handlungen-n10d.js); N10d2: Sabotage, Überfall (handlungen-n10d2.js)
HAND.push('anfixen');   // N15e4b: Anfixen (handlungen-n10d4.js)
HAND.push('buch');      // I16b: Lügenbücher (buecher.js), Feld bu; Bücher liegen in z.dwi.bu
var BUE_V=false;function BUE(){if(root.AT3BUECHER)return root.AT3BUECHER;if(typeof module!=='undefined'&&module.exports)return require('./buecher.js');if(!BUE_V&&typeof root.importScripts==='function'){BUE_V=true;try{root.importScripts('buecher.js'+(root.location&&root.location.search||''))}catch(x){}}return root.AT3BUECHER||null}
var STUFEN=['chef','leiter','vorarbeiter','arbeiter'];
var NR_POSTEN=4000000, ERS0=4192000, ERS_MAX=2300;   // N10b2b2: Nummern der Außenposten-Leute (angriffziel.js NR0) haben keinen Platz in der Stadt; Neueingestellte ab ERS0, je Ort fortlaufend
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
// Ortsbilanz-Grundwert aus Seed und Ortsnummer (Vorschlag, Regel 11): Wohlstand 35–75, Stimmung 40–70, Handel 100
function basis(seed,k){var h=mix((seed>>>0)^mix(Math.imul((k|0)+1,0x9e3779b1)^0x0d3a1d3a));return{wohlstand:35+h%41,stimmung:40+(h>>>8)%31,handel:100}}
function tagVon(z){return Math.floor((z.tick|0)/TAG)}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function L(x,n,f){if(!Array.isArray(x)||x.length>n)return false;for(var i=0;i<x.length;i++)if(!f(x[i]))return false;return true}
var NR=function(v){return ganz(v,0,4194303)}, BIS=function(v){return ganz(v,0,2147483647)};

// ── 1) Weltkern ──
var ARTEN={dwi:function(w){return !!w&&typeof w==='object'&&ganz(w.k,0,1048575)&&HAND.indexOf(w.h)>=0&&typeof w.a==='string'&&w.a.length<=24&&typeof w.q==='string'&&w.q.length<=40&&
 !!w.ziel&&typeof w.ziel.art==='string'&&w.ziel.art.length<=16&&typeof w.ziel.id==='string'&&w.ziel.id.length<=60&&ganz(w.preis,0,10000000)&&
 L(w.per,MAXL,function(e){return Array.isArray(e)&&e.length===3&&NR(e[0])&&ganz(e[1],0,100)&&ganz(e[2],-100,100)})&&
 L(w.gef,MAXL,function(e){return Array.isArray(e)&&e.length===3&&NR(e[0])&&ganz(e[1],-100,100)&&BIS(e[2])})&&
 L(w.ein,8,function(e){return Array.isArray(e)&&e.length===3&&BILANZ.indexOf(e[0])>=0&&ganz(e[1],-200,200)&&BIS(e[2])})&&
 L(w.ger,4,function(e){return Array.isArray(e)&&e.length===4&&typeof e[0]==='string'&&e[0].length<=60&&typeof e[1]==='string'&&e[1].length<=24&&ganz(e[2],0,100000)&&BIS(e[3])})&&
 L(w.bez,MAXL,function(e){return Array.isArray(e)&&e.length===3&&NR(e[0])&&NR(e[1])&&ganz(e[2],-100,100)})&&L(w.kon,MAXL,NR)&&(w.h==='buch'?!!w.bu&&!!BUE()&&BUE().pruefe(w):w.bu==null)&&
 (w.pat==null||L(w.pat,MAXL,function(e){return Array.isArray(e)&&e.length===3&&NR(e[0])&&ganz(e[1],-100,100)&&BIS(e[2])}))&&
 (w.tot==null||L(w.tot,12,NR))&&(w.nf==null||L(w.nf,12,function(e){return Array.isArray(e)&&e.length===2&&NR(e[0])&&ganz(e[1],-1,4194303)}))&&(w.zw==null||ZW(w.zw))&&(w.bt==null||(w.h==='ueberfall'||w.h==='entfuehren')&&ganz(w.bt,0,10000000))&&(w.weg==null||w.h==='entfuehren'&&L(w.weg,4,function(e){return Array.isArray(e)&&e.length===2&&NR(e[0])&&ganz(e[1],1,3)}))&&(w.su==null||w.h==='anfixen'&&L(w.su,4,function(e){return Array.isArray(e)&&e.length===3&&NR(e[0])&&ganz(e[1],1,15)&&ganz(e[2],1,100)}))}};   // N10d3a: bt = Erlös, weg = Entführte [Nummer, Weg 1 Block, 2 Lösegeld, 3 Ludus]   // N10d2b: bt = Hehlergold nach dem Überfall   // N10c2: tot = Getötete (Personennummern), zw = Zwinger nach der Hatz
// N10c2: Zwinger [Kennung, Name, Seed, Stufe 0–6, Hatzen, Bisse], höchstens 6 Hunde
function ZW(x){return L(x,6,function(e){return Array.isArray(e)&&e.length===6&&typeof e[0]==='string'&&e[0].length&&e[0].length<=24&&typeof e[1]==='string'&&e[1].length<=40&&ganz(e[2],1,4294967295)&&ganz(e[3],0,6)&&ganz(e[4],0,1e6)&&ganz(e[5],0,1e6)})}   // N10d1: pat = angeworben (Patronage des Spielers)
function neu(){return{format:1,o:{},log:[],n:0}}
function ortNeu(){return{per:{},gef:{},ein:[],ger:[],bez:{},pat:{},tot:{}}}
// abgelaufenes fällt weg (Spieltage); nur für den einen Ort
function putzen(O,tag){var k;O.ein=O.ein.filter(function(e){return e[2]>tag});O.ger=O.ger.filter(function(e){return e[3]>tag});
 for(k in O.gef)if(O.gef[k][1]<=tag)delete O.gef[k];if(O.pat)for(k in O.pat)if(O.pat[k][1]<=tag)delete O.pat[k]}
function befehl(z,art,w,LEU){if(art!=='dwi')return;if(!z.dwi)z.dwi=neu();var D=z.dwi,tag=tagVon(z),key=String(w.k);
 var ok=!!z.bau&&(z.bau.gold|0)>=w.preis&&(D.o[key]||Object.keys(D.o).length<MAXORT);
 if(ok&&w.h==='buch')ok=!!BUE()&&BUE().darf(D,w,tag);      // I16b: höchstens drei zugleich, jede Kennung einmal; sonst nichts gebucht und nichts bezahlt
 D.log.push({q:w.q,tag:tag,k:w.k,h:w.h,a:w.a,ziel:w.ziel.art+':'+w.ziel.id,preis:w.preis,ok:ok?1:0});if(D.log.length>MAXLOG)D.log.splice(0,D.log.length-MAXLOG);D.n++;
 if(ok&&w.bt)D.log[D.log.length-1].bt=w.bt;if(!ok)return;z.bau.gold-=w.preis;if(w.bt&&typeof AT3KASSENBUCH!=="undefined")AT3KASSENBUCH.jetzt(z);/* FI1: Preis und Beute getrennt ins Kassenbuch */if(w.bt)z.bau.gold+=w.bt;if(z.bau.zaehler!=null)z.bau.zaehler++;
 var O=D.o[key]||(D.o[key]=ortNeu());putzen(O,tag);
 w.per.forEach(function(e){if(O.per[e[0]]||Object.keys(O.per).length<MAXPER)O.per[e[0]]=[e[1],e[2]]});
 w.gef.forEach(function(e){if(e[2]>tag)O.gef[e[0]]=[e[1],e[2]]});
 w.ein.forEach(function(e){if(e[2]>tag&&O.ein.length<64)O.ein.push([e[0],e[1],e[2],w.q])});
 w.ger.forEach(function(e){if(e[3]>tag&&O.ger.length<32)O.ger.push([e[0],e[1],e[2],e[3],w.q])});
 if(w.pat){if(!O.pat)O.pat={};w.pat.forEach(function(e){if(e[2]>tag&&(O.pat[e[0]]||Object.keys(O.pat).length<MAXPER))O.pat[e[0]]=[e[1],e[2]]})}
 w.bez.forEach(function(e){var s=e[0]+'>'+e[1];if(O.bez[s]!=null||Object.keys(O.bez).length<MAXPER)O.bez[s]=e[2]});
 if(w.tot){if(!O.tot)O.tot={};w.tot.forEach(function(nr){if(O.tot[nr]==null&&Object.keys(O.tot).length<MAXPER)O.tot[nr]=tag})}   // N10c2: Tote bleiben tot
 if(w.nf)w.nf.forEach(function(e){nachruecken(O,e[0],e[1],tag)});   // N10b2b2: Nachfolger an Stelle des Toten
 if(w.h==='buch')BUE().buche(z,D,w,tag,function(k){var s=String(k);if(!D.o[s]&&Object.keys(D.o).length>=MAXORT)return null;var X=D.o[s]||(D.o[s]=ortNeu());putzen(X,tag);return X});      // I16b
 if(w.zw)D.zw=w.zw.map(function(e){return e.slice()});
 if(w.weg){if(!O.weg)O.weg={};w.weg.forEach(function(e){if(O.weg[e[0]]||Object.keys(O.weg).length<MAXPER)O.weg[e[0]]=[tag,e[1]]})}   // N10d3a: Entführte mit Tag und Weg
 if(w.su){if(!O.su)O.su={};w.su.forEach(function(e){if(!O.su[e[0]]&&Object.keys(O.su).length<MAXPER)O.su[e[0]]=[tag,e[1],e[2]]})}   // N15e4b: Angefixte [Tag, Ware, Stärke], bleiben
 if(LEU&&LEU.merke&&w.h==='bestechen')w.kon.forEach(function(nr){LEU.merke(z,w.k,nr,2,z.tick)})}   // Kontakt-Bit 2: bestochen
// ── N10b2b2 Nachfolger in der Stadtansicht. O.nf[Platz] = [Inhaber, Tag, Vorgänger, Art 1 Nachfolger des Toten | 2 neu eingestellt], O.es[Ersatznummer] = Platz,
// O.en = Zahl der Neueingestellten. Platz = Nummer aus stadtleute.js (Chef, Leiter, Vorarbeiter, Arbeiter). Stirbt der Inhaber eines Platzes, rückt der Nachfolger aus
// nachfolge.js nach (sein alter Platz bekommt einen Neuen), ohne Nachfolger bekommt der Platz selbst einen Neuen. Neue entstehen fest aus Seed, Ort und Nummer.
function platzVon(O,nr){var nf=O.nf;if(nf)for(var s in nf)if(nf[s][0]===nr)return +s;if(nr>=ERS0)return null;return nf&&nf[nr]?null:nr}
function nachruecken(O,tot,nach,tag){if(tot>=NR_POSTEN&&tot<ERS0)return;if(!O.nf)O.nf={};if(!O.es)O.es={};var sD=platzVon(O,tot);if(sD==null||Object.keys(O.nf).length>=MAXPER)return;
 function neuer(s,vor){if((O.en|0)>=ERS_MAX)return;var e=ERS0+(O.en|0);O.en=(O.en|0)+1;O.es[e]=s;O.nf[s]=[e,tag,vor,2]}
 if(nach>=0&&nach!==tot&&!(O.tot&&O.tot[nach]!=null)&&!(nach>=NR_POSTEN&&nach<ERS0)){var sS=platzVon(O,nach);if(sS===sD)return;O.nf[sD]=[nach,tag,tot,1];if(sS!=null)neuer(sS,nach)}
 else neuer(sD,tot)}
// für stadtleute.js im Weltkern: wer sitzt heute auf Platz nr (null = der ursprüngliche), welcher Platz gehört zur Nummer nr (null = keiner, z. B. tot)
function inhaber(z,k,nr){var O=z&&z.dwi&&z.dwi.o[String(k)];return O&&O.nf&&O.nf[nr]?O.nf[nr].slice():null}
function platz(z,k,nr){var O=z&&z.dwi&&z.dwi.o[String(k)];if(!O)return nr>=ERS0?null:nr;if(O.tot&&O.tot[nr]!=null)return null;return platzVon(O,nr)}
function ersatzPlatz(z,k,nr){var O=z&&z.dwi&&z.dwi.o[String(k)];return O&&O.es&&O.es[nr]!=null?O.es[nr]:null}
function istTot(z,k,nr){var O=z&&z.dwi&&z.dwi.o[String(k)];return !!(O&&O.tot&&O.tot[nr]!=null)}
// Stand des Orts k für die Anzeige (Kopie, Abgelaufenes ohne)
function fuerOrt(z,k){var tag=tagVon(z),seed=z.wg?z.wg.seed>>>0:z.seed>>>0,r={tag:tag,seed:seed,basis:basis(seed,k),per:{},gef:{},ein:[],ger:[],bez:{},pat:{},tot:{},weg:{},zw:null,log:[]};r.gold=kasse(z);r.heim=z.gla?[z.gla.sx,z.gla.sy]:z.war?[z.war.sx,z.war.sy]:null;var GZ=root.AT3GLAD||(typeof module!=='undefined'&&module.exports?require('./gladiatoren.js'):null);r.zwTor=z.gla&&GZ&&GZ.zgTor?GZ.zgTor(z.gla):r.heim;   // N10c2b2a: Meute startet am Zwinger   // N10b2: Park für die Reisezeit
var D=z.dwi;if(!D)return r;
 var O=D.o[String(k)];if(O){putzen(O,tag);r.per=JSON.parse(JSON.stringify(O.per));r.gef=JSON.parse(JSON.stringify(O.gef));r.ein=O.ein.slice();r.ger=O.ger.slice();r.bez=JSON.parse(JSON.stringify(O.bez));r.pat=JSON.parse(JSON.stringify(O.pat||{}));r.tot=JSON.parse(JSON.stringify(O.tot||{}));r.weg=JSON.parse(JSON.stringify(O.weg||{}))}
 if(D.bu&&BUE())r.bu=BUE().fuerOrt(D,k|0,tag);      // I16b
 if(D.zw)r.zw=D.zw.map(function(e){return e.slice()});
 r.log=D.log.filter(function(e){return e.k===(k|0)}).slice(-10);return r}
// Kasse des Spielers (Gold im Bau; ohne Bau das Startgold, das der Befehl anlegen würde)
function kasse(z){if(z.bau)return z.bau.gold|0;var B=root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null);return B?B.neu().gold|0:null}
// eine gezeigte Person mit ihren Folgen versehen (wenige Mikrosekunden)
function an(z,k,p){var LPK=p&&z&&z.lup?root.AT3LUPPARK||(typeof module!=='undefined'&&module.exports?require('./lupanarpark.js'):null):null,LG=LPK?LPK.geheimnis(z,k,p.nr):null;if(LG){p.dwi=p.dwi||{};p.dwi.lup=LG}      // N10e2b: Geheimnis aus dem Lupanar
 var D=z&&z.dwi,O=D&&D.o[String(k)];if(!O||!p)return p;var lg=p.dwi&&p.dwi.lup;var a=O.per[p.nr],g=O.gef[p.nr],t=O.pat&&O.pat[p.nr],d=O.tot&&O.tot[p.nr],wg=O.weg&&O.weg[p.nr];
 if(a||g&&g[1]>tagVon(z)||t&&t[1]>tagVon(z)||d!=null||wg)p.dwi={ruf:a?a[0]:null,hal:a?a[1]:null,gef:g&&g[1]>tagVon(z)?g:null,pat:t&&t[1]>tagVon(z)?t:null,tot:d!=null?d:null,weg:wg||null};if(lg&&p.dwi)p.dwi.lup=lg;var su=O.su&&O.su[p.nr];if(su){p.dwi=p.dwi||{};p.dwi.su=su.slice();p.sucht=suchtVon(su,tagVon(z))}return p}   // N15e4b: angefixt
// N15e4b: Sucht einer angefixten Person für das Profil (sucht.js): Ware nach Code wie handlungen-n10d4.json, Lieferant = der Spieler
var SU_W=['','opium','hashish','henbane','mandrake'],SU_N=['','Opium','Hashish','Henbane','Mandrake'];
function suchtVon(su,tag){var c=su[1]|0;return{v:-1,code:c,ware:SU_W[c]||'drug'+c,name:SU_N[c]||'Something',staerke:su[2]|0,tag:su[0]|0,tageHer:Math.max(1,(tag|0)-(su[0]|0)),entzug:false,lieferant:'spieler'}}
// Alte Stände haben noch deutsche Rufnamen aus 1.0 (gleiche Liste wie hundenamen.js RUF)
var RUF={"Hektor":"Hector","Tyrann":"Tyrant","Grimm":"Grim","Asch":"Ash","Rabe":"Raven","Bärbeiß":"Bearbite","Kaltzahn":"Coldtooth","Vulkan":"Vulcan","Sturm":"Storm","Mörser":"Mortar"};
function stand(D,z){var tag=z?tagVon(z):0,o={};Object.keys(D.o).forEach(function(k){var O=D.o[k];if(z)putzen(O,tag);o[k]=O});var r={format:1,o:o,log:D.log,n:D.n};if(D.zw)r.zw=D.zw;if(D.bu&&D.bu.length)r.bu=D.bu;return r}
function ausStand(d){if(!d||d.format!==1||!d.o||typeof d.o!=='object'||!Array.isArray(d.log)||d.log.length>MAXLOG)return null;var ks=Object.keys(d.o);if(ks.length>MAXORT)return null;
 if(d.zw!=null&&!ZW(d.zw))return null;var X=neu();X.n=d.n|0;if(d.bu){var BX=BUE()?BUE().ausStand(d.bu):d.bu;if(BX.length)X.bu=BX}if(d.zw)X.zw=d.zw.map(function(e){e=e.slice();if(RUF.hasOwnProperty(e[1]))e[1]=RUF[e[1]];return e});X.log=d.log.filter(function(e){return e&&typeof e==='object'}).map(function(e){return{q:String(e.q||''),tag:e.tag|0,k:e.k|0,h:String(e.h||''),a:String(e.a||''),ziel:String(e.ziel||''),preis:e.preis|0,ok:e.ok?1:0,bt:e.bt|0||undefined}});
 for(var i=0;i<ks.length;i++){var O=d.o[ks[i]];if(!O||typeof O!=='object'||!/^\d+$/.test(ks[i]))return null;
  if(!O.per||!O.gef||!O.bez||!Array.isArray(O.ein)||!Array.isArray(O.ger)||O.pat!=null&&typeof O.pat!=='object'||O.tot!=null&&typeof O.tot!=='object')return null;if(O.weg!=null&&typeof O.weg!=='object')return null;X.o[ks[i]]={per:O.per,gef:O.gef,ein:O.ein,ger:O.ger,bez:O.bez,pat:O.pat||{},tot:O.tot||{}};if(O.weg)X.o[ks[i]].weg=O.weg;if(O.su!=null){if(typeof O.su!=='object'||!Object.keys(O.su).every(function(k){var e=O.su[k];return /^\d+$/.test(k)&&Array.isArray(e)&&e.length===3&&BIS(e[0])&&ganz(e[1],1,15)&&ganz(e[2],1,100)}))return null;X.o[ks[i]].su=O.su}   // N15e4b
  if(O.nf!=null){if(typeof O.nf!=='object'||typeof O.es!=='object'||!O.es||!ganz(O.en,0,ERS_MAX))return null;var ok=Object.keys(O.nf).every(function(k){var e=O.nf[k];return /^\d+$/.test(k)&&Array.isArray(e)&&e.length===4&&NR(e[0])&&BIS(e[1])&&NR(e[2])&&(e[3]===1||e[3]===2)});if(!ok)return null;X.o[ks[i]].nf=O.nf;X.o[ks[i]].es=O.es;X.o[ks[i]].en=O.en}}   // N10b2b2
 return X}

// ── 2) Hauptkern: kleine Welt für handlungen.js aus der Stadtansicht ──
// v = {k, ortName, ORT (Überblick mit kopfP, dwi), GEB (Gebäude-Cache), extra (weitere gezeigte Personen), gold, gebName(gi), unterName(id)}
function pid(nr){return 'p'+nr}
function rufVon(p){return Math.max(0,Math.min(100,20+10*(p.stand|0)))}       // Vorschlag: Stand 1–6 → Ruf 30–80
function halVon(p){return ((p.arena|0)-3)*10}                                 // Vorschlag: Haltung zur Arena 1–5 → −20 … +20
function gruppen(ORT,unterName){var G={},R=[];ORT.geb.forEach(function(g,i){if(!g.kopfP)return;var u=G[g.zweig];if(!u){u=G[g.zweig]={id:'u:'+g.zweig,zweig:g.zweig,L:[]};R.push(u)}u.L.push({i:i,n:g.plaetze|0,p:g.kopfP.nr})});
 return R.map(function(u){u.L.sort(function(a,b){return b.n-a.n||a.i-b.i});var M=u.L.slice(0,12);return{id:u.id,name:unterName?unterName(u.zweig):u.zweig,leiter:pid(M[0].p),mitglieder:M.map(function(m){return pid(m.p)}),zweig:u.zweig}})}
function welt(v){var ORT=v.ORT,D=ORT.dwi||{tag:0,basis:{wohlstand:50,stimmung:50,handel:100},per:{},gef:{},ein:[],ger:[],bez:{}},oid='o'+v.k,P={},W={tag:D.tag|0,seed:D.seed>>>0,personen:[],aemter:[],beziehungen:[],
 orte:[],gruppen:[],gebaeude:[],besitz:[],eingriffe:[],geruechte:[],ereignisse:[],protokoll:[],spieler:{gold:D.gold!=null?D.gold|0:v.gold|0}};
 function dazu(p,stufe){if(!p||p.nr==null||D.tot&&D.tot[p.nr]!=null)return;var id=pid(p.nr);   // N10c2: Tote fehlen in der kleinen Welt
if(P[id]){if(STUFEN.indexOf(stufe)<STUFEN.indexOf(P[id].stufe))P[id].stufe=stufe;return}var a=D.per[p.nr];
  var q={id:id,nr:p.nr,name:v.name?v.name(p):id,ort:oid,ruf:a?a[0]:rufVon(p),haltung:a?a[1]:halVon(p),vermoegen:p.gold|0,geb:p.geb,stufe:stufe,p:p};P[id]=q;W.personen.push(q)}
 dazu(ORT.chef,'chef');ORT.geb.forEach(function(g){dazu(g.kopfP,'leiter')});
 Object.keys(v.GEB||{}).forEach(function(gi){var gb=v.GEB[gi];dazu(gb.kopf,'leiter');(gb.vorarbeiter||[]).forEach(function(x){dazu(x,'vorarbeiter')})});
 (v.extra||[]).forEach(function(p){dazu(p,p.rolle==='chef'?'chef':p.rolle==='kopf'?'leiter':p.rolle==='vorarbeiter'?'vorarbeiter':'arbeiter')});
 var chef=ORT.chef?pid(ORT.chef.nr):null,kopf={};ORT.geb.forEach(function(g,i){if(g.kopfP)kopf[i]=pid(g.kopfP.nr)});
 W.personen.forEach(function(q){W.aemter.push({id:'a:'+q.id,inhaber:q.id,kette:'stadt',stufe:q.stufe,herrschaft:oid});
  var oben=q.stufe==='leiter'?chef:q.stufe==='chef'?null:kopf[q.geb];if(oben&&!P[oben])oben=null;var s=oben&&q.id+'>'+oben,b0=s&&D.bez[q.nr+'>'+P[oben].nr];   // „Answers to“ als Freundschaft (Vorschlag)
  if(oben&&oben!==q.id)W.beziehungen.push({von:q.id,zu:oben,art:'freundschaft',wert:b0!=null?b0:q.stufe==='leiter'?60:50});
  var g=D.gef[q.nr];if(g&&g[1]>W.tag)W.beziehungen.push({von:q.id,zu:'spieler',art:'gefaelligkeit',wert:g[0],bis:g[1]});
  var t=D.pat&&D.pat[q.nr];if(t&&t[1]>W.tag)W.beziehungen.push({von:'spieler',zu:q.id,art:'patronage',wert:t[0],bis:t[1]})});   // N10d1: angeworben
 var B=D.basis;W.orte.push({id:oid,name:v.ortName,einwohner:ORT.einw|0,wohlstand:B.wohlstand,stimmung:B.stimmung,handel:B.handel});
 (D.ein||[]).forEach(function(e){W.eingriffe.push({ort:oid,feld:e[0],wert:e[1],bis:e[2],quelle:e[3]||''})});
 (D.ger||[]).forEach(function(e){W.geruechte.push({id:e[4]||'',ziel:e[0],art:e[1],kennt:new Array(e[2]|0),bis:e[3]})});
 W.gruppen=gruppen(ORT,v.unterName).map(function(g){g.ort=oid;g.mitglieder=g.mitglieder.filter(function(m){return P[m]});if(!P[g.leiter])g.leiter=g.mitglieder[0]||g.leiter;return g});
 var HS=(v.H||UI.H||{}).hunde;if(!HATZ_AUS&&HS&&HS.spiel)W.zwinger=zwinger(D.zw,HS.spiel,W.seed);if(W.zwinger&&HZ()&&HZ().unterwegs(root.AT3SPIEL&&root.AT3SPIEL.glad))W.zwinger.forEach(function(d){d.weg=true});   // N10c2: Zwinger aus dem Spielstand, sonst fest aus dem Seed
 ORT.geb.forEach(function(g,i){if(g.kopfP)W.gebaeude.push({id:'b'+i,name:v.gebName?v.gebName(i):g.id,leiter:pid(g.kopfP.nr),ort:oid})});
 W.entfuehrungen=Object.keys(D.weg||{}).map(function(nr){return{person:pid(nr),ort:oid,art:D.weg[nr][1],tag:D.weg[nr][0]}});   // N10d3a: wachsamer Ort, Lösegeld nicht zweimal

 if(v.dazu)v.dazu(W,D,oid);   // N10b2b1: Karawane oder Außenposten als Ziel (angriffziel.js)
 if(DW.weltDazu)DW.weltDazu(W,D,v);   // N10d2b2: Stillstand aus dem Protokoll, Ware der Gebäude, Vorrat der Außenposten (sabotagefolgen.js)
 return W}
// N10c2: Zwinger als Liste für hundehatz.js; ohne Spielstand die Startmeute aus handlungen.json (Seed je Hund aus Welt-Seed und Platz)
function zwinger(zw,S,seed){if(zw)return zw.map(function(e){return{id:e[0],name:e[1],seed:e[2],stufe:e[3],hatz:e[4],biss:e[5]}});
 return (S.start||[]).slice(0,6).map(function(d,i){return{id:d.id,name:d.name,stufe:d.stufe|0,seed:mix((seed>>>0)^mix(Math.imul(i+1,0x9e3779b1)^0x6d0c))||1,hatz:0,biss:0}})}
// Unterschied zweier Welten → Befehl „dwi“ (absolute Werte; nur NPCs dieses Orts)
function befehlAus(W0,W1,auf,k,preis,q){var P0={},w={tot:[],k:k|0,h:auf.handlung,a:auf.art||'',q:q,ziel:{art:auf.ziel.art,id:String(auf.ziel.id)},preis:preis|0,per:[],gef:[],ein:[],ger:[],bez:[],kon:[],pat:[]};
 W0.personen.forEach(function(p){P0[p.id]=p});var NRS={};W1.personen.forEach(function(p){NRS[p.id]=p.nr});
 W1.personen.forEach(function(p){var a=P0[p.id];if(a&&(a.ruf!==p.ruf||a.haltung!==p.haltung))w.per.push([p.nr,p.ruf|0,p.haltung|0])});
 W1.beziehungen.forEach(function(b){if(b.zu==='spieler'&&b.art==='gefaelligkeit'&&NRS[b.von]!=null){var a=W0.beziehungen.filter(function(x){return x.von===b.von&&x.zu==='spieler'&&x.art===b.art})[0];
   if(!a||a.wert!==b.wert||a.bis!==b.bis){w.gef.push([NRS[b.von],b.wert|0,b.bis|0]);if(auf.handlung==='bestechen')w.kon.push(NRS[b.von])}}
  else if(b.von==='spieler'&&b.art==='patronage'&&NRS[b.zu]!=null){var c0=W0.beziehungen.filter(function(x){return x.von==='spieler'&&x.zu===b.zu&&x.art===b.art})[0];if(!c0||c0.wert!==b.wert||c0.bis!==b.bis)w.pat.push([NRS[b.zu],b.wert|0,b.bis|0])}
  else if(NRS[b.von]!=null&&NRS[b.zu]!=null){var c=W0.beziehungen.filter(function(x){return x.von===b.von&&x.zu===b.zu&&x.art===b.art})[0];if(c&&c.wert!==b.wert)w.bez.push([NRS[b.von],NRS[b.zu],b.wert|0])}});
 W1.personen.forEach(function(p){var a=P0[p.id];if(a&&a.tot==null&&p.tot!=null&&w.tot.length<12)w.tot.push(p.nr)});if(!w.tot.length)delete w.tot;   // N10c2
 if(W1.entfuehrungen&&W1.entfuehrungen.length>(W0.entfuehrungen||[]).length){w.weg=[];W1.entfuehrungen.slice((W0.entfuehrungen||[]).length).forEach(function(e){if(NRS[e.person]!=null&&w.weg.length<4)w.weg.push([NRS[e.person],e.art|0])});if(!w.weg.length)delete w.weg}   // N10d3a
 if(w.tot){var A1={};(W1.aemter||[]).forEach(function(a){A1[a.id]=a.inhaber});w.nf=w.tot.map(function(nr){var id=pid(nr),h=A1['a:'+id];return[nr,h&&h!==id&&NRS[h]!=null?NRS[h]:-1]})}   // N10b2b2: wer das Amt des Toten bekam
 W1.eingriffe.slice(W0.eingriffe.length).forEach(function(e){w.ein.push([e.feld,e.wert|0,e.bis|0])});
 W1.geruechte.slice(W0.geruechte.length).forEach(function(g){w.ger.push([String(g.ziel),g.art,(g.kennt||[]).length,g.bis|0])});
 w.per=w.per.slice(0,MAXL);w.gef=w.gef.slice(0,MAXL);w.bez=w.bez.slice(0,MAXL);w.kon=w.kon.slice(0,MAXL);w.pat=w.pat.slice(0,MAXL);return w}
// Ortsbilanz für die Anzeige: Grundwert + laufende Eingriffe, je Feld die Änderung
function bilanz(D,H){var B=D.basis,r={};BILANZ.forEach(function(f){var d=0;(D.ein||[]).forEach(function(e){if(e[0]===f&&e[2]>D.tag)d+=e[1]|0});var g=(H&&H.grenzen||{})[f]||[0,200];
 r[f]={wert:Math.max(g[0],Math.min(g[1],B[f]+d)),d:d}});return r}

// ── Anzeige (nur im Browser) ──
var UI={H:null,K:null,T:null,L:null,N:null};
function laden(json){if(UI.L)return UI.L;var X=root.AT3HANDLUNG_N10D&&!root.AT3HANDLUNG_N10D.AUS?root.AT3HANDLUNG_N10D:null;   // N10d1: Erpressen, Anwerben (eigene Daten und Texte)
 return UI.L=Promise.all([json('daten/handlungen.json'),json('daten/politik.json'),json('sprache/dwi-en.json'),X?json('daten/handlungen-n10d.json'):null,root.AT3NACHFOLGE?json('daten/nachfolge.json'):null,root.AT3ANGRIFFZUG&&!root.AT3ANGRIFFZUG.AUS?root.AT3ANGRIFFZUG.laden(json).catch(function(x){console.warn('Angriff:',x)}):null]).then(function(d){UI.H=d[0];UI.K=d[1];UI.T=d[2].texte;UI.N=d[4]||{};   // N10b2: Texte des Angriffs
  var HT=UI.H.hunde&&UI.H.hunde.spiel&&UI.H.hunde.spiel.texte;if(HT)Object.keys(HT).forEach(function(k){if(!(k in UI.T))UI.T[k]=HT[k]});   // N10c2
  if(X&&d[3]){X.verbinden(UI.H,d[3]);Object.keys(d[3].texte||{}).forEach(function(k){if(!(k in UI.T))UI.T[k]=d[3].texte[k]})}return n10d2(json)}).then(function(){return n10d3(json)}).then(function(){return n10d4(json)}).then(function(){return true},function(x){UI.L=null;throw x})}
// N15e4b: Anfixen (eigene Datei und Daten, Notausschalter ?n15e4b=0 in handlungen-n10d4.js); Haken weltDazu/vorBefehl hängt spiel.js am Ende an
function n10d4(json){var X4=root.AT3HANDLUNG_N10D4;if(!X4||X4.AUS)return null;return json('daten/handlungen-n10d4.json').then(function(d){X4.verbinden(UI.H,d);Object.keys(d.texte||{}).forEach(function(k){if(!(k in UI.T))UI.T[k]=d.texte[k]})})}
// N10d3a: Entführen (eigene Datei und Daten, Notausschalter ?n10d3=0 in handlungen-n10d3.js)
function n10d3(json){var X3=root.AT3HANDLUNG_N10D3;if(!X3||X3.AUS)return null;return json('daten/handlungen-n10d3.json').then(function(d){X3.verbinden(UI.H,d);Object.keys(d.texte||{}).forEach(function(k){if(!(k in UI.T))UI.T[k]=d.texte[k]})})}
// N10d2: Sabotage und Überfall (eigene Datei und Daten, Notausschalter ?n10d2=0 in handlungen-n10d2.js)
function n10d2(json){var X2=root.AT3HANDLUNG_N10D2;if(!X2||X2.AUS)return null;return json('daten/handlungen-n10d2.json').then(function(d){X2.verbinden(UI.H,d);Object.keys(d.texte||{}).forEach(function(k){if(!(k in UI.T))UI.T[k]=d.texte[k]})})}
function tx(k,w){var s=UI.T&&UI.T[k];if(s==null)return k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function plus(n){return (n>0?'+':n<0?'−':'±')+Math.abs(n)}
var CTX={ketten:{stadt:STUFEN}};
function X3(){var x=root.AT3HANDLUNG_N10D3;return x&&!x.AUS&&UI.H&&UI.H.n10d3?x:null}   // N10d3a: Entführen
function WG(h){if(h==='entfuehren')return X3();var x=root.AT3HANDLUNG&&root.AT3HANDLUNG.EXTRA[h];return x&&x.wege&&UI.H?{wege:x.wege,frage:x.frage}:null}   // N10e3b: Handlungen mit Wegen (Entführen, Lupanar)
// N10b2: Angreifen im Spiel (angriffzug.js, angriff.js, Figuren aus stadtfigur.js); ohne diese Dateien bleibt Angreifen „kommt“
function HZ(){var h=root.AT3HATZZUG;return h&&!h.AUS&&h._ui.T?h:null}   // N10c2b1: Meute läuft hin (hatzzug.js), sonst Hatz sofort wie N10c2a
function ludus(){var G=root.AT3SPIEL&&root.AT3SPIEL.glad;return !!(G&&G.platz)}
function AZ(){var a=root.AT3ANGRIFFZUG;return a&&!a.AUS&&a._ui.T&&root.AT3ANGRIFF&&!root.AT3ANGRIFF.AUS&&root.AT3STADTFIGUR?a:null}
var CTXK={ketten:CTX.ketten,kampf:true};function ctx(){return AZ()?CTXK:CTX}
// Folgen in Worten (höchstens 6 Zeilen)
function folgenText(F,W,tag){var P={};W.personen.forEach(function(p){P[p.id]=p});var R=[];
 F.forEach(function(f){var p=P[f.ziel],n=p?p.name:'';
  if(f.tx&&p)R.push(tx(f.tx,{name:n,tage:(f.bis|0)-tag,d:plus(f.wert|0)}));   // N10d1: Folge bringt ihren Text mit
  else if(f.art==='lager'&&f.text)R.push(f.text);   // LB3: ins Lagerhaus statt zum Hehler
  else if(f.art==='gold'&&f.beute&&f.wert>0&&UI.T&&UI.T['dwi.f.erloes'])R.push(tx('dwi.f.erloes',{n:f.wert}));   // N10d3a: Erlös
  else if(f.art==='gold'&&f.wert&&f.beute&&UI.T&&UI.T['dwi.f.hehler'])R.push(tx('dwi.f.hehler',{n:Math.abs(f.wert)}));   // N10d2b2: Hehlergold ist eine Einnahme
  else if(f.art==='gold'&&f.wert)R.push(tx('dwi.f.gold',{n:Math.abs(f.wert)}));
  else if(f.art==='haltung'&&p)R.push(tx('dwi.f.haltung',{name:n,d:plus(f.wert|0)}));
  else if(f.art==='ruf'&&p)R.push(tx('dwi.f.ruf',{name:n,d:plus(f.wert|0)}));
  else if(f.art==='beziehung'&&!f.aendern&&f.zu==='spieler'&&P[f.von])R.push(tx('dwi.f.gefallen',{name:P[f.von].name,tage:(f.bis|0)-tag}));
  else if(f.art==='beziehung'&&f.aendern&&P[f.von]&&P[f.zu])R.push(tx('dwi.f.bindung',{a:P[f.von].name,b:P[f.zu].name}));
  else if(f.art==='ortsbilanz')R.push(tx('dwi.f.bilanz',{feld:tx('dwi.bilanz.'+f.feld),d:plus(f.wert|0),tage:(f.bis|0)-tag}));
  else if(f.art==='wissen')R.push(tx('dwi.f.wissen',{n:(f.kennt||[]).length}))});
 if(R.length>6){var m=R.length-6;R=R.slice(0,6);R.push(tx('dwi.f.mehr',{n:m}))}return R}
// Panel: el = Behälter, v wie welt() plus {ziel:{art,id}, esc, befehl(w), nachher(q)}
var ZU={el:null,v:null,stufe:'menue',h:'',a:'',erg:null,q:''};
function zeigen(el,v){ZU.el=el;ZU.v=v;ZU.stufe='menue';ZU.mehr=false;ZU.h='';ZU.a='';ZU.erg=null;el.hidden=false;malen();
 if(!el._dwi){el._dwi=1;el.addEventListener('click',klick)}}
function zu(){if(ZU.el){ZU.el.hidden=true;ZU.el.innerHTML=''}ZU.v=null;if(root.AT3SPIEL)root.AT3SPIEL.dwi=null}
function LG(){var G=root.AT3LAGER;return G&&!G.AUS&&G.bereit&&G.bereit()?G:null}   // LB3: Lagerhaus (lagerhaus.js), nur wenn geladen
function knopf(a,v,text,klein,aus){var e=ZU.v.esc;return '<button class="knopf reihe" data-d="'+a+'" data-v="'+e(v)+'"'+(aus?' disabled':'')+'>'+e(text)+(klein?'<small>'+e(klein)+'</small>':'')+'</button>'}
function malen(){var v=ZU.v,e=v.esc,el=ZU.el,H=UI.H,K=UI.K,W=welt(v),z=v.ziel,r=root.AT3HANDLUNG.ziel(W,z),h='<h3>'+e(tx('dwi.titel',{name:r.name||v.ortName}))+'</h3>';
 h+='<p class="leise">'+e(tx('dwi.gold',{n:W.spieler.gold}))+'</p>';var stat={ziel:z.art+':'+z.id,stufe:ZU.stufe,gold:W.spieler.gold};
 var HD=root.AT3HANDLUNG;
 if(ZU.stufe==='menue'){var MX=(H.menue||{}).max||5,MA=HD.menue(H,K,W,ctx(),z,true);if(v.nur)MA=MA.filter(function(m){return v.nur.indexOf(m.id)>=0});   // N10d3a: mehr als 5 Handlungen → zweite Seite
  var M=ZU.mehr&&MA.length>MX?MA.slice(MX,2*MX):MA.slice(0,MX);stat.mehr=MA.length>MX?(ZU.mehr?2:1):0;   // N10b2b1: Ziele der Weltkarte zeigen nur angemeldete Handlungen
 stat.menue=M.map(function(m){return m.id+':'+m.stand});
  if(!M.length)h+='<p class="leise">'+e(tx('dwi.nichts'))+'</p>';
  M.forEach(function(m){h+=knopf('h',m.id,m.en,m.stand==='bereit'?m.kurz:m.stand==='kommt'?tx('dwi.kommt'):m.grundEn,m.stand!=='bereit')});
  if(MA.length>MX)h+=knopf('mehr','',tx(ZU.mehr?'dwi.weniger':'dwi.mehr',{n:MA.length-MX}),'',false)}
 else if(ZU.stufe==='art'){var ent=WG(ZU.h),A=ent?ent.wege(H):HD.arten(H,r.art);stat.arten=A.map(function(a){return a.id});h+='<p>'+e(ent&&ent.frage?ent.frage(H):tx(ent?'dwi.wohin':'dwi.welches'))+'</p>';   // N10d3a: Weg nach der Entführung
  A.forEach(function(a){var g=HD.grund(H,K,W,CTX,{handlung:ZU.h,ziel:z,art:a.id});h+=knopf('a',a.id,tx('dwi.art.'+a.id),g?HD.grundEn(H,g):ent?a.en_kurz+' '+tx('dwi.preis',{n:HD.preis(H,K,W,CTX,{handlung:ZU.h,ziel:z,art:a.id})}):tx('dwi.preis',{n:HD.preis(H,K,W,CTX,{handlung:'geruecht',ziel:z,art:a.id})}),!!g)})}
 else if(ZU.stufe==='trupp'){var Z=AZ(),KD=Z.kader(root.AT3SPIEL&&root.AT3SPIEL.glad);stat.trupp=ZU.tr.slice();h+='<p>'+e(Z.tx('ang.wer',{max:Z.MAXT}))+'</p>';   // N10b2: eigene Gladiatoren wählen
  if(!KD.length)h+='<p class="leise">'+e(Z.tx('ang.keiner'))+'</p>';
  KD.forEach(function(g){var an=ZU.tr.indexOf(g.id)>=0;h+=knopf('t',g.id,(an?'✓ ':'')+g.name,g.grund||g.kurz,!!g.grund||!an&&ZU.tr.length>=Z.MAXT)});
  h+=knopf('weiter','',Z.tx('ang.weiter',{n:ZU.tr.length}),'',!ZU.tr.length)}
 else if(ZU.stufe==='vor'){var ang=ZU.h==='angreifen'&&AZ();if(ang)W=AZ().welt(DW,v);var auf={handlung:ZU.h,ziel:z,art:ZU.a,trupp:ang?ZU.tr.slice():undefined},V=HD.vorschau(H,K,W,ctx(),auf);stat.ok=V.ok;stat.preis=V.preis;
  if(ang){stat.tage=W.reiseTage;if(V.ok)V.satz+=' '+AZ().tx('ang.vor')}
  h+='<p class="satz">'+e(V.satz)+'</p>';if(V.ok&&ZU.h==='hunde'){h+='<p class="leise">'+e(meuteText(W,auf))+'</p>';if(HZ()&&v.hatz&&v.punkt&&W.zwinger&&ludus())h+='<p class="leise">'+e(HZ().tx('hz.vor',{h:HZ().stunden(HZ().dauer(v.ORT&&v.ORT.dwi&&(v.ORT.dwi.zwTor||v.ORT.dwi.heim),v.punkt))}))+'</p>'}if(V.ok){h+='<ul>'+folgenText(V.folgen,W,W.tag).map(function(s){return '<li>'+e(s)+'</li>'}).join('')+'</ul>';h+=(LG()&&LG().losKnopf(ZU.h,auf,e))||knopf('los','',tx('dwi.los'),'',false)}}   // LB3: Außenposten Haul it home / Fence it (lagerhaus.js)
 else if(ZU.stufe==='fertig'){var R=ZU.erg;stat.ok=R.ok;stat.q=ZU.q;stat.kern=R.kern;h+='<p class="satz">'+e(R.satz)+'</p>';
  if(R.hz){h+=R.ok&&R.kern!==0?'<p>'+e(HZ()?HZ().tx(R.kern===1?'hz.los':'hz.unterwegs',{h:R.h}):'')+'</p>':R.ok?'<p>'+e(tx('dwi.abgelehnt'))+'</p>':''}   // N10c2b1: Meute läuft
  else if(R.ang){h+=R.ok&&R.kern!==0?'<p>'+e(AZ().tx(R.kern===1?'ang.los':'ang.unterwegs',{tage:R.tage}))+'</p>':R.ok?'<p>'+e(tx('dwi.abgelehnt'))+'</p>':''}   // N10b2: Trupp unterwegs
  else if(R.kern===-2);else if(R.ok&&R.kern===0)h+='<p>'+e(tx('dwi.abgelehnt'))+'</p>';else if(R.ok)h+='<p>'+e(tx(R.kern===1?'dwi.erledigt':'dwi.unterwegs'))+'</p><ul>'+R.text.map(function(s){return '<li>'+e(s)+'</li>'}).join('')+'</ul>'}
 h+='<div class="seiten">'+(ZU.stufe!=='menue'&&ZU.stufe!=='fertig'?'<button class="knopf klein" data-d="zurueck">'+e(tx('dwi.zurueck'))+'</button>':'<span></span>')+'<button class="knopf klein" data-d="zu">'+e(tx('dwi.zu'))+'</button></div>';
 el.innerHTML=h;if(root.AT3SPIEL)root.AT3SPIEL.dwi=stat}
function klick(ev){var b=ev.target.closest('[data-d]');if(!b||!ZU.v)return;var a=b.dataset.d,v=b.dataset.v;
 if(a==='zu')return zu();if(a==='zurueck'){ZU.stufe=ZU.stufe==='vor'&&(ZU.h==='geruecht'||WG(ZU.h))?'art':ZU.stufe==='vor'&&ZU.h==='angreifen'&&AZ()?'trupp':'menue';return malen()}
 if(a==='h'&&v==='buch'&&root.AT3BUECHER){var bv=ZU.v;return root.AT3BUECHER.oeffnen(ZU.el,bv,function(){zeigen(ZU.el,bv)})}      // I16b: eigene Schritte
 if(a==='h'){ZU.h=v;ZU.a='';ZU.tr=[];ZU.stufe=v==='geruecht'||WG(v)?'art':v==='angreifen'&&AZ()?'trupp':'vor';return malen()}
 if(a==='t'){var id=+v,i=ZU.tr.indexOf(id);if(i>=0)ZU.tr.splice(i,1);else if(ZU.tr.length<AZ().MAXT)ZU.tr.push(id);return malen()}   // N10b2
 if(a==='weiter'){ZU.stufe='vor';return malen()}
 if(a==='mehr'){ZU.mehr=!ZU.mehr;return malen()}
 if(a==='a'){ZU.a=v;ZU.stufe='vor';return malen()}
 if(a==='los'){ZU.wahl=v||'';return los()}}
function los(){if(ZU.h==='angreifen'&&AZ())return angLos();var v=ZU.v,H=UI.H,K=UI.K,W=welt(v),auf={handlung:ZU.h,ziel:v.ziel,art:ZU.a},q='d'+Date.now().toString(36)+(Math.random()*1e4|0);auf.id=q;auf.wahl=ZU.wahl||'';ZU.wahl='';
 if(ZU.h==='hunde')return hatz(v,W,auf,q);weiter(v,W,auf,q,null)}
function weiter(v,W,auf,q,kampf){var H=UI.H,K=UI.K,HD=root.AT3HANDLUNG;
 var R=HD.ausfuehren(H,UI.N||{},K,W,CTX,auf);if(!R.ok){ZU.erg={ok:false,satz:R.satz};ZU.stufe='fertig';return malen()}
 var w=befehlAus(W,R.welt,auf,v.k,R.preis,q);if(kampf)w.zw=zwNach(W,kampf);ZU.q=q;if(DW.vorBefehl)DW.vorBefehl(v,R,W,auf,w);if(LG())LG().vorBefehl(v,R,W,auf,w);   // LB3: Beute als Waren ins Lager statt Hehlergold   // N10d2b2: Hehlergold am Außenposten, Marktfolgen (sabotagefolgen.js)
 if(auf.handlung==='entfuehren'){var bt=0;R.folgen.forEach(function(f){if(f.art==='gold'&&f.beute&&f.wert>0)bt+=f.wert|0});if(bt)w.bt=bt}   // N10d3a: Erlös vom Auktionsblock oder Lösegeld
 ZU.erg={ok:true,satz:R.satz,text:(kampf&&root.AT3HUNDEHATZ?root.AT3HUNDEHATZ.bericht(H,kampf):[]).concat(folgenText(R.folgen,W,W.tag)),kern:-1};ZU.stufe='fertig';
 v.befehl(w);malen();
 if(auf.handlung==='entfuehren'&&auf.art==='ludus'&&X3()&&X3().nachBefehl)X3().nachBefehl(v,R,W,auf,w);   // N10d3b: Rekrut würfeln und in den Ludus (handlungen-n10d3.js)
 // Weltkern bucht an der nächsten Tickgrenze: danach neu holen und Ergebnis aus dem Protokoll lesen
 var vv=v;setTimeout(function(){if(ZU.v!==vv)return;Promise.resolve(v.nachher&&v.nachher(q)).then(function(e){if(ZU.v!==vv||ZU.q!==q)return;if(e)ZU.erg.kern=e.ok?1:0;malen()})},400)}
// ── N10c2: Hunde hetzen im Spiel. Erst kämpfen die Hunde im Kampfkern (kampfanschluss.js, 1.0 unverändert; Quelle setzt spiel.js), dann wirken die Folgen.
function hilfe(){var PO=root.AT3POLITIK;return{ziel:root.AT3HANDLUNG.ziel,lebt:function(p,t){return !(p.tot>0&&p.tot<=t)},
 rangVon:function(k,w,c,id){var r=0;(w.aemter||[]).forEach(function(a){if(a.inhaber===id&&PO)r=Math.max(r,PO.rang(k,c,{amt:a}))});return r}}}
function meuteText(W,auf){var HH=root.AT3HUNDEHATZ;if(!HH)return '';var A=HH.aufstellung(UI.H,UI.K,W,CTX,auf,hilfe());
 return tx('dwi.hatz.meute',{hunde:A.hunde.map(function(d){return tx('dwi.hatz.hund',{name:d.name,stufe:d.stufe|0,hatz:d.hatz|0,biss:d.biss|0})}).join(', '),gegner:A.verteidiger.map(function(x){return x.name}).join(', ')})}
// Zwinger nach der Hatz: jeder Hund der Meute +1 Hatz, Bisse = Tötungen im Kampf; niemand stirbt (Spielerschutz)
function zwNach(W,k){var HH=root.AT3HUNDEHATZ,M={},E={};HH.meute(UI.H,W).forEach(function(d){M[d.id]=1});(k.einheiten||[]).forEach(function(u){E[u.key]=u});
 return (W.zwinger||[]).slice(0,6).map(function(d){var u=E['h:'+d.id];return [String(d.id),String(d.name),d.seed>>>0||1,Math.max(0,Math.min(6,d.stufe|0)),(d.hatz|0)+(M[d.id]?1:0),(d.biss|0)+(u?u.kills|0:0)]})}
function hatz(v,W,auf,q){var HH=root.AT3HUNDEHATZ,Q=DW.kampfQuelle,vv=v;if(HH&&HZ()&&v.hatz&&ludus())return hatzLos(v,W,auf,q);   // ohne Ludus (noch kein Park) jagen die Hunde sofort wie N10c2a
 if(!HH||!Q){ZU.erg={ok:false,satz:tx('dwi.hatz.fehler')+' '+tx('dwi.kommt')};ZU.stufe='fertig';return malen()}
 ZU.erg={ok:true,satz:tx('dwi.hatz.laeuft'),text:[],kern:-2};ZU.stufe='fertig';ZU.q=q;malen();
 return Promise.resolve(Q()).then(function(x){var KA=x.KA;return HH.kaempfe(UI.H,UI.K,W,CTX,auf,hilfe(),KA,{erzeuge:function(w){return KA.erzeuge(w,'',x.v)},rechne:function(a){return KA.rechne(a,'',x.v)}})})
  .then(function(k){if(ZU.v!==vv||ZU.q!==q)return;auf.kampf=k;weiter(v,W,auf,q,k)},function(e){if(ZU.v!==vv||ZU.q!==q)return;ZU.erg={ok:false,satz:tx('dwi.hatz.fehler')+' '+(e&&e.message||e)};malen()})}
// N10c2b1: Meute losschicken (Befehl hatz; der Weltkern prüft Gold und Sperre, Kampf erst bei der Ankunft). Ergebnis aus der Gladiatorenmeldung
function hatzLos(v,W,auf,q){var HD=root.AT3HANDLUNG,Z=HZ(),V=HD.vorschau(UI.H,UI.K,W,CTX,auf),M=root.AT3HUNDEHATZ.meute(UI.H,W);
 if(!V.ok){ZU.erg={ok:false,satz:V.satz};ZU.stufe='fertig';return malen()}
 var w=Z.befehlFuer(W,auf,v,V.preis,q,M);if(!w){ZU.erg={ok:false,satz:Z.tx('hz.zuweit')};ZU.stufe='fertig';return malen()}
 v.hatz(w);ZU.q=q;ZU.erg={ok:true,hz:true,satz:V.satz,text:[],kern:-1,h:Z.stunden(Z.dauer(v.ORT&&v.ORT.dwi&&v.ORT.dwi.heim,v.punkt))};ZU.stufe='fertig';malen();
 var vv=v,n=0;(function warte(){setTimeout(function(){if(ZU.v!==vv||ZU.q!==q)return;var G=root.AT3SPIEL&&root.AT3SPIEL.glad,m=(G&&G.meld||[]).filter(function(x){return x.hz&&x.q===q}).pop(),
  da=G&&G.hz&&G.hz.zug.some(function(t){return t.q===q});if(da||m){ZU.erg.kern=da||m.ok?1:0;return malen()}if(++n<10)warte()},400)})()}
// N10b2: Trupp losschicken (Befehl angriff, Weltkern prüft Reise, Gold und Gladiatoren); Ergebnis aus der Gladiatorenmeldung
function angLos(){var v=ZU.v,H=UI.H,K=UI.K,HD=root.AT3HANDLUNG,Z=AZ(),W=Z.welt(DW,v),auf={handlung:'angreifen',ziel:v.ziel,trupp:ZU.tr.slice()},V=HD.vorschau(H,K,W,CTXK,auf),q='a'+Date.now().toString(36)+(Math.random()*1e4|0);
 if(!V.ok){ZU.erg={ok:false,satz:V.satz};ZU.stufe='fertig';return malen()}
 var w=Z.befehlFuer(W,auf,v,V.preis,q);if(!w||!v.angriff){ZU.erg={ok:false,satz:Z.tx('ang.zuweit')};ZU.stufe='fertig';return malen()}
 v.angriff(w);ZU.q=q;ZU.erg={ok:true,ang:true,satz:V.satz,text:[],kern:-1,tage:w.tage};ZU.stufe='fertig';malen();
 var vv=v,n=0;(function warte(){setTimeout(function(){if(ZU.v!==vv||ZU.q!==q)return;var G=root.AT3SPIEL&&root.AT3SPIEL.glad,M=G&&G.meld||[],m=M.filter(function(x){return x.ang&&x.q===q}).pop(),
  da=G&&G.ang&&G.ang.zug.some(function(t){return t.q===q});if(da||m){ZU.erg.kern=da||m.ok?1:0;return malen()}if(++n<10)warte()},400)})()}
// Zeile im Profil: Ruf, Haltung, Gefälligkeit (Folgen in der Rangordnung)
function personZeile(p,tag){if(!UI.T||!p)return '';var d=p.dwi||{};if(d.weg&&d.weg[1]!==2&&UI.T['dwi.weg.'+d.weg[1]])return tx('dwi.weg.'+d.weg[1],{tag:d.weg[0]});   // N10d3a: entführt
 if(d.tot!=null&&UI.T['dwi.tot'])return tx('dwi.tot',{tag:d.tot});var r=d.ruf!=null?d.ruf:rufVon(p),h=d.hal!=null?d.hal:halVon(p),s=tx('dwi.person',{ruf:r,hal:plus(h)});
 if(p.statt&&UI.T['dwi.statt.nach'])s=tx(p.statt.art===1?'dwi.statt.nach':p.statt.vtot?'dwi.statt.neu':'dwi.statt.auf',{tag:p.statt.tag,vor:p.statt.vor})+' '+s;   // N10b2b2: Nachfolger an Stelle des Toten
 if(d.gef&&d.gef[1]>tag)s+=' '+tx('dwi.schuldet',{tage:d.gef[1]-tag});if(d.pat&&d.pat[1]>tag&&UI.T['dwi.angeworben'])s+=' '+tx('dwi.angeworben',{tage:d.pat[1]-tag});if(d.weg&&d.weg[1]===2&&UI.T['dwi.weg.2'])s+=' '+tx('dwi.weg.2',{tag:d.weg[0]});if(d.su&&UI.T['dwi.hooked'])s+=' '+tx('dwi.hooked',{ware:(SU_N[d.su[1]|0]||'').toLowerCase(),tag:d.su[0]|0});if(d.lup&&d.lup.staerke&&UI.T['dwi.lupanar'])s+=' '+tx(d.lup.m.length?'dwi.lupanar.m':'dwi.lupanar',{tage:d.lup.tage,st:d.lup.staerke,m:d.lup.m.join(' and ')});return s}      // N10e2b
// Ortsbilanz und Gerüchte im Kopf der Stadtansicht
function ortZeilen(D){if(!UI.T||!D)return [];var B=bilanz(D,UI.H),R=[tx('dwi.ort',{w:B.wohlstand.wert+(B.wohlstand.d?' ('+plus(B.wohlstand.d)+')':''),s:B.stimmung.wert+(B.stimmung.d?' ('+plus(B.stimmung.d)+')':''),h:B.handel.wert+(B.handel.d?' ('+plus(B.handel.d)+')':'')})];
 (D.ger||[]).forEach(function(g){if(g[3]>D.tag)R.push(tx('dwi.geruecht',{art:tx('dwi.art.'+g[1]),n:g[2],tage:g[3]-D.tag}))});if(root.AT3BUECHER)R=R.concat(root.AT3BUECHER.ortZeilen(D));return R}

var DW={ctx:ctx,AUS:AUS,TAG:TAG,ARTEN:ARTEN,BILANZ:BILANZ,STUFEN:STUFEN,CTX:CTX,basis:basis,neu:neu,befehl:befehl,fuerOrt:fuerOrt,an:an,stand:stand,ausStand:ausStand,
 welt:welt,nachruecken:nachruecken,platzVon:platzVon,inhaber:inhaber,platz:platz,ersatzPlatz:ersatzPlatz,istTot:istTot,ERS0:ERS0,zwinger:zwinger,zwNach:zwNach,HATZ_AUS:HATZ_AUS,kampfQuelle:null,gruppen:gruppen,befehlAus:befehlAus,bilanz:bilanz,rufVon:rufVon,halVon:halVon,laden:laden,zeigen:zeigen,zu:zu,personZeile:personZeile,ortZeilen:ortZeilen,folgenText:folgenText,_ui:UI};
if(typeof module!=='undefined'&&module.exports)module.exports=DW;else root.AT3DWI=DW;
})(typeof self!=='undefined'?self:this);
