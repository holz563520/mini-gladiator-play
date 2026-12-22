// WAS DIE DATEI TUT: Gerüst der neuen Kampfkarten draußen (Phase KF, KAMPFKARTEN_FAHRPLAN.md; self.AT3KAMPFKARTE). Jeder der 18 Schauplätze aus fangplatz.js bekommt eine eigene Datei kampfkarte/<id>.js,
// 2080 × 1440 echte Bildpunkte. Tür nach außen bleibt fangplatz.js (lesen, ort, maler, hindernisse, start, zeichner, schieb, imKampf): Fernrohr und Kampffenster merken nichts davon.
// Zwei Teile in einer Datei:
//  · überall (auch Kampfkern und Node, ohne Zeichenfläche): melde(Karte), karte(id) → {dinge(b)} oder null (Datei leer, nicht geladen oder ?kf1=0 bis ?kf18=0), lade(id).
//  · Hintergrundkern (Worker, je Schauplatz einmal, danach beendet): malt zuerst die alte Machart in der neuen Größe (Ersatz, steht sofort), dann die neue Karte, und schickt fertige Bilder.
// Eine Karte meldet sich so an; H = Werkzeugkasten (unten hilfe, dazu alles aus kampfplatz.js), b = Beschreibung aus fangplatz.js. Alle Maße in Feldpunkten 0–2080 × 0–1440, ein Mann ist 81 Punkte hoch:
//   self.AT3KAMPFKARTE.melde({id:'wald',
//    dinge(b,H) → [{x,y,r,hp,…}]    Hindernisse und andere hohe Dinge, Fuß bei x,y. Reine Rechnung: hier hat H nur hs, rau, zufall, MASS, TAU, wegY, nass. r und hp > 0 = steht im Weg (höchstens 14; was Startplätze oder
//                                   den freien Weg in der Mitte versperrt, fällt weg). Ohne r nur Zierde: außerhalb der Kampffläche aufstellen, darüber malt niemand halb durchsichtig. mb, mh = Platz fürs Bild (Vorgabe 640 × 720)
//    ferne(g,b,H), boden(g,b,H)     Horizont (Zeile 0 bis MASS.HORIZONT) und Boden, samt Wasser, Weg und Schnee aus b (H.nass, H.wegY)
//    male(g,ding,b,H)               ein hohes Ding, Fuß bei 0,0. Schlagschatten legt das Gerüst selbst (ding.schatten=false: keiner)
//    kram(b,H) → [{x,y,male(g)}]    bis 60 Kleinigkeiten, Fuß bei 0,0, ohne Wirkung
//    vorn(g,b,H)                    Vordergrund vor den Figuren, nur ab Zeile MASS.VORN
//    licht(b) → {richtung:[x,y] Schattenversatz je Punkt Höhe, farbe:[r,g,b] 0–1, quellen:[{x,y,r,farbe:[r,g,b],kraft}]}   freiwillig, sonst das Licht aus fangplatz.js
//    leben(b,H) → [{x,y,b,h,n,fps,pause,vorn,hell,male(g,i)}]   höchstens 12 bewegte Teile, liegen auf dem Boden (vorn:true vor den Figuren); hell:true leuchtet nachts selbst });
// Nie Math.random, nur H.zufall(nr), H.hs, H.rau: gleicher Fundort = gleiche Karte. Schilder: H.t(schlüssel) aus sprache/kampfkarte-<id>-en.json. Fehler in einer Karte: Meldung in der Konsole, der Ersatz bleibt stehen.
// Kosten: im Hauptkern nur fertige Bilder. Nah das feine Bild, weiter weg eine einmal verkleinerte Fassung (wie kampfplatz.js). Prüfen: tools/kf-bild.cjs. Notausschalter ?kf=0 (alles wie vorher), ?kf1=0 bis ?kf18=0.
// Betriebe (RZ2): trägt b ein Feld betrieb, kommt die Karte aus betriebplatz.js (malkarte): dieselbe Schnittstelle, dazu haufen(H) (drei Füllstände je Ware), der Boden unter den Haufen (leer) und himmel (Himmel bleibt hell gemalt).
(function(G){
'use strict';
var ARBEITER=typeof G.importScripts==='function'&&typeof G.document==='undefined',Q=G.location&&G.location.search||'';
var MASS={W:2080,H:1440,FELD:[220,380,1860,1210],MITTE:[1040,796],HORIZONT:192,VORN:1290};
var LISTE=['wald','grasland','steppe','busch','savanne','wueste','regenwald','sumpf','mangroven','tundra','gebirge','schnee','strand','gasse','markt','dorf','hof','friedhof'];      // Reihenfolge = KF1 bis KF18
var TEILE=12,KRAM=60,KLEIN=.72,WARTE=15000;
var KARTEN={},an={};
function stamm(id){return String(id).replace(/2$/,'')}      // „wald2“ = zweite Fassung von „wald“ (KF1b), gleiche Schnittstelle, eigene Datei und eigene Schilder; welche kommt, steht in b.f (fangplatz.js datei)
function aus(id){var n=LISTE.indexOf(stamm(id))+1;return n<1||new RegExp('[?&]kf'+n+'=0(?![0-9])').test(Q)}
function melde(A){if(!A||LISTE.indexOf(stamm(A.id))<0||typeof A.dinge!=='function'||typeof A.boden!=='function'||typeof A.male!=='function')throw new Error('Kampfkarte unvollständig: '+(A&&A.id));KARTEN[A.id]=A}
function karte(id){var A=KARTEN[id];return A&&!aus(id)?{id:id,dinge:function(b){return A.dinge(b,rechner(b))||[]}}:null}

// ── Rechnen ohne Zeichenfläche (gleiche Formeln wie fangplatz.js und kampfplatz.js) ──
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function hs(x,y,s){return mix(Math.imul(x|0,0x27d4eb2d)^Math.imul(y|0,0x165667b1)^Math.imul((s|0)+1,0x9e3779b9))/4294967296}
function rau(x,y,s){var i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var a=hs(i,j,s),b=hs(i+1,j,s),c=hs(i,j+1,s),d=hs(i+1,j+1,s);return a+(b-a)*u+(c-a+(a-b-c+d)*u)*v}
function zufall(seed){return function(k){var s=mix((seed>>>0)^Math.imul((k|0)+1,0x9e3779b9));return function(){s=(s+0x9e3779b9)>>>0;return mix(s)/4294967296}}}
function FP(){return G.AT3FANGPLATZ}
function rechner(b){return{MASS:MASS,TAU:Math.PI*2,hs:hs,rau:rau,zufall:zufall(b.seed),wegY:function(x){return FP().wegY(b,x)},nass:function(x,y){return FP().nass(b,x,y)}}}      // wegY: Mitte des Wegs, nass > 0: Punkt liegt im Wasser

// ── Laden der Kartendatei auf der Seite ──
function lade(id){if(LISTE.indexOf(stamm(id))<0||aus(id)||KARTEN[id]||!G.document)return Promise.resolve();return an[id]||(an[id]=new Promise(function(ja){var s=document.createElement('script');s.src=basis+'kampfkarte/'+id+'.js'+version;s.onload=ja;
 s.onerror=function(){an[id]=null;console.warn('Kampfkarte fehlt: '+id);ja()};document.head.appendChild(s)}))}
var hier=G.document&&G.document.currentScript&&G.document.currentScript.src||'',basis=hier.replace(/[^/]*$/,'')||'',version=(hier.match(/\?.*$/)||['?v=ae972deb'])[0];

// ── Werkzeugkasten zum Malen (Hintergrundkern): alles aus kampfplatz.js, dazu Umriss, Schlagschatten, ausgefranste Übergänge ──
function hilfe(b,tx){var H=Object.assign(G.AT3KAMPFPLATZ.hilfe({seed:b.seed},tx),rechner(b));H.b=b;delete H.ringpunkt;delete H.reihen;delete H.oval;
 H.ellipse=function(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,H.TAU);g.fill()};
 H.rgb=function(s){return[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)]};
 // kleines Bild b × h, Nullpunkt bei ax,ay: H.bild(80,120,40,110,g=>…) → {c,ax,ay}; H.setze(g,B,x,y) stellt es mit dem Nullpunkt auf x,y
 H.bild=function(br,ho,ax,ay,f){var c=H.leinwand(br,ho),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.save();g.translate(ax,ay);f(g);g.restore();return{c:c,ax:ax,ay:ay}};
 H.setze=function(g,B,x,y){g.drawImage(B.c,Math.round(x-B.ax),Math.round(y-B.ay))};
 // dunkler, leicht unruhiger Umriss um alles Deckende (dick 1 oder 2 Punkte); am Bildrand Platz dafür lassen
 H.umriss=function(B,farbe,dick){var c=B.c||B,g=c.getContext('2d'),w=c.width,h=c.height,I=g.getImageData(0,0,w,h),d=new Uint32Array(I.data.buffer),q=H.rgb(farbe||'#1c130c'),F=(0xff000000|q[2]<<16|q[1]<<8|q[0])>>>0;
  for(var n=0;n<(dick||2);n++){var L=[];for(var y=1;y<h-1;y++)for(var x=1;x<w-1;x++){var p=y*w+x;if(d[p]>>>24>127)continue;if(d[p-1]>>>24>127||d[p+1]>>>24>127||d[p-w]>>>24>127||d[p+w]>>>24>127)if(!n||hs(x>>2,y>>2,b.seed)<.72)L.push(p)}for(var i=0;i<L.length;i++)d[L[i]]=F}
  g.putImageData(I,0,0);return B};
 // Schlagschatten eines Bilds am Fußpunkt x,y; richtung wie in licht(b)
 H.schatten=function(g,B,x,y,richtung,kraft){var r=richtung||licht(null,b).richtung,s=H.leinwand(B.c.width,B.c.height),k=s.getContext('2d');k.drawImage(B.c,0,0);k.globalCompositeOperation='source-in';k.fillStyle='#0c0a14';k.fillRect(0,0,s.width,s.height);
  g.save();g.globalAlpha=kraft==null?.34:kraft;g.imageSmoothingEnabled=false;g.transform(1,0,-r[0],-r[1],x-B.ax+B.ay*r[0],y+B.ay*r[1]);g.drawImage(s,0,0);g.restore()};
 // ausgefranster Rand: d = Abstand zur Grenze (> 0 innen), breite = wie weit es franst → true, wenn der Punkt noch dazugehört
 H.franse=function(d,breite,x,y,s){return d+(rau(x/breite*1.4,y/breite*1.8,s)-.5)*2*breite+(hs(x>>1,y>>1,s+1)-.5)*breite*.5>0};
 return H}
