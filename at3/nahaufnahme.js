// WAS DIE DATEI TUT: Sprechende Nahaufnahme (AT3 Schritt GS3a): tippt man eine Person an, kommt die große Nahaufnahme aus 1.0 (Kopf und Schultern, face-shots.js
// M.faceShot.paint, unverändert; Vorbild Steckbrief outside-show.js faceLoop). Sie blinzelt, dreht leicht den Kopf, die Mimik folgt Laune und Charakter, und beim
// Sprechen bewegt sich der Mund (Parameter talk) mit dem erscheinenden Satz; ist der Satz fertig, geht er zu. Antippen = noch einmal sprechen (sag()).
// Zwei Teile in einer Datei (wie crowdledger.js):
//  · Kampfkern (Hintergrund): AT3NAHKERN.male(M,g,w) malt ein Bild 320 × 208 (Pixelbild 160 × 104, genau 2×). face-shots.js wird erst beim ersten Bild geladen und danach
//    wieder aus M genommen, damit Kämpfe und andere 1.0-Teile im Kern genau wie vorher rechnen. Dazu schlichtes Hemd in der Kleidfarbe und dunkler Hintergrund.
//  · Hauptkern: zeige(o) startet, stopp() beendet. Immer nur eine Nahaufnahme; ein Bild unterwegs zur Zeit, beim Sprechen höchstens 12, sonst 9 je Sekunde, auf langsamen
//    Geräten seltener (Kern höchstens zur Hälfte ausgelastet). Pause, wenn sie nicht zu sehen ist. Der Hauptkern legt nur das fertige Bild hin.
// TH4: trägt die Figur g.geist (Halle der Toten, ludus/unten/geisterrede.js), malt geist() sie blau und durchscheinend vor der Gruftwand; Geköpfte halten ihren Kopf fest.
// GS4 (gesicht.js): lebt mit Gesten, solange sie nicht spricht (w.gs4, w.ge); Pause auch hinter dem Kampffenster, unsichtbare Karten geben den Speicher frei. ?gs4=0 wie vorher.
// GS5 (kulisse.js): o.ku() sagt zweimal je Sekunde, wo der Gladiator ist ('' = Arenamauer); wechselt der Ort, blendet der Hintergrund in 0,9 s über (w.ku, w.kuAlt, w.kuU).
// Nichts gespeichert, kein Spielzufall, kein Gameplay. Zahlen sind Vorschläge (Regel 11). Notausschalter ?gs3=0 (Profil wie GS1).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]gs3=0/.test(root.location.search||''));
var W=320, H=208, TAKT_SPRICHT=80, TAKT=110, ZEICHEN=52, PAUSE={'.':300,'!':300,'?':300,':':220,';':200,',':140}, VORLAUF=450, BLENDE=900;

// ── reine Rechnung (auch in Node prüfbar) ──
// Mimik je Charakterzug (en.json person.zug.0–15): kurzer Ausdruck zwischendurch, sonst „calm“, denn nur dort zeigt 1.0 den Mund nach Talent (schlaff oder fest)
var ZUG=['confident','nervous','determined','determined','calm','confident','determined','confident','grin','grin','calm','determined','confident','nervous','confident','calm'];
// Laune: Haltung zum Spieler aus „Deal with it“ (−100 bis 100); Tote liegen still und sagen nichts
function mimik(p){var d=p&&p.dwi||{};if(d.tot!=null)return{fest:'out',stumm:true};if(d.weg&&d.weg[1]!==2)return{fest:'scared'};
 var h=d.hal;return{akzent:h!=null&&h<=-40?'determined':h!=null&&h>=40?'grin':ZUG[p&&p.zug|0]||'calm',oft:h!=null&&Math.abs(h)>=40}}
