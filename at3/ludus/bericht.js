// WAS DIE DATEI TUT: Tagesbericht des Ludus (LUDUSBAU_FAHRPLAN.md, Schritt LB2). Nach jedem Tageswechsel erscheint auf dem Spielfeld eine Karte (Rattenpergament, englisch,
// schwarzer Humor): je Gladiator Gelerntes (vorher → nachher), Übungskämpfe mit Sieger, Schießen, Medicus und Heilung über Nacht, Käufe, neue Waren, Gefallene.
// Name antippen = Figur im Feld zeigen. Die letzten 7 Berichte hängen an der Anschlagtafel auf dem Hofplatz (Ort 'notice-board' über dem Bild sf1-tafel, ohne Platzhalter).
// Weltkern-Teil (schritt, alle 100 Ticks aus weltkern.js): sammelt am Tag nur aus vorhandenen Meldungen (a.meld: Kauf, Medicus, Rekrut) und wer verschwunden ist (gefallen).
// Nach dem Tageswechsel wartet der Bericht, bis die Heilung übernommen (a.hl) und das Training eingetragen ist (AT3TRAINING.letzter, LB1a), spätestens bis zum nächsten
// Tageswechsel. Dann kommt er in den Spielstand z.trb = {h: heute, p: wartet, L: [höchstens 7 Berichte]} (optional, alte Stände ohne trb laden unverändert).
// Schießübung (LB1b): liest AT3TRAINING.letzter(z).schiessen = [{pid, schuesse, treffer}], wenn es da ist; Gelerntes daraus steht wie beim Kampf in lern.
// UG2a: blaue Flecken aus AT3TRAINING.letzter(z).blau = [[pid, verlorene Gesundheit]] → optionales Feld v; Heilung, die nur die Flecken vom Vortag zurücknimmt (p.bl), steht nicht im Bericht.
// UG2b: wo jeder geübt hat, aus AT3TRAINING.letzter(z).bereiche und .befehl → optionales Feld o = [[pid, 1 = auf Befehl, bereich, bereich …]], meiste Abschnitte zuerst.
// WS3: Beute aus Überfällen, aus a.ang.beute (angriffzug.js) → optionales Feld a = [{ort, n, teile:[[Sorte, Zahl]], rez:[Rezeptkennung]}]. WS8: dazu bw = [Name, Sorte, Besitzer], die Waffe des Berüchtigten. NG6: dazu tr = {von, L:[Name]}, was in der Truhe des Berüchtigten lag (truhen.js), eine Zeile.
// WK5: am Marktstand verkaufte Waffen, aus z.wv.tage (waffenstand.js) → optionales Feld d = [Stücke, Gold], eine Zeile.
// TH8: Opfergeld der Toten (totenfans.js fuerBericht) → optionales Feld of = [Gold, Besucher, besuchte Gräber], eine Zeile.
// HU6c: gekaufte, verkaufte und gefallene Hähne (hahn/hahnhof.js fuerBericht) → optionales Feld hu = {k:[[Name, Gold]], v:[[Name, Gold]], x:[Name]}. ?hu=0 und ?hu6=0 aus.
// BD8: Einnahmen des Barden (barde.js z.bd: tag und T) → optionales Feld ba = [Hundertstel Gold, Beschimpfungen, Spucker], eine Zeile. ?bd=0 und ?bd8=0 aus.
// TD7: Zahlen der Taschendiebe (diebe.js z.td: tag und vor) → optionales Feld di = [geklappt, leer, entwischt, verprügelt, Gegenstände, Gold, Finderlohn, vom Hehler], höchstens zwei Zeilen. ?td=0 und ?td7=0 aus.
// TF8: Suchtrupp von Septimus Rabies (suchtrupp.js z.gla.su): Heimkehr des Tages → optionales Feld su = [{k: Klasse, g: Grund, f: [[Tierart, ☠, Platz, Gold]], n: Heimgekehrte}], noch unterwegs → sd = [Klasse, Tage]. ?tf=0 und ?tf8=0 aus.
// ML6: Bilder am Markt, aus z.ml.tag und dem Zaun (maler.js) → optionales Feld ml = [verkauft, Gold, übrig geblieben], eine Zeile. ?ml6=0 und ?ml=0 aus.
// WS10: Groms Material (schmied.js z.smi.n9.frisch: Stücke dieses Tags ohne Geschenke) → optionales Feld sm = {n: Stücke, g: Gold, l: Warenwert aus dem Lagerhaus, w: [[Ware, Menge]]}, eine Zeile. ?ws10=0, ?ws9=0 und ?ws=0 aus.
// WL11: Überfälle der Wegelagerer (z.gla.wl.log) → optionales Feld wl, Zahlen, Text und Prüfung in wegbericht.js. ?wl=0 und ?wl11=0 aus.
// NA13: Nachtarbeit (z.gla.na.letzt) und Nachtschule (training.js letzter(z).nacht) → optionale Felder na und ns, alles in nachtbericht.js. ?na=0 und ?na13=0 aus.
// CE5: neue und verlorene Haken der Liste „Cage 'Em All“ (tieralbum.js z.gla.ce) → optionales Feld al = {n:[[Name, 0–3]], w:[[Name, 0–3]]} (1 Männchen, 2 Weibchen, 3 Hahn), je Haken eine Zeile.
//   Verglichen wird mit dem gemerkten Stand der Haken im laufenden Tag (h.ak, im Spielstand, höchstens rund 4 KB). Alte Spielstände melden nichts, was schon da war. ?ce=0, ?ce1=0 und ?ce5=0 aus.
// BG6: neue Insassen des Kerkers (kerker.js z.bg) → optionales Feld bo = [Kennung], je Kopf eine Zeile; verglichen mit h.gk (Insassen beim letzten Blick, höchstens 90 Kennungen). ?bg=0 und ?bg6=0 aus.
// HR7: eigene Hunde beim Hunderennen, aus rennturnier.js z.hrt → optionales Feld hr = {a: Rennart, g: Gold, d: [[Name, 0 Vorlauf | 1 Halbfinale | 3 letzte Runde | 9 daheim, Platz, weiter]]}, eine Zeile; Text in rennen/turnier-ui.js. ?hr7=0 und ?hr=0 aus.
// LH10: Lager in einer Zeile, aus den Tageswerten z.lag.t (lagerhaus.js) → optionales Feld wz = [Zugang, Abgang, Lagerwert am Tagesende]; ersetzt in der Anzeige die Aufzählung w, alte Berichte ohne wz zeigen ihre weiter. ?lh=0, ?lh1=0 und ?lh10=0: wieder die Aufzählung.
// UG8: Kam das Training erst nach dem Bericht seines Tags an (langsames Gerät, viele Gladiatoren), wird es dort nachgetragen (nachtrag), damit Tafel und Anschlagtafel nichts auslassen.
// UG6: Panne des Tages (panne): aus Tag und Feld o ausgelost, wer und welche Szene; nichts gespeichert, gleicher Bericht = gleiche Panne. keller-szenen.js spielt dieselbe am selben Tag unten vor. ?ug6=0 aus.
// Hauptkern-Teil: Ereignis at3:tagesbericht (kernstart.js) zeigt die Karte, kern().berichtDaten() holt alle Berichte. Texte in sprache/bericht-en.json.
// Kosten: nichts je Bild; im Weltkern alle 100 Ticks ein Durchgang über die eigenen Gladiatoren, wächst nicht mit der Welt. Es wird nur gelesen, nie etwas am Spiel geändert.
// Notausschalter ?lb2=0 (oder ?lb=0): kein Bericht, Anschlagtafel nur Zierde wie vorher.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&](lb|lb2)=0\b/.test(root.location.search||''));
var HU6=!(root.location&&/[?&]hu6?=0(?![0-9])/.test(root.location.search||''));
var BD8=!(root.location&&/[?&]bd8?=0(?![0-9])/.test(root.location.search||''));
var TD7=!(root.location&&/[?&]td7?=0(?![0-9])/.test(root.location.search||''));
var WS10=!(root.location&&/[?&]ws(9a?|10|2|0)?=0(?![0-9])/.test(root.location.search||''));
var ML6=!(root.location&&/[?&]ml6?=0(?![0-9])/.test(root.location.search||''));
var SUT=!(root.location&&/[?&]tf(8|3a?)?=0(?![0-9])/.test(root.location.search||'')),KLS=['wildhund','wolf','baer','rind','katze'],GRD=['caught','fought','dead','recalled','none','range','spared','passed'],WOH=['beastrium','zwinger','stall','rabies'];
var BG6=!(root.location&&/[?&]bg6?=0(?![0-9])/.test(root.location.search||''));
var CE5=!(root.location&&/[?&]ce[15]?=0(?![0-9])/.test(root.location.search||''));
var TK12=!(root.location&&/[?&]tk(12)?=0(?![0-9])/.test(root.location.search||''));
var HR7=!(root.location&&/[?&]hr7?=0(?![0-9])/.test(root.location.search||''));
var TAG=12000,MAXL=7,MAXP=160,MAXE=40,MAXW=120,MAXK=96,MAXV=200,MAXB=8,ORTE=['dummies','range','strength','pit','wall','course','beam','fists','benches'];
var PANNEN={dummies:['dreh','sorry','nickerchen'],range:['geladen','dienstag','blind'],strength:['regret','fuss','stuetze'],pit:['griff','doppelt','gruss','goldzahn'],wall:['duft','schildkroete'],course:['anlauf','kopfueber','sackritt'],beam:['angeln','ruhig'],fists:['mauer','selbst','tanz'],benches:['puppenschlaf','brei','wecken']};
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length>0&&s.length<=n}
function kurz(s){return String(s||'?').slice(0,80)}