function licht(A,b){var L=A&&A.licht&&A.licht(b)||{},V=FP().lichtVon(b);return{richtung:L.richtung||{tag:[.42,.2],abend:[1.05,.24],nacht:[.3,.18]}[b.zeit]||[.42,.2],farbe:L.farbe||[V[0],V[1],V[2]].map(function(v){return Math.min(1,v)}),quellen:L.quellen||[],himmel:L.himmel}}

// ── Hintergrundkern ──
// Licht auf ein Bild legen, dessen linke obere Ecke im Feld bei x0,y0 liegt. Deckkraft bleibt.
function belichte(H,c,x0,y0,L,deckend){var f=L.farbe;if(f[0]>=1&&f[1]>=1&&f[2]>=1&&!L.quellen.length)return c;function s(v){return'rgb('+v.map(function(q){return Math.max(0,Math.min(255,Math.round(q*255)))}).join()+')'}
 var K=4,l=H.leinwand(c.width/K+1,c.height/K+1),k=l.getContext('2d'),alt=null,g=c.getContext('2d');k.fillStyle=s(f);k.fillRect(0,0,l.width,l.height);
 if(L.himmel&&y0<150){var hv=k.createLinearGradient(0,(80-y0)/K,0,(150-y0)/K);hv.addColorStop(0,'rgba(255,255,255,1)');hv.addColorStop(1,'rgba(255,255,255,0)');k.fillStyle=hv;k.fillRect(0,0,l.width,Math.ceil((150-y0)/K))}k.globalCompositeOperation='lighter';
 L.quellen.forEach(function(q){var x=(q.x-x0)/K,y=(q.y-y0)/K,r=q.r/K;if(x<-r||y<-r||x>l.width+r||y>l.height+r)return;var v=k.createRadialGradient(x,y,0,x,y,r),w=(q.farbe||[1,.75,.4]).map(function(z){return z*(q.kraft||1)});v.addColorStop(0,s(w));v.addColorStop(.45,s(w.map(function(z){return z*.42})));v.addColorStop(1,'rgb(0,0,0)');k.fillStyle=v;k.fillRect(x-r,y-r,2*r,2*r)});
 if(!deckend){alt=H.leinwand(c.width,c.height);alt.getContext('2d').drawImage(c,0,0)}
 g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='multiply';g.imageSmoothingEnabled=true;g.drawImage(l,0,0,l.width*K,l.height*K);if(alt){g.globalCompositeOperation='destination-in';g.drawImage(alt,0,0)}g.restore();return c}