function stimmung(m,t){if(m.fest)return m.fest;return t%7>(m.oft?3:4.8)?m.akzent:'calm'}
// Zeitplan eines Satzes: Ende jedes Zeichens in ms, nach Satzzeichen eine Pause
function plan(s){var L=[],t=0,i;for(i=0;i<s.length;i++){t+=ZEICHEN;L.push(t);t+=PAUSE[s[i]]||0}return{s:s,L:L,ende:L.length?L[L.length-1]:0}}
function stelle(P,t){if(t<=0)return 0;var a=0,b=P.L.length;while(a<b){var m=a+b>>1;if(P.L[m]<=t)a=m+1;else b=m}return a}      // Zahl der fertigen Zeichen
// Mundöffnung 0–1 zur Zeit t: Selbstlaute weit, Lippenlaute zu, Pausen und Ende zu
var LAUT={a:1,o:.85,e:.6,i:.45,u:.55,y:.45,m:0,b:0,p:0,f:.12,v:.12,w:.3};
function mund(P,t){if(t<0||t>=P.ende)return 0;var i=stelle(P,t),c=(P.s[i]||'').toLowerCase();if(t<P.L[i]-ZEICHEN)return 0;return/[a-z]/.test(c)?(LAUT[c]!=null?LAUT[c]:.28):0}

// ── Kampfkern ──
var FS=null, CV=null;
function mix(a,b,k){function p(s){return[1,3,5].map(function(i){return parseInt(s.slice(i,i+2),16)})}var x=p(a),y=p(b);return'#'+x.map(function(v,i){return Math.max(0,Math.min(255,Math.round(v+(y[i]-v)*k))).toString(16).padStart(2,'0')}).join('')}
// face-shots.js holt seine Zwischenbilder über document.createElement('canvas'); im Kern ist das document nur eine Attrappe (arena-headless.js): solange gemalt wird, echte OffscreenCanvas
function mitLeinwand(f){var D=root.document,a=D.createElement;D.createElement=function(n){return n==='canvas'?new root.OffscreenCanvas(1,1):a.apply(D,arguments)};try{return f()}finally{D.createElement=a}}
function hemd(farbe,haut,schatten){var c=/^#[0-9a-f]{6}$/i.test(farbe||'')?farbe:'#8a8370',hell=mix(c,'#ffffff',.16),dkl=mix(c,'#000000',.28),saum=mix(c,'#1a120c',.5);
 return function(q,T,t,yaw){var sx=80+Math.round(yaw*3),y,x;q.clearRect(0,0,160,80);      // Ende des 1.0-Schultergurts über der Schulter (der Hals gehört zum Kopf und kommt danach)
  for(y=80;y<104;y++){var hw=Math.min(84,Math.ceil(31+(y-80)*4.4)),u=(y-80)/17,io=u<1?Math.round(21*Math.sqrt(1-u*u)):0;
   if(io){T.r(sx-io,y,io*2,1,haut||'#c19169');T.r(sx+4,y,io-4>0?io-4:1,1,schatten||'#875e43')}T.r(sx-hw,y,hw-io,1,c);T.r(sx+io,y,hw-io,1,c);T.r(sx-hw,y,Math.min(hw-io,Math.round(hw*.28)),1,hell);x=Math.max(io,Math.round(hw*.5));if(hw>x)T.r(sx+x,y,hw-x,1,dkl);
   if(io){var v=(y-79)/17,ni=v<1?Math.round(21*Math.sqrt(1-v*v)):0,b=Math.max(2,io-ni+1);T.r(sx-io-1,y,b,1,saum);T.r(sx+io-b+1,y,b,1,saum)}}
  [[-46,93,11],[-31,97,7],[27,96,8],[44,92,12],[-9,99,5]].forEach(function(f){T.r(sx+f[0],f[1],1,f[2],dkl)})}}
function holeFS(M,lade){if(!FS){var alt=M.faceShot,sh=M.sceneHeads;mitLeinwand(lade);FS=M.faceShot;if(alt)M.faceShot=alt;else delete M.faceShot;if(sh)M.sceneHeads=sh;else delete M.sceneHeads}return FS}
function adr(){return((root.location.search||'').match(/[?&]v=([^&]*)/)||[])[1]||''}
// GS4: Werkzeug für gesicht.js (Kopf aus 1.0, Ausstattung aus PB1, schlichtes Hemd), erst beim ersten Bild geladen
function kit(M,lade){holeFS(M,lade);if(!root.AT3GESICHTKERN)root.importScripts('gesicht.js?v='+adr());if(!root.AT3PORTRAIT)try{root.importScripts('portraitbild.js?v='+adr())}catch(e){}
 return{M:M,FS:FS,mitLeinwand:mitLeinwand,hemd:hemd,hinten:hinten,kulisse:kulisse,portrait:root.AT3PORTRAIT&&root.AT3PORTRAIT.nahOpt}}
