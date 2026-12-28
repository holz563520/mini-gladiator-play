// WAS DIE DATEI TUT: What's On im Spiel (AT3 Schritte MA4 und MA7, MANAGER_FAHRPLAN.md): Zeile an der Missionstafel, Seite mit 30 Tagen, Turniertag mit „Yes, prepare him“, laufender Plan, Sprung auf die vorhandene Turnierseite, Zettel bei jeder Änderung. self.L4KALENDER.
// MA7 Ein Ja genügt. Eine Datei mit zwei Rollen, Bau wie ludus/kampfzettel.js:
//  1. RECHNUNG (Worker und Node): vorschauen(z, D). Kein zweites Rechenwerk: einsatz.js, termine.js, termine-tr.js, bogenturnier-termine.js und kampfrat.js laufen unverändert. Weil der Weltkern keine Frage nach einem Plan kennt,
//     holt die Seite den gepackten Spielstand (kern.stand, wie beim Speichern, rund 20 KB), und ein Worker fragt AT3EINSATZ.wer und .plan. Nur die Termine kommen fertig aus kern.termine (dafür bräuchte er sonst die ganze Weltkarte).
//     Ergebnis {tag, vorschau:{id:{plan, wann:{rat}, leute}}, rat:{id:{chance}}, ms}. rat: 'now' (Warten bringt unter fünf Punkte), 'wait', 'skip' (unter 40 %), Schwellen aus kampfrat.js, gerechnet mit der Chance fürs ganze Turnier.
//  2. Seite im Hauptkern. Ja = Befehl maPlan mit genau den gezeigten Männern, Call it off = maAb, Schalter = maStill. Was läuft, sagt allein der Weltkern (Ereignis at3:manager, zustand.manager).
//  Nur Männer (TR, BS, Briefe): Hunde und Tiere haben ihr eigenes Ja auf ihren Seiten (rennen/rat.js, tierring/rat.js), dorthin führt weiter der Sprung.
//  Gerechnet wird, wenn die Tafel oder die Seite aufgeht, und nur neu bei neuem Tag, anderen Leuten, anderen Zügen oder Plänen. Notausschalter ?ma7=0, ?ma6=0: Turniertag nur zum Lesen wie nach MA4.
//  Zettel: jede neue Zeile eines Plans (ein.*) hängt acht Sekunden oben am Bild, ein Tipp öffnet den Turniertag. Was schon gehangen hat, kommt nach dem Laden nicht noch einmal (localStorage at3ma7).
//  auf({termin: Kennung, von: 'tafel'|'zettel'|…}) → Promise(true|false) öffnet die Seite (mit termin gleich den Turniertag) · zu() · offen() → {seite: ''|Kennung, tag} oder null · da() · vorladen()
//  starten(o) vom Lader in spiel.js: o = {kern() → Kern-Anschluss, json(datei), skript(datei, name), frage(d) Bildkern-Frage „arena“, heim() → {x, y}, v Versionskennung}
// Daten: nur kern.termine(von, 30) aus MA2 (Weltkern, liest nur). Turnierarten ohne Datei oder mit Notausschalter fehlen dort und damit auch hier. Hier wird nichts gerechnet, nichts befohlen, nichts gespeichert.
// Sprung: Gladiatoren arenaturnier-ui.js, Bogenschützen bogenturnier-ui.js (beide erst, wenn das Schild hängt), Hunderennen rennen/rat.js, Tierturniere tierring/rat.js, Brief herausforderung-ui.js.
// Tageszettel (MA5, ludus/kampfzettel.js): steht in derselben Gruppe „quintus“ und findet diese Zeile von selbst.
// Aussehen manager/kalender.js und manager.css (MA1), Texte sprache/manager-en.json, manager-kalender-en.json und bogen-termine-en.json.
// Tageswechsel und Aushang: Solange die Seite offen ist, einmal je Sekunde ein Blick auf den Spieltag, dazu die Turnierereignisse der Phasen; neu gezeichnet wird nur, wenn sich wirklich etwas geändert hat.
// Kosten: geschlossen nichts. Seite, Texte und Termine laden, sobald die Missionstafel aufgeht. Das Arenabild kommt nach dem Öffnen, eines nach dem anderen, und wird beim Schließen frei.
//  Beim ersten Aufgehen der Tafel wird die Seite einmal unsichtbar vorgebaut (warm).
// Notausschalter ?ma4=0, ?ma2=0, ?ma=0: keine Zeile, keine Seite.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&!!module.exports,WORKER=!NODE&&!root.document&&typeof root.importScripts==='function';
var MIN_GEWINN=.05,VERSUCH=.4,PHASEN={TR:1,BS:1};

// ══════ 1. Rechnung ══════
// Die Phasen TR und BS bekommen ihre Termine aus D.liste und D.briefe; alles andere rechnen sie selbst aus dem Spielstand. X = {T, E, lade()}; lade ruft die Dateien der beiden Phasen
function anschliessen(X,D){var alt=X.T.melde,je={};D.liste.concat(D.briefe).forEach(function(t){je[t.id]=t});X.T._neu(false,function(){return 0});      // stehende Uhr: ein langsames Handy darf die Fragen nicht abschalten
 X.T.melde=function(P){if(!PHASEN[P.id])return{ok:0,grund:'platz'};var Q=Object.assign({},P,{termin:function(z,tag){return je[P.id+':'+tag]||null},briefe:function(){return D.briefe.filter(function(b){return b.ph===P.id})}});return alt(Q)};X.lade();X.T.melde=alt}
