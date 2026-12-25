// WAS DIE DATEI TUT: Kunden am Marktstand (WAFFENKAMMER_FAHRPLAN.md, Schritt WK5): self.AT3KUNDEN. Zeigt, was waffenstand.js (WK1) im Weltkern rechnet, und ändert daran nichts.
// · Ware: Was am Stand liegt, liegt echt auf dem Tisch (höchstens 10 Plätze, Waffenbilder aus dem Kampfkern wie in der Waffenkammer, KK.waffenbild), mit Preiszettel und einer Tafel
//   mit der Stückzahl. Ein fertiges Bild (wk5-tisch), neu gemalt nur bei einer Änderung. Solange Ware da ist, ist der gemalte Kram aus haeuser-ost.js (…-deko) weg.
// · Kunden: echte 1.0-Figuren (Regel 22, KK.ludusbild). Sie kommen rechtzeitig vor ihrer Buchung durchs Tor, schauen, zahlen und tragen genau das gekaufte Stück hinaus (zweiter
//   Bildstreifen mit dem Stück in der Hand). Gebucht wird allein im Weltkern: erst wenn der Kauf gemeldet ist, greift die Figur zu; bis dahin liegt das Stück für sie auf dem Tisch.
// · Mitten hineinschauen (laden, von unter Tage zurück, Seite wieder sichtbar): aus Tick und Buchungszeit wird gerechnet, wo jeder Kunde gerade ist (einstieg).
// · Höchstens drei im Feld. Niemand läuft durch andere: Vor jedem Losgehen wird der ganze Weg gegen Hühnerfrau und Wagen (ihre Lage folgt nur aus der Uhr von npc.js) und gegen die
//   anderen Kunden vorausgerechnet (wegFrei); ist etwas im Weg, wartet er draußen bzw. am Tisch. Zieht der Sklavenhändler durchs Tor, wartet er auch; wer schon im Tor ist, geht rechts.
// · Antippen: Name, Ort, Wunsch, was er gekauft hat. Abschnitt Arms in der Ansicht des Stands (Haken in lagerhaus.js): Ware in Seiten zu 20, Take it back, heutige Besucher.
// Leistung (Regeln 5, 13): je Kunde ein drawImage je Bild, ohne Kunden keine eigene Bildschleife (nur ein Blick alle 0,4 s); alles andere nur bei Meldung des Weltkerns.
// MV3 (MARKT_FAHRPLAN.md): echte Reisende (k.heim, k.pid) sehen aus wie ihr Porträt (ludus/marktgast.js figur, Kampfkern leute:true: Gesicht, Haar, Kleid, Hut), Antippen öffnet ihre Karte, Stammkunden
// grüßen. halt(an): der Platz steht still, solange man bei jemandem zu Hause ist, und läuft genau dort weiter. Ohne marktgast.js (?mv3=0) wie MV1.
// MV12: In der Phase „zahlt“ wird gefeilscht (ludus/feilschszene.js): Worte, Gesten, Handschlag; so lange dauert sie (zahlZeit, greifZeit). Einer nach dem anderen, die übrigen warten.
// Nacht am Marktplatz (24.12.2026): Fans gehen zum Schrein (Souvenirs) statt zu Arms. Plätze 10 bis 12 liegen dort; auf Platz 10 wird mit Vera Falsa gefeilscht, ihr Stück liegt im Schrein. Notausschalter ?mvn=0.
// Nichts im Spielstand. Notausschalter ?wk5=0 und ?wk=0: Datei wird nicht geladen, der Stand sieht aus wie vorher, gekauft wird trotzdem. Werkzeug tools/wk-kunden.cjs.
(function(root){
'use strict';
var TAG=12000,STUNDE=500,TPS=20,V=46,SCHAU=6,ZAHL=5,GREIF=1.6,MAXK=3,PLAETZE=10,SEITE=20;

// ══════ Rechnung (auch für Node) ══════
// Plätze am Tisch (Weltpunkte, haeuser-ost.js Marktstand), Wege: draußen → Tor (rechte Seite, x 820) → Wiese → Gang vor dem Stand (y 1301) → Platz (y 1290)
var TX0=1056,DX=31,GANG=1301,STEH=1290,REIN=[[820,1569],[820,1302],[905,1268],[930,1262],[960,1262],[973,1290],[1030,GANG]];
// MV0 (MARKT_FAHRPLAN.md): Der Stand steht vor dem Tor. Plätze und Wege kommen aus ludus/markt.js; ohne die Datei (?mv=0, ?mv0=0) gilt der alte Platz im Hof
var MARKT=root.L4MARKT||(typeof module!=='undefined'&&module.exports&&typeof require==='function'?require('./markt.js'):null);
if(MARKT){TX0=MARKT.arms.tx;DX=MARKT.arms.dx;GANG=MARKT.arms.gang;STEH=MARKT.arms.steh;REIN=MARKT.arms.rein}
// MV12: Das Gespräch beim Zahlen. Ohne die Datei (?mv12=0) oder ohne Handel gelten ZAHL und GREIF wie vorher
var FS=root.AT3FEILSCHSZENE||(typeof module!=='undefined'&&module.exports&&typeof require==='function'?require('./feilschszene.js'):null);
function redet(k){return !!(FS&&k.handel)}
function zahlZeit(k){return redet(k)?FS.ende(k):ZAHL}
function greifZeit(k){if(!redet(k))return GREIF;var g=FS.greif(k);return g==null?1e9:g}
function eile(k,tempo){return redet(k)?FS.eile(tempo):1}
function stueckId(k){return k.kauft.length?k.kauft[0].id:redet(k)&&k.handel.was?k.handel.was.id:null}      // worum es geht, auch wenn der Handel platzt
var SX=[225,312,346],SPLATZ=10;      // Schrein: vor dem linken Türflügel (Vera steht bei x 272) und zwei Plätze zum Schauen
function platzX(i){return i>=SPLATZ?SX[i-SPLATZ]:TX0+i*DX}
function pfad(P){var p={pt:P,l:[0],len:0};for(var i=1;i<P.length;i++){p.len+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);p.l.push(p.len)}return p}
function wegRein(i){return pfad(REIN.concat([[platzX(i),GANG],[platzX(i),STEH]]))}
// MV0: Wer geht, nimmt eine eigene Spur (weiter vorn in der Gasse, am linken Straßenrand), sonst wartet er am Tisch, bis alle Kommenden vorbei sind
function wegRaus(i){if(MARKT)return pfad([[platzX(i),STEH],[platzX(i),MARKT.arms.gangRaus]].concat(MARKT.arms.raus));var P=REIN.concat([[platzX(i),GANG],[platzX(i),STEH]]).reverse();return pfad(P)}
function wegSeit(i,j){return pfad([[platzX(i),STEH],[platzX(i),GANG],[platzX(j),GANG],[platzX(j),STEH]])}
function auf(p,d){var P=p.pt,n=P.length-1,i=1;if(d<=0)return{x:P[0][0],y:P[0][1],dx:P[1][0]-P[0][0]};if(d>=p.len)return{x:P[n][0],y:P[n][1],dx:0};
 while(p.l[i]<d)i++;var u=(d-p.l[i-1])/(p.l[i]-p.l[i-1]||1);return{x:P[i-1][0]+(P[i][0]-P[i-1][0])*u,y:P[i-1][1]+(P[i][1]-P[i-1][1])*u,dx:P[i][0]-P[i-1][0]}}
// Ist der Weg ab Strecke d frei? andere = [{pos(t) → {x,y}|null, rx, ry}], t = Sekunden ab jetzt; Stoß = innerhalb der Ellipse (halbe Breiten beider zusammen)
function stoss(x,y,o,q){var a=(x-q.x)/o.rx,b=(y-q.y)/o.ry;return a*a+b*b<1}
function wegFrei(p,d,andere){var T=(p.len-d)/V;for(var t=0;t<=T+.2;t+=.12){var q=auf(p,d+t*V);for(var i=0;i<andere.length;i++){var z=andere[i].pos(t);if(z&&stoss(q.x,q.y,andere[i],z))return false}}return true}
// Buchung im Weltkern: erste volle Spielstunde nach der Ankunftszeit (kern.js, einmal je 500 Ticks)
function buchung(k){return Math.ceil(k.um/STUNDE)*STUNDE}
function schluessel(k){return k.um+':'+k.nr}
// Wo ist ein Kunde gerade, wenn man erst jetzt hinschaut? tempo = Spieltempo (0 zählt wie 1). → {st, d, t, hat}; st: draussen, kommt, schaut, zahlt, geht, weg
function einstieg(k,tick,tempo,i,da){var f=TPS*(tempo||1),rest=(buchung(k)-tick)/f,len=wegRein(i).len;
 if(k.kam<0){if(rest<-2)return{st:'draussen'};if(rest<SCHAU)return da?{st:'schaut',t:SCHAU-Math.max(0,rest)}:{st:'draussen'};var d=len-(rest-SCHAU)*V;return d>0&&da?{st:'kommt',d:d}:{st:'draussen'}}
 if(k.kam===0)return{st:'weg'};
 var s=-rest,c=eile(k,tempo),ez=zahlZeit(k)/c;if(s<ez)return{st:k.kauft.length||redet(k)?'zahlt':'schaut',t:Math.max(0,s)*c,hat:k.kauft.length>0&&s*c>=greifZeit(k)};
 var dr=(s-ez)*V;return dr<wegRaus(i).len?{st:'geht',d:dr,hat:k.kauft.length>0}:{st:'weg'}}
// Vorlauf in Ticks, mit dem er losgehen muss, damit er zur Buchung eine Weile schaut
function vorlauf(tempo,i){return (wegRein(i).len/V+SCHAU)*TPS*(tempo||1)}
// Plätze füllen. alt = [kurz|null × 10], ware = Ware am Stand (neueste zuerst), fest = [{platz, s}] gekaufte, noch nicht mitgenommene Stücke vor ihrem Käufer.
// Was schon liegt, bleibt liegen; leere Plätze bekommen zuerst Stücke mit Geschichte, dann das Stärkste, möglichst jede Sorte einmal. Nie ein Stück doppelt.
function tischPlan(alt,ware,fest){var da={},neu=[],benutzt={},sorte={},i;ware.forEach(function(s){da[s.id]=s});fest.forEach(function(f){benutzt[f.s.id]=1});
 for(i=0;i<PLAETZE;i++)neu.push(null);fest.forEach(function(f){var p=f.platz;for(var n=0;neu[p]&&n<PLAETZE;n++)p=(p+1)%PLAETZE;if(!neu[p])neu[p]=f.s});
 for(i=0;i<PLAETZE;i++){var a=alt[i];if(a&&!neu[i]&&da[a.id]&&!benutzt[a.id]){neu[i]=da[a.id];benutzt[a.id]=1}}
 neu.forEach(function(s){if(s)sorte[s.def]=(sorte[s.def]||0)+1});
 var R=ware.filter(function(s){return !benutzt[s.id]}).sort(function(a,b){return(b.stufe|0)-(a.stufe|0)||(b.power|0)-(a.power|0)||(a.id<b.id?-1:a.id>b.id?1:0)});
 [0,5,2,7,4,9,1,6,3,8].forEach(function(p){if(neu[p]||!R.length)return;var b=0,bn=1e9;for(var j=0;j<R.length;j++){var n=sorte[R[j].def]||0;if(n<bn){bn=n;b=j}if(!n)break}var s=R.splice(b,1)[0];neu[p]=s;sorte[s.def]=(sorte[s.def]||0)+1});
 return neu}
var RE={SPLATZ:SPLATZ,TAG:TAG,STUNDE:STUNDE,V:V,SCHAU:SCHAU,ZAHL:ZAHL,GREIF:GREIF,PLAETZE:PLAETZE,MAXK:MAXK,platzX:platzX,wegRein:wegRein,wegRaus:wegRaus,wegSeit:wegSeit,auf:auf,wegFrei:wegFrei,stoss:stoss,buchung:buchung,
 zahlZeit:zahlZeit,greifZeit:greifZeit,schluessel:schluessel,einstieg:einstieg,vorlauf:vorlauf,tischPlan:tischPlan};
if(typeof module!=='undefined'&&module.exports){module.exports=RE;return}

// ══════ Hauptkern ══════
var L4=root.L4,D=root.document;if(!L4||!D||/[?&](wk|wk5)=0\b/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),VS=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',MASS=L4.MASS,FONT='"AT3 Text",monospace',TX=null;
var jetzt=function(){return root.performance.now()},wahl=function(a){return a[Math.floor(Math.random()*a.length)]};      // Zufall nur für Sprüche beim Schauen, nie fürs Spiel
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function t(k,w){var s=TX&&TX[k]!=null?TX[k]:'';if(Array.isArray(s))s=wahl(s);return w?String(s).replace(/\{(\w+)\}/g,function(m,n){return w[n]!=null?w[n]:m}):s}
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function leinwand(w,h){var c=D.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c}
if(root.fetch&&SKRIPT)root.fetch(BASIS+'../sprache/kunden-en.json'+(VS?'?v='+VS:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j;if(TISCHBILD)tischMalen()}).catch(function(e){if(root.console)console.warn('WK5 texts:',e)});
function kern(){var S=root.AT3SPIEL;return PROBE?PROBE.kern:S&&S.kern?S.kern():null}
function uhr(){var K=kern(),Z=K&&K.zustand;return{tick:Z?Z.tick|0:0,tempo:Z&&Z.tempo!=null?Z.tempo:1}}
var PROBE=null;
function stueckName(s){if(s.def==='painting')return t('gemaelde',{n:s.name});      // ML5
 if(s.ng)return s.name?'“'+s.name+'” ('+s.ng[0]+')':s.ng[0];      // NG8
 var G=TX&&TX.guete||[],N=TX&&TX.stueck||{},n=(G[s.q|0]||'')+' '+(N[s.def]||s.def);return s.name?'“'+s.name+'” ('+n+')':n.charAt(0).toUpperCase()+n.slice(1)}

// ── Bilder aus dem Kampfkern (Waffenbogen und Figurenstreifen) ──
var KAp=null;function anschluss(){if(KAp)return KAp;var S=root.AT3SPIEL,A=S&&(S.anschluss||S.lf&&S.lf.anschluss);if(A)return KAp=A().then(function(k){return{k:k,b:''}});
 if(root.AT3Kampf)return KAp=Promise.resolve({k:root.AT3Kampf,b:BASIS+'../'});if(!PROBE)return Promise.reject(new Error('no game'));
 return KAp=new Promise(function(ok,no){var s=D.createElement('script');s.src=BASIS+'../kampfanschluss.js'+(VS?'?v='+VS:'');s.onload=function(){ok({k:root.AT3Kampf,b:BASIS+'../'})};s.onerror=function(){KAp=null;no(new Error('kampfanschluss.js'))};D.head.appendChild(s)})}
function frage(art,wunsch){return anschluss().then(function(a){var k=a.k.starteKern(a.b,VS);return k.bereit.then(function(){return new Promise(function(ok,no){var nr=++a.k.nr;a.k.warte[nr]={ok:ok,nein:no};k.w.postMessage({art:art,nr:nr,wunsch:wunsch})})})})}

// ══════ Ware auf dem Tisch ══════
var O=L4.ortVon('market-stall');if(!O)return;
var FY=O.rect.y+O.rect.h,TISCHY=FY-Math.round(MASS*.5),PLANE=FY-Math.round(MASS*1.6)+7,BX=MARKT?MARKT.arms.x0:1022,BW=MARKT?MARKT.arms.x1-MARKT.arms.x0:352,HOCH={spear:1,trident:1,halberd:1,javelin:1,greatsword:1,bow:1};
var SAUS=/[?&]mvn=0(?![0-9])/.test(root.location&&root.location.search||'');function zumSchrein(k){return !SAUS&&!!MARKT&&!!k&&k.art==='fan'&&!!(root.L4STAENDE&&L4STAENDE.vera&&L4STAENDE.vera())}
function amSchrein(q){return q.platz!=null&&q.platz>=SPLATZ}
var STAND=null,TISCH=[],TISCHBILD=false,DEKO=null,WB={},WBn=0,WBlaeuft=false,PREIS={},M={tisch:0,tischMs:0,schritt:0,schrittMax:0,n:0,fehler:'',kunden:0};
for(var pi=0;pi<PLAETZE;pi++)TISCH.push(null);
function zst(z){return z>=60?0:z>=25?1:2}      // wie KK.waffenSchluessel, hier Zustand in Prozent
function wbKey(s){return[s.kind,s.def,s.q|0,s.mat||'metal',zst(s.zustand==null?100:s.zustand),Math.min(5,s.stufe|0)].join('|')+(s.modell?'|'+s.modell:'')}
function fuerKern(s){return{kind:s.kind,def:s.def,q:s.q|0,mat:s.mat||'metal',zustand:(s.zustand==null?100:s.zustand)/100,stufe:s.stufe|0,modell:s.modell}}
function bilderHolen(){if(WBlaeuft)return;var L=TISCH.filter(function(s){return s&&WB[wbKey(s)]===undefined});if(!L.length)return;WBlaeuft=true;if(WBn>120){var b={};TISCH.forEach(function(s){if(s&&WB[wbKey(s)])b[wbKey(s)]=WB[wbKey(s)]});WB=b;WBn=Object.keys(b).length}
 frage('waffenbild',{stuecke:L.map(fuerKern),hoch:1}).then(function(r){L.forEach(function(s){var k=wbKey(s),q=r.teile[k];if(WB[k]!==undefined)return;WB[k]=null;if(!q)return;var c=leinwand(q.w,q.h);c.getContext('2d').drawImage(r.bild,q.x,q.y,q.w,q.h,0,0,q.w,q.h);WB[k]=c;WBn++});if(r.bild.close)r.bild.close()},
  function(e){M.fehler=String(e&&e.message||e);L.forEach(function(s){if(WB[wbKey(s)]===undefined)WB[wbKey(s)]=null})}).then(function(){WBlaeuft=false;tischMalen();bilderHolen()})}
function reserviert(){var f=[];LEUTE.forEach(function(q){if(q.st==='weg'||q.k.kam!==1||q.hat||!q.k.kauft.length)return;var p=q.platz,s=q.k.kauft[0];if(!amSchrein(q))TISCH.forEach(function(x,i){if(x&&x.id===s.id)p=i});if(p!=null)f.push({platz:p,s:s})});
 LEUTE.forEach(function(q){var h=q.k.handel;if(!redet(q.k)||h.ausgang!=='geplatzt'||!h.was||q.k.kam!==1||q.platz==null||q.st==='geht'||q.st==='weg'||f.some(function(x){return x.s.id===h.was.id}))return;var p=q.platz;if(!amSchrein(q))TISCH.forEach(function(x,i){if(x&&x.id===h.was.id)p=i});f.push({platz:p,s:h.was})});return f}
function reserviertN(){var n=0;LEUTE.forEach(function(q){if(q.st!=='weg'&&q.k.kam===1&&!q.hat)n+=q.k.kauft.length});return n}
function anzahl(){return(STAND?STAND.n|0:0)+reserviertN()}
function tischNeu(){var alt=TISCH.map(function(s){return s?s.id:''}).join()+'#'+TISCHBILD;(STAND&&STAND.ware||[]).forEach(function(s){PREIS[s.id]=s.preis});var RA=reserviert(),RV=RA.filter(function(f){return f.platz<SPLATZ}),RS=RA.filter(function(f){return f.platz>=SPLATZ}).map(function(f){return f.s}),SO=root.L4STAENDE?L4STAENDE.nimmt(STAND&&STAND.ware||[],RA.map(function(f){return f.s.id}),RS):null;      // MV4: Stücke mit Geschichte liegen am Stand Souvenirs, nie doppelt
 TISCH=tischPlan(TISCH,(STAND&&STAND.ware||[]).filter(function(s){return !SO||!SO[s.id]}),RV);
 var an=TISCH.some(Boolean),n=anzahl();if(alt===TISCH.map(function(s){return s?s.id:''}).join()+'#'+an&&n===tischNeu.n)return;tischNeu.n=n;TISCHBILD=an;tischMalen();bilderHolen()}
function dekoWeg(weg){var b=L4.bilder().filter(function(x){return x.id==='sf3-market-stall-deko'})[0];if(weg&&b){DEKO=b;L4.entferne(b.id)}else if(!weg&&DEKO&&!b){L4.bild(DEKO);DEKO=null}}
function tischMalen(){if(!TISCHBILD){L4.entferne('wk5-tisch');L4.entferne('wk5-hinten');dekoWeg(false);return}dekoWeg(true);var t0=jetzt(),y0=PLANE-2,c=leinwand(BW,FY+2-y0),g=c.getContext('2d'),i;g.imageSmoothingEnabled=false;g.translate(-BX,-y0);
 // hinten an der Wand lehnt das Lange (Spitze nach oben), oben unter der Plane und unten hinter dem Tisch verdeckt
 // MV12: Es lehnt in einem eigenen Bild hinter dem Händler, denn er kommt jetzt hinter dem Tisch zu seinen Kunden
 var gv=g,ch=null,lang=0;if(FS&&MARKT){ch=leinwand(BW,TISCHY+2-y0);g=ch.getContext('2d');g.imageSmoothingEnabled=false;g.translate(-BX,-y0)}
 g.save();g.beginPath();g.rect(BX,PLANE,BW,TISCHY-PLANE);g.clip();for(i=0;i<PLAETZE;i++){var s=TISCH[i],b=s&&WB[wbKey(s)];if(!s||!HOCH[s.def]||!b)continue;g.save();g.translate(platzX(i),TISCHY+6);g.rotate(Math.PI+.06*((i%3)-1));g.drawImage(b,-Math.round(b.width/2),0);g.restore();lang++}g.restore();if(ch)tafel();g=gv;
 if(ch){if(lang||anzahl())L4.bild({id:'wk5-hinten',ort:'market-stall',x:BX,y:y0,w:BW,h:ch.height,fy:FY-33.4,fuss:{x:BX,y:FY-40,w:BW,h:6},img:ch});else L4.entferne('wk5-hinten')}
 for(i=0;i<PLAETZE;i++){s=TISCH[i];b=s&&WB[wbKey(s)];if(!s)continue;var x=platzX(i);
  if(!HOCH[s.def]){R(g,x-10,TISCHY,20,1,'rgba(35,24,12,.45)');if(!b)R(g,x-9,TISCHY-4,18,4,'#8a8f90');else if(s.kind==='weapon'){g.save();g.translate(x-Math.round(b.height/2),TISCHY+1);g.rotate(-Math.PI/2);g.drawImage(b,0,0);g.restore()}else g.drawImage(b,x-Math.round(b.width/2),TISCHY+1-b.height)}
  // Preiszettel an der Tischkante
  var p=PREIS[s.id],zt=p==null?'':p<10000?String(p):Math.floor(p/1000)+'k';if(zt){g.font='7px '+FONT;var w=MARKT?MARKT.kleinB(zt)+6:Math.ceil(g.measureText(zt).width)+6;R(g,x-w/2+1,TISCHY+4,w,10,'#2f2012');R(g,x-w/2,TISCHY+3,w,10,(s.stufe|0)>0?'#e6b8a0':'#e6dcbc');R(g,x-1,TISCHY+2,1,2,'#5a5048');g.fillStyle='#2a1a10';g.textAlign='center';g.textBaseline='top';if(MARKT)MARKT.klein(g,zt,x,TISCHY+6,'#2a1a10');else g.fillText(zt,Math.round(x),TISCHY+5)}}
 // Tafel mit der Stückzahl, hängt links unter der Plane (MV12: an der Rückwand, sonst verdeckt sie den Händler)
 if(!ch)tafel();
 function tafel(){var z1=t('tafel',{n:anzahl()}),z2=t('tafel.sub');if(z1){g.font='9px '+FONT;var tw=Math.ceil(g.measureText(z1).width);g.font='6px '+FONT;tw=Math.max(tw,MARKT?MARKT.kleinB(z2):Math.ceil(g.measureText(z2).width))+10;var tx=BX+12,ty=PLANE+5;
  R(g,tx+5,PLANE,1,5,'#3a3430');R(g,tx+tw-6,PLANE,1,5,'#3a3430');R(g,tx,ty,tw,21,'#2c1c10');R(g,tx+1,ty+1,tw-2,19,'#3b3a35');R(g,tx+1,ty+1,tw-2,1,'#55534b');g.textAlign='center';g.textBaseline='top';g.fillStyle='#ece8dc';g.font='9px '+FONT;g.fillText(z1,Math.round(tx+tw/2),ty+3);g.fillStyle='#c9b27a';g.font='6px '+FONT;if(MARKT)MARKT.klein(g,z2,tx+tw/2,ty+14,'#d8c28a');else g.fillText(z2,Math.round(tx+tw/2),ty+13)}}
 L4.bild({id:'wk5-tisch',ort:'market-stall',x:BX,y:y0,w:BW,h:c.height,fy:FY+1,fuss:{x:BX,y:FY-40,w:BW,h:40},img:c});M.tisch++;M.tischMs=Math.max(M.tischMs,jetzt()-t0)}

// ══════ Figuren ══════
// Aussehen je Art: Statur, Haut, Kleidfarbe, eigenes Zeug (Güte 0) und Kopfbedeckung, dazu je Kunde eine kleine Abweichung aus dem Namen. Werte wie oroG in npc.js (1.0 bogner.js).
var LOOK={bauer:{h:172,w:78,age:44,cloth:'#8a7446',kopf:'stroh',zeug:['leftleg','rightleg']},soeldner:{h:186,w:92,age:35,cloth:'#5a2a26',zeug:['chestplate','leftarm','rightarm'],q:1},ehemann:{h:168,w:64,age:39,cloth:'#6f7f8a',kopf:'kapuze',farbe:['#59636b','#78848d']},
 witwe:{h:160,w:60,age:52,cloth:'#26232b',kopf:'tuch',farbe:['#1d1b22','#3a3642']},schule:{h:178,w:88,age:48,cloth:'#8c2f2a',kopf:'band',farbe:['#b8902f','#e6c46a'],zeug:['leftshoulder','rightshoulder']},
 sammler:{h:174,w:104,age:58,cloth:'#5b2f73',kopf:'kranz',farbe:['#5f7a3a','#8fa85a']},lump:{h:165,w:58,age:66,cloth:'#5d5240',kopf:'kapuze',farbe:['#4a4030','#6b5d45'],sack:1}};
var HAUT=[['#d9ac82','#9c7353'],['#c08a5c','#83553a'],['#a97851','#735036'],['#8a5c3c','#5c3b26'],['#e2bd98','#a98262']],HAAR=['#2e2a33','#6d4930','#8f8a86','#3b2a1c','#a8793f'];
function hash(s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);return h>>>0}
function ding(id,kind,def,q,mat,z,blut){return{id:id,kind:kind,def:def,q:q,material:mat||'metal',durability:Math.max(1,z),maxDurability:100,up:{sharp:0,durable:0,balance:0,penetration:0},blood:blut||0}}
function mitnehmen(e,teile){(teile||[]).forEach(function(s){var x=ding(s.id,s.kind,s.def,s.q|0,s.mat,s.zustand==null?100:s.zustand,Math.min(60,(s.stufe|0)*12));if(s.kind==='weapon'){if(!e.weapon)e.weapon=x}else if(s.kind==='shield'){if(!e.shield)e.shield=x}else e.armor[s.def]=x});return e}
function gVon(k,teile){var A=LOOK[k.art]||LOOK.bauer,h=hash(k.name+k.art),body={},st={},hp=HAUT[h%5],fr=k.art==='witwe';
 'head neck chest belly ls rs lua rua lfa rfa lh rh lt rt lsh rsh lf rf'.split(' ').forEach(function(b){body[b]={hp:100,max:100,strength:20,agility:20,robust:20,protection:0,pain:0,bleed:0,grade:0,chronic:0,missing:false,injury:'',wounds:[]}});
 'strength stamina condition agility dexterity reflex precision block balance toughness pain will aggression tactics teamwork experience morale'.split(' ').forEach(function(s){st[s]=20});
 var e={weapon:null,secondary:null,shield:null,armor:{}};(A.zeug||[]).forEach(function(d){e.armor[d]=ding('wk5-'+k.art+d,'armor',d,A.q|0,'leather',60)});
 mitnehmen(e,teile);
 return{id:'wk5-'+h,name:k.name,age:A.age+h%9-4,height:A.h+(h>>>4)%9-4,weight:A.w+(h>>>8)%13-6,arm:76,leg:93,fat:k.art==='sammler'?32:fr?20:14,muscle:k.art==='soeldner'?40:22,armStrength:30,potential:40,fatigue:0,blood:100,fame:0,traits:[],skills:{},mastery:{},moves:{},stats:st,body:body,scars:[],
  equipment:{weapon:null,secondary:null,shield:null,armor:{}},enemyGear:e,appearance:{skin:hp[0],shade:hp[1],hair:HAAR[(h>>>12)%5],style:fr?1:(h>>>16)%6,beard:fr||k.art==='ehemann'?0:(h>>>20)%4,cloth:A.cloth,voice:1}}}