var KUL=false;
function kulisse(){if(!root.AT3KULISSEKERN&&!KUL){KUL=true;try{root.importScripts('kulisse.js?v='+adr())}catch(e){}}return root.AT3KULISSEKERN||null}      // GS5, erst beim ersten Ort geladen
function standbild(M,g,o,lade){var K=kit(M,lade);return root.AT3GESICHTKERN.standbild(K,g,o)}
// BD8: der Barde am Pfahl (barde/portraet.js): Aussehen, Kranz, Bart und Umhang, erst mit seinem ersten Bild geladen; fehlt die Datei, bleibt ein Mann im lila Hemd
function barde(g){g.bardeDa=1;if(g.barde.ap)g.appearance=Object.assign({},g.barde.ap);try{if(!root.AT3PORTRAIT)root.importScripts('portraitbild.js?v='+adr());if(!root.AT3BARDEBILD)root.importScripts('barde/portraet.js?v='+adr());root.AT3BARDEBILD.richte(g,root.AT3PORTRAIT)}catch(e){}}
function hinten(k){k.save();k.setTransform(1,0,0,1,0,0);k.globalCompositeOperation='destination-over';var v=k.createRadialGradient(W*.46,H*.4,20,W*.5,H*.5,W*.6);v.addColorStop(0,'#40352b');v.addColorStop(1,'#15110e');k.fillStyle=v;k.fillRect(0,0,W,H);k.restore()}
function male(M,g,w,lade){holeFS(M,lade);
 if(g.barde&&!g.bardeDa)barde(g);      // BD8
 if(w.gs4&&!g.geist&&!(g.appearance&&g.appearance.mark==='grom')){var K=kit(M,lade);return root.AT3GESICHTKERN.male(K,g,w)}
 if(!CV)CV=new root.OffscreenCanvas(W,H);var k=CV.getContext('2d'),t=+w.t||0;
 if(g.geist){geist(M,k,g,w,t);return CV.transferToImageBitmap()}
 // Grom (dist/grom.js): freigegebenes Gesicht genau wie die Vorlage, mit nackten Schultern und Arenawand, ohne Hemd und Berufsausstattung
 if(g.appearance&&g.appearance.mark==='grom'){mitLeinwand(function(){FS.paint(k,W,H,{g:g,mood:w.mood==='calm'||!w.mood?'determined':w.mood,yaw:.15+(+w.yaw||0),talk:+w.talk||0,scar:false,zoom:1/(1.12*1.07)},t+5)});return CV.transferToImageBitmap()}
 // Zeit ab 5 s: der langsame Zug ins Bild aus 1.0 ist dann fertig, zoom so, dass ein Bildpunkt genau 2 × 2 groß ist
 // PB1: Ausstattung nach Stand und Beruf (portraitbild.js, erst hier geladen); ohne sie (?pb1=0, Katalog fehlt) schlichtes Hemd und dunkler Hintergrund wie GS3a
 if(!root.AT3PORTRAIT&&typeof root.importScripts==='function')try{root.importScripts('portraitbild.js?v='+(((root.location.search||'').match(/[?&]v=([^&]*)/)||[])[1]||''))}catch(e){}
 var P=null;try{P=root.AT3PORTRAIT&&root.AT3PORTRAIT.nahOpt(g,w,M)}catch(e){P=null}
 mitLeinwand(function(){FS.paint(k,W,H,{g:P?P.g:g,mood:w.mood||'calm',yaw:+w.yaw||0,talk:+w.talk||0,clear:true,scar:(g.scars||[]).length>0,zoom:1/(1.12*1.07),
  under:P?P.under:hemd(g.appearance.cloth,g.appearance.skin,g.appearance.shade),onHead:P?P.onHead:undefined,sink:P?P.sink:0,tilt:P?P.tilt:0},t+5)});
 if(P)P.nach(k,W,H);
 else hinten(k);
 return CV.transferToImageBitmap()}