function ratVon(c){var h=c&&c.heute;if(!c||c.unbekannt)return'now';if(c.sieg<VERSUCH)return'skip';return h&&!h.unbekannt&&c.sieg-h.sieg>=MIN_GEWINN?'wait':'now'}
// Wen Quintus nähme: AT3EINSATZ.wer. wer und plan prüfen erst ab dem Abreisetag, start hält aber ab heute: Wer heute noch unterwegs ist oder liegt, stünde in der Vorschau und das Ja ginge nicht.
// Darum kommt so einer hier nicht vor; dann die Besten, die ab heute frei sind (gleiche Reihenfolge wie wer)
function ganzFrei(z,t,w,tag,X){return X.T.frei(z,w,tag,Math.max(tag,t.tag+t.tage-1+Math.ceil(t.weg/12000)))}
function waehle(z,t,tag,X){var W=X.E.wer(z,t.id),L,n;if(!W.ok||W.ids.concat(W.ersatz).every(function(w){return ganzFrei(z,t,w,tag,X).ok}))return W;
 L=X.T.wesen(z,t).filter(function(e){return e.ok&&ganzFrei(z,t,e.id,tag,X).ok}).map(function(e){var c=X.T.chance(z,t,[e.id],0);return{id:e.id,s:c.unbekannt?-1:c.sieg}}).filter(function(e){return e.s>=0}).sort(function(a,b){return b.s-a.s||(a.id<b.id?-1:1)});
 n=W.ids.length;if(L.length<t.min)return{ok:0,grund:'nomen'};return{ok:1,ids:L.slice(0,n).map(function(e){return e.id}),ersatz:L.slice(n,n+1).map(function(e){return e.id})}}
function vorschauen(z,D,X){var R={tag:D.tag,vorschau:{},rat:{}},da={};(z.ma&&z.ma.plaene||[]).forEach(function(p){if(p.termin)da[p.termin]=1});
 D.liste.concat(D.briefe).forEach(function(t){if(!PHASEN[t.ph]||t.tag<D.tag||t.einlass||da[t.id])return;var W,p,c,o={};
  W=waehle(z,t,D.tag,X);p=W.ok?X.E.plan(z,t.id,W.ids,W.ersatz):W;o.plan=p;
  if(p.ok){c=p.chance;o.wann={rat:ratVon(c)}}else if(W.ok)c=X.T.chance(z,t,W.ids,0);
  if(p.grund==='nomen')o.leute=X.T.wesen(z,t).filter(function(e){return t.art!=='archery'||e.grund!=='unfit'}).map(function(e){var f=e.ok?ganzFrei(z,t,e.id,D.tag,X):e;return{id:e.id,grund:f.grund||'busy',bis:f.bis==null?null:f.bis}});
  if(c)R.rat[t.id]={ids:W.ids,chance:c.unbekannt?{unbekannt:1}:{sieg:c.sieg,tod:c.tod,skulls:c.skulls}};R.vorschau[t.id]=o});return R}
// Weltstand aus dem gespeicherten Spielstand d, so viel wie die Fragen brauchen (ohne Weltkarte). hol(Name, Datei) gibt das Modul
function weltAus(d,hol){var z=Object.assign({},d,{per:null,ko:null,hf:null,tr:null,bs:null}),PE=hol('AT3PERS','personen.js'),r;
 // Leute: gebraucht wird nur, wer unterwegs ist (auf). Die Stelle im Eintrag verrät personen.js selbst
 if(PE&&d.per){r=PE.stand({nr:1,p:[{id:7777,auf:8888}]},{offen:[]}).p[0];z.per={p:d.per.p.map(function(x){return{id:x[r.indexOf(7777)],auf:x[r.indexOf(8888)]}})}}
 if(z.gla&&z.gla.fa)z.gla=Object.assign({},z.gla,{fa:hol('AT3FREMDARENA','fremdarena.js').ausStand(z.gla.fa)||null});if(d.tr)z.tr=hol('AT3ARENATURNIER','arenaturnier.js').ausStand(d.tr);if(d.hf)z.hf=hol('AT3FORDERUNG','herausforderung.js').ausStand(d.hf);
 if(d.bs)z.bs=hol('AT3BOGENTURNIER','bogenturnier.js').ausStand(d.bs);if(d.ko)z.ko=hol('AT3KOMITEE','komitee.js').ausStand(d.ko,z);return z}
if(NODE){module.exports={weltAus:weltAus,anschliessen:anschliessen,vorschauen:vorschauen,ratVon:ratVon};return}

