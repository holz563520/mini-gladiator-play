// WAS DIE DATEI TUT: Wildfang am Zwinger (AT3 Schritt T3a, Phase T, Regel 24: Tiere nur fangen und verkaufen, nie kaufen). Fallensteller des Parks: Fallen auf
// echte Tiere der Tierwelt (tiere.js, T1) im Gebiet um den Park (3 × 3 Kartenstücke), aufgelöst einmal je Spieltag. Gefangene Wölfe, Streuner, Bären und Löwen
// kommen lebend in die Tierschau (z.tsc.tiere, gelesen von tierschau.js und tierfutter.js), Jagdwild stirbt in der Falle und wird Beute: Fleisch als Stapel am
// Zwinger (Träger bringen es ins Lager, Kette aus G8), Häute, Felle, Knochen und Talg gehen gleich an den Händler (Gold). Verkauf gefangener Tiere (nie Kauf).
// Verwalter-Automatik mit Bestandsschonung (nur bei eingeschaltetem Verwalter, z.ek): stellt selbst Fallen (leere Käfige zuerst, dann Jagdwild), nie auf eine Art mit zu kleinem Bestand im Gebiet,
// nie auf das Leittier; Fallen auf zu kleine Bestände bleiben zu („spared“).
// Zwei Teile in einer Datei wie hundfang.js:
// 1) Weltkern (über gladiatoren.js, Spielstand z.gla.wf): Befehle wfFalle {art, an}, wfAuto {auto, schon}, wfVerkauf {id}; Spieltag-Wechsel löst die Fallen auf
//    (Zufall fest aus Welt-Seed, Tag, Falle und Art: gleicher Stand = gleicher Fang). Tier verlässt die Welt über tiere.js (tierWeg: 1 erlegt, 2 gefangen) und
//    wächst dort nach `nachwachsen` Spieltagen nach.
// 2) Hauptkern: Fallenbrett an der Zwingerkarte (Bestand im Gebiet, Fallen stellen und heben, Automatik, Schonung, gefangene Tiere verkaufen, Bericht).
// MV7a: alle 20 Rinderrassen aus stier.js kommen lebend (kaefigT6b), wohnen im Beastrium oder im Stall (ochsenstall.js); wer eine Fuhre zieht, wird nicht verkauft.
// WL13: Geraubte Ochsen (Eintrag raub:1, gesetzt von wegheim.js) kauft Rabies nur für raubProzent des Zwingerpreises (ankauf); preis bleibt der volle Zwingerpreis, danach rechnen auch die Orte (tierhandel.js).
// Ochsen aus Überfällen vor WL13 tragen kein Zeichen und bringen den vollen Preis. Notausschalter ?wl13=0.
// Kosten (Regel 14): Gebiet fest 3 × 3 Kartenstücke um den Zwinger, unabhängig von der Weltgröße. Kartenstücke aus dem Fenster des Weltstroms, sonst einmal aus der
// Erde gerechnet und gemerkt (höchstens 9, eins je 20 Ticks vorgewärmt); Bestand zählen = entstehen() der 9 Stücke, nur einmal je Spieltag und auf Nachfrage.
// Kerne: Weltkern (Regel 13), Hauptkern nur Anzeige. Nichts wird bewegt (Tiere bewegen sich nur im Sichtbereich, T2), nichts gezeichnet (Fallen ohne Bild).
// Wiederverwendet (Regel 17): Aufbau, Spielstand-Anschluss und Verkauf wie hundfang.js (Hundefang aus 1.0, N10c2b2c), Tiere und Nachwachsen aus tiere.js,
// Tierschau aus tierschau.js, Stapel aus waren.js, Kartenstück aus weltgen.js stueck. Notausschalter ?t3a=0.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]t3a=0/.test(root.location.search||''));
var STAND=1, TAG=12000, ST=64, SX=9600, SY=4800, GEBIET=1, CACHE=9, MAX_FALLEN=4, MAX_LOG=8, WARM=20, ZG_H=4, WX=64*9600;
var DAT=null;
function lade(){if(typeof module!=='undefined'&&module.exports)return require('./daten/wildfang.json');
 var x=new XMLHttpRequest();x.open('GET','daten/wildfang.json'+(root.location&&root.location.search||''),false);x.send();return JSON.parse(x.responseText)}
