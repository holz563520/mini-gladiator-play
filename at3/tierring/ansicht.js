// WAS DIE DATEI TUT: Ein Tierkampf zum Ansehen im Ring eines Tierturniers (TIERTURNIER_FAHRPLAN.md, Schritt TK1, Musterstück): self.L4TIERRING.
// Noch nicht im Spiel: Nur die Prüfseite tierring/probe.html lädt diese Datei. Eingebunden wird sie erst mit TK12, nach der Freigabe durch Thomas.
// · Nichts neu gemalt: Die Arena mit lebendem Publikum kommt aus kampfplatz.js (Feld arena = platz {klasse, stufe, stil, spiele, seed}), Tiere und Kampf aus tieruebung.js.
//   Gezeigt wird im Kampffenster (kampfanschluss.js KA.fenster, Modus „tieruebung“, uebungsschau.js): Das ist der gezählte Kampf, Schritt für Schritt mit eigenem Zufall.
//   Diese Datei greift von außen in den Rahmen und tauscht nur das Bild: keine Sandgrube, keine Placida, keine Tafel, keine Kampftafel von 1.0, eigene Kamera. Gerechnet wird dort unverändert.
//   Für TK12: Ein eigener Modus in kampffenster.js (dort erlaubt) ersetzt diesen Griff von außen; rechnen soll dann tierring.js (lauf) statt tieruebung.js. Die Stellen stehen in einbau().
// · Drumherum auf der Seite selbst (ruhig, kein Bild je Kampfbild): Kopf, zwei Gesundheitsbalken mit Handtuchmarke, Ansager, Turnierbaum, „Towel now“ und „Just the result“.
// · Neu gezeichnet ist nur das Handtuch (ein Stück Stoff, 13 × 9 Punkte), im Sand des Kampfbilds, einsortiert wie eine Figur: vor dem Tier, wenn es davor liegt.
// · Nicht blutiger als der Übungskampf: Nahaufnahmen und Kinobilder bleiben aus (uebungsschau.js), kein Körperteil geht verloren (tieruebung.js). zeige().stand() zählt beides für den Test.
//
// Schnittstelle (fest, siehe Fahrplan): L4TIERRING.zeige({auftrag, arena, namen}) → Versprechen, endet mit dem Kampf, „Towel now“ oder „Just the result“:
//   {ende:'kampf'|'tuch'|'ergebnis', halt: Kampfsekunde des Handtuchs | null, erg: Ergebnis wie tieruebung.js | null (nicht zu Ende gesehen), gleich: 0|1|null (gegen soll)}
//   auftrag = {seed, sorte, a, b} wie tieruebung.js; a ist das eigene Tier. Freiwillig: tuch:[a, b] (Marke im Balken, Prozent; 0 = keine)
//   Freiwillig daneben: titel, runde (Text), besitzer:[a, b], kg:[a, b], soll (gebuchtes Ergebnis), baum:{plaetze:[{name, bild: Leinwand|Adresse, ich:0|1} × 8], weiter:[Platznummern der nächsten Runde], jetzt:[Platz, Platz]}
// L4TIERRING.bilder([auftrag …]) → Versprechen auf [[Leinwand a, Leinwand b] …]: stehende Tiere für den Baum aus uebungsfilm.js (eigener Kampfkern, danach wieder weg).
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
function platte(i){var o=Z.o,t=o.auftrag.tuch&&+o.auftrag.tuch[i]||0;
 return'<div class="tkr-platte '+(i?'rot':'blau')+'"><div><b>'+esc(o.namen[i])+'</b><span data-hp="'+i+'">100</span></div><div class="tkr-balken" role="img" aria-label="'+esc(fuell(TX.balken,{name:o.namen[i]}))+'"><i data-b="'+i+'"></i>'+(t?'<u style="left:'+t+'%"></u>':'')+'</div></div>'}