if(WORKER){var LADEN=root.importScripts,SU=root.location.search,WX=null;
 // Die Dateien des Weltkerns nennen ihre Nachbarn ab at3/, dieser Worker wohnt eins tiefer (wie ludus/kampfzettel.js)
 var drauf=function(u){return/^([a-z]+:|\/)/.test(u)?u:'../'+u};root.importScripts=function(){return LADEN.apply(root,[].map.call(arguments,drauf))};
 var FE=root.fetch;root.fetch=function(u,o){return FE.call(root,typeof u==='string'?drauf(u):u,o)};
 var XH=root.XMLHttpRequest;root.XMLHttpRequest=function(){var x=new XH(),o=x.open;x.open=function(m,u,a){return o.call(x,m,drauf(u),a)};return x};
 var hol=function(){root.importScripts.apply(root,[].map.call(arguments,function(f){return f+SU}))};
 root.onmessage=function(e){var d=e.data,t0=root.performance.now();try{
   if(!WX){hol('standpack.js','kampfchance.js','kampfrat.js','assessment.js','krankenhaus.js','fremdarena.js','arenaturnier.js','termine.js','einsatz.js');WX={T:root.AT3TERMINE,E:root.AT3EINSATZ,lade:function(){['TR','BS'].forEach(function(id){if(new RegExp('[?&]'+id.toLowerCase()+'=0(&|$)').test(SU))return;var P=WX[id];if(P)root.AT3TERMINE.melde(P)})}};
    var m0=WX.T.melde;WX.T.melde=function(P){WX[P.id]=P;return{ok:1}};hol('termine-tr.js','bogenturnier-termine.js');WX.T.melde=m0}
   root.AT3STANDPACK.entpacken(d.pack.bytes,d.pack.z).then(function(s){var z=weltAus(s,function(n,f){if(!root[n])hol(f);return root[n]});anschliessen(WX,d.D);var R=vorschauen(z,d.D,WX);R.ms=root.performance.now()-t0;root.postMessage({n:d.n,R:R})}).catch(function(x){root.postMessage({n:d.n,fehler:String(x&&x.stack||x)})})
  }catch(x){root.postMessage({n:d.n,fehler:String(x&&x.stack||x)})}};
 return}