// TH4 Geist: dieselbe Großaufnahme im Pixelbild 160 × 104, danach in Geisterblau umgefärbt (gleiche Farbreihe wie KK.geisterbild), unten in Schwaden aufgelöst, vor einer einmal
// gemalten Gruftwand. g.geist = {v: Aussehen aus dem Totenbuch | saat: erfundener Toter wie in geisterbild | grau: ohne Gesicht, kopf: geköpft, geteilt}; w.geist.ein 0–1 = dreht sich gerade her.
var GV=null,GW=null,GS=null,BLAU=[[0,20,34,66],[70,58,100,160],[140,126,180,232],[235,232,247,255],[256,232,247,255]],REIHE=null;
function zufall(a,b){var v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)}
function gruft(){if(GW)return GW;GW=new root.OffscreenCanvas(160,104);var q=GW.getContext('2d'),y,x,i;q.fillStyle='#070a0e';q.fillRect(0,0,160,104);
 for(y=0,i=0;y<104;y+=13,i++)for(x=-(i&1)*14;x<160;x+=28){var h=zufall(x,y),c=14+h*8;q.fillStyle='rgb('+(c|0)+','+(c*1.15|0)+','+(c*1.3|0)+')';q.fillRect(x+1,y+1,26,11);q.fillStyle='rgba(150,190,230,.05)';q.fillRect(x+1,y+1,26,1);if(h>.72){q.fillStyle='rgba(60,80,44,.4)';q.fillRect(x+3+(h*9|0),y+8,9,3)}}
 for(i=5;i>0;i--){q.fillStyle='rgba(90,150,220,.045)';q.beginPath();q.ellipse(80,56,14*i,11*i,0,0,7);q.fill()}return GW}
function reihe(){if(REIHE)return REIHE;REIHE=new Uint8Array(768);for(var l=0,i=0;l<256;l++){while(l>=BLAU[i+1][0]&&i<3)i++;var a=BLAU[i],b=BLAU[i+1],u=(l-a[0])/(b[0]-a[0]);for(var c=0;c<3;c++)REIHE[l*3+c]=a[c+1]+(b[c+1]-a[c+1])*u}return REIHE}
function geistPerson(M,g){var G=g.geist;if(G.grau)return null;if(G.saat==null)return Object.assign({},g,{appearance:G.v||g.appearance});if(GS&&GS.saat===G.saat)return GS.g;
 var C=root.crypto,ku='th-'+((G.saat>>>0)||1),p;M.s.rng=(G.saat>>>0)||1;      // wie KK.geisterbild: gleiche Saat = gleicher Toter (den Spielzufall stellt KK.nahbild wieder her)
 if(C&&C.randomUUID)Object.defineProperty(C,'randomUUID',{value:function(){return ku},configurable:true});try{p=M.makeGladiator(0)}finally{if(C&&Object.prototype.hasOwnProperty.call(C,'randomUUID'))delete C.randomUUID}
 p.scars=[];p.equipment={weapon:null,secondary:null,shield:null,armor:{}};p.enemyGear={weapon:null,secondary:null,shield:null,armor:{}};GS={saat:G.saat,g:p};return p}
