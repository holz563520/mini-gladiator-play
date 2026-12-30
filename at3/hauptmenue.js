// WAS DIE DATEI TUT: HM6a (HAUPTMENUE_FAHRPLAN.md): das Hauptmenü. Tullius, Gluttonius und Dormius singen angekettet am Pfahl, davor liegen die Knöpfe. self.AT3HAUPTMENUE.
// · Zuerst ein Standbild (hauptmenue/standbild*.webp) mit Knöpfen, die sofort gehen. Dahinter lädt spiel.js wie immer das Spielfeld (L4); steht es, blendet das Bild weg, ohne dass etwas springt.
//   Es ist dasselbe Feld, in dem danach gespielt wird: Nach der Wahl eines Spielstands gibt ende() Kamera, Barden und Sprechblasen zurück, nichts wird doppelt geladen.
// · Lieder: fünf fertige MP3, einzeln nachgeladen, dazu je Lied Zeilen, Mund und Bewegungsbilder (tools/hm6-bauen.cjs). Vor dem ersten Antippen läuft das Lied stumm mit Untertiteln, danach folgen Bild und Text dem Ton.
//   Zwischen den Liedern PAUSE Sekunden, darin wechseln sie die Instrumente. Nach RUNDEN Durchläufen ruhen sie, bis man sie weckt.
// · Knöpfe: fünf Kamerafahrten (New game → Tor, Load → Headquarters, Options → Arms, Credits → Hall of the Dead, Quit → Wegweiser). New game und Load tippen die vorhandenen Knöpfe im Startbild von spielstand.js an
//   (dort stand(…) und ende()); wie es nach New game weitergeht, baut VB6 hinter platzWaehlen() in spiel.js. Die Anzeige „Gold“ ist nur ein Witz und hat mit dem Spielstand nichts zu tun.
// · Schonen: 30 Bilder je Sekunde, Stillstand bei verborgener Seite. Schwaches Gerät (bis 2 GB Speicher, Datensparmodus oder gemessen unter 14 Bilder je Sekunde): Es bleibt beim Standbild, Lied und Knöpfe gehen weiter.
//   Gemessen wird erst, wenn das Feld fertig vorgezeichnet ist (laedtNoch, höchstens LADEFRIST); vorher ist jedes Handy langsam. Nach einer Pause von ERHOLUNG kommt der Platz von selbst wieder, höchstens NOCHMAL Mal.
// · „Canis Cantor“ (nacht, hund): Es wird Nacht über dem Platz, in der Pause davor kommt ein Hund, jault mit und geht danach wieder (ludus/hundelied.js, erst dann geladen). ?hmlied=canis beginnt mit diesem Lied, das geht mit jeder Kennung.
// · Leben (HM6b1, hauptmenue-leben.js, geladen, sobald das Feld steht): Leute vor dem Pfahl und auf dem Platz, die neun Szenen aus HM3 und die Fahrten der Kamera dorthin. ende() räumt alles weg. ?hmleben=0 = leerer Platz wie vorher.
// · Geräusche (HM6b2, hauptmenue-klang.js, geladen mit dem ersten Antippen): der Platz als kleine fertige Klänge, in jeder gesungenen Zeile deutlich leiser als der Gesang. Regler und Tonknopf gelten für beides. ?hmklang=0 = nur Lieder.
// · Tageszeit (HM6b2): Licht wie im zuletzt gespielten Spielstand, ohne Spielstand Mittag. Nur Licht, Fenster und Laternen (L4GEB.probe, SCHEIN), die Leute bleiben. ende() gibt beides zurück. ?hmzeit=0 = immer Mittag, ?hmzeit=21.5 = fest.
// · Unter Tage (HM6c, hauptmenue-unten.js, geladen mit dem dritten Lied): einmal je Durchlauf durchs Tor der Kaserne hinab und wieder hoch. ?hmunten=0 = die Kamera bleibt oben.
// Gemerkt im Browser (localStorage at3.menue, erst wenn man etwas ändert): Lautstärke, Untertitel, Bild. Nichts im Spielstand.
// Notausschalter ?hm=0 (Startbild wie bisher), auch ?vb=0 und ?ludus4=0. ?hm=still erzwingt das Standbild, ?hm=live das Spielfeld. Testbrowser (navigator.webdriver) bekommen das alte Startbild, außer mit ?hm=1, still oder live.
(function(root){'use strict';
var D=root.document,H=D.documentElement,Q=root.location.search,HM=(Q.match(/[?&]hm=(\w+)/)||[])[1]||'',V='44984b81',ORDNER='hauptmenue/';
if(HM==='0'||/[?&](vb|ludus4)=0(?![0-9])/.test(Q)||/[?&]nosave\b/.test(Q)||(root.navigator.webdriver&&!/^(1|still|live)$/.test(HM)))return;
var LIEDER=[{id:'salutem',titel:'Ad nostram salutem',T:'leier'},{id:'canis',titel:'Canis Cantor',T:'leier',hund:true,nacht:true},{id:'famous',titel:"He Said He'd Make Us Famous",T:'leier'},{id:'panis',titel:'Panis nullus',T:'drehleier'},{id:'master',titel:'Be a Better Master',T:'leier'}];
var NAME={T:'Tullius',G:'Gluttonius',D:'Dormius'},PAUSE=7,RUNDEN=3,FAHRT=1700,ROEM=['I','II','III'];
var RAHMEN={breit:[523,1206,720,560],schmal:[753,1262,250,460]};      // Lage der Standbilder im Feld, wie in tools/hm6-bauen.cjs
var ZIEL={pfahl:[873,1494,3.95],neu:[800,1334,2.5],load:[1235,1500,3.3],opt:[600,1500,2.9],cred:[398,400,2.3],quit:[884,1662,3.8]};      // x, y, Zoom für ein 720 Punkte breites Bild (tools/hm-film-ton.cjs WEGE)
var ruhig=!!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches),jetzt=function(){return root.performance.now()};
function lies(){try{return JSON.parse(root.localStorage.getItem('at3.menue')||'{}')||{}}catch(e){return{}}}
var MERK=lies(),vol=MERK.vol>=0&&MERK.vol<=1?+MERK.vol:.8,untertitel=MERK.ut!==0;
function merke(k,v){MERK[k]=v;try{root.localStorage.setItem('at3.menue',JSON.stringify(MERK))}catch(e){}}
function schwach(){var n=root.navigator,c=n.connection;return n.deviceMemory<=2||!!(c&&c.saveData)}
var still=HM==='still'||HM!=='live'&&(MERK.bild?MERK.bild==='still':schwach()||ruhig);
var M={still:still,live:false,liveMs:0,bereitMs:0,fehler:'',lied:null,grund:still?'gewählt oder schwaches Gerät':'',bilder:0,ms:0,max:0};

// ── Aufbau ──
H.classList.add('hm');
var el=D.createElement('div');el.id='hm';el.setAttribute('role','dialog');el.setAttribute('aria-label','Main menu');
el.innerHTML='<div id="hmBild" aria-hidden="true"><img alt=""></div><div id="hmNacht" aria-hidden="true"></div><div id="hmLogo"><h1>ARENA THEORY</h1><p>Still no exit.</p></div>'+
 '<button class="ecke" id="hmTon" type="button">LISTEN</button><div class="ecke" id="hmGold" aria-label="Your gold"><i></i><span>40</span></div>'+
 '<div id="hmUnten"><div id="hmLied"><small></small><span>...</span><i></i></div><nav id="hmMenu" aria-label="Main menu"><button type="button" class="gross" data-m="neu">NEW GAME</button><button type="button" data-m="load">LOAD</button><button type="button" data-m="opt">OPTIONS</button><button type="button" data-m="cred">CREDITS</button><button type="button" data-m="quit">QUIT</button></nav></div><div id="hmBlatt" hidden></div>';
D.body.insertBefore(el,D.body.firstChild);
var $=function(s){return el.querySelector(s)},poster=$('#hmBild'),img=poster.firstChild,blatt=$('#hmBlatt'),unten=$('#hmUnten'),lied=$('#hmLied'),tonK=$('#hmTon'),goldE=$('#hmGold'),nachtE=$('#hmNacht'),R=null;

// ── Kamera: das Ziel liegt in der Mitte der freien Fläche über dem Menü (Liedzeile mit fester Höhe gerechnet, sonst rückte jede lange Zeile das Bild) ──
function flaeche(m){var w=root.innerWidth,h=root.innerHeight,q=h<=520&&w>h,p=m==='pfahl',r=(p?$('#hmMenu'):blatt).getBoundingClientRect(),oben=p?r.top-8-parseFloat(root.getComputedStyle(lied).minHeight||84):r.top,o=m==='pfahl'&&!q?$('#hmLogo').getBoundingClientRect().bottom:q?44:60;
 return q?{x:0,y:o,w:Math.max(80,r.left),h:h-o-(m==='pfahl'?60:20)}:{x:0,y:o,w:w,h:Math.max(120,(r.height?oben:h*.5)-o)}}
function blick(m){var auf=m==='pfahl'&&unten.hidden;if(auf){unten.hidden=false;el.classList.remove('tief')}var f=flaeche(m);if(auf){unten.hidden=true;el.classList.add('tief')}if(m==='pfahl')PFL=f;return blickAuf(ZIEL[m],f,m==='pfahl')}
function blickAuf(z,f,p){var b=Math.min(f.w,Math.max(390,root.innerHeight*.62))/720,s=Math.min(3,z[2]*b,p?f.h/128:9),w=root.innerWidth,h=root.innerHeight;
 return{x:z[0]-(f.x+f.w/2-w/2)/s,y:z[1]-(f.y+f.h/2-h/2)/s,z:s}}
// HM6b1: Wo soll die Kamera ohne offenes Blatt gerade sein? Am Pfahl oder auf einer Fahrt des Programms. PFL = freie Fläche am Pfahl, neu gemessen bei jeder Größenänderung
var PFL=null,FL=null,LEBEN=null,LEBENDA=false,WEGK=null;
function programmBlick(){var k=LEBENDA&&!U.ruht&&!ruhig?LEBEN.kam(LIEDER[U.nr].id,liedT(),ZIEL.pfahl):null;WEGK=k;return blickAuf(k||ZIEL.pfahl,PFL||(PFL=flaeche('pfahl')),!k)}
function liedT(){return U.pause?-U.pause:U.t}
function lebenHolen(){if(LEBEN||still)return;if(/[?&]hmleben=0(?![0-9])/.test(Q)){LEBENDA=true;return}var s=D.createElement('script');s.src='hauptmenue-leben.js?v='+V;
 s.onload=function(){if(ENDE||LEBEN)return;LEBEN=root.AT3MENUELEBEN;LEBEN.lade().catch(function(e){M.fehler='leben '+(e&&e.message||e)}).then(function(){LEBENDA=true})};s.onerror=function(){LEBENDA=true;M.fehler='hauptmenue-leben.js'};D.head.appendChild(s)}
function posterLage(){var n=root.innerWidth<=600&&root.innerHeight>root.innerWidth?'schmal':'breit',k=blick('pfahl'),w=root.innerWidth,h=root.innerHeight,s,x,y;
 if(R!==RAHMEN[n]){R=RAHMEN[n];img.src=ORDNER+(n==='breit'?'standbild':'standbild-schmal')+'.webp?v='+V}
 s=k.z;x=w/2+(R[0]-k.x)*s;y=h/2+(R[1]-k.y)*s;      // deckt das Bild die Fläche nicht, wird es um das Ziel herum größer gezogen
 var f=Math.max(1,-0+(x>0?(w/2)/(w/2-x):1),y>0?(h/2)/(h/2-y):1,x+R[2]*s<w?(w/2)/(x+R[2]*s-w/2):1,y+R[3]*s<h?(h/2)/(y+R[3]*s-h/2):1);
 x=w/2+(x-w/2)*f;y=h/2+(y-h/2)*f;s*=f;img.style.width=R[2]+'px';img.style.height=R[3]+'px';img.style.transform='translate('+x+'px,'+y+'px) scale('+s+')'}

// ── Feld übernehmen, sobald spiel.js es gestartet hat ──
var ort='pfahl',L4=null,KAM0=null,fahrt=null,zu=false,blasen=null,LIVE=false,bereitT=0,ENDE=false;
function feldDa(){return root.L4&&root.L4.laeuft&&root.L4.start&&D.getElementById('l4Cv')&&root.L4BARDE&&root.L4BARDE.mess.bereit&&root.L4BARDETRIO&&root.L4BARDETRIO.mess.bereit}
function uebernimm(){L4=root.L4;if(ton&&ton.preload==='none')ton.preload='auto';KAM0=L4.kamera();licht();var z=L4.zeige;if(z){blasen=L4.zeige=function(w,s,o){return zu&&s&&!(o&&/^(spucken|meckerer)$/.test(o.hm3))?true:z.call(this,w,s,o)};zu=true;z.call(L4,null)}
 if(still){L4.ruhe(true);return}
 L4.kamera(blick('pfahl'));instrumente(true);lebenHolen()}
// HM6c: Fahrt unter die Erde. Geladen, kurz bevor sie an der Reihe ist; ein langsames Gerät bleibt oben
var UNTEN=null,UNTENLAD=false;
function untenHolen(){if(UNTENLAD||still||ruhig||!LEBEN||!LEBENDA||/[?&]hmunten=0(?![0-9])/.test(Q)||!/^(famous|panis)$/.test(LIEDER[U.nr].id))return;UNTENLAD=true;var s=D.createElement('script');s.src='hauptmenue-unten.js?v='+V;
 s.onload=function(){if(ENDE||!root.AT3MENUEUNTEN)return;UNTEN=root.AT3MENUEUNTEN;UNTEN.lade({L4:function(){return L4},el:el,flaeche:function(){return PFL||(PFL=flaeche('pfahl'))},pfahl:function(){return ZIEL.pfahl},zurueck:function(){fahre('pfahl')},klang:function(n,x,y,st){if(KLANG)KLANG.spiele(n,x,y,st)}}).catch(function(e){M.fehler='unten '+(e&&e.message||e)})};s.onerror=function(){M.fehler='hauptmenue-unten.js'};D.head.appendChild(s)}
function untenTakt(dt){untenHolen();if(!UNTEN)return false;var da=UNTEN.takt(dt,U.ruht?'':LIEDER[U.nr].id,liedT(),!fahrt&&!schlecht&&!(M.abstand>50)&&LEBEN.schnell());if(da){KZ='';WEGK=[0,0,0,'unten']}return da}
function hebe(){if(LIVE||still||ENDE)return;LIVE=M.live=true;M.liveMs=Math.round(jetzt());poster.classList.add('weg');setTimeout(function(){if(LIVE)poster.hidden=true},600);messAb=jetzt()+5000;liveAb=jetzt();schlecht=0;mess=[];if(ort!=='pfahl')fahre(ort)}      // Blatt schon offen: erst jetzt hinfahren
var LADEFRIST=120000,ERHOLUNG=15000,NOCHMAL=2,liveAb=0,stillAb=0,versuche=0;
function laedtNoch(t){return !!(L4&&L4._offen&&L4._offen()>0&&t-liveAb<LADEFRIST)}
function aufStill(grund){if(still)return;stillAb=0;still=M.still=true;M.grund=grund;LIVE=M.live=false;if(UNTEN)UNTEN.zu(false);if(LEBEN)LEBEN.anhalten(true);fahrt=null;poster.hidden=false;poster.classList.remove('weg');posterLage();if(HUND)HUND.weg();if(L4)setTimeout(function(){if(still&&!ENDE)L4.ruhe(true)},600)}
function aufLive(){if(!still)return;still=M.still=false;stillAb=0;M.grund='';mess=[];messAb=1e18;if(L4){L4.ruhe(false);L4.kamera(blick('pfahl'));instrumente(true);bereitT=0;if(LEBEN)LEBEN.anhalten(false);else lebenHolen()}}
function fahre(m){if(UNTEN)UNTEN.zu(true);ort=m;FL=null;if(m!=='pfahl')zu=false;if(LEBEN)LEBEN.blatt(m);if(!L4||still)return;var a=L4.kamera(),b=blick(m);if(m==='pfahl')b=programmBlick();if(ruhig||!LIVE){fahrt=null;L4.kamera(b);return}var weit=Math.hypot(a.x-b.x,a.y-b.y);fahrt={a:a,b:b,t:jetzt(),d:FAHRT*(weit>500?1.35:1),h:Math.min(.45,weit/1400+.08)}}
function kamera(t){if(!fahrt)return;var u=Math.min(1,(t-fahrt.t)/fahrt.d),a=fahrt.a,b=ort==='pfahl'?programmBlick():fahrt.b,w=u*u*u*(u*(u*6-15)+10);L4.kamera({x:a.x+(b.x-a.x)*w,y:a.y+(b.y-a.y)*w,z:a.z*Math.pow(b.z/a.z,w)*(1-fahrt.h*Math.sin(Math.PI*w))});if(u>=1)fahrt=null}

// ── Lieder ── U: Stelle im Programm; der Ton gibt die Zeit vor, sobald er läuft
var U={nr:0,runde:0,t:0,pause:0,warte:0,ruht:false},DAT={},HAT=null,hatNr=-1,alt=-1,an=false,stumm=false,ton=null,ctx=null,regler=null,stau=0,blind=false,gold=40;
function bogen(id,w){return new Promise(function(ok,nein){var im=new root.Image();im.onload=function(){var c=D.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);ok(c)};im.onerror=function(){nein(Error(id+'-'+w+'.webp'))};im.src=ORDNER+id+'-'+w+'.webp?v='+V})}
function hole(nr){var id=LIEDER[nr].id;return DAT[id]||(DAT[id]=root.fetch(ORDNER+id+'.json?v='+V).then(function(r){if(!r.ok)throw Error(id+' '+r.status);return r.json()}).then(function(d){M.lied=M.lied||id;return d}).catch(function(e){delete DAT[id];M.fehler=String(e.message||e);throw e}))}
(function(){var q=(Q.match(/[?&]hmlied=(\w+)/)||[])[1],i;for(i=0;i<LIEDER.length;i++)if(LIEDER[i].id===q){U.nr=i;if(LIEDER[i].hund)U.pause=PAUSE+2}})();
var D0=null;      // Daten des laufenden Lieds
function ladeLied(nr){hole(nr).then(function(d){if(U.nr===nr&&!ENDE)D0=d},function(){setTimeout(function(){if(U.nr===nr&&!ENDE&&!D0)ladeLied(nr)},4000)})}
// Instrumente in die Hand, dann die Bewegungsbilder des Lieds
function figuren(){return{T:root.L4BARDE,G:root.L4BARDETRIO.G,D:root.L4BARDETRIO.D}}
// Jede Haltung zeigt aus den Bewegungsbildern dasselbe Bild (zwischen den Liedern das letzte), sonst fände barde.js seine Reihe nicht
function reihen(){var r=[0,1],o={};['singen','greifen','stehen','stimmen','verbeugen','wischen','schritt','meckern','schlafen','sitzen','spielen','nicken','wecken','angelehnt','sitzend','umgesunken'].forEach(function(k){o[k]=r});return o}
function instrumente(gleich){var nr=U.nr,B=root.L4BARDETRIO,F;if(!L4||still||!B)return;HAT=null;F=figuren();
 var griff=Promise.resolve(B.spielt({T:LIEDER[nr].T,G:'rahmentrommel',D:'floete'})).catch(function(){return false});if(gleich)for(var k in F)F[k].haltung('singen',0);
 Promise.all([hole(nr).then(function(d){return Promise.all(['T','G','D'].map(function(w){return bogen(d.id,w)})).then(function(c){var o={};['T','G','D'].forEach(function(w,i){o[w]=Object.assign({bogen:c[i]},d.fig[w].b,{col:reihen()})});return{d:d,b:o}})}),griff]).then(function(a){if(U.nr!==nr||ENDE||still)return;HAT=a[0];hatNr=nr;alt=-1},function(e){M.fehler=String(e&&e.message||e);if(U.nr===nr&&!ENDE)hatNr=nr})}      // Bild fehlt: Es bleibt bei den gewöhnlichen Haltungen
