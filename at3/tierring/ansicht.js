// WAS DIE DATEI TUT: Ein Tierkampf zum Ansehen im Ring eines Tierturniers (TIERTURNIER_FAHRPLAN.md, Schritte TK1 und TK12): self.L4TIERRING.
// Eine Datei, zwei Rollen (seit TK12): 1. Seite im Hauptkern (zeige, bilder), geladen von tierring/turnier-ui.js und von der Prüfseite tierring/probe.html. 2. Im Kampffenster (kampffenster.js, Modus „tierring“): start(auftrag, K) baut den Kampf auf.
// · Nichts neu gemalt außer dem Handtuch: Die Arena mit lebendem Publikum kommt aus kampfplatz.js (Feld arena = platz {klasse, stufe, stil, spiele, seed}), Tiere und Männer aus ihren Zeichnern.
// · Gerechnet wird mit tierring.js lauf(auftrag), demselben Kampf, den der Weltkern bucht, Schritt für Schritt mit eigenem Zufall. Die Spielschleife von 1.0 gibt nur den Takt, zeichnet und macht Geräusche.
//   Was es nur im Fenster gibt (Klang, Stimme, Spritzer), würfelt mit gewöhnlichem Zufall, die Zusatzdateien des Fensters schweigen im Rechenschritt (wie uebungsschau.js).
// · Erst gleich, dann Bild: Solange der Vorhang zu ist, rechnet das Fenster den Kampf einmal stumm (höchstens die ersten 45 Kampfsekunden). Gibt es ein soll (Ergebnis aus einem eigenen Kampfkern) und weicht es ab, wird nichts gezeigt: ende 'ungleich'.
// · Drumherum auf der Seite selbst (ruhig, kein Bild je Kampfbild): Kopf, zwei Gesundheitsbalken mit Handtuchmarke, Ansager, Turnierbaum oder die drei Gänge, „Towel now“ und „Just the result“.
// · Das Handtuch (ein Stück Stoff, 13 × 9 Punkte) liegt im Sand des Kampfbilds, einsortiert wie eine Figur: vor dem Tier, wenn es davor liegt.
// · Nicht blutiger als der Übungskampf: Nahaufnahmen und Kinobilder bleiben aus, kein Körperteil geht verloren. offen() zählt beides für den Test. Stirbt das eigene Tier, kommt danach kein Satz mehr, der ein Witz ist.
//
// Schnittstelle (fest, siehe Fahrplan): L4TIERRING.zeige({auftrag, arena, namen}) → Versprechen, endet mit dem Kampf, „Towel now“ oder „Just the result“:
//   {ende:'kampf'|'tuch'|'ergebnis'|'ungleich', halt: Kampfsekunde des Handtuchs | null, erg: Ergebnis wie tierring.js | null (nicht zu Ende gesehen), gleich: 0|1|null (gegen soll)}
//   auftrag = Wunsch wie tierring.js {seed, sorte, form, a, b, tuch:[a, b], halt}; a ist das eigene Tier, bei form 'mann' ist b die Liste der Männer (auch Verweise aus tierring/mann.js). mit halt endet der Kampf genau in dieser Sekunde (noch einmal ansehen)
//   Freiwillig daneben: titel, runde (Text), besitzer:[a, b], kg:[a, b], soll (Ergebnis ohne halt oder Versprechen darauf), sofort(r): Aufruf, sobald der Kampf entschieden ist (r wie oben), noch bevor jemand den Ring verlässt,
//    baum:{plaetze:[{name, bild: Leinwand|Adresse, ich:0|1} × 8], weiter:[Platznummern der nächsten Runde], jetzt:[Platz, Platz]} oder baum:{plaetze, reihen:[[Platznummern] oben, [Platznummern] unten], jetzt} oder baum:{gaenge:[{name, text, st:'da'|'jetzt'|'offen'}]}
// L4TIERRING.bilder([auftrag …]) → Versprechen auf [[Leinwand a, Leinwand b] …]: stehende Tiere für den Baum aus uebungsfilm.js (eigener Kampfkern, danach wieder weg).
// L4TIERRING.rechne(auftrag) → Versprechen auf das Ergebnis aus einem eigenen Kampfkern (Auftrag 'tierring'), danach wieder weg.
// L4TIERRING.offen() → Stand des offenen Kampfs für Tests und Werkzeuge | null.
// Kosten: nichts, bis jemand zusieht. Dann das Kampffenster wie bei „Watch“ an der Sandgrube, dazu ein Takt von 8 Zeilen je Sekunde auf der Seite. Nach dem Verlassen ist der Rahmen entladen.
// Texte: sprache/tierring-en.json; die Sätze des Ansagers aus sprache/tierfremd-en.json (TK3), fehlt die Datei, die eigenen kurzen. Notausschalter ?tk1=0, ?tk=0.
(function(root){
'use strict';
var D=root.document;if(!D)return;
var Q=root.location&&root.location.search||'',AUS=/[?&]tk1?=0(?![0-9])/.test(Q);
var SRC=D.currentScript&&D.currentScript.src||'',V=(SRC.match(/[?&]v=([^&#]+)/)||[])[1]||'',VV=V?'?v='+V:'',AT3=SRC.replace(/tierring\/[^/]*$/,'');
var TX=null,AN=null,Z=null,NR=0,BEREIT=null;
var TAKT=125,NACH=3.4,LESEN=3,OBEN=130,UNTEN=120;      // Takt der Seite in ms · Sekunden bis zur Tafel · so weit reicht das Bild der Arena über das Feld hinaus (kampfplatz.js MASS, kleines Maß)
var PRUEFSEK=45;      // so viele Kampfsekunden vergleicht das Fenster vorher mit dem Kampfkern (die meisten Kämpfe sind kürzer, dann ganz); am Ende wird immer der ganze Kampf verglichen
var WARTE=90000;      // so lange darf das Kampffenster laden
var HALTBIS=120;      // bis hierher nimmt der Weltkern ein eigenes Handtuch an (tierturnier.js tkKampf halt); nur im Dinner Theatre kann ein Kampf länger dauern
var BREIT={hahn:16,hund:40,katze:52,baer:66,rind:66},NAH={hahn:2.25,hund:1.28,katze:1.05,baer:.9,rind:.82};      // halbe Breite wie uebungsschau.js · so nah darf die Kamera: Bildpunkte je Feldpunkt bei 390 × 440, kleinere Bühnen entsprechend weniger (das Tier bleibt rund ein Fünftel der Bildbreite)

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(a,k){return o[k]!=null&&o[k]!==''?o[k]:a})}
function holeJson(n){return root.fetch(AT3+n+VV).then(function(r){if(!r.ok)throw new Error(n+' '+r.status);return r.json()})}
function skript(n,da){return da()?Promise.resolve():new Promise(function(ja,nein){var s=D.createElement('script');s.src=AT3+n+VV;s.onload=function(){ja()};s.onerror=function(){nein(new Error(n))};D.head.appendChild(s)})}
function stil(){if(D.getElementById('tkrStil'))return Promise.resolve();return new Promise(function(ja){var l=D.createElement('link');l.id='tkrStil';l.rel='stylesheet';l.href=AT3+'tierring/ring.css'+VV;l.onload=l.onerror=function(){ja()};D.head.appendChild(l)})}
function bereit(){return BEREIT||(BEREIT=Promise.all([holeJson('sprache/tierring-en.json'),holeJson('sprache/tierfremd-en.json').catch(function(){return null}),stil(),skript('kampfanschluss.js',function(){return !!root.AT3Kampf}),
 D.fonts?D.fonts.load('20px "AT3 Text"').catch(function(){}):0]).then(function(r){TX=r[0];AN=Object.assign({},TX.ansager,r[1]&&r[1].ansager||{})},function(e){BEREIT=null;throw e}))}

// ══════ Ansager: Sätze aus TK3, keiner zweimal, bevor alle dran waren ══════
function satz(k,o){var L=AN[k]||[],frei=[],i,n=L.length;if(!Z.dran[k])Z.dran[k]=[];
 for(i=0;i<n;i++){var t=fuell(L[i],o);if(t.indexOf('{')<0&&Z.dran[k].indexOf(i)<0)frei.push([i,t])}
 if(!frei.length){if(!Z.dran[k].length)return'';Z.dran[k]=[];return satz(k,o)}
 var w=frei[(Z.seed+Z.zeilen*7)%frei.length];Z.dran[k].push(w[0]);return w[1]}
// Erster Satz groß, der Rest klein darunter (wie in der Skizze). Jeder Satz bleibt mindestens LESEN Sekunden stehen, nur das Ende des Kampfs (gleich) wartet nicht
function sage(t,gleich){if(!t||!Z)return;if(!gleich&&Z.zeilen&&Z.uhr-Z.sagte<LESEN){Z.wartet=t;return}Z.wartet=null;Z.zeilen++;Z.sagte=Z.uhr;var m=/^(.*?[.!?])\s+(.+)$/.exec(t),e=Z.el.querySelector('.tkr-ansager');e.firstChild.textContent=m?m[1]:t;e.lastChild.textContent=m?m[2]:'';Z.wort.push(t)}
function wer(i){var o=Z.o;return{a:o.namen[i],b:o.namen[1-i],besitzer:o.besitzer&&o.besitzer[i],kg:o.kg&&o.kg[i]}}
// „tuch“, „aufgabe“, „schub“, „ko“: {b} ist der Verlierer, {besitzer} seiner; „sieg“ und „auftritt“: {a} und sein Besitzer
function verlierer(i){var o=Z.o;return{a:o.namen[1-i],b:o.namen[i],besitzer:o.besitzer&&o.besitzer[i]}}

// ══════ Seite: Kopf, Balken, Ansager, Baum, Knöpfe ══════
function platte(i){var o=Z.o,t=Z.marke&&o.auftrag.tuch&&+o.auftrag.tuch[i]||0;
 return'<div class="tkr-platte '+(i?'rot':'blau')+'"><div><b>'+esc(o.namen[i])+'</b><span data-hp="'+i+'">100</span></div><div class="tkr-balken" role="img" aria-label="'+esc(fuell(TX.balken,{name:o.namen[i]}))+'"><i data-b="'+i+'"></i>'+(t?'<u style="left:'+t+'%"></u>':'')+'</div></div>'}
function kachel(p,kl){var b=p&&p.bild,src=b&&(typeof b==='string'?b:b.toDataURL());return'<span class="tkr-tier '+kl+'" title="'+esc(p&&p.name||'')+'">'+(src?'<img alt="" src="'+esc(src)+'">':'')+'</span>'}
function baum(){var B=Z.o.baum;if(!B)return'<div class="tkr-feld"></div>';
 if(B.gaenge)return'<div class="tkr-feld"><div class="tkr-baum tkr-gaenge" aria-label="'+esc(TX.gaenge)+'">'+B.gaenge.map(function(g){return'<span class="'+esc(g.st)+'"><b>'+esc(g.name)+'</b><i>'+esc(g.text)+'</i></span>'}).join('')+(Z.marke?'<p>'+esc(TX.linie)+'</p>':'')+'</div></div>';
 if(!B.plaetze||!B.reihen&&B.plaetze.length!==8)return'<div class="tkr-feld"></div>';var W=B.reihen?B.reihen[0]:B.weiter||[],U=B.reihen?B.reihen[1]:B.plaetze.map(function(p,i){return i}),J=B.jetzt||[];if(U.length>8)U=[];
 var kl=function(i,oben){var p=B.plaetze[i];return(p.ich?'ich ':'')+((oben||!W.length)&&J.indexOf(i)>=0&&!p.ich?'gegner ':'')+(!oben&&W.length&&W.indexOf(i)<0?'raus ':'')},reihe=function(L,oben){return'<div class="tkr-reihe'+(oben?' oben':'')+'">'+L.map(function(i){return kachel(B.plaetze[i],kl(i,oben))}).join('')+'</div>'};
 return'<div class="tkr-feld"><div class="tkr-baum" aria-label="'+esc(TX.baum)+'">'+(W.length>8?reihe(W.slice(0,8),1)+reihe(W.slice(8),1):W.length?reihe(W,1):'')+(U.length?'<div class="tkr-klammern">'+'<i></i>'.repeat(U.length>>1)+'</div>'+reihe(U,0):'')+
  '<p>'+esc(Z.marke?TX.linie:Z.o.auftrag.sorte==='hahn'?TX.hahnLinie:TX.ohneLinie)+'</p></div></div>'}
function seite(){var o=Z.o,el=D.createElement('div');el.id='tkRing';el.className='tkr'+(o.baum?'':' ohne-baum');el.setAttribute('role','dialog');el.setAttribute('aria-label',o.titel||TX.titel);
 el.innerHTML='<header class="tkr-kopf"><b>'+esc(o.titel||TX.titel)+'</b><span>'+esc(o.runde||'')+'</span><button type="button" class="tkr-k" data-tu="zu" aria-label="'+esc(TX.zu)+'">×</button></header>'+
  '<div class="tkr-buehne" data-tu="ruf"><div class="tkr-leben">'+platte(0)+(o.auftrag.sorte==='rind'?'<div class="tkr-schub" role="img" aria-label="'+esc(TX.schub)+'"><i></i></div>':'')+platte(1)+'</div><div class="tkr-lade"><span>'+esc(TX.laedt)+'</span></div><div class="tkr-tafel" hidden></div></div>'+
  '<div class="tkr-ansager" aria-live="polite"><b></b><span></span></div>'+baum()+
  '<div class="tkr-knoepfe"><button type="button" class="tkr-k" data-tu="tuch" disabled>'+esc(TX.tuch)+'</button><button type="button" class="tkr-k rot" data-tu="ergebnis">'+esc(TX.ergebnis)+'</button></div>';
 el.addEventListener('click',function(e){var k=e.target.closest('[data-tu]');if(!k||!Z||k.disabled)return;var t=k.dataset.tu;if(t==='zu'||t==='ergebnis')schliesse(Z.ende?'kampf':'ergebnis');else if(t==='tuch')wirf();else if(t==='raus')schliesse('kampf');else if(t==='ruf')zuruf()});
 D.body.appendChild(el);return el}
// Der Rahmen des Kampffensters liegt genau unter der Bühne
function lege(){if(!Z||!Z.huelle)return;var r=Z.el.querySelector('.tkr-buehne').getBoundingClientRect(),s=Z.huelle.style;s.setProperty('--tkr-x',r.left+'px');s.setProperty('--tkr-y',r.top+'px');s.setProperty('--tkr-w',r.width+'px');s.setProperty('--tkr-h',r.height+'px')}
function balken(h){for(var i=0;i<2;i++){var v=Math.max(0,Math.min(100,Math.round(h[i])));if(v===Z.hp[i])continue;Z.hp[i]=v;Z.el.querySelector('[data-b="'+i+'"]').style.width=v+'%';Z.el.querySelector('[data-hp="'+i+'"]').textContent=v}}

// ══════ Im Kampffenster: der gezählte Kampf ══════ F gibt es nur dort, Z nur auf der Seite
var F=null;
function gesund(w,a){return a.dog?w.DOG.health(a):a.bear?w.BAER.K.health(a):a.katze?w.KATZE.K.health(a):a.hahn?w.CF.health(a.hahn):a.stier?w.STIER.K.health(a):a.g.dead?0:w.MG.health(a.g)}
function reihe(L,f){return L.reduce(function(p,n){return p.then(function(){return f(n)})},Promise.resolve())}
// Dieselben Dateien wie im Kampfkern (kampfkern.js KK.tierring), dazu Klang und Kleinbilder der Tierart
function dateien(w,K){var hole=K.hole,F2,R,da=function(n){return hole('../'+n)},mann=w.form==='mann';
 return(mann?K.vor():/[?&]th5=0(?![0-9])/.test(Q)?Promise.resolve():hole('kampfmitschrift')).then(function(){return reihe(['fangplatz','fangtier','tierring'],hole)}).then(function(){F2=root.AT3FANGTIER;R=root.AT3TIERRING;if(F2.AUS||R.AUS)throw new Error('switched off');
   if(mann)return reihe([['AT3HERRSCHER','herrscher'],['AT3STADTFIGUR','stadtfigur'],['AT3FREMDARENAUI','fremdarena-ui'],['AT3ARENASTUFE','arenastufe']],function(d){return root[d[0]]?null:hole(d[1])}).then(function(){return root.AT3FREMDARENAUI.laden(holeJson)})})
 .then(function(){var z=R.zusatz(w.sorte,w.form||'tier');return z?da(z):null})
 .then(function(){if(w.sorte==='hahn')return hole('hahn/anschluss').then(function(){return root.AT3HAHNAN.bereit(root,[w.a,w.b].map(function(t){return{rasse:t.hahn.r}}))}).then(function(){return root.AT3HAHN?null:hole('hahn/rassen')});
   return reihe(R.klassen(w),function(k){var n=F2.NAME[k];return hole('fangtier/'+F2.DATEI[n]).then(function(){var d=root.AT3FANGART[n].dateien;return reihe(d.kern.concat(d.bild.filter(function(x){return/-(sound|mini|nahkopf)$/.test(x)})),da)})})})
 .then(function(){return reihe(R.dateien(w),da)})}
// Während des Rechenschritts wie im Kampfkern: kein Schauplatz, keine Zusatzdateien von 1.0, und was dort fehlt (Klang, Stimme, Spritzer), nimmt gewöhnlichen Zufall (aus uebungsschau.js)
var EXTRA=['gait','blockContact','hitContact'],mr0=null;
function neutral(o,k){var alt=o&&o[k];if(typeof alt!=='function'||alt.tk12)return;o[k]=function(){if(!mr0)return alt.apply(this,arguments);var z=Math.random,s=root.MG.s,r=s.rng;Math.random=mr0;try{return alt.apply(this,arguments)}catch(e){/* ein Tonfehler darf den Kampf nicht verändern */}finally{Math.random=z;s.rng=r}};o[k].tk12=1}
function leise(M){['sound','voice','speakLine','crowdShout','scream'].forEach(function(k){neutral(M,k)});[M.audioEngine,M.injuryShots,M.kinoCam,M.fallFx,M.deathFx,root.TIER_SHOTS].forEach(function(o){if(o)Object.keys(o).forEach(function(k){neutral(o,k)})});
 [root.DOG,root.BAER,root.KATZE,root.STIER].forEach(function(W){[W,W&&W.K].forEach(function(o){if(o)['playSound','shotNote','playFor'].concat(o===(root.KATZE&&root.KATZE.K)?[]:['sound']).forEach(function(k){neutral(o,k)})});if(W&&W.audio)Object.keys(W.audio).forEach(function(k){neutral(W.audio,k)})})}
function imKern(b,f){var M=root.MG,mb=M.missionBackdrop,kz=root.KATZE&&root.KATZE.K,bs=kz&&kz.bodenStep,w=[M.reachAI].concat(EXTRA.map(function(k){return M[k]&&M[k].active}));DRIN=true;b.obstacles=[];M.missionBackdrop=undefined;M.reachAI=undefined;if(kz)kz.bodenStep=undefined;EXTRA.forEach(function(k){if(M[k])M[k].active=false});mr0=Math.random;
 try{return f()}finally{mr0=null;DRIN=false;M.missionBackdrop=mb;M.reachAI=w[0];if(kz)kz.bodenStep=bs;EXTRA.forEach(function(k,i){if(M[k])M[k].active=w[i+1]})}}
var DRIN=false;
// Einmal stumm, in Häppchen, damit der Vorhang nicht hängt. Geprüft werden die ersten PRUEFSEK Sekunden: Weicht etwas ab, dann von Anfang an, und lange Kämpfe gegen Männer dauern bis 180 Sekunden
function stumm(w){var L=root.AT3TIERRING.lauf(w),K=new root.MessageChannel();return new Promise(function(ja,nein){K.port1.onmessage=function(){try{for(var t=Date.now();Date.now()-t<140;){if(imKern(L.b,function(){return L.schritt(60)}))return ja(L.ergebnis());if(L.stand().zeit>=PRUEFSEK){L.wirf();return ja(L.ergebnis())}}K.port2.postMessage(0)}catch(e){nein(e)}};K.port2.postMessage(0)}).then(function(r){K.port1.close();return r})}
// Das Zeichnen verschiebt Figuren für einen Augenblick (weiche Zwischenbilder in arena.js, der Mann am Horn und vor dem Stier in stier-kampf.js) und stellt sie nicht immer genau zurück.
// So lief ein Kampf Rind gegen Männer nach 55 Sekunden anders als im Kampfkern. Darum steht vor jedem Rechenschritt jeder wieder genau dort, wo ihn der letzte Schritt gelassen hat
var ORT=null;function zurueck(b){var K=root.STIER&&root.STIER.K;if(K&&K.ebenenAb)K.ebenenAb();if(ORT)ORT.forEach(function(o){o[0].x=o[1];o[0].y=o[2];o[0].a=o[3]})}
function rechnung(M,L){var St=M.s,innen=M.fixedStep;M.fixedStep=function(){if(!F||St.battle!==L.b||DRIN)return innen.apply(this,arguments);if(L.b.paused||F.fertig||!F.los)return;zurueck(L.b);if(imKern(L.b,function(){return L.schritt(1)}))F.fertig=true;ORT=L.b.actors.map(function(a){return[a,a.x,a.y,a.a]})}}
function gegner(){var R=F.L.b.ring;return R.maenner||[R.b]}
function steht(a){return !(a.g.dead||a.down||a.surrendered||a.fled)}
// Das Handtuch: 13 × 9 Punkte zu je 2 Feldpunkten (das Raster des Spielfelds), harte Kanten, dunkler Umriss, zwei Streifen in der Farbe der Ecke. p 0…1 Flug, danach liegt es
var TUCH=['..ooooooooo..','.owwwwwwwwwo.','owsssssssswwo','owwwwwwwwwwwo','owwwwwgwwwwwo','owsssssssswwo','.owwwwwwwwwo.','..oowwwwwoo..','....ooooo....'],FLUG=['.ooooo.','owwswwo','owswwwo','.owswo.','.owwwo.','..ooo..'];
function tuchMal(c,o){var p=Math.min(1,(root.performance.now()-o.t0)/o.dauer),x=o.von.x+(o.x-o.von.x)*p,y=o.von.y+(o.y-o.von.y)*p,h=Math.sin(Math.PI*p)*o.hoch,M=p<1?FLUG:TUCH,n=M[0].length,dreh=p<1&&Math.floor(p*9)%2,N={o:'#22140c',w:'#e9dfc4',g:'#c9bb98',s:o.farbe},i,j;
 c.save();c.fillStyle='rgba(40,24,10,.32)';c.fillRect(Math.round(x-11),Math.round(y-2),22,4);c.fillRect(Math.round(x-7),Math.round(y-4),14,8);
 for(j=0;j<M.length;j++)for(i=0;i<n;i++){var z=M[j][dreh?n-1-i:i];if(z==='.')continue;c.fillStyle=N[z];c.fillRect(Math.round(x)-n+i*2,Math.round(y-h)-M.length*2+j*2+(p<1?0:5),2,2)}c.restore();F.tuchBilder=(F.tuchBilder|0)+1}
// Handtuch werfen: aus der Ecke des Verlierers (a links, b rechts) im Bogen vor seine Füße
function tuch(i){var a=i?gegner()[0]:F.L.b.ring.a,v=root.MG.arenaView,rand=v?(i?v.cx+v.width/(2*v.scale)+12:v.cx-v.width/(2*v.scale)-12):(i?1060:-20),x=a.x+(i?14:-14),y=a.y+9;
 F.tuch={type:'sprite',tk1:1,x:x,y:y,r:0,von:{x:rand,y:y+34},hoch:Math.min(120,Math.abs(x-rand)*.42+26),dauer:1150,t0:root.performance.now(),farbe:i?'#8e1f2a':'#2f7fc0'}}
var CSS='#usBlase,#usTafel,#battleBottom{display:none!important}body.at3-schau #bhud{display:none!important}body.at3-schau.bhud #battleView,body.at3-schau #battleView{grid-template-rows:minmax(0,1fr)!important}body.at3-schau #arenaCanvas{height:100dvh!important;width:100vw!important}'+
 'body.at3-schau .mg-gold,body.at3-schau .bh-mod,body.at3-schau .bh-opts,body.at3-schau #battleView [data-action=surrender],body.at3-schau #battleView [data-action=profilemenu]{display:none!important}';
function bild(M,St){var sorte=F.w.sorte,b=F.L.b,cam=null,sp=M.drawSprite,un=M.battleUnderlay,ov=M.battleOverlay,dr=M.drawRex,se=M.speakLine,pr=M.presentationStep;
 M.missionBackdrop=null;M.drawSprite=function(c,o){if(o.tk1)return tuchMal(c,o);return sp&&sp.apply(this,arguments)};
 M.battleUnderlay=function(c,bb){var r=un&&un.apply(this,arguments);if(bb===b)bb.obstacles=F.tuch?[F.tuch]:[];return r};M.battleOverlay=function(c,bb){if(bb===b)bb.obstacles=[];return ov&&ov.apply(this,arguments)};
 // Rufe am Tier englisch, der Moderator von 1.0 schweigt: hier redet der Ansager der Seite
 if(dr)M.drawRex=function(c,a){var f=c.fillText;c.fillText=function(t,x,y){return f.call(c,a&&a.submit?TX.genug:TX.weg,x,y)};try{return dr.apply(this,arguments)}finally{delete c.fillText;if(c.fillText!==f)c.fillText=f}};
 M.speakLine=function(t,wer){return wer==='moderator'?undefined:se&&se.apply(this,arguments)};
 M.presentationStep=function(dt){var r=pr&&pr.apply(this,arguments);if(St.battle===b&&!b.paused&&F.auf){F.uhr+=dt;if(!F.los&&F.uhr>1.6)F.los=true}return r};      /* los nach 1,6 s wie im Übungskampf */
 // Kamera: alle, die noch stehen, im Bild, so nah wie es die Größe erlaubt, nie über den Rand der Arena. Passen sie zu Beginn nicht zusammen ins Bild, stellt sie einen nach dem anderen vor
 M.battleCamera=function(bb,cw,ch,W,H){var A=b.ring.a,G=gegner(),L=G.filter(steht),q=Math.min(cw/W,ch/H),hb=BREIT[sorte]||60,oben=-OBEN,unten=H+UNTEN,mann=F.w.form==='mann';if(!L.length)L=G.slice(-1);var V=[A].concat(L),hm=mann?34:hb,
   zmin=Math.max(1,ch/((unten-oben)*q)),zmax=Math.max(zmin,Math.min(mann?1.15:9,NAH[sorte]||.9)*Math.min(cw/390,ch/440)/q),x0=Math.min.apply(0,V.map(function(a,i){return a.x-(i?hm:hb)}))-22,x1=Math.max.apply(0,V.map(function(a,i){return a.x+(i?hm:hb)}))+22,ys=V.map(function(a){return a.y}),ym=(Math.min.apply(0,ys)+Math.max.apply(0,ys))/2,
   pass=cw/((x1-x0)*q),z=Math.max(zmin,Math.min(zmax,pass)),vw=cw/(q*z),vh=ch/(q*z),tief=ch>cw?.22:.1,x=(x0+x1)/2,y=ym-vh*tief;      /* hochkant stehen die Tiere im unteren Drittel, darüber bleiben Wand und Ränge im Bild */
  if(pass<zmin&&!F.fertig){var N=mann?[A,A.target&&L.indexOf(A.target)>=0?A.target:L.slice().sort(function(m,n){return Math.hypot(m.x-A.x,m.y-A.y)-Math.hypot(n.x-A.x,n.y-A.y)})[0]]:V,t=F.los&&mann?{x:Math.max(A.x-vw/2+hb,Math.min(A.x+vw/2-hb,(N[0].x+N[1].x)/2)),y:A.y}:V[Math.floor(F.uhr/1.5)%V.length];x=t.x;y=t.y-vh*tief}
  x=vw>=W?W/2:Math.max(vw/2,Math.min(W-vw/2,x));y=Math.max(oben+vh/2,Math.min(unten-vh/2,y));
  if(!cam)cam={x:x,y:y,zoom:z};else{cam.x+=(x-cam.x)*.05;cam.y+=(y-cam.y)*.05;cam.zoom+=(z-cam.zoom)*(z<cam.zoom?.1:.025)}
  cam.zoom=Math.max(cam.zoom,zmin);vh=ch/(q*cam.zoom);cam.y=Math.max(oben+vh/2,Math.min(unten-vh/2,cam.y));return cam};
 [[M,'sound'],[M.audioEngine,'sound']].forEach(function(p){var o=p[0],f=o&&o[p[1]];if(typeof f==='function')try{o[p[1]]=function(k){return/^(crowd|jubel|laugh|boo|win|applause)$/.test(k)?undefined:f.apply(this,arguments)}}catch(e){}})}
// Auftrag {id, modus:'tierring', wieder:{tag} (jederzeit zu verlassen, wird nie aufgezeichnet), ring: Wunsch für tierring.js, namen:[a, b]}. Zurück geht nichts: die Seite liest F
function start(a,K){var M=root.MG,St=M.s,w=a.ring,boot=D.getElementById('kfBoot');
 return Promise.all([holeJson('sprache/tierring-en.json').then(function(t){TX=t;var em=boot&&boot.querySelector('em');if(em)em.textContent=t.laedt}),dateien(w,K),D.fonts?D.fonts.load('18px "AT3 Text"').catch(function(){}):0])
 .then(function(){St.battle=null;St.roster=[];try{M.ui.click('nav:home')}catch(e){console.warn(e)}var leer=function(){M.stains=[];M.limbs=[];M.swings=[];M.floaters=[];M.shake=0;[].concat(M.fx||[],M.shots||[]).forEach(function(p){p.active=false})};leer();
   Object.assign(St.options,{closeups:'off',speed:1});if(root.CF)root.CF.RoosterShot=null;if(root.DOG)root.DOG.shotNote=function(){};leise(M);
   return stumm(JSON.parse(JSON.stringify(w))).then(function(p){leer();var L=root.AT3TIERRING.lauf(w),b=L.b,R=b.ring;b.league=0;b.lesson=true;b.opponent=String(a.namen[1]);
    [R.a].concat(R.maenner?[]:[R.b]).forEach(function(t,i){if(t.hahn)return;t.g.name=a.namen[i];if(t.dog)t.dog.name=a.namen[i];/* den Namen des Hahns nicht: er steht im Ergebnis */});
    F={a:a,w:w,L:L,probe:p,uhr:0,auf:false,los:false,fertig:false,tuch:null};var st=D.createElement('style');st.textContent=CSS;D.head.appendChild(st);bild(M,St);rechnung(M,L);D.body.classList.add('at3-schau');St.battle=b;if(boot)boot.remove();M.ui.render();K.melde({art:'laeuft'})})})}
// Was die Seite je Takt wissen will: Zeit, Gesundheit (Männer im Mittel), Marken, Schieben, Ende
function lage(){var L=F.L,s=L.stand(),R=L.b.ring,G=R.maenner,i=G?G.reduce(function(a,m){return a+(m.g.dead?0:gesund(root,m))},0)/G.length:s.hp[1];return{zeit:s.zeit,hp:[s.hp[0],i],tuch:s.tuch,schub:R.schub,ende:L.ende(),steht:G?G.filter(steht).length:0}}

// ══════ Takt der Seite: Balken, Ansager, Ende ══════
function takt(){if(!Z)return;var w=Z.rahmen.contentWindow,S;
 if(!Z.X){try{S=w&&w.L4TIERRING&&w.L4TIERRING.schau&&w.L4TIERRING.schau();if(S&&w.MG&&!w.document.getElementById('kfBoot')&&Z.soll!==undefined){
   Z.w=w;Z.X=S;Z.M=w.MG;Z.b=S.L.b;if(Z.soll&&JSON.stringify(Z.teil||Z.soll)!==JSON.stringify(S.probe)){if(root.console)console.warn('TK12: anders als gerechnet',JSON.stringify([Z.teil||Z.soll,S.probe]).slice(0,600));return schliesse('ungleich')}
   Z.auf=w.performance.now();S.auf=true;marken();try{w.dispatchEvent(new w.Event('resize'))}catch(e){}}}catch(e){fehler(e)}return}
 var X=Z.X,jetzt=w.performance.now(),l=w.L4TIERRING.lage(),sorte=Z.o.auftrag.sorte;      /* Uhr des Rahmens: Ansager und Tafel laufen mit dem Kampfbild, auch wenn ein Werkzeug die Uhr stellt */Z.uhr=(jetzt-Z.auf)/1000;Z.zeit=l.zeit;
 if(!Z.frei&&Z.uhr>.25){Z.frei=true;Z.el.classList.add('laeuft');sage(satz('auftritt',wer(0)))}
 if(Z.ende){if(!Z.tafel&&jetzt-Z.ende.um>NACH*1000)tafel();else if(Z.ende.sieg&&!Z.ende.gesagt&&jetzt-Z.ende.um>2100){Z.ende.gesagt=true;sage(satz('sieg',wer(Z.ende.sieger)),1)}return}
 if(Z.wartet&&Z.uhr-Z.sagte>=LESEN)sage(Z.wartet);
 balken(l.hp);var k=Z.el.querySelector('[data-tu="tuch"]');if(k)k.disabled=!X.los||X.fertig||l.zeit>=HALTBIS;
 if(sorte==='rind'&&l.schub!=null){var m=Z.el.querySelector('.tkr-schub i');if(m)m.style.left=Math.max(4,Math.min(96,50+l.schub*46))+'%'}
 if(l.ende){schluss(X.L.ergebnis());return}
 if(!Z.los&&X.los){Z.los=true;sage(satz('start',wer(0)))}
 else if(Z.los&&Z.uhr-Z.sagte>6.5){var d0=Z.merk[0]-l.hp[0],d1=Z.merk[1]-l.hp[1];Z.merk=l.hp;sage(satz('mitte',wer(d0>d1?1:0)))}}
// Die gelben Marken stehen dort, wo der Ring das Tuch wirklich wirft: bei verletztem Start tiefer als gewählt
function marken(){var t=Z.w.L4TIERRING.lage().tuch;[0,1].forEach(function(i){var u=Z.el.querySelector('[data-b="'+i+'"]').parentNode.querySelector('u');if(u){if(t[i]>0)u.style.left=t[i]+'%';else u.remove()}})}
function zuruf(){if(!Z||!Z.los||Z.ende||Z.uhr-Z.sagte<1.2)return;sage(satz('mitte',wer(Z.hp[0]>=Z.hp[1]?0:1)),1)}
function hpVon(e){var b=e.b;return[e.a.hp,b.maenner?b.maenner.reduce(function(a,m){return a+m.hp},0)/b.maenner.length:b.hp]}
function melde(){if(Z.o.sofort)try{Z.o.sofort(antwort(Z))}catch(e){if(root.console)console.warn('TK12:',e)}}
function schluss(e){var s=e.sieger,v=1-s,jetzt=Z.w.performance.now(),hahn=Z.o.auftrag.sorte==='hahn',tot=e.a.tot||!!e.b.tot;Z.erg=e;Z.ende={um:jetzt,sieger:s,sieg:s>=0&&!tot};balken(hpVon(e));knoepfeAus();      /* nach einem Tod keine Siegerrede */
 if(e.a.tot||e.b.tot)sage(satz('tot',verlierer(e.a.tot?0:1)),1);
 else if(e.ende==='tuch'){if(s>=0)Z.w.L4TIERRING.tuch(v);sage(s<0?TX.beide:satz('tuch',verlierer(v)),1)}
 else if(e.ende==='schub')sage(satz('schub',verlierer(v)),1);
 else if(e.ende==='aufgabe'||e.ende==='ko')sage(s<0?TX.beide:satz(hahn?'ko':'aufgabe',verlierer(v)),1);
 else sage(TX.zeit,1);melde()}
function wirf(){if(!Z||!Z.X||Z.ende||!Z.los||Z.zeit>=HALTBIS)return;var X=Z.X,h=X.L.wirf();if(h==null)return;Z.halt=Math.round(h*100)/100;X.fertig=true;Z.erg=X.L.ergebnis();
 Z.ende={um:Z.w.performance.now(),sieger:1,sieg:true,wurf:true};balken(hpVon(Z.erg));knoepfeAus();Z.w.L4TIERRING.tuch(0);sage(satz('tuch',verlierer(0)),1);melde()}
function knoepfeAus(){var k=Z.el.querySelector('.tkr-knoepfe');k.innerHTML='<button type="button" class="tkr-k rot" data-tu="raus">'+esc(TX.raus)+'</button>'}
function tafel(){var o=Z.o,e=Z.ende,g=Z.erg,s=e.sieger,t=Z.el.querySelector('.tkr-tafel'),M=g.b.maenner,v=s<0?-1:1-s,wie=g.a.tot||g.b.tot?fuell(TX['ende.tot'],{name:o.namen[g.a.tot?0:1]}):e.wurf?fuell(TX['ende.wurf'],{name:o.namen[0]}):s<0?TX['ende.remis']:fuell(TX['ende.'+g.ende]||TX['ende.aufgabe'],{name:o.namen[v]});Z.tafel=true;
 var hp=function(i){if(i&&M){var n=M.filter(function(m){return m.tot}).length;return n?fuell(TX.maenner,{n:n,von:M.length}):TX.alle}return(i?g.b:g.a).tot?TX.tot:fuell(TX.gesund,{hp:Z.hp[i]})};
 t.innerHTML='<h2>'+esc(s<0?TX.remis:fuell(M&&s?TX.siegViele:TX.sieg,{name:o.namen[s]}))+'</h2><p>'+esc(wie)+'</p><ul>'+[0,1].map(function(i){return'<li><b>'+esc(o.namen[i])+'</b><span>'+esc(hp(i))+'</span></li>'}).join('')+'</ul>'+
  (e.wurf&&o.soll?'<p class="klein">'+esc(TX.vorlaeufig)+'</p>':Z.soll?'<p class="klein">'+esc(TX[gleich()?'gebucht':'anders'])+'</p>':'');t.hidden=false}
function gleich(){return Z.soll&&Z.erg&&!(Z.ende&&Z.ende.wurf)?+(JSON.stringify(Z.soll)===JSON.stringify(Z.erg)):null}
function fehler(e){if(root.console)console.warn('TK1:',e);if(Z)schliesse('fehler',e)}

// ══════ Auf und zu ══════
function antwort(z){return{ende:z.ende&&z.ende.wurf?'tuch':z.erg?'kampf':'ergebnis',halt:z.halt,erg:z.erg||null,gleich:gleich()}}
function schliesse(art,grund){if(!Z)return;var z=Z,r=antwort(z);if(art==='ungleich')r.ende='ungleich';Z=null;
 root.clearInterval(z.takt);root.clearTimeout(z.frist);if(z.hoer)root.removeEventListener('message',z.hoer);root.removeEventListener('resize',lege);if(z.ro)z.ro.disconnect();
 var ab=z.huelle&&z.huelle.querySelector(':scope>button');if(ab)ab.click();else if(z.huelle){try{z.rahmen.src='about:blank'}catch(e){}z.huelle.remove();if(root.AT3Kampf)root.AT3Kampf.offen=null}
 z.el.remove();if(art==='fehler')z.nein(grund||new Error('Tierring'));else z.ja(r)}
function zeige(o){if(AUS)return Promise.reject(new Error('switched off'));if(Z)return Promise.reject(new Error('A fight is already on'));
 if(!o||!o.auftrag||!o.auftrag.a||!o.auftrag.b||!o.namen)return Promise.reject(new Error('Tierring ohne gültigen Auftrag'));
 var so=o.auftrag.sorte,z=Z={o:o,seed:(o.auftrag.seed>>>0)||1,zeilen:0,dran:{},wort:[],hp:[-1,-1],merk:[100,100],uhr:0,sagte:0,zeit:0,halt:null,erg:null,ende:null,soll:o.soll?undefined:null,X:null,marke:so!=='rind'&&so!=='hahn'&&!!(o.auftrag.tuch&&(o.auftrag.tuch[0]||o.auftrag.tuch[1]))};
 if(o.soll)Promise.resolve(o.soll).then(function(s){if(!s||!(s.zeit>=PRUEFSEK)){z.soll=s||null;return}return rechne(Object.assign({},o.auftrag,{halt:PRUEFSEK})).then(function(q){z.teil=q;z.soll=s})}).then(null,function(e){if(Z===z)fehler(e)});
 return bereit().then(function(){return new Promise(function(ja,nein){if(Z!==z)return nein(new Error('abgebrochen'));z.ja=ja;z.nein=nein;z.el=seite();balken([o.auftrag.a.hp==null?100:o.auftrag.a.hp,o.auftrag.b.hp==null?100:o.auftrag.b.hp]);z.merk=z.hp.slice();
  var KA=root.AT3Kampf,auf={id:'tkr-'+(++NR)+'-'+z.seed,modus:'tierring',wieder:{tag:1},ring:JSON.parse(JSON.stringify(o.auftrag)),namen:[String(o.namen[0]),String(o.namen[1])],platz:o.arena||null};
  KA.fenster(auf,{basis:AT3,v:V}).catch(function(e){if(Z===z&&!/abgebrochen/.test(e&&e.message))fehler(e)});
  z.huelle=D.getElementById('at3Kampffenster');z.rahmen=KA.offen&&KA.offen.rahmen;if(!z.huelle||!z.rahmen)return fehler(new Error('Kampffenster fehlt'));
  z.hoer=function(e){var d=e.data||{};if(Z===z&&e.source===z.rahmen.contentWindow&&d.kf&&d.art==='fehler')fehler(new Error(d.text||'Kampffenster'))};root.addEventListener('message',z.hoer);z.frist=root.setTimeout(function(){if(Z===z&&!z.X)fehler(new Error('Kampffenster lädt zu lange'))},WARTE);
  z.huelle.classList.add('tkr-rahmen');lege();root.addEventListener('resize',lege);if(root.ResizeObserver){z.ro=new root.ResizeObserver(lege);z.ro.observe(z.el.querySelector('.tkr-buehne'))}
  z.takt=root.setInterval(takt,TAKT)})},function(e){if(Z===z)Z=null;throw e})}
// Für Tests und Werkzeuge: was man sieht und was gezählt wird. limbs und nah müssen 0 bleiben (Regel 4)
function offen(){if(!Z)return null;var M=Z.M,w=Z.w,d=w&&w.document;return{bereit:!!Z.X,frei:!!Z.frei,zeit:Z.zeit,hp:Z.hp.slice(),ende:Z.ende?{sieger:Z.ende.sieger,wurf:!!Z.ende.wurf}:null,erg:Z.erg,soll:Z.soll,halt:Z.halt,tafel:!!Z.tafel,tuch:!!(Z.X&&Z.X.tuch),tuchBilder:Z.X&&Z.X.tuchBilder|0,wort:Z.wort.slice(),
  limbs:M&&M.limbs?M.limbs.length:0,nah:d?d.querySelectorAll('#bhStage.on,.injury-shot,.kino,.shot.on').length+(Z.b&&(Z.b.cinematic||Z.b.verdictCamera)?1:0):0,publikum:!!(M&&M.arenaPublikum),kulisse:!!(M&&M.arenaKulisse),fenster:w||null}}

// ══════ Bilder für den Baum: stehende Tiere aus uebungsfilm.js, Umriss wie auf dem Spielfeld ══════
function umriss(im,sx,sw,sh,k){var a=Math.max(1,Math.round(sw*k)),b=Math.max(1,Math.round(sh*k)),c=D.createElement('canvas');c.width=a+2;c.height=b+2;var g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(im,sx,0,sw,sh,1,1,a,b);
 var I=g.getImageData(0,0,a+2,b+2),d=I.data,N=a+2,A=new Uint8Array(N*(b+2)),q;for(q=0;q<A.length;q++){A[q]=d[q*4+3]>110?1:0;d[q*4+3]=A[q]*255}
 for(q=N;q<A.length-N;q++)if(!A[q]&&(A[q-1]||A[q+1]||A[q-N]||A[q+N])){d[q*4]=34;d[q*4+1]=21;d[q*4+2]=12;d[q*4+3]=255}g.putImageData(I,0,0);
 // zuschneiden
 var x0=N,x1=0,y0=b+2,y1=0,x,y;for(y=0;y<b+2;y++)for(x=0;x<N;x++)if(d[(y*N+x)*4+3]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<x0)return c;
 var o=D.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);return o}
function bilder(L){return new Promise(function(ja,nein){var k=new root.Worker(AT3+'kampfkern.js'+VV),W={},nr=0,aus=[];
  var frage=function(x){return new Promise(function(a,b){W[++nr]=[a,b];k.postMessage({art:'uebungsfilm',nr:nr,wunsch:x})})};
  var los=function(){L.reduce(function(p,a){return p.then(function(){return frage({tun:'start',auftrag:{seed:a.seed,sorte:a.sorte,a:a.a,b:a.b},rp:2})}).then(function(s){var cw=Math.round(s.cw*s.rp);
     aus.push([0,1].map(function(i){return umriss(s.bilder[i],8*cw,cw,s.bilder[i].height,.5)}));s.bilder.forEach(function(b){if(b.close)b.close()});return frage({tun:'frei'})})},Promise.resolve())
   .then(function(){k.terminate();ja(aus)},function(e){k.terminate();nein(e)})};
  k.onerror=function(e){k.terminate();nein(new Error(e.message||'kampfkern.js'))};
  k.onmessage=function(e){var d=e.data||{},f=W[d.nr];if(d.bereit&&!nr)return los();if(f){delete W[d.nr];d.fehler?f[1](new Error(d.fehler)):f[0](d.ergebnis)}}})}

// Dasselbe Ergebnis ohne Bild, aus demselben Kampfkern wie beim Buchen im Weltkern
function rechne(a){return new Promise(function(ja,nein){var k=new root.Worker(AT3+'kampfkern.js'+VV),los=0;k.onerror=function(e){k.terminate();nein(new Error(e.message||'kampfkern.js'))};
 k.onmessage=function(e){var d=e.data||{};if(d.bereit&&!los){los=1;k.postMessage({art:'tierring',nr:1,wunsch:a})}else if(d.nr===1){k.terminate();d.fehler?nein(new Error(d.fehler)):ja(d.ergebnis)}}})}

root.L4TIERRING={VERSION:2,AUS:AUS,start:start,schau:function(){return F},lage:lage,tuch:tuch,rechne:rechne,zeige:zeige,bilder:bilder,offen:offen,bereit:bereit,schliesse:function(){if(Z)schliesse('ergebnis')},_takt:takt/* Werkzeuge mit gestellter Uhr */};
})(typeof self!=='undefined'?self:this);