// ── Weltkern und Node ──
function heute(d,a){var h={t:d,ab:0,r:{},hp:{},b:[],m:[],x:[],N:{}};if(a)merke(h,a);return h}
function merke(h,a){h.r={};h.hp={};for(var id in a.per){var p=a.per[id];if(!p||!p.g||p.g.dead)continue;h.r[id]=kurz(p.g.name);h.hp[id]=p.hp==null?100:Math.round(p.hp)}}
// Ereignisse seit der letzten Prüfung: Meldungen mit Tick in [h.ab, bis), danach wer fehlt. Alle Wege, auf denen ein Gladiator die Liste verlässt, sind Todesfälle (arena, fremdarena, angriffzug, beastmaster, hundfang).
function sammle(z,a,h,bis){(a.meld||[]).forEach(function(m){if(!m||!m.ok||!(m.tick>=h.ab&&m.tick<bis)||m.id==null||!a.per[m.id]&&!h.r[m.id])return;
  if(m.med){if(h.m.length<MAXE){h.m.push([m.id|0,m.tier|0,m.kosten|0]);h.N[m.id]=kurz(m.name)}return}
  if(m.rk){if(h.b.length<MAXE){h.b.push([m.id|0,1]);h.N[m.id]=kurz(m.name)}return}
  if(m.arena||m.bm||m.ende||!m.name||!ganz(m.id,1,1e9)||Object.keys(m).some(function(k){return['tick','ok','id','name'].indexOf(k)<0}))return;   // Kauf: genau {tick, ok, id, name}
  if(h.b.length<MAXE){h.b.push([m.id,0]);h.N[m.id]=kurz(m.name)}});
 (a.ang&&a.ang.beute||[]).forEach(function(b){if(b.tick>=h.ab&&b.tick<bis&&(h.a||(h.a=[])).length<MAXB)h.a.push(kopie({ort:kurz(b.ort),n:b.n,teile:b.teile,rez:b.rez,tr:b.tr,bw:b.bw}))});
 var l=SUT&&a.su&&a.su.letzt;if(l&&l.tag===h.t&&KLS.indexOf(l.klasse)>=0&&(h.su||(h.su=[])).length<MAXB&&!h.su.some(function(e){return e.q===l.q}))h.su.push({q:String(l.q).slice(0,40),k:l.klasse,g:l.leer?'dead':GRD.indexOf(l.grund)>=0?l.grund:'fought',n:l.heim|0,f:(l.fang||[]).slice(0,MAXB).map(function(f){return[kurz(f.name),f.skulls|0,WOH.indexOf(f.wo)>=0?f.wo:'rabies',f.gold|0]})});      // TF8
 for(var id in h.r)if(!a.per[id]&&h.x.length<MAXE)h.x.push(h.r[id]);
 var mt=ML6&&z.ml&&z.ml.tag;if(mt&&mt.d===h.t){mt=[mt.n|0,mt.gold|0,(z.ml.zaun||[]).filter(function(b){return b.tag===h.t}).length];if(mt[0]||mt[2])h.ml=mt;else delete h.ml}      // ML6: vor dem Tageswechsel, danach zählt maler.js neu
 insassen(z,h);album(z,a,h);merke(h,a);h.ab=bis}
// BG6: h.gk = Insassen des Kerkers beim letzten Blick (Kennungen). Der erste Blick meldet nichts, alte Spielstände bleiben still
function insassen(z,h){if(!BG6)return;var L=(z.bg&&z.bg.L||[]).map(function(e){return e.id});if(h.gk)L.forEach(function(id){if(h.gk.indexOf(id)<0&&(h.bo||(h.bo=[])).length<MAXB)h.bo.push(id)});h.gk=L}
// CE5: h.ak = Haken beim letzten Blick. Solange alte Tiere ihr Geschlecht erst nachgetragen bekommen (h.ao), wird nur mitgeschrieben, nicht gemeldet
function tierName(k){var AL=root.AT3TIERALBUM,H=root.AT3HAHN,m=/^(.*?)(?::([mw]))?$/.exec(k),i=m[1],x;if(/^hahn\./.test(i)){i=i.slice(5);x=H&&H.nach&&H.nach[i];return[kurz(x&&x.name||i),3]}x=AL&&AL.katalog?AL.katalog().nach[i]:null;return[kurz(x?x.name:i),m[2]==='m'?1:m[2]==='w'?2:0]}
function album(z,a,h){if(!CE5)return;var B=a.ce&&a.ce.a,T=a.wf&&a.wf.tiere||[];
 if(!B){if(!h.ak&&!T.length&&!(z.dwi&&z.dwi.zw&&z.dwi.zw.length)&&!(a.hu&&a.hu.r&&a.hu.r.length))h.ak=[];return}
 var K=Object.keys(B),offen=T.some(function(t){return t.art!=='stier'&&t.weib!==0&&t.weib!==1});
 if(h.ak&&!h.ao){var da={};h.ak.forEach(function(k){da[k]=1});var n=K.filter(function(k){return !da[k]}),w=h.ak.filter(function(k){return !Object.prototype.hasOwnProperty.call(B,k)});
  if(n.length||w.length){var R=h.al||(h.al={n:[],w:[]});n.forEach(function(k){if(R.n.length<MAXE)R.n.push(tierName(k))});w.forEach(function(k){if(R.w.length<MAXE)R.w.push(tierName(k))})}else if(!offen)return}
 h.ak=K;if(offen)h.ao=1;else delete h.ao}
// WS10: was Grom an diesem Tag verbraucht hat. Steht zehn Tage in seiner eigenen Liste, darum wird hier nichts mitgeschrieben; Geschenktes (g) kostete nichts
function schmiedMaterial(z,d){var N=WS10&&z.smi&&z.smi.n9,SM=root.AT3SCHMIED||(typeof module!=='undefined'&&module.exports?require('../schmied.js'):null);if(!N||!SM||SM.AUS||SM.AUS9)return null;var S={n:0,g:0,l:0,w:[]},M={};
 N.frisch.forEach(function(e){if(e.tag!==d||e.g)return;S.n++;S.g+=e.gold|0;(e.mat||[]).forEach(function(x){var w=M[x[0]];if(!w)S.w.push(w=M[x[0]]=[x[0],0]);w[1]+=x[1];S.l+=x[2]*(SM.WARE[x[0]]|0)})});
 if(!S.n)return null;S.w.sort(function(a,b){return b[1]*SM.WARE[b[0]]-a[1]*SM.WARE[a[0]]||(a[0]<b[0]?-1:1)});return S}
// TK12: eigene Tiere im Tierturnier, aus tierturnier.js z.tkt → optionales Feld tk = {f: Form, g: Gold, h: 1 = Tag der Heimkehr, d: [[Name, Siege, 0 aus | 1 alles gewonnen | 2 morgen weiter | 3 tot | 9 daheim]]}, eine Zeile; Text in tierring/turnier-ui.js. ?tk12=0, ?tk=0 aus.
// The Ark hat zwei Tage: Wer unter zwei Siegen blieb, schied am ersten aus und steht am zweiten nicht noch einmal da. Gelesen wird erst beim Schreiben des Berichts
function tierzeile(z,d){var T=z.tkt,R=null;if(!TK12||!T||T.roh)return null;
 function zeile(form,tag,L,g,st){var ark=form==='ark',zwei=ark&&d===tag+1;if(d!==tag&&!zwei)return null;L=L.filter(function(x){return x.k>0&&!(zwei&&x.s<2)}).map(function(x){return[kurz(x.nm),x.s,x.tot&&(!ark||zwei===(x.k>2))?3:ark&&!zwei&&x.s>=2?2:x.p?1:0]});return L.length?{f:form,g:g,h:0,d:L.slice(0,2)}:null}
 if(T.st&&T.st!=='hin'){var L=[];(T.ringe||[]).forEach(function(Q){(Q.t&&Q.t.F||[]).forEach(function(P,i){if(P.e)L.push({nm:P.nm,k:P.k|0,s:P.s|0,p:Q.zu&&Q.sg===i?1:0,tot:P.tot?1:0})})});R=zeile(T.form,T.tag,L,0)}
 var l=T.letzt;if(!R&&l&&Array.isArray(l.tiere)&&!l.aus){R=zeile(l.form,l.tag,l.tiere.map(function(x){return{nm:x.name,k:x.kaempfe,s:x.siege,p:x.platz,tot:x.tot}}),0);
  if(!R&&l.heim===d&&l.tiere.some(function(x){return x.kaempfe>0}))R={f:l.form,g:l.gold|0,h:1,d:l.tiere.slice(0,2).map(function(x){return[kurz(x.name),x.siege|0,x.tot?3:9]})}}
 return R}
function gutTier(o){return o==null||typeof o==='object'&&['bite','last','dinner','ark'].indexOf(o.f)>=0&&ganz(o.g,0,2e9)&&(o.h===0||o.h===1)&&Array.isArray(o.d)&&o.d.length>=1&&o.d.length<=2&&o.d.every(function(e){return Array.isArray(e)&&e.length===3&&txt(e[0],80)&&ganz(e[1],0,9)&&[0,1,2,3,9].indexOf(e[2])>=0})}
// HR7: wie weit die eigenen Hunde an diesem Tag kamen (Finale von Tag 26 zählt am Tag danach), sonst die Heimkehr. Gelesen wird erst beim Schreiben des Berichts, nichts wird mitgeschrieben
function rennzeile(z,d){var T=z.hrt,R=null;if(!HR7||!T||T.roh)return null;[T.st?T:null,T.letzt].forEach(function(o){if(R||!o||!Array.isArray(o.erg)||!Array.isArray(o.eig))return;var gr=o.form==='gross',ende=gr?2:o.form==='tag'?1:0,L=[];
  o.eig.forEach(function(id,nr){var x=null;o.erg.forEach(function(e){var b=e.i.indexOf(nr);if(b>=0&&d===o.tag+(gr&&e.r===2?1:0))x=[kurz(o.nm[nr]),e.r===ende?3:e.r,e.p[b],e.w&&e.w.indexOf(b)>=0?1:0]});if(x)L.push(x)});
  if(!L.length&&o===T.letzt&&o.heim===d&&!o.aus&&o.erg.length)L=o.hunde.filter(function(h){return !h.raus}).map(function(h){return[kurz(h.name),9,h.platz|0,0]});if(L.length)R={a:o.art,g:L[0][1]===9?o.gold|0:0,d:L}});return R}