function stelle(t){if(!HAT||U.ruht)return;var F=figuren(),f=Math.max(0,Math.min(HAT.d.fig.T.folge.length-1,Math.round(t*30))),k,h,g,i;if(f===alt)return;
 for(k in F){h=HAT.b[k];g=HAT.d.fig[k];h.col.singen[0]=g.folge[f];if(F[k].lage().haltung!=='singen')F[k].haltung('singen',0);F[k].haende(h);F[k].mund(+g.mund[Math.min(g.mund.length-1,f)]/9)}
 for(i=0;i<HAT.d.kette.length;i++){g=HAT.d.kette[i];if(g[0]>alt&&g[0]<=f&&f-g[0]<6)root.L4BARDE.schlag(g[1])}alt=f}
// Hund: kommt in der Pause vor seinem Lied, geht in der Pause danach. Fehlt etwas, singen sie ohne ihn
var hundLad=null,HUND=null;
function hundHolen(){if(hundLad||still||!L4)return;hundLad=new Promise(function(ok,no){if(root.L4HUNDELIED)return ok();var s=D.createElement('script');s.src='ludus/hundelied.js?v='+V;s.onload=ok;s.onerror=function(){no(Error('hundelied.js'))};D.head.appendChild(s)}).then(function(){var h=root.L4HUNDELIED;return h&&h.lade().then(function(){if(!ENDE)HUND=h})}).catch(function(e){M.fehler=String(e&&e.message||e)})}
function hund(){var l=LIEDER[U.nr],v=LIEDER[(U.nr+LIEDER.length-1)%LIEDER.length],t=null;if(l.hund)hundHolen();if(!HUND)return;if(!still&&!U.ruht){if(l.hund)t=U.pause?-U.pause:U.t;else if(v.hund&&U.pause&&U.war)t=U.war+PAUSE-U.pause}if(t==null)HUND.weg();else HUND.stelle(t)}
var dunkel=false;function nacht(){var n=!U.ruht&&!!LIEDER[U.nr].nacht&&ort==='pfahl';if(n!==dunkel){dunkel=n;nachtE.classList.toggle('an',n);if(L4&&!still)root.L4BARDE._nacht(n?true:null)}}
// ── Tageszeit ── aus dem zuletzt gespielten Spielstand (Kopf in spielstand.js: tick, 12000 je Tag). TIEF = wie dunkel das Feld schon ist (0 bis 1); so viel weniger dunkelt „Canis Cantor“ zusätzlich ab
var STUNDE=12,TIEF=0,FEST=(Q.match(/[?&]hmzeit=(\d+(?:\.\d+)?)/)||[])[1];
// Farbe je Stunde wie VERLAUF in ludus/nacht.js (hier noch einmal, weil das Standbild vor dem Feld da ist; tests/at3-hm6b2.cjs vergleicht beide)
var TON=[[0,4,8,38,.66],[4.6,4,8,38,.66],[5.6,20,14,48,.5],[6.3,58,26,40,.3],[7.6,90,50,40,0],[17.4,140,56,10,0],[18.6,118,40,16,.2],[19.6,44,14,42,.38],[20.6,14,9,40,.56],[21.4,4,8,38,.66],[24,4,8,38,.66]];
function farbe(h){for(var i=1;i<TON.length;i++)if(h<=TON[i][0]){var a=TON[i-1],b=TON[i],u=(h-a[0])/(b[0]-a[0]);return[1,2,3,4].map(function(k){return a[k]+(b[k]-a[k])*u})}return TON[0].slice(1)}
// Nachts scheint die Laterne am Pfahl im Menü weiter, damit man Gesichter und Hände der drei erkennt
// Dazu die Laternen an den vier Ständen (Lage wie mv11-schein in ludus/nacht.js): Der Laternenmann kommt erst mit dem Weltkern. Alle hängen am Licht der Barden, das immer da ist
var SCHEIN=[[884,1466,104,84,.8,.13],[389,1500,84,66,1,.24],[205,1494,84,66,1,.24],[1088,1486,84,66,1,.24],[1331,1492,84,66,1,.2]].map(function(q){return['bd3-licht','o',q[0],q[1],q[2],q[3],q[4],'255,170,70',q[5]]});
function schein(an){var L=root.L4NACHT&&root.L4NACHT.LICHT;if(L)SCHEIN.forEach(function(q){var i=L.indexOf(q);if(an&&i<0)L.push(q);if(!an&&i>=0)L.splice(i,1)})}
function istNacht(){return STUNDE>=19.6||STUNDE<6.3}
function licht(){var h=STUNDE,G=root.L4GEB,t=farbe(h);TIEF=Math.min(1,t[3]/.66);nachtE.style.setProperty('--n',(1-TIEF*.85).toFixed(2));
 poster.style.setProperty('--licht','rgba('+t.slice(0,3).map(Math.round).join(',')+','+t[3].toFixed(3)+')');poster.classList.toggle('dunkel',t[3]>.004);
 if(!L4||ENDE)return;schein(istNacht());if(G&&G.probe)G.probe(h===12?null:h);if(L4.neuZeichnen)L4.neuZeichnen()}
