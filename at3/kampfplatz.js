// WAS DIE DATEI TUT: Kampfplätze von Arena Theory 3.0 (Phase KP, KAMPFPLATZ_FAHRPLAN.md): jede Arena bekommt innen eine eigene Kulisse statt immer der Sandgrube aus 1.0. Gerüst für alle fünf Arenen.
// Drei Teile in einer Datei:
//  · überall: wahl({klasse,stufe,stil,spiele,seed}) → welche Arena; einsetzen(text) → arena.js aus 1.0 als Text mit drei Anschlüssen (die Datei selbst bleibt unverändert; fehlt eine Stelle: null, alte Arena).
//  · Hintergrundkern (Worker): zeichnet Ränge, Boden, Wand, Brüstung (in dieser Reihenfolge) und die bewegten Teile einmal vor und schickt fertige Bilder. Hier laufen die Arenadateien kampfplatz/<id>.js (melde).
//    Beim Umschalten wird die alte Kulisse samt Speicher freigegeben (sonst klebt der Publikumskern sie wieder unter die Zuschauer).
//  · Kampffenster: starte(M,wahl) legt die Bilder in den Kampf. Bis sie da sind oder bei einem Fehler bleibt die alte Arena stehen. Im laufenden Kampf nur fertige Bilder, Bewegtes nur bei Einzug, Urteil und Sieg.
// Spielregeln: keine Wirkung. Feld bleibt das Oval aus sim.js; M.missionBackdrop bleibt leer (sonst würde das Feld eckig). Publikum: Bildchen, Haltungen und eigener Kern aus 1.0, nur die Sitzplätze sind neu.
// Angeschlossen in kampffenster.js (KP6): der Auftrag trägt platz {klasse, stufe, stil, spiele, seed}, ohne platz bleibt die Arena aus 1.0. Gemalt wird schon, während 1.0 noch lädt (male).
// Ansehen: node tools/kp-bild.cjs <id> alles. Zahlen sind Vorschläge (Regel 11). Notausschalter ?kp=0 (alle) und ?kp1=0 bis ?kp5=0 (aus).
// KP7: Zuschauer als Spielfiguren, kampfplatz/publikum.js. Abgenommen und an seit 22.12.2026 (KP7_FREI), Notausschalter ?kp7=0.
// KP8: Sand mit Relief, kampfplatz/sandrelief.js, Notausschalter ?kp8=0 (Sand wie vorher; auch wenn die Datei fehlt).
// KP9: schlichter, körniger Sand in allen fünf Arenen (H.glatt), ohne Relief, Spuren und Muster. An seit 24.12.2026, Notausschalter ?kp9=0 (Böden wie vorher, dann gilt wieder KP8).
(function(G){
'use strict';
var ARBEITER=typeof G.importScripts==='function'&&typeof G.document==='undefined';
// Maße in Punkten des großen Kampffelds. Das Bild reicht oben 260 und unten 240 Punkte über das Feld hinaus (Blick von der Südtribüne wie in 1.0).
var MASS={W:2080,H:1440,OBEN:260,UNTEN:240,FELD:{cx:1040,cy:784,rx:904,ry:516},VORN:1312};
var LISTE=[{id:'pit',nr:1,name:'Fighting Pit',voll:.35},{id:'sand',nr:2,name:'Sand Pit',voll:.45},{id:'mill',nr:3,name:'Bone Mill',voll:.6},{id:'ring',nr:4,name:'Blood Ring',voll:.75},{id:'amphi',nr:5,name:'Great Amphitheatre',voll:.9}];
var STILE=['holz','stein','lehm'],TEILE_MAX=12;

function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function hs(x,y,s){return mix(Math.imul(x|0,0x27d4eb2d)^Math.imul(y|0,0x165667b1)^Math.imul((s|0)+1,0x9e3779b9))/4294967296}
function rau(x,y,s){var i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var a=hs(i,j,s),b=hs(i+1,j,s),c=hs(i,j+1,s),d=hs(i+1,j+1,s);return a+(b-a)*u+(c-a+(a-b-c+d)*u)*v}

function wahl(o){o=o||{};var k=Math.max(1,Math.min(4,o.klasse|0||1)),i=k===1?((o.stufe|0)===1?0:1):k,e=LISTE[i];
 return{id:e.id,stil:STILE.indexOf(o.stil)>=0?o.stil:'stein',voll:Math.min(.95,e.voll+(o.spiele?.15:0)),spiele:o.spiele?1:0,seed:(o.seed>>>0)||1}}

// ── Anschlüsse in arena.js (1.0). Jede Stelle muss genau einmal vorkommen, sonst null ──
var STELLEN=[
 ['function arenaDraw(index,forced,noFront){',"function arenaDraw(index,forced,noFront){if(M.arenaKulisse){const publikum=(c,sync)=>{const alt=ctx,s0=CROWD.sync,v0=svBattle;ctx=c;CROWD.sync=!!sync;svBattle=true;try{drawCrowd(c,index,0,null);}finally{CROWD.sync=s0;ctx=alt;svBattle=v0;}};M.arenaPubl=publikum;if(arenaLayer){arenaLayer=null;arenaLayerKey='';standStill=null;standStillKey='';stageBmp?.close?.();stageBmp=null;stageBmpKey='';CROWD.key='';CROWD.layerKey='';CW.key='';}if(M.arenaKulisse(ctx,{ruhig:standsCalm(),publikum})){svFront=null;return;}}"],
 ['function seatsFor(index,level){',"function seatsFor(index,level){if(M.arenaPlaetze){const k='kp:'+M.arenaPlaetze.key;if(CROWD.key===k)return CROWD.people;const out=M.arenaPlaetze.liste,seen=new Set();CROWD.key=k;CROWD.people=out;CROWD.layerKey='';CW.key='';for(const p of out){const q=p.t+'|'+(p.back?1:0)+'|'+p.fan+'|'+(p.flag?1:0);if(seen.has(q))continue;seen.add(q);for(const pose of Object.keys(POSES))if(p.flag||POSES[pose].flag===undefined)personSprite(p,pose);}atlasFreeze();return out;}"],
 ['svBattle=false;M.battleOverlay?.(ctx,b);','if(M.arenaVorn)M.arenaVorn(ctx,W,H);svBattle=false;M.battleOverlay?.(ctx,b);']];
// KP7: Zuschauer als Spielfiguren (kampfplatz/publikum.js). Haltung und Miene nur für Figuren mit a.publ, sonst wirkungslos. Fehlt eine dieser Stellen, bleibt das Publikum aus 1.0 (publMalen fehlt dann)
var STELLEN7=[
 ['function expression(a){const g=a.g;','function expression(a){const g=a.g;if(a.publ)return a.publ.miene;'],
 ['if(FX){bodyLift=FX.lift(bodyLift);','if(a.publ)bodyLift+=a.publ.tief;if(FX){bodyLift=FX.lift(bodyLift);'],
 ['if(FX)torsoLean=FX.lean(torsoLean);','if(a.publ)torsoLean+=a.publ.vor;if(FX)torsoLean=FX.lean(torsoLean);'],
 ['if(FX)footTilt=FX.leg(side,hip,foot,knee,footTilt);','if(a.publ)M.publZug.bein(a,side,hip,foot,knee);if(FX)footTilt=FX.leg(side,hip,foot,knee,footTilt);'],
 ['const bothHands=w.twoHand&&!w.ammo','if(a.publ){M.publZug.arme(a,mainHand,offHand,head);limitArm(shoulders.r,mainHand);limitArm(shoulders.l,offHand);}const bothHands=w.twoHand&&!w.ammo'],
 // Malen außerhalb des laufenden Bilds: Kampfstand, Uhr, Zoom und Schalter nur für diesen Aufruf ersetzt und sofort zurückgesetzt (wie renderSimpleFigure). Dazu Lage und Verhalten des Publikums und das Freigeben der alten Bildbögen
 ['function renderLudusActors(context,actors){',"M.publQuelle=()=>hash2+'\\n'+crowdPose;M.publLage=()=>crowdContext();M.publAltFrei=()=>{CW.seq++;CW.key='';CW.ready=CW.busy=CW.merged=false;CW.bmp?.close?.();CW.bmp=null;CW.w?.terminate();CW.w=null;for(const p of ATLAS.pages)p.bmp?.close?.();ATLAS.pages=[];ATLAS.n=0;CROWD.sprites.clear();CROWD.layer=null;CROWD.layerKey='';CROWD.key='';CROWD.people=[];};M.publAltMB=()=>({boegen:ATLAS.pages.reduce((s,p)=>s+p.c.width*p.c.height*4,0)/1048576,kopien:ATLAS.pages.length?(ATLAS.pages.filter(p=>p.bmp).length+(CW.w&&CW.ready?ATLAS.pages.length:0))*1024*1012*4/1048576:0,ebenen:((CROWD.layer?1:0)+(CW.bmp?1:0)+(CW.w&&CW.ready?1:0))*1040*970*4/1048576});M.publMalen=(context,a,zug)=>{const old=ctx,b=save.battle,z=zoom,t=time,q=renderQuality,rt=M.renderTest,fd=M.figureDecor,um=M.mantle,zu=Math.random;ctx=context;save.battle=null;zoom=1;time=1;renderQuality=1;M.renderTest=undefined;M.publZug=zug;M.figureDecor=zug.deko;M.mantle=()=>zug.mantel||null;Math.random=()=>.5;try{drawGladiator(a);}finally{ctx=old;save.battle=b;zoom=z;time=t;renderQuality=q;M.renderTest=rt;M.figureDecor=fd;M.mantle=um;Math.random=zu;}};function renderLudusActors(context,actors){"]];
function ersetze(t,L){for(var i=0;i<L.length;i++){var s=L[i],p=t.split(s[0]);if(p.length!==2)return null;t=p.join(s[1])}return t}
function einsetzen(t,mitFiguren){t=ersetze(t,STELLEN);if(mitFiguren==null)mitFiguren=figurenAn();return t&&(mitFiguren&&ersetze(t,STELLEN7)||t)}

// ── Sitzplätze → Zuschauer im Format von 1.0 (kleines Maß 1040 × 720), Belegung und Aussehen fest aus dem Seed ──
function besetzen(P,w){var out=[],F=MASS.FELD;for(var n=0;n<P.length;n++){var p=P[n];if(hs(n,1,w.seed)>w.voll)continue;
  var a=p.blick!=null?p.blick:Math.atan2((p.y-F.cy)/F.ry,(p.x-F.cx)/F.rx),c=Math.cos(a),fan=c<-.86&&hs(n,2,w.seed)<.7?0:c>.86&&hs(n,3,w.seed)<.7?1:-1;
  out.push({x:p.x/2,y:p.y/2,ang:a,k:p.reihe|0,t:Math.floor(hs(n,4,w.seed)*16),fan:fan,flag:fan>=0&&hs(n,5,w.seed)<(w.spiele?.16:.07),seed:hs(n,6,w.seed)*Math.PI*2,ph:hs(n,7,w.seed)*3,i:n,back:p.hinten!=null?!!p.hinten:Math.sin(a)>.3,sp7:p.sp||0,s:p.gross||(p.y<1040?1:1.25)})}
 out.sort(function(p,q){return p.y-q.y});return out}

// ── Zeichenhilfen für die Arenadateien (alles in Feldpunkten, harte Kanten, keine halben Punkte) ──
function hilfe(w,tx){var H={w:w,stil:w.stil,voll:w.voll,seed:w.seed,MASS:MASS,TAU:Math.PI*2,hs:hs,rau:rau,noetig:tx};
 H.zufall=function(k){var s=mix(w.seed^Math.imul((k|0)+1,0x9e3779b9));return function(){s=(s+0x9e3779b9)>>>0;return mix(s)/4294967296}};
 H.t=function(n){return tx&&tx[n]!=null?String(tx[n]):'?'+n};
 H.leinwand=function(b,h){return new OffscreenCanvas(Math.max(1,Math.ceil(b)),Math.max(1,Math.ceil(h)))};
 H.R=function(g,x,y,b,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(b),Math.round(h))};
 H.ringpunkt=function(a,rx,ry){return[MASS.FELD.cx+Math.cos(a)*rx,MASS.FELD.cy+Math.sin(a)*ry]};
 H.oval=function(g,rx,ry,c,cx,cy){g.fillStyle=c;g.beginPath();g.ellipse(cx==null?MASS.FELD.cx:cx,cy==null?MASS.FELD.cy:cy,rx,ry,0,0,H.TAU);g.fill()};
 // KP9: schlichter Sand mit rauem Korn: ungleich große Körner und Krümel, einmal von links oben beleuchtet, mal gröber, mal feiner. Keine Spuren, keine Muster.
 // korn(x,y) = Helligkeit um 1, einmal je Bildpunkt (2 Feldpunkte) vorab gerechnet. glatt schreibt den gefärbten Punkt in q; c = Grundton, st = Stärke
 var KW=MASS.W>>1,KH=(MASS.H>>1)+1,KORN=null;
 function kornfeld(){var A=new Float32Array(KW*KH),K=new Float32Array(KW*KH),n=0,x,y;
  for(y=0;y<KH;y++)for(x=0;x<KW;x++,n++)A[n]=rau(x/2.3,y/1.7,122)*.8+rau(x/5.7+9,y/3.7,123)*1.15+hs(x,y,120)*.5;
  for(y=0,n=0;y<KH;y++)for(x=0;x<KW;x++,n++){var l=(x?A[n]-A[n-1]:0)*.55+(y?A[n]-A[n-KW]:0)*.8,grob=rau(x/46,y/27,124),h=hs(x,y,125),k=1+l*(.05+grob*.085)+(rau(x/21,y/12,126)-.5)*.045+(rau(x/150,y/90,121)-.5)*.05+(h-.5)*.035;
   if(h>.993)k+=.1;else if(h<.009)k-=.12;K[n]=k<.78?.78:k>1.16?1.16:k}
  return K}
 H.korn=function(x,y){if(!KORN)KORN=kornfeld();x=x>>1;y=y>>1;return KORN[(y<0?0:y>=KH?KH-1:y)*KW+(x<0?0:x>=KW?KW-1:x)]};
 H.glatt=function(x,y,c,q,st){var k=1+(H.korn(x,y)-1)*(st||1);q[0]=Math.min(255,c[0]*k);q[1]=Math.min(255,c[1]*k);q[2]=Math.min(255,c[2]*k);return q};
 // Fläche Punkt für Punkt: f(x,y) → [r,g,b] oder null (durchsichtig); px = Körnung (2 = fein wie die Figuren, 1 = feinster Punkt)
 H.flaeche=function(g,x0,y0,b,h,f,px){px=px||2;var B=Math.ceil(b/px),Z=Math.ceil(h/px),c=H.leinwand(B,Z),k=c.getContext('2d'),I=k.createImageData(B,Z),d=I.data,o=0;
  for(var y=0;y<Z;y++)for(var x=0;x<B;x++,o+=4){var v=f(x0+x*px,y0+y*px);if(v){d[o]=v[0];d[o+1]=v[1];d[o+2]=v[2];d[o+3]=255}}
  k.putImageData(I,0,0);var a=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;g.drawImage(c,x0,y0,B*px,Z*px);g.imageSmoothingEnabled=a};
 H.schrift=function(g,s,x,y,px,c,wo){g.font=(px||18)+'px "AT3 Text",monospace';g.textAlign=wo||'center';g.textBaseline='top';g.fillStyle=c||'#2a1d14';g.fillText(s,Math.round(x),Math.round(y))};
 // Sitzreihen im Oval: Reihen r=0…n-1, Halbachsen rx,ry der ersten Reihe, Abstände dx,dy; frei(x,y,winkel,reihe) → true lässt den Platz weg
 H.reihen=function(o){var P=[],S=o.abstand||27;for(var r=0;r<o.n;r++){var rx=o.rx+r*o.dx,ry=o.ry+r*o.dy;for(var a=(r%2)*.01;a<H.TAU;){var x=MASS.FELD.cx+Math.cos(a)*rx,y=MASS.FELD.cy+Math.sin(a)*ry,da=S/Math.hypot(rx*Math.sin(a),ry*Math.cos(a));
   if(x>12&&x<MASS.W-12&&y>-MASS.OBEN+16&&y<MASS.VORN+12&&!(o.frei&&o.frei(x,y,a,r)))P.push({x:x,y:y,blick:a,reihe:r});a+=da}}return P};
 return H}

var ARENA={};
function melde(A){if(!A||!A.id||typeof A.boden!=='function')throw new Error('Arena unvollständig');ARENA[A.id]=A}

// KP7: Plätze für Zuschauer in Kämpfergröße. H.figur sagt der Arenadatei, wie hoch (sitzend, stehend) und wie weit auseinander; ohne das Feld kommen die alten Plätze
var FIGUR={weit:1.28,steht:80,sitzt:66};
function figurenPlaetze(A,H){if(!A.plaetze||!H.w.kp7)return null;try{H.figur=FIGUR;return A.plaetze(H)}finally{H.figur=null}}
// ── Hintergrundkern: einmal zeichnen, Bilder schicken ──
async function zeichne(w){var A=ARENA[w.id];if(!A)return null;
 var tx={};try{tx=await (await fetch(w.basis+'sprache/kampfplatz-'+w.id+'-en.json'+w.v)).json();tx=tx.texte||tx}catch(e){}
 try{var ff=new FontFace('AT3 Text','url('+w.basis+w.schrift+')');G.fonts.add(await ff.load())}catch(e){}
 var H=hilfe(w,tx),t0=performance.now(),c=H.leinwand(MASS.W,MASS.H+MASS.OBEN+MASS.UNTEN),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.translate(0,MASS.OBEN);
 ['raenge','boden','wand'].forEach(function(n){if(A[n]){g.save();A[n](g,H);g.restore()}});
 var vorn=null;if(A.vorn){var vy=MASS.VORN-120,v=H.leinwand(MASS.W,MASS.H+MASS.UNTEN-vy),vg=v.getContext('2d');vg.imageSmoothingEnabled=false;vg.translate(0,-vy);A.vorn(vg,H);vorn=v.transferToImageBitmap()}
 var leben=[],bilder=[];(A.leben?A.leben(H):[]).slice(0,TEILE_MAX).forEach(function(T){var n=T.n||1,s=H.leinwand(T.b*n,T.h),q=s.getContext('2d');q.imageSmoothingEnabled=false;
  for(var i=0;i<n;i++){q.save();q.beginPath();q.rect(i*T.b,0,T.b,T.h);q.clip();q.translate(i*T.b,0);T.male(q,i);q.restore()}
  leben.push({x:T.x,y:T.y,b:T.b,h:T.h,n:n,fps:T.fps||6,pause:T.pause||0,vorn:!!T.vorn});bilder.push(s.transferToImageBitmap())});
 return{grund:c.transferToImageBitmap(),vorn:vorn,vornY:MASS.VORN-120,leben:leben,bilder:bilder,plaetze:A.plaetze?A.plaetze(H):[],plaetze7:figurenPlaetze(A,H),ms:Math.round(performance.now()-t0)}}
if(ARBEITER)G.onmessage=function(e){var w=e.data;Promise.resolve().then(function(){if(w.kp8)try{G.importScripts(w.basis+'kampfplatz/sandrelief.js'+w.v)}catch(x){w.kp8=0}G.importScripts(w.basis+'kampfplatz/'+(w.datei||w.id)+'.js'+w.v);return zeichne(w)}).then(function(r){if(!r){G.postMessage({leer:1});return}
 G.postMessage(r,[r.grund].concat(r.vorn?[r.vorn]:[],r.bilder))},function(x){G.postMessage({fehler:String(x&&x.stack||x)})})};

// ── Kampffenster ──
// o: {basis (Pfad zu dist/at3/), v ('?v=…'), schrift}. Ergebnis: Versprechen auf {ms,mb,leute,teile} oder null (alte Arena bleibt)
// KP7 an? Erst der Auftrag (w.kp7), dann die Adresse, sonst der Stand der Abnahme
var KP7_FREI=true;
function figurenAn(w){if(w&&w.kp7!=null)return!!w.kp7;var q=G.location&&G.location.search||'',a=/[?&]kp7=([01])(?![0-9])/.exec(q);return a?a[1]==='1':KP7_FREI}
// KP8 an? Sand mit Relief in diesen drei Arenen, Fighting Pit und Bone Mill bleiben. Erst der Auftrag (w.kp8), dann die Adresse
var RELIEF=['sand','ring','amphi','box'/* FS41 */];
// KP9 an? Glatter Sand überall. Erst der Auftrag (w.kp9, oder w.kp8 = ausdrücklich eine ältere Fassung), dann die Adresse
function glattAn(w){if(w.id==='box')return false;/* FS41: Muster, eigener Boden */if(w.kp9!=null)return!!w.kp9;return w.kp8==null&&!/[?&]kp9=0(?![0-9])/.test(G.location&&G.location.search||'')}
function reliefAn(w){if(glattAn(w)||RELIEF.indexOf(w.id)<0)return false;return w.kp8!=null?!!w.kp8:!/[?&]kp8=0(?![0-9])/.test(G.location&&G.location.search||'')}
// male: nur zeichnen lassen (geht vor dem Laden von 1.0) → {kern, bilder: Versprechen auf die Bilder oder null}. starte nimmt es als o.vor entgegen oder malt selbst.
function male(w,o){o=o||{};var basis=new URL(o.basis||'.',G.location.href).href,v=o.v||'',R={kern:null,basis:basis,v:v};w=Object.assign({},w,{kp7:figurenAn(w)?1:0,kp8:reliefAn(w)?1:0,kp9:glattAn(w)?1:0});
 R.bilder=new Promise(function(gut){var W;try{W=R.kern=new Worker(basis+'kampfplatz.js'+v)}catch(e){gut(null);return}
  function fertig(x){W.terminate();R.kern=null;gut(x)}
  W.onerror=function(e){console.warn('Kampfplatz:',e.message);fertig(null)};
  W.onmessage=function(e){var r=e.data;if(r.fehler)console.warn('Kampfplatz:',r.fehler);fertig(r.leer||r.fehler?null:r)};
  W.postMessage(Object.assign({},w,{basis:basis,v:v,schrift:o.schrift||SCHRIFT}))});return R}
function starte(M,w,o){o=o||{};ende(M);var V=o.vor||male(w,o);M.arenaPlatzKern=V;
 return V.bilder.then(function(r){if(M.arenaPlatzKern!==V)return null;M.arenaPlatzKern=null;if(!r)return null;lege(M,w,r);if(r.plaetze7)figuren(M,w,r.plaetze7,V.basis,V.v);
  return{ms:r.ms,leute:M.arenaPlaetze.liste.length,plaetze:r.plaetze.length,teile:r.leben.length}})}
function aus(w,q){var e=LISTE.filter(function(a){return a.id===w.id})[0];return new RegExp('[?&]kp'+(e?e.nr:'')+'?=0(?![0-9])').test(q||'')}
var SCHRIFT='fonts/at3-text-vt323.woff';
// Zwei Größen (gemessen 22.12.2026): das feine Bild bei jedem Bild zu verkleinern kostet das Drei- bis Achtfache. Nah das feine Bild ohne Glätten, weiter weg eine einmal sauber verkleinerte Fassung (KLEIN).
var KLEIN=.72;
function fein(c){var T=c.getTransform();return Math.hypot(T.a,T.b)/2>=KLEIN}
function halb(b){var c=new OffscreenCanvas(b.width/2,b.height/2),g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(b,0,0,c.width,c.height);return c}
// Sichtbarer Ausschnitt in Feldpunkten (großes Maß); c ist auf 1040 × 720 je Feld gestellt
function blick(c){var T=c.getTransform(),W=c.canvas.width,Z=c.canvas.height;if(T.b||T.c||!T.a||!T.d)return null;return[-T.e/T.a*2,-T.f/T.d*2,(W-T.e)/T.a*2,(Z-T.f)/T.d*2]}
// Liegt der Ausschnitt ganz auf dem Boden, werden Zuschauer und Brüstung gar nicht erst angefasst
function nurBodenFeld(v){if(!v)return false;var F=MASS.FELD,a=Math.max(Math.abs(v[0]-F.cx),Math.abs(v[2]-F.cx))/F.rx,b=Math.max(Math.abs(v[1]-F.cy),Math.abs(v[3]-F.cy))/F.ry;return a*a+b*b<1}
function lege(M,w,r){var TOP=MASS.OBEN/2,leute=null,ganzK=null,grundK=halb(r.grund),vornK=r.vorn?halb(r.vorn).transferToImageBitmap():null,ruhig=false,neu=null;
 M.arenaPlaetze={key:w.id+':'+w.seed+':'+w.voll,liste:besetzen(r.plaetze,w)};var voll=M.arenaPlaetze.liste.length>0;
 function teile(c,vorn){var t=performance.now()/1000;r.leben.forEach(function(T,i){if(T.vorn!==vorn)return;var d=T.n/T.fps,p=(t+hs(i,9,w.seed)*7)%(d+T.pause),k=p<d?Math.floor(p*T.fps):0;c.drawImage(r.bilder[i],k*T.b,0,T.b,T.h,T.x/2,T.y/2,T.b/2,T.h/2)})}
 // Zuschauer als Standbild und die kleine Fassung mit ihnen darin: einmal, beim ersten ruhigen Bild (wie das Standbild in 1.0)
 function standbild(o){var s=new OffscreenCanvas(1040,970),k=s.getContext('2d');k.imageSmoothingEnabled=false;k.translate(0,130);if(voll)o.publikum(k,true);leute=s.transferToImageBitmap();
  var g=new OffscreenCanvas(1040,970),q=g.getContext('2d');q.drawImage(grundK,0,0);q.drawImage(leute,0,0);if(ganzK)ganzK.close();ganzK=g.transferToImageBitmap()}
 // KP7: Das neue Publikum meldet sich mit seiner halben Fassung (ruhige Haltung). Sie ersetzt das alte Standbild; das zweite Zuschauerbild (leute) entfällt
 M.arenaFigurenAn=function(P){neu=P;M.arenaPublikum=P;P.grob=function(b){var g=new OffscreenCanvas(1040,970),q=g.getContext('2d');q.drawImage(grundK,0,0);q.drawImage(b,0,0);if(ganzK)ganzK.close();ganzK=g.transferToImageBitmap();if(leute){leute.close();leute=null}};
  P.unter=function(q,x,y,b,h){q.drawImage(r.grund,x,y+MASS.OBEN,b,h,0,0,b,h)};return P.fertig};
 function mitFiguren(c){var F=fein(c),v=blick(c),nurBoden=w.dicht?function(){return false}:nurBodenFeld;/* FS41: im Boxring steht das Publikum mitten im Feld */if(ruhig&&!F){c.drawImage(ganzK,0,-TOP);neu.leeren();return}
  var B=nurBoden(v);if(ruhig&&!B&&neu.standbild(c,v))return;      // ruhig und nah: Boden und Zuschauer sind schon ein Bild
  if(F)c.drawImage(r.grund,0,-TOP,1040,970);else c.drawImage(grundK,0,-TOP);if(!ruhig)teile(c,false);if(B)return;
  if(!neu.zeichne(c,v,ruhig,F))c.drawImage(ganzK,0,-TOP)}      // Kamera gesprungen: ein, zwei Bilder lang die halbe Fassung, nie leere Ränge
 M.arenaKulisse=function(c,o){ruhig=o.ruhig;c.imageSmoothingEnabled=false;if(neu&&neu.bereit){mitFiguren(c);return true}var F=fein(c);if(ruhig&&(!ganzK||voll&&!leute))standbild(o);
  if(ruhig&&!F){c.drawImage(ganzK,0,-TOP);return true}
  if(F)c.drawImage(r.grund,0,-TOP,1040,970);else c.drawImage(grundK,0,-TOP);
  if(!ruhig)teile(c,false);if(!voll||!w.dicht&&nurBodenFeld(blick(c)))return true;
  if(ruhig)c.drawImage(leute,0,-TOP);else o.publikum(c,false);return true};
 M.arenaVorn=function(c,W,Hh){c.save();c.scale(W/1040,Hh/720);c.imageSmoothingEnabled=false;var v=blick(c);
  if(r.vorn&&!(v&&v[3]<r.vornY)){if(fein(c))c.drawImage(r.vorn,0,r.vornY/2,1040,r.vorn.height/2);else c.drawImage(vornK,0,r.vornY/2)}
  if(!ruhig)teile(c,true);c.restore()};
 M.arenaPlatzMB=function(){return+([r.grund,r.vorn,grundK,vornK,leute,ganzK].concat(r.bilder).reduce(function(s,b){return s+(b?b.width*b.height*4:0)},0)/1048576+(neu?neu.mb():0)).toFixed(1)};
 M.arenaPlatzFrei=function(){if(neu)neu.frei();[r.grund,r.vorn,vornK,leute,ganzK].concat(r.bilder).forEach(function(b){if(b&&b.close)b.close()});grundK.width=1}}
// KP7: neues Publikum dazuladen; bis es fertig ist oder bei einem Fehler bleiben die Zuschauer aus 1.0
var figurenLader=null;
function figuren(M,w,P,basis,v){if(!M.publMalen||!M.arenaFigurenAn||typeof document==='undefined')return;var an=M.arenaFigurenAn,url=basis+'kampfplatz/publikum.js'+v;
 if(!figurenLader)figurenLader=new Promise(function(gut){if(G.AT3PUBLIKUM)return gut();var s=document.createElement('script');s.src=url;s.onload=gut;s.onerror=function(){figurenLader=null;gut()};document.head.appendChild(s)});
 M.arenaFigurenBereit=figurenLader.then(function(){if(M.arenaFigurenAn!==an||!G.AT3PUBLIKUM)return false;return an(G.AT3PUBLIKUM.starte({M:M,w:w,plaetze:P,besetzen:besetzen,steht:w.id==='pit'||!!w.steht/* FS41 */,url:url}))})}
function ende(M){M.arenaFigurenAn=null;M.arenaFigurenBereit=null;M.arenaPublikum=null;if(M.arenaPlatzKern){if(M.arenaPlatzKern.kern)M.arenaPlatzKern.kern.terminate();M.arenaPlatzKern=null}if(M.arenaPlatzFrei)M.arenaPlatzFrei();M.arenaKulisse=M.arenaPlaetze=M.arenaVorn=M.arenaPlatzFrei=M.arenaPlatzMB=null}

var API={LISTE:LISTE,STILE:STILE,MASS:MASS,wahl:wahl,einsetzen:einsetzen,melde:melde,besetzen:besetzen,male:male,aus:aus,starte:starte,ende:ende,hilfe:hilfe};
if(typeof module!=='undefined'&&module.exports)module.exports=API;G.AT3KAMPFPLATZ=API;
})(typeof self!=='undefined'?self:this);