function gutRennen(o){return o==null||typeof o==='object'&&['dash','mile','long','weight'].indexOf(o.a)>=0&&ganz(o.g,0,2e9)&&Array.isArray(o.d)&&o.d.length>=1&&o.d.length<=2&&o.d.every(function(e){return Array.isArray(e)&&e.length===4&&txt(e[0],80)&&[0,1,3,9].indexOf(e[1])>=0&&ganz(e[2],0,8)&&(e[3]===0||e[3]===1)})}
function training(){return root.AT3TRAINING||null}
function z10(v){return Math.round(v*10)}
// Gelerntes eines Gladiators: Körperteile je Eigenschaft zum Mittel zusammengefasst ([pfad, vorher×10, nachher×10, Teile]), sonst Wert für Wert; nur was sich sichtbar bewegt hat
function lernListe(L){var B={},R=[];(L||[]).forEach(function(e){var pf=String(e[0]),v=+e[1],n=+e[2];if(!(n>v))return;
  if(pf.indexOf('body:')===0){var k=pf.slice(pf.lastIndexOf('.')+1),b=B[k]||(B[k]=[0,0,0]);b[0]+=v;b[1]+=n;b[2]++}else if(z10(n)>z10(v)&&pf.length<=40)R.push([pf,z10(v),z10(n)])});
 for(var k in B){var b=B[k],v=z10(b[0]/b[2]),n=z10(b[1]/b[2]);if(n>v)R.push(['body:'+k.slice(0,30),v,n,b[2]])}
 R.sort(function(x,y){return(y[2]-y[1])-(x[2]-x[1])||(x[0]<y[0]?-1:1)});return R.slice(0,MAXW)}
function waren(z,t){var L=z.lag&&z.lag.log||[],M={},R=[];L.forEach(function(e){if(e[0]!==t||e[1]!=='ein')return;var x=M[e[2]];if(!x){x=M[e[2]]=[String(e[5]||e[2]).slice(0,40),0,0];R.push(x)}x[1]+=e[3]|0;x[2]+=e[4]|0});return R.slice(0,MAXE)}
function baue(z,a,p,E){var R={t:p.t,n:Object.keys(p.r).length,N:{},l:[],k:[],s:[],h:p.h||[],m:p.m,b:p.b,w:waren(z,p.t),x:p.x,f:0};
 function name(id){if(R.N[id])return;var q=a.per[id];R.N[id]=q&&q.g?kurz(q.g.name):p.N[id]||p.r[id]||'?'}
 if(E){R.f=E.fehler?1:0;
  (E.kaempfe||[]).slice(0,MAXK).forEach(function(k){R.k.push([k.a|0,k.b|0,k.nur?1:0,k.sieger|0,k.punkte?1:0]);name(k.a);name(k.b)});
  Object.keys(E.lern||{}).slice(0,MAXP).forEach(function(id){var L=lernListe(E.lern[id]);if(L.length){R.l.push([+id,L]);name(id)}});
  (Array.isArray(E.schiessen)?E.schiessen:[]).slice(0,MAXP).forEach(function(s){var n=s&&s.schuesse|0;if(s&&s.pid&&n>0){R.s.push([s.pid|0,n,Math.max(0,Math.min(n,s.treffer|0))]);name(s.pid)}})}
 else R.f=2;
 if(E&&Array.isArray(E.blau)&&E.blau.length){R.v=E.blau.slice(0,MAXV).map(function(e){name(e[0]);return[e[0]|0,e[1]|0]}).sort(function(x,y){return y[1]-x[1]||x[0]-y[0]})}
 if(E&&E.bereiche){var OB=E.bereiche,bf=E.befehl||[];R.o=Object.keys(OB).slice(0,MAXV).map(function(id){name(id);return[+id,bf.indexOf(+id)>=0?1:0].concat(Object.keys(OB[id]).filter(function(b){return ORTE.indexOf(b)>=0}).sort(function(x,y){return OB[id][y]-OB[id][x]||ORTE.indexOf(x)-ORTE.indexOf(y)}))}).filter(function(e){return e.length>2});if(!R.o.length)delete R.o}
 if(p.a)R.a=p.a;if(p.bo)R.bo=p.bo;if(p.al)R.al=p.al;if(p.ml)R.ml=p.ml;
 if(p.su&&p.su.length)R.su=p.su;var su=SUT&&a.su&&a.su.t,sd=su?p.t-Math.floor(su.los/TAG)+1:0;if(sd>0&&KLS.indexOf(su.klasse)>=0)R.sd=[su.klasse,sd];      // TF8
 var TB=root.AT3TOTENBUCH;if(TB&&TB.zahl){var ne=[];for(var i=TB.zahl(z)-1;i>=0&&ne.length<MAXE;i--){var x=TB.eintrag(z,i);if(!x||x.t<p.t)break;if(x.t===p.t)ne.unshift(kurz(x.n))}if(ne.length)R.e=ne}      // TH7: neu in der Halle der Toten (Totenbuch), optionales Feld e
 var AS2=root.AT3ASSESS,as=AS2&&z.kh?AS2.fuerBericht(z,p.t):[];if(as.length){R.as=as.slice(-MAXP);R.as.forEach(function(e){name(e[0])})}      // KH2: heute geprüft, optionales Feld as
 var vk=(z.wv&&z.wv.tage||[]).filter(function(e){return e.tag===p.t})[0];if(vk&&vk.n>0)R.d=[vk.n,vk.gold];      // WK5: am Marktstand verkauft
 var sm=schmiedMaterial(z,p.t);if(sm)R.sm=sm;      // WS10
 var hr=rennzeile(z,p.t);if(hr)R.hr=hr;      // HR7
 var tz=tierzeile(z,p.t);if(tz)R.tk=tz;      // TK12
 var TF8=root.AT3TOTENFANS,of=TF8&&TF8.fuerBericht(z,p.t);if(of)R.of=of;      // TH8
 var MO8=root.AT3ORDENKASSE,or=MO8&&MO8.fuerBericht(z,p.t);if(or)R.or=or;      // MO8: Aufschlag der Mönche, optionales Feld or = [gesammelt, abgeliefert, Tonart] in Hundertstel Gold
 var HH=root.AT3HAHNHOF,hu=HU6&&HH&&HH.fuerBericht&&HH.fuerBericht(z,p.t);if(hu)R.hu=hu;      // HU6c
 var ba=BD8&&z.bd&&(z.bd.T||[]).concat(z.bd.tag||[]).filter(function(e){return e.d===p.t&&(e.g||e.sch||e.sp)})[0];if(ba)R.ba=[ba.g,ba.sch,ba.sp];      // BD8
 var di=TD7&&z.td&&[z.td.vor,z.td.tag].filter(function(e){return e&&e.d===p.t})[0];if(di){di=[di.ok,di.leer,di.ent,di.pr,di.ding,di.gold,di.lohn,di.hehl];if(di.some(Boolean))R.di=di}      // TD7
 var summe=function(e){return e[1].reduce(function(s,x){return s+x[2]-x[1]},0)};R.l.sort(function(x,y){return summe(y)-summe(x)||x[0]-y[0]});
 R.h.concat(R.m,R.b).forEach(function(e){name(e[0])});return R}
// einmal je 100 Ticks; gibt den fertigen Bericht zurück oder null
function schritt(z){if(AUS||!z)return null;var a=z.gla;if(!a||!a.platz)return null;var d=Math.floor(z.tick/TAG),T=z.trb||(z.trb={h:null,p:null,L:[]}),neu=null;
 if(!T.h){T.h=heute(d,a);T.h.ab=z.tick;insassen(z,T.h);album(z,a,T.h);return null}
 if(T.h.t<d){sammle(z,a,T.h,(T.h.t+1)*TAG);if(T.p)neu=fertig(z,a,T,null);T.p=T.h;T.p.h=null;T.h=heute(d,a);T.h.ab=d*TAG;if(T.p.gk){T.h.gk=T.p.gk;delete T.p.gk}if(T.p.ak){T.h.ak=T.p.ak;delete T.p.ak}if(T.p.ao){T.h.ao=1;delete T.p.ao}}
 sammle(z,a,T.h,z.tick);nachtrag(z,a,T);
 if(T.p){var p=T.p;if(!p.h&&a.hl>=d){p.h=[];for(var id in p.hp){var q=a.per[id];if(!q||p.h.length>=MAXP)continue;var n=q.hp==null?100:Math.round(q.hp);if(n>p.hp[id]+(q.bl&&q.trt===p.t-1?q.bl:0)||q.ruht)p.h.push([+id,p.hp[id],Math.max(n,0),q.ruht?1:0])}}
  if(p.h){var G=training(),E=G&&G.letzter?G.letzter(z):null,aus=!G||(G.aus&&G.aus());if(aus)neu=fertig(z,a,T,{});else if(E&&E.tag>=p.t&&!(G.laeuft&&G.laeuft(z)))neu=fertig(z,a,T,E.tag===p.t?E:null)}}
 return neu}