function zeitAus(k){var z=null,h;(k||[]).forEach(function(q){if(q&&q.tick>=0&&(!ST||q.schema===ST.schema)&&(!z||(q.zeit||0)>(z.zeit||0)))z=q});h=FEST==='0'?12:FEST!=null?FEST%24:z?Math.floor((z.tick%12000)/50)/10:12;if(h!==STUNDE){STUNDE=h;licht()}}
function nachtLage(){var f=flaeche('pfahl');nachtE.style.setProperty('--x',Math.round(f.x+f.w/2)+'px');nachtE.style.setProperty('--y',Math.round(f.y+f.h/2)+'px');nachtE.style.setProperty('--r',Math.round(Math.max(150,f.h*.75))+'px')}
// Ton: ein einziges Element für alle Lieder (das Handy gibt nur das angetippte frei)
var SPS0=/[?&]schnell=0(?![0-9])/.test(Q);      // Spielstart schneller: Das Lied (1,4 MB) lädt erst, wenn das Feld steht oder jemand tippt
function tonNeu(){if(ton)return;ton=new root.Audio();ton.preload=an||L4||SPS0?'auto':'none';ton.src=ORDNER+LIEDER[U.nr].id+'.mp3?v='+V;ton.onerror=function(){blind=true;M.fehler='mp3'}}
function laut(){if(!ton)return;ton.muted=stumm||vol===0;var v=vol*(ort==='pfahl'?1:.6);if(KLANG)KLANG.laut(ENDE||stumm||!an?0:v);if(!regler&&Math.abs(v-.8)>.05&&an){try{ton.volume=v;if(Math.abs(ton.volume-v)>.02)reglerHolen()}catch(e){}}if(regler)regler.gain.value=v;else try{ton.volume=v}catch(e){}}
// Geräusche des Platzes. Der Tonkanal muss beim Antippen selbst entstehen, sonst bleibt er auf dem iPhone stumm
var KLANG=null,KLANGLAD=false;
function kanal(){if(!ctx){var A=root.AudioContext||root.webkitAudioContext;ctx=new A()}if(ctx.state!=='running')ctx.resume();return ctx}
function klangHolen(){if(KLANGLAD||/[?&]hmklang=0(?![0-9])/.test(Q))return;try{kanal()}catch(e){return}KLANGLAD=true;var s=D.createElement('script');s.src='hauptmenue-klang.js?v='+V;
 s.onload=function(){if(ENDE||!root.AT3MENUEKLANG)return;KLANG=root.AT3MENUEKLANG;laut();KLANG.start(ctx).catch(function(e){M.fehler='klang '+(e&&e.message||e)})};s.onerror=function(){M.fehler='hauptmenue-klang.js'};D.head.appendChild(s)}
