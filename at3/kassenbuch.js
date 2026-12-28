// WAS DIE DATEI TUT: Das Kassenbuch (AT3 Schritt FI1, FINANZEN_FAHRPLAN.md, Schnittstelle Teil 1). „Zähler an der Tür“: legt um schritt, befehl und tag jeder Kerndatei eine dünne Hülle,
// vergleicht davor und danach z.bau.gold mit dem zuletzt gesehenen Stand und schreibt den Unterschied der Datei zu, die gerade dran war (ruft eine Datei eine andere, gewinnt die innere).
// LIEST NUR: ändert nie Gold. Einzige Ausnahme ist reserve() (umbuchen zwischen Kasse und Rücklage, je q genau einmal). Fällt eine Hülle aus, fehlt eine Zeile im Buch, aber kein Gold:
// der Rest steht am Ende jedes Befehls und jedes Ticks unter 'boot' (Found in a boot), die Summe aller Zeilen ist darum immer genau die Kassenänderung.
// Kerne: nur Weltkern (weltkern.js lädt die Datei vor allen anderen) und Node. Nichts zu sehen, der Hauptkern fragt über kern.kassenbuch() (kernstart.js) und hört at3:kassenbuch.
// Spielstand: freiwilliges Feld z.fi {v, alt, seit, d: Tag von h, n: nächster Uhr-Tick, T:[[Tag, Kasse am Tagesende, {Quelle:[ein, aus]}]] höchstens 59 volle Tage, h: heute, s:{ab, q, fest:{tag, q}}, r: Rücklage, rq:[letzte 32 q],
//  m, p, t: gehören FI7, FI3/FI4 und FI12, werden nur durchgereicht}. Nicht im Fingerabdruck, höchstens 20 KB (sonst fallen die ältesten Tage weg). Alte Stände beginnen am Tag des ersten Ladens; ein kaputtes Feld beginnt still neu.
// Uhr: Tag = 12.000 Ticks, Stunde = 500. Tagesabschluss um Mitternacht, Stichzeit 16:00 Uhr (der Sack friert ein, was seit der letzten Stichzeit je Quelle hereinkam), Abgabe in der Schatzkammer 19:30 Uhr.
// Notausschalter: ?fi=0 (und ?fi1=0): keine Hüllen, kein Buch, z.fi wird unberührt mitgespeichert; nur eine Rücklage kommt beim Laden vollständig zurück in die Kasse.
// FI10: frage({was:'waren'}) und waren(z, n) geben Ware hinein und hinaus je Tag aus dem Protokoll des Lagers (nur lesen, Warenwert ist kein Gold). Prüfer gegen doppelt gezähltes Gold: tools/fi-pruef.cjs.
// Neue Kerndatei, die Gold bucht: eine Zeile in QUELLEN (dateien). Ohne Eintrag landet ihr Gold unter 'boot', pruef().fremd nennt den Dateinamen und tests/at3-fi1.cjs meldet ihn.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports, SUCH=root.location&&root.location.search||'', AUS=/[?&]fi1?=0(?![0-9])/.test(SUCH);
var TAG=12000, STD=500, STICH=16*STD, ABGABE=19*STD+250, MAXT=59, MAXB=20000, V=1, M31=2147483647;