function geist(M,k,g,w,t){var G=g.geist,e=w.geist||{},ein=e.ein==null?1:e.ein,q,x,y;if(!GV){GV=new root.OffscreenCanvas(160,104);GV.q=GV.getContext('2d',{willReadFrequently:true})}q=GV.q;
 function R(a,b,c,d,f){q.fillStyle=f;q.fillRect(Math.round(a),Math.round(b),Math.round(c),Math.round(d))}
 var p=geistPerson(M,g),yaw=(+w.yaw||0)+(1-ein)*1.1,talk=+w.talk||0,lauf=(t+3)%11,sink=0,tilt=0,hand=0;
 if(G.kopf){tilt=.12+Math.sin(t*1.1)*.03;sink=-3;if(lauf>7){var f=lauf-7,r=Math.min(1,f/1.1),z=f<1.5?0:Math.min(1,(f-1.5)/.5);tilt+=.5*r*r*(1-z);sink+=9*r*r*(1-z);hand=f<1?0:f<1.5?(f-1)/.5:f<3.3?1:Math.max(0,1-(f-3.3)/.7)}}      // alle elf Sekunden rutscht er, und die Hand schiebt ihn zurück
 q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,160,104);
 if(p){var o=p.enemyGear&&p.enemyGear.armor&&p.enemyGear.armor.helm?Object.assign({},p,{enemyGear:Object.assign({},p.enemyGear,{armor:Object.assign({},p.enemyGear.armor,{helm:undefined})})}):p;if(o!==p)delete o.enemyGear.armor.helm;      // zum Reden nimmt er den Helm ab
  mitLeinwand(function(){FS.paint(q,160,104,{g:o,mood:w.mood||'calm',yaw:yaw,talk:talk,clear:true,scar:(p.scars||[]).length>0,zoom:1/(1.12*1.07),sink:sink,tilt:tilt},t+5)});q.setTransform(1,0,0,1,0,0);
  if(hand){var vx=(1-hand)*52,vy=(1-hand)*46,hx=82+vx,hy=3+vy,O='#4a3322',S1='#c9a077',S2='#e2bf95',S3='#8a6442';      // Arm von der Schulter außen herum, die Hand drückt von oben auf den Scheitel
   for(y=0;y<=60;y++){var u=y/60,bx=(1-u)*(1-u)*(hx+24)+2*u*(1-u)*(158+vx*.3)+u*u*146,by=(1-u)*(1-u)*(hy+7)+2*u*(1-u)*(hy-2)+u*u*108,di=5+u*3;R(bx-di-1,by-di-1,2*di+2,2*di+2,O)}
   for(y=0;y<=60;y++){u=y/60;bx=(1-u)*(1-u)*(hx+24)+2*u*(1-u)*(158+vx*.3)+u*u*146;by=(1-u)*(1-u)*(hy+7)+2*u*(1-u)*(hy-2)+u*u*108;di=5+u*3;R(bx-di,by-di,2*di,2*di,S1)}
   for(y=0;y<=60;y++){u=y/60;bx=(1-u)*(1-u)*(hx+24)+2*u*(1-u)*(158+vx*.3)+u*u*146;by=(1-u)*(1-u)*(hy+7)+2*u*(1-u)*(hy-2)+u*u*108;di=5+u*3;if(u<.45){R(bx-2,by+di-3,4,3,S3);R(bx-2,by-di+1,4,2,S2)}else{R(bx+di-3,by-2,3,4,S3);R(bx-di+1,by-2,2,4,S2)}}
   R(hx+1,hy,25,12,O);R(hx,hy+2,27,9,O);R(hx+2,hy+1,23,10,S1);R(hx+2,hy+1,22,3,S2);for(x=0;x<4;x++){var lg=[10,13,13,10][x],fx=hx+x*6.2;R(fx-1,hy+8,7,lg,O);R(fx,hy+8,5,lg,S1);R(fx,hy+8,2,lg-1,S2);R(fx+4,hy+9,1,lg-2,S3);R(fx+1,hy+5+lg,3,2,S2)}}}
 else{for(y=14;y<104;y++){var b=y<72?Math.round(27*Math.sqrt(Math.max(0,1-Math.pow((y-42)/30,2)))):y<80?12:Math.min(62,12+(y-80)*5);if(b<1)continue;R(80-b,y,2*b,1,'#8d8a84');R(80-b,y,Math.ceil(b*.4),1,'#b5b2ab');R(80+b*.55,y,b*.45,1,'#63615c')}      // grauer Geist: nur die Form, zwei Mulden und ein Spalt, wo einmal ein Mund war
  R(66+yaw*6,38,9,4,'#6f6d67');R(86+yaw*6,38,9,4,'#6f6d67');R(73+yaw*6,56,14,1+talk*5,'#3a3935')}
 var A=q.getImageData(0,0,160,104),d=A.data,B=q.createImageData(160,104),a=B.data,L=reihe(),fl=zufall(Math.floor(t*10),7)<.035?.5:1;
 for(y=0;y<104;y++){var un=Math.max(0,(y-70)/34),da=Math.round(Math.sin(y*.34+t*2.4)*3*un*un),al=(1-.82*un*un)*.9*fl,v=G.geteilt&&y>84?-5:0;      // Geteilte sitzen unten nicht ganz passend
  if(G.geteilt&&(y===84||y===85))continue;for(x=0;x<160;x++){var sx=x+da+v;if(sx<0||sx>159)continue;var i=(y*160+sx)*4,j=(y*160+x)*4;
   if(d[i+3]<60){if(y<96&&((sx>0&&d[i-1]>150)||(sx<159&&d[i+7]>150)||(y<103&&d[i+643]>150))){a[j]=196;a[j+1]=228;a[j+2]=255;a[j+3]=105*al}continue}
   if(un>.5&&zufall(x>>1,Math.floor((y-t*7+(zufall(x>>1,3)*9))/6))<(un-.5)*1.5)continue;var l=Math.min(255,d[i]*.3+d[i+1]*.59+d[i+2]*.11|0)*3;a[j]=L[l]*.88+d[i]*.12;a[j+1]=L[l+1]*.88+d[i+1]*.12;a[j+2]=L[l+2]*.88+d[i+2]*.12;a[j+3]=255*al}}
 q.putImageData(B,0,0);k.setTransform(1,0,0,1,0,0);k.imageSmoothingEnabled=false;k.globalCompositeOperation='source-over';k.drawImage(gruft(),0,0,W,H);k.drawImage(GV,0,Math.round(Math.sin(t*1.3)*2)*2,W,H)}