// ══════ 2. Seite im Hauptkern ══════
var D=root.document,Q=root.location&&root.location.search||'',AUS=/[?&]ma[24]?=0(?![0-9])/.test(Q),AUS7=AUS||/[?&]ma[67]=0(?![0-9])/.test(Q),SRC=D.currentScript&&D.currentScript.src||'',TAG=12000,TAGE=30,ID='ma4';
var O=null,TX=null,LADE=null,STAND=null,ZEIT=0,HOLT=null,S=null,ORTE={},EREIGNISSE=['at3:arenaturnier','at3:bogenturnier','at3:hunderennen','at3:tierturnier','at3:herausforderung'],NEU7=null;
function el(n,k,t){var e=D.createElement(n);if(k)e.className=k;if(t!=null)e.textContent=t;return e}
function t(k,w){var s=TX&&TX[k];if(typeof s!=='string')return k;return s.replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function kern(){return O&&O.kern()||null}
function heute(){var k=kern(),z=k&&k.zustand;return z&&z.tick>0?Math.floor(z.tick/TAG):-1}
function warn(e){if(root.console)console.warn('MA4:',e)}

// ── Laden: Seite, Stil, Texte (einmal), Termine (je Spieltag und nach jedem Turnierereignis neu) ──
function stil(){return new Promise(function(ok,nein){if(D.getElementById('ma4Css'))return ok();var l=el('link');l.id='ma4Css';l.rel='stylesheet';l.href='manager/manager.css?v='+O.v;l.onload=function(){ok()};l.onerror=function(){l.remove();nein(new Error('manager.css'))};D.head.appendChild(l)})}
function texte(){return TX?Promise.resolve():Promise.all([O.json('sprache/manager-en.json'),O.json('sprache/manager-kalender-en.json'),O.json('sprache/bogen-termine-en.json').catch(function(){return{}}),O.json('sprache/manager-plan-en.json').catch(function(){return{texte:{}}})]).then(function(r){TX=Object.assign({},r[2],r[0].texte,r[1].texte,r[3].texte)})}
function vorladen(){return LADE||(LADE=Promise.all([texte(),stil(),O.skript('manager/kalender.js','AT3KALENDER')]).then(function(){['manager/quintus.png','kampfwahl/schwerter.png','kampfwahl/muenze.png'].forEach(function(b){new root.Image().src=b+'?v='+O.v})}).catch(function(e){LADE=null;throw e}))}
function lies(neu){var tag=heute(),k=kern();if(tag<0||!k||!k.termine)return Promise.resolve(null);if(!neu&&STAND&&STAND.tag===tag)return Promise.resolve(STAND);if(HOLT&&HOLT.tag===tag&&!neu)return HOLT.p;
 var h={tag:tag};h.p=k.termine(tag-(((tag-1)%6)+6)%6,TAGE).then(function(d){if(HOLT===h)HOLT=null;if(d){STAND=d;ZEIT=root.performance.now()}return d});return(HOLT=h).p}

// ── Zeile an der Missionstafel: der nächste Termin steht schon dort ──
function naechster(d){return d.liste.concat(d.briefe).filter(function(x){return x.tag>=d.tag}).sort(function(a,b){return a.tag-b.tag})[0]}
function gleich(a,b){return JSON.stringify([a.tag,a.liste,a.briefe])===JSON.stringify([b.tag,b.liste,b.briefe])}
function lage(){vorladen().then(function(){return lies()}).then(function(){if(!WARM)root.setTimeout(warm,250)}).catch(warn);var d=STAND,tag=heute();if(tag<0)return{ja:false,warum:t('tafel.frage')};
 if(!d||d.tag!==tag){lies().then(function(x){if(x)tafelNeu()},warn);if(!d)return{ja:true,warum:t('tafel.frage')}}
 // Kurz nach dem Start fehlt manchmal noch eine Phase: beim Aufgehen der Tafel noch einmal nachsehen, neu zeichnen nur bei Unterschied
 else if(root.performance.now()-ZEIT>3000){ZEIT=root.performance.now();lies(true).then(function(x){if(x&&!gleich(x,d))tafelNeu()},warn)}
 rechnen(d);var pl=plaene()[0];if(pl)return{ja:true,rot:!!pl.rot,warum:planSatz(pl,tag)};
 var x=naechster(d),n=x&&x.tag-tag;return{ja:true,warum:!x?t('tafel.nichts'):t(n<=0?'tafel.heute':n===1?'tafel.1':'tafel.n',{n:n,name:t(x.name)})}}
function tafelNeu(){var M=root.L4MISSION,o=M&&M.offen&&M.offen(),e,y;if(!o||S)return;e=D.querySelector('#ludus4 .l4m-liste');if(!e)return;y=e.scrollTop;M.tafel(o);e=D.querySelector('#ludus4 .l4m-liste');if(e)e.scrollTop=y}
function anmelden(){var M=root.L4MISSION;if(!M||!M.art)return;
 M.art({id:'whats-on',gruppe:'quintus',gruppenName:t('tafel.gruppe'),still:true,zeigt:function(){return !!TX},name:function(){return t('tafel.name')},text:function(){return t('tafel.text')},bereit:lage,oeffne:function(){return auf({von:'tafel'}).then(function(ok){return{ok:ok}})}})}

// ── Arenabild: Kartei-Bild ihrer Klasse und Bauart wie in „Kampf wählen“, 480 × 300, gleiche Punktgröße. Bis es da ist, steht der Boden ──
var BODEN={stein:['#8aab4a','#7b9b3d','#9cbd58'],lehm:['#c4a56c','#b7975f','#cfb27c'],holz:['#66863e','#5b7a36','#729249']},BW=480,BH=300;
function leinwand(){var c=el('canvas');c.width=BW;c.height=BH;c.style.width=BW+'px';c.style.height=BH+'px';return c}
var BB={};function boden(g,stil){if(!BODEN[stil])stil='stein';if(BB[stil]){g.drawImage(BB[stil],0,0);return}var F=BODEN[stil],x=1234567,i,ziel=g,c=BB[stil]=leinwand();g=c.getContext('2d');g.fillStyle=F[0];g.fillRect(0,0,BW,BH);for(i=0;i<1500;i++){x=Math.imul(x^x>>>15,0x2c1b3c6d)+i>>>0;g.fillStyle=F[1+(x>>>30&1)];g.fillRect((x%240)*2,((x>>>9)%150)*2,2+(x>>>28&2),2)}ziel.drawImage(c,0,0)}
function klasse(te){if(!te)return Promise.resolve({klasse:1,stil:'stein'});var k=te.k;if(ORTE[k])return Promise.resolve(ORTE[k]);var h=O.heim()||{x:0,y:0};
 return Promise.resolve(O.frage({was:'karte',k:k,x:h.x,y:h.y,tag:te.tag,tot:null,stufen:1})).then(function(K){if(!K||!K.klasse)throw new Error('no arena '+k);return ORTE[k]={klasse:K.klasse,stil:K.stil}})}
function arena(te){var X=S,c=leinwand(),key=te?te.k:-1,B=X.bild[key];c.setAttribute('aria-hidden','true');if(B)c.getContext('2d').drawImage(B,0,0);else{boden(c.getContext('2d'),(ORTE[key]||{}).stil);X.will.push({te:te,key:key,c:c});malen()}return c}
function malen(){var X=S;if(!X||X.malt)return;if(!X.will.length)return;X.malt=true;var w=null;      // erst nach der Pause steht die Leinwand auf der Seite; was dann nicht mehr zu sehen ist, wird übersprungen
 new Promise(function(ok){root.setTimeout(ok,60)}).then(function(){if(S!==X)return null;do w=X.will.shift();while(w&&!D.contains(w.c));return w?klasse(w.te):null}).then(function(K){return K&&S===X?O.json('kartei/obj/arenapark-welt-'+K.klasse+'-'+K.stil+'.json').then(function(r){return[K,r.bild]}):null}).then(function(r){if(!r||S!==X)return;
  var b=r[1],q=root.AT3_64.zuCanvas(b,'A'),c=X.bild[w.key]=leinwand(),g=c.getContext('2d'),f=b.w<480?1:470/b.w,bw=Math.round(b.w*f),bh=Math.round(b.h*f);boden(g,r[0].stil);g.imageSmoothingEnabled=f!==1;g.imageSmoothingQuality='high';g.drawImage(q,Math.round((BW-bw)/2),Math.round((BH-bh)/2),bw,bh);w.c.getContext('2d').drawImage(c,0,0)
 }).catch(warn).then(function(){X.malt=false;if(S===X)malen()})}

// ── Sprung auf die vorhandene Turnierseite ──
function seiteVon(te){var A=root.AT3ARENATURNIERUI,B=root.AT3BOGENUI,H=root.L4HUNDERENNEN,T=root.L4TIERTURNIER,F=root.AT3FORDERUNGUI;
 function haengt(U){var m=U&&U.meldung&&U.meldung(),x=m&&(m.t||m.plan);return !!x&&x.tag===te.tag}
 if(/:hf/.test(te.id))return F&&F.daten()?function(){return F.lies()}:null;
 if(te.ph==='TR')return te.fest&&haengt(A)?function(){return A.auf()}:null;
 if(te.ph==='BS')return te.fest&&haengt(B)?function(){return B.auf()}:null;
 if(te.ph==='HR')return H&&H.da()?function(){return H.auf({termin:te.id,von:'kalender'})}:null;
 if(te.ph==='TK')return T&&T.da()?function(){return T.auf({termin:te.id,von:'kalender'})}:null;return null}
function termin(id){return S&&S.d.liste.concat(S.d.briefe).filter(function(x){return x.id===id})[0]||null}
function springe(id){var te=termin(id),f=te&&seiteVon(te);if(!f)return false;zu();Promise.resolve().then(f).catch(warn);return true}

// Einmal je Sitzung, während der Spieler noch die Tafel liest: die Seite unsichtbar bauen und wegwerfen. Danach sind Zeichen, Bilder und Stil da und das erste Öffnen ist so schnell wie jedes weitere
var WARM=false;
function warm(){if(WARM||S||!STAND||!root.AT3KALENDER||!TX)return;WARM=true;var F=el('div'),I=el('div');F.setAttribute('style','position:fixed;inset:0;z-index:-1;visibility:hidden;pointer-events:none;contain:strict');F.setAttribute('aria-hidden','true');I.setAttribute('style',INNEN);F.appendChild(I);D.body.appendChild(F);
 try{boden(leinwand().getContext('2d'),'stein');root.AT3KALENDER.zeige(I,voll(STAND),wahl(leinwand,function(){},function(){return null}));F.offsetHeight}catch(e){warn(e)}root.setTimeout(function(){F.remove()},400)}
var INNEN='position:relative;height:100%;max-width:1000px;margin:0 auto';
// MA5 Quintus Suggests: der Knopf „What about today?“ in der leeren Welt führt auf den Tageszettel, wenn es ihn gibt
function rat(){var K=root.L4KAMPFZETTEL;return K&&K.TEXTE&&K.TEXTE()?K:null}
function wahl(bild,tun,sprung){return{texte:TX,wurzel:'',v:O.v,wer:wer,arena:bild,tu:tun,nurLesen:AUS7,lesen:function(te){return AUS7||!PHASEN[te.ph]},ohneRat:!rat(),sprung:sprung,spaeter:function(f){root.setTimeout(f,0)}}}

// ── Seite ──
function tu(was,w){if(!S)return;if(was==='ja')ja(w);else if(was==='ab')ab(w);else if(was==='trotzdem')trotzdem(w);else if(was==='still')still();else if(was==='zu')zu();else if(was==='zurueck'){var v=S.von;zu();if(v==='tafel'&&root.L4MISSION)root.L4MISSION.tafel('mission-board')}else if(was==='sprung')springe(w);else if(was==='tagesrat'){var K=rat();if(K){zu();K.auf()}}else if(was==='brief'){if(!springe(w))S.K.turnier(w)}}
function taste(e){if(!S)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(S.K.seite())S.K.monat();else zu();return}
 if(e.key==='Tab'){var B=S.F.querySelectorAll('button:not([disabled])'),a=B[0],z=B[B.length-1],x=D.activeElement;if(!a)return;if(!S.F.contains(x)||(e.shiftKey?x===a:x===z)){e.preventDefault();(e.shiftKey?z:a).focus()}}}