// ── Die Quellen. dateien = Türen (Dateiname ohne Ordner und .js), station = Nummer im Rundgang (null: liegt schon am Stand), staendig = zählt beim schlechtesten Verdiener mit ──
var QUELLEN=[
 {id:'arena',name:'Arena',dateien:['fremdarena','arena'],staendig:0,station:2,sektor:'sand'},
 {id:'turnier',name:'Tournaments',dateien:['arenaturnier','bogenturnier'],staendig:0,station:2,sektor:'sand'},
 {id:'raub',name:'Raids',dateien:['raubzug','angriffzug','angriff'],staendig:0,station:2,sektor:'raubgut'},
 {id:'strasse',name:'Highway robbery',dateien:['wegelager','wegheim','heimbringen','wegbeute'],staendig:0,station:2,sektor:'raubgut'},
 {id:'nacht',name:'Night work',dateien:['nachtzug','nachtlauf','nachtbuch'],staendig:0,station:2,sektor:'raubgut'},
 {id:'stand',name:'Weapon stall',dateien:['waffenstand'],staendig:1,station:3,sektor:'eisen'},
 {id:'kram',name:'Trinkets',dateien:['souvenirs'],staendig:1,station:3,sektor:'reste'},
 {id:'koepfe',name:'Heads',dateien:['koepfe'],staendig:0,station:3,sektor:'reste'},
 {id:'diebe',name:'Pickpockets',dateien:['diebe','diebregeln'],staendig:1,station:4,sektor:'raubgut'},
 {id:'maler',name:'Painters',dateien:['maler'],staendig:1,station:5,sektor:'kunst'},
 {id:'musik',name:'Musicians',dateien:['barde','auftritt'],staendig:1,station:6,sektor:'kunst'},
 {id:'tote',name:'Hall of the Dead',dateien:['totenfans'],staendig:1,station:7,sektor:'reste'},
 {id:'hehler',name:'The Fence',dateien:['lagerhaus'],staendig:0,station:1,sektor:'raubgut'},
 {id:'karren',name:'Carts',dateien:['fuhren','marktgerede','marktreise'],staendig:0,station:1,sektor:'vieh'},
 {id:'tiere',name:'Beasts',dateien:['wildfang','suchtrupp','hahnhof','hundfang','jagd','hatzzug','fpjagd','tierhandel','ochsenstall','tiertraining','zugtier','tiere','tierturnier'],staendig:0,station:8,sektor:'vieh'},
 {id:'boss',name:'The Creditors',dateien:['bossquest','trophaeen','kerker'],staendig:0,station:null,sektor:'plaene'},
 {id:'ziele',name:'Small goals',dateien:['ziele'],staendig:0,station:null,sektor:'plaene'},
 {id:'grom',name:'Grom, material',dateien:['schmied','waffen','ausruestung','waffenkammer'],staendig:0,station:null,sektor:'eisen'},
 {id:'leute',name:'New men',dateien:['gladiatoren'],staendig:0,station:null,sektor:'sand'},
 {id:'medicus',name:'Medicus',dateien:['eingriff','krankenhaus','assessment'],staendig:0,station:null,sektor:'sand'},
 {id:'intrige',name:'Persuasion',dateien:['dealwithit','hebel','buecher','handlungen'],staendig:0,station:null,sektor:'plaene'},
 {id:'komitee',name:'Committee plans',dateien:['komitee'],staendig:0,station:null,sektor:'plaene'},
 {id:'massnahme',name:'Silvius\u2019 ideas',dateien:['massnahmen'],staendig:0,station:null,sektor:'plaene'},
 {id:'alt',name:'Old park',dateien:['bau','waren','personen','ketten','karren','parks','lupanarpark','lupanar','lupanarbuch','komplettbau','einzelbau','handelskontor','drogenhebel','budenbetrieb','apotheke','bad-betrieb','rennen','parkkampf','parkturnier','parkbetrieb','parkgaeste','bruecke','theatershow','freiwillige','besucher','kampfgrube-betrieb','einkauf','totenhalle-betrieb','vicezelt','gelaendemodus','anschlussplan','gestaltung','einflussbau','trampel'],staendig:0,station:null,sektor:'sonst'},
 {id:'boot',name:'Found in a boot',dateien:[],staendig:0,station:null,sektor:'sonst'}];
// Eine Tür, mehrere Quellen: je Befehl; '-' gilt nur für Ausgaben. Kampfkauf (fremdKampf) ist Überredung, kein Arenagold.
var NACH_BEFEHL={gladiatoren:{glaBehandle:'medicus',glaEingriff:'medicus',bmProbe:'alt'},fremdarena:{'-fremdKampf':'intrige'}};
// Sondertüren neben schritt, befehl und tag
var EXTRA={eingriff:['buche'],ausruestung:['bogKauf'],hebel:['weltkern'],lupanarpark:['weltkern'],komitee:['buche']}, GLOBAL={AT3KOMITEE:'komitee'}, NICHT={kern:1,kassenbuch:1,weltkern:1,helfer:1};
var VON={},IDS={};QUELLEN.forEach(function(q){IDS[q.id]=1;q.dateien.forEach(function(d){VON[d]=q.id})});