// TF3b: Käfige für alle übrigen Bären und Raubkatzen (daten kaefigTF3b), Notausschalter ?tf=0, ?tf3=0, ?tf3b=0
var TF3B=!(root.location&&/[?&]tf(3b?)?=0(?![0-9])/.test(root.location.search||''));
function mitKaefigen(j){return j&&j.kaefigTF3b&&TF3B?Object.assign({},j,{kaefig:Object.assign({},j.kaefig,j.kaefigTF3b)}):j}
function D(){if(!DAT)DAT=mitKaefigen(lade());return DAT}
function setzeDaten(j){DAT=mitKaefigen(j);return DAT}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length<=n}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function um(x){return((x%WX)+WX)%WX}
function TI(){if(root.AT3TIERE)return root.AT3TIERE;if(typeof module!=='undefined'&&module.exports)return require('./tiere.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('tiere.js'+(root.location&&root.location.search||''))}catch(e){return null}}return root.AT3TIERE||null}
function WG(){return root.AT3WG||(typeof module!=='undefined'&&module.exports?require('./weltgen.js'):null)}
function WAR(){return root.AT3WAREN||(typeof module!=='undefined'&&module.exports?require('./waren.js'):null)}
function BAU(){return root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null)}
function ALB(){return root.AT3TIERALBUM||(typeof module!=='undefined'&&module.exports?require('./tieralbum.js'):null)}      // CE1: Tieralbum, im Weltkern lädt es gladiatoren.js
function tagVon(z){return Math.floor((z.tick|0)/TAG)}
function weltSeed(z){return z.wg?z.wg.seed>>>0:z.seed>>>0}

// ── 1) Weltkern ──
function neu(){return{format:STAND,tag:-1,fallen:[],auto:1,schon:1,tiere:[],log:[],n:0,nr:1,verkauft:0,gold:0}}
var ARTEN={
 wfFalle:function(w){return !AUS&&!!w&&ganz(w.art,0,63)&&(w.an===0||w.an===1)},
 wfAuto:function(w){return !AUS&&!!w&&(w.auto===0||w.auto===1)&&(w.schon===0||w.schon===1)},
 wfVerkauf:function(w){return !AUS&&!!w&&txt(w.id,40)&&!!w.id}};
function F(a){return a.wf||(a.wf=neu())}
function log(a,W,m){W.log.push(m);if(W.log.length>MAX_LOG)W.log.shift();a.zaehler++}
function gold(z){if(!z.bau&&BAU())z.bau=BAU().neu();return z.bau}
function arten(){var T=TI();return T?T.D().arten:[]}
// Gebiet: 3 × 3 Kartenstücke um den Zwinger (Schlüssel wie weltstrom.js: cx × 8192 + cy)
function gebiet(a){var x=a.zg?a.zg[0]:a.mx,y=a.zg?a.zg[1]:a.my,cx=Math.floor(um(x)/ST),cy=Math.floor(y/ST),L=[];
 for(var dy=-GEBIET;dy<=GEBIET;dy++)for(var dx=-GEBIET;dx<=GEBIET;dx++){var X=(cx+dx+SX)%SX,Y=cy+dy;if(Y>=0&&Y<SY)L.push([X,Y])}return L}
var C={seed:-1,gen:-1,m:new Map()};
function stueck(z,cx,cy,rechnen){var w=z.wg;if(!w)return null;var k=cx*8192+cy,p=w.stuecke&&w.stuecke.get(k);if(p)return p;
 if(C.seed!==(w.seed>>>0)||C.gen!==w.gen){C.seed=w.seed>>>0;C.gen=w.gen;C.m=new Map()}
 if(C.m.has(k))return C.m.get(k);if(!rechnen||!w.ans||!WG()||!WG().stueck)return null;
 try{p=WG().stueck(w.seed,w.ans,cx,cy)}catch(e){p=null}
 if(p){if(C.m.size>=CACHE)C.m.delete(C.m.keys().next().value);C.m.set(k,p)}return p}
// Lebende Tiere je Art im Gebiet: {art: [{id, leit, w, hp}]}, fehlt = Stücke ohne Daten
function bestand(z,a,rechnen){var T=TI(),R={},fehlt=0;if(!T||!z.wg)return{a:R,fehlt:9};var seed=weltSeed(z),A=T.D().arten;
 gebiet(a).forEach(function(c){var p=stueck(z,c[0],c[1],rechnen);if(!p){fehlt++;return}
  T.lebend(z,seed,c[0],c[1],p).forEach(function(g){var s=A[g.a];g.t.forEach(function(t){(R[g.a]||(R[g.a]=[])).push({id:T.kennung(c[0],c[1],g.g,t.m,g.a),leit:!!(s.leit&&t.m===0),w:t.w,hp:t.hp==null?100:t.hp,weib:t.weib?1:0,rasse:t.rasse||''})})})});
 for(var k in R)R[k].sort(function(x,y){return x.id-y.id});return{a:R,fehlt:fehlt}}
var T6B=!(root.location&&/[?&]t6b=0/.test(root.location.search||''));      // T6b: Wildrinder und Wölfe aus T4/T5 lebend (daten kaefigT6b), Notausschalter ?t6b=0
function kaefigArt(s){var d=D();return d.kaefig[s.id]||(T6B&&d.kaefigT6b&&d.kaefigT6b[s.id])||''}
function chance(s,t){var d=D(),c=(d.chance[s.gruppe]==null?40:d.chance[s.gruppe])-Math.floor(((t.w[1]|0)-50)/d.tempoTeiler)-Math.floor(((t.w[3]|0)-50)/d.wildTeiler);
 return c<d.min?d.min:c>d.max?d.max:c}
function stufe(t){var v=Math.floor(((t.w[0]|0)+(t.w[3]|0))*6/200);return v<0?0:v>6?6:v}
function preis(t,A){var s=A[t.wa];return (s?s.lebend|0:1)*D().lebendGold+(t.stufe|0)*D().lebendGold}
var WL13=!(root.location&&/[?&]wl13=0(?![0-9])/.test(root.location.search||''));
// Was Rabies für dieses Tier zahlt
function ankauf(t,A){var p=preis(t,A),q=D().raubProzent;return WL13&&t.raub&&q!=null?Math.max(1,Math.round(p*q/100)):p}
function name(seed){var N=D().namen,h=mix(seed);return N.vorn[h%N.vorn.length]+' '+N.hinten[(h>>>8)%N.hinten.length]}
function frei(W){return D().maxGefangen-W.tiere.length}
// Tag auflösen: jede Falle einmal, dann sind alle Fallen verbraucht
function aufloesen(z,a,W,tag){var T=TI(),A=arten();if(!T||!W.fallen.length){W.fallen=[];return}var B=bestand(z,a,true),seed=weltSeed(z),Wn=WAR(),tor=[um(a.zg[0]+2),a.zg[1]+ZG_H];
 W.fallen.forEach(function(art,k){var s=A[art],L=(B.a[art]||[]).slice(),m={tag:tag,art:art,ok:0};if(!s){m.grund='gone';log(a,W,m);return}
  if(W.schon&&L.length<D().schon){m.grund=L.length?'spared':'none';m.n=L.length;log(a,W,m);return}
  if(W.schon)L=L.filter(function(t){return !t.leit});if(!L.length){m.grund='none';log(a,W,m);return}
  var h=mix(seed^mix(Math.imul(tag+1,0x9e3779b1)^Math.imul(k+1,0x85ebca6b)^Math.imul(art+1,0x27d4eb2d))),t=L[h%L.length],c=chance(s,t);
  if((h>>>12)%100>=c){m.grund='escaped';m.c=c;log(a,W,m);return}
  var ka=kaefigArt(s);
  if(ka&&frei(W)<=0){m.grund='full';log(a,W,m);return}                        // Tierschau voll: das Tier wird wieder freigelassen
  if(!T.aendern(z,t.id,ka?2:1,0)){m.grund='gone';log(a,W,m);return}
  W.n++;m.ok=1;m.c=c;
  if(ka){var sd=mix(t.id%4294967296^Math.floor(t.id/4294967296)^0x51f)||1,P=T.teile(t.id),e={id:('w'+W.nr++).slice(0,40),art:ka,wa:art,name:name(sd),seed:sd,stufe:stufe(t),gefangen:1,tag:tag,her:[P.cx,P.cy]};
   if(t.leit)e.leit=1;                                                         // L3b: Leittier vermerken (Löwe mit Mähne in der Tierschau, loewe-kaefig.js)
   herkunft(e,t);W.tiere.push(e);if(ALB())ALB().eintragen(z,{klasse:ka,art:s.id,rasse:e.rasse,weib:e.weib});m.lebend=1;m.name=e.name;m.id=e.id}
  else{var g=0;s.beute.forEach(function(q){var b=q[0],n=q[1]|0;if(b==='meat'){if(Wn&&z.war){Wn.stapelNeu(z,tor[0],tor[1],Wn.FLEISCH,n);m.fleisch=n}}else g+=n*((D().beuteGold[b])|0)});
   if(g){gold(z).gold+=g;z.bau.zaehler=(z.bau.zaehler|0)+1;W.gold+=g;m.gold=g}}
  log(a,W,m)});
 W.fallen=[]}
// CE1: Geschlecht und Hunderasse des echten Tiers bleiben am Eintrag (fehlen in alten Ständen, tieralbum.js trägt sie nach)
function herkunft(x,t){if(t.weib===0||t.weib===1)x.weib=t.weib;if(t.rasse&&x.art==='hund')x.rasse=String(t.rasse).slice(0,24)}
// T3d: lebend gefangenes Tier einsperren (auch von außen, z. B. Jagd in First Person fpjagd.js): e = {id (Tierkennung), wa (Artnummer), w (Werte), weib, rasse (CE1, dürfen fehlen)}.
// Nur Arten mit Käfig und solange Plätze frei sind; gibt den neuen Eintrag zurück oder null. Das Tier muss vorher über tiere.js (tierWeg 2) aus der Welt sein.
function einsperren(z,e){var a=z.gla;if(AUS||!a||!a.platz||!e)return null;var W=F(a),A=arten(),s=A[e.wa],ka=s&&kaefigArt(s);if(!ka||frei(W)<=0)return null;
 var id=+e.id||0,sd=mix(id%4294967296^Math.floor(id/4294967296)^0x51f)||1,T=TI(),P=T&&T.teile(id),x={id:('w'+W.nr++).slice(0,40),art:ka,wa:e.wa,name:name(sd),seed:sd,stufe:stufe({w:e.w||[]}),gefangen:1,tag:tagVon(z),her:P?[P.cx,P.cy]:[0,0]};
 herkunft(x,e);W.tiere.push(x);if(ALB())ALB().eintragen(z,{klasse:ka,art:s.id,rasse:x.rasse,weib:x.weib});if(!z.tsc||z.tsc.tiere!==W.tiere)z.tsc={tiere:W.tiere};a.zaehler++;return x}
// Verwalter: Fallen für heute (leere Käfige zuerst: wertvollstes fangbares Tier, dann Jagdwild mit dem meisten Bestand), nur mit Rücklage
function automatik(z,a,W){if(!W.auto||!z.ek||W.fallen.length)return;      // nur mit eingeschaltetem Verwalter (einkauf.js, z.ek)
var A=arten(),B=bestand(z,a,true),d=D(),K=[],J=[];
 for(var k in B.a){var s=A[k],n=B.a[k].filter(function(t){return !t.leit}).length;if(!s||n<1||B.a[k].length<d.schon+1)continue;(kaefigArt(s)?K:J).push({art:+k,n:n,v:s.lebend|0})}
 K.sort(function(x,y){return y.v-x.v||x.art-y.art});J.sort(function(x,y){return y.n-x.n||x.art-y.art});
 var wahl=[];if(K.length&&frei(W)>0)wahl.push(K[0].art);for(var i=0;i<J.length&&wahl.length<d.autoFallen;i++)wahl.push(J[i].art);
 wahl.forEach(function(art){var b=gold(z);if(b.gold<d.falle+d.reserve||W.fallen.length>=MAX_FALLEN)return;b.gold-=d.falle;b.zaehler=(b.zaehler|0)+1;W.fallen.push(art)});
 if(W.fallen.length)a.zaehler++}
// Je Tick (aus gladiatoren.js schritt): Tierschau verknüpfen, ein Kartenstück vorwärmen, Spieltag-Wechsel
function schritt(z){var a=z.gla;if(AUS||!a||!a.platz||!a.zg)return;var W=F(a);
 if(!z.tsc||z.tsc.tiere!==W.tiere)z.tsc={tiere:W.tiere};
 if(z.tick%WARM===0&&z.wg){var L=gebiet(a);for(var i=0;i<L.length;i++){var c=L[i],k=c[0]*8192+c[1];if(!(z.wg.stuecke&&z.wg.stuecke.has(k))&&!(C.seed===(z.wg.seed>>>0)&&C.gen===z.wg.gen&&C.m.has(k))){stueck(z,c[0],c[1],true);break}}}
 var d=tagVon(z);if(W.tag<0){W.tag=d;automatik(z,a,W);return}
 if(d>W.tag){aufloesen(z,a,W,W.tag);W.tag=d;automatik(z,a,W)}}
function befehl(z,art,w){var a=z.gla;if(AUS||!a||!a.platz)return;var W=F(a),A=arten();
 if(art==='wfAuto'){W.auto=w.auto;W.schon=w.schon;a.zaehler++;return}
 if(art==='wfVerkauf'){var i=-1;for(var j=0;j<W.tiere.length;j++)if(W.tiere[j].id===w.id)i=j;
  if(i<0){log(a,W,{tag:tagVon(z),vk:1,ok:0,grund:'gone'});return}var t=W.tiere[i],p=ankauf(t,A),ost=z.ost&&z.ost.t;
  if(ost&&ost[t.id]&&ost[t.id].k>0){log(a,W,{tag:tagVon(z),vk:1,ok:0,grund:'away',name:t.name});return}      // MV7a: zieht gerade eine Fuhre
  W.tiere.splice(i,1);if(ALB())ALB().fort(z,t);if(ost)delete ost[t.id];gold(z).gold+=p;z.bau.zaehler=(z.bau.zaehler|0)+1;W.verkauft++;
  var mv={tag:tagVon(z),vk:1,ok:1,name:t.name,art:t.wa,preis:p};if(WL13&&t.raub)mv.raub=1;log(a,W,mv);return}
 if(art==='wfFalle'){var m={tag:tagVon(z),falle:1,art:w.art,ok:0};
  if(!a.zg){m.grund='no_kennels';log(a,W,m);return}if(!A[w.art]){m.grund='gone';log(a,W,m);return}
  var at=W.fallen.indexOf(w.art);
  if(w.an===0){if(at<0)return;W.fallen.splice(at,1);gold(z).gold+=D().falle;z.bau.zaehler=(z.bau.zaehler|0)+1;a.zaehler++;return}      // heben: Geld zurück
  if(at>=0)return;if(W.fallen.length>=MAX_FALLEN){m.grund='max';log(a,W,m);return}
  var b=gold(z);if(b.gold<D().falle){m.grund='no_gold';log(a,W,m);return}
  b.gold-=D().falle;b.zaehler=(b.zaehler|0)+1;W.fallen.push(w.art);a.zaehler++}}
function abdruck(W,f){if(!W)return;f(W.tag);f(W.n);f(W.nr);f(W.auto);f(W.schon);f(W.verkauft);f(W.gold);f(W.fallen.length);W.fallen.forEach(f);f(W.tiere.length);W.tiere.forEach(function(t){f(t.seed);f(t.wa);f(t.stufe);if(t.raub)f(13)})}
function stand(W){return W?JSON.parse(JSON.stringify({format:STAND,tag:W.tag,fallen:W.fallen,auto:W.auto,schon:W.schon,tiere:W.tiere,log:W.log,n:W.n,nr:W.nr,verkauft:W.verkauft,gold:W.gold})):null}
function istT(t){return !!t&&txt(t.id,40)&&!!t.id&&txt(t.art,12)&&ganz(t.wa,0,63)&&txt(t.name,40)&&ganz(t.seed,1,4294967295)&&ganz(t.stufe,0,6)&&t.gefangen===1}
function ausStand(d){if(d==null)return null;if(!d||d.format!==STAND||!ganz(d.tag,-1,1e9)||!Array.isArray(d.fallen)||d.fallen.length>MAX_FALLEN||!d.fallen.every(function(v){return ganz(v,0,63)})||
  !Array.isArray(d.tiere)||d.tiere.length>64||!d.tiere.every(istT)||(d.auto!==0&&d.auto!==1)||(d.schon!==0&&d.schon!==1))return false;
 return{format:STAND,tag:d.tag,fallen:d.fallen.slice(),auto:d.auto,schon:d.schon,tiere:JSON.parse(JSON.stringify(d.tiere)),log:Array.isArray(d.log)?JSON.parse(JSON.stringify(d.log.slice(-MAX_LOG))):[],
  n:d.n|0,nr:Math.max(1,d.nr|0),verkauft:d.verkauft|0,gold:d.gold|0}}
// Kurz an das Spiel (mit der Gladiatoren-Meldung): Fallen, gefangene Tiere, letzte Meldungen
function kurz(z){var a=z.gla;if(AUS||!a||!a.wf)return null;var W=a.wf;return{fallen:W.fallen.slice(),n:W.n,tiere:W.tiere.length,auto:W.auto,schon:W.schon,log:W.log.slice(-3)}}
// Volle Daten fürs Fallenbrett (nur auf Nachfrage)
function daten(z){var a=z.gla;if(AUS||!a||!a.platz)return null;var W=a.wf||neu(),A=arten(),B=bestand(z,a,true),d=D(),L=[];
 A.forEach(function(s,i){var T=B.a[i]||[];if(!T.length&&W.fallen.indexOf(i)<0)return;
  L.push({art:i,id:s.id,name:s.name,gruppe:s.gruppe,n:T.length,leit:T.filter(function(t){return t.leit}).length,kaefig:kaefigArt(s),lebend:!!kaefigArt(s),schon:T.length<d.schon,
   chance:T.length?Math.round(T.reduce(function(q,t){return q+chance(s,t)},0)/T.length):0,falle:W.fallen.indexOf(i)>=0,beute:s.beute})});
 return JSON.parse(JSON.stringify({tag:tagVon(z),zwinger:!!a.zg,gebiet:gebiet(a).length,fehlt:B.fehlt,arten:L,fallen:W.fallen,auto:W.auto,schon:W.schon,
  tiere:W.tiere.map(function(t){var o=z.ost&&z.ost.t[t.id],q=A[t.wa]&&A[t.wa].quelle,e={id:t.id,art:t.art,wa:t.wa,waName:A[t.wa]?A[t.wa].name:'?',name:t.name,stufe:t.stufe,preis:ankauf(t,A),tag:t.tag};if(WL13&&t.raub){e.raub=1;e.wert=preis(t,A)}if(t.weib===0||t.weib===1)e.weib=t.weib;if(t.rasse)e.rasse=t.rasse;      // CE1
   if(q&&(q.sorte||q.rasse)&&q.datei!=='stier.js')e.sorte=q.sorte||q.rasse;      // CE7: Kennung im Zeichner, für das Bild im Käfig
   if(q&&q.datei==='stier.js'){e.rasse=q.rasse;if(o&&o.f)e.form='ox'}if(o&&o.k)e.wo='road';else if(o&&o.o===1)e.wo='stall';return e}),      // MV7a: Rasse, Form und Wohnort der Rinder
  log:W.log.map(function(m){var o=Object.assign({},m);o.artName=A[m.art]?A[m.art].name:'';return o}),gold:z.bau?z.bau.gold:0,falle:d.falle,max:d.maxGefangen,schonMin:d.schon,n:W.n,verkauft:W.verkauft}))}

// ── 2) Hauptkern: Fallenbrett an der Zwingerkarte ──
var UI={T:null,L:null,D:null,arm:''};
function tx(k,w){var s=UI.T&&UI.T[k];if(s==null)return k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function laden(json){if(UI.L)return UI.L;return UI.L=json('sprache/wildfang-en.json').then(function(d){UI.T=d.texte;return true},function(x){UI.L=null;throw x})}
function zeile(m){var a=m.artName||'?';if(m.vk)return m.ok?tx(m.raub?'wf.log.raub':'wf.log.verkauft',{name:m.name,preis:m.preis}):tx(m.grund==='away'?'wf.log.away':'wf.log.gone',{name:m.name||'?'});
 if(m.falle)return tx('wf.grund.'+m.grund,{art:a});
 if(!m.ok)return tx('wf.log.'+m.grund,{art:a,n:m.n|0,c:m.c|0});
 if(m.lebend)return tx('wf.log.lebend',{art:a,name:m.name});
 return tx('wf.log.beute',{art:a,fleisch:m.fleisch|0,gold:m.gold|0})}
// o = {el, kern (glaDaten, befehl), esc, json, sprich, info, zurueck(), angetippt(t)}
function brett(o){if(AUS)return Promise.resolve(false);o.angetippt('wildfang');
 return laden(o.json).then(function(){return o.kern.glaDaten({wf:1})}).then(function(D0){if(o.angetippt()!=='wildfang')return false;if(!D0){o.el.textContent=tx('wf.fehler');return false}
  UI.D=D0;malen(o);return true})}
function malen(o){var e=o.el,esc=o.esc,D0=UI.D,h='<b>'+esc(tx('wf.titel'))+'</b><br><span class="leise">'+esc(tx('wf.gruss'))+'</span><br>';
 if(!D0.zwinger){e.innerHTML=h+esc(tx('wf.grund.no_kennels'))+'<br><button class="knopf klein" id="wfZu">'+esc(tx('wf.zurueck'))+'</button>';e.querySelector('#wfZu').onclick=o.zurueck;return}
 h+=esc(tx('wf.gebiet',{n:D0.gebiet,f:D0.fallen.length,falle:D0.falle}))+(D0.fehlt?' <span class="leise">'+esc(tx('wf.fehlt',{n:D0.fehlt}))+'</span>':'')+'<br>';
 if(!D0.arten.length)h+='<span class="leise">'+esc(tx('wf.leer'))+'</span><br>';
 D0.arten.forEach(function(s){var was=s.lebend?tx('wf.lebend'):tx('wf.beute');
  h+=(s.falle?'🪤 ':'')+'<b>'+esc(s.name)+'</b> '+esc(tx('wf.zahl',{n:s.n,c:s.chance}))+' <span class="leise">'+esc(was)+'</span> ';
  if(s.falle)h+='<button class="knopf klein" data-wf-weg="'+s.art+'">'+esc(tx('wf.heben'))+'</button>';
  else if(s.n)h+='<button class="knopf klein" data-wf-setz="'+s.art+'"'+(D0.gold<D0.falle||D0.fallen.length>=4?' disabled':'')+'>'+esc(tx('wf.setzen',{falle:D0.falle}))+'</button>';
  if(D0.schon&&s.schon)h+=' <span class="schlecht">'+esc(tx('wf.geschont',{min:D0.schonMin}))+'</span>';h+='<br>'});
 h+='<button class="knopf klein'+(D0.auto?' an':'')+'" id="wfAuto">'+esc(tx(D0.auto?'wf.auto.an':'wf.auto.aus'))+'</button> <button class="knopf klein'+(D0.schon?' an':'')+'" id="wfSchon">'+esc(tx(D0.schon?'wf.schon.an':'wf.schon.aus'))+'</button><br>';
 h+='<b>'+esc(tx('wf.gefangen',{n:D0.tiere.length,max:D0.max}))+'</b><br>';
 if(!D0.tiere.length)h+='<span class="leise">'+esc(tx('wf.keine'))+'</span><br>';
 D0.tiere.forEach(function(t){var arm=UI.arm===t.id;h+=esc(tx('wf.tier',{name:t.name,art:t.waName,stufe:t.stufe}))+' <button class="knopf klein'+(arm?' an':'')+'" data-wf-vk="'+esc(t.id)+'">'+esc(tx(arm?'wf.wirklich':'wf.verkaufen',{preis:t.preis}))+'</button><br>'+(arm&&t.raub?'<span class="leise">'+esc(tx('wf.raub.'+String(t.id).replace(/\D/g,'')%3))+'</span><br>':'')});
 if(D0.log.length){h+='<b>'+esc(tx('wf.bericht'))+'</b><br>';D0.log.slice(-5).reverse().forEach(function(m){h+='<span class="'+(m.ok?'leise':'schlecht')+'">'+esc(tx('wf.tag',{t:m.tag+1})+' '+zeile(m))+'</span><br>'})}
 h+='<span class="leise">'+esc(tx('wf.regel'))+'</span><br><button class="knopf klein" id="wfZu">'+esc(tx('wf.zurueck'))+'</button>';e.innerHTML=h;
 var neu=function(){setTimeout(function(){if(o.angetippt()==='wildfang')brett(o)},250)};
 Array.prototype.forEach.call(e.querySelectorAll('[data-wf-setz]'),function(b){b.onclick=function(){o.kern.befehl('wfFalle',{art:+b.getAttribute('data-wf-setz'),an:1});o.info(tx('wf.gesetzt'));neu()}});
 Array.prototype.forEach.call(e.querySelectorAll('[data-wf-weg]'),function(b){b.onclick=function(){o.kern.befehl('wfFalle',{art:+b.getAttribute('data-wf-weg'),an:0});neu()}});
 Array.prototype.forEach.call(e.querySelectorAll('[data-wf-vk]'),function(b){b.onclick=function(){var id=b.getAttribute('data-wf-vk');if(UI.arm!==id){UI.arm=id;malen(o);return}UI.arm='';o.kern.befehl('wfVerkauf',{id:id});var g=D0.tiere.filter(function(t){return t.id===id})[0];o.info(tx(g&&g.raub?'wf.raub.verkauft':'wf.verkauft'));neu()}});
 e.querySelector('#wfAuto').onclick=function(){o.kern.befehl('wfAuto',{auto:D0.auto?0:1,schon:D0.schon});neu()};
 e.querySelector('#wfSchon').onclick=function(){o.kern.befehl('wfAuto',{auto:D0.auto,schon:D0.schon?0:1});neu()};
 e.querySelector('#wfZu').onclick=function(){UI.arm='';o.zurueck()}}

var WF={AUS:AUS,ARTEN:ARTEN,neu:neu,schritt:schritt,befehl:befehl,abdruck:abdruck,stand:stand,ausStand:ausStand,kurz:kurz,daten:daten,bestand:bestand,gebiet:gebiet,chance:chance,stufe:stufe,
 preis:preis,ankauf:ankauf,kaefigArt:kaefigArt,einsperren:einsperren,setzeDaten:setzeDaten,D:D,laden:laden,tx:tx,brett:brett,zeile:zeile,_ui:UI,_cache:C,MAX_FALLEN:MAX_FALLEN};
if(typeof module!=='undefined'&&module.exports)module.exports=WF;else root.AT3WILDFANG=WF;
})(typeof self!=='undefined'?self:this);