// Bildmitte über dem Menü, danach richten sich Lautstärke und Seite
function ohr(){if(!L4||!LIVE||still)return null;var u=UNTEN&&UNTEN.ohr();if(u&&u.K)return u.K;var k=L4.kamera(),w=k.cw||root.innerWidth,h=k.ch||root.innerHeight,f=ort==='pfahl'?PFL||(PFL=flaeche('pfahl')):FL||(FL=flaeche(ort));return{x:k.x+(f.x+f.w/2-w/2)/k.z,y:k.y+(f.y+f.h/2-h/2)/k.z,z:k.z,w:w,h:h}}
function klang(dt){if(KLANG)KLANG.takt(dt,{id:LIEDER[U.nr].id,t:U.t,pause:U.pause>0,ruht:U.ruht,ort:ort,nacht:dunkel||istNacht(),leben:LIVE&&LEBENDA?LEBEN:null,K:ohr(),unten:UNTEN&&UNTEN.ohr(),gleich:!!UNTEN&&LIEDER[U.nr].id===UNTEN.FAHRT.lied&&liedT()<UNTEN.FAHRT.da})}
function reglerHolen(){if(regler||!an)return;try{kanal();var q=ctx.createMediaElementSource(ton);regler=ctx.createGain();q.connect(regler);regler.connect(ctx.destination);ctx.resume();ton.volume=1}catch(e){}}      // iPhones lassen volume nicht zu
function anspielen(ab){tonNeu();blind=false;stau=0;var p=ton.play();var hin=function(){if(ab>.05)try{ton.currentTime=ab}catch(e){}};if(ton.readyState>0)hin();else ton.addEventListener('loadedmetadata',hin,{once:true});if(ctx)ctx.resume();
 if(p&&p.catch)p.catch(function(){if(an&&ton&&ton.paused){an=false;tonText()}})}