function nachtrag(z,a,T){var G=null,L=null;T.L.forEach(function(R){if(R.f!==2)return;if(!L){G=training();L=G&&G.letzter?(G.nachgeholt?G.nachgeholt(z):[]).concat(G.letzter(z)||[]):[]}
  var E=L.filter(function(e){return e&&e.tag===R.t&&!e.fehler})[0];if(!E)return;var X=baue(z,a,{t:R.t,r:{},N:R.N,h:R.h||[],m:R.m||[],b:R.b||[],x:R.x||[]},E);['l','k','s','v','o','f'].forEach(function(k){if(X[k]!=null)R[k]=X[k]});for(var id in X.N)if(!R.N[id])R.N[id]=X.N[id]})}
function fertig(z,a,T,E){var R=baue(z,a,T.p,E);T.p=null;T.L.push(R);if(T.L.length>MAXL)T.L.splice(0,T.L.length-MAXL);return R}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function stand(T){return kopie({v:1,h:T.h,p:T.p,L:T.L})}
// kaputte Teile fallen allein weg, der Spielstand lädt trotzdem
function zahlen(L,n,max){return Array.isArray(L)&&L.length<=max&&L.every(function(e){return Array.isArray(e)&&e.length===n&&e.every(function(v){return ganz(v,-1e9,1e9)})})}
function namen(N){return !!N&&typeof N==='object'&&!Array.isArray(N)&&Object.keys(N).every(function(k){return /^\d+$/.test(k)&&txt(N[k],80)})}
function worte(L){return Array.isArray(L)&&L.length<=MAXE&&L.every(function(s){return txt(s,80)})}
function gutBeute(L){return L==null||Array.isArray(L)&&L.length<=MAXB&&L.every(function(b){return !!b&&(b.bw==null||Array.isArray(b.bw)&&b.bw.length===3&&txt(b.bw[0],40)&&txt(b.bw[1],20)&&typeof b.bw[2]==='string'&&b.bw[2].length<=80)&&txt(b.ort,80)&&ganz(b.n,1,99)&&Array.isArray(b.teile)&&b.teile.length<=36&&b.teile.every(function(e){return Array.isArray(e)&&e.length===2&&txt(e[0],20)&&ganz(e[1],1,99)})&&Array.isArray(b.rez)&&b.rez.length<=36&&b.rez.every(function(r){return txt(r,60)})&&(b.tr==null||typeof b.tr==='object'&&typeof b.tr.von==='string'&&b.tr.von.length<=80&&Array.isArray(b.tr.L)&&b.tr.L.length>0&&b.tr.L.length<=84&&b.tr.L.every(function(n){return txt(n,60)}))})}
function gutSuche(L){return L==null||Array.isArray(L)&&L.length<=MAXB&&L.every(function(e){return !!e&&KLS.indexOf(e.k)>=0&&GRD.indexOf(e.g)>=0&&ganz(e.n,0,99)&&Array.isArray(e.f)&&e.f.length<=MAXB&&e.f.every(function(f){return Array.isArray(f)&&f.length===4&&txt(f[0],80)&&ganz(f[1],0,5)&&WOH.indexOf(f[2])>=0&&ganz(f[3],0,1e9)})})}
function gutAlbum(o){var P=function(L){return Array.isArray(L)&&L.length<=MAXE&&L.every(function(e){return Array.isArray(e)&&e.length===2&&txt(e[0],80)&&ganz(e[1],0,3)})};return o==null||!!o&&P(o.n)&&P(o.w)}
function gutMaler(L){return L==null||zahlen([L],3,1)&&L.every(function(v){return v>=0})}
function gutSchmied(o){return o==null||typeof o==='object'&&ganz(o.n,1,100)&&ganz(o.g,0,1e9)&&ganz(o.l,0,1e9)&&Array.isArray(o.w)&&o.w.length<=12&&o.w.every(function(e){return Array.isArray(e)&&e.length===2&&txt(e[0],40)&&ganz(e[1],0,1e9)})}      // WS10
function gutBoss(L,n){return L==null||Array.isArray(L)&&L.length<=n&&L.every(function(k){return txt(k,40)})}      // BG6
function gutTag(h){return !!h&&gutBoss(h.gk,90)&&gutBoss(h.bo,MAXB)&&gutMaler(h.ml)&&gutAlbum(h.al)&&(h.ak==null||Array.isArray(h.ak)&&h.ak.length<=2000&&h.ak.every(function(k){return txt(k,50)}))&&gutBeute(h.a)&&gutSuche(h.su)&&ganz(h.t,0,1e9)&&ganz(h.ab,0,1e13)&&namen(h.r)&&namen(h.N)&&!!h.hp&&typeof h.hp==='object'&&Object.keys(h.hp).every(function(k){return /^\d+$/.test(k)&&ganz(h.hp[k],-1e4,1e4)})&&zahlen(h.b,2,MAXE)&&zahlen(h.m,3,MAXE)&&worte(h.x)&&(h.h==null||zahlen(h.h,4,MAXP))}
function gutOrte(L){return Array.isArray(L)&&L.length<=MAXV&&L.every(function(e){return Array.isArray(e)&&e.length>2&&e.length<=2+ORTE.length&&ganz(e[0],1,1e9)&&ganz(e[1],0,1)&&e.slice(2).every(function(b){return ORTE.indexOf(b)>=0})})}
function gutHahn(h){var P=function(L){return Array.isArray(L)&&L.length<=MAXE&&L.every(function(e){return Array.isArray(e)&&e.length===2&&txt(e[0],80)&&ganz(e[1],0,1e9)})};return h==null||!!h&&P(h.k)&&P(h.v)&&worte(h.x)}
function gutBericht(R){return !!R&&gutRennen(R.hr)&&gutTier(R.tk)&&gutSchmied(R.sm)&&gutBoss(R.bo,MAXB)&&gutMaler(R.ml)&&gutAlbum(R.al)&&gutSuche(R.su)&&(R.sd==null||Array.isArray(R.sd)&&R.sd.length===2&&KLS.indexOf(R.sd[0])>=0&&ganz(R.sd[1],1,1e6))&&(R.ba==null||zahlen([R.ba],3,1)&&R.ba.every(function(v){return v>=0}))&&(R.di==null||zahlen([R.di],8,1)&&R.di.every(function(v){return v>=0}))&&gutHahn(R.hu)&&gutBeute(R.a)&&ganz(R.t,0,1e9)&&ganz(R.n,0,1e6)&&namen(R.N)&&zahlen(R.k,5,MAXK)&&zahlen(R.s,3,MAXP)&&zahlen(R.h,4,MAXP)&&zahlen(R.m,3,MAXE)&&zahlen(R.b,2,MAXE)&&(R.v==null||zahlen(R.v,2,MAXV))&&(R.o==null||gutOrte(R.o))&&(R.d==null||Array.isArray(R.d)&&R.d.length===2&&ganz(R.d[0],1,1e9)&&ganz(R.d[1],0,1e12))&&(R.as==null||zahlen(R.as,2,MAXP))&&(R.of==null||zahlen([R.of],3,1))&&(R.or==null||zahlen([R.or],3,1)&&R.or[0]>=0&&R.or[2]>=0&&R.or[2]<3)&&worte(R.x)&&ganz(R.f,0,2)&&
 Array.isArray(R.w)&&R.w.length<=MAXE&&R.w.every(function(e){return Array.isArray(e)&&e.length===3&&txt(e[0],40)&&ganz(e[1],0,1e9)&&ganz(e[2],0,1e9)})&&
 Array.isArray(R.l)&&R.l.length<=MAXP&&R.l.every(function(e){return Array.isArray(e)&&e.length===2&&ganz(e[0],1,1e9)&&Array.isArray(e[1])&&e[1].length<=MAXW&&e[1].every(function(x){return Array.isArray(x)&&(x.length===3||x.length===4)&&txt(x[0],40)&&ganz(x[1],-1e6,1e6)&&ganz(x[2],-1e6,1e6)&&(x.length===3||ganz(x[3],1,99))})})}
function ausStand(d){if(!d||typeof d!=='object'||d.v!==1)return null;return{h:gutTag(d.h)?kopie(d.h):null,p:gutTag(d.p)?kopie(d.p):null,L:Array.isArray(d.L)?kopie(d.L.filter(gutBericht).slice(-MAXL)):[]}}
function daten(z){return{an:!AUS,L:z&&z.trb?kopie(z.trb.L):[]}}