function kachel(p,kl){var b=p&&p.bild,src=b&&(typeof b==='string'?b:b.toDataURL());return'<span class="tkr-tier '+kl+'" title="'+esc(p&&p.name||'')+'">'+(src?'<img alt="" src="'+esc(src)+'">':'')+'</span>'}
function baum(){var B=Z.o.baum;if(!B||!B.plaetze||B.plaetze.length!==8)return'<div class="tkr-feld"></div>';var W=B.weiter||[],J=B.jetzt||[];
 var kl=function(i,oben){var p=B.plaetze[i];return(p.ich?'ich ':'')+(oben&&J.indexOf(i)>=0&&!p.ich?'gegner ':'')+(!oben&&W.length&&W.indexOf(i)<0?'raus ':'')};
 return'<div class="tkr-feld"><div class="tkr-baum" aria-label="'+esc(TX.baum)+'"><div class="tkr-reihe oben">'+W.map(function(i){return kachel(B.plaetze[i],kl(i,1))}).join('')+'</div><div class="tkr-klammern">'+'<i></i>'.repeat(4)+'</div><div class="tkr-reihe">'+
  B.plaetze.map(function(p,i){return kachel(p,kl(i,0))}).join('')+'</div><p>'+esc(Z.marke?TX.linie:TX.ohneLinie)+'</p></div></div>'}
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

// ══════ Im Rahmen: nur das Bild tauschen (gerechnet wird in uebungsschau.js unverändert) ══════
function gesund(w,a){return a.dog?w.DOG.health(a):a.bear?w.BAER.K.health(a):a.katze?w.KATZE.K.health(a):a.hahn?w.CF.health(a.hahn):w.STIER.K.health(a)}
// Das Handtuch: 13 × 9 Punkte zu je 2 Feldpunkten (das Raster des Spielfelds), harte Kanten, dunkler Umriss, zwei Streifen in der Farbe der Ecke. p 0…1 Flug, danach liegt es
var TUCH=['..ooooooooo..','.owwwwwwwwwo.','owsssssssswwo','owwwwwwwwwwwo','owwwwwgwwwwwo','owsssssssswwo','.owwwwwwwwwo.','..oowwwwwoo..','....ooooo....'],FLUG=['.ooooo.','owwswwo','owswwwo','.owswo.','.owwwo.','..ooo..'];
function tuchMal(w,c,o){var p=Math.min(1,(w.performance.now()-o.t0)/o.dauer),e=p*p*(3-2*p),x=o.von.x+(o.x-o.von.x)*p,y=o.von.y+(o.y-o.von.y)*p,h=Math.sin(Math.PI*p)*o.hoch,M=p<1?FLUG:TUCH,n=M[0].length,dreh=p<1&&Math.floor(p*9)%2,F={o:'#22140c',w:'#e9dfc4',g:'#c9bb98',s:o.farbe},i,j;
 void e;c.save();c.fillStyle='rgba(40,24,10,.32)';c.fillRect(Math.round(x-11),Math.round(y-2),22,4);c.fillRect(Math.round(x-7),Math.round(y-4),14,8);
 for(j=0;j<M.length;j++)for(i=0;i<n;i++){var z=M[j][dreh?n-1-i:i];if(z==='.')continue;c.fillStyle=F[z];c.fillRect(Math.round(x)-n+i*2,Math.round(y-h)-M.length*2+j*2+(p<1?0:5),2,2)}c.restore();Z&&(Z.tuchBilder=(Z.tuchBilder|0)+1)}
