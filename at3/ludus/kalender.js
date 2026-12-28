// WAS DIE DATEI TUT: What's On im Spiel (AT3 Schritt MA4, MANAGER_FAHRPLAN.md): Zeile an der Missionstafel, Seite mit 30 Tagen, Turniertag nur zum Lesen, Sprung auf die vorhandene Turnierseite. self.L4KALENDER.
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
var D=root.document,Q=root.location&&root.location.search||'',AUS=/[?&]ma[24]?=0(?![0-9])/.test(Q),TAG=12000,TAGE=30,ID='ma4';
var O=null,TX=null,LADE=null,STAND=null,ZEIT=0,HOLT=null,S=null,ORTE={},EREIGNISSE=['at3:arenaturnier','at3:bogenturnier','at3:hunderennen','at3:tierturnier','at3:herausforderung'];
function el(n,k,t){var e=D.createElement(n);if(k)e.className=k;if(t!=null)e.textContent=t;return e}
function t(k,w){var s=TX&&TX[k];if(typeof s!=='string')return k;return s.replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function kern(){return O&&O.kern()||null}
function heute(){var k=kern(),z=k&&k.zustand;return z&&z.tick>0?Math.floor(z.tick/TAG):-1}
function warn(e){if(root.console)console.warn('MA4:',e)}

// ── Laden: Seite, Stil, Texte (einmal), Termine (je Spieltag und nach jedem Turnierereignis neu) ──
function stil(){return new Promise(function(ok,nein){if(D.getElementById('ma4Css'))return ok();var l=el('link');l.id='ma4Css';l.rel='stylesheet';l.href='manager/manager.css?v='+O.v;l.onload=function(){ok()};l.onerror=function(){l.remove();nein(new Error('manager.css'))};D.head.appendChild(l)})}
function texte(){return TX?Promise.resolve():Promise.all([O.json('sprache/manager-en.json'),O.json('sprache/manager-kalender-en.json'),O.json('sprache/bogen-termine-en.json').catch(function(){return{}})]).then(function(r){TX=Object.assign({},r[2],r[0].texte,r[1].texte)})}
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
 try{boden(leinwand().getContext('2d'),'stein');root.AT3KALENDER.zeige(I,STAND,wahl(leinwand,function(){},function(){return null}));F.offsetHeight}catch(e){warn(e)}root.setTimeout(function(){F.remove()},400)}
var INNEN='position:relative;height:100%;max-width:1000px;margin:0 auto';
// MA5 Quintus Suggests: der Knopf „What about today?“ in der leeren Welt führt auf den Tageszettel, wenn es ihn gibt
function rat(){var K=root.L4KAMPFZETTEL;return K&&K.TEXTE&&K.TEXTE()?K:null}
function wahl(bild,tun,sprung){return{texte:TX,wurzel:'',v:O.v,wer:function(){return{name:'?',bild:function(){return el('canvas')}}},arena:bild,tu:tun,nurLesen:true,ohneRat:!rat(),sprung:sprung,spaeter:function(f){root.setTimeout(f,0)}}}

// ── Seite ──
function tu(was,w){if(!S)return;if(was==='zu')zu();else if(was==='zurueck'){var v=S.von;zu();if(v==='tafel'&&root.L4MISSION)root.L4MISSION.tafel('mission-board')}else if(was==='sprung')springe(w);else if(was==='tagesrat'){var K=rat();if(K){zu();K.auf()}}else if(was==='brief'){if(!springe(w))S.K.turnier(w)}}
function taste(e){if(!S)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(S.K.seite())S.K.monat();else zu();return}
 if(e.key==='Tab'){var B=S.F.querySelectorAll('button:not([disabled])'),a=B[0],z=B[B.length-1],x=D.activeElement;if(!a)return;if(!S.F.contains(x)||(e.shiftKey?x===a:x===z)){e.preventDefault();(e.shiftKey?z:a).focus()}}}
function auf(w){w=w||{};if(AUS||!O)return Promise.resolve(false);var t0=root.performance.now();
 return Promise.all([vorladen(),lies()]).then(function(r){var d=r[1];if(!d){if(root.L4&&root.L4.zeige)root.L4.zeige('mission-board',t('tafel.zu'),{ms:4000});return false}zu();
  var t1=root.performance.now(),F=el('div');F.id=ID;F.setAttribute('style','position:fixed;inset:0;z-index:55;contain:strict;background:#15100d;padding:env(safe-area-inset-top) env(safe-area-inset-right) 0 env(safe-area-inset-left)');var I=el('div');I.setAttribute('style',INNEN);F.appendChild(I);
  S={F:F,d:d,von:w.von||'',will:[],bild:{},malt:false,vorher:D.activeElement,uhr:0};D.body.appendChild(F);
  S.K=root.AT3KALENDER.zeige(I,d,wahl(arena,tu,function(te){return kannSprung(te)?{key:'les.sprung.'+te.art,geht:true}:null}));
  if(w.termin)S.K.turnier(w.termin);D.addEventListener('keydown',taste,true);EREIGNISSE.forEach(function(n){root.addEventListener(n,frisch)});S.uhr=root.setInterval(blick,1000);root.setTimeout(frisch,300);      // gezeigt wird sofort der gemerkte Stand, gleich danach einmal nachgesehen
  var b=F.querySelector('.mq-leiste .mq-k');if(b)b.focus({preventScroll:true});F.offsetHeight;API.mess={bauen:root.performance.now()-t1,ganz:root.performance.now()-t0};return true}).catch(function(e){warn(e);zu();return false})}
// Neuer Tag? Und: Die Turnierseite lädt erst, wenn das Schild hängt, also etwas nach den Terminen. Sobald sie da ist, kommt der Sprungknopf dazu
function kannSprung(te){return te.tag+te.tage-1>=S.d.tag?seiteVon(te):null}
function blick(){if(!S)return;if(heute()>S.d.tag){frisch();return}var id=S.K.seite(),te=id&&termin(id);if(te&&!!kannSprung(te)!==!!S.F.querySelector('.mq-fuss .rot'))S.K.neu(S.d)}
function frisch(){var X=S;if(!X)return;lies(true).then(function(d){if(S!==X||!d||d.tag<X.d.tag)return;if(gleich(d,X.d))return;X.d=d;API.neu++;X.K.neu(d)},warn)}
function zu(){var X=S,k;if(!X)return;S=null;root.clearInterval(X.uhr);D.removeEventListener('keydown',taste,true);EREIGNISSE.forEach(function(n){root.removeEventListener(n,frisch)});if(X.K)X.K.weg();X.F.remove();for(k in X.bild)X.bild[k].width=X.bild[k].height=0;if(X.vorher&&X.vorher.focus&&D.contains(X.vorher))try{X.vorher.focus({preventScroll:true})}catch(e){}}

function starten(o){O=o;if(AUS)return Promise.resolve(false);EREIGNISSE.forEach(function(n){root.addEventListener(n,function(){if(!S)STAND=null})});return texte().then(function(){anmelden();return true},function(e){warn(e);return false})}
var API=root.L4KALENDER={AUS:AUS,starten:starten,auf:auf,zu:zu,da:function(){return !AUS&&!!TX},vorladen:vorladen,offen:function(){return S?{seite:S.K.seite(),tag:S.d.tag}:null},neu:0,mess:null};
})(window);