function auf(w){w=w||{};if(AUS||!O)return Promise.resolve(false);var t0=root.performance.now();
 return Promise.all([vorladen(),lies()]).then(function(r){var d=r[1];if(!d){if(root.L4&&root.L4.zeige)root.L4.zeige('mission-board',t('tafel.zu'),{ms:4000});return false}zu();
  var t1=root.performance.now(),F=el('div');F.id=ID;F.setAttribute('style','position:fixed;inset:0;z-index:55;contain:strict;background:#15100d;padding:env(safe-area-inset-top) env(safe-area-inset-right) 0 env(safe-area-inset-left)');var I=el('div');I.setAttribute('style',INNEN);F.appendChild(I);
  S={F:F,d:d,von:w.von||'',will:[],bild:{},malt:false,vorher:D.activeElement,uhr:0};D.body.appendChild(F);
  S.K=root.AT3KALENDER.zeige(I,voll(d),wahl(arena,tu,function(te){return kannSprung(te)?{key:'les.sprung.'+te.art,geht:true}:null}));
  if(w.termin)S.K.turnier(w.termin);rechnen(d);D.addEventListener('keydown',taste,true);EREIGNISSE.forEach(function(n){root.addEventListener(n,frisch)});S.uhr=root.setInterval(blick,1000);root.setTimeout(frisch,300);      // gezeigt wird sofort der gemerkte Stand, gleich danach einmal nachgesehen
  var b=F.querySelector('.mq-leiste .mq-k');if(b)b.focus({preventScroll:true});F.offsetHeight;API.mess={bauen:root.performance.now()-t1,ganz:root.performance.now()-t0};return true}).catch(function(e){warn(e);zu();return false})}
// Neuer Tag? Und: Die Turnierseite lädt erst, wenn das Schild hängt, also etwas nach den Terminen. Sobald sie da ist, kommt der Sprungknopf dazu
function kannSprung(te){return te.tag+te.tage-1>=S.d.tag?seiteVon(te):null}
function blick(){if(!S)return;if(heute()>S.d.tag){frisch();return}var id=S.K.seite(),te=id&&termin(id);if(te&&!!kannSprung(te)!==!!S.F.querySelector('.mq-fuss .rot'))S.K.neu(voll(S.d));else rechnen(S.d)}
function frisch(){var X=S;if(!X)return;lies(true).then(function(d){if(S!==X||!d||d.tag<X.d.tag)return;if(gleich(d,X.d))return;X.d=d;API.neu++;X.K.neu(voll(d));rechnen(d)},warn)}
function zu(){var X=S,k;if(!X)return;S=null;root.clearInterval(X.uhr);D.removeEventListener('keydown',taste,true);EREIGNISSE.forEach(function(n){root.removeEventListener(n,frisch)});if(X.K)X.K.weg();X.F.remove();for(k in X.bild)X.bild[k].width=X.bild[k].height=0;if(X.vorher&&X.vorher.focus&&D.contains(X.vorher))try{X.vorher.focus({preventScroll:true})}catch(e){}}