function einschalten(){if(ENDE)return;if(U.ruht)wecken();an=true;stumm=false;klangHolen();laut();if(!U.pause)anspielen(U.t);else{tonNeu();ton.muted=true;var p=ton.play();if(p&&p.then)p.then(function(){if(U.pause)ton.pause();laut()},function(){})}tonText()}
function tonText(){tonK.textContent=U.ruht?'ENCORE':!an?'LISTEN':stumm?'MUTED':'SOUND';tonK.setAttribute('aria-pressed',an&&!stumm?'true':'false')}
function liedAus(){U.war=D0&&LIEDER[U.nr].hund?D0.len:0;U.pause=PAUSE;U.t=0;if(ton)ton.pause();gold=Math.max(0,gold-1-Math.floor(Math.random()*3));goldE.querySelector('span').textContent=gold;goldE.classList.add('weg');setTimeout(function(){goldE.classList.remove('weg')},900);
 U.nr=(U.nr+1)%LIEDER.length;D0=null;if(!U.nr&&++U.runde>=RUNDEN){ausruhen();return}
 ladeLied(U.nr);if(ton){ton.src=ORDNER+LIEDER[U.nr].id+'.mp3?v='+V;ton.load()}
 if(L4&&!still){var F=figuren();F.T.haltung('stehen',0);F.G.haltung('sitzen',0);F.D.haltung('sitzen',0);HAT=null;setTimeout(function(){if(!ENDE&&!U.ruht)instrumente(false)},1200)}}