function rand(c){var w=c.width,h=c.height,d=new Uint32Array(c.getContext('2d').getImageData(0,0,w,h).data.buffer),x0=w,x1=-1,y0=h,y1=-1;for(var y=0;y<h;y++)for(var x=0;x<w;x++)if(d[y*w+x]>>>24>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;y1=y}return x1<0?null:[x0,y0,x1-x0+1,y1-y0+1]}
function halbiere(H,c){var h=H.leinwand(c.width/2,c.height/2),g=h.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(c,0,0,h.width,h.height);return h.transferToImageBitmap()}
function teil(H,c,r){var k=H.leinwand(r[2],r[3]);k.getContext('2d').drawImage(c,-r[0],-r[1]);return k}
async function male(A,b,w){var t0=performance.now(),tx={};for(var tn of A.texte||['kampfkarte-'+A.id])if(tn)try{var a=await fetch('sprache/'+tn+'-en.json'+w.v);if(a.ok){a=await a.json();tx=Object.assign({},a.texte||a,tx)}}catch(e){}
 try{var ff=new FontFace('AT3 Text','url(fonts/at3-text-vt323.woff)');G.fonts.add(await ff.load())}catch(e){}
 var H=hilfe(b,tx);if(A.werkzeug)A.werkzeug(H);var L=licht(A,b),c=H.leinwand(MASS.W,MASS.H),g=c.getContext('2d',{alpha:false});g.imageSmoothingEnabled=false;
 ['ferne','boden'].forEach(function(n){if(A[n]){g.save();A[n](g,b,H);g.restore()}});
 // Hohes und Kleinigkeiten von hinten nach vorn; erst alle Schatten, damit keiner über ein Nachbarding fällt
 var steht={};FP().hindernisse(b).forEach(function(o){steht[o.nr]=1});
 var D=A.dinge(b,rechner(b)).map(function(o,nr){if(o.r&&o.hp>0&&!steht[nr])return null;var mb=o.mb||640,mh=o.mh||720;return{x:o.x,y:o.y,nr:nr,o:o,B:H.bild(mb,mh,mb>>1,mh-Math.min(160,mh>>2),function(q){A.male(q,o,b,H)})}}).filter(Boolean),
  K=(A.kram?A.kram(b,H):[]).slice(0,KRAM).map(function(k){return{x:k.x,y:k.y,k:k}});
 var HA=D.filter(function(d){return d.o.art==='haufen'&&d.o.geruest}),leer=[];
 if(HA.length){var cl=H.leinwand(MASS.W,MASS.H),gl=cl.getContext('2d',{alpha:false});gl.imageSmoothingEnabled=false;gl.drawImage(c,0,0);stelle(gl,D.filter(function(d){return HA.indexOf(d)<0}));belichte(H,cl,0,0,L,true);leer=HA.map(function(d){var r=[d.x-70,d.y-90,230,130];return{x:r[0],y:r[1],bild:teil(H,cl,r).transferToImageBitmap()}});cl.width=1}
 stelle(g,D);
 function stelle(g,D){D.forEach(function(d){if(d.o.schatten!==false)H.schatten(g,d.B,d.x,d.y,L.richtung)});
 D.concat(K).sort(function(p,q){return p.y-q.y}).forEach(function(d){if(d.B)return H.setze(g,d.B,d.x,d.y);g.save();g.translate(Math.round(d.x),Math.round(d.y));d.k.male(g);g.restore()})}
 belichte(H,c,0,0,L,true);
 var halb=halbiere(H,c);
 var vorn=null,vornK=null;if(A.vorn){var v=H.leinwand(MASS.W,MASS.H-MASS.VORN),vg=v.getContext('2d');vg.imageSmoothingEnabled=false;vg.save();vg.translate(0,-MASS.VORN);A.vorn(vg,b,H);vg.restore();belichte(H,v,0,MASS.VORN,L);vornK=halbiere(H,v);vorn=v.transferToImageBitmap()}
 // Ausschnitte der Dinge, die jemanden verdecken können; werden es zu viele, in halber Größe
 var hoch=[],punkte=0;D.forEach(function(d){if(!steht[d.nr])return;var r=rand(d.B.c);if(!r||r[3]<(d.o.geruest?20:40))return;punkte+=r[2]*r[3];hoch.push({nr:d.nr,r:r,d:d})});var eng=punkte>1.4e6?.5:1;
 hoch=hoch.map(function(e){var x=Math.round(e.d.x-e.d.B.ax)+e.r[0],y=Math.round(e.d.y-e.d.B.ay)+e.r[1],k=belichte(H,teil(H,e.d.B.c,e.r),x,y,L);if(eng<1){var q=H.leinwand(k.width*eng,k.height*eng);q.getContext('2d').drawImage(k,0,0,q.width,q.height);k=q}return{nr:e.nr,x:x,y:y,b:e.r[2],h:e.r[3],bild:k.transferToImageBitmap()}});
 var leben=(A.leben?A.leben(b,H):[]).slice(0,TEILE).map(function(T){var n=T.n||1,s=H.leinwand(T.b*n,T.h),q=s.getContext('2d');q.imageSmoothingEnabled=false;for(var i=0;i<n;i++){q.save();q.beginPath();q.rect(i*T.b,0,T.b,T.h);q.clip();q.translate(i*T.b,0);T.male(q,i);q.restore()}
  if(!T.hell){var l1={richtung:L.richtung,farbe:L.farbe,quellen:[]};L.quellen.forEach(function(z){for(var i=0;i<n;i++)l1.quellen.push(Object.assign({},z,{x:z.x-T.x+i*T.b,y:z.y-T.y}))});belichte(H,s,0,0,l1)}
  return{x:T.x,y:T.y,b:T.b,h:T.h,n:n,fps:T.fps||6,pause:T.pause||0,vorn:!!T.vorn,bild:s.transferToImageBitmap()}});
 var stapel=(A.haufen?A.haufen(H):[]).map(function(e){return{w:e.w,bilder:e.bilder.map(function(q){return q.c.transferToImageBitmap()}),ax:e.bilder[0].ax,ay:e.bilder[0].ay}});
 return{art:'karte',leer:leer,stapel:stapel,grund:c.transferToImageBitmap(),klein:halb,vorn:vorn,vornK:vornK,hoch:hoch,leben:leben,ms:Math.round(performance.now()-t0)}}