// ── MA7: Pläne, Vorschau, Befehle ──
function meldung(){var z=kern()&&kern().zustand;return !AUS7&&z&&z.manager||null}
function plaene(){var m=meldung();return m?m.plaene.filter(function(p){return p.karte!==1&&p.termin}).map(echt).sort(function(a,b){return a.tag-b.tag||(a.q<b.q?-1:1)}):[]}
// Unterwegs nennt der Weltkern zuerst eine grobe Ankunft (Luftlinie), die echte kommt erst mit der Route: „Home on day 17“ statt 14. Darum gelten hier die Tage des Plans, bis sie wirklich vorbei sind.
// Ist er am Kampftag noch nicht da, wartet das Turnier auf ihn (arenaturnier.js beginnt bei der Ankunft): spaet = Tag, an dem er ankommt, Kampf und Heimkehr rücken nach
function echt(p){var T=p.teile||[],k=T.filter(function(x){return x.art==='fight'})[0],h=T.filter(function(x){return x.art==='home'})[0],d=heute(),G=root.AT3SPIEL&&root.AT3SPIEL.glad,z,an,ende,heim;if(p.zu!=='weg'||!k)return p;
 z=(G&&G.fa&&G.fa.zug||[]).filter(function(x){return x.q===p.q})[0];heim=Math.max(h?h.bis:k.bis,d);if(d<k.von||!z||z.zu!==0||Math.floor(z.an/TAG)<=k.von)return Object.assign({},p,{heim:heim,spaet:0});
 an=Math.max(d,Math.floor(z.an/TAG));ende=an+k.bis-k.von;heim=Math.max(p.heim,ende);
 return Object.assign({},p,{teile:T.filter(function(x){return x.art==='road'}).map(function(x){return Object.assign({},x,{bis:Math.max(x.von,an-1)})}).concat([Object.assign({},k,{von:an,bis:ende}),{art:'home',von:Math.min(heim,ende+1),bis:heim,k:'ein.teil.home'}]),heim:heim,spaet:an})}
function leuteVon(){var S3=root.AT3SPIEL,G=S3&&S3.glad;return G&&G.per||{}}
var NAMEN={};      // wer stirbt, steht nicht mehr in glad.per: sein Name bleibt für die Zeile gemerkt
// Zwei Männer mit demselben Vornamen: „Severus A.“, sonst wüsste niemand, wer geht (geschütztes Leerzeichen, weil die Seite nur das erste Wort zeigt)
function eindeutig(id,name){var P=leuteVon(),T=name.split(' '),i;for(i in P)if(+i!==id&&P[i]&&P[i].name&&P[i].name.split(' ')[0]===T[0])return T[0]+'\u00a0'+(T[1]||'').charAt(0)+'. '+T.slice(1).join(' ');return name}
function wer(w){var id=+String(w).slice(2),p=leuteVon()[id],K=root.L4KAMPFZETTEL;if(p&&p.name)NAMEN[id]=eindeutig(id,p.name);return{name:NAMEN[id]||'?',bild:function(){return K&&K.bildnis?K.bildnis(id):el('canvas')}}}
function kurz(w){return wer(w).name.split(' ')[0]}
function siegel(d){var P=leuteVon(),m=meldung();return JSON.stringify([d.tag,d.liste.map(function(x){return[x.id,x.k,x.stufe,x.fest,x.einlass]}),d.briefe.map(function(x){return x.id}),d.zuege,m?m.plaene.map(function(p){return[p.q,p.zu,p.ids]}):0,Object.keys(P).map(function(i){var p=P[i];return[i,p.hp>=70?1:0,p.ruht?1:0,p.bett&&p.bett.ruhe|0,p.u?1:0,p.gv|0]})])}
var W=null,WUHR=0,WN=0,WJOB=null,FEHL=0;
function voll(d){var m=meldung(),R=NEU7&&NEU7.R&&NEU7.R.tag===d.tag?NEU7.R:null;return Object.assign({},d,{plaene:plaene(),rat:R?R.rat:null,vorschau:R?R.vorschau:null,zaehlt:!AUS7&&!R&&FEHL<3,still:AUS7?null:m&&m.still?1:0,sagt:S&&S.sagt||null,wartet:S&&S.wartet||null,zeile:zeilenSatz})}
function rechnen(d){if(AUS7||!d||!kern().stand||FEHL>=3)return;var s=siegel(d);if(NEU7&&NEU7.s===s||WJOB&&WJOB.s===s)return;var J=WJOB={s:s,n:++WN,t:root.performance.now()};
 kern().stand({pack:true}).then(function(a){if(WJOB!==J)return;if(!a||!a.pack)throw new Error('no state');if(!W){W=new root.Worker(SRC.replace(/\?.*$/,'')+(Q?Q+'&':'?')+'v='+O.v);W.onmessage=antwort;W.onerror=function(e){hin(new Error(e&&e.message||'worker'))}}
  W.postMessage({n:J.n,pack:a.pack,D:{tag:d.tag,liste:d.liste,briefe:d.briefe}},[a.pack.bytes.buffer])}).catch(hin)}