function ausruhen(){U.ruht=true;U.pause=0;if(ton)ton.pause();if(L4&&!still)bandZurueck();tonText()}
function wecken(){U.ruht=false;U.runde=0;U.nr=0;U.t=0;U.pause=0;ladeLied(0);if(ton){ton.src=ORDNER+LIEDER[0].id+'.mp3?v='+V;ton.load()}instrumente(true);tonText()}
function bandZurueck(){HAT=null;var F=figuren();for(var k in F){F[k].mund(0)}F.T.haltung('stehen',0);F.G.haltung('sitzen',0);F.D.haltung('sitzen',0);var l=root.L4BARDEHAENDE?root.L4BARDEHAENDE.lage():{};for(k in F)if(!l[k])F[k].haende(null);root.L4BARDETRIO.spielt()}      // wer ein Instrument vom Tuch hat, legt es sichtbar zurück, dann kommt sein eigener Bogen von selbst
function uhr(dt){if(U.ruht)return;if(U.pause>0){U.pause-=dt;if(U.pause>0)return;U.warte+=dt;if(!D0||!still&&L4&&hatNr!==U.nr&&U.warte<6){U.pause=.001;return}U.pause=U.warte=U.t=0;if(an)anspielen(0);return}
 if(!D0)return;
 if(an&&ton&&!blind){var c=ton.currentTime;if(ton.ended){U.t=D0.len}else if(ton.paused||ton.readyState<3||ton.seeking){stau+=dt;if(stau>4)blind=true;return}else{stau=0;U.t+=dt;var d=c-U.t;U.t=Math.abs(d)>.08?c:U.t+d*.1}}
 else{U.t+=dt;if(blind&&an&&ton&&!ton.paused&&ton.readyState>=3){blind=false;stau=0;try{ton.currentTime=U.t}catch(e){}}}
 if(U.t>=D0.len)liedAus()}

// ── Untertitel ──
var letzt='';
function zeile(){var z=null,n,x,u='';if(U.ruht){n='The band is resting';x='So is the budget.'}else if(U.pause||!D0){n=U.pause?'No music':'The Skeleton Crew';x=U.pause?'Business as usual.':'...'}
 else{if(untertitel)for(var i=0;i<D0.ly.length;i++){var y=D0.ly[i];if(U.t>=y[0]-.05&&U.t<y[1]+.2)z=y}n=z?(z[2].length===3?'All three':z[2].split('').map(function(k){return NAME[k]}).join(', ')):'Now suffering: '+LIEDER[U.nr].titel;x=z?z[3]:'...';u=z&&z[4]||''}
 if(n+x!==letzt){letzt=n+x;lied.children[0].textContent=n;lied.children[1].textContent=x;lied.children[2].textContent=u}}

// Kamera des Programms; steht sie, wird sie nicht angefasst (sonst malte das Feld jedes Bild neu)
var KZ='';function folge(){var b=programmBlick(),k=b.x.toFixed(2)+b.y.toFixed(2)+b.z.toFixed(4);if(k!==KZ){KZ=k;L4.kamera(b)}var n=!WEGK||WEGK[2]>3.9;if(n!==zu){zu=n;if(zu&&blasen)blasen.call(L4,null)}}
// ── Takt ── höchstens 30 je Sekunde; misst, ob das Gerät mitkommt
var raf=0,vorT=0,rT=0,mess=[],messAb=1e18,schlecht=0;
function takt(ts){raf=0;if(ENDE)return;raf=root.requestAnimationFrame(takt);var t=jetzt();if(rT&&LIVE&&t>messAb)mess.push(t-rT);rT=t;if(fahrt)kamera(t);if(t-vorT<31)return;var dt=Math.min(.25,(t-vorT)/1000);vorT=t;
 if(!L4&&feldDa())uebernimm();
 if(L4&&!LIVE&&!still){if(!bereitT)bereitT=t;if(LEBENDA&&hatNr===U.nr&&t-bereitT>400&&(L4._offenSicht?!L4._offenSicht():!L4._offen())||t-bereitT>9000)hebe()}
 uhr(dt);if(LIVE&&LEBEN){LEBEN.takt(dt,LIEDER[U.nr].id,liedT(),U.ruht);if(ort==='pfahl'&&!untenTakt(dt)&&!fahrt)folge()}if(!still&&L4&&!U.pause)stelle(U.t);if(L4)hund();nacht();zeile();klang(dt);
 if(still&&stillAb&&t-stillAb>ERHOLUNG&&ort==='pfahl'){versuche++;aufLive()}
 if(mess.length&&t-messAb>5000){var a=mess.slice().sort(function(x,y){return x-y}),m=a[a.length>>1];M.abstand=m;mess=[];messAb=t;schlecht=m>70&&!laedtNoch(t)?schlecht+1:0;/* Vorzeichnen läuft noch: kein Urteil über das Gerät */if(schlecht>1&&LEBEN&&LEBEN.sparen())schlecht=0;else if(schlecht>1&&!HM&&!MERK.bild){aufStill('zu langsam: '+Math.round(m)+' ms je Bild');if(versuche<NOCHMAL)stillAb=t}}
 t=jetzt()-t;M.bilder++;M.ms+=(t-M.ms)/Math.min(M.bilder,200);if(t>M.max)M.max=t}
function los(){if(!raf&&!ENDE&&!D.hidden){vorT=jetzt();rT=0;raf=root.requestAnimationFrame(takt)}}