var tagbild=null;      // Punkte des Ersatzbilds bei Tag: betriebzeichner.js nimmt sie als Boden, statt noch einmal zu rechnen
function ersatz(b){var t0=performance.now(),m=FP().groesse(b),P=FP().punkte(b);if(b.betrieb&&b.zeit==='tag'&&!b.notbild)tagbild=P;var c=new OffscreenCanvas(m.B,m.Z);c.getContext('2d',{alpha:false}).putImageData(new ImageData(new Uint8ClampedArray(P.buffer),m.B,m.Z),0,0);return{art:'ersatz',bild:c.transferToImageBitmap(),ms:Math.round(performance.now()-t0)}}
async function arbeit(e){var w=e.data,b=w.b,v=w.v,ich=G.onmessage;Q=w.suche||'';G.window=G;
 G.importScripts('fangplatz.js'+v,'../welt-natur.js'+v);G.MG=G.MG||{};G.Debt=G.Debt||{ART:2,rng32:function(s){return zufall(s)(0)}};G.importScripts('../outside-art.js'+v);
 var id=FP().datei(b);if(b.k!==0&&b.g===2&&!aus(id))try{G.importScripts('kampfkarte/'+id+'.js'+v)}catch(x){G.postMessage({art:'fehler',text:String(x&&x.stack||x)})}
 var BP=null;if(b.betrieb&&b.g>1){G.importScripts('betriebplatz.js'+v,'betriebzeichner.js'+v,'raubladen.js'+v);BP=G.AT3BETRIEBPLATZ;BP.suche(Q);if(BP.gilt(b)&&b.k!==0)try{G.importScripts('betrieb/'+b.betrieb+'.js'+v)}catch(x){G.postMessage({art:'fehler',text:String(x&&x.stack||x)})}if(!BP.gilt(b))BP=null}
 var A=BP?BP.malkarte(b):karte(id)&&KARTEN[id],r=ersatz(b);r.ende=!A;G.postMessage(r,[r.bild]);if(!A)return;
 G.importScripts('kampfplatz.js'+v);G.onmessage=ich;
 if(BP)try{r=await male(A,b,w)}catch(x){G.postMessage({art:'fehler',text:String(x&&x.stack||x)});r=ersatz(Object.assign({},b,{notbild:1}));r.ende=true;return G.postMessage(r,[r.bild])}else r=await male(A,b,w);
 G.postMessage(r,[r.grund,r.klein].concat(r.vorn?[r.vorn,r.vornK]:[],r.hoch.map(function(x){return x.bild}),r.leben.map(function(x){return x.bild}),r.leer.map(function(x){return x.bild}),r.stapel.reduce(function(l,x){return l.concat(x.bilder)},[])))}