// ── Zähler ──
var st=[],ar=[],ZL=null,rufe=0,fremd={},horch=null;
function tagVon(t){return Math.floor(t/TAG)}
function naechst(t){var d=tagVon(t)*TAG;return t<d+STICH?d+STICH:d+TAG}      // der nächste Uhr-Tick nach t: 16:00 Uhr oder Mitternacht
function neuBuch(z){return{v:V,alt:null,seit:tagVon(z.tick),d:tagVon(z.tick),n:naechst(z.tick),T:[],h:{},s:{ab:z.tick,q:{},fest:null},r:0,rq:[]}}
function startGold(){var B=root.AT3BAU;if(!B&&NODE){try{B=require('./bau.js')}catch(e){}}return B&&B.START_GOLD|0}
function quelleVon(datei,art,d){var n=NACH_BEFEHL[datei],q;if(n&&art){q=n[art]||(d<0&&n['-'+art]);if(q)return q}q=VON[datei];if(q)return q;
 if(datei!=='boot'){var e=fremd[datei]||(fremd[datei]=[0,0]);e[d>0?0:1]+=d>0?d:-d}return'boot'}
// Selten: es hat sich etwas geändert (oder es gibt noch kein Buch). g = Kassenstand jetzt
function buche(z,datei,art){var F=z.fi,b=z.bau;if(!F)F=z.fi=neuBuch(z);if(!b)return;var g=b.gold;if(typeof g!=='number'||g!==g)return;
 if(F.alt===null){var s=tagVon(z.tick);F.seit=s;     // die Kasse ist gerade erst entstanden: mitten in einer Tür (erste Buchung des Spiels) zählt ab dem Startgold, sonst (alter Spielstand) ab jetzt
  F.alt=st.length&&startGold()?startGold():g;if(F.alt===g)return}
 var d=g-F.alt;F.alt=g;if(!d)return;var q=quelleVon(datei,art,d),e=F.h[q]||(F.h[q]=[0,0]);
 if(d>0){e[0]+=d;F.s.q[q]=(F.s.q[q]||0)+d}else e[1]-=d;if(horch)horch(q,d,datei,art,z)}
function stempel(z,datei,art){var F=z.fi;if(F!==undefined&&F!==null){var b=z.bau;if(b===null||b===undefined||b.gold===F.alt)return}buche(z,datei,art)}
// Uhr: Tagesabschluss und Stichzeit. t = Tick, der gleich beginnt
function uhr(z,F,t){var k=0;while(t>=F.n&&k++<8){var e=F.n;
  if(e%TAG===0){F.T.push([F.d,F.alt===null?0:F.alt,F.h]);F.h={};F.d=e/TAG;if(F.T.length>MAXT)F.T.splice(0,F.T.length-MAXT);
   if(F.T.length>20&&JSON.stringify(F).length>MAXB)while(F.T.length>7&&JSON.stringify(F).length>MAXB)F.T.splice(0,4)}
  else F.s={ab:e,q:{},fest:{tag:tagVon(e),q:F.s.q}};
  F.n=naechst(e)}
 if(t>=F.n){F.d=tagVon(t);F.n=naechst(t)}}      // Uhr weit gesprungen: nichts erfinden

function huelle(P,f,datei){var a=P[f];if(typeof a!=='function'||a.fi)return;
 var h=function(){var z=arguments[0],n=st.length;if(typeof z==='function'&&f==='weltkern')z=z();if(!z||typeof z.tick!=='number')z=ZL;else ZL=z;rufe++;
  if(z)stempel(z,n?st[n-1]:'boot',n?ar[n-1]:'');st[n]=datei;ar[n]=typeof arguments[1]==='string'?arguments[1]:n?ar[n-1]:'';
  try{return a.apply(this,arguments)}finally{if(z)stempel(z,datei,ar[n]);st.length=n;ar.length=n}};
 h.fi=1;h.ohne=a;try{P[f]=h}catch(e){}}