// ── Menüblätter ──
var ST=null,frage=null,wahl=0,wunsch=null,laedt=0,nein=0,esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})};
var X='<button id="hmZu" type="button" aria-label="Back to the main menu">X</button>',PRIV='<p><a href="../datenschutz.html#en" target="_blank" rel="noopener">Privacy</a> <span class="rot">(yours, not theirs)</span></p>';
function tag(k){return Math.floor((k.tick||0)/12000)+1}
function wann(ms){try{return new Date(ms).toLocaleString('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}catch(e){return''}}
function meld(n){return ST&&ST.meldung[n]?'<br><small class="rot">'+esc(ST.meldung[n])+'</small>':''}
function erster(){for(var i=0;i<3;i++)if(!ST.koepfe[i]&&!ST.belegt[i+1])return i+1;return 0}
var SEITE={
 neu:function(){var h=X+'<h2>Choose your cell</h2>';if(!ST||!ST.bereit&&!ST.ohne)return h+'<p>The clerk is still looking for the key.</p>';
  if(ST.ohne)return h+'<p class="rot">This browser keeps no records. Whatever you achieve here dies with the tab.</p><div class="w"><button type="button" class="tat" data-x="0">SIGN ANYWAY</button></div>'+(ST.meldung[0]?'<p class="rot">'+esc(ST.meldung[0])+'</p>':'');
  if(!wahl)wahl=erster();h+='<div class="w">'+[1,2,3].map(function(n){var k=ST.koepfe[n-1],b=ST.belegt[n];return'<button type="button" data-s="'+n+'" aria-pressed="'+(n===wahl)+'"'+(b?' disabled':'')+'>Cell '+ROEM[n-1]+(k?', taken by '+esc(k.name||'someone'):', empty')+'<br><small class="rot">'+(b?'Still screaming in another tab.':k?'Day '+tag(k)+'. He will have to go.':'The last one left his teeth.')+'</small>'+meld(n)+'</button>'}).join('');
  if(wahl&&frage===wahl)h+='<div class="frage"><p>Bury '+esc(ST.koepfe[wahl-1].name||'this ludus')+' for good? Nobody gets dug up again.</p><button type="button" data-x="'+wahl+'">Bury it</button><button type="button" data-n="1">Not yet</button></div>';
  else h+='<button type="button" class="tat" data-x="'+wahl+'"'+(wahl&&!laedt?'':' disabled')+'>'+(laedt?'DRAGGING YOU IN ...':'SIGN HERE')+'</button>';
  return h+'</div><p class="rot" aria-live="polite">'+(wahl?'You were sold for forty silver. The mule cost more.':'All three cells are taken. Pick who goes.')+'</p>'},
 load:function(){var h=X+'<h2>Pick a head</h2>';if(!ST||!ST.bereit&&!ST.ohne)return h+'<p>Calvus is still counting them.</p>';if(ST.ohne)return h+'<p class="rot">This browser keeps no records. The line is empty and will stay so.</p>';
  if(!ST.koepfe.some(Boolean))return h+'<p>No head of yours up there. Nobody has failed here yet. Be the first.</p><div class="w"><button type="button" data-geh="neu">New game</button></div>';
  return h+'<p>Every save hangs on the line.</p><div class="w">'+[1,2,3].map(function(n){var k=ST.koepfe[n-1];if(!k)return'';var fremd=k.schema!==ST.schema,b=ST.belegt[n];
   return'<div class="kopf1"><button type="button" class="los" data-k="'+n+'"'+(fremd||b||laedt?' disabled':'')+'><span class="hk k'+n+'"></span><span>'+esc(k.name||'Your ludus')+', day '+tag(k)+'<br><small class="rot">'+(laedt===n?'Sewing him back on ...':b?'Still screaming in another tab.':fremd?(k.schema>ST.schema?'From a newer version. He knows too much.':'From an older world. It is gone.'):'Last seen alive '+esc(wann(k.zeit))+'.')+'</small>'+meld(n)+'</span></button><button type="button" class="ab" data-ab="'+n+'" aria-label="Delete '+esc(k.name||'save')+'"'+(b||laedt?' disabled':'')+'>BURY</button>'+
    (frage===n?'<div class="frage"><p>Bury '+esc(k.name||'this save')+' for good?</p><button type="button" data-ja="'+n+'">Bury it</button><button type="button" data-n="1">Keep it</button></div>':'')+'</div>'}).join('')+'</div>'},
 opt:function(){var st=D.getElementById('stimmeKnopf'),s=!!st&&st.getAttribute('aria-pressed')==='true',voll=H.requestFullscreen||H.webkitRequestFullscreen,iv=!!(D.fullscreenElement||D.webkitFullscreenElement),z=function(n,id,a,w){return'<div class="z">'+n+'<button type="button" class="schalt" data-o="'+id+'" aria-pressed="'+!!a+'">'+w+'</button></div>'};
  return X+'<h2>Everything is negotiable</h2><label class="z" for="hmVol">Song volume<input id="hmVol" type="range" min="0" max="100" value="'+Math.round(vol*100)+'"></label><p id="hmAnt" class="rot" aria-live="polite">Offer me a number.</p>'+z('Subtitles','ut',untertitel,untertitel?'ON':'OFF')+z('Narrator’s voice','st',s,s?'ON':'OFF')+z('Moving picture','bild',!still,still?'STILL':'LIVE')+
   (voll&&(D.fullscreenEnabled||D.webkitFullscreenEnabled)?z('Full screen','voll',iv,iv?'ON':'OFF'):'')+z('Mercy','gn',false,'SOLD OUT')+PRIV},
 cred:function(){return X+'<h2>Those responsible</h2><p>Game design: <span class="rot">fled</span></p><p>Balancing: <span class="rot">fell over</span></p><p>Catering: <span class="rot">the lion</span></p><p>Stunts: <span class="rot">all of them, once</span></p><p>Testing: <span class="rot">you, right now</span></p><p>No gladiators were asked during the making of this game.</p>'+PRIV},
 quit:function(){return X+'<h2>Leave?</h2><p>Away. Away. Regret.</p><div class="w"><button type="button" data-q="0">Yes</button><button type="button" data-q="1">Yes, please</button></div><p id="hmAnt" class="rot" aria-live="polite"></p>'}};
function male(){if(ort==='pfahl')return;var a=D.activeElement,s=a&&blatt.contains(a)?a.id?'#'+a.id:['s','k','o','ab'].map(function(q){return a.dataset[q]!=null?'[data-'+q+'="'+a.dataset[q]+'"]':''}).join(''):'',r=blatt.scrollTop;blatt.innerHTML=SEITE[ort]();blatt.scrollTop=r;if(s){a=blatt.querySelector(s);if(a)a.focus({preventScroll:true})}}
function auf(m){frage=null;wahl=0;ort=m;el.classList.add('tief');blatt.hidden=false;unten.hidden=true;male();blatt.scrollTop=0;fahre(m);laut();$('#hmZu').focus({preventScroll:true})}
function schliessen(){if(ort==='pfahl'||laedt)return;var m=ort;ort='pfahl';frage=null;el.classList.remove('tief');blatt.hidden=true;unten.hidden=false;fahre('pfahl');laut();$('[data-m='+m+']').focus({preventScroll:true})}
// Den vorhandenen Knopf im Startbild antippen (spielstand.js), noch im selben Antippen, damit der Ton freigegeben bleibt
function drueck(s){var b=ST&&ST.el.querySelector(s);if(b)b.click();return!!b}
function unterschreiben(n){if(!ST.ohne&&!n)return;if(!ST.fest){weiche();if(ST.ohne)return;drueck('[data-neu="'+n+'"]');return}      // ?seedwahl=1: die alte Eingabe übernimmt
 if(ST.ohne){laedt=4;drueck('[data-ohne]');male();return}
 if(ST.koepfe[n-1]&&frage!==n){frage=n;male();return}frage=null;laedt=n;var voll=!!ST.koepfe[n-1];drueck('[data-neu="'+n+'"]');if(voll)drueck('[data-ja="'+n+'"]');male()}
blatt.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||b.disabled)return;var d=b.dataset,a=blatt.querySelector('#hmAnt');
 if(b.id==='hmZu')schliessen();
 else if(d.s){wahl=+d.s;frage=null;male()}
 else if(d.x!=null)unterschreiben(+d.x);
 else if(d.geh)auf(d.geh);
 else if(d.n){frage=null;male()}
 else if(d.k){laedt=+d.k;frage=null;if(!drueck('[data-weiter="'+d.k+'"]'))laedt=0;male()}
 else if(d.ab){frage=+d.ab;male()}
 else if(d.ja){frage=null;if(drueck('[data-loesch="'+d.ja+'"]'))drueck('[data-ja="'+d.ja+'"]');male()}
 else if(d.o==='ut'){untertitel=!untertitel;merke('ut',untertitel?1:0);male()}
 else if(d.o==='st'){var k=D.getElementById('stimmeKnopf');if(k){k.click();setTimeout(male,60);var i=0,w=setInterval(function(){if(ort!=='opt'||ENDE||++i>40)return clearInterval(w);male()},400)}}
 else if(d.o==='bild'){merke('bild',still?'live':'still');if(still)aufLive();else aufStill('gewählt');male()}
 else if(d.o==='voll'){try{var p=D.fullscreenElement||D.webkitFullscreenElement?(D.exitFullscreen||D.webkitExitFullscreen).call(D):(H.requestFullscreen||H.webkitRequestFullscreen).call(H,{navigationUI:'hide'});if(p&&p.then)p.then(male,function(){})}catch(x){}}
 else if(d.o==='gn')a.textContent='Mercy? Last one went on Tuesday.';
 else if(d.q)a.textContent=['The gate considered it. No.','Manners noted. Still no.','All three signs lead back here.','You could close the tab. They would only find you.'][nein++%4]});