function hin(e){warn(e);FEHL++;WJOB=null;if(W){W.terminate();W=null}if(S)S.K.neu(voll(S.d))}
function antwort(e){var J=WJOB;if(!J||e.data.n!==J.n)return;if(e.data.fehler)return hin(new Error(e.data.fehler));WJOB=null;FEHL=0;NEU7={s:J.s,R:e.data.R};API.rechnung={ms:e.data.R.ms,ganz:root.performance.now()-J.t};root.clearTimeout(WUHR);WUHR=root.setTimeout(function(){if(W&&!WJOB){W.terminate();W=null}},20000);if(S&&S.d.tag===e.data.R.tag)S.K.neu(voll(S.d))}
function befehl(art,w){var q='ma'+Date.now().toString(36)+(WN++%36).toString(36);kern().befehl(art,Object.assign({q:q},w));return q}
function zeigNeu(){if(S)S.K.neu(voll(S.d))}
function ja(w){if(S.wartet)return;S.sagt=null;S.wartet={termin:w.termin,q:befehl('maPlan',{termin:w.termin,ids:w.ids,ersatz:w.ersatz||[]})};zeigNeu()}
function ab(q){if(S.wartet)return;var p=plaene().filter(function(x){return x.q===q})[0];if(!p||p.zu!=='vor')return;S.wartet={termin:p.termin,q:befehl('maAb',{plan:q})};zeigNeu()}
// Zu weit verlegt: Absagen und dasselbe Ja für den neuen Ort noch einmal
function trotzdem(q){var p=plaene().filter(function(x){return x.q===q})[0];if(!p||S.wartet)return;befehl('maAb',{plan:q});S.wartet={termin:p.termin,q:befehl('maPlan',{termin:p.termin,ids:p.ids,ersatz:p.ersatz})};zeigNeu()}
function still(){var m=meldung();befehl('maStill',{an:m&&m.still?0:1})}
// ── Die Zeile zu einer Änderung: e = {k, tag, a}, p = Plan (oder der letzte Stand davon). Ergibt {text, klein, schlicht} ──
function prozent(c){return c&&!c.unbekannt?'~'+Math.max(1,Math.min(99,Math.round(c.sieg*100)))+' %':t('nichtwissen')}
function satz(k,w,tag){var s=TX[k];if(Array.isArray(s))s=s[(tag||0)%s.length];return String(s==null?k:s).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function zeilenSatz(e,p){var a=e.a||{},k=e.k,n=p&&p.ids&&p.ids[0]||a.a,w={name:n?kurz(n):'?',a:a.a?kurz(a.a):'',b:a.b?kurz(a.b):''},klein='',P=leuteVon(),tid=p&&p.termin||e.termin,te=tid&&STAND?STAND.liste.concat(STAND.briefe).filter(function(x){return x.id===tid})[0]:null,frei=t('zu.frei',{name:w.name});
 if(k==='ein.dead.ersatz'&&!a.b)k='ein.dead.ohne';if(k==='ein.wartet'&&a.grund==='fort')k='ein.wartet.fort';
 if(k==='ein.home'&&n){var m=P[+n.slice(2)];if(!m)k='ein.home.tot';else if(m.ruht)k='ein.home.bett'}
 if(k==='ein.start'&&p)klein=t('zu.tag',{n:p.ab,m:p.heim});else if(k==='ein.zuege'||k==='ein.eigen')klein=te?t('zu.zuege',{n:te.los}):'';else if(/^ein\.(turnier|early|wartet)/.test(k))klein=te?t('zu.warten',{n:te.los}):'';
 else if(k==='ein.missed')klein=t(TX['zu.missed.'+a.grund]?'zu.missed.'+a.grund:'zu.missed')+(n?' '+frei:'');else if(k==='ein.rest'&&p)klein=a.bis?t('zu.rest',{n:a.bis,p:prozent(p.chance)}):t('zu.neu',{p:prozent(p.chance)});
 else if(p&&/^ein\.(ersatz|ohne|dead\.ersatz|dead\.ohne)$/.test(k))klein=t('zu.neu',{p:prozent(p.chance)});else if(k==='ein.moved'&&p)klein=te?t('zu.moved',{ort:te.arena,p:prozent(p.chance)}):t('zu.neu',{p:prozent(p.chance)});
 else if(k==='ein.moved.ask'&&te)klein=t('pl.rot.moved',{weg:t(te.weg<TAG?'weg.stunden':'weg.tage',{n:te.weg<TAG?Math.max(1,Math.round(te.weg/TAG*24)):Math.round(te.weg/TAG*2)/2})});else if(k==='ein.skulls'&&te)klein=te.los>=heute()&&p.zu==='vor'?t('pl.rot.skulls',{n:te.los}):frei;else if(k==='ein.road'&&p)klein=t(p.spaet?'zu.spaet':'zu.heim',{n:p.heim,m:p.spaet});
 else if(k==='ein.nobody')klein=t('zu.nobody',{a:w.a});
 if(te&&/^ein\.(nobody|missed|dead\.aus|player|gone)$/.test(k))klein=t('zu.wo',{name:t(te.name),n:te.tag})+(klein?' '+klein:'');
 return{text:satz(k,w,e.tag).replace(/\.\.(?!\.)/g,'.'),klein:klein,schlicht:/^ein\.(dead\.|home\.tot)/.test(k),k:k}}
function planSatz(p,tag){var n=kurz(p.ids[0]),q=(p.teile||[]).filter(function(x){return x.von<=tag&&tag<=x.bis})[0];return p.rot?t('pl.tafel.rot',{name:n}):p.zu==='weg'?t('pl.tafel.weg',{name:n,n:p.heim}):t('pl.tafel',{name:n,n:p.tag,was:t('pl.was.'+(q?q.art:''))})}

// ── Meldung des Weltkerns: neue Zeilen finden, Seite auffrischen ──
// GESEHEN: was schon gehangen hat und zu wem ein Plan gehört, je Browser gemerkt (nur Anzeige; fehlt der Speicher, kommt höchstens die Zeile von heute noch einmal)
var ALT=null,KENN={},GES={s:[],k:{}};try{var g0=JSON.parse(root.localStorage.getItem('at3ma7')||'null');if(g0&&Array.isArray(g0.s)&&g0.k)GES=g0}catch(e){}
function merke(){var K=Object.keys(GES.k);GES.s=GES.s.slice(-40);while(K.length>12)delete GES.k[K.shift()];try{root.localStorage.setItem('at3ma7',JSON.stringify(GES))}catch(e){}}
function neuesVonQuintus(){var m=meldung(),L=[],je={},erst=ALT===null;if(!m||!TX)return;
 m.plaene.forEach(function(p){if(p.karte===1||!p.termin)return;p.ids.concat(p.ersatz).forEach(wer);if(p.zeile)L.push({q:p.q,e:p.zeile,p:echt(p)});KENN[p.q]=p;GES.k[p.q]=[p.ids[0],wer(p.ids[0]).name]});
 (m.zeilen||[]).forEach(function(e){if(e.termin)L.push({q:e.q,e:e,p:KENN[e.q]||GES.k[e.q]&&{ids:[GES.k[e.q][0]],termin:e.termin}||null,aus:1});var g=GES.k[e.q];if(g&&!NAMEN[g[0].slice(2)])NAMEN[g[0].slice(2)]=g[1]});
 L.forEach(function(x){var s=x.e.k+'.'+x.e.tag+JSON.stringify(x.e.a||0);je[x.q]=s;s=x.q+'.'+s;if(GES.s.indexOf(s)>=0)return;if(erst?x.e.tag===m.tag&&x.e.k!=='ein.start':ALT[x.q]!==je[x.q])haenge(x);GES.s.push(s)});ALT=je;merke();for(var q in KENN)if(!je[q])delete KENN[q];
 if(S){var w=S.wartet,x=m.meld;if(w&&x&&x.q===w.q){S.wartet=null;if(!x.ok)S.sagt={termin:w.termin,key:TX['tt.grund.'+x.grund]?'tt.grund.'+x.grund:'tt.grund'}}zeigNeu();frisch()}else tafelNeu()}
// Der Zettel oben am Bild: Quintus' Kopf, ein Satz, darunter die nackte Tatsache. Einer nach dem anderen, nie über einem Kampf, einer Frage oder einer Seite von Quintus
var ZET=[],ZD=null,ZU=0;
function haenge(x){var o=zeilenSatz(x.e,x.p),te=x.e.termin||x.p&&x.p.termin;API.zettel.push(o.k);if(API.zettel.length>40)API.zettel.shift();if(S&&S.K.seite()===te){if(x.aus)S.sagt={termin:te,satz:o};return}o.termin=x.e.termin||x.p&&x.p.termin||'';o.rot=!!(x.p&&x.p.rot&&!x.aus);ZET=ZET.filter(function(y){return y.q!==x.q});o.q=x.q;ZET.push(o);if(!ZU)naechsterZettel()}
function verdeckt(){return D.hidden||S||['at3Kampffenster','fremdFrage','turnierFrage','angriffFrage','arenaFrage','trF','awF','ma5'].some(function(i){return D.getElementById(i)})}
function naechsterZettel(){ZU=0;if(ZD){ZD.remove();ZD=null}if(!ZET.length)return;if(verdeckt()){ZU=root.setTimeout(naechsterZettel,1500);return}var o=ZET.shift();ZD=root.AT3KALENDER.zettel(o,{texte:TX,wurzel:'',v:O.v},function(){root.clearTimeout(ZU);ZET=[];naechsterZettel();var da=STAND&&STAND.liste.concat(STAND.briefe).some(function(y){return y.id===o.termin&&y.tag>=heute()});auf(da?{termin:o.termin}:{})});D.body.appendChild(ZD);ZU=root.setTimeout(naechsterZettel,8000)}
function hoere(){if(AUS7)return;root.addEventListener('at3:manager',function(){vorladen().then(function(){return lies().catch(warn)}).then(neuesVonQuintus).catch(warn)});vorladen().then(function(){return lies().catch(warn)}).then(neuesVonQuintus).catch(warn)}

function starten(o){O=o;if(AUS)return Promise.resolve(false);EREIGNISSE.forEach(function(n){root.addEventListener(n,function(){if(!S)STAND=null})});return texte().then(function(){anmelden();hoere();return true},function(e){warn(e);return false})}
var API=root.L4KALENDER={AUS:AUS,starten:starten,auf:auf,zu:zu,da:function(){return !AUS&&!!TX},vorladen:vorladen,offen:function(){return S?{seite:S.K.seite(),tag:S.d.tag}:null},neu:0,mess:null,rechnung:null,zettel:[],satz:zeilenSatz};
})(typeof self!=='undefined'?self:this);