function einbau(w){var M=w.MG,X=w.AT3UEBUNGSSCHAU.stand(),b=X.L.b,U=b.uebung,d=w.document,s=d.createElement('style'),sorte=Z.o.auftrag.sorte,cam=null;
 s.textContent='#usBlase,#usTafel{display:none!important}body.at3-schau #bhud{display:none!important}body.at3-schau.bhud #battleView{grid-template-rows:minmax(0,1fr)!important}body.at3-schau #arenaCanvas{height:100dvh!important;width:100vw!important}';d.head.appendChild(s);
 M.missionBackdrop=null;X.bild=null;      // statt der Sandgrube die Arena aus kampfplatz.js, die das Kampffenster schon gestartet hat (Auftrag mit platz)
 // Placida fällt weg, an ihrer Stelle im Stapel der Figuren liegt, wenn es fliegt oder liegt, das Handtuch
 var sp=M.drawSprite,un=M.battleUnderlay;M.drawSprite=function(c,o){if(o.bt6)return;if(o.tk1)return tuchMal(w,c,o);return sp&&sp.apply(this,arguments)};
 M.battleUnderlay=function(c,bb){var r=un&&un.apply(this,arguments);if(bb===b)bb.obstacles=Z&&Z.tuch?[Z.tuch]:[];return r};
 // Kamera: beide Tiere im Bild, so nah wie es ihre Größe erlaubt, nie über den Rand der Arena. Passen sie zu Beginn nicht zusammen ins Bild, stellt sie erst das eine, dann das andere vor
 M.battleCamera=function(bb,cw,ch,W,H){var A=U.a,B=U.b,q=Math.min(cw/W,ch/H),hb=BREIT[sorte]||60,oben=-OBEN,unten=H+UNTEN,zmin=Math.max(1,ch/((unten-oben)*q)),zmax=Math.max(zmin,(NAH[sorte]||.9)*Math.min(cw/390,ch/440)/q),
   x0=Math.min(A.x,B.x)-hb-22,x1=Math.max(A.x,B.x)+hb+22,pass=cw/((x1-x0)*q),z=Math.max(zmin,Math.min(zmax,pass)),vw=cw/(q*z),vh=ch/(q*z),tief=ch>cw?.22:.1,x=(x0+x1)/2,y=(A.y+B.y)/2-vh*tief;      /* hochkant stehen die Tiere im unteren Drittel, darüber bleiben Wand und Ränge im Bild */
  if(pass<zmin&&!U.ende){var t=X.uhr%3<1.5?A:B;x=t.x;y=t.y-vh*tief}
  x=vw>=W?W/2:Math.max(vw/2,Math.min(W-vw/2,x));y=Math.max(oben+vh/2,Math.min(unten-vh/2,y));
  if(!cam)cam={x:x,y:y,zoom:z};else{cam.x+=(x-cam.x)*.05;cam.y+=(y-cam.y)*.05;cam.zoom+=(z-cam.zoom)*(z<cam.zoom?.1:.025)}
  cam.zoom=Math.max(cam.zoom,zmin);vh=ch/(q*cam.zoom);cam.y=Math.max(oben+vh/2,Math.min(unten-vh/2,cam.y));return cam};
 Z.w=w;Z.X=X;Z.b=b;Z.U=U;Z.M=M;try{w.dispatchEvent(new w.Event('resize'))}catch(e){}}

// ══════ Takt der Seite: Balken, Ansager, Ende ══════
function takt(){if(!Z)return;var w=Z.rahmen.contentWindow,S;
 if(!Z.X){try{S=w&&w.AT3UEBUNGSSCHAU;if(S&&S.stand()&&w.MG&&!w.document.getElementById('kfBoot')){einbau(w);Z.auf=w.performance.now()}}catch(e){fehler(e)}return}
 var X=Z.X,U=Z.U,b=Z.b,jetzt=w.performance.now();      /* Uhr des Rahmens: Ansager und Tafel laufen mit dem Kampfbild, auch wenn ein Werkzeug die Uhr stellt */Z.uhr=(jetzt-Z.auf)/1000;Z.zeit=Math.max(0,b.time-b.startTime);
 if(!Z.frei&&Z.uhr>.25){Z.frei=true;Z.el.classList.add('laeuft');Z.el.querySelector('[data-tu="tuch"]').disabled=false;sage(satz('auftritt',wer(0)))}
 if(Z.ende){if(!Z.tafel&&jetzt-Z.ende.um>NACH*1000)tafel();else if(Z.ende.sieg&&!Z.ende.gesagt&&jetzt-Z.ende.um>2100){Z.ende.gesagt=true;sage(satz('sieg',wer(Z.ende.sieger)),1)}return}
 if(Z.wartet&&Z.uhr-Z.sagte>=LESEN)sage(Z.wartet);
 var h=[gesund(w,U.a),gesund(w,U.b)];balken(h);
 if(Z.o.auftrag.sorte==='rind'){var m=Z.el.querySelector('.tkr-schub i');if(m)m.style.left=Math.max(4,Math.min(96,50+U.schub*1.6))+'%'}
 if(U.ende){schluss(X.L.ergebnis());return}
 if(!Z.los&&X.uhr>1.6){Z.los=true;sage(satz('start',wer(0)))}      /* uebungsschau.js lässt den Kampf nach 1,6 s los */
 else if(Z.los&&Z.uhr-Z.sagte>6.5){var d0=Z.merk[0]-h[0],d1=Z.merk[1]-h[1];Z.merk=h;sage(satz('mitte',wer(d0>d1?1:0)))}}