if(ARBEITER)G.onmessage=function(e){arbeit(e).catch(function(x){G.postMessage({art:'fehler',ende:true,text:String(x&&x.stack||x)})})};

// ── Seite: Maler wie in fangplatz.js. schritt() fragt nur nach; fertig = es steht ein Bild (Ersatz oder Karte), karte = die neue Karte ist da ──
// Derselbe Schauplatz wird nur einmal gemalt: Das Kampffenster bekommt denselben Maler wie das Fernrohr davor. Ohne Hintergrundkern malt fangplatz.js in Häppchen auf der Seite.
var letzter=null;
function schluessel(b){return JSON.stringify(b)}
function maler(b){var k=schluessel(b);if(letzter&&letzter.k===k&&!letzter.weg)return letzter;var m=FP().groesse(b),kern=null,lokal=null,K=null,t0=performance.now(),
 M={k:k,bild:null,punkte:null,fertig:false,karte:false,laengster:0,ms:{},weg:false,anteil:function(){return M.fertig?1:lokal?lokal.anteil():Math.min(.95,(performance.now()-t0)/1500)},plan:function(){return null},
  schritt:function(ms){if(M.fertig||M.weg)return true;if(!lokal&&(ms>=1e6||performance.now()-t0>WARTE))aufSeite();if(lokal){lokal.schritt(ms);M.bild=lokal.bild;M.laengster=lokal.laengster;M.fertig=lokal.fertig}return M.fertig},
  zeichne:zeichne,vorn:vorn,ueber:ueber,ganz:ganz,mb:mb,frei:frei,leer:leer,haufen:haufen};
 function schluss(){if(kern){kern.terminate();kern=null}ruf()}
 function aufSeite(){if(lokal||M.bild)return;schluss();lokal=FP().maler(b.betrieb?Object.assign({},b,{notbild:1}):b,false,true)}
 var warten=[];function ruf(){var w=warten;warten=[];w.forEach(function(f){f(M)})}
 function ganz(){return new Promise(function(ja){if(!kern)ja(M);else warten.push(ja)})}      // erfüllt, sobald der Hintergrundkern nichts mehr liefert
 try{kern=new Worker(basis+'kampfkarte.js'+version);kern.onerror=function(e){console.warn('Kampfkarte:',e.message);if(M.bild)schluss();else aufSeite()};
  kern.onmessage=function(e){var r=e.data;if(M.weg)return;if(r.art==='fehler'){console.warn('Kampfkarte:',r.text);if(r.ende){if(M.bild)schluss();else aufSeite()}return}
   M.ms[r.art]=r.ms;if(r.art==='ersatz'){M.bild=r.bild;M.fertig=true;if(r.ende)schluss();return}
   K=r;K.nach={};r.hoch.forEach(function(h){K.nach[h.nr]=h});M.bild=r.grund;M.karte=M.fertig=true;schluss()};
  kern.postMessage({b:b,v:version,suche:Q})}catch(x){kern=null;aufSeite()}
 function mass(c){var T=c.getTransform();return Math.hypot(T.a,T.b)}      // Bildschirmpunkte je Feldpunkt
 // sichtbarer Ausschnitt in Feldpunkten: was draußen liegt, wird nicht angefasst
 function blick(c){var T=c.getTransform();return T.b||T.c||!T.a||!T.d?[0,0,m.W,m.H]:[-T.e/T.a,-T.f/T.d,(c.canvas.width-T.e)/T.a,(c.canvas.height-T.f)/T.d]}
 function teile(c,v,s){var t=performance.now()/1000;K.leben.forEach(function(T,i){if(T.vorn!==v||T.x>s[2]||T.y>s[3]||T.x+T.b<s[0]||T.y+T.h<s[1])return;var d=T.n/T.fps,p=(t+hs(i,9,b.seed)*7)%(d+T.pause),n=p<d?Math.floor(p*T.fps):0;c.drawImage(T.bild,n*T.b,0,T.b,T.h,T.x,T.y,T.b,T.h)})}
 // Boden in Feldpunkten
 function zeichne(c){if(!M.bild)return;var a=c.imageSmoothingEnabled,s=mass(c);if(K){c.imageSmoothingEnabled=false;c.drawImage(s>=KLEIN?K.grund:K.klein,0,0,m.W,m.H);teile(c,false,blick(c))}else{c.imageSmoothingEnabled=false;c.drawImage(M.bild,0,0,m.W,m.H)}c.imageSmoothingEnabled=a}
 function vorn(c){if(!K)return;var a=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;var s=blick(c);if(K.vorn&&s[3]>MASS.VORN)c.drawImage(mass(c)>=KLEIN?K.vorn:K.vornK,0,MASS.VORN,MASS.W,MASS.H-MASS.VORN);teile(c,true,s);c.imageSmoothingEnabled=a}
 // Betrieb: Boden ohne die Haufen darüberlegen (beim Aufladen schrumpfen sie) · Haufen einer Ware in einem Füllstand, Fuß bei 0,0; false = noch kein Bild
 function leer(c){if(K)K.leer.forEach(function(x){c.drawImage(x.bild,x.x,x.y)})}
 function haufen(c,w,f){var e=K&&K.stapel.filter(function(x){return x.w===w})[0];if(!e)return false;c.drawImage(e.bilder[Math.max(0,Math.min(2,f|0))],-e.ax,-e.ay);return true}
 // steht jemand hinter dem Ding, dieses halb durchsichtig darüber; null = noch keine Karte da
 function ueber(c,nr,y,L){if(!K)return null;var h=K.nach[nr];if(!h||!L.some(function(a){var br=a.dog||a.bear||a.stier||a.katze?40:24;return a.y<y&&a.x>h.x-br&&a.x<h.x+h.b+br&&a.y>h.y+8}))return false;
  c.save();c.globalAlpha*=.5;c.imageSmoothingEnabled=false;c.drawImage(h.bild,h.x,h.y,h.b,h.h);c.restore();return true}
 function bilder(){return(K?[K.grund,K.klein,K.vorn,K.vornK].concat(K.hoch.map(function(x){return x.bild}),K.leben.map(function(x){return x.bild}),K.leer.map(function(x){return x.bild}),K.stapel.reduce(function(l,x){return l.concat(x.bilder)},[])):[M.bild]).filter(Boolean)}
 function mb(){return+(bilder().reduce(function(s,x){return s+x.width*x.height*4},0)/1048576).toFixed(1)}
 function frei(){if(M.weg)return;var L=bilder();M.weg=true;schluss();L.forEach(function(x){if(x.close)x.close()});K=null;M.bild=null;if(letzter===M)letzter=null}
 return letzter=M}