// Streifen: gehen 0–7, stehen 8, umschauen 10–11, je Zeile eine Blickrichtung. leer = ohne Ware, voll = mit dem gekauften Stück
function gast(k){var G=root.AT3MARKTGAST;return k&&k.pid!=null&&k.mr&&G&&G.an&&G.an()?G:null}      // MV3: echter Reisender
function streifen(k,teile){var G=gast(k);return G?G.figur(k).then(function(p){return streifenAus(k,teile,p)},function(){return streifenAus(k,teile,null)}):streifenAus(k,teile,null)}
function streifenAus(k,teile,p){var je=function(T){if(!p)return gVon(k,T);var g=JSON.parse(JSON.stringify(p));mitnehmen(g.enemyGear,T);return g},gs=[{id:'wk5',g:je(null),leute:!!p}];if(teile)gs.push({id:'wk5v',g:je(teile),leute:!!p});
 return frage('ludusbild',{gs:gs}).then(function(r){var a=r.bilder[0],b=teile?r.bilder[1]:a;if(!a||!b)throw new Error('ludusbild');var c=kleiden(k,a,b,!!teile);[r.bilder[0],r.bilder[1]].forEach(function(x){if(x&&x.bild.close)x.bild.close()});return c})}
// Kopfbedeckung und Sack einmal in den Streifen malen. Der Kopf wird am unbewaffneten Streifen gesucht (sonst hielte eine Speerspitze als Kopf her); was am bewaffneten Streifen dort anders
// ist (Klinge vor dem Kopf), kommt danach wieder obenauf. Trägt er einen gekauften Helm, bleibt der eigene Hut weg. Der Sack hängt auf dem Rücken, also hinter der Figur.
// MV3: Hutformen aus dem Porträtkatalog → Malweise im Streifen
var HUT={strohhut:'stroh',reisehut:'stroh',stirnband:'band',stirnreif:'band',priesterbinde:'band',krone:'krone','kranz-blumen':'kranz',lorbeer:'kranz',kapuze:'kapuze',schleier:'tuch',kopftuch:'kapuze',lappen:'kappe',filzkappe:'kappe',lederkappe:'kappe',wollmuetze:'kappe',peruecke:'perle'};
function ton(c,k){var h=/^#[0-9a-f]{6}$/i.test(c||'')?c:'#7e5836',z=k<0?0:255;k=Math.abs(k);return'#'+[1,3,5].map(function(i){var v=parseInt(h.slice(i,i+2),16);return Math.round(v+(z-v)*k).toString(16).padStart(2,'0')}).join('')}
// Tracht aus dem Porträt: Schürze, Halstuch oder Schärpe. Umgefärbt werden nur Punkte in der Kleidfarbe (hell und dunkel bleiben), also nie Haut, Haar, Gürtel oder Ware davor
var TRACHT={schuerze:[15,36,.16,1],lederschuerze:[15,36,.16,1],halstuch:[12,16,-.3,1.3],schaerpe:[23,26,-.3,1.3]};
function trachtMalen(g,E,x0,y0,cw,top,hx,hw,vr){var Q=TRACHT[E.tracht],z=E.trachtFarben&&E.trachtFarben[0];if(!Q||!z||!E.tuch)return;var F=function(c){return[1,3,5].map(function(i){return parseInt(c.slice(i,i+2),16)})},t=F(E.tuch),n=F(z),ts=t[0]+t[1]+t[2]+1,h=Q[1]-Q[0],m=g.getImageData(x0,y0+top+Q[0],cw,h),d=m.data,
  l=hx-x0+(vr>0?Q[2]:1-Q[3])*hw,r=hx-x0+(vr>0?Q[3]:1-Q[2])*hw;
 for(var y=0;y<h;y++)for(var x=Math.max(0,Math.round(l));x<=r&&x<cw;x++){var i=(y*cw+x)*4,q=(d[i]+d[i+1]+d[i+2])/ts;if(d[i+3]<200||q<.45||q>1.6||Math.abs(d[i]-t[0]*q)+Math.abs(d[i+1]-t[1]*q)+Math.abs(d[i+2]-t[2]*q)>30)continue;q=Math.min(1.15,q);d[i]=Math.min(255,n[0]*q);d[i+1]=Math.min(255,n[1]*q);d[i+2]=Math.min(255,n[2]*q)}
 g.putImageData(m,x0,y0+top+Q[0])}
function kleiden(k,a,b,voll,O){var A=LOOK[k.art]||{},E=a.kleid;if(E)A={kopf:HUT[E.kopf]||'',farbe:[E.farben[0]||'#7e5836',E.farben[1]||ton(E.farben[0],.22)],sack:A.sack};var sp=O?O.n:12,zz=O?O.z:2,W=a.cw*sp,H=a.ch*zz,c=leinwand(W,H),g=c.getContext('2d',{willReadFrequently:true}),n=leinwand(W,H).getContext('2d',{willReadFrequently:true});n.drawImage(a.bild,0,0);g.drawImage(b.bild,0,0);
 var N=n.getImageData(0,0,W,H).data,vor=voll?g.getImageData(0,0,W,H):null,helm=voll&&k.kauft.some(function(s){return s.def==='helm'}),F=A.farbe||['#b89a4a','#d8bc6a'],kopf=A.kopf&&!helm?A.kopf:'',sack=A.sack||voll&&k.kauft.length>1;
 var kb=0;for(var z=0;z<zz;z++)for(var s=0;s<sp;s++){if(s===9&&!O)continue;var x0=s*a.cw,y0=z*a.ch,top=-1,x,y,l=1e9,r=-1;for(y=0;y<a.ch&&top<0;y++){var br=0;for(x=0;x<a.cw;x++)if(N[((y0+y)*W+x0+x)*4+3]>120)br++;if(br>5)top=y}if(top<0)continue;      // MV4: erst die breite Zeile ist der Scheitel, ein Haarknoten nicht (sonst schwebt der Hut)
 
  for(y=top+2;y<top+8;y++)for(x=0;x<a.cw;x++)if(N[((y0+y)*W+x0+x)*4+3]>120){l=Math.min(l,x);r=Math.max(r,x)}
  if(O){var zl=0,zs=0;for(x=0;x<a.cw;x++)if(N[((y0+top)*W+x0+x)*4+3]>120){zs+=x;zl++}var mi=Math.round(zs/zl),dicht=function(xx,yy){return xx>=0&&xx<a.cw&&N[((y0+yy)*W+x0+xx)*4+3]>120};l=mi;r=mi;      // MV12: erhobene Hände gehören nicht zum Kopf
   for(y=top+2;y<top+8;y++){x=mi;while(dicht(x-1,y))x--;l=Math.min(l,x);x=mi;while(dicht(x+1,y))x++;r=Math.max(r,x)}if(!kb)kb=r-l+1;r=Math.min(r,l+kb-1)}
  var vr=z?-1:1,hx=x0+l,hy=y0+top,hw=r-l+1;g.save();g.beginPath();g.rect(x0,y0,a.cw,a.ch);g.clip();
  if(E&&E.tracht)trachtMalen(g,E,x0,y0,a.cw,top,hx,hw,vr);
  if(kopf==='stroh'){R(g,hx-4,hy+2,hw+8,2,E?ton(F[0],-.35):'#8a6c2c');R(g,hx-4,hy+1,hw+8,2,F[1]);R(g,hx+1,hy-2,hw-2,4,F[0]);R(g,hx+1,hy-2,hw-2,1,F[1]);R(g,hx+1,hy+1,hw-2,1,'#7a3a22');R(g,hx-4+(s%3)*5,hy+3,2,1,F[1])}
  else if(kopf==='band'){R(g,hx,hy+3,hw,2,F[0]);R(g,hx,hy+3,hw,1,F[1])}
  else if(kopf==='kranz'){for(x=0;x<hw;x+=2)R(g,hx+x,hy+2+(x&2?1:0),2,2,F[x&2?0:1])}
  else if(kopf==='kappe'||kopf==='perle'){R(g,hx-1,hy-1,hw+2,6,F[0]);R(g,hx,hy-2,hw,1,F[1]);R(g,hx,hy-1,hw,1,F[1]);R(g,hx-1,hy+4,hw+2,1,ton(F[0],-.35));if(kopf==='perle'){R(g,hx-2,hy+2,3,9,F[0]);R(g,hx+hw-1,hy+2,3,9,F[0])}}
  else if(kopf==='krone'){R(g,hx,hy+2,hw,3,F[0]);R(g,hx,hy+2,hw,1,F[1]);for(x=0;x<hw;x+=3)R(g,hx+x,hy-1,1,3,F[1])}
  else if(kopf){var tief=kopf==='tuch'?17:13;R(g,hx-1,hy-1,hw+2,4,F[0]);R(g,hx,hy-2,hw,2,F[1]);R(g,vr>0?hx-2:hx+hw-3,hy+2,5,tief,F[0]);R(g,vr>0?hx-2:hx+hw+1,hy+2,1,tief,F[1])}
  if(vor&&kopf){var m=g.getImageData(x0,y0,a.cw,Math.min(a.ch,top+20)),d=m.data,vd=vor.data;for(y=0;y<m.height;y++)for(x=0;x<a.cw;x++){var i=((y0+y)*W+x0+x)*4,j=(y*a.cw+x)*4;if(vd[i+3]>120&&Math.abs(vd[i]-N[i])+Math.abs(vd[i+1]-N[i+1])+Math.abs(vd[i+2]-N[i+2])+(N[i+3]<120?99:0)>60){d[j]=vd[i];d[j+1]=vd[i+1];d[j+2]=vd[i+2];d[j+3]=255}}g.putImageData(m,x0,y0)}
  if(sack){g.globalCompositeOperation='destination-over';var sx=x0+a.ax-vr*10,sy=y0+a.ay-Math.round(MASS*.62)+(!O&&s<8&&s%4>1?1:0);[[5,3],[8,3],[9,4],[9,4],[8,3],[6,2]].reduce(function(yy,q,i){R(g,sx-q[0],yy,q[0]*2,q[1],i<2?'#a08a5c':i<4?'#8f7a4e':'#75633d');return yy+q[1]},sy);g.globalCompositeOperation='source-over'}
  g.restore()}
 return{bild:c,cw:a.cw,ch:a.ch,ax:a.ax,ay:a.ay}}

// ── Kunden ──
// q: {k, key, st, platz, pf, d, t, x, fy, dir, col, hat, leer, voll, fig, schau, sprach}
var LEUTE=[],GESEHEN={},SPRICHT=0;
function neuerKunde(k){var q={k:k,key:schluessel(k),st:'draussen',platz:null,pf:null,d:0,t:0,x:REIN[0][0],fy:REIN[0][1],dir:0,col:8,weg:0,hat:false,leer:null,voll:null,fig:null,gesagt:false,wart:0,blase:null};LEUTE.push(q);GESEHEN[q.key]=1;return q}
function personVon(k){var G=gast(k),eigen={g:gVon(k,null),leute:false};return G?G.figur(k).then(function(p){if(!p)return eigen;return{g:JSON.parse(JSON.stringify(p)),leute:true}},function(){return eigen}):Promise.resolve(eigen)}      // MV12
function holeBild(q,voll){if(FS&&FS.gesten)FS.gesten(q,personVon,kleiden);var f=voll?'fragtV':'fragt';if(q[f]||voll&&q.voll||!voll&&q.leer)return;q[f]=1;streifen(q.k,voll?q.k.kauft:null).then(function(b){q[voll?'voll':'leer']=b;if(q.fig)L4.neuZeichnen()},function(e){M.fehler=String(e&&e.message||e);q[voll?'ohneV':'ohne']=1})}
function male(g,q){var b=q.hat&&q.voll||q.leer,x=q.fig.x,y=q.fig.fy;if(!b){g.fillStyle='rgba(20,16,10,.28)';g.fillRect(x-10,y-2,20,4);return}if(FS&&FS.male&&FS.male(g,q,q.ges,function(c,z,ox,oy){g.drawImage(b.bild,c*b.cw,z*b.ch,b.cw,b.ch,x-b.ax+ox,y-b.ay+oy,b.cw,b.ch)}))return;g.drawImage(b.bild,q.col*b.cw,q.dir*b.ch,b.cw,b.ch,x-b.ax,y-b.ay,b.cw,b.ch)}
function zeigen(q,an){if(an===!!q.fig)return;if(an){q.fig=L4.figur({id:'wk5-'+q.k.nr+'-'+(q.k.um%TAG),art:'kunde',x:Math.round(q.x),y:Math.round(q.fy),fy:Math.round(q.fy),bw:36,bh:96,tw:16,th:62,male:function(g){male(g,q)},tippen:function(){karte(q)}});M.kunden++}
 else{L4.entferne(q.fig.id);q.fig=null;still(q)}}
function setze(q){if(q.fig){q.fig.x=Math.round(q.x);q.fig.y=q.fig.fy=Math.round(q.fy)}}
function fort(q){q.st='weg';zeigen(q,false);q.leer=q.voll=q.ges=null;LEUTE.splice(LEUTE.indexOf(q),1)}
function imFeld(){return LEUTE.filter(function(q){return q.fig})}
function belegt(i,ohne){return LEUTE.some(function(q){return q!==ohne&&q.platz===i&&q.st!=='geht'&&q.st!=='weg'})}
// Platz zum Schauen: möglichst vor einem Stück, das zu ihm passt
var MAG={bauer:function(s){return s.def==='club'||s.def==='axe'},soeldner:function(s){return /^(dagger|short|gladius|long|greatsword)$/.test(s.def)},ehemann:function(s){return s.def==='dagger'},witwe:function(s){return s.stufe>0||s.kills>0},schule:function(s){return s.kind==='shield'||s.def==='helm'},sammler:function(s){return s.stufe>=2},lump:function(){return true}};
function waehlePlatz(q){var b=null,bw=-1;if(zumSchrein(q.k)){var S=q.k.kam===1?[10,11,12]:[11,12,10];for(var n=0;n<3;n++)if(!belegt(S[n],q))return S[n];return null}var sid=q.k.kam===1?stueckId(q.k):null;if(sid)for(var j=0;j<PLAETZE;j++)if(TISCH[j]&&TISCH[j].id===sid&&!belegt(j,q))return j;
 for(var i=0;i<PLAETZE;i++){if(belegt(i,q))continue;var s=TISCH[i],w=s?(MAG[q.k.art]&&MAG[q.k.art](s)?20:2):0;w-=i*.1;if(w>bw||b==null){bw=w;b=i}}return b}
// Wer sonst unterwegs ist, als Funktion der Zeit ab jetzt
function andere(ohne){var A=[];LEUTE.forEach(function(q){if(q===ohne||!q.fig)return;if(q.pf&&!q.leih&&(q.st==='kommt'||q.st==='geht'||q.st==='seit')){var d0=q.d,p=q.pf,ende=q.st==='geht';A.push({rx:17,ry:8,pos:function(t){var d=d0+t*V;return ende&&d>p.len?null:auf(p,d)}})}else A.push({rx:17,ry:8,pos:function(){return{x:q.x,y:q.fy}}})});
 var N=root.L4NPC,H;try{H=N&&N.runde&&N.wagen&&N.wagen().an?N.runde():null}catch(e){}if(H){var u0=N.uhr()+40;A.push({rx:20,ry:10,pos:function(t){return huhn(H,u0+t,0)}});A.push({rx:58,ry:10,pos:function(t){return huhn(H,u0+t,40)}})}
 if(root.L4MALERKUNDEN)A=A.concat(L4MALERKUNDEN.andere());      // ML5
 if(root.L4KARREN)A=A.concat(L4KARREN.andere());      // MV5: rollende Karren und ihre Leute
 return A}
// Lage der Hühnerfrau zur Zeit u auf ihrer Runde (wie huhnSchritt in npc.js), hinten = Abstand dahinter (Wagen 40)
function npcAuf(p,d){var P=p.pt,n=P.length-1,i=1;if(d<=0)return{x:P[0].x,y:P[0].y};if(d>=p.len)return{x:P[n].x,y:P[n].y};while(p.l[i]<d)i++;var u=(d-p.l[i-1])/(p.l[i]-p.l[i-1]||1);return{x:P[i-1].x+(P[i].x-P[i-1].x)*u,y:P[i-1].y+(P[i].y-P[i-1].y)*u}}
function huhn(Rn,u,hinten){var T=((u%Rn.T)+Rn.T)%Rn.T,S=Rn.segs,i=0;while(i<S.length-1&&T>=S[i].t2)i++;var s=S[i],d=T<s.t1?0:(T-s.t1)*Rn.v,w=d-hinten;if(w<0&&hinten){s=S[(i+S.length-1)%S.length];w=Math.max(0,s.pf.len+w)}return npcAuf(s.pf,Math.max(0,w))}
function torBelegt(){if(MARKT)return false;var N=root.L4NPC,m=N&&N.modus?N.modus():'';return m==='einzug'||m==='auszug'}      // Zug des Sklavenhändlers: nicht auch noch ins Tor
function los(q,pf,st,d){if(!wegFrei(pf,d||0,andere(q)))return false;q.shalt=0;q.pf=pf;q.d=d||0;q.st=st;q.t=0;still(q);return true}
// Sprechblase über dem Kopf (L4.zeige aus tippen.js), immer nur eine zugleich; der Kaufspruch geht vor
function still(q){if(q.blase&&L4.zeige){L4.zeige(q.blase,null);q.blase=null}}
function sage(q,text,ms,vor){if(!text||!L4.zeige||!q.fig)return false;if((UHR<SPRICHT||FS&&FS.aktiv&&FS.aktiv())&&!vor)return false;if(vor)LEUTE.forEach(still);q.blase={x:Math.round(q.x),y:Math.round(q.fy-MASS-8)};L4.zeige(q.blase,text,{ms:ms,wer:L4.sprecher&&L4.sprecher(q,function(){return q.fig?{x:q.x,y:q.fy-MASS-8}:null})})      /* SPR3c */;SPRICHT=UHR+ms/1000;return true}
function spruch(k){var m=/^(\w+)\.(\d+)$/.exec(k.sk||''),L=m&&TX&&TX['spruch.'+m[1]];return L&&L[+m[2]]||k.spruch||''}
function goldFlug(q){var s=t('gold',{g:q.k.gold});if(!s)return;var c=leinwand(160,24),g=c.getContext('2d');g.font='20px '+FONT;var w=Math.ceil(g.measureText(s).width)+6;g.textBaseline='top';g.fillStyle='#241608';[[0,2],[4,2],[2,0],[2,4]].forEach(function(o){g.fillText(s,o[0],o[1])});g.fillStyle='#f0c94a';g.fillText(s,2,2);
 var x=Math.round(q.dir?q.x-14-w/2:q.x+14),y=TISCHY-8,t0=UHR,id='wk5-gold-'+q.k.nr;L4.leben({id:id,ebene:'oben',fps:15,rect:{x:x,y:y-16,w:80,h:30},male:function(gg){var u=Math.min(1,(UHR-t0)/1.6);gg.globalAlpha=u>.7?(1-u)/.3:1;gg.drawImage(c,x,y-Math.round(u*10),80,12);gg.globalAlpha=1}});q.gold=UHR+1.8;q.goldId=id}

var UHR=0;function weit(k){return zumSchrein(k)?SPLATZ+1:4}
function schritt(dt){var u=uhr(),i;UHR+=dt;if(FS&&FS.nebenher)FS.nebenher(dt);
 for(i=LEUTE.length-1;i>=0;i--){var q=LEUTE[i],k=q.k,b=buchung(k);q.t+=dt;if(q.goldId&&UHR>q.gold){L4.entferne(q.goldId);q.goldId=null}
  if(q.leih)continue;      // TD5: steht gerade in einer Szene der Diebe, danach geht er genau hier weiter
  if(q.st==='draussen'){
   if(k.kam===0||k.kam===1&&!k.kauft.length||k.kam<0&&u.tick>b+2*STUNDE){LEUTE.splice(i,1);continue}      // kam gar nicht oder fand nichts, bevor ihn jemand sah
   if(k.mr&&root.L4STAENDE&&L4STAENDE.istDa(k.mr))continue;      // MV4: steht noch als The Stranger am Zelt
   if(k.kam<0&&(!u.tempo||!STAND||!STAND.n||k.art==='lump'&&STAND.n<=40||b-u.tick>vorlauf(u.tempo,weit(k))+60*(u.tempo||1)))continue;
   holeBild(q,false);if(k.kam===1)holeBild(q,true);if(!q.leer&&!q.ohne||k.kam<0&&b-u.tick>vorlauf(u.tempo,weit(k))||imFeld().length>=MAXK||torBelegt())continue;
   var p=waehlePlatz(q);if(p==null)continue;if(los(q,wegRein(p),'kommt')){q.platz=p;q.x=REIN[0][0];q.fy=REIN[0][1];q.dir=0;zeigen(q,true);if(k.kam===1)tischNeu()}continue}
  if(q.st==='kommt'||q.st==='seit'||q.st==='geht'){if(root.L4KARREN&&q.fy>1780&&(q.halt||0)<20&&L4KARREN.imWeg(q.fy,auf(q.pf,q.d+1).y-q.fy)){q.halt=(q.halt||0)+dt;q.col=8;setze(q);continue}      // MV5: lässt einen Karren vorbei
   if(root.L4SCHAU&&(q.shalt||0)<3){var sv=auf(q.pf,q.d+2);if(L4SCHAU.imWeg(q.x,q.fy,sv.x-q.x,sv.y-q.fy)){q.shalt=(q.shalt||0)+dt;q.col=8;setze(q);continue}}      // TD10: ein Schaulustiger geht gerade beiseite; zusammen höchstens 3 s, dann kommt der Kunde auf jeden Fall an
   q.d+=V*dt;q.weg+=V*dt;var a=auf(q.pf,q.d);if(Math.abs(a.dx)>.5)q.dir=a.dx<0?1:0;q.x=a.x;q.fy=a.y;q.col=Math.floor(q.weg/4.2)&7;
   if(q.d>=q.pf.len){if(q.st==='geht'){fort(q);continue}q.st=k.kam===1&&q.st==='seit'&&!redet(k)?'zahlt':'schaut';q.t=0;q.col=8;q.dir=q.platz>6&&q.platz!==SPLATZ?1:0}setze(q);continue}
  if(q.st==='schaut'){q.col=q.t%5>3.4?(q.t%5>4.2?11:10):8;if(!q.gesagt&&q.t>.8&&k.kam<0)q.gesagt=sage(q,gast(k)&&gast(k).gruss(k)||t('schau.'+k.art),4200)||q.t>4;
   if(k.kam===1&&(k.kauft.length||redet(k))){if(k.kauft.length)holeBild(q,true);if(q.t<1.2)continue;var j=-1,sid=stueckId(k);if(amSchrein(q)){j=SPLATZ;if(q.platz!==j&&belegt(j,q)||!L4STAENDE.vera().da&&q.t<40)continue}else TISCH.forEach(function(s,n){if(s&&s.id===sid)j=n});
    if(j>=0&&j!==q.platz&&!belegt(j,q)){var alt=q.platz;if(los(q,wegSeit(alt,j),'seit'))q.platz=j;continue}      // hinüber zu seinem Stück
    if(redet(k)&&!FS.frei(q))continue;      // MV12: Der Händler kann nur mit einem zugleich streiten
    still(q);q.st='zahlt';q.t=0;tischNeu();continue}
   if(k.kam===1||k.kam===0||k.kam<0&&u.tick>b+2*STUNDE){if(!q.ende){q.ende=q.t;sage(q,k.kam===1?spruch(k):t('leer'),3600,true)}if(q.t>q.ende+3.6)gehen(q)}
   continue}
  if(q.st==='zahlt'&&redet(k)){if(k.kauft.length)holeBild(q,true);q.col=8;q.t+=dt*(eile(k,u.tempo)-1);var aus=FS.schritt(q,dt);      // MV12
   if(!q.hat&&k.kauft.length&&q.t>=greifZeit(k)&&(q.voll||q.ohneV||q.t>greifZeit(k)+5)){q.hat=true;q.col=8;tischNeu();goldFlug(q);L4.neuZeichnen()}
   if(aus&&(q.hat||!k.kauft.length))gehen(q);continue}
  if(q.st==='zahlt'){holeBild(q,true);q.col=8;if(!q.sprach){q.sprach=true;sage(q,spruch(k),ZAHL*1000-200,true)}
   if(!q.hat&&q.t>=GREIF&&(q.voll||q.ohneV||q.t>6)){q.hat=true;tischNeu();goldFlug(q);L4.neuZeichnen()}
   if(q.hat&&q.t>=ZAHL)gehen(q)}}}
function gehen(q){if(root.L4MALERKUNDEN&&L4MALERKUNDEN.nimm(q)){if(q.goldId)L4.entferne(q.goldId);fort(q);tischNeu();return}      // ML5: er geht nicht heim, sondern zu den Staffeleien
 if(!torBelegt()&&los(q,wegRaus(q.platz),'geht')&&q.goldId){L4.entferne(q.goldId);q.goldId=null}}

// ── Meldungen des Weltkerns ──
var FRAGT=false,NOCHMAL=false,FRISCH=true,ERSTE=true;
function hole(){var K=kern();if(!K||!K.waffenstandDaten)return;if(FRAGT){NOCHMAL=true;return}FRAGT=true;K.waffenstandDaten({ab:0,n:60}).then(function(d){FRAGT=false;daten(d);if(NOCHMAL){NOCHMAL=false;hole()}},function(){FRAGT=false})}
function daten(d){STAND=d;ERSTE=false;var L=d&&d.kunden||[];
 if(FRISCH){FRISCH=false;neuAnfang(L)}
 else{L.forEach(function(k){var key=schluessel(k),q=LEUTE.filter(function(x){return x.key===key})[0];if(q)q.k=k;else if(!GESEHEN[key])neuerKunde(k)})}
 // Wer noch draußen steht und nicht mehr in der Liste ist (neuer Tag), kommt nicht mehr
 var da={};L.forEach(function(k){da[schluessel(k)]=1});for(var i=LEUTE.length-1;i>=0;i--)if(LEUTE[i].st==='draussen'&&!da[LEUTE[i].key]&&LEUTE[i].k.kam<0)LEUTE.splice(i,1);
 for(var g in GESEHEN)if(!da[g]&&!LEUTE.some(function(q){return q.key===g}))delete GESEHEN[g];
 tischNeu();planen()}
// Erst jetzt hingeschaut: jeden dorthin stellen, wo er nach der Uhr ist. Wäre dort gerade die Hühnerfrau oder ein anderer, steht er noch (oder schon) am Tisch.
function neuAnfang(L){if(FS&&FS.neu)FS.neu();LEUTE.slice().forEach(function(q){if(q.goldId)L4.entferne(q.goldId);fort(q)});LEUTE.length=0;GESEHEN={};var u=uhr(),da=!!(STAND&&STAND.n);
 L.forEach(function(k){var q=neuerKunde(k),p=waehlePlatz(q),e=einstieg(k,u.tick,u.tempo,p==null?0:p,da&&(k.art!=='lump'||STAND.n>40));if(e.st==='weg'){LEUTE.splice(LEUTE.indexOf(q),1);return}if(e.st==='draussen'||p==null||imFeld().length>=MAXK)return;
  q.platz=p;q.hat=!!e.hat;q.st=e.st;q.t=e.t||0;if(e.st==='kommt'||e.st==='geht'){var pf=e.st==='kommt'?wegRein(p):wegRaus(p);if(wegFrei(pf,e.d,andere(q))&&!torBelegt()){q.pf=pf;q.d=e.d;var a=auf(pf,e.d);q.x=a.x;q.fy=a.y;q.dir=a.dx<0?1:0}else{q.st=e.st==='geht'&&k.kauft.length?'zahlt':'schaut';q.t=e.st!=='geht'?0:redet(k)?zahlZeit(k):GREIF;q.x=platzX(p);q.fy=STEH}}
  else{q.x=platzX(p);q.fy=STEH;if(p>SPLATZ)q.dir=1}
  if(q.hat)q.sprach=q.st==='geht';holeBild(q,false);if(k.kam===1&&k.kauft.length)holeBild(q,true);zeigen(q,true)})}
var HALT=false,NACH=false;      // MV3
function melde(){if(HALT){NACH=true;return}if(ERSTE||L4.laeuft())hole();else FRISCH=true}
root.addEventListener('at3:waffenstand',function(){melde();if(OFFEN)abschnittHolen()});

// ── Uhr ── Bildschleife nur, solange jemand im Feld ist; sonst alle 0,4 s ein Blick, ob jemand losgehen muss
var LETZT=0,RAF=0,TO=0,PAUSE=false;
function takt(ts){RAF=0;TO=0;if(PAUSE)return;var n=jetzt();if(!L4.laeuft||!L4.laeuft()){LETZT=0;if(LEUTE.length||STAND)FRISCH=true;planen(500);return}
 if(ERSTE||FRISCH){if(kern()&&!FRAGT&&n>(takt.n||0)){takt.n=n+1500;hole()}LETZT=n;planen(300);return}
 if(LETZT&&n-LETZT>2000){FRISCH=true;LETZT=0;planen(0);return}      // Seite hing oder war verborgen: neu einsteigen
 var dt=LETZT?Math.min(.1,(n-LETZT)/1000):0;if(!imFeld().length&&LETZT)dt=Math.min(.6,(n-LETZT)/1000);LETZT=n;if(TISCHBILD&&!DEKO)dekoWeg(true);
 schritt(dt);var ms=jetzt()-n;M.schritt+=ms;M.schrittMax=Math.max(M.schrittMax,ms);M.n++;planen()}
function planen(ms){if(RAF||TO||PAUSE)return;if(ms==null&&imFeld().length)RAF=root.requestAnimationFrame(takt);else TO=setTimeout(takt,ms==null?400:ms)}
planen(400);

// ══════ Antippen ══════
function kartEl(){return D.querySelector('#ludus4 .l4karte')}
var KLICK=false;function klickAn(){var e=kartEl();if(KLICK||!e)return;KLICK=true;e.addEventListener('click',function(ev){var b=ev.target&&ev.target.closest?ev.target.closest('[data-wk5]'):null;if(!b||b.disabled)return;var a=b.dataset.wk5;
 if(a==='stand'){var G=root.AT3LAGER;if(G&&G.zeige)G.zeige('stand')}else if(a==='zurueck')zurueck(b.dataset.id);else if(a==='seite'){AB=Math.max(0,+b.dataset.ab|0);abschnittHolen()}})}
function wasText(k){var L=k.kauft,s=L.length?stueckName(L[0]):'';return L.length>2?t('karte.mehr',{was:s,n:L.length-1}):L.map(stueckName).join(', ')}
// MV12: Schild neben bezahltem Preis. Solange geredet wird, verrät die Karte das Ende nicht
function handelText(q){var k=q.k,h=k.handel;if(!redet(k))return'';if(q.st==='zahlt'&&!q.hat)return t('karte.handelt',{s:h.schild});if(q.hat)return t(h.ausgang==='traum'?'karte.traum':h.ausgang==='schlecht'?'karte.schlecht':'karte.handel',{s:h.schild,g:k.gold,was:wasText(k)});return h.ausgang==='geplatzt'&&q.st==='geht'?t('karte.geplatzt',{s:h.schild,was:stueckName(h.was)}):''}
function karte(q){var e=kartEl();if(!e||!TX)return;klickAn();var k=q.k,G=gast(k);if(G){G.karte({nr:k.mr,k:k.heim,pid:k.pid,name:k.name,kunde:k});return}var h='<button class="l4zu" aria-label="Close">×</button><b>'+ESC(k.name)+'</b><br><span class="leise">'+ESC(t('karte.von',{art:t('art.'+k.art),ort:k.ort}))+'</span>';
 var lage=handelText(q)||(q.hat?t('karte.kauft',{g:k.gold,was:wasText(k)}):k.kam===1&&!k.kauft.length?t('karte.nichts'):q.st==='kommt'?t(k.art==='witwe'?'karte.kommtW':'karte.kommt'):t('karte.schaut')),sp=k.kam===1&&(q.hat||!redet(k))?spruch(k):'';
 h+='<p>'+ESC(t('wunsch.'+k.art))+'</p>'+(sp?'<p class="l4schild">'+ESC(sp)+'</p>':'')+'<p class="leise">'+ESC(lage)+'</p>';if(root.AT3LAGER&&AT3LAGER.zeige&&!AT3LAGER.AUS)h+='<p><button class="knopf klein" data-wk5="stand">'+ESC(t('karte.stand'))+'</button></p>';
 e.innerHTML=h;e.hidden=false;e.dataset.id='wk5-kunde'}

// ══════ Abschnitt Arms in der Ansicht des Marktstands (lagerhaus.js malen: platz() liefert die Stelle, gezeichnet() füllt sie) ══════
var OFFEN=false,AB=0,WARTE=null,MELD='',FNR=0;
function hatWare(){var K=kern(),m=K&&K.zustand&&K.zustand.waffenstand;return !!(m&&m.n)}
function platz(){return '<div class="wk5arms"></div>'}
function gezeichnet(){klickAn();if(!OFFEN){AB=0;MELD=''}OFFEN=true;abschnittHolen()}
function stelle(){var e=kartEl(),x=e&&!e.hidden&&e.dataset.id==='market-stall'?e.querySelector('.wk5arms'):null;if(!x)OFFEN=false;return x}
function abschnittHolen(){var K=kern();if(!stelle()||!K||!K.waffenstandDaten)return;var nr=++FNR;K.waffenstandDaten({ab:AB,n:SEITE}).then(function(d){if(nr!==FNR)return;if(d&&d.n&&AB>=d.n){AB=Math.floor((d.n-1)/SEITE)*SEITE;abschnittHolen();return}
  if(WARTE&&d&&d.q&&d.q.art==='standZurueck'&&d.q.n!==WARTE.n){MELD=d.q.ok?t('arms.da'):t('arms.'+d.q.grund)||t('arms.gone');WARTE=null}abschnitt(d)},function(){})}
function abschnitt(d){var x=stelle();if(!x||!TX)return;var h='<h4>'+ESC(t('arms'))+'</h4>';if(MELD)h+='<p class="satz">'+ESC(MELD)+'</p>';
 if(!d||!d.n)h+='<p class="leise">'+ESC(t('arms.leer'))+'</p>';
 else{h+='<p class="leise">'+ESC(t(d.n===1?'arms.kopf1':'arms.kopf',{n:d.n,g:d.gold}))+'</p>';d.ware.forEach(function(s){var w=WARTE&&WARTE.id===s.id;
   h+='<div class="wk5w"><span><b>'+ESC(stueckName(s))+'</b><br><span class="leise">'+ESC(t('arms.zustand',{p:s.power,z:s.zustand})+(s.kills?' · '+t(s.kills===1?'arms.kills1':'arms.kills',{n:s.kills}):'')+' · '+t('arms.preis',{g:s.preis}))+'</span></span><button class="knopf klein" data-wk5="zurueck" data-id="'+ESC(s.id)+'"'+(WARTE?' disabled':'')+'>'+ESC(t(w?'arms.holt':'arms.zurueck'))+'</button></div>'});
  if(d.n>SEITE)h+='<p class="wk5s"><button class="knopf klein" data-wk5="seite" data-ab="'+(AB-SEITE)+'"'+(AB?'':' disabled')+'>'+ESC(t('arms.vor'))+'</button> <span class="leise">'+ESC(t('arms.seite',{a:AB+1,b:Math.min(d.n,AB+SEITE),n:d.n}))+'</span> <button class="knopf klein" data-wk5="seite" data-ab="'+(AB+SEITE)+'"'+(AB+SEITE<d.n?'':' disabled')+'>'+ESC(t('arms.weiter'))+'</button></p>'}
 var B=(d&&d.kunden||[]).filter(function(k){return k.kam===1});if(d&&(d.n||B.length))h+='<p class="leise">'+ESC(d.heute&&d.heute.n?t('arms.heute',{n:d.heute.n,g:d.heute.gold}):t('arms.heute0'))+'</p>';
 if(B.length)h+='<details class="wk5besuch"'+(x.querySelector('.wk5besuch[open]')?' open':'')+'><summary>'+ESC(t('arms.besuch'))+' ('+B.length+')</summary>'+B.map(function(k){var nm=ESC(k.name);return '<p class="wk5z">'+ESC(t(redet(k)?k.kauft.length?'arms.zeileH':'arms.zeileP':k.kauft.length?'arms.zeile':'arms.zeile0',{name:gast(k)?'\u0001':k.name,art:t('art.'+k.art),ort:k.ort,was:k.kauft.length||!redet(k)?wasText(k):stueckName(k.handel.was),g:k.gold,s:redet(k)?k.handel.schild:0})).replace('\u0001','<button type="button" class="mgName" data-mg="gast" data-nr="'+(k.mr|0)+'" data-k="'+(k.heim|0)+'" data-pid="'+(k.pid|0)+'">'+nm+'</button>')+'</p>'}).join('')+'</details>';
 // MV12: Verkaufsprotokoll, Schild und bezahlter Preis nebeneinander
 var VK=d&&d.verkaeufe||[];if(VK.length)h+='<details class="mv12buch"'+(x.querySelector('.mv12buch[open]')?' open':'')+'><summary>'+ESC(t('buch'))+'</summary><table><tr><th>'+ESC(t('buch.was'))+'</th><th>'+ESC(t('buch.schild'))+'</th><th>'+ESC(t('buch.bezahlt'))+'</th></tr>'+VK.map(function(v){return '<tr class="'+(v.ausgang==='traum'?'buchgut':v.ausgang==='schlecht'?'buchmies':'')+'"><td>'+ESC(stueckName({def:v.def,q:v.q,name:v.sn})+(v.n>1?' '+t('buch.mehr',{n:v.n-1}):''))+'<br><span class="leise">'+ESC(v.name)+'</span></td><td>'+v.schild+'</td><td><b>'+v.gold+'</b></td></tr>'}).join('')+'</table></details>';
 var roll=x.scrollTop;x.innerHTML=h;x.scrollTop=roll}
function zurueck(id){var K=kern(),m=K&&K.zustand&&K.zustand.waffenstand;if(!K||WARTE)return;WARTE={id:id,n:m&&m.q?m.q.n:0};MELD='';K.befehl('standZurueck',{id:id});abschnittHolen();var w=WARTE;setTimeout(function(){if(WARTE===w){abschnittHolen();setTimeout(function(){if(WARTE===w){WARTE=null;abschnittHolen()}},1500)}},1500)}
if(D.head&&!D.getElementById('wk5Css')){var cs=D.createElement('style');cs.id='wk5Css';
 cs.textContent='#ludus4 .wk5arms{max-height:40vh;overflow:auto;margin-top:6px}#ludus4 .wk5arms h4{margin:6px 0 2px;font:inherit;color:var(--blut);border-bottom:1px dotted var(--rand)}#ludus4 .wk5arms p{margin:4px 0}#ludus4 .wk5w{display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:1px dotted var(--rand);padding:4px 2px}#ludus4 .wk5w b{font-weight:normal}'+
  '#ludus4 .wk5arms button,#ludus4 [data-wk5="stand"]{min-height:44px;min-width:44px;flex:none}#ludus4 .wk5s{display:flex;justify-content:space-between;align-items:center}#ludus4 .wk5arms summary{min-height:44px;line-height:44px;cursor:pointer}#ludus4 .mv12buch table{width:100%;border-collapse:collapse}#ludus4 .mv12buch th{font-weight:normal;text-align:right;color:var(--blut)}#ludus4 .mv12buch th:first-child{text-align:left}#ludus4 .mv12buch td{border-top:1px dotted var(--rand);padding:4px 2px;text-align:right;vertical-align:top}#ludus4 .mv12buch td:first-child{text-align:left}#ludus4 .mv12buch td b{font-weight:normal;color:var(--tinte)}#ludus4 .mv12buch .buchgut b{color:#3f6b2a}#ludus4 .mv12buch .buchmies b{color:var(--blut)}';D.head.appendChild(cs)}

// ── Für lagerhaus.js, Werkzeuge und Tests ──
root.AT3KUNDEN=Object.assign({zumSchrein:zumSchrein,amSchrein:function(q){return !!q&&amSchrein(q)},schrein:function(){return LEUTE.some(function(q){return q.fig&&amSchrein(q)&&q.st!=='geht'})},weit:weit,platz:platz,gezeichnet:gezeichnet,hatWare:hatWare,leute:function(){return LEUTE},tisch:function(){return TISCH},stand:function(){return STAND},mess:M,anzahl:anzahl,texte:function(){return TX},streifen:streifen,LOOK:LOOK,karte:karte,stueckName:stueckName,spruch:spruch,
 // MV3: kunde(nr) = Kunde des Besuchers nr aus der letzten Meldung; halt(an) = Platz anhalten und genau dort weiterlaufen lassen
 kunde:function(nr){return STAND&&(STAND.kunden||[]).filter(function(k){return k.mr===nr})[0]||null},halt:function(an){if(HALT===!!an)return;HALT=PAUSE=!!an;if(!an){LETZT=0;if(NACH){NACH=false;if(L4.laeuft())hole();else FRISCH=true}planen(0)}},
 // TD5: Wer mit seinem Kauf schon auf dem Heimweg ist, lässt sich kurz ausleihen
 leih:function(nr){var q=LEUTE.filter(function(q){return q.k.mr===nr&&q.st==='geht'&&q.fig&&!q.leih})[0];if(!q)return null;q.leih=true;q.col=8;return{f:q.fig,x:q.x,y:q.fy,li:!!q.dir,setz:function(x,y,li,col){q.x=x;q.fy=y;q.dir=li?1:0;q.col=col;setze(q)},gib:function(){q.leih=false}}},
 // BD7: Wer mit leeren Händen heimgeht, bleibt noch beim Barden stehen: seine Figur verschwindet hier, barde-publikum.js führt ihn von dort weiter. null = nicht hier, noch am Tisch oder er trägt etwas
 gibAb:function(nr){var q=LEUTE.filter(function(q){return q.k.mr===nr&&q.st==='geht'&&q.fig&&!q.leih&&!q.hat&&!q.goldId})[0];if(!q)return null;var p={x:q.x,y:q.fy};fort(q);return p},
 bereit:function(){return !!TX&&!WBlaeuft},andere:andere,torBelegt:torBelegt,personVon:personVon,kleiden:kleiden,warenbild:function(s){return WB[wbKey(s)]||null},angehalten:function(){return HALT},      // MV13b: dieselbe Person mit denselben Gesten am Stand Headquarters
 
 probe:function(k){if(!k&&PROBE){STAND=null;neuAnfang([]);tischNeu()}PROBE=k?{kern:k}:null;KAp=null;FRISCH=true;ERSTE=true;takt.n=0},pause:function(an){PAUSE=!!an;if(!an)planen(0)},schritt:schritt,hole:hole,frisch:function(){FRISCH=true;hole()}},RE);
})(typeof self!=='undefined'?self:this);
