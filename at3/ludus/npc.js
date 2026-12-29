// WAS DIE DATEI TUT: Spielfeld 4.0 (SPIELFELD_FAHRPLAN.md, Schritt SF6): NPCs an ihren Plätzen, alle als echte 1.0-Figuren (Regel 22).
// · Sklavenhändler (wie trader.js): führt die Kandidaten des Tages (AT3 gladiatoren.js, window.AT3SPIEL.glad) angekettet durch das Tor zur Welt auf das Podest,
//   steht unten links daneben (L4WEST.haendler), geht auf und ab, preist an (Sprüche englisch aus sprache/handel-en.json, Begrüßen/Schimpfen hier übertragen).
//   Gekaufte gehen vom Podest zur Kaserne, ausverkauft oder neuer Tag: Händler (mit den Übrigen) geht durchs Tor. Antippen: Kandidatenkarte mit Kauf über den
//   vorhandenen Befehl glaKauf (100 Gold, Regeln unverändert), Werte erst nach dem Kauf wie 1.0.
// · Hühnerfrau (NF1: Originalfigur und Handwagen aus 1.0, HS.art.seller/HS.art.cart aus hs-art.js) zieht ihre drei Hahnkäfige auf einer Runde Marktstand → Tor → Hofplatz (Lage nur aus der Uhr, nichts gespeichert);
//   HU6a (HUEHNER_FAHRPLAN.md): In den Käfigen sitzen die echten drei Hähne des Tages aus dem Weltkern, Verkauftes fehlt; Antippen öffnet den Markt (hahn/markt.js). ?hu6=0: Kärtchen ohne Kauf wie vorher.
// · Orontes Pfeilkopf im Bogner-Laden (bogner.js-Aussehen), schießt ab und zu auf die Scheibe neben dem Laden; Medicus an seiner Tür; Totengräber vor der Halle der Toten.
// Figuren: im Spiel zeichnet der Kampfkern die volle 1.0-Figur (KA.knah, figurbild.js nahKarte: Gehen 8, Stehen, Umschauen, beim Totengräber Arbeiten) mit einer
//   eigenen Palette aus 244 Farben (Palette A plus Farbwürfel, fast volle Farben); hier wird daraus einmal ein Bildstreifen (nur Blick nach rechts, links gespiegelt).
//   Kandidaten mit ihrem echten Aussehen (glaDaten), NPCs nach 1.0-Vorbild (Gladiator als Vorlage, Aussehen ersetzt, ohne Ausrüstung). Werkzeuge setzen die Bilder
//   über L4NPC.quelle(). Bis ein Bild da ist: nur Schatten (Ersatzbild statt Lücke).
// Leistung (Regeln 5, 13): je Figur ein drawImage aus dem Streifen (dazu Schatten, beim Marsch Kettenglieder als kleines Bild), keine Objekte je Bild, Lagen auf ganze
//   Weltpunkte gerundet, Rechnung je Bild nur Wegstücke; Sprechblase als einmal gemaltes Bild (L4.leben 'oben'). Verborgene Seite = Stillstand (L4.laeuft).
// · NF2 (Thomas 15.12.2026): Orontes sieht aus wie in 1.0 (bogner.js drawOro): seine eigenen 1.0-Werte statt eines fremden Gladiators als Vorlage, Köcher, Brustgurt,
//   Kette aus Pfeilspitzen und Pfeil durch den Kopf einmal in den Bildstreifen gemalt; nach links das eigene linke 1.0-Bild (Zeile 1) statt der Spiegelung.
// · NF3 (Thomas 15.12.2026): Am Medicus stehen und gehen Doktor Hippolytus Hirnhammer und Schwester Valeria aus 1.0 statt des erfundenen „The Medicus“. Gezeichnet von
//   ihren Originalzeichnern (dist/doktor.js drawDocSmall, drawNurseSmall), einmal vorab in medicus-leute.png (tools/nf3-leute.cjs); doktor.js wird im Spiel nicht geladen.
//   Antippen zeigt Name und Spruch in der vorhandenen Medicus-Karte (tippen.js) mit ihrem Knopf zur Heilung; Heilung und Preise unverändert.
// · NF5 (Thomas 15.12.2026, SPIELFELD2_FAHRPLAN.md): der Lanista aus 1.0 schlendert zwischen Ludus-Haus, Hofplatz und Trainingskeller, bleibt stehen, schaut dem nächsten Gladiator zu und
//   kommentiert. Figur aus den 1.0-Funktionen randomOwner und ownerFigure (kampfkern.js KK.lanista), Würfe nur aus dem Welt-Seed: gleiche Welt = gleicher Lanista, nichts gespeichert.
// · NF4 (Thomas, SPIELFELD2_FAHRPLAN.md): Gaius ist der Sklavenhändler aus 1.0 (roter Turban mit Goldband, Peitsche, Tunika), gezeichnet von M.trader.figure und renderLudusActors
//   (kampfkern.js KK.haendler), Gesten und Dauer nach trader.js: rufen, schimpfen, zeigen, Münzen zählen, Peitsche. Alter Gaius: ?nf4=0. Werkzeug: tools/nf4-haendler.cjs.
// Notausschalter: ?sf6=0, nur Orontes wie vorher: ?nf2=0, alter Medicus: ?nf3=0, ohne Lanista: ?nf5=0, Hühnerfrau und Wagen wie vor NF1: ?nf1=0. Werkzeuge: tools/sf6-npc.cjs, tools/nf1-huhn.cjs, tools/nf2-orontes.cjs, tools/nf3-doktor.cjs, tools/nf5-lanista.cjs.
(function(root){
'use strict';
function pk7(u){var F=self.AT3FELDFIGUR;return F?F.pfad(u):u}/* PK7a (feldfigur.js): neue Köpfe und Körper */
var L4=root.L4;if(!L4)return;
var LOC=root.location&&root.location.search||'';if(/[?&]sf6=0\b/.test(LOC))return;
var NF1=!/[?&]nf1=0\b/.test(LOC),NF2=!/[?&]nf2=0\b/.test(LOC),NF3=!/[?&]nf3=0\b/.test(LOC),NF5=!/[?&]nf5=0\b/.test(LOC),NF4=!/[?&]nf4=0\b/.test(LOC);
var MASS=L4.MASS,W4=root.L4WEST||{},D=root.document,TAU=Math.PI*2;
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'',V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var jetzt=function(){return root.performance?root.performance.now():Date.now()};
function leinwand(w,h){var c=D.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c}
function zufall(s){s=s>>>0||1;return function(){s=(s+0x6D2B79F5)>>>0;var t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
var R=zufall(0x5F6),wahl=function(a){return a[(R()*a.length)|0]},spanne=function(a,b){return a+R()*(b-a)};

// ── Texte (englisch; SF8 zieht sie nach sprache/ludus-en.json) ──
var TX={
 haendler:{name:'Gaius the Trader',
  hello:['AH! My favourite customer! Five fresh ones, as promised!','Here I am again! Did you miss me? Your purse certainly didn’t!','New day, new goods! Yesterday’s? Don’t ask.','Make way! Quality coming through!','Five new ones! Better than yesterday’s. Well. Different.'],
  scold:['MOVE IT! Stand up straight! We have customers!','Belly in, chest out! Whoever slouches sleeps with the donkey tonight!','Smile! You’re supposed to look like winners, not like my breakfast!','Whoever falls over pays me back for the trip!'],
  pitch:['FIVE FRESH ONES! And this time four of them can even walk!','A hundred gold! Elsewhere that won’t even buy you a decent donkey!','Look at those shoulders! Born for the sand!'],
  sold:['Sold! Chain off! Run, boy, before he changes his mind!'],empty:['Sold out! I love this ludus! Until tomorrow, my friend!'],broke:['No gold? Then stop looking so hungry at my goods!'],
  bye:['Fine. Tomorrow, then. They won’t get any younger.','Pah! I have three other lanistas lined up. Almost.']},
 huhn:{name:'Chicken Woman',sub:'Fresh Roosters. Fresher Gossip.',
  hello:['FRESH ROOSTERS! PROUD FIGHTERS!','WELL, ONE-ARM? BACK AGAIN?','ESPECIALLY ANGRY SPECIMENS TODAY!','THE LEFT ONE BEAT UP THE YARD DOG THIS MORNING!'],
  klatsch:['The new one in the barracks cries at night. Not for long, I’d say.','Medicus asked for more sheets. Big ones.','My rooster has more wins than your whole ludus.','Undefeated, that one. So far. Like everyone here.'],
  zu:'The rooster pen isn’t built yet. She’ll keep them for you. Probably.',
  klassen:['Runt','Backyard Rooster','Fighting Cock','Brawler','Bloodcock and Worse'],namen:['Gravel Beak','Old Spur','Featherface','Brother Crow','Scarcomb','Dustbath','Sir Peckalot','Widowmaker','Spurius Maximus','Cluckius the Bold','Tiny Tribune','Pecking Order']},
 orontes:{name:'Orontes Arrowhead',sub:'Bowyer',zeilen:['Point away from face. I learned that the hard way.','Forty years with the bow and only one arrow in my head.','Strings checked. Archers, not so much.','No refunds on misses. Especially the fatal ones.']},
 medicus:{name:'The Medicus',sub:'Healing, sort of',zeilen:['Next! Unless you’re dead. Then the back door.','I wash my hands every week. Whether they need it or not.','Success rate: mixed. Mostly the bad kind.','Bite this. No, the other end.']},
 // NF3: Sprüche nach 1.0 (doktor.js: Vorstellung, SAY, CHOICE_LINES), englisch
 doktor:{name:'Doctor Hippolytus Hirnhammer',sub:'Studied in Alexandria. Thrown out in Alexandria.',zeilen:['PATIENTS! FIVE OF THEM! AND ALL STILL WARM!','Hold still. I’m only knocking to see if anyone’s home.','The skull moves house. Like any tenant.','That goes away. Mostly.',
  'Carthage was a misunderstanding!','Beds or chair? The beds are comfier. The chair is funnier.','Please don’t breathe. It distracts me.','Nurse Valeria! My angel! I gave you a kidney last week!','NEXT!'],
  hammer:['Klonk. The most beautiful sound in the world.','TADAA! A new man! Partially.','The hammer slipped. I’m suing it.']},
 valeria:{name:'Nurse Valeria',sub:'Bandages, soup, letters to the next of kin',zeilen:['Hello, sweethearts. Which of you is in pain?','Rounds! I bring warmth. And soup. And time.','He gave me a kidney last week. It wasn’t his.','I’ll fetch the big bucket.',
  'Fresh sheets. The stains stay, but they’re dry.','Ten days in bed. And no sums.','I do the bandages, the soup and the letters to the bereaved.']},
 graeber:{name:'The Gravedigger',sub:'Hall of the Dead',zeilen:['Two holes ready. I like to stay ahead of demand.','Business is dead good.','Reserved means reserved. Don’t ask for whom.','I measure them when they walk past. Saves time later.']},
 lanista:{name:'The Lanista',sub:'Owner. Formerly owned.',
  ludus:['Home sweet home. Half of them never come back to it.','The roof leaks. So do the tenants.','I bled for my freedom. Now I charge admission.','Rent is due. So are the funerals.'],
  hof:['I gave my right arm for this place. Literally.','Quiet today. Somebody must have died.','I count them every morning. The number only goes one way.','Fresh air, hard work, short retirement.'],
  keller:['They go down as boys. They come up as invoices.','If you hear screaming, that’s the warm-up.','I trained down there. Most of me came back up.','No pain, no profit.'],
  schaut:['Hit him harder! He’s paid for!','Beautiful. Now do it with your eyes open.','That one has heart. I know a buyer.','Watch the face! The face sells tickets!','I did that with one arm. You have two. For now.','Ten gold says he trips. There he goes.'],
  faul:['Talking again? I don’t pay you to talk. I don’t pay you.','Rest is free. So is burial.','Look at them. My retirement plan, with knees.','That one still walks like he has hope. We’ll fix that.','Stop smiling. It lowers your price.']},
 karte:{kandidaten:'Slave Market · day {d}',preis:'{p} gold each · you have {g}',kaufen:'Buy for {p} gold',jahre:'{a} years · {h} cm · {w} kg',von:'from {o}',verdeckt:'What he can really do only shows at the Assessment Center. After you have paid.',weg:'Sold',leer:'Nobody on the block right now. Gaius is on his way.',hahn:'{k} · {p} gold'}};
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(m,k){return o[k]!=null?o[k]:m})}
// Sprüche des Händlers aus AT3 (G9c2, sprache/handel-en.json): pitch, sold, empty, broke; erst beim ersten Bedarf geladen
var HANDEL=null;function handelLaden(){if(HANDEL||!root.fetch)return;HANDEL={};root.fetch(SKRIPT?SKRIPT.replace(/ludus\/[^/]*$/,'sprache/handel-en.json'):'../sprache/handel-en.json').then(function(r){return r.json()}).then(function(j){var h=j&&j.haendler;if(!h)return;
 ['pitch','sold','empty','broke'].forEach(function(k){if(h[k]&&h[k].length)TX.haendler[k]=h[k]});if(h.name)TX.haendler.name=h.name},function(){})}

// ── Vorgezeichnete kleine Bilder (einmal) ──
function SCH(){var c=leinwand(40,10),g=c.getContext('2d');g.fillStyle='rgba(20,16,10,.28)';g.beginPath();g.ellipse(20,5,19,4.5,0,0,TAU);g.fill();return c}
var SCHATTEN=null,GLIED=null,PFEIL=null;
function bilderKlein(){if(SCHATTEN)return;SCHATTEN=SCH();
 GLIED=leinwand(6,6);var g=GLIED.getContext('2d');g.fillStyle='#3d3a36';g.fillRect(0,1,6,4);g.fillStyle='#8f8a80';g.fillRect(1,2,4,2);g.fillStyle='#5d5952';g.fillRect(2,2,2,2);
 PFEIL=leinwand(48,8);g=PFEIL.getContext('2d');g.fillStyle='#6b4a2c';g.fillRect(4,3,38,2);g.fillStyle='#c9c4b8';g.fillRect(42,2,6,4);g.fillStyle='#e8e0c8';g.fillRect(0,1,6,2);g.fillRect(0,5,6,2);g.fillStyle='#b8473a';g.fillRect(2,1,3,6)}

// ── Personen ──
// spec: {id, name, height, weight, age, ap (appearance), arbeit, huhn}; p: Lage x/fy in Weltpunkten, dir 0 rechts / 1 links, pose, phase, lift (über dem Boden, Podest)
var PERS={},LISTE=[];
function person(spec){var p=PERS[spec.id];if(p)return p;p={id:spec.id,spec:spec,bild:null,frage:0,x:0,fy:0,dir:0,pose:'stehen',phase:0,lift:0,an:false,kette:null,fig:null,sagt:null};
 PERS[spec.id]=p;LISTE.push(p);return p}
var BNR=0;      // MF1: Kennung je Bogen für gleich()
function zeige(p,an){if(an===p.an)return;p.an=an;if(!an){L4.entferne('sf6-'+p.id);blase(p,null);p.fig=null;return}
 var bh=(NF1&&p.spec.huhn?86:Math.round(MASS*1.5))+(p.spec.podest?(W4.podest?W4.podest.hoehe:18):0);
 p.fig=L4.figur({id:'sf6-'+p.id,x:Math.round(p.x),y:Math.round(p.fy),fy:Math.round(p.fy),bw:p.spec.bw||Math.round(MASS*(p.spec.kette?.9:.6)),bh:p.spec.bh||bh,male:p.spec.rolle==='lanista'?function(g){maleLan(g,p)}:function(g){if(p.bild&&p.bild.hieb)maleHdl(g,p);else malePerson(g,p)},gleich:function(){var B=p.bild;return p.pose==='gehen'||p.beutel||!B?null:(B.nr||(B.nr=++BNR))+'|'+spalte(p)+'|'+p.dir+'|'+p.lift+'|'+p.fy+(p.kette?'|'+p.kette.x+','+p.kette.y:'')},tippen:function(){tippePerson(p)}})}
function setze(p){if(!p.fig)return;if(p.spec.kette)p.fig.bw=Math.round(MASS*(p.kette?.9:.6));else if(p.bild&&p.bild.hieb){var hb=p.pose==='peitsche';p.fig.bw=hb?78:35;p.fig.tw=hb?17:0;p.fig.kopf=60;p.fig.gesicht=gesichtHdl}p.fig.x=Math.round(p.x);p.fig.fy=p.fig.y=Math.round(p.sortY!=null?p.sortY:p.fy)}
// NF5: Schatten und Figur stecken schon im Streifen (1.0-Zeichner), bis er da ist nur der Schatten
function maleLan(g,p){var x=Math.round(p.x),fy=Math.round(p.fy),B=p.bild;if(!B){g.drawImage(SCHATTEN,x-11,fy-3,22,6);return}
 L4.zelle(g,B.img,spalte(p)*B.fw,B.links&&p.dir?B.fh:0,B.fw,B.fh,x-B.ax/B.sk,fy-B.ay/B.sk,B.fw/B.sk,B.fh/B.sk)}
// NF4: Gaius, Schatten steckt im Bild (1.0-Zeichner). Takt der Gesten wie trader.js (sin(Uhr · 9)), ein Peitschenschlag dauert .95 s; nur dafür ist sein Kasten breit (Schnur), die Antippfläche bleibt
var HIEB=.95,TAKT9={zeigen:TAU/9,schimpfen:TAU/9,muenzen:Math.PI/9};
function spalteHdl(p){var B=p.bild,k=B.col[p.pose],T;if(p.pose==='gehen')return Math.floor(UHR*7/TAU*8)%8;if(p.pose==='peitsche')return Math.min(B.hieb-1,Math.floor((p.t2||0)/HIEB*B.hieb));
 if(!k||p.dir&&k[0]>B.sp)return 8;T=TAKT9[p.pose];return k[0]+(T?Math.floor(UHR/T*k[1])%k[1]:0)}
function maleHdl(g,p){var x=Math.round(p.x),fy=Math.round(p.fy),B=p.bild,c=spalteHdl(p),h=B.fh/B.sk,y=fy-B.ay/B.sk;
 if(p.pose==='peitsche')L4.zelle(g,B.peitsche,c*B.pw,0,B.pw,B.fh,x-B.pax/B.sk,y,B.pw/B.sk,h);
 else L4.zelle(g,B.img,c%B.sp*B.fw,(c<B.sp?p.dir:Math.floor(c/B.sp))*B.fh,B.fw,B.fh,x-B.ax/B.sk,y,B.fw/B.sk,h)}
// Sein Gesicht neben der Tutorialblase (tutorial.js kopfMalen): immer stehend nach rechts, sonst wäre mitten in einer Geste die Hand davor
function gesichtHdl(g){var p=HAENDLER,a=p.pose,d=p.dir;p.pose='stehen';p.dir=0;try{maleHdl(g,p)}finally{p.pose=a;p.dir=d}}
// NF3: Haltungen aus medicus-leute.png im Takt von 1.0 (stehen 2 Bilder je Sekunde, winken sin(t*12), Hammer sin(t*10), Blinzeln alle 4,3 s)
function spalteBlatt(p){var c=p.bild.col,k;if(p.pose==='gehen')return c.gehen[0]+(Math.floor(p.phase/TAU*8)%8+8)%8;if(p.pose==='umschauen')return c.umschauen[0]+Math.min(1,Math.floor(p.t2||0));
 if(p.pose==='hammer'&&c.hammer)return c.hammer[0]+Math.floor(UHR*10/TAU*4)%4;if(p.winkt>UHR)return c.winken[0]+Math.floor(UHR*12/TAU*4)%4;
 if(c.blinzeln&&UHR%4.3<.12)return c.blinzeln[0];k=c.stehen;return k[0]+Math.floor(UHR*2)%k[1]}
function spalte(p){if(p.bild.hieb)return spalteHdl(p);if(p.spec.blatt)return spalteBlatt(p);var B=p.bild,c=B.col,k=c[p.pose]||c.stehen;if(p.pose==='gehen')return k[0]+(Math.floor(p.phase/TAU*8)%8+8)%8;if(p.pose==='arbeiten'||p.pose==='umschauen'||B.orig)return k[0]+Math.min(k[1]-1,Math.floor(p.t2||0)%k[1]);return k[0]}
function malePerson(g,p){var x=Math.round(p.x),fy=Math.round(p.fy),y=fy-Math.round(p.lift);if(p.beutel&&root.L4TOTFANS)root.L4TOTFANS.beutel(g,x,y,p.dir?-1:1,p.beutel);
 var B=p.bild;if(!B||!B.orig&&!B.schatten)g.drawImage(SCHATTEN,x-11,y-3,22,6);      // NF1, NF3: die Originalfiguren bringen ihren Schatten mit
 if(B&&p.spec.blatt==='valeria'&&root.L4VALBILD&&L4VALBILD.malt(g,spalte(p),p.dir?-1:1,x,y))B=null;      // KH6d3: Valeria im neuen Pixelstil
 if(B){var c=spalte(p),w=B.fw/B.sk,h=B.fh/B.sk,ax=B.ax/B.sk,ay=B.ay/B.sk;
  if(p.dir&&B.links)L4.zelle(g,B.img,c*B.fw,(B.y0||0)+B.fh,B.fw,B.fh,x-ax,y-ay,w,h);      // NF2: eigenes linkes Bild
  else if(p.dir){g.scale(-1,1);L4.zelle(g,B.img,c*B.fw,0,B.fw,B.fh,-x-ax,y-ay,w,h);g.scale(-1,1)}else L4.zelle(g,B.img,c*B.fw,B.y0||0,B.fw,B.fh,x-ax,y-ay,w,h)}
 var k=p.kette;if(k){var x0=x+(p.dir?-7:7),y0=y-Math.round(MASS*.45),x1=k.x,y1=k.y,n=Math.max(1,Math.round(Math.hypot(x1-x0,y1-y0)/4));
  for(var i=0;i<=n;i++){var u=i/n,sx=x0+(x1-x0)*u,sy=y0+(y1-y0)*u+Math.sin(u*Math.PI)*5;if(sy>fy+8)sy=fy+8;g.drawImage(GLIED,Math.round(sx)-1.5,Math.round(sy)-1.5,3,3)}}}

// Figurenquelle. Im Spiel: Kampfkern (KA.knah). Werkzeuge: L4NPC.quelle(function(spec,g){ return Promise<bild> }).
var QUELLE=null,LAEUFT=0,SCHLANGE=[];
function brauche(p){if(p.bild||p.frage)return;if(NF1&&p.spec.huhn){p.frage=1;originalHolen();return}p.frage=1;if(p.spec.blatt){ausPng(p);return}SCHLANGE.push(p);weiterHolen()}
// NF3: fertiger Bildstreifen, einmal geladen und entpackt (ein Bild für beide); bis dahin steht wie immer nur der Schatten. Aufbau wie tools/nf3-leute.cjs
var BLATT={fw:48,fh:94,ax:24,ay:86,doktor:{zeile:0,col:{gehen:[0,8],stehen:[8,4],umschauen:[12,2],winken:[14,4],hammer:[18,4]}},valeria:{zeile:2,col:{gehen:[0,8],stehen:[8,4],umschauen:[12,2],winken:[14,4],blinzeln:[18,1]}}},PNG=null;
function ausPng(p){if(!PNG)PNG=new Promise(function(ok,nein){var im=new root.Image();im.onload=function(){var c=leinwand(im.width,im.height);c.getContext('2d').drawImage(im,0,0);ok(c)};im.onerror=function(){PNG=null;nein(new Error('medicus-leute.png'))};
  im.src=pk7(SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')+'medicus-leute.png'+(V?'?v='+V:''))});
 PNG.then(function(c){var b=BLATT[p.spec.blatt];p.bild={img:c,fw:BLATT.fw,fh:BLATT.fh,ax:BLATT.ax,ay:BLATT.ay,y0:b.zeile*BLATT.fh,sk:1,col:b.col,links:true,schatten:true};if(p.an)L4.neuZeichnen()},
  function(e){if((p.versuch=(p.versuch||0)+1)<4)setTimeout(function(){p.frage=0;brauche(p)},3000*p.versuch);else console.warn('NF3 Figur:',e)})}
function weiterHolen(){if(LAEUFT||!SCHLANGE.length)return;var q=QUELLE||spielQuelle();if(!q)return;var p=SCHLANGE.shift();LAEUFT=1;
 Promise.resolve().then(function(){return q(p.spec)}).then(function(b){return b&&NF2&&p.spec.rolle==='orontes'?oroKleid(b):b}).then(function(b){if(b){if(p.spec.huhn)huhnKleid(b);p.bild=b;if(p.an)L4.neuZeichnen()}else p.frage=0},function(e){p.frage=0;if(!weiterHolen.warn){weiterHolen.warn=1;console.warn('SF6 Figur:',e)}})
 .then(function(){LAEUFT=0;setTimeout(weiterHolen,30)})}
function spielQuelle(){var S=root.AT3SPIEL,A=S&&(S.anschluss||S.lf&&S.lf.anschluss);if(!A||!S.kern||!root.AT3_64)return null;var VV=S.lf&&S.lf.V||V;return function(spec){
 if(spec.rolle==='lanista')return A().then(function(KA){var sd=spec.seed;return KA.lanista({seed:sd,wahl:spec.wahl},'',VV).then(function(r){return{img:r.bild,fw:r.fw,fh:r.fh,ax:r.ax,ay:r.ay,sk:r.sk,col:r.col,links:true,seed:sd,owner:r.owner,g:r.g,ms:r.ms}})});
 if(NF4&&spec.rolle==='haendler')return A().then(function(KA){return KA.haendler({person:{name:spec.name,height:spec.height,weight:spec.weight,appearance:spec.ap}},'',VV)}).then(function(r){return{img:r.bild,peitsche:r.peitsche,fw:r.fw,fh:r.fh,ax:r.ax,ay:r.ay,pw:r.pw,pax:r.pax,sk:r.sk,sp:r.sp,hieb:r.hieb,col:r.col,g:r.g,ms:r.ms}},function(e){console.warn('NF4 Gaius: Original nicht zeichenbar, Ersatzfigur:',e);NF4=false;return alt(spec)});
 return alt(spec);
 function alt(spec){return gVon(spec,S).then(function(g){return A().then(function(KA){var w={stufe:4,lasten:false,ohneArbeit:!spec.arbeit,palette:PAL()};
   if(NF2&&spec.rolle==='orontes'){w.palette=oroPal();w.direkt=1;w.gs=[{pid:spec.id,g:g,haltung:0}]}      // NF2: aufrecht wie 1.0 (sonst „gebeugt“ ab 55 Jahren)
   else if(g)w.gs=[{pid:spec.id,g:g}];else{w.btypen=[spec.typ||13];w.bseed=0x4C34}
   return KA.knah(w,'',VV)})}).then(function(r){return ausBlatt(r,NF2&&spec.rolle==='orontes')})}}}
// Palette: 64 Farben aus Palette A plus 6 × 6 × 5 Farbwürfel (244 Farben), damit die Figur fast so bunt bleibt wie in 1.0 (Spielfeld: volle Farben, nicht AT3-64)
var PALC=null;function PAL(){if(PALC)return PALC;var f=(root.AT3_64.PALETTEN.A.farben||[]).slice(0,64),h=function(n){return('0'+n.toString(16)).slice(-2)};
 for(var r=0;r<6;r++)for(var gg=0;gg<6;gg++)for(var b=0;b<5;b++)f.push('#'+h(r*51)+h(gg*51)+h(Math.round(b*63.75)));PALC={name:'L4-244',farben:f};return PALC}
function ausBlatt(r,links){var b=r&&r.blaetter&&r.blaetter[0];if(!b)return null;var pal=(r.palette&&r.palette.farben||PAL().farben).map(function(x){return[parseInt(x.slice(1,3),16),parseInt(x.slice(3,5),16),parseInt(x.slice(5,7),16)]});
 var w=b.w,h=links?b.h:r.fh,c=leinwand(w,h),g=c.getContext('2d'),im=g.createImageData(w,h),d=im.data;
 for(var i=0;i<w*h;i++){var n=b.p64[i];if(n===255||!pal[n])continue;var q=pal[n];d[i*4]=q[0];d[i*4+1]=q[1];d[i*4+2]=q[2];d[i*4+3]=255}
 g.putImageData(im,0,0);var col={};(r.posen||[]).forEach(function(p){col[p.id]=[p.ab,p.n]});
 return{img:c,fw:r.fw,fh:r.fh,ax:r.ax,ay:r.ay,sk:r.stufe===4?1.6:.8,col:col}}
// Aussehen: Kandidaten echt aus dem Weltkern; NPCs wie 1.0 (trader.js figure, bogner.js oroG): ein Gladiator als Vorlage, Name, Maße und Aussehen ersetzt, ohne Ausrüstung
function gVon(spec,S){if(NF2&&spec.rolle==='orontes')return Promise.resolve(oroG());
 var K=S.kern(),G=S.glad;if(!K||!K.glaDaten)return Promise.resolve(null);
 if(spec.i!=null)return K.glaDaten({i:spec.i}).then(function(r){return r&&r.g?r.g:null},function(){return null});
 var lot=G&&G.lot||[],i=lot.findIndex(Boolean),ids=G&&G.per?Object.keys(G.per):[];
 var holen=i>=0?K.glaDaten({i:i}).then(function(r){return r&&r.g}):ids.length?K.glaDaten({figur:[+ids[0]]}).then(function(a){return a&&a[0]&&a[0].g}):Promise.resolve(null);
 return holen.then(function(t){if(!t)return null;var g=JSON.parse(JSON.stringify(t));delete g.enemyGear;delete g.dead;
  Object.assign(g,{id:'l4-'+spec.id,name:spec.name,height:spec.height,weight:spec.weight,age:spec.age,scars:[],fame:0,equipment:{weapon:null,secondary:null,shield:null,armor:{}}});
  g.appearance=Object.assign({},g.appearance||{},spec.ap);return g},function(){return null})}
// ── NF1 Hühnerfrau: Originalfigur aus 1.0 (feste Regel in CLAUDE.md: keine neuen Figuren für bekannte NPCs) ──
// 1.0 zeigt ohne Schalter HS.art.seller aus hs-art.js (seller-pixel2.js kommt dort nur mit ?figures=pixel2). Die drei 1.0-Dateien laufen hier unverändert in einem
// eigenen Fensterersatz (nichts landet in window), gezeichnet wird einmal, ein Bild je Schritt; danach nur noch drawImage. Maßstab 1:1 (L4.MASS = 1.0-Spielfeld).
var OA=null,SK1=2;
function originalArt(){if(OA)return OA;var basis=SKRIPT?SKRIPT.replace(/at3\/ludus\/[^/]*$/,''):'../',w={MG:{s:{},clamp:function(v,a,b){return v<a?a:v>b?b:v}},HS:{}};
 var datei=function(n){return root.fetch(basis+n+'.js'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw Error(n+' '+r.status);return r.text()})},
  lauf=function(n,t){return warte().then(function(){(new Function('window','document',t+'\n//# sourceURL=nf1/'+n+'.js'))(w,D)})},N=['hahn-engine','arena-art','hs-art'];
 OA=Promise.all(N.map(datei)).then(function(T){return N.reduce(function(p,n,i){return p.then(function(){return lauf(n,T[i])})},Promise.resolve())}).then(function(){return w});return OA}
function warte(){return new Promise(function(ok){setTimeout(ok,20)})}
// Bildstreifen: jede Aufgabe malt ein Bild mit dem Original-Zeichner, dazwischen eine Pause
function streifenMalen(L,FW,FH,ax,ay){var c=leinwand(FW*L.length*SK1,FH*SK1),g=c.getContext('2d');g.imageSmoothingEnabled=false;
 return L.reduce(function(p,f,i){return p.then(warte).then(function(){var t0=jetzt();g.save();g.beginPath();g.rect(i*FW*SK1,0,FW*SK1,FH*SK1);g.clip();g.setTransform(SK1,0,0,SK1,(i*FW+ax)*SK1,ay*SK1);f(g);g.restore();NFM.push(jetzt()-t0)})},Promise.resolve())
  .then(function(){return{img:c,fw:FW*SK1,fh:FH*SK1,sk:SK1,ax:ax*SK1,ay:ay*SK1,orig:1}})}
var NFM=[],NFV=[],HTAG=null;      // Malzeiten (Bilder, Vorbereitung der Hähne) für das Werkzeug
function originalHolen(){originalArt().then(function(w){var A=w.HS.art,L=[],k,S=function(o){L.push(function(g){o.x=0;o.y=0;o.dir=1;A.seller(g,o)})};
  for(k=0;k<8;k++)S({pose:'pull',phase:k/8*TAU,t:k*.0873,mouth:'shout'});
  for(k=0;k<4;k++)S({pose:'hips',t:k*.5+.3,mouth:'grin'});
  for(k=0;k<4;k++)S({pose:'sell',t:k*TAU/48+.3,mouth:'shout'});
  return streifenMalen(L,56,92,28,86).then(function(B){B.col={gehen:[0,8],stehen:[8,4],anpreisen:[12,4]};return wagenMalen(w).then(function(){HUHN.bild=B;HUHN.frage=0;if(HUHN.an)L4.neuZeichnen()})})})
 .catch(function(e){console.warn('NF1 Hühnerfrau: Original nicht ladbar, Ersatzfigur:',e);NF1=false;HUHN.frage=0;WAGEN.bild=null;brauche(HUHN)})}
// Wagen: je Blickrichtung 4 Radstellungen × 2 Haltungen der Hähne; die Hähne des Tages aus dem 1.0-Hahnenmodell (neuer Tag: einmal neu malen)
function hahnTag(){var G=glad();return G?(G.heute|0):0}
// HU6a: hahn/handel.js und hahn/markt.js erst laden, wenn der Wagen oder der Markt gebraucht wird
var HU6=!/[?&]hu[236]?=0(?![0-9])/.test(root.location&&root.location.search||''),HU6K=null,HU6M=0,HU6N=0,HU6L={};
function hu6Datei(n,g){return root[g]?Promise.resolve(root[g]):HU6L[n]||(HU6L[n]=new Promise(function(ok,nein){var s=D.createElement('script');s.src=SKRIPT.replace(/ludus\/[^/]*$/,'hahn/'+n)+(V?'?v='+V:'');s.onload=function(){ok(root[g])};s.onerror=function(){delete HU6L[n];nein(new Error(n))};D.head.appendChild(s)}))}
// Schleppen und Riesen auf die Käfigöffnung beschneiden (das Hahnenbild ist 30 breit, der Käfig 20), sonst hingen sie neben dem Gitter in der Luft
function hu6Schnitt(w){var A=w.ArenaArt;if(!A||A.hu6)return;A.hu6=1;var f=A.rooster;A.rooster=function(g,R,o){f.call(A,g,R,o);if(g.canvas.width===30&&g.canvas.height===26){g.clearRect(0,0,7,26);g.clearRect(23,0,7,26);g.clearRect(0,0,30,6)}}}
function hu6Hole(w){return HU6?hu6Datei('handel.js','AT3HAHNHANDEL').then(function(h){return h.wagen(w)}).catch(function(e){console.warn('HU6 Wagen:',e);return null}):Promise.resolve(null)}
function hu6Neu(){if(HU6M){HU6N=1;return}HU6M=1;var fertig=function(){HU6M=0;if(HU6N){HU6N=0;hu6Neu()}};originalArt().then(wagenMalen).then(fertig,fertig)}
if(HU6&&root.addEventListener)root.addEventListener('at3:haehne',function(e){var d=e.detail;if(HU6K&&d&&d.weg&&d.tag+':'+d.weg.map(function(b){return b?1:0}).join('')!==HU6K)hu6Neu()});
function hu6Markt(line){return hu6Datei('handel.js','AT3HAHNHANDEL').then(function(){return hu6Datei('markt.js','AT3HAHNMARKT')}).then(function(m){return m.oeffnen(originalArt)}).catch(function(e){console.warn('HU6 Markt:',e);huhnKarte(line)})}
function wagenMalen(w){return hu6Hole(w).then(function(x){if(x)HU6K=x.k;return wagenBilder(w,x)})}
function wagenBilder(w,x){var d=HTAG=hahnTag(),L=[],H=x?x.haehne:[],weg=x?x.weg:[],vor=Promise.resolve();if(x)hu6Schnitt(w);
 // erst Hahn für Hahn würfeln und einmal malen (je ein eigener Schritt, sonst kostet das erste Wagenbild 30 ms gedrosselt)
 [0,1,2].forEach(function(i){[function(){if(!x)H[i]=w.CF.createRooster({seed:0x4A11+d*977+i*131})},function(){w.HS.art.roosterSprite(H[i],0,'idle',-1)}].forEach(function(f){vor=vor.then(warte).then(function(){var t0=jetzt();f();NFV.push(jetzt()-t0)})})});
 [-1,1].forEach(function(face){for(var a=0;a<2;a++)for(var k=0;k<4;k++)(function(a,k){L.push(function(g){w.HS.art.cart(g,{x:0,y:0,t:a?1.9:.4,roll:face*k*Math.PI/16,roosters:H,sold:weg,face:face,handle:[face*41,-24]})})})(a,k)});
 return vor.then(function(){return streifenMalen(L,92,52,46,46)}).then(function(B){WAGEN.bild=B;if(WAGEN.an)L4.neuZeichnen()})}
// Notausschalter ?nf1=0 (oder 1.0-Dateien nicht ladbar): Ersatzfigur aus SF6, 1.0-Gladiator mit Kopftuch und Schürze (einmal ins Bild gemalt)
function huhnKleid(B){var g=B.img.getContext('2d'),sk=B.sk,n=Math.round(B.img.width/B.fw),d=g.getImageData(0,0,B.img.width,B.fh).data,W=B.img.width;
 for(var c=0;c<n;c++){var x0=c*B.fw,top=-1;for(var y=0;y<B.fh&&top<0;y++)for(var x=x0;x<x0+B.fw;x++)if(d[(y*W+x)*4+3]){top=y;break}if(top<0)continue;
  var l=1e9,r=-1;for(y=top;y<top+Math.round(7*sk);y++)for(x=x0;x<x0+B.fw;x++)if(d[(y*W+x)*4+3]){l=Math.min(l,x);r=Math.max(r,x)}
  g.fillStyle='#9a3b2c';g.fillRect(l-1,top-1,r-l+3,Math.round(5*sk));g.fillStyle='#b8523e';g.fillRect(l,top-1,r-l+1,Math.round(1.5*sk));g.fillRect(l-Math.round(2*sk),top+Math.round(3*sk),Math.round(3*sk),Math.round(4*sk));
  var fx=x0+B.ax,fy=B.ay,hw=Math.round(5*sk),y1=fy-Math.round(MASS*.48*sk),y2=fy-Math.round(MASS*.2*sk);g.fillStyle='#d8cfb4';g.fillRect(fx-hw+Math.round(sk),y1,2*hw,y2-y1);
  g.fillStyle='#b9ae90';g.fillRect(fx-hw+Math.round(sk),y1,2*hw,Math.round(sk));g.fillRect(fx-hw+Math.round(sk),y2-Math.round(sk),2*hw,Math.round(sk));g.fillStyle='#8a3328';g.fillRect(fx-hw+Math.round(2*sk),y1+Math.round(4*sk),Math.round(2*sk),Math.round(2*sk))}}

// ── NF2: Orontes wie in 1.0. Werte, Maße und Farben aus bogner.js (oroG, drawOro, px, pixArrow, headArrow), dort unverändert, hier als Kopie ──
// Nur die Werte, die der 1.0-Zeichner für sein Aussehen liest (id, Größe, Gewicht, Fett, Talent und Armkraft bestimmen Statur und Kleidung)
function oroG(){var body={};'head neck chest belly ls rs lua rua lfa rfa lh rh lt rt lsh rsh lf rf'.split(' ').forEach(function(k){body[k]={hp:100,max:100,strength:20,agility:20,robust:20,protection:0,pain:0,bleed:0,grade:0,chronic:0,missing:false,injury:'',wounds:[]}});
 var st={};'strength stamina condition agility dexterity reflex precision block balance toughness pain will aggression tactics teamwork experience morale'.split(' ').forEach(function(k){st[k]=20});
 return{id:'bowyer',name:'Orontes Arrowhead',age:63,height:167,weight:60,arm:76,leg:93,fat:13,muscle:22,armStrength:60,potential:78,fatigue:0,blood:100,fame:0,traits:[],skills:{},mastery:{},moves:{},stats:st,body:body,scars:[],
  equipment:{weapon:null,secondary:null,shield:null,armor:{}},enemyGear:{weapon:null,secondary:null,shield:null,armor:{}},appearance:{skin:'#c08a5c',shade:'#83553a',hair:'#d5d0ba',style:5,beard:2,cloth:'#6b2f73',voice:1}}}
// Palette: Farbwürfel aus PAL, statt der 64 AT3-Farben die Farben seiner 1.0-Figur
var OROP=null;function oroPal(){return OROP||(OROP={name:'L4-ORO',farben:('#c08a5c #6b2f73 #d5d0ba #29332d #83553a #51463a #6c5437 #4a3a28 #786344 #33372b #dcbd72 #352b27 #8a7048 #906040 #d5a77d #76497d #4d335b #f8e8c7 #936343 #d1a277 #544242 #e7c195 #ae7a51 '+
 '#5b3167 #564046 #6d7960 #a69378').split(' ').concat(PAL().farben.slice(64))})}
function px(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function pixArrow(g,x0,y0,x1,y1,q,o){var L=Math.hypot(x1-x0,y1-y0),n=Math.max(2,Math.round(L/q)),ux=(x1-x0)/L,uy=(y1-y0)/L,nx=-uy,ny=ux,i,j,k,x,y,w;
 for(i=0;i<=n;i++){x=x0+ux*i*q;y=y0+uy*i*q;px(g,x-q,y-q,q*3,q*3,'#22150c')}
 for(i=0;i<=n;i++){x=x0+ux*i*q;y=y0+uy*i*q;px(g,x,y,q,q,'#cfae72');px(g,x,y+q*.5,q,q*.5,'#9a7a48')}
 if(o.fletch){var F=6.5,vane=function(side,pass){for(var k=.5;k<=F;k+=.5){var h=Math.max(0,Math.min(3.1,(F-k)*.7+.35));for(var j=.5;j<=h+(pass?0:.7);j+=.5){var back=j*.6,x=x0+ux*(k+1.2-back)*q+nx*j*q*side,y=y0+uy*(k+1.2-back)*q+ny*j*q*side;
    if(!pass)px(g,x-q*.3,y-q*.3,q*1.6,q*1.6,'#22150c');else px(g,x,y,q,q,side>0?(j>h-.8?'#e0604c':k<1.5?'#8a2a22':'#b8382e'):(j>h-.8?'#fffaf0':k<1.5?'#bdb39a':'#e8e0c8'))}}};
  vane(1,0);vane(-1,0);vane(1,1);vane(-1,1);
  for(k=0;k<=F+1.2;k+=.5)px(g,x0+ux*k*q,y0+uy*k*q,q,q,k<1.2?'#3a2414':'#cfae72');
  px(g,x0-ux*q*.6-nx*q*.6,y0-uy*q*.6-ny*q*.6,q,q,'#22150c');px(g,x0-ux*q*.6+nx*q*.6,y0-uy*q*.6+ny*q*.6,q,q,'#22150c')}
 if(o.tip)for(k=0;k<4;k++){w=(4-k)*.6;x=x1+ux*k*q;y=y1+uy*k*q;for(j=-Math.ceil(w);j<=Math.ceil(w);j++)px(g,x+nx*j*q*.7,y+ny*j*q*.7,q,q,Math.abs(j)>=Math.ceil(w)?'#1c1c20':k<2?'#6b7078':'#a2a8b0')}
 o.crust.forEach(function(c){px(g,c[0]-q,c[1]-q,q*2,q*2,'#5a1410');px(g,c[0],c[1]+q,q,q*2,'#7a1a14')})}
function headArrow(g,hx,hy,r,s,q){pixArrow(g,hx-s*(r+r*1.6),hy-r*.55,hx-s*(r*.82),hy-r*.32,q,{fletch:true,crust:[[hx-s*r*.86,hy-r*.34]]});
 pixArrow(g,hx+s*(r*.84),hy-r*.22,hx+s*(r+r*.9),hy-r*.08,q,{tip:true,crust:[[hx+s*r*.86,hy-r*.22]]})}
// Ein Teil von drawOro auf ein eigenes Bild in Zellengröße; K = Bildpunkte je Weltpunkt, s = Blick (1 rechts, −1 links)
function oroTeil(B,teil,s){var c=leinwand(B.fw,B.fh),g=c.getContext('2d'),u=B.sk*.6,q=Math.max(1,Math.round(u)),P=function(fx,fy){return{x:B.ax+s*fx*u,y:B.ay+fy*u}},a,b,n,i,k,X,Y,f,p;
 if(teil==='koecher'){a=P(-19,-44);b=P(-13,-78);n=Math.round(Math.hypot(b.x-a.x,b.y-a.y)/q);for(i=0;i<=n;i++){k=i/n;X=a.x+(b.x-a.x)*k;Y=a.y+(b.y-a.y)*k;px(g,X-2.6*q,Y-q,5.2*q,2*q,'#22150c');px(g,X-1.8*q,Y-q,3.6*q,2*q,i%4?'#7a4a2a':'#5b3a20')}
  for(i=0;i<5;i++){f=P(-16.5+i*1.5,-81-(i%2)*2.5);px(g,f.x-q,f.y-2*q,q*2,q*4,i%2?'#e8e0c8':'#b8382e');px(g,f.x-q*.5,f.y+2*q,q,q*3,'#cfae72')}}
 else if(teil==='gurt'){a=P(-8,-53);b=P(7,-31);n=Math.round(Math.hypot(b.x-a.x,b.y-a.y)/q);for(i=0;i<=n;i++){k=i/n;X=a.x+(b.x-a.x)*k;Y=a.y+(b.y-a.y)*k;px(g,X-q,Y-q,q*2.2,q*2.2,'#3a2414');px(g,X-q*.4,Y-q*.4,q*1.2,q*1.2,'#8a5e34')}
  }
 else if(teil==='kette'){for(i=-2;i<=2;i++){p=P(i*2.2,-52+Math.abs(i)*.6);px(g,p.x-q,p.y,q*2,q,'#22150c');px(g,p.x-q*.5,p.y+q,q,q*1.6,'#a2a8b0')}}
 else{p=P(1.5,-75.5);headArrow(g,p.x,p.y,8.8*u,s,q)}
 return c}
// Einmal je Streifen: Köcher hinter die Figur, Gurt und Kette davor, zuletzt der Pfeil; je Blickrichtung eine Zeile. Danach malt malePerson wie bei jedem NPC ein Bild.
// Gurt: beim Gehen schwingt der Arm vor der Brust vorbei, dort liegt der Arm über dem Gurt (1.0 malt den Gurt auch über den Arm). Pfeil: dreht sich beim Umschauen mit dem Kopf
// (schaut das Gesicht zur anderen Seite, gilt der 1.0-Pfeil dieser Blickrichtung, mit dem Kopf um 1,5 Einheiten versetzt wie figurbild.js kopfDrehen).
// In vier kleinen Schritten (Teile und Zeile je Blickrichtung), damit kein Bild hängt; bis dahin steht wie immer nur der Schatten.
function oroKleid(B){var n=Math.round(B.img.width/B.fw),W=B.img.width,H=B.fh,zwei=B.img.height>=2*H,e=leinwand(W,H*2),eg=e.getContext('2d'),um=B.col.umschauen,ge=B.col.gehen,T=[],
  schritte=[function(){teile(1)},function(){teile(-1)},function(){zeile(0)},function(){zeile(1)}];
 function teile(s){T.push({k:oroTeil(B,'koecher',s),g:oroTeil(B,'gurt',s).getContext('2d').getImageData(0,0,B.fw,H).data,kt:oroTeil(B,'kette',s),p:oroTeil(B,'pfeil',s)})}
 function zeile(z){var c=leinwand(W,H),g=c.getContext('2d',{willReadFrequently:true}),t=T[z].g,i,j,x,y,o;g.imageSmoothingEnabled=false;
  for(i=0;i<n;i++){x=i*B.fw;g.drawImage(T[z].k,x,0);
   if(z&&!zwei){g.save();g.translate(x+2*B.ax,0);g.scale(-1,1);g.drawImage(B.img,x,0,B.fw,H,0,0,B.fw,H);g.restore()}else g.drawImage(B.img,x,z*H,B.fw,H,x,0,B.fw,H)}
  var im=g.getImageData(0,0,W,H),d=im.data,f=new Uint8ClampedArray(d),haut=function(q){return f[q]>=110&&f[q]-f[q+2]>=50&&f[q+1]<f[q]*.8},
   nah=function(q,r){for(var v=-r;v<=r;v++)for(var h=-r;h<=r;h++)if(haut(q+(v*W+h)*4))return true;return false};
  for(y=B.ay-1;y<H;y++)for(x=1;x<W-1;x++){o=(y*W+x)*4;if(d[o+3]&&!d[o-1]&&!d[o+7])d[o+3]=0}      // einzelne Punkte unter der Sohle (Rest vom 1.0-Schatten)
  for(j=0;j<t.length;j+=4)if(t[j+3]){x=j/4%B.fw;y=(j/4-x)/B.fw;for(i=0;i<n;i++){o=(y*W+i*B.fw+x)*4;
   if(i>=ge[0]&&i<ge[0]+ge[1]&&(haut(o)||nah(o,1)||f[o]+f[o+1]+f[o+2]<190&&nah(o,2)))continue;d[o]=t[j];d[o+1]=t[j+1];d[o+2]=t[j+2];d[o+3]=255}}
  g.putImageData(im,0,0);
  for(i=0;i<n;i++){var dreh=um&&i===um[0]+(z?0:1);g.drawImage(T[z].kt,i*B.fw,0);g.drawImage(T[dreh?1-z:z].p,i*B.fw+(dreh?Math.round((z?1:-1)*1.5*B.sk*.6):0),0)}
  eg.drawImage(c,0,z*H)}
 return schritte.reduce(function(v,f){return v.then(function(){return new Promise(function(ok,nein){setTimeout(function(){try{var t=jetzt();f();oroKleid.ms=Math.max(oroKleid.ms||0,jetzt()-t);ok()}catch(x){nein(x)}},0)})})},Promise.resolve())
  .then(function(){return Object.assign({},B,{img:e,links:true})})}

// ── Wege ──
function pfad(pts){var p={pt:pts,l:[0],len:0};for(var i=1;i<pts.length;i++){p.len+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);p.l.push(p.len)}return p}
var LAGE={x:0,y:0,dx:0,dy:0,ende:false};
function auf(p,d){var P=p.pt;if(d<=0){LAGE.x=P[0].x;LAGE.y=P[0].y;LAGE.dx=P.length>1?P[1].x-P[0].x:0;LAGE.dy=0;LAGE.ende=false;return LAGE}
 if(d>=p.len){var n=P.length-1;LAGE.x=P[n].x;LAGE.y=P[n].y;LAGE.dx=n?P[n].x-P[n-1].x:0;LAGE.dy=0;LAGE.ende=true;return LAGE}
 var i=1;while(p.l[i]<d)i++;var u=(d-p.l[i-1])/(p.l[i]-p.l[i-1]||1);LAGE.x=P[i-1].x+(P[i].x-P[i-1].x)*u;LAGE.y=P[i-1].y+(P[i].y-P[i-1].y)*u;LAGE.dx=P[i].x-P[i-1].x;LAGE.dy=P[i].y-P[i-1].y;LAGE.ende=false;return LAGE}
function weg(a,b){var w=L4.weg(a,b);return w?w.map(function(q){return{x:Math.round(q.x),y:Math.round(q.y)}}):[a,b]}
function gehe(p,pf,d,altD){var q=auf(pf,d);if(Math.abs(q.dx)>.5)p.dir=q.dx<0?1:0;p.x=q.x;p.fy=q.y;p.pose=q.ende?'stehen':'gehen';p.phase+=Math.abs(d-(altD==null?d:altD))*(p.spec.schritt||7/64);return q.ende}

var SPR3B=!/[?&]spr(3b)?=0(?![0-9])/.test(root.location&&root.location.search||'');
function scheitel(p){return p.id==='graeber'?MASS-10:p.bild&&p.bild.hieb?60:MASS}      // der Totengräber steht gebückt
// ── Sprechblasen: einmal gemaltes Bild über dem Kopf (L4.leben 'oben'); nur, solange die Person steht ──
function blase(p,text,dauer){var id='sf6-sb-'+p.id;if(text&&root.L4TUT&&root.L4TUT.laeuft())text='';      // VB7: im Tutorial redet nur die Blase dort
 if(!text){if(p.sagt){if(p.sagt.h)p.sagt.h.zu();else L4.entferne(id);p.sagt=null}return}
 if(SPR3B&&root.L4BLASE){if(p.sagt&&p.sagt.h)p.sagt.h.zu();var d3=dauer||Math.min(9,3.5+text.length*.06),h3=root.L4BLASE.sag(function(){return p.an?{x:p.x,y:p.fy-p.lift-scheitel(p)}:null},text,{ms:d3*1000,wo:L4,ruf:true});p.sagt=h3?{h:h3,bis:UHR+Math.max(d3,h3.dauer/1000)}:null;return}      // SPR3b: neue Blase, der Zipfel hängt an der Figur. Notausschalter ?spr3b=0, ?spr=0
 var px=2,fs=9,mw=150,c0=leinwand(10,10).getContext('2d');c0.font=fs*px+'px "AT3 Text",monospace';var worte=String(text).split(' '),zl=[''],i;
 for(i=0;i<worte.length;i++){var v=zl[zl.length-1]?zl[zl.length-1]+' '+worte[i]:worte[i];if(c0.measureText(v).width/px>mw&&zl[zl.length-1])zl.push(worte[i]);else zl[zl.length-1]=v}
 var bw=0;zl.forEach(function(z){bw=Math.max(bw,c0.measureText(z).width/px)});bw=Math.ceil(bw)+10;var bh=zl.length*(fs+2)+8,c=leinwand((bw)*px,(bh+6)*px),g=c.getContext('2d');
 g.scale(px,px);g.fillStyle='#2a1d12';g.fillRect(0,0,bw,bh);g.fillStyle='#f3e6c4';g.fillRect(1,1,bw-2,bh-2);g.fillStyle='#2a1d12';g.fillRect(12,bh-1,7,2);g.fillRect(13,bh+1,4,2);g.fillRect(14,bh+3,2,2);
 g.fillStyle='#f3e6c4';g.fillRect(13,bh-1,5,2);g.fillRect(14,bh+1,2,2);g.fillStyle='#2a1d12';g.font=fs+'px "AT3 Text",monospace';g.textBaseline='top';zl.forEach(function(z,k){g.fillText(z,5,5+k*(fs+2))});
 var x=Math.round(p.x-15),y=Math.round(p.fy-p.lift-(p.spec.kopf||(p.bild&&p.bild.orig?82:MASS*1.3))-bh-6);x=Math.max(4,Math.min(L4.W-bw-4,x));
 if(p.sagt)L4.entferne(id);p.sagt={bis:UHR+(dauer||Math.min(9,3.5+text.length*.06))};
 L4.leben({id:id,rect:{x:x,y:y,w:bw,h:bh+6},fps:1,ebene:'oben',male:function(gg){gg.imageSmoothingEnabled=true;gg.drawImage(c,x,y,bw,bh+6);gg.imageSmoothingEnabled=false}})}

// ── Karte (Antippen): eigenes Kärtchen im Namenskarten-Feld von kern.js ──
function kartEl(){return D&&D.querySelector('#ludus4 .l4karte')}
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function karte(id,html){var e=kartEl();if(!e)return false;e.innerHTML='<button class="l4zu" aria-label="Close">×</button>'+html;e.hidden=false;e.dataset.id=id;return true}
var KLICK=false;function klickAn(){var e=kartEl();if(KLICK||!e)return;KLICK=true;e.addEventListener('click',function(ev){var b=ev.target;if(!b||!b.dataset)return;
 if(b.dataset.l4fab!=null){b.disabled=true;fabian()}else if(b.dataset.l4kauf!=null){b.disabled=true;kaufen(+b.dataset.l4kauf)}else if(b.dataset.l4zeig!=null){MK=+b.dataset.l4zeig;marktKarte()}})}
function tippePerson(p){klickAn();var s=p.spec;
 if(s.rolle==='haendler'||s.rolle==='kandidat'){if(s.rolle==='kandidat')MK=s.i;marktKarte();return}
 if(s.rolle==='lanista')LAN.halt=5;
 var T=TX[s.rolle]||{},z=s.rolle==='lanista'?lanSpruch():T.zeilen||T.klatsch||[],line=z.length?wahl(z):'';if(s.blatt){rede(p,line);medicusHaus(p,T,line);return}blase(p,line);
 if(s.rolle==='huhn'){if(HU6&&NF1&&root.AT3SPIEL&&root.AT3SPIEL.kern&&root.AT3SPIEL.kern()){hu6Markt(line);return}huhnKarte(line);return}
 karte(p.id,'<b>'+ESC(T.name||s.name)+'</b>'+(T.sub?'<br><span class="leise">'+ESC(T.sub)+'</span>':'')+(line?'<p class="l4schild">“'+ESC(line)+'”</p>':''))}

// NF3: Doktor oder Valeria spricht (winkt kurz dazu); bleibt dabei stehen; es redet immer nur einer von beiden, damit sich die Blasen nicht überdecken
function rede(p,text,dauer){var a=p===VAL?MED:VAL;if(a){blase(a,null);a.winkt=0}if(p.akt&&p.akt.art==='gehen'){p.akt=null;p.pose='stehen'}blase(p,text,dauer);if(p.pose!=='gehen'&&p.pose!=='hammer')p.winkt=UHR+1.6}
// Vorhandene Medicus-Karte (tippen.js, Knopf zur Heilung wie beim Antippen des Hauses), Name und Spruch der Person statt Namensschild und Tafel des Hauses (sonst verdeckt die Karte auf dem Handy die Figur); ohne tippen.js die einfache Namenskarte
function medicusHaus(p,T,line){var kopf='<b>'+ESC(T.name)+'</b><br><span class="leise">'+ESC(T.sub)+'</span><p class="l4schild">“'+ESC(line)+'”</p>',K=root.L4TIPPEN,e=kartEl(),zu;
 if(K&&K.karte&&K.karte('medicus',false)&&e&&(zu=e.querySelector('.l4zu'))){[].slice.call(e.querySelectorAll(':scope>b,:scope>br,:scope>span,:scope>.l4schild,:scope>.l4tafel')).forEach(function(x){x.remove()});zu.insertAdjacentHTML('afterend',kopf)}else karte(p.id,kopf)}

// ═══ Sklavenhändler und Kandidaten (trader.js) ═══
var PD=W4.podest||{x0:150,x1:540,y0:1170,y1:1250,hoehe:18,plaetze:[200,272,345,418,488].map(function(x){return{x:x,y:1214}})},
 HP=W4.haendler||{x:118,y:1262},DRAUSSEN={x:800,y:1569},FUSS={x:515,y:1288},OBEN={x:515,y:1250},DECK={x:515,y:PD.plaetze[0].y},LOT=5,
 // Zug durchs Tor, dann gleich nordwestlich aus dem Torbild und an der Mauer entlang zur Treppe (der Gang vor dem Podest liegt hinter der 1,2 Figuren hohen Südmauer, SF1)
 VOR=[DRAUSSEN,{x:800,y:1429},{x:800,y:1292},{x:680,y:1240},{x:590,y:1262},{x:560,y:1284},FUSS],HWEG=[{x:400,y:1294},{x:255,y:1296},{x:150,y:1294},{x:HP.x,y:HP.y}];if(root.L4MARKT){DRAUSSEN=L4MARKT.zug[0];VOR.splice.apply(VOR,[0,2].concat(L4MARKT.zug))}      // MV0: Der Zug kommt vom Südrand, auf der rechten Straßenseite (links gehen die Kunden)
var RUECK=VOR.slice().reverse();
var HAENDLER=person({id:'haendler',rolle:'haendler',name:TX.haendler.name,height:172,weight:122,age:51,ap:{skin:'#c19169',shade:'#875e43',hair:'#2e2a33',style:2,beard:2,cloth:'#6d3f80',voice:1}});
var M={modus:'weg',tag:null,gesehen:{},d:0,kand:[],raus:[],ruhe:2,akt:null,lot:null,quote:6};
function glad(){var S=root.AT3SPIEL;return S?S.glad||null:DEMO}
var DEMO=null;
// Auf dem Podest um seine Höhe höher gemalt (SF2: Fußlinie auf dem Deck); auf der Treppe (rechts vorn) vor dem vorderen Teil des Podests einsortiert
var PFRONT=PD.y1+PD.hoehe+5;
function hebung(q){q.sortY=null;if(q.fy<=OBEN.y&&q.x>=PD.x0&&q.x<=PD.x1)return PD.hoehe;if(q.fy<FUSS.y&&Math.abs(q.x-FUSS.x)<30){q.sortY=PFRONT;return PD.hoehe*(FUSS.y-q.fy)/(FUSS.y-OBEN.y)}return 0}
function kandidat(i,c,tag){var p=person({id:'kand-'+i,rolle:'kandidat',i:i,podest:1,kette:1,name:c&&c.name||'Candidate'}),key=tag+':'+(c&&c.name);if(p.spec.key!==key){p.spec.key=key;p.spec.name=c&&c.name;p.bild=null;p.frage=0;p.weg=false}return p}
function einzug(G){var lot=(G.lot||[]).slice(0,LOT);M.modus='einzug';M.tag=G.tag;M.gesehen[G.tag]=1;M.d=0;M.lot=lot.map(function(c){return c?c.name:null});
 M.pfadH=pfad(VOR.concat(HWEG));M.kand=[];
 var vor=VOR;lot.forEach(function(c,i){if(!c)return;var p=kandidat(i,c,G.tag);p.pf=pfad(vor.concat([OBEN,DECK,{x:PD.plaetze[i].x,y:PD.plaetze[i].y}]));p.d=0;p.weg=false;M.kand.push(p)});
 M.kand.forEach(function(p,j){p.nach=j?M.kand[j-1]:HAENDLER;p.abstand=34*(j+1)});
 HAENDLER.x=DRAUSSEN.x;HAENDLER.fy=DRAUSSEN.y;zeige(HAENDLER,true);M.kand.forEach(function(p){p.x=DRAUSSEN.x;p.fy=DRAUSSEN.y;p.lift=0;zeige(p,false)});
 M.cue=0;handelLaden();brauche(HAENDLER);M.kand.forEach(brauche)}
// SF9: Abzug mitten im Einzug (neuer Spieltag, während der Zug noch unterwegs ist) geht den eigenen Weg zurück, statt schräg durch die Mauer zum Markt zu laufen
function zurueck(pf,d,von){var pts=[von];for(var i=pf.pt.length-1;i>=0;i--)if(pf.l[i]<d)pts.push(pf.pt[i]);return pts}
function gesteEnde(){if(M.akt&&M.akt.hdl){M.akt=null;HAENDLER.pose='stehen'}}      // ausverkauft oder neuer Tag mitten in einer Geste
function auszug(){gesteEnde();var imZug=M.modus==='einzug';M.modus='auszug';var hd=M.d;M.d=0;blase(HAENDLER,null);M.kand=M.kand.filter(function(p){if(!p.an&&!p.weg){zeige(p,false);return false}return true});
 var hv={x:Math.round(HAENDLER.x),y:Math.round(HAENDLER.fy)};M.pfadH=pfad(imZug?zurueck(M.pfadH,hd,hv):[hv].concat(HWEG.slice().reverse(),RUECK));
 M.kand.forEach(function(p,j){if(p.weg)return;p.kette=null;var pv={x:Math.round(p.x),y:Math.round(p.fy)};p.pf=pfad(imZug&&p.d<p.pf.len?zurueck(p.pf,p.d,pv):[pv,DECK,OBEN].concat(RUECK));p.d=-60-34*j})}
function gekauft(p){p.weg=true;p.kette=null;p.d=0;p.raus=pfad([{x:p.x,y:p.fy},DECK,OBEN,FUSS,{x:560,y:1284}].concat(weg({x:590,y:1262},'barracks')));M.raus.push(p);blase(HAENDLER,wahl(TX.haendler.sold),5)}
function haendlerSchritt(dt){var G=glad(),lot=G&&G.lot&&G.lot.length?G.lot.slice(0,LOT):null,n=lot?lot.filter(Boolean).length:0;
 if(M.modus==='weg'){if(lot&&n&&!M.gesehen[G.tag])einzug(G);return}
 if(G&&G.tag!==M.tag&&M.modus!=='auszug'){auszug()}      // neuer Spieltag: die Übrigen gehen mit ihm, danach kommt der neue Zug
 // Kauf: verschwundene Kandidaten gehen vom Podest zur Kaserne
 if(M.modus!=='auszug'&&lot&&G.tag===M.tag)M.kand.forEach(function(p){if(!p.weg&&!lot[p.spec.i])gekauft(p)});
 var alt=M.d;
 if(M.modus==='einzug'){M.d+=64*dt;var hEnde=gehe(HAENDLER,M.pfadH,M.d,alt),alle=hEnde;
  M.kand.forEach(function(p){if(p.weg)return;var ad=p.d;p.d=Math.min(M.d-p.abstand,p.pf.len);var ende=p.d>=p.pf.len;if(p.d>0){zeige(p,true);gehe(p,p.pf,p.d,ad);p.lift=hebung(p)}
   if(ende){p.pose='stehen';p.dir=0;p.kette=null}else if(p.an){var v=p.nach,kx=v?Math.round(v.x)+(v.dir?7:-7):0,ky=v?Math.round(v.fy-v.lift-(v.bild&&v.bild.hieb?22:MASS*.45)):0;p.kette=v&&v.an&&Math.hypot(kx-p.x,ky-(p.fy-p.lift-MASS*.45))<44?{x:kx,y:ky}:null}alle=alle&&ende});
  if(!M.cue&&M.d>90){M.cue=1}
  if(hEnde){HAENDLER.dir=0;HAENDLER.pose='stehen'}
  if(alle){M.modus='markt';M.ruhe=1.5;if(HAENDLER.bild&&HAENDLER.bild.hieb)geste('peitsche');blase(HAENDLER,wahl(TX.haendler.hello),5)}}
 else if(M.modus==='markt'){if(!n&&!M.raus.length){M.modus='leer';M.warte=4;gesteEnde();blase(HAENDLER,wahl(TX.haendler.empty),4)}else markt(dt)}
 else if(M.modus==='leer'){M.warte-=dt;if(M.warte<=0)auszug()}
 else if(M.modus==='auszug'){M.d+=78*dt;var fertig=gehe(HAENDLER,M.pfadH,M.d,alt);
  M.kand.forEach(function(p){if(p.weg)return;var ad=p.d;p.d+=78*dt;if(p.d>0){gehe(p,p.pf,p.d,ad);p.lift=hebung(p)}if(p.d<p.pf.len)fertig=false});
  if(fertig){zeige(HAENDLER,false);M.kand.forEach(function(p){if(!p.weg)zeige(p,false)});M.kand=M.kand.filter(function(p){return p.weg});M.modus='weg'}}
 for(var r=M.raus.length-1;r>=0;r--){var w=M.raus[r],od=w.d;w.d+=70*dt;var ok=gehe(w,w.raus,w.d,od);w.lift=hebung(w);if(ok){zeige(w,false);M.raus.splice(r,1);var k=M.kand.indexOf(w);if(k>=0)M.kand.splice(k,1)}}}
// Am Markt (trader.js idle): auf und ab gehen, anpreisen, schimpfen, umschauen; Kandidaten stehen, schauen sich ab und zu um
// NF4: Gesten aus trader.js begin/idle mit ihrer Dauer dort; Häufigkeit wie dort (mustern, tätscheln, ziehen fehlen: dafür müsste er auf dem Podest neben dem Mann stehen, sein Platz ist daneben)
var GESTE={rufen:2.2,schimpfen:2,zeigen:1.9,muenzen:2.6,peitsche:HIEB};
// Arm und Schnur reichen bis vor die Bühne: dafür tritt er erst vor ihre Vorderkante (VORN, noch im Bereich, in dem er sonst auf und ab geht), sonst verschwänden sie hinter der Säule
var VORN=HP.y+11,WEIT={zeigen:1,schimpfen:1,peitsche:1};
function geste(k){var h=HAENDLER;if(WEIT[k]&&h.fy<VORN){M.akt={art:'gehen',t:0,d:0,dann:k,hdl:1,pf:pfad([{x:Math.round(h.x),y:Math.round(h.fy)},{x:Math.round(h.x),y:VORN}])};return}
 h.dir=0;h.pose=k;h.t2=0;M.akt={art:k,t:0,dauer:GESTE[k],hdl:1};if(k==='rufen'||k==='zeigen')blase(h,wahl(TX.haendler.pitch),5);else if(k==='schimpfen')blase(h,wahl(TX.haendler.scold),4)}
function markt(dt){var h=HAENDLER,a=M.akt,neu=h.bild&&h.bild.hieb;M.quote-=dt;
 M.kand.forEach(function(p){if(p.weg)return;if(p.pose==='umschauen'){p.t2+=dt*1.5;if(p.t2>=2){p.pose='stehen';p.t2=0}}else if(R()<dt*.04){p.pose='umschauen';p.t2=0}});
 if(!a){M.ruhe-=dt;h.pose='stehen';if(M.ruhe>0)return;var k=wahl(neu?['gehen','gehen','rufen','rufen','schimpfen','muenzen','peitsche','zeigen','zeigen']:['gehen','gehen','rufen','rufen','schimpfen','schauen']);a=M.akt={art:k,t:0};
  if(k==='gehen'){var zx=Math.round(spanne(HP.x-16,HP.x+6));a.pf=pfad([{x:Math.round(h.x),y:Math.round(h.fy)},{x:zx,y:HP.y+Math.round(spanne(0,12))}]);a.d=0;blase(h,null)}
  else if(neu){geste(k);a=M.akt}
  else if(k==='rufen'){h.dir=0;blase(h,wahl(TX.haendler.pitch),5);a.dauer=3}else if(k==='schimpfen'){h.dir=0;blase(h,wahl(TX.haendler.scold),4);a.dauer=2.5}else{h.pose='umschauen';h.t2=0;a.dauer=2}}
 a.t+=dt;if(a.art==='gehen'){var od=a.d;a.d+=46*dt;if(gehe(h,a.pf,a.d,od)){h.dir=0;if(a.dann)geste(a.dann);else fertig()}}else{if(a.art==='schauen'||a.hdl)h.t2=a.t;if(a.t>=a.dauer)fertig()}
 function fertig(){M.akt=null;M.ruhe=spanne(.8,3);if(h.pose!=='gehen')h.pose='stehen'}}
var MK=0;
// TS7: Knopf „Ask Fabian“ auf der Karte; seine Seite (scoutmarkt.js) lädt erst beim Antippen, Back führt hierher zurück. Notausschalter ?ts7=0, ?ts=0
var FAB=!/[?&]ts[27]?=0(?![0-9])/.test(root.location&&root.location.search||''),FABL=null;
function fabKnopf(){var K=FAB&&SKRIPT&&root.AT3SPIEL&&root.AT3SPIEL.kern&&root.AT3SPIEL.kern();return K&&K.scoutDaten&&!(root.L4TUT&&root.L4TUT.laeuft())?' <button class="knopf klein" data-l4fab="1">Ask Fabian</button>':''}
function fabian(){(root.AT3SCOUTMARKT?Promise.resolve():FABL||(FABL=new Promise(function(ok,nein){var s=D.createElement('script');s.src=SKRIPT.replace(/[^/]*$/,'scoutmarkt.js')+(V?'?v='+V:'');s.onload=function(){ok()};s.onerror=function(){FABL=null;nein(new Error('scoutmarkt.js'))};D.head.appendChild(s)})))
 .then(function(){return root.AT3SCOUTMARKT.auf({heim:marktKarte})}).then(function(da){if(!da)marktKarte()},function(e){console.warn('TS7:',e);marktKarte()})}
function marktKarte(){var G=glad(),T=TX.karte,lot=G&&G.lot?G.lot.slice(0,LOT):[],n=lot.filter(Boolean).length;
 if(!n){karte('haendler','<b>'+ESC(TX.haendler.name)+'</b><p class="leise">'+ESC(T.leer)+'</p>'+(fabKnopf()?'<p>'+fabKnopf()+'</p>':''));return}
 if(!lot[MK])MK=lot.findIndex(Boolean);var c=lot[MK],pr=G.preis||100,gold=G.gold!=null?G.gold:0,pk=PERS['kand-'+MK];
 var spruch=pk&&pk.sagt?'':wahl(TX.haendler.pitch);if(spruch&&M.modus==='markt')blase(HAENDLER,spruch,5);
 var h='<b>'+ESC(fuell(T.kandidaten,{d:(G.heute|0)+1}))+'</b><br><span class="leise">'+ESC(fuell(T.preis,{p:pr,g:gold}))+'</span>'+
  '<p>'+lot.map(function(x,j){var r=['I','II','III','IV','V'][j];return x?'<button class="knopf klein" data-l4zeig="'+j+'" aria-pressed="'+(j===MK)+'">'+r+'</button>':'<span class="leise" title="'+ESC(T.weg)+'"> '+r+' </span>'}).join(' ')+'</p>'+
  '<b>'+ESC(c.name)+'</b><br><span class="leise">'+ESC(fuell(T.jahre,{a:c.alter,h:c.groesse,w:c.gewicht}))+(c.her&&c.her.name?' · '+ESC(fuell(T.von,{o:c.her.name})):'')+'</span>'+
  (spruch?'<p class="l4schild"><b>'+ESC(TX.haendler.name)+':</b> “'+ESC(spruch)+'”</p>':'')+'<p class="leise">'+ESC(T.verdeckt)+'</p>'+
  '<p><button class="knopf klein" data-l4kauf="'+MK+'"'+(gold<pr?' disabled':'')+'>'+ESC(fuell(T.kaufen,{p:pr}))+'</button>'+fabKnopf()+'</p>';
 karte('haendler',h)}
function kaufen(i){var S=root.AT3SPIEL,G=glad();if(!G)return;var pr=G.preis||100;
 if((G.gold|0)<pr){blase(HAENDLER,wahl(TX.haendler.broke),4);return}
 if(S&&S.kern&&S.kern()){S.kern().befehl('glaKauf',{i:i,tag:G.tag})}      // derselbe Befehl wie der Marktstand (gladiatoren.js glaKauf), Regeln unverändert
 else if(DEMO){DEMO.lot[i]=null;DEMO.gold-=pr}
 setTimeout(marktKarte,400)}

// ═══ Hühnerfrau mit Handwagen (huehnerschule.js): Runde Marktstand → Tor → Hofplatz, Lage nur aus der Uhr ═══
var HUHN=person({id:'huhn',rolle:'huhn',huhn:1,name:'Chicken Woman',height:158,weight:68,age:58,typ:0,ap:{skin:'#d9ac82',shade:'#9c7353',hair:'#8f8a86',style:1,beard:0,cloth:'#7a6a44'}});
var WAGEN={x:0,fy:0,dir:1,rad:0,an:false,fig:null,bild:null},RUNDE=null;
function runde(){if(RUNDE)return RUNDE;var halte=[[{x:1002,y:1190},26],[{x:640,y:1192},18],[{x:780,y:820},16]],segs=[],t=0,V0=28;
 halte.forEach(function(h,i){var n=halte[(i+1)%halte.length],pf=pfad(i?weg(h[0],n[0]):[h[0],{x:911,y:1166},{x:760,y:1162},n[0]]);      // Marktstand → Tor oberhalb des Torbilds (sonst verdeckt der Torbau Frau und Wagen)
segs.push({halt:h[1],pf:pf,t0:t,t1:t+h[1],t2:t+h[1]+pf.len/V0,an:h[0]});t+=h[1]+pf.len/V0});
 RUNDE={segs:segs,T:t,v:V0};return RUNDE}
function huhnSchritt(){var Rn=runde(),t=((UHR+40)%Rn.T+Rn.T)%Rn.T,s=null,i;for(i=0;i<Rn.segs.length;i++)if(t<Rn.segs[i].t2){s=Rn.segs[i];break}if(!s)s=Rn.segs[0];
 var hd,steht=t<s.t1;hd=steht?0:(t-s.t1)*Rn.v;var od=HUHN.dHalt;var q=auf(s.pf,hd);
 if(steht){HUHN.x=s.an.x;HUHN.fy=s.an.y;if(NF1){var ruft=HUHN.sagt||Math.sin(UHR*.6)>.3;HUHN.pose=ruft?'anpreisen':'stehen';HUHN.t2=UHR*(ruft?7.64:2)}      // Wechsel wie auf dem 1.0-Spielfeld (huehnerschule.js drawMapSeller)
  else{HUHN.pose=(t-s.t0)%9<2?'umschauen':'stehen';HUHN.t2=((t-s.t0)%9)*1.2}if(!HUHN.halt||HUHN.halt!==s){HUHN.halt=s;if(HUHN.an&&R()<.7)blase(HUHN,wahl(TX.huhn.hello.concat(TX.huhn.klatsch)),5)}}
 else{if(HUHN.halt){HUHN.halt=null;blase(HUHN,null)}if(Math.abs(q.dx)>.5)HUHN.dir=q.dx<0?1:0;HUHN.x=q.x;HUHN.fy=q.y;HUHN.pose='gehen';HUHN.phase=hd*(NF1?9/52:7/48)}
 HUHN.dHalt=hd;
 // Wagen 40 Punkte (Original: 52 wie in 1.0) hinter ihr auf demselben Weg (beim Halt steht er hinter ihr)
 var wd=hd-(NF1?52:40),ws=s;if(wd<0){var j=(Rn.segs.indexOf(s)+Rn.segs.length-1)%Rn.segs.length;ws=Rn.segs[j];wd=Math.max(0,ws.pf.len+wd)}var w=auf(ws.pf,wd);
 if(Math.abs(w.dx)>.5)WAGEN.dir=w.dx<0?1:0;WAGEN.x=w.x;WAGEN.fy=w.y+(NF1?-1:1);WAGEN.rad=steht?WAGEN.rad:(wd/(NF1?7:11))}
function wagenBild(){var sk=2,FW=88,FH=60,N=8,c=leinwand(FW*N*sk,FH*sk),g=c.getContext('2d'),r=zufall(77),
  P=function(x,y,w,h,f){g.fillStyle=f;g.fillRect(Math.round(x*sk),Math.round(y*sk),Math.max(1,Math.round(w*sk)),Math.max(1,Math.round(h*sk)))};
 // Rahmen 88 × 60, Boden bei y 56, Mitte x 44; Ladefläche oben auf 0,5 Figurenhöhen (26), Räder 0,45 (Durchmesser 23), Käfige mit drei Hähnen (0,2 = 10 hoch)
 for(var f=0;f<N;f++){var o=f*FW,ang=(f%4)/4*Math.PI/2,bob=f>>2,B=56,top=B-26;
  P(o+14,top,60,5,'#7a5532');P(o+14,top,60,1,'#a8784a');for(var i=0;i<5;i++)P(o+16+i*12,top+1,1,4,'#56391f');P(o+13,top+5,62,2,'#4a321e');
  P(o+74,top+1,12,2,'#6b4a2c');P(o+84,top-1,3,3,'#4a321e');   // Deichsel nach vorn (rechts)
  [[o+28,'#3e2a18',0],[o+60,'#5a4630',1]].forEach(function(wv){var cx=wv[0],cy=B-11.5;for(var a=0;a<28;a++){var k=a/28*TAU;P(cx+Math.cos(k)*11-1,cy+Math.sin(k)*11-1,2,2,wv[1])}
   for(var s=0;s<4;s++){var k2=ang+s*Math.PI/4;for(var u=-9;u<=9;u+=1.5)P(cx+Math.cos(k2)*u-.5,cy+Math.sin(k2)*u-.5,1,1,'#6b4a2c')}P(cx-1.5,cy-1.5,3,3,'#2a1c12');
   if(wv[2]){P(cx-11,cy-2,3,4,'#8a8270');P(cx+8,cy+1,3,3,'#8a8270')}});      // Flickrad: andere Farbe, zwei Blechflicken
  for(var kf=0;kf<3;kf++){var kx=o+17+kf*19,ky=top-20,hh=19;P(kx,ky,17,hh,'#5a3e24');P(kx+1,ky+1,15,hh-2,'#2e2418');
   var hb=(kf+bob)%2,hx=kx+4,hy=ky+hh-2,col=[['#e9e1cf','#c84c2e'],['#a8572e','#d8b040'],['#2a2826','#b8473a']][kf];   // Hahn 10 hoch: Körper, Schwanz, Hals, Kopf, Kamm, Schnabel
   P(hx,hy-6-hb,8,5,col[0]);P(hx-2,hy-9-hb,3,5,'#2a3a2a');P(hx+6,hy-9-hb,3,4,col[0]);P(hx+7,hy-11-hb,3,3,col[0]);P(hx+7,hy-13-hb,2,2,'#c8302a');P(hx+10,hy-10-hb,2,1,'#d8a030');P(hx+2,hy-1,1,2,'#d8a030');P(hx+5,hy-1,1,2,'#d8a030');
   if(kf===2){P(hx+2,hy-5-hb,4,1,'#e0d0c0');P(kx+2,ky+hh-1,13,3,'#e8e0c8');P(kx+3,ky+hh,11,1,'#b8473a')}      // Kampfnarben und Schildchen „Undefeated (so far)“
   for(var st=0;st<5;st++)P(kx+1+st*3.5,ky+1,1,hh-2,'#8a6a40');P(kx,ky,17,2,'#8a6a40')}
  P(o+30,top-23,26,3,'#c9b890')}      // Plane obendrauf, geflickt
 WAGEN.bild={img:c,fw:FW*sk,fh:FH*sk,sk:sk,ax:44,ay:56};return WAGEN.bild}
function maleWagen(g){if(NF1){var O=WAGEN.bild,X=Math.round(WAGEN.x),Y=Math.round(WAGEN.fy);if(!O){g.drawImage(SCHATTEN,X-34,Y-4,68,8);return}
  var n=(WAGEN.dir?0:8)+(Math.floor(UHR*2)&1)*4+(Math.floor(WAGEN.rad*16/Math.PI)%4+4)%4;L4.zelle(g,O.img,n*O.fw,0,O.fw,O.fh,X-O.ax/O.sk,Y-O.ay/O.sk,O.fw/O.sk,O.fh/O.sk);return}
 var B=WAGEN.bild||wagenBild(),f=(Math.floor(WAGEN.rad)%4+4)%4+((Math.floor(UHR*2.3)&1)<<2),x=Math.round(WAGEN.x),y=Math.round(WAGEN.fy),w=B.fw/B.sk,h=B.fh/B.sk;
 g.drawImage(SCHATTEN,x-34,y-4,68,8);
 if(WAGEN.dir){g.scale(-1,1);g.drawImage(B.img,f*B.fw,0,B.fw,B.fh,-x-B.ax,y-B.ay,w,h);g.scale(-1,1)}else g.drawImage(B.img,f*B.fw,0,B.fw,B.fh,x-B.ax,y-B.ay,w,h)}
function wagenAn(an){if(an===WAGEN.an)return;WAGEN.an=an;if(!an){L4.entferne('sf6-wagen');WAGEN.fig=null;return}
 WAGEN.fig=L4.figur({id:'sf6-wagen',x:Math.round(WAGEN.x),y:Math.round(WAGEN.fy),fy:Math.round(WAGEN.fy),bw:48,bh:62,male:maleWagen,tippen:function(){tippePerson(HUHN)}})}
// Die drei Hähne des Tages (wie 1.0: drei je Tag, Klasse nach Wahrscheinlichkeit, Preis 8 Gold), nur aus Tag und Käfig gewürfelt
function haehne(){var G=glad(),d=G?(G.heute|0):0,r=zufall(0x4A11+d*977),P=[40,28,18,10,4],out=[];
 for(var i=0;i<3;i++){var x=r()*100,k=0;while(k<4&&x>=P[k]){x-=P[k];k++}out.push({name:TX.huhn.namen[(r()*TX.huhn.namen.length)|0],k:TX.huhn.klassen[k],p:8})}return out}
function huhnKarte(line){var H=TX.huhn;karte('huhn','<b>'+ESC(H.name)+'</b><br><span class="leise">'+ESC(H.sub)+'</span>'+(line?'<p class="l4schild">“'+ESC(line)+'”</p>':'')+
 '<ul>'+haehne().map(function(h,i){return '<li>Cage '+(i+1)+' · <b>'+ESC(h.name)+'</b> · '+ESC(fuell(TX.karte.hahn,{k:h.k,p:h.p}))+'</li>'}).join('')+'</ul>'+
 '<p><button class="knopf klein" disabled>Buy</button> <span class="leise">'+ESC(H.zu)+'</span></p>')}

// ═══ Orontes im Bogner-Laden, Medicus an der Tür, Totengräber vor der Halle der Toten ═══
var ORO=person({id:'orontes',rolle:'orontes',name:'Orontes Arrowhead',height:167,weight:60,age:63,typ:10,ap:{skin:'#c08a5c',shade:'#83553a',hair:'#d5d0ba',style:5,beard:2,cloth:'#6b2f73',voice:1}});
// NF3: Maße aus 1.0: Tempo 22 Punkte je Sekunde, Doppelschritt 24 bzw. 16 Punkte (doktor.js: phase = Weg × 0,267, Beinwinkel × 0,98 bzw. 1,47), so rutscht kein Fuß
var MED=NF3?person({id:'medicus',rolle:'doktor',blatt:'doktor',name:TX.doktor.name,tempo:22,schritt:.267*.98,bh:84,kopf:82}):person({id:'medicus',rolle:'medicus',name:'The Medicus',height:174,weight:78,age:49,typ:15,ap:{skin:'#d9ac82',shade:'#9c7353',hair:'#6d4930',style:3,beard:1,cloth:'#e6dccb'}});
var VAL=NF3?person({id:'valeria',rolle:'valeria',blatt:'valeria',name:TX.valeria.name,tempo:22,schritt:.267*1.47,bh:84}):null;
var GRAB=person({id:'graeber',rolle:'graeber',arbeit:1,name:'The Gravedigger',height:181,weight:72,age:46,typ:8,ap:{skin:'#a97851',shade:'#735036',hair:'#201c1b',style:0,beard:3,cloth:'#4f4a3c'}});
// Wanderer: steht, schaut sich um, geht zu einem anderen Punkt seiner Liste; arbeitet (Totengräber) oder schießt (Orontes)
function wandern(p,pk,dt,extra){var a=p.akt;if(!p.an){p.x=pk[0].x;p.fy=pk[0].y;p.dir=pk[0].d||0;return}
 if(!a){p.ruhe=(p.ruhe==null?spanne(1,4):p.ruhe)-dt;if(p.pose==='umschauen'){p.t2+=dt*1.4;if(p.t2>=2)p.pose='stehen'}if(p.ruhe>0||p.spec.blatt&&p.sagt)return;p.ruhe=null;
  var w=R();if(extra&&w<.3){p.akt={art:'extra',t:0};extra(p,0,true);return}
  if(w<.55){p.pose='umschauen';p.t2=0;p.ruhe=spanne(2,4);return}
  var z=wahl(pk);p.akt={art:'gehen',pf:pfad([{x:Math.round(p.x),y:Math.round(p.fy)},{x:z.x,y:z.y}]),d:0,dir:z.d};return}
 if(a.art==='gehen'){var od=a.d;a.d+=(p.spec.tempo||40)*dt;if(gehe(p,a.pf,a.d,od)){if(a.dir!=null)p.dir=a.dir;p.akt=null;p.ruhe=spanne(2,6)}}
 else{a.t+=dt;if(extra(p,a.t,false)){p.akt=null;p.pose='stehen';p.ruhe=spanne(3,8)}}}
var OROPK=[{x:1300,y:350,d:1},{x:1350,y:349},{x:1395,y:351,d:0}],MEDPK=[{x:449,y:1011,d:1},{x:400,y:1014,d:1},{x:306,y:1021,d:1}],
 // NF3: er vor der Tür, sie vor Bank und Schubkarre; die Plätze berühren sich nicht
 DOKPK=[{x:449,y:1011,d:1},{x:410,y:1014,d:1},{x:376,y:1018,d:0}],VALPK=[{x:316,y:1014,d:0},{x:262,y:1010,d:0},{x:212,y:1016,d:0}],GRPK=[{x:470,y:397,d:1},{x:425,y:397,d:1},{x:490,y:397,d:0}];
// Schuss: zum rechten Ende, Blick nach rechts, Pfeil fliegt in die Scheibe (L4.leben 'sortiert' vor der Scheibe), bleibt kurz stecken
var SCHEIBE=null;function scheibe(){if(SCHEIBE!==null)return SCHEIBE;var b=L4.bilder().filter(function(x){return x.id==='sf3-bowyer-scheibe'})[0];
 SCHEIBE=b?{x:Math.round(b.x+b.w/2),y:Math.round(b.fy-MASS*.62),fy:b.fy}:false;return SCHEIBE}
var FLUG=null;
function schuss(p,t,start){var S=scheibe();if(!S)return true;if(start){p.schuss={pf:pfad([{x:Math.round(p.x),y:Math.round(p.fy)},{x:1405,y:351}]),d:0,stufe:0};return false}
 var s=p.schuss;if(s.stufe===0){var od=s.d;s.d+=40*dt0;if(gehe(p,s.pf,s.d,od)){p.dir=0;s.stufe=1;s.t=t}return false}
 if(s.stufe===1&&t-s.t>1.1){s.stufe=2;s.t=t;flug(p,S);return false}
 if(s.stufe===2&&t-s.t>1.2){s.stufe=3;if(R()<.5)blase(p,wahl(['Still got it.','Bullseye. Roughly.','That one’s for the trader.']),3);return false}
 return s.stufe===3&&t-s.t>3.5}
// NF3: der Doktor übt mit dem Hammer (1.0-Haltung 'hammer'), ab und zu mit einem Satz dazu
function klopfen(p,t,start){if(start){p.pose='hammer';p.winkt=0;if(R()<.6&&!p.sagt&&!VAL.sagt)rede(p,wahl(TX.doktor.hammer),4);return false}return t>2.5}
var dt0=0;
function flug(p,S){var x0=Math.round(p.x+8),y0=Math.round(p.fy-MASS*.7),x1=S.x-4,y1=S.y-2,t0=UHR,id='sf6-pfeil',r={x:Math.min(x0,x1)-26,y:Math.min(y0,y1)-14,w:Math.abs(x1-x0)+30,h:Math.abs(y1-y0)+28};
 FLUG={bis:t0+4.5};L4.leben({id:id,rect:r,fps:30,ebene:'sortiert',fy:S.fy+1,male:function(g){var u=Math.min(1,(UHR-t0)/.35),x=Math.round(x0+(x1-x0)*u),y=Math.round(y0+(y1-y0)*u-Math.sin(u*Math.PI)*6);
  g.drawImage(PFEIL,x-24,y-2,24,4)}})}

// ═══ NF5: Der Lanista (1.0 ludus.js). Ludus-Haus → Hofplatz → Trainingskeller …, steht, schaut zu, kommentiert ═══
// Punkte: Fußpunkte auf freien Feldern neben den Plätzen der Gladiatoren (plan.js), d = Blick, wenn kein Gladiator in der Nähe ist
var LANORT={ludus:[{x:1330,y:886,d:1},{x:1424,y:884,d:1}],keller:[{x:1346,y:640,d:0},{x:1446,y:642,d:1}],hof:[{x:940,y:872,d:0},{x:800,y:884,d:1},{x:1102,y:766,d:1},{x:726,y:772,d:1}]};
var LAN=NF5?person({id:'lanista',rolle:'lanista',name:'The Lanista',bw:30,bh:70,seed:null,wahl:null}):null;
// VB6: der in der Vorgeschichte gewählte Mann (spielstand.js vorspiel). false = die Auswahl läuft noch, dann noch keinen zeichnen
function lanWahl(){var S=root.AT3SPIELSTAND,v=S&&S.vorspiel?S.vorspiel():null;return v?v.w||false:null}
var RL=zufall(0x4C41),wahlL=function(a){return a[(RL()*a.length)|0]},spanneL=function(a,b){return a+RL()*(b-a)};      // eigener Zufall, nur Darstellung (Aussehen kommt aus dem Welt-Seed)
function lanFrei(a,b){var d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(1,Math.ceil(d/4));for(var i=0;i<=n;i++)if(L4.gehkarte.wert(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n)===2)return false;return true}
// Über das Wegnetz; unnötige erste und letzte Knoten weglassen, wenn die Abkürzung frei ist (wie leute.js glatt)
function lanWeg(a,b){if(Math.hypot(b.x-a.x,b.y-a.y)<160&&lanFrei(a,b))return pfad([a,b]);var P=weg(a,b);while(P.length>2&&lanFrei(P[0],P[2]))P.splice(1,1);while(P.length>2&&lanFrei(P[P.length-3],P[P.length-1]))P.splice(P.length-2,1);return pfad(P)}
// Nächster sichtbarer Gladiator (leute.js), nur beim Ankommen und alle 0,5 s im Stehen gesucht
function lanNah(x,y,r){var L=root.L4LEUTE,F=L&&L.liste?L.liste():[],b=null,bd=r*r;for(var i=0;i<F.length;i++){var f=F[i];if(f.sicht===false||f.mode==='drinnen')continue;var d=(f.x-x)*(f.x-x)+(f.fy-y)*(f.fy-y);if(d<bd){bd=d;b=f}}return b}
function lanSpruch(){var T=TX.lanista;return LAN.schaut==='sparren'?T.schaut:LAN.schaut?T.faul:T[LAN.ort||'hof']}
function lanZiel(){var o=LAN.ort||'ludus',n=o==='hof'?(RL()<.5?'ludus':'keller'):RL()<.75?'hof':o==='ludus'?'keller':'ludus',P=LANORT[n],z=null;
 if(n==='hof'){for(var i=0,k=(RL()*P.length)|0;i<P.length&&!z;i++)if(lanNah(P[(k+i)%P.length].x,P[(k+i)%P.length].y,150))z=P[(k+i)%P.length]}      // dorthin, wo jemand trainiert oder redet
 return{ort:n,p:z||wahlL(P)}}
function lanSchauen(d){var f=lanNah(LAN.x,LAN.fy,190);LAN.schaut=f?f.tat||'da':false;if(f&&Math.abs(f.x-LAN.x)>6)LAN.dir=f.x<LAN.x?1:0;else if(!f&&d!=null)LAN.dir=d}
function lanSchritt(dt){var p=LAN,G=glad(),a=p.akt;
 if(G&&(root.AT3SPIEL?G.wseed!=null:true)){var sd=(G.wseed||0)>>>0,wl=lanWahl();if((p.spec.seed!==sd||p.spec.wahl!==wl)&&wl!==false&&(!p.frage||p.bild)&&(sd||UHR>8)){p.spec.seed=sd;p.spec.wahl=wl;p.spec.name=wl&&wl.name||'The Lanista';p.bild=null;p.frage=0;brauche(p)}else if(p.spec.seed!=null&&!p.bild&&!p.frage&&UHR>(p.nochmal||0)){p.nochmal=UHR+5;brauche(p)}}      // Welt-Seed erst nach dem Laden bekannt (bis dahin 0; eine echte Welt 0 kommt nach 8 s dran)
 if(p.halt>0){p.halt-=dt;p.pose='stehen';if(p.halt<=0)blase(p,null);return}      // angetippt: stehen bleiben, solange er spricht
 if(a){var od=a.d;a.d+=34*dt;var da=gehe(p,a.pf,a.d,od);p.phase-=(a.d-od)*7/64*(1-.6/.7);      // größere Figur (0,7 statt 0,6), längerer Schritt
  if(da){p.akt=null;p.ort=a.ort;p.ruhe=spanneL(9,20);p.blick=0;p.t3=0;lanSchauen(a.dir);if(RL()<.6)p.sagen=spanneL(.6,2)}return}
 p.ruhe-=dt;p.t3+=dt;p.blick-=dt;if(p.blick<=0){p.blick=.5;lanSchauen()}
 p.pose=p.t3%6>4.4?'umschauen':'stehen';p.t2=p.t3%6>5.2?1:0;
 if(p.sagen>0&&(p.sagen-=dt)<=0)blase(p,wahlL(lanSpruch()),5);
 if(p.ruhe<=0&&!p.sagt){var z=lanZiel();p.ort=z.ort;p.schaut=false;p.akt={pf:lanWeg({x:Math.round(p.x),y:Math.round(p.fy)},{x:z.p.x,y:z.p.y}),d:0,dir:z.p.d,ort:z.ort}}}

// TH9 (TOTENHALLE_FAHRPLAN.md): Abends geht der Totengräber hinunter und leert die Schalen (unten zeichnet ihn totenhalle-fans.js), danach steht er mit dem Beutel wieder vor der Halle.
// Wann, sagt L4TOTFANS.abend(): 0 = wie immer, 1 = unten, 2 = zurück mit Beutel. Ohne die Datei (?th9=0) oder ohne Opfergeld bleibt alles wie vorher.
var GRTUER={x:338,y:392},GRSTUFE={x:338,y:436};
function graeberAbend(dt){var T=root.L4TOTFANS,s=T&&T.abend?T.abend():0,p=GRAB,a;p.beutel=s===2?(p.beutel||4):p.abendWeg&&!p.abendWeg.hin?p.beutel:0;
 if((s===1)!==!!p.unten&&!p.abendWeg){if(p.sagt)blase(p,null);p.akt=null;p.abendWeg={hin:s===1,d:0,pf:pfad(s===1?[{x:Math.round(p.x),y:Math.round(p.fy)},GRSTUFE,GRTUER]:[GRTUER,GRSTUFE,{x:GRPK[0].x,y:GRPK[0].y}])};if(s!==1){p.x=GRTUER.x;p.fy=GRTUER.y;p.unten=false;p.beutel=4;zeige(p,true)}}
 a=p.abendWeg;if(a){var od=a.d;a.d+=40*dt;if(gehe(p,a.pf,a.d,od)){p.abendWeg=null;p.ruhe=3;if(a.hin){p.unten=true;zeige(p,false)}}return true}return !!p.unten}

// KH9a (MEDICUS_FAHRPLAN.md): Doktor und Valeria drinnen oder draußen. haus(id, drin, sofort) schickt sie durch die Tür des Medicus; wer drin ist, steht nicht zugleich draußen. Geführt von unten/kh-valeria.js.
var HTUER={x:449,y:984},HSTUFE={x:449,y:1011};
function haus(id,drin,sofort){var p=PERS[id];if(!p||!NF3||!p.spec.blatt)return false;p.hausZiel=!!drin;if(sofort){p.hausWeg=null;p.drin=!!drin;p.akt=null;if(p.sagt)blase(p,null);if(drin)zeige(p,false);else{var k=(p===MED?DOKPK:VALPK)[0];p.x=k.x;p.fy=k.y;p.dir=k.d;p.pose='stehen';zeige(p,true)}}return true}
function hausGang(p,dt){var a=p.hausWeg,k;if(!a){if(!!p.hausZiel===!!p.drin)return!!p.drin;if(p.sagt)blase(p,null);p.akt=null;k=(p===MED?DOKPK:VALPK)[0];p.pose='stehen';
  if(p.hausZiel)a={hin:1,d:0,pf:pfad([{x:Math.round(p.x),y:Math.round(p.fy)},HSTUFE,HTUER])};else{p.x=HTUER.x;p.fy=HTUER.y;p.drin=false;zeige(p,true);a={d:0,pf:pfad([HTUER,HSTUFE,{x:k.x,y:k.y}])}}p.hausWeg=a}
 var od=a.d;a.d+=(p.spec.tempo||22)*1.5*dt;if(gehe(p,a.pf,a.d,od)){p.hausWeg=null;p.ruhe=3;if(a.hin){p.drin=true;zeige(p,false)}}return true}

// ── Uhr und Schritt (eigene Schleife, nur solange das Feld läuft) ──
var UHR=0,LETZT=0,PAUSE=false,GSTAND=0,RAF=0;
function schritt(dt){UHR+=dt;dt0=dt;bilderKlein();
 if(!DEMO&&!root.AT3SPIEL)DEMO={tag:1,heute:0,preis:100,gold:250,lot:['Spurius Avarius','Titus Nummius','Aulus Gurgius','Decimus Bulla','Manius Vorax'].map(function(n,i){return{name:n,alter:19+i*3,groesse:168+i*5,gewicht:70+i*6,her:{name:'Mudford'}}})};
 haendlerSchritt(dt);huhnSchritt();if(NF1&&HUHN.bild&&!HU6K&&hahnTag()!==HTAG){HTAG=hahnTag();originalArt().then(wagenMalen)}if(LAN)lanSchritt(dt);
 wandern(ORO,OROPK,dt,schuss);if(NF3){if(!MED.geliehen&&!hausGang(MED,dt))wandern(MED,DOKPK,dt,klopfen);if(!hausGang(VAL,dt))wandern(VAL,VALPK,dt,null)}else wandern(MED,MEDPK,dt,null);
 if(!graeberAbend(dt))wandern(GRAB,GRPK,dt,function(p,t,st){if(st){p.pose=p.bild&&p.bild.col.arbeiten?'arbeiten':'umschauen';p.t2=0;return false}p.t2=t*5;if(t>4){p.pose='stehen';return true}return false});
 if(FLUG&&UHR>FLUG.bis){FLUG=null;L4.entferne('sf6-pfeil')}
 LISTE.forEach(function(p){if(p.sagt&&UHR>p.sagt.bis)blase(p,null);setze(p)});
 if(WAGEN.fig){WAGEN.fig.x=Math.round(WAGEN.x);WAGEN.fig.fy=WAGEN.fig.y=Math.round(WAGEN.fy)}
 // ab und zu ein Satz von Orontes, Medicus, Totengräber (nur wenn sichtbar und still)
 if(R()<dt*(NF3?.027:.02)){var p=wahl(STEHER);if(p.an&&!p.akt&&!p.sagt&&!p.abendWeg&&!p.hausWeg){var z=wahl(TX[p.spec.rolle].zeilen);if(!p.spec.blatt)blase(p,z,5);else if(!MED.sagt&&!VAL.sagt)rede(p,z,5)}}}
var STEHER=NF3?[ORO,MED,GRAB,VAL]:[ORO,MED,GRAB];
function start(){if(start.ok)return;start.ok=1;bilderKlein();
 if(L4.bilder().some(function(b){return b.id==='ph-chicken-woman'}))L4.entferne('ph-chicken-woman');      // SF0-Bodenzeichen: jetzt fährt sie selbst
 STEHER.forEach(function(p,i){var pk=[OROPK,NF3?DOKPK:MEDPK,GRPK,VALPK][i][0];p.x=pk.x;p.fy=pk.y;p.dir=pk.d||0;zeige(p,true);brauche(p)});
 zeige(HUHN,true);brauche(HUHN);huhnSchritt();wagenAn(true);
 if(LAN){var l0=LANORT.ludus[0];LAN.x=l0.x;LAN.fy=l0.y;LAN.dir=l0.d;LAN.ort='ludus';LAN.ruhe=4;LAN.t3=0;LAN.blick=0;zeige(LAN,true)}
 if(root.addEventListener)root.addEventListener('ludus4:tap',function(e){if(e.detail&&e.detail.id==='chicken-woman'){e.preventDefault&&e.preventDefault();L4.fokus({x:HUHN.x,y:HUHN.fy-30});tippePerson(HUHN)}})}
function schleife(ts){RAF=0;if(PAUSE)return;if(!L4.laeuft||!L4.laeuft()){LETZT=0;setTimeout(function(){planen()},500);return}
 start();var dt=LETZT?Math.min(.1,(ts-LETZT)/1000):0;LETZT=ts;schritt(dt);if(SCHLANGE.length&&!LAEUFT)weiterHolen();planen()}
function planen(){if(!RAF&&!PAUSE&&root.requestAnimationFrame)RAF=root.requestAnimationFrame(schleife)}
planen();

// ── Für Werkzeuge und Tests ──
// BD25: tritt eine dieser Personen woanders auf (doktor-tanz.js), ist sie so lange nicht vor ihrer Tür
function leihe(id,an){var p=PERS[id];if(!p||!p.an&&!p.geliehen)return false;if(an&&!p.geliehen){p.geliehen=true;p.akt=null;if(p.sagt)blase(p,null);zeige(p,false)}else if(!an&&p.geliehen){p.geliehen=false;if(!p.drin)zeige(p,true)}return true}
root.L4NPC={leihe:leihe,TX:TX,personen:function(){return LISTE},wagen:function(){return WAGEN},modus:function(){return M.modus},
 specs:function(){return LISTE.map(function(p){return p.spec})},
 quelle:function(f){QUELLE=f;LISTE.forEach(function(p){if(!p.bild&&!p.spec.blatt&&!(NF1&&p.spec.huhn)){p.frage=0;if(SCHLANGE.indexOf(p)<0)SCHLANGE.push(p)}});LAEUFT=0;weiterHolen()},
 pause:function(an){PAUSE=!!an;if(!PAUSE)planen()},schritt:function(dt){start();schritt(dt)},uhr:function(t){if(t!=null)UHR=t;return UHR},
 nf1:function(){return{an:NF1,malen:NFM,vor:NFV}},nf2:NF2,nf3:NF3,tippe:tippePerson,haus:haus,BLATT:BLATT,nf5:NF5,nf4:function(){return NF4},haendler:HAENDLER,geste:geste,lanista:function(){return LAN},lanWege:function(){return{orte:LANORT,weg:lanWeg}},lanSchritt:lanSchritt,oroKleid:oroKleid,oroG:oroG,demo:function(){return DEMO},kaufen:kaufen,runde:runde,huhnSchritt:huhnSchritt,ruhe:function(){STEHER.forEach(function(p){p.akt=null;p.ruhe=1e9;p.pose='stehen'})}};
})(typeof self!=='undefined'?self:this);