function modul(P,datei){if(!P||(typeof P!=='object'&&typeof P!=='function')||NICHT[datei])return;var L=EXTRA[datei],i;huelle(P,'schritt',datei);huelle(P,'befehl',datei);huelle(P,'tag',datei);if(L)for(i=0;i<L.length;i++)huelle(P,L[i],datei)}
function nameVon(f){return String(f).split('?')[0].replace(/\\/g,'/').replace(/^.*\//,'').replace(/\.js$/,'')}
// Hintergrundkern: Kerndateien hängen sich als AT3… oder L4… an den Kern. Was seit dem letzten Blick dazukam, gehört der Datei, die gerade geladen wurde
var bekannt={},GL=/^(AT3|L4)[A-Z0-9_]+$/;
function globale(datei){var K=Object.keys(root),i,k;for(i=0;i<K.length;i++){k=K[i];if(bekannt[k]||!GL.test(k))continue;var P;try{P=root[k]}catch(e){continue}if(!P)continue;bekannt[k]=1;modul(P,GLOBAL[k]||datei||k.replace(/^(AT3|L4)/,'').toLowerCase())}}
var an_=0,DIR=NODE?require('path').dirname(__filename):'';
function an(){if(AUS)return;
 if(NODE){var Mo=require('module'),c=require.cache,f;for(f in c)if(f.indexOf(DIR)===0&&c[f]&&c[f].loaded)modul(c[f].exports,nameVon(f));
  if(!an_){var alt=Mo._extensions['.js'];Mo._extensions['.js']=function(m,datei){alt(m,datei);if(datei.indexOf(DIR)===0)modul(m.exports,nameVon(datei))}}}      // später geladene Dateien: Hülle sofort beim Laden
 globale('');
 if(typeof root.importScripts==='function'&&!root.importScripts.fi){var imp=root.importScripts,neu=function(){for(var i=0;i<arguments.length;i++){try{imp.call(root,arguments[i])}finally{globale(nameVon(arguments[i]))}}};neu.fi=1;root.importScripts=neu}
 an_=1}

// ── Schnittstelle ──
function jetzt(z){if(AUS||!z)return;var n=st.length;stempel(z,n?st[n-1]:'boot',n?ar[n-1]:'')}
function schluss(z,art){if(AUS||!z)return;ZL=z;if(art==='tick'){if(st.length){st.length=0;ar.length=0}stempel(z,'boot','');var F=z.fi;if(F&&z.tick+1>=F.n)uhr(z,F,z.tick+1)}else stempel(z,'boot',art||'')}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function kasse(z){var F=z&&z.fi,b=z&&z.bau,g=b&&typeof b.gold==='number'?b.gold:0;return{gold:g,reserve:F?F.r|0:0,seit:F?F.seit:z?tagVon(z.tick):0,stimmt:!b||(!!F&&F.alt===g)}}
function tage(z,n){var F=z&&z.fi,L=[],i;if(!F)return L;n=n>0?Math.min(60,n|0):60;for(i=Math.max(0,F.T.length-(n-1));i<F.T.length;i++)L.push({tag:F.T[i][0],kasse:F.T[i][1],q:kopie(F.T[i][2])});
 L.push({tag:F.d,kasse:kasse(z).gold,q:kopie(F.h)});return L}
function summe(z,quelle,n){var L=tage(z,n),ein=0,aus=0,i,q,e;for(i=0;i<L.length;i++)for(q in L[i].q)if(!quelle||q===quelle){e=L[i].q[q];ein+=e[0];aus+=e[1]}return{ein:ein,aus:aus,tage:L.length}}
var STATION={};QUELLEN.forEach(function(q){STATION[q.id]=q.station});
function sackAus(tag,Q,fest){var q={},s=0,S={},k;for(k in Q)if(Q[k]>0){q[k]=Q[k];s+=Q[k];if(STATION[k])S[STATION[k]]=1}return{tag:tag,summe:s,q:q,stationen:Object.keys(S).map(Number).sort(function(a,b){return a-b}),fest:fest}}
// Was Silvius heute trägt: ab 16:00 Uhr die eingefrorene Summe seit der Stichzeit davor, vorher (fest: 0) was bis jetzt für heute zusammenkam
function sack(z){var F=z&&z.fi;if(!F)return{tag:z?tagVon(z.tick):0,summe:0,q:{},stationen:[],fest:0};var f=F.s.fest,t=tagVon(z.tick);return f&&f.tag===t?sackAus(t,f.q,1):sackAus(t,F.s.q,0)}
// Gold im Sack und an den Stationen, noch nicht in der Schatzkammer (nur Anzeige): alles seit der Stichzeit, dazu der Sack von heute bis zur Abgabe um 19:30 Uhr
function unterwegs(z){var F=z&&z.fi,s=0,k;if(!F)return 0;for(k in F.s.q)s+=F.s.q[k];var f=F.s.fest;if(f&&f.tag===tagVon(z.tick)&&z.tick%TAG<ABGABE)for(k in f.q)s+=f.q[k];return s}
// Umbuchen zwischen Kasse und Rücklage: weder Einnahme noch Ausgabe. n > 0 wegschließen, n < 0 zurück. Je q genau einmal (zweites Mal: true, nichts geschieht)
function reserve(z,q,n){if(AUS||!z||!z.bau||typeof n!=='number'||n!==Math.floor(n)||!n||q==null)return false;jetzt(z);var F=z.fi,b=z.bau;if(!F||F.alt!==b.gold)return false;q=String(q).slice(0,40);
 if(F.rq.indexOf(q)>=0)return true;if(n>0?b.gold<n||F.r+n>M31:F.r<-n)return false;
 b.gold-=n;F.alt=b.gold;F.r+=n;b.zaehler=(b.zaehler|0)+1;F.rq.push(q);if(F.rq.length>32)F.rq.splice(0,F.rq.length-32);return true}

// ── Spielstand ──
function ganz(v,min){return typeof v==='number'&&v===Math.floor(v)&&v>=min&&v<=M31}
function zeilen(o,paar){if(!o||typeof o!=='object'||Array.isArray(o))return false;for(var k in o){var e=o[k];if(k.length>40)return false;if(paar?!(Array.isArray(e)&&e.length===2&&ganz(e[0],0)&&ganz(e[1],0)):!ganz(e,0))return false}return true}
function heil(d){if(!d||d.v!==V||!(d.alt===null||ganz(d.alt,-M31))||!ganz(d.seit,0)||!ganz(d.d,0)||!ganz(d.n,0)||!ganz(d.r,0)||!Array.isArray(d.T)||d.T.length>60||!zeilen(d.h,1))return false;
 for(var i=0;i<d.T.length;i++){var t=d.T[i];if(!Array.isArray(t)||t.length!==3||!ganz(t[0],0)||!ganz(t[1],-M31)||!zeilen(t[2],1))return false}
 var s=d.s;if(!s||!ganz(s.ab,0)||!zeilen(s.q,0)||!(s.fest===null||(s.fest&&ganz(s.fest.tag,0)&&zeilen(s.fest.q,0))))return false;
 return Array.isArray(d.rq)&&d.rq.length<=32&&d.rq.every(function(x){return typeof x==='string'&&x.length<=40})}
function stand(F){return F?kopie(F):undefined}
// Laden. Kaputt: still neu (eine lesbare Rücklage bleibt erhalten). Mit ?fi=0: Feld unberührt, nur die Rücklage zurück in die Kasse
function ausStand(d,z){var F=null,ok=false;try{ok=heil(d);if(ok)F=kopie(d);else if(d&&ganz(d.r,1)){F=neuBuch(z);F.r=d.r}}catch(e){F=null}
 if(F&&ok&&!AUS){var t=tagVon(z.tick);if(F.d>t){F.T=[];F.h={};F.d=t}else if(F.d<t){F.T.push([F.d,F.alt===null?0:F.alt,F.h]);F.h={};F.d=t;if(F.T.length>MAXT)F.T.splice(0,F.T.length-MAXT)}F.n=naechst(z.tick);
  ['m','p','t'].forEach(function(k){if(F[k]===null||typeof F[k]!=='object')delete F[k]})}
 if(AUS&&F&&F.r>0&&z.bau&&typeof z.bau.gold==='number'){z.bau.gold+=F.r;if(F.alt!==null)F.alt+=F.r;F.r=0}
 return F}

// ── Für den Hauptkern ──
function kennung(z){return z&&z.fi&&z.bau?Math.floor(z.tick/STD)+':'+(z.angewandt|0):''}      // höchstens einmal je Spielstunde und bei jedem Befehl
function meld(z){var F=z.fi,e=0,a=0,k,Mn=root.AT3MASSNAHMEN,l=[];for(k in F.h){e+=F.h[k][0];a+=F.h[k][1]}if(Mn&&Mn.laufend)try{l=Mn.laufend(z)||[]}catch(x){l=[]}
 return{gold:kasse(z).gold,reserve:F.r,heute:{tag:F.d,ein:e,aus:a},sack:sack(z),laufend:l}}
function frage(z,o){o=o||{};if(AUS||!z||!z.fi)return null;var n=o.tage>0?o.tage|0:60;
 if(o.was==='quelle'){var id=String(o.id||''),L=tage(z,n).map(function(d){return{tag:d.tag,ein:d.q[id]?d.q[id][0]:0,aus:d.q[id]?d.q[id][1]:0}});return{id:id,tage:L,summe:summe(z,id,n)}}
 if(o.was==='waren')return waren(z,n);      // FI10
 return{kasse:kasse(z),tage:tage(z,n),sack:sack(z),unterwegs:unterwegs(z),fehler:z.fi.p&&Array.isArray(z.fi.p)?z.fi.p.slice():[]}}
// FI10: Ware hinein und hinaus je Tag, für die Lagerhalle (LH). Liest nur, aus dem Protokoll des Lagers (z.lag.log: [Tag, Art, Ware, Menge, Wert, Name]) und aus z.lag.w.
// WARENWERT IST KEIN GOLD: nichts hiervon steht im Buch oder gehört zur Kasse; Gold entsteht erst beim Verkauf und steht dann bei der Quelle, die verkauft (hehler, karren, grom).
// rein = 'ein' Beute · 'her' unterwegs gekauft · 'zur' unverkauft zurück. raus = 'vk' am Stand verkauft · 'los' auf den Karren, zu Grom oder ins Futter. Je Tag und Ware eine Zeile.
// Das Protokoll hält nur die letzten 60 Zeilen: Tage vor ab sind unvollständig (teil: 1, lager: null). Steht LH1, kommen Summen und Lagerwert je Tag aus AT3LAGERHALLE.tage (z.lag.t) und reichen 60 Tage weit.
function waren(z,n){var L=z&&z.lag,t=tagVon(z.tick),wert=0,stueck=0,sorten=0,k,i,T=[],NA={},ab=0,von='protokoll',RE={ein:1,her:1,zur:1},RA={vk:1,los:1};n=n>0?Math.min(60,n|0):60;
 if(L&&L.w)for(k in L.w){wert+=L.w[k][1];stueck+=L.w[k][0];sorten++}
 for(i=Math.max(0,t-n+1);i<=t;i++)T.push({tag:i,rein:[],raus:[],ein:0,einWert:0,aus:0,ausWert:0,art:{},lager:null});
 var log=L&&Array.isArray(L.log)?L.log:[],t0=T[0].tag;if(log.length>=60)ab=log[0][0]+1;
 function zeile(Li,id,m,g){for(var j=0;j<Li.length;j++)if(Li[j][0]===id){Li[j][1]+=m;Li[j][2]+=g;return}Li.push([id,m,g])}
 for(i=0;i<log.length;i++){var e=log[i],d=T[e[0]-t0],r=RE[e[1]]?1:RA[e[1]]?0:-1;if(!d||r<0)continue;NA[e[2]]=e[5];zeile(r?d.rein:d.raus,e[2],e[3],e[4]);
  if(r){d.ein+=e[3];d.einWert+=e[4]}else{d.aus+=e[3];d.ausWert+=e[4]}var a=d.art[e[1]]||(d.art[e[1]]=[0,0]);a[0]+=e[3];a[1]+=e[4]}
 // Lagerwert am Tagesende: von heute rückwärts, solange das Protokoll lückenlos ist
 var w=wert;for(i=T.length-1;i>=0;i--){if(T[i].tag<ab){T[i].teil=1;continue}T[i].lager=w;w=w-T[i].einWert+T[i].ausWert}
 var H=root.AT3LAGERHALLE;if(H&&typeof H.tage==='function')try{var Z=H.tage(z,n)||[];for(i=0;i<Z.length;i++){var x=Z[i],y=Array.isArray(x)?x:x&&[x.tag,x.ein,x.einWert,x.aus,x.ausWert,x.wert],dd=y&&T[y[0]-t0];
   if(!dd||!ganz(y[1],0)||!ganz(y[2],0)||!ganz(y[3],0)||!ganz(y[4],0)||!ganz(y[5],0))continue;dd.ein=y[1];dd.einWert=y[2];dd.aus=y[3];dd.ausWert=y[4];dd.lager=y[5];von='halle'}}catch(f){}
 return{wert:wert,stueck:stueck,sorten:sorten,ab:ab,von:von,namen:NA,tage:T}}
function pruef(f){if(f!==undefined)horch=typeof f==='function'?f:null;return{fremd:kopie(fremd),rufe:rufe,tiefe:st.length}}      // nur für Tests und Werkzeuge: f(quelle, betrag, datei, befehl, z) hört jede Zeile mit

var K={AUS:AUS,TAG:TAG,STICH:STICH,ABGABE:ABGABE,QUELLEN:QUELLEN,an:an,jetzt:jetzt,schluss:schluss,kasse:kasse,tage:tage,summe:summe,sack:sack,unterwegs:unterwegs,reserve:reserve,
 stand:stand,ausStand:ausStand,kennung:kennung,meld:meld,frage:frage,waren:waren,pruef:pruef};
if(NODE)module.exports=K;root.AT3KASSENBUCH=K;
})(typeof self!=='undefined'?self:typeof globalThis!=='undefined'?globalThis:this);