// ── RZ9: Raubzug im Bericht (raubbericht.js, Felder rb und ru). Alles an dieser einen Stelle: legt sich um die Funktionen oben und um html unten. ?rz9=0 und ?rz=0 aus ──
if(!AUS&&!(root.location&&/[?&]rz9?=0(?![0-9])/.test(root.location.search||''))){(function(){var s0=sammle,b0=baue,t0=gutTag,g0=gutBericht,h0=html,z0=satz,V=0;
 function RB(){if(!root.AT3RAUBBERICHT&&!V){V=1;if(typeof module!=='undefined'&&module.exports)root.AT3RAUBBERICHT=require('../raubbericht.js');else if(typeof root.importScripts==='function')try{root.importScripts('raubbericht.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3RAUBBERICHT||null}
 sammle=function(z,a,h,bis){s0(z,a,h,bis);if(a.rz&&RB())RB().sammle(a,h)};
 baue=function(z,a,p,E){var R=b0(z,a,p,E);if(a.rz&&RB())RB().baue(a,p,R);return R};
 gutTag=function(h){if(h&&h.rb!=null&&RB())RB().putz(h);return t0(h)};
 gutBericht=function(R){if(R&&(R.rb!=null||R.ru!=null)&&RB())RB().putz(R);return g0(R)};
 satz=function(R){return R.rb&&lage(R)==='ruhe'&&RB()&&RB().kopf(R)||z0(R)};
 html=function(R){var h=h0(R);return(R.rb||R.ru)&&RB()?RB().html(h,R):h};
 var d=root.document,c=d&&d.currentScript&&d.currentScript.src;if(c){var s=d.createElement('script');s.src=c.replace(/ludus\/bericht\.js/,'raubbericht.js');s.onerror=function(){console.warn('RZ9: raubbericht.js')};d.head.appendChild(s)}})()}

// ── WL11: Überfälle an der Straße im Bericht (wegbericht.js, Feld wl). Gleiches Muster wie RZ9. ?wl=0, ?wl3=0 und ?wl11=0 aus ──
if(!AUS&&!(root.location&&/[?&]wl(3|11)?=0(?![0-9])/.test(root.location.search||''))){(function(){var s0=sammle,b0=baue,t0=gutTag,g0=gutBericht,h0=html,z0=satz,V=0;
 function WB(){if(!root.AT3WEGBERICHT&&!V){V=1;if(typeof module!=='undefined'&&module.exports)root.AT3WEGBERICHT=require('../wegbericht.js');else if(typeof root.importScripts==='function')try{root.importScripts('wegbericht.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3WEGBERICHT||null}
 sammle=function(z,a,h,bis){var ab=h.ab;s0(z,a,h,bis);if(a.wl&&a.wl.log.length&&WB())WB().sammle(a.wl.log,h,ab,bis)};
 baue=function(z,a,p,E){var R=b0(z,a,p,E);if(p.wl)R.wl=p.wl;return R};
 gutTag=function(h){if(h&&h.wl!=null&&WB())WB().putz(h);return t0(h)};
 gutBericht=function(R){if(R&&R.wl!=null&&WB())WB().putz(R);return g0(R)};
 satz=function(R){return R.wl&&lage(R)==='ruhe'&&WB()&&WB().kopf(R)||z0(R)};
 html=function(R){var h=h0(R);return R.wl&&WB()?WB().html(h,R):h};
 var d=root.document,c=d&&d.currentScript&&d.currentScript.src;if(c){var s=d.createElement('script');s.src=c.replace(/ludus\/bericht\.js/,'wegbericht.js');s.onerror=function(){console.warn('WL11: wegbericht.js')};d.head.appendChild(s)}})()}

// ── NA13: Nachtarbeit im Bericht (nachtbericht.js, Felder na und ns). Gleiches Muster wie WL11. ?na=0, ?na2=0 und ?na13=0 aus ──
if(!AUS&&!(root.location&&/[?&]na(2|13)?=0(?![0-9])/.test(root.location.search||''))){(function(){var s0=sammle,b0=baue,n0=nachtrag,t0=gutTag,g0=gutBericht,h0=html,z0=satz,V=0;
 function NB(){if(!root.AT3NACHTBERICHT&&!V){V=1;if(typeof module!=='undefined'&&module.exports)root.AT3NACHTBERICHT=require('../nachtbericht.js');else if(typeof root.importScripts==='function')try{root.importScripts('nachtbericht.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3NACHTBERICHT||null}
 sammle=function(z,a,h,bis){var ab=h.ab;s0(z,a,h,bis);if(a.na&&NB())NB().sammle(a.na,h,ab,bis)};
 baue=function(z,a,p,E){var R=b0(z,a,p,E);if((p.na||E&&E.nacht)&&NB())NB().baue(a,p,R,E);return R};
 nachtrag=function(z,a,T){var W=T.L.filter(function(R){return R.f===2});n0(z,a,T);W.forEach(function(R){if(R.f===2)return;var G=training(),E=(G.nachgeholt?G.nachgeholt(z):[]).concat(G.letzter(z)||[]).filter(function(e){return e&&e.tag===R.t})[0];if(E&&E.nacht&&NB())NB().schule(a,R,E)})};
 gutTag=function(h){if(h&&h.na!=null&&NB())NB().putz(h);return t0(h)};
 gutBericht=function(R){if(R&&(R.na!=null||R.ns!=null)&&NB())NB().putz(R);return g0(R)};
 satz=function(R){return(R.na||R.ns)&&lage(R)==='ruhe'&&NB()&&NB().kopf(R)||z0(R)};
 html=function(R){var h=h0(R);return(R.na||R.ns)&&NB()?NB().html(h,R,nm):h};
 var d=root.document,c=d&&d.currentScript&&d.currentScript.src;if(c){var s=d.createElement('script');s.src=c.replace(/ludus\/bericht\.js/,'nachtbericht.js');s.onerror=function(){console.warn('NA13: nachtbericht.js')};d.head.appendChild(s)}})()}

// ── LH10: eine Zeile für das Lager, Feld wz. Gleiches Muster wie RZ9, steht vor KO9, damit das Komitee darüber bleibt. Nur an Tagen mit Zugang oder Abgang, höchstens 60 Zeichen, ohne Ware, Verlauf und Empfehlung.
//   Antippen führt in die Halle (LH4), ohne Halle zur Ansicht des Lagers. Die Aufzählung w wird weiter abgelegt und nur gezeigt, wenn wz fehlt (alte Berichte, ?lh=0) oder ?lh10=0 gilt ──
if(!AUS){(function(){var b0=baue,g0=gutBericht,h0=html,k0=klick,AN=!(root.location&&/[?&]lh(1|10)?=0(?![0-9])/.test(root.location.search||''));
 function zeileText(v){function z(n){return String(n).replace(/\B(?=(\d{3})+$)/g,',')}function kurzZ(n){return n<1e6?z(n):z(Math.floor(n/1e6))+'M'}
  var s=t('lager.zeile',{e:z(v[0]),a:z(v[1]),w:z(v[2])});return s.length<=60?s:t('lager.zeile',{e:kurzZ(v[0]),a:kurzZ(v[1]),w:kurzZ(v[2])})}
 baue=function(z,a,p,E){var R=b0(z,a,p,E),e=(z.lag&&z.lag.t||[]).filter(function(x){return x[0]===p.t})[0];if(e&&(e[1]||e[3]))R.wz=[e[1],e[3],e[5]];return R};
 gutBericht=function(R){if(R&&R.wz!=null&&!(zahlen([R.wz],3,1)&&R.wz.every(function(v){return v>=0})))delete R.wz;return g0(R)};
 html=function(R){if(!R.wz||!AN)return h0(R);var h=h0(Object.assign({},R,{w:[]})),i=h.indexOf('</p>')+4;return h.slice(0,i)+'<button class="lb2a" style="min-height:44px" data-lb2="lager">'+ESC(zeileText(R.wz))+'</button>'+h.slice(i)};
 klick=function(ev){var b=ev.target&&ev.target.closest&&ev.target.closest('[data-lb2="lager"]');if(!b)return k0(ev);zu();var U=root.L4U,H=root.L4LAGERHALLE,G=root.AT3LAGER;if(!(H&&U&&U.oeffne('lagerhalle'))&&G)G.zeige('lager')}})()}

// ── KO9: das Komitee im Bericht, Feld ko = 1. Gleiches Muster wie RZ9. Genau eine Zeile ohne Zahl, nur wenn mit diesem Morgen etwas auf den Stapel kam (Tag des Eintrags = Tag nach dem Bericht), das noch niemand geöffnet hat,
//   und nur, solange unten noch etwas wartet: Wer zugehört hat, sieht sie auch an der Anschlagtafel nicht mehr. ?ko9=0 und ?ko=0 aus ──
if(!AUS&&!(root.location&&/[?&]ko9?=0(?![0-9])/.test(root.location.search||''))){(function(){var b0=baue,g0=gutBericht,h0=html;
 function wartet(){var S=root.AT3SPIEL,k=S&&S.kern&&S.kern(),m=k&&k.zustand&&k.zustand.komitee;return !S||!!(m&&m.stapel&&m.stapel.length)}
 baue=function(z,a,p,E){var R=b0(z,a,p,E);if(z.ko&&Array.isArray(z.ko.stapel)&&z.ko.stapel.some(function(s){return s.tag===p.t+1&&!s.g}))R.ko=1;return R};
 gutBericht=function(R){if(R&&R.ko!=null&&R.ko!==1)delete R.ko;return g0(R)};
 html=function(R){var h=h0(R),i=h.indexOf('</p>')+4;return R.ko&&wartet()?h.slice(0,i)+zeile('The committee would like a word. It can wait.')+h.slice(i):h}})()}

// ── NG8: benannte Stücke des Tages (arsenalbuch.js, Feld ng). Gleiches Muster wie RZ9. ?ng8=0 und ?ng=0 aus ──
if(!AUS&&!(root.location&&/[?&]ng8?=0(?![0-9])/.test(root.location.search||''))){(function(){var b0=baue,g0=gutBericht,h0=html,V=0;
 function NB(){if(!root.AT3ARSENALBUCH&&!V){V=1;if(typeof module!=='undefined'&&module.exports)root.AT3ARSENALBUCH=require('./arsenalbuch.js');else if(typeof root.importScripts==='function')try{root.importScripts('ludus/arsenalbuch.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3ARSENALBUCH||null}
 baue=function(z,a,p,E){var R=b0(z,a,p,E),n=z.wk&&z.wk.ng&&NB()&&NB().fuerBericht(z,p.t);if(n)R.ng=n;return R};
 gutBericht=function(R){if(R&&R.ng!=null&&NB())NB().putz(R);return g0(R)};
 html=function(R){var h=h0(R);return R.ng&&NB()?NB().berichtHtml(h,R,ESC(t('teil.lern'))):h}})()}

// ── BT5: Tiertraining im Bericht (tierbericht.js, Feld bt). Gleiches Muster wie WL11. ?bt=0, ?bt1=0, ?bt2=0 und ?bt5=0 aus ──
if(!AUS&&!(root.location&&/[?&]bt[125]?=0(?![0-9])/.test(root.location.search||''))){(function(){var s0=sammle,b0=baue,t0=gutTag,g0=gutBericht,h0=html,z0=satz,V=0;
 function BB(){if(!root.AT3TIERBERICHT&&!V){V=1;if(typeof module!=='undefined'&&module.exports)root.AT3TIERBERICHT=require('../tierbericht.js');else if(typeof root.importScripts==='function')try{root.importScripts('tierbericht.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3TIERBERICHT||null}
 sammle=function(z,a,h,bis){s0(z,a,h,bis);if(a.bt&&BB())BB().sammle(z,h,bis)};
 baue=function(z,a,p,E){var R=b0(z,a,p,E);if(p.bt)R.bt=p.bt;return R};
 gutTag=function(h){if(h&&h.bt!=null&&BB())BB().putz(h);return t0(h)};
 gutBericht=function(R){if(R&&R.bt!=null&&BB())BB().putz(R);return g0(R)};
 satz=function(R){return R.bt&&lage(R)==='ruhe'&&BB()&&BB().kopf(R)||z0(R)};
 html=function(R){var h=h0(R);return R.bt&&BB()?BB().html(h,R,ESC(t('teil.lern')),ESC(t('teil.kampf'))):h};
 var d=root.document,c=d&&d.currentScript&&d.currentScript.src;if(c){var s=d.createElement('script');s.src=c.replace(/ludus\/bericht\.js/,'tierbericht.js');s.onerror=function(){console.warn('BT5: tierbericht.js')};d.head.appendChild(s)}})()}

// ── Hauptkern: Karte und Anschlagtafel ──
var D=root.document,L4=root.L4,TX=null,stat={karten:0,tafel:0,baueMs:0},WARTE=null,UHR=0,ALLE=[],AUS9=/[?&]gm9?=0(?![0-9])/.test(root.location&&root.location.search||''),AUS18=/[?&]sl18=0(?![0-9])/.test(root.location&&root.location.search||'');
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'';
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function t(k,w,i){var s=TX&&TX[k]!=null?TX[k]:k;if(Array.isArray(s))s=s[(i|0)%s.length];s=String(s);return w?s.replace(/\{(\w+)\}/g,function(m,n){return w[n]!=null?w[n]:m}):s}
function wertName(pf){var s=TX&&TX.werte&&TX.werte[pf];if(s)return s;s=pf.slice(pf.indexOf(':')+1).replace(/([A-Z])/g,' $1').toLowerCase();return s.charAt(0).toUpperCase()+s.slice(1)}
function stueckName(d){return TX&&TX.stueck&&TX.stueck[d]||d}
function rezName(r){var x=r.split('/');return(TX&&TX.guete&&TX.guete[x[2]]||'')+' '+stueckName(x[1])}      // schmied.js: Art/Sorte/Güte[/Material]
function zahl(v){return(v/10).toFixed(1).replace(/\.0$/,'')}
function lage(R){return R.x.length?'tote':!R.n?'leer':R.l.length||R.k.length||R.s.length?(R.h.some(function(e){return e[3]})?'bett':'training'):'ruhe'}
function satz(R){return t('kopf.'+lage(R),{n:R.x.length,namen:R.x.join(', ')},Math.imul(R.t+1,7)>>>0)}
function nm(R,id){return '<button class="lb2n" data-lb2-id="'+(id|0)+'">'+ESC(R.N[id]||'?')+'</button>'}
function teil(k,inhalt){return inhalt?'<h4>'+ESC(t('teil.'+k))+'</h4>'+inhalt:''}
function zeile(h){return '<p class="lb2z">'+h+'</p>'}
// KH2: Wer im Assessment Center noch Fragezeichen hat, zeigt auch hier keine Zahlen. Ohne assessment.js zählt die Marke aus der Übersicht
function bekannt(id,pf){var A=root.AT3ASSESS,G=root.AT3SPIEL&&root.AT3SPIEL.glad,q=G&&G.per&&G.per[id];return A?A.bekannt(id,pf):!(q&&q.u)}
function werte(L,id){return L.map(function(x){var an=bekannt(id,x[0]);return '<span class="lb2w">'+ESC(wertName(x[0]))+' '+(an?zahl(x[1]):'?')+' → <b>'+(an?zahl(x[2]):'?')+'</b></span>'}).join(' ')}
function flecken(R){var V=R.v||[],n=V.reduce(function(s,e){return s+e[1]},0);if(!n)return '';
 return zeile(ESC(t('flecken',{n:n},Math.imul(R.t+1,7)>>>0)))+'<details><summary>'+ESC(t('flecken.wer'))+'</summary>'+V.map(function(e){return zeile(nm(R,e[0])+' '+ESC(t('flecken.zeile',{n:e[1]})))}).join('')+'</details>'}
// UG2b: „· The Splinter Pit, Heavy Things (your orders)“, die ersten drei Gladiatoren bekommen dazu einen Spruch zu ihrem ersten Bereich
function orte(e){return e?' <span class="leise">· '+ESC(e.slice(2).map(function(b){return t('ort.'+b)}).join(', ')+(e[1]?' '+t('ort.befehl'):''))+'</span>':''}
function ortSpruch(R,e,i){return e&&i<3?'<p class="lb2z leise">'+ESC(t('spruch.'+e[2],null,(Math.imul(R.t+1,7)+e[0])>>>0))+'</p>':''}
// UG6: wem heute das Peinlichste passiert ist. O = [[pid, Befehl, bereich …]], Reihenfolge egal. → {pid, bereich, szene} oder null
function misch(a,b,c){var h=Math.imul(a+11,374761393)^Math.imul(b+7,668265263)^Math.imul(c+3,1274126177);h=Math.imul(h^h>>>13,1103515245);return(h^h>>>16)>>>0}
function panne(t,O){if(AUS||root.location&&/[?&](ug|ug6)=0\b/.test(root.location.search||''))return null;var best=null,bh=0;(O||[]).forEach(function(e){if(!e||e.length<3)return;var h=misch(t,e[0],1);if(!best||h<bh||h===bh&&e[0]<best[0]){best=e;bh=h}});if(!best)return null;
 var b=best.slice(2).sort(function(x,y){return ORTE.indexOf(x)-ORTE.indexOf(y)}),o=b[misch(t,best[0],2)%b.length],P=PANNEN[o];return P?{pid:best[0],bereich:o,szene:P[misch(t,best[0],3)%P.length]}:null}
function pannenZeile(R){var p=panne(R.t,R.o);return p&&TX&&TX['panne.'+p.szene]?zeile(nm(R,p.pid)+' '+ESC(t('panne.'+p.szene))+' <span class="leise">· '+ESC(t('ort.'+p.bereich))+'</span>'):''}
// TD7: „Seven pockets, two apologies, one broken nose.“ Entwischte entschuldigen sich, Erwischte bluten nicht, sie haben nur eine Nase weniger gerade. Darunter das Geld, auf die Münze
function reihe(L){return L.length>1?L.slice(0,-1).join(', ')+' and '+L[L.length-1]:L[0]||''}
function diebe(R){var b=R.di,q=Math.imul(R.t+1,7)>>>0,W=TX&&TX['diebe.zahl']||[],A=[],B=[];function z(n,k){if(n)A.push(t(n===1?'diebe.'+k+'1':'diebe.'+k,{n:W[n]||n}))}z(b[0],'ok');z(b[2],'ent');z(b[3],'pr');if(!A.length)z(b[1],'leer');
 var s=A.join(', '),L=s?[s.charAt(0).toUpperCase()+s.slice(1)+'.']:[];if(b[5])B.push(t('diebe.gold',{n:b[5]}));if(b[6])B.push(t('diebe.lohn',{n:b[6]}));if(b[7])B.push(t('diebe.hehl',{n:b[7]}));if(b[4])B.push(t(b[4]===1?'diebe.ding1':'diebe.ding',{n:b[4]}));
 L.push(B.length?t('diebe.beute',{l:reihe(B)},q):t('diebe.nichts',null,q));return L}
// ML6: „Two paintings sold, one survived.“ Verkauft ist verkauft; was übrig blieb, hängt am Zaun und hat überlebt
function maler(R){var b=R.ml,q=Math.imul(R.t+1,7)>>>0,W=TX&&TX['diebe.zahl']||[],n=W[b[0]]||String(b[0]),m=W[b[2]]||String(b[2]);
 return t(!b[0]?(b[2]===1?'maler.nix1':'maler.nix'):(b[0]===1?'maler.1':'maler')+(b[2]?'':'.0'),{n:n.charAt(0).toUpperCase()+n.slice(1),m:m,g:b[1]},q)}
// BD8: „The bard earned 4 gold, 3 insults and a cold.“ Genau die Zahlen aus dem Topf, auf die Münze
function barde(R){var b=R.ba,L=[];if(b[0])L.push(t('barde.g',{n:b[0]/100}));if(b[1])L.push(t(b[1]===1?'barde.s1':'barde.s',{n:b[1]}));if(b[2])L.push(t(b[2]===1?'barde.k1':'barde.k',{n:b[2]}));
 return t(b[0]?'barde':'barde0',{l:L.length>1?L.slice(0,-1).join(', ')+' and '+L[L.length-1]:L[0]},Math.imul(R.t+1,7)>>>0)}
// WS10: „Two pieces from Grom. Material: 5 Iron Bars, 6 Charcoal. 79 gold.“ Was aus dem Lagerhaus kam, steht dabei; dann ist weniger oder kein Gold geflossen
function schmiede(R){var o=R.sm,q=Math.imul(R.t+1,7)>>>0,W=TX&&TX['schmied.ware']||{},Z=TX&&TX['diebe.zahl']||[],n=String(Z[o.n]||o.n);
 return t(o.n===1?'schmied.1':'schmied',{n:n.charAt(0).toUpperCase()+n.slice(1),was:reihe(o.w.map(function(e){return e[1]+' '+(W[e[0]]||e[0])})),g:o.g},q)+(o.l?' '+t(o.g?'schmied.lager':'schmied.nurlager',{g:o.l},q):'')}
// WS8: Die Waffe eines Berüchtigten steht mit Namen vorn, nicht noch einmal in der Zahl ihrer Sorte
function beuteText(b){var w=b.bw,L=w?[t('beute.boss',{w:w[0],art:stueckName(w[1]),wer:w[2]||'?'})]:[];b.teile.forEach(function(e){var n=e[1]-(w&&w[1]===e[0]?1:0);if(n>0)L.push(n+' × '+stueckName(e[0]))});return L.join(', ')}
// TF8: Heimkehr des Suchtrupps mit jedem Tier und seinem Platz, sonst „noch unterwegs“
function suche(R){var q=Math.imul(R.t+1,7)>>>0;return(R.su||[]).map(function(e,i){return zeile(ESC(t('suche.'+e.g,{was:t('suche.klasse.'+e.k),n:e.n},q+i)))+e.f.map(function(f){return zeile(ESC(f[0]+' '+'☠'.repeat(f[1])+': '+t('suche.wo.'+f[2],{g:f[3]})))}).join('')}).join('')+
 (R.sd?zeile(ESC(t(R.sd[1]===1?'suche.fort1':'suche.fort',{was:t('suche.klasse.'+R.sd[0]),n:R.sd[1]},q))):'')}
function html(R){var h='<p class="lb2s">'+ESC(satz(R))+'</p>';
 var SB=root.AT3SCHULDENBUCH;if(SB&&SB.bericht)h+=SB.bericht(R);      // BO3: Frist und Gefahr aus dem Schuldenbuch
 h+=teil('tote',R.x.map(function(n){return zeile(ESC(t('tot',{n:n})))}).join('')+(Array.isArray(R.e)?R.e:[]).filter(function(n){return txt(n,80)}).map(function(n){return zeile(ESC(t('einzug',{name:n})))}).join(''));      // TH7
 var FL=root.AT3SPIEL&&root.AT3SPIEL.glad&&root.AT3SPIEL.glad.fa;FL=(FL&&FL.log||[]).filter(function(e){return e.tag===R.t});if(FL.length)h+='<h4>Away arenas</h4>'+FL.map(function(e){return zeile(ESC(e.text))}).join('');      // AP6: Kämpfe in fremden Arenen (fremdarena.js satz)
 var BS=!/[?&]bs8?=0(?![0-9])/.test(root.location&&root.location.search||'')&&root.AT3SPIEL&&root.AT3SPIEL.kern&&root.AT3SPIEL.kern(),bt=BS&&BS.zustand&&BS.zustand.bogenturnier,bl=bt&&(bt.t&&bt.t.st&&bt.t.tag===R.t?bt.t:bt.letzt&&bt.letzt.tag===R.t?bt.letzt:null);if(bl)h+='<h4>Archery</h4>'+zeile(ESC(bl.E.filter(function(e){return e.f}).map(function(e){return e.nm+(e.p===1?' wins':' '+(e.p?'comes '+e.p+(['','st','nd','rd'][e.p]||'th'):'shoots'))}).join(', ')+' in '+bl.ort+'. '+bl.gold+' gold.'+(bl.tote.length?' '+bl.tote.join(' and ')+' died under the apple.':bl.verl.length?' '+bl.verl.join(' and ')+' held the apple. Badly.':'')));      // BS8: höchstens eine Zeile
 if(R.tk&&TK12&&root.L4TIERSPIEL)h+=root.L4TIERSPIEL.bericht(R.tk,R.t);      // TK12
 if(R.hr&&HR7&&root.L4RENNTURNIER)h+=root.L4RENNTURNIER.bericht(R.hr,R.t);      // HR7
 h+=teil('panne',pannenZeile(R));      // UG6: gleich oben, sonst findet sie bei vielen Gladiatoren niemand
 var O={},da={};(R.o||[]).forEach(function(e){O[e[0]]=e});var l=R.l.map(function(e,i){var L=e[1];da[e[0]]=1;return '<div class="lb2g">'+nm(R,e[0])+orte(O[e[0]])+'<br>'+werte(L.slice(0,3),e[0])+(L.length>3?'<details><summary>'+ESC(t('mehr',{n:L.length-3}))+'</summary>'+werte(L.slice(3),e[0])+'</details>':'')+ortSpruch(R,O[e[0]],i)+'</div>'}).join('');
 l+=(R.o||[]).filter(function(e){return !da[e[0]]}).map(function(e){return '<div class="lb2g">'+nm(R,e[0])+orte(e)+'<br><span class="leise">'+ESC(t(e[2]==='benches'?'ort.bank':'ort.nichts'))+'</span></div>'}).join('');
 h+=teil('lern',l||zeile('<span class="leise">'+ESC(t(R.f===1?'lern.fehler':R.f===2?'lern.offen':'lern.nichts'))+'</span>'));
 h+=teil('kampf',R.k.map(function(k){var s=k[3],v=s===k[0]?k[1]:k[0];return zeile(s?nm(R,s)+' '+ESC(t(k[4]?'kampf.punkte':'kampf.sieg'))+' '+nm(R,v):nm(R,k[0])+' '+ESC(t('kampf.remis'))+' '+nm(R,k[1]))}).join('')+flecken(R));
 h+=teil('schiessen',R.s.map(function(s){return zeile(nm(R,s[0])+' '+ESC(t(s[2]?'schuss':'schuss.null',{n:s[1],m:s[2]})))}).join(''));
 h+=teil('medicus',R.m.map(function(m){return zeile(nm(R,m[0])+' '+ESC(t('med',{s:t('med.'+m[1]),g:m[2]})))}).join('')+R.h.map(function(e){return zeile(nm(R,e[0])+' '+ESC(t(e[2]>e[1]?'heil':'heil.nicht',{a:e[1],b:e[2]}))+(e[3]?' '+ESC(t('heil.bett')):''))}).join(''));
 h+=teil('kauf',R.b.map(function(b){return zeile(nm(R,b[0])+' '+ESC(t(b[1]?'kauf.geholt':'kauf.gekauft')))}).join(''));
 h+=teil('assess',(R.as||[]).map(function(e,i){return zeile(nm(R,e[0])+' '+ESC(t(e[1]===2?'assess.wert':'assess',null,(Math.imul(R.t+1,7)+i+e[0])>>>0)))}).join(''));      // KH2
 h+=teil('beute',(R.a||[]).map(function(b,i){return zeile(ESC(t('beute',{ort:b.ort,was:beuteText(b)},(Math.imul(R.t+1,7)+i)>>>0))+(b.rez.length?' '+ESC(t('beute.rez',{was:b.rez.map(rezName).join(', ')})):''))+(b.tr?zeile(ESC(t('beute.truhe',{wer:b.tr.von||'?',was:b.tr.L.join(', ')},(Math.imul(R.t+1,7)+i)>>>0))):'')}).join(''));
 if(R.bo&&BG6&&root.L4KERKERLEUTE)h+=teil('kerker',R.bo.map(function(id,i){var w=root.L4KERKERLEUTE.wer(id);return w?zeile(ESC(t(w.sie?'kerker.sie':'kerker',{name:w.name},(Math.imul(R.t+1,7)+i)>>>0))):''}).join(''));      // BG6
 if(R.sm&&WS10)h+=teil('schmied',zeile(ESC(schmiede(R))));      // WS10
 if(R.d)h+=teil('stand',zeile(ESC(t(R.d[0]===1?'stand1':'stand',{n:R.d[0],g:R.d[1]},Math.imul(R.t+1,7)>>>0))));
 if(R.ml&&ML6)h+=teil('maler',zeile(ESC(maler(R))));      // ML6
 var mo8='';if(R.or&&R.or[0]>0){var moA=Math.max(1,Math.round(R.or[0]/100)),moB=Math.floor(R.or[1]/100);mo8=zeile(ESC(t('orden.'+['soft','open','locked'][R.or[2]],{a:moA,b:R.or[2]===1?Math.min(moB,moA-1):moA},Math.imul(R.t+1,7)>>>0)))}      // MO8
 if(R.of||mo8)h+=teil('opfer',(R.of?zeile(ESC(t(R.of[0]?'opfer':R.of[1]===1?'opfer1':'opfer0',{g:R.of[0],f:R.of[1]===1?'1 visitor':R.of[1]+' visitors'},Math.imul(R.t+1,7)>>>0))):'')+mo8);      // TH8, MO8
 if(R.ba)h+=teil('barde',zeile(ESC(barde(R))));      // BD8
 if(R.di)h+=teil('diebe',diebe(R).map(function(s){return zeile(ESC(s))}).join(''));      // TD7
 if(R.hu){var hz=function(k,e,i){return zeile(ESC(t(k,{n:e[0],g:e[1]},(Math.imul(R.t+1,7)+i)>>>0)))};h+=teil('hahn',R.hu.x.map(function(n,i){return hz('hahn.tot',[n,0],i)}).join('')+R.hu.k.map(function(e,i){return hz('hahn.kauf',e,i)}).join('')+R.hu.v.map(function(e,i){return hz('hahn.verkauf',e,i)}).join(''))}      // HU6c
 h+=teil('suche',suche(R));      // TF8
 if(R.al){var az=function(k,L){return L.map(function(e,i){return zeile(ESC(t(k,{n:e[0]+t('album.g',null,e[1])},(Math.imul(R.t+1,7)+i)>>>0)))})},AZ=az('album.weg',R.al.w).concat(az('album.neu',R.al.n));
  h+=teil('album',AZ.slice(0,6).join('')+(AZ.length>6?'<details><summary>'+ESC(t('mehr',{n:AZ.length-6}))+'</summary>'+AZ.slice(6).join('')+'</details>':''))}      // CE5
 h+=teil('waren',R.w.map(function(w){return zeile(ESC(t('ware',{m:w[1],n:w[0],g:w[2]})))}).join(''));
 return h}
function el(){if(!D)return null;var e=D.querySelector('#ludus4 .lb2karte');if(e)return e;var r=D.querySelector('#ludus4 .l4rahmen');if(!r)return null;
 e=D.createElement('div');e.className='lb2karte karte';e.hidden=true;e.setAttribute('role','dialog');e.setAttribute('aria-label',t('titel'));r.appendChild(e);e.addEventListener('click',klick);
 var cv=r.querySelector('canvas'),p=null;if(cv){cv.addEventListener('pointerdown',function(v){p=e.hidden?null:[v.clientX,v.clientY]});cv.addEventListener('pointerup',function(v){if(p&&!e.hidden&&Math.abs(v.clientX-p[0])+Math.abs(v.clientY-p[1])<10)zu();p=null})}   // daneben tippen = weg
 return e}
function zu(){var e=D&&D.querySelector('#ludus4 .lb2karte');if(e)e.hidden=true}
function offen(){var e=D&&D.querySelector('#ludus4 .lb2karte');return !!e&&!e.hidden}
function huelle(titel,inhalt,fuss){var e=el();if(!e)return false;var a=D.querySelector('#ludus4 .l4rahmen > .l4karte');if(a&&!a.hidden&&L4&&L4.karteZu)L4.karteZu();
 e.innerHTML='<button class="l4zu" data-lb2="zu" aria-label="Close">×</button><b>'+ESC(titel)+'</b><div class="lb2t">'+inhalt+'</div><p class="lb2f">'+fuss+'</p>';e.hidden=false;e.querySelector('.lb2t').scrollTop=0;return true}
function zeige(R,vonTafel){if(!TX||!R)return false;var t0=root.performance?root.performance.now():0;
 var ok=huelle(t('tag',{n:R.t+1}),html(R),(vonTafel?'<button class="knopf klein" data-lb2="tafel">'+ESC(t('zurueck'))+'</button> ':'')+'<button class="knopf klein" data-lb2="zu">'+ESC(t('weg'))+'</button>');
 if(ok){stat.karten++;if(t0)stat.baueMs=root.performance.now()-t0}return ok}
function liste(d){ALLE=d&&d.L||[];var h=ALLE.length?ALLE.slice().reverse().map(function(R){return '<button class="lb2a" data-lb2-tag="'+R.t+'"><b>'+ESC(t('tag',{n:R.t+1}))+'</b><br><span class="leise">'+ESC(satz(R))+'</span></button>'}).join(''):'<p class="leise">'+ESC(t('tafel.leer'))+'</p>';
 return huelle(t('tafel.titel'),h,'<button class="knopf klein" data-lb2="zu">'+ESC(t('weg'))+'</button>')}
function kern(){var s=root.AT3SPIEL;return s&&s.kern?s.kern():null}
function tafel(){var K=kern();if(AUS||!TX||!K||!K.berichtDaten)return Promise.resolve(false);stat.tafel++;return K.berichtDaten().then(liste,function(){return liste(null)})}
function figur(id){var N=root.L4LEUTE,f=N&&N.liste?N.liste().filter(function(x){return +x.id===+id})[0]:null;if(!f)return false;zu();L4.fokus({x:f.x,y:f.fy-(L4.MASS||52)/2});if(N.karte)N.karte(f.id);return true}
function klick(ev){var b=ev.target&&ev.target.closest?ev.target.closest('[data-lb2],[data-lb2-id],[data-lb2-tag]'):null;if(!b)return;var d=b.dataset;
 if(d.lb2==='zu')zu();else if(d.lb2==='tafel')tafel();
 else if(d.lb2Tag!=null)zeige(ALLE.filter(function(R){return R.t===+d.lb2Tag})[0],true);
 else if(d.lb2Id!=null&&!figur(d.lb2Id)&&!b.dataset.weg){b.dataset.weg=1;b.insertAdjacentHTML('afterend',' <span class="leise">'+ESC(t('nichtDa'))+'</span>')}}
// Neuer Bericht: warten, solange der Spieler im Ludus eine andere Karte offen hat oder unter Tage ist; kommt ein neuerer, gilt der
// GM9: Das gilt für jedes Fenster (VB3a: höchstens eins offen). Sonst warf der Bericht um Mitternacht den Spieler aus The Men, dem Mann, Numerius, Waffenkammer oder Schmiede. Notausschalter ?gm9=0, ?gm=0
function fenster(){var K=root.AT3VB&&root.AT3VB.karten;return !AUS9&&!!(K&&K.offen)&&K.offen().some(function(n){return n!=='lb2karte'})}
function unten(){var U=root.L4U;try{return !!(U&&U.offen&&U.offen())}catch(e){return false}}
// SL18: Auch jedes Tutorial (L4TUT) lässt er zu Ende laufen, sonst verdeckte er unter dem Dunkel die Stelle, auf die es ankommt. Notausschalter ?sl18=0
function lehrt(){var T=root.L4TUT;try{return !AUS18&&!!(T&&T.laeuft())}catch(e){return false}}
function neuer(R){if(AUS||!R)return;WARTE=R;versuche()}
function versuche(){clearTimeout(UHR);if(!WARTE)return;var a=D.querySelector('#ludus4 .l4rahmen > .l4karte');
 if(!TX||!a||!a.hidden||unten()||fenster()||lehrt()||offen()&&D.querySelector('#ludus4 .lb2karte [data-lb2-tag]')){UHR=setTimeout(versuche,700);return}
 var R=WARTE;WARTE=null;zeige(R,false)}

if(D&&L4&&!AUS){
 if(root.fetch&&SKRIPT){var basis=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),v=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
  root.fetch(basis+'../sprache/bericht-en.json'+(v?'?v='+v:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j}).catch(function(e){if(root.console)console.warn('LB2 texts:',e)})}
 var TF=root.L4BODEN&&root.L4BODEN.tafel;
 if(TF)L4.ort({id:'notice-board',name:'Notice Board',sub:'Daily reports',sign:'Read It and Weep',oeffne:null,platzhalter:false,rect:{x:TF.x-30,y:TF.y-70,w:60,h:70},anker:{x:TF.x,y:TF.y-72},tuer:{x:TF.x,y:TF.y+14}});
 root.addEventListener('ludus4:tap',function(e){if(!e.detail||e.detail.id!=='notice-board'||!TX||!kern())return;if(e.preventDefault)e.preventDefault();tafel()});   // auch wenn tippen.js (früher geladen) schon seine Namenskarte zeigt: die Liste ersetzt sie
 root.addEventListener('at3:tagesbericht',function(e){neuer(e.detail)});
 if(D.head&&!D.getElementById('lb2Css')){var st=D.createElement('style');st.id='lb2Css';
  st.textContent='#ludus4 .lb2karte{position:absolute;z-index:3;left:8px;right:8px;bottom:8px;max-width:460px;max-height:calc(100% - 60px);box-sizing:border-box;margin:0;display:flex;flex-direction:column;background:var(--papier);border:3px solid var(--rand);box-shadow:inset 0 0 0 3px var(--papier2),0 3px 0 var(--nacht);padding:8px 10px}'+
   '#ludus4 .lb2karte[hidden]{display:none}#ludus4 .lb2karte>b{padding-right:40px;color:var(--blut)}#ludus4 .lb2karte .l4zu{position:absolute;right:4px;top:4px;font:inherit;font-size:24px;line-height:1;background:none;border:0;color:var(--tinte);min-width:36px;min-height:36px;cursor:pointer}'+
   '#ludus4 .lb2t{flex:1 1 auto;min-height:0;overflow:auto;margin:4px 0;padding-right:4px;line-height:1.2}#ludus4 .lb2s{margin:2px 0 6px;font-style:italic}#ludus4 .lb2t h4{margin:8px 0 2px;font:inherit;color:var(--blut);border-bottom:1px dotted var(--rand)}'+
   '#ludus4 .lb2z{margin:2px 0}#ludus4 .lb2g{padding:3px 0;border-bottom:1px dotted var(--papier2)}#ludus4 .lb2w{display:inline-block;margin-right:10px}#ludus4 .lb2t summary{cursor:pointer;min-height:28px;color:var(--tinte2)}'+
   '#ludus4 .lb2n{font:inherit;background:none;border:0;border-bottom:1px solid var(--rand);padding:4px 0;margin:0;color:var(--tinte);cursor:pointer;text-align:left}#ludus4 .lb2a{display:block;width:100%;font:inherit;text-align:left;background:none;border:0;border-bottom:1px dotted var(--rand);color:var(--tinte);padding:6px 2px;min-height:40px;cursor:pointer}#ludus4 .lb2f{margin:4px 0 0}';
  D.head.appendChild(st)}}

var API={AUS:AUS,TAG:TAG,MAXL:MAXL,schritt:schritt,stand:stand,ausStand:ausStand,daten:daten,lernListe:lernListe,panne:panne,PANNEN:PANNEN,html:html,rennzeile:rennzeile,tierzeile:tierzeile,gutTier:gutTier,gutRennen:gutRennen,satz:satz,lage:lage,wertName:wertName,
 texte:function(j){if(j)TX=j;return TX},zeige:zeige,tafel:tafel,neuer:neuer,zu:zu,offen:offen,stat:stat};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.AT3BERICHT=API;
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:this);