// BO2 (ludus/trophaee.js): trägt er eine Trophäe, liegt sie beim Malen über dem Gesicht wie in 1.0; danach ist alles wie vorher
function mitTro(f){return function(M,g){if(!g||!g.relic||g.notorious)return f.apply(null,arguments);if(!root.AT3TROPHAEEKERN)try{root.importScripts('ludus/trophaee.js?v='+adr())}catch(e){}var K=root.AT3TROPHAEEKERN,ab=K&&K.an(M,g);try{return f.apply(null,arguments)}finally{if(ab)ab()}}}
if(typeof root.importScripts==='function'&&root.AT3Kampfkern){root.AT3NAHKERN={male:mitTro(male),standbild:mitTro(standbild)};return}

// ── Hauptkern ──
var AKT=null,LEERSATZ='<span></span><span class="kommt"></span>';
// GS4: Gesten (gesicht.js) nur einmal laden; bis dahin wartet das erste Bild kurz. Fehlt die Datei, bleibt alles wie in GS3.
var G4AUS=AUS||!!(root.location&&/[?&]gs4=0(?![0-9])/.test(root.location.search||'')),G4L=null,G4FERTIG=false,SKR=root.document&&root.document.currentScript&&root.document.currentScript.src||'';
function g4laden(){if(G4AUS||root.AT3GESICHT)return Promise.resolve(root.AT3GESICHT||null);return G4L||(G4L=new Promise(function(ok){var s=root.document.createElement('script');s.src=SKR?SKR.replace(/nahaufnahme\.js/,'gesicht.js'):'gesicht.js';s.onload=s.onerror=function(){G4FERTIG=true;ok(root.AT3GESICHT||null)};root.document.head.appendChild(s)}))}
function eigen(g){return !!(g.geist||g.grom||g.appearance&&g.appearance.mark==='grom'||g.id==='grom')}
function verdeckt(S){return root.document.hidden||!S.sicht||!!(root.AT3Kampf&&root.AT3Kampf.offen)}      // Karte zu, weggescrollt oder hinter dem Kampffenster
function lege(S,b){S.cv.getContext('2d').drawImage(b,(S.cv.width-W)/2,0)}      // schmalere Leinwand: Mitte
function jetzt(){return root.performance.now()}
function ersatz(cv){var x=cv.getContext('2d');x.setTransform(1,0,0,1,(cv.width-W)/2,0);x.fillStyle='#15110e';x.fillRect(0,0,W,H);x.fillStyle='#2a231d';x.beginPath();x.ellipse(W/2,86,54,66,0,0,7);x.fill();x.fillRect(W/2-28,130,56,50);x.beginPath();x.ellipse(W/2,H+14,140,52,0,0,7);x.fill();x.setTransform(1,0,0,1,0,0)}
// SPR7 (ludus/tonschrift.js): Hat der Satz einen Tonfall oder ein betontes Wort, malt L4TONSCHRIFT die Schrift; der Takt bleibt der des Munds. Geister flüstern
function text(S,n){if(!S.satz)return;var T=root.L4TONSCHRIFT;if(T&&S.tsSatz!==S.P.s){S.tsSatz=S.P.s;S.n=-1;var h=T.an(S.satz,S.P.s,{ton:S.g.geist?'fluester':''});if(!h&&S.ts)S.satz.innerHTML=LEERSATZ;S.ts=h}if(n===S.n)return;S.n=n;if(S.ts){S.ts.bis(n);return}S.satz.firstChild.textContent=S.P.s.slice(0,n);S.satz.lastChild.textContent=S.P.s.slice(n)}
// SPR6: Liest die Stimme genau diesen Satz vor, erscheint jedes Wort, wenn man es hört (stimme.js lage()), Bild für Bild und nicht nur im Takt der Nahaufnahme. Gezeigtes bleibt stehen. Notausschalter ?spr6=0
function vorgelesen(S){var V=root.AT3STIMME,L=V&&V.zeichen&&V.lage();return L&&L.worte&&V.gleich(L.text,S.P.s)?L:null}
// Kommt die Stimme gleich, nicht erst auf das nächste Bild des Gesichts warten
function lausche(S){var V=root.AT3STIMME;if(S!==AKT||S.mit||!S.satz||S.m.stumm||!V||!V.kommt||!V.istAn())return;if(beginne(S))return;if(!S.bilder||V.kommt())root.requestAnimationFrame(function(){lausche(S)})}
function beginne(S){if(S.mit||!S.satz||S.m.stumm||!vorgelesen(S))return false;S.mit=true;if(!S.bilder)S.n=-1;mitlesen(S);return true}
function mitlesen(S){var L=S===AKT&&vorgelesen(S);if(!L){S.mit=false;if(S===AKT)ruhe(S);return}S.spricht=true;S.talk=L.mund;text(S,Math.max(S.n,root.AT3STIMME.zeichen(L,S.P.s)));root.requestAnimationFrame(function(){mitlesen(S)})}
function ruhe(S){S.spricht=false;S.talk=0;text(S,S.P.s.length)}
function stopp(){var S=AKT;if(!S)return;AKT=null;clearTimeout(S.uhr);if(S.io)S.io.disconnect();ruhe(S);if(S.gs4&&S.kennt)try{S.bild({id:S.g.id,weg:1}).then(function(r){if(r&&r.bild)r.bild.close()},function(){})}catch(e){}}
// noch einmal sprechen (Antippen); false, wenn keine Nahaufnahme da ist oder die Person nicht mehr spricht
function sag(){var S=AKT;if(!S||!S.bilder||S.m.stumm)return false;S.spricht=true;S.ab=S.t;text(S,0);if(root.requestAnimationFrame)root.requestAnimationFrame(function(){lausche(S)});return true}
function weiter(S,ms){S.uhr=setTimeout(function(){lauf(S)},ms)}
function lauf(S){if(S!==AKT)return;if(!S.cv.isConnected)return stopp();var n=jetzt();if(verdeckt(S)){S.z=n;if(!G4AUS&&S.frei&&S.bilder&&!S.cv.offsetParent){var cv=S.cv;stopp();cv.width=1;return}return weiter(S,300)}
 if(!G4AUS&&!root.AT3GESICHT&&!G4FERTIG){g4laden();S.z=n;return weiter(S,20)}
 if(S.bilder&&root.AT3Kampf&&root.AT3Kampf.dringend&&root.AT3Kampf.dringend()){S.z=n;return weiter(S,60)}      // GS4: Kämpfe und Heilung zuerst
 S.t+=Math.min(300,n-S.z);S.z=n;      // eigene Uhr: steht bei Pause und wenn der Kern beschäftigt ist, Mund und Text bleiben zusammen
 beginne(S);
 if(S.spricht&&!S.mit){var ts=S.t-S.ab;if(ts>=S.P.ende)ruhe(S);else{S.talk=mund(S.P,ts);text(S,stelle(S.P,ts))}}
 var s=S.t/1000,w={id:S.g.id,t:s,talk:S.talk,mood:stimmung(S.m,s),yaw:S.m.fest==='out'?0:Math.sin(s*.5+S.ph)*.3};if(!S.kennt)w.g=S.g;
 if(root.AT3GESICHT&&!G4AUS&&!eigen(S.g)){S.gs4=w.gs4=1;if(!S.leben)S.leben=root.AT3GESICHT.leben(S.wesen||root.AT3GESICHT.wesen(S.g,S.p));if(!S.m.stumm)w.ge=S.leben.schritt(s,S.spricht||!S.bilder);if(S.ku)ortVon(S,w)}
 S.bild(w).then(function(r){if(S!==AKT){if(r&&r.bild)r.bild.close();return}if(r&&r.fehlt&&!w.g){S.kennt=false;return weiter(S,0)}if(!r||!r.bild)throw new Error('kein Bild');
   S.kennt=true;lege(S,r.bild);r.bild.close();S.bilder++;S.kernMs=r.ms;var d=jetzt()-n;
   if(S.bilder===1){S.ersteMs=jetzt()-S.start;S.z=jetzt();if(!S.m.stumm&&!S.mit){S.spricht=true;S.ab=S.t+VORLAUF;text(S,0)}if(S.fertig)S.fertig(S)}
   weiter(S,Math.max((S.spricht||w.ge&&w.ge.n||w.kuU?TAKT_SPRICHT:TAKT)-d,d,4))})
  .catch(function(x){if(S!==AKT)return;stopp();if(S.fehler)S.fehler(x)})}