function zuruf(){if(!Z||!Z.los||Z.ende||Z.uhr-Z.sagte<1.2)return;sage(satz('mitte',wer(Z.hp[0]>=Z.hp[1]?0:1)),1)}
// Handtuch werfen: aus der Ecke des Verlierers (a links, b rechts) im Bogen vor seine Füße
function tuch(i){var a=i?Z.U.b:Z.U.a,v=Z.M.arenaView,rand=v?(i?v.cx+v.width/(2*v.scale)+12:v.cx-v.width/(2*v.scale)-12):(i?1060:-20),x=a.x+(i?14:-14),y=a.y+9;
 Z.tuch={type:'sprite',tk1:1,x:x,y:y,r:0,von:{x:rand,y:y+34},hoch:Math.min(120,Math.abs(x-rand)*.42+26),dauer:1150,t0:Z.w.performance.now(),farbe:i?'#8e1f2a':'#2f7fc0'}}
function schluss(e){var s=e.sieger,jetzt=Z.w.performance.now();Z.erg=e;Z.ende={um:jetzt,sieger:s,sieg:s>=0};balken([e.a.hp,e.b.hp]);knoepfeAus();
 if(e.ende==='getrennt'||e.ende==='tuch'){if(s>=0)tuch(1-s);sage(s<0?TX.beide:satz('tuch',verlierer(1-s)),1)}
 else if(e.ende==='aufgabe')sage(s<0?TX.beide:satz(Z.o.auftrag.sorte==='hahn'?'ko':'aufgabe',verlierer(1-s)),1);
 else sage(s<0?TX.zeit:satz('schub',verlierer(1-s)),1)}
function wirf(){if(!Z||!Z.X||Z.ende||!Z.los)return;Z.halt=Math.round(Z.zeit*100)/100;var X=Z.X;X.erg={sieger:1};X.nach=0;X.weg=0;X.gross=false;X.tafel=true;X.fertig=true;      // ab hier rechnet uebungsschau.js nicht weiter; den Zeitpunkt rechnet TK12 im Weltkern noch einmal
 Z.ende={um:Z.w.performance.now(),sieger:1,sieg:true,wurf:true};knoepfeAus();tuch(0);sage(satz('tuch',verlierer(0)),1)}
function knoepfeAus(){var k=Z.el.querySelector('.tkr-knoepfe');k.innerHTML='<button type="button" class="tkr-k rot" data-tu="raus">'+esc(TX.raus)+'</button>'}
function tafel(){var o=Z.o,e=Z.ende,g=Z.erg,s=e.sieger,t=Z.el.querySelector('.tkr-tafel'),wie=e.wurf?fuell(TX['ende.wurf'],{name:o.namen[0]}):s<0?TX['ende.remis']:fuell(TX['ende.'+g.ende]||TX['ende.aufgabe'],{name:o.namen[1-s]});Z.tafel=true;
 t.innerHTML='<h2>'+esc(s<0?TX.remis:fuell(TX.sieg,{name:o.namen[s]}))+'</h2><p>'+esc(wie)+'</p><ul>'+[0,1].map(function(i){return'<li><b>'+esc(o.namen[i])+'</b><span>'+esc(fuell(TX.gesund,{hp:Z.hp[i]}))+'</span></li>'}).join('')+'</ul>'+
  (e.wurf?'<p class="klein">'+esc(TX.vorlaeufig)+'</p>':o.soll?'<p class="klein">'+esc(TX[gleich()?'gebucht':'anders'])+'</p>':'');t.hidden=false}