// für fangplatz.js zeichner(b): (ctx, Hindernis, Figuren) → true, false oder null (Ersatzbild steht noch, dann malt fangplatz.js sein Ding)
function zeichner(b){var k=schluessel(b),nr=null;return function(c,o,figuren){if(!letzter||letzter.k!==k||!letzter.karte||o.type!=='sprite')return null;if(!nr)nr=FP().hindernisse(b).map(function(x){return x.nr});if(nr[o.sid]===-1)return null;      // -1: steht im Bild der alten Machart, das malt fangplatz.js
 return letzter.ueber(c,nr[o.sid],o.y,figuren||G.MG&&G.MG.s&&G.MG.s.battle&&G.MG.s.battle.actors||[])}}

var API={MASS:MASS,LISTE:LISTE,TEILE:TEILE,melde:melde,karte:karte,lade:lade,rechner:rechner,licht:licht,zeichner:zeichner,eintrag:function(id){return karte(id)?KARTEN[id]:null},stand:function(){return letzter},tagbild:function(){return tagbild}};if(!ARBEITER&&typeof G.Worker==='function'&&G.document)API.maler=maler;
if(typeof module!=='undefined'&&module.exports)module.exports=API;G.AT3KAMPFKARTE=API;
})(typeof self!=='undefined'?self:globalThis);