// GS5: Ort nachfragen (nicht während des Überblendens), beim ersten Bild sofort da
function ortVon(S,w){var u=S.kuAb==null?1:(S.t-S.kuAb)/BLENDE;if(u>=1){S.kuAb=null;if(S.kuNaechste==null||S.t>=S.kuNaechste){S.kuNaechste=S.t+500;var n='';try{n=S.ku()||''}catch(e){}
   if(S.kuJetzt==null)S.kuJetzt=n;else if(n!==S.kuJetzt){S.kuAlt=S.kuJetzt;S.kuJetzt=n;S.kuAb=S.t;u=0}}}
 w.ku=S.kuJetzt||'';if(S.kuAb!=null){w.kuAlt=S.kuAlt;w.kuU=Math.max(.01,u*u*(3-2*u))}}
// o = {cv (Leinwand 320 × 208), satz (Element für den Satz), text, g (stadtfigur gladiator), p (Person), bild(w) → Promise {bild, ms}, fertig(S), fehler(x)}
function zeige(o){stopp();var i,h=0,S={cv:o.cv,satz:o.satz,P:plan(o.text||''),g:o.g,m:mimik(o.p),bild:o.bild,fertig:o.fertig,fehler:o.fehler,p:o.p,wesen:o.wesen,frei:o.frei,ku:o.ku,t:0,z:jetzt(),start:jetzt(),ab:0,n:-1,talk:0,bilder:0,spricht:false,sicht:true,kennt:false};
 for(i=0;i<S.g.id.length;i++)h=h*31+S.g.id.charCodeAt(i)>>>0;S.ph=h%628/100;
 ersatz(S.cv);if(S.satz){S.satz.innerHTML=LEERSATZ;text(S,S.P.s.length)}
 if(root.IntersectionObserver){S.io=new root.IntersectionObserver(function(e){S.sicht=e[e.length-1].isIntersecting});S.io.observe(S.cv)}
 AKT=S;lauf(S);root.requestAnimationFrame(function(){lausche(S)});return S}