function gleich(){return Z.o.soll&&Z.erg?+(JSON.stringify(Z.o.soll)===JSON.stringify(Z.erg)):null}
function fehler(e){if(root.console)console.warn('TK1:',e);if(Z)schliesse('fehler',e)}

// ══════ Auf und zu ══════
function schliesse(art,grund){if(!Z)return;var z=Z,r={ende:z.ende&&z.ende.wurf?'tuch':z.erg?'kampf':'ergebnis',halt:z.halt,erg:z.erg||null,gleich:gleich()};Z=null;
 root.clearInterval(z.takt);root.removeEventListener('resize',lege);if(z.ro)z.ro.disconnect();
 var ab=z.huelle&&z.huelle.querySelector(':scope>button');if(ab)ab.click();else if(z.huelle){try{z.rahmen.src='about:blank'}catch(e){}z.huelle.remove();if(root.AT3Kampf)root.AT3Kampf.offen=null}
 z.el.remove();if(art==='fehler')z.nein(grund||new Error('Tierring'));else z.ja(r)}
function zeige(o){if(AUS)return Promise.reject(new Error('switched off'));if(Z)return Promise.reject(new Error('A fight is already on'));
 if(!o||!o.auftrag||!o.auftrag.a||!o.auftrag.b||!o.namen)return Promise.reject(new Error('Tierring ohne gültigen Auftrag'));
 var z=Z={o:o,seed:(o.auftrag.seed>>>0)||1,zeilen:0,dran:{},wort:[],hp:[-1,-1],merk:[100,100],uhr:0,sagte:0,zeit:0,halt:null,erg:null,ende:null,tuch:null,X:null,marke:!!(o.auftrag.tuch&&(o.auftrag.tuch[0]||o.auftrag.tuch[1]))};
 return bereit().then(function(){return new Promise(function(ja,nein){if(Z!==z)return nein(new Error('abgebrochen'));z.ja=ja;z.nein=nein;z.el=seite();balken([o.auftrag.a.hp==null?100:o.auftrag.a.hp,o.auftrag.b.hp==null?100:o.auftrag.b.hp]);
  var a=o.auftrag,KA=root.AT3Kampf,auf={id:'tkr-'+(++NR)+'-'+z.seed,modus:'tieruebung',wieder:{tag:1},uebung:JSON.parse(JSON.stringify({seed:a.seed,sorte:a.sorte,a:a.a,b:a.b})),namen:[String(o.namen[0]),String(o.namen[1])],soll:null,platz:o.arena||null};
  KA.fenster(auf,{basis:AT3,v:V}).catch(function(e){if(Z===z&&!/abgebrochen/.test(e&&e.message))fehler(e)});
  z.huelle=D.getElementById('at3Kampffenster');z.rahmen=KA.offen&&KA.offen.rahmen;if(!z.huelle||!z.rahmen)return fehler(new Error('Kampffenster fehlt'));
  z.huelle.classList.add('tkr-rahmen');lege();root.addEventListener('resize',lege);if(root.ResizeObserver){z.ro=new root.ResizeObserver(lege);z.ro.observe(z.el.querySelector('.tkr-buehne'))}
  z.takt=root.setInterval(takt,TAKT)})},function(e){if(Z===z)Z=null;throw e})}
// Für Tests und Werkzeuge: was man sieht und was gezählt wird. limbs und nah müssen 0 bleiben (Regel 4)
function offen(){if(!Z)return null;var M=Z.M,w=Z.w,d=w&&w.document;return{bereit:!!Z.X,frei:!!Z.frei,zeit:Z.zeit,hp:Z.hp.slice(),ende:Z.ende?{sieger:Z.ende.sieger,wurf:!!Z.ende.wurf}:null,erg:Z.erg,halt:Z.halt,tafel:!!Z.tafel,tuch:!!Z.tuch,tuchBilder:Z.tuchBilder|0,wort:Z.wort.slice(),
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

root.L4TIERRING={VERSION:1,AUS:AUS,zeige:zeige,bilder:bilder,offen:offen,bereit:bereit,schliesse:function(){if(Z)schliesse('ergebnis')},_takt:takt/* Werkzeuge mit gestellter Uhr */};
})(typeof self!=='undefined'?self:this);