blatt.addEventListener('input',function(e){if(e.target.id!=='hmVol')return;vol=e.target.value/100;laut();blatt.querySelector('#hmAnt').textContent=vol===0?'Silence? That costs extra.':'Hmm.'});
blatt.addEventListener('change',function(e){if(e.target.id!=='hmVol')return;merke('vol',vol);if(vol>.05)blatt.querySelector('#hmAnt').textContent=Math.round(vol*100)+'? Robbery. Fine.'});
$('#hmMenu').addEventListener('click',function(e){var b=e.target.closest('button');if(b)auf(b.dataset.m)});
tonK.addEventListener('click',function(){if(!an||U.ruht)return einschalten();stumm=!stumm;laut();tonText()});
el.addEventListener('click',function(e){if(!an&&!U.ruht&&!ENDE&&!tonK.contains(e.target)&&!laedt)einschalten()});      // jedes erste Antippen gibt den Ton frei
function taste(e){if(e.key==='Escape')schliessen()}
function groesse(){if(ENDE)return;PFL=FL=null;KZ='';posterLage();if(ort==='pfahl')nachtLage();if(L4&&!still){fahrt=null;if(UNTEN&&UNTEN._.stand())UNTEN.groesse();else L4.kamera(blick(ort))}}
function sicht(){if(D.hidden){if(raf){root.cancelAnimationFrame(raf);raf=0}if(ton&&!ton.paused)ton.pause();if(ctx)ctx.suspend()}else{los();if(ctx)ctx.resume();mess=[];messAb=Math.max(messAb,jetzt()+3000);if(an&&!U.pause&&!U.ruht&&D0)anspielen(U.t)}}
D.addEventListener('keydown',taste);root.addEventListener('resize',groesse);D.addEventListener('visibilitychange',sicht);

// ── Von spielstand.js ──
function stand(s){ST=s;if(s.bereit||s.ohne)zeitAus(s.koepfe);if(laedt&&s.bereit&&(s.meldung[laedt]||s.belegt[laedt]))laedt=0;if(laedt===4&&s.meldung[0])laedt=0;if(M.bereitMs===0&&(s.bereit||s.ohne))M.bereitMs=Math.round(jetzt());male()}
function weiche(){ende();H.classList.remove('hm')}
// Ein Spielstand ist gewählt: alles zurückgeben, dann verschwinden
function ende(){if(ENDE)return;ENDE=true;if(KLANG)KLANG.ende();KLANG=null;if(UNTEN)UNTEN.ende();if(LEBEN)LEBEN.ende();if(HUND)HUND.weg();HUND=null;if(L4)root.L4BARDE._nacht(null);if(raf)root.cancelAnimationFrame(raf);D.removeEventListener('keydown',taste);root.removeEventListener('resize',groesse);D.removeEventListener('visibilitychange',sicht);
 if(ton){var v=regler?regler.gain.value:ton.volume,i=0,w=setInterval(function(){i++;try{if(regler)regler.gain.value=v*(1-i/10);else ton.volume=Math.max(0,v*(1-i/10))}catch(e){}if(i>=10){clearInterval(w);ton.pause();ton.removeAttribute('src');ton.load();ton=null;if(ctx&&ctx.close)ctx.close();ctx=null}},50)}
 zu=false;if(L4){schein(false);if(root.L4GEB&&L4GEB.probe)L4GEB.probe(null);if(root.L4BARDETRIO&&!still)bandZurueck();if(still)L4.ruhe(false);L4.kamera(KAM0);L4.zeige&&L4.zeige(null)}
 DAT={};HAT=null;D0=null;H.classList.remove('hm');el.classList.add('fort');setTimeout(function(){el.remove()},ruhig?0:380)}
root.AT3HAUPTMENUE={stand:stand,ende:ende,mess:M,_:{U:U,blick:blick,ort:function(){return ort},auf:auf,zu:schliessen,still:function(){return still},hund:function(){return HUND},leben:function(){return LEBEN},weg:function(){return WEGK},unten:function(){return UNTEN},an:function(){return an},ton:function(){return ton},hat:function(){return HAT},klang:function(){return KLANG},kanal:function(){return ctx},stunde:function(){return STUNDE},farbe:farbe,spring:function(nr,t){U.nr=nr;U.t=t||0;U.pause=0;D0=null;hatNr=-1;ladeLied(nr);if(ton){ton.src=ORDNER+LIEDER[nr].id+'.mp3?v='+V;if(an)anspielen(U.t)}instrumente(true)},aufStill:aufStill}};
if(FEST)zeitAus();posterLage();nachtLage();ladeLied(U.nr);tonNeu();tonText();zeile();los();if(D.fonts&&D.fonts.ready)D.fonts.ready.then(groesse);
})(self);