// GS4: dieselbe Person auf einer neu geschriebenen Karte: Leinwand tauschen, letztes Bild mitnehmen, weiterleben. false = ist gerade nicht zu sehen
function umzug(cv,id,ku){var S=AKT;if(!S||S.g.id!==id||!S.bilder)return false;cv.getContext('2d').drawImage(S.cv,0,0);S.cv=cv;if(S.io){S.io.disconnect();S.io.observe(cv)}S.sicht=true;if(ku){S.ku=ku;S.kuNaechste=null}return true}
function zustand(){var S=AKT;return S?{id:S.g.id,bilder:S.bilder,spricht:S.spricht,talk:S.talk,kernMs:S.kernMs,ersteMs:S.ersteMs,n:S.n,laenge:S.P.s.length,t:S.t,ku:S.kuJetzt,kuAn:S.kuAb!=null,geste:S.leben&&S.leben.n||'',gesten:S.leben&&S.leben.liste||[]}:null}
function geste(n){return !!(AKT&&AKT.leben&&AKT.leben.zeige(n,AKT.t/1000))}      // nur Prüfer und Tests
var A={AUS:AUS,W:W,H:H,ZUG:ZUG,mimik:mimik,stimmung:stimmung,plan:plan,stelle:stelle,mund:mund,zeige:zeige,stopp:stopp,sag:sag,zustand:zustand,umzug:umzug,geste:geste,gesten:g4laden,satz:function(S,n){if(S&&S.satz){S.n=-1;text(S,n)}}};
if(typeof module!=='undefined'&&module.exports)module.exports=A;else root.AT3NAH=A;
})(typeof self!=='undefined'?self:this);
