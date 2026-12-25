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
//                                   Was höher als MASS.NIEDRIG ist, liegt halb durchsichtig über jedem, der dahinter steht (KF20); dafür malt das Gerüst es ein zweites Mal
//    vorn(g,b,H)                    Vordergrund vor den Figuren, nur ab Zeile MASS.VORN
//    licht(b) → {richtung:[x,y] Schattenversatz je Punkt Höhe, farbe:[r,g,b] 0–1, quellen:[{x,y,r,farbe:[r,g,b],kraft}]}   freiwillig, sonst das Licht aus fangplatz.js
//    leben(b,H) → [{x,y,b,h,n,fps,pause,vorn,hell,male(g,i)}]   höchstens 12 bewegte Teile, liegen auf dem Boden (vorn:true vor den Figuren); hell:true leuchtet nachts selbst });
// Nie Math.random, nur H.zufall(nr), H.hs, H.rau: gleicher Fundort = gleiche Karte. Schilder: H.t(schlüssel) aus sprache/kampfkarte-<id>-en.json. Fehler in einer Karte: Meldung in der Konsole, der Ersatz bleibt stehen.
// Kosten: im Hauptkern nur fertige Bilder. Nah das feine Bild, weiter weg eine einmal verkleinerte Fassung (wie kampfplatz.js). Prüfen: tools/kf-bild.cjs. Notausschalter ?kf=0 (alles wie vorher), ?kf1=0 bis ?kf18=0.
// Weg (KF19a): trägt b ein Feld lauf (fangplatz.js ueberfall, mitWeg), läuft ein richtiger Weg durch die Karte. H.lauf = lauf(b) kennt Verlauf, Abstand und Richtung an jeder Stelle (unten), H.malWeg malt ihn (kampfweg.js).
//   Eine Karte braucht dafür: 1. H.lauf.frei(x,y,r,höhe) beim Aufstellen, 2. H.malWeg(punkte,2080,ersteZeile,{licht,setz}) nach dem Boden und vor Laub, Wurzeln, Schatten (sonst legt ihn das Gerüst auf den fertigen Boden),
//   3. freiwillig weg:{farbe:['rrggbb' × 8, dunkel → hell]}, sonst die Wegfarbe des Geländes. b.strasse ist dann 0. Fehlt die Karte, läuft der Weg durch die alte Machart (altkarte). Aus: ?kf19=0.
// Betriebe (RZ2): trägt b ein Feld betrieb, kommt die Karte aus betriebplatz.js (malkarte): dieselbe Schnittstelle, dazu haufen(H) (drei Füllstände je Ware), der Boden unter den Haufen (leer) und himmel (Himmel bleibt hell gemalt).
(function(G){
'use strict';
var ARBEITER=typeof G.importScripts==='function'&&typeof G.document==='undefined',Q=G.location&&G.location.search||'';
var MASS={W:2080,H:1440,FELD:[220,380,1860,1210],MITTE:[1040,796],HORIZONT:192,VORN:1290,NIEDRIG:45};
var LISTE=['wald','grasland','steppe','busch','savanne','wueste','regenwald','sumpf','mangroven','tundra','gebirge','schnee','strand','gasse','markt','dorf','hof','friedhof'];      // Reihenfolge = KF1 bis KF18
var TEILE=12,KRAM=60,KLEIN=.72,WARTE=15000;
var KARTEN={},an={};
function stamm(id){return String(id).replace(/2$/,'')}      // „wald2“ = zweite Fassung von „wald“ (KF1b), gleiche Schnittstelle, eigene Datei und eigene Schilder; welche kommt, steht in b.f (fangplatz.js datei)
function aus(id){var n=LISTE.indexOf(stamm(id))+1;return n<1||new RegExp('[?&]kf'+n+'=0(?![0-9])').test(Q)}
function melde(A){if(!A||LISTE.indexOf(stamm(A.id))<0||typeof A.dinge!=='function'||typeof A.boden!=='function'||typeof A.male!=='function')throw new Error('Kampfkarte unvollständig: '+(A&&A.id));KARTEN[A.id]=A}
function karte(id){var A=KARTEN[id];return A&&!aus(id)?{id:id,dinge:function(b){return alle(A,b)}}:null}
// Dinge der Karte; mit Weg zuerst die Dinge des Wegs, und nichts von der Karte steht darauf
function alle(A,b){var L=A.dinge(b,rechner(b))||[],W=lauf(b);return W?W.dinge.concat(L.filter(function(o){return W.rand(o.x,o.y)>(o.r||16)*.5&&W.nass(o.x,o.y)<-4&&!W.dinge.some(function(d){return Math.hypot(d.x-o.x,d.y-o.y)<d.r+(o.r||10)+20})})):L}

// ── Rechnen ohne Zeichenfläche (gleiche Formeln wie fangplatz.js und kampfplatz.js) ──
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function hs(x,y,s){return mix(Math.imul(x|0,0x27d4eb2d)^Math.imul(y|0,0x165667b1)^Math.imul((s|0)+1,0x9e3779b9))/4294967296}
function rau(x,y,s){var i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var a=hs(i,j,s),b=hs(i+1,j,s),c=hs(i,j+1,s),d=hs(i+1,j+1,s);return a+(b-a)*u+(c-a+(a-b-c+d)*u)*v}
function zufall(seed){return function(k){var s=mix((seed>>>0)^Math.imul((k|0)+1,0x9e3779b9));return function(){s=(s+0x9e3779b9)>>>0;return mix(s)/4294967296}}}
function FP(){return G.AT3FANGPLATZ}
function rechner(b){return{MASS:MASS,TAU:Math.PI*2,hs:hs,rau:rau,zufall:zufall(b.seed),lauf:lauf(b),wegY:function(x){return FP().wegY(b,x)},nass:function(x,y){return FP().nass(b,x,y)}}}      // wegY: Mitte des Wegs, nass > 0: Punkt liegt im Wasser

// ── Der Weg (KF19a): reine Rechnung, gleich im Bild, im Kampfkern und in Node ──
// b.lauf = {l:Verlauf 0–4, q:0 nichts · 1 Kreuzung · 2 Brücke · 3 Furt, b:1 Erde · 2 Pflaster}. lauf(b) → null oder
//  {bahnen:[{P:[[x,y,s]…], halb, laenge}], laenge, punkt(s) → {x,y,rx,ry,halb} auf dem Hauptweg (s = Schritt vom linken Ende), naechst(x,y) → {bahn,d,s,seite}, rand(x,y) Abstand zum Wegrand (< 0 = auf dem Weg),
//   nass(x,y) (> 0 = im Fluss), frei(x,y,r,höhe) Platz für ein Ding, ohne den Weg zu verstellen oder zu verdecken, dinge (großer Stein, Wegweiser), plaetze (zwei freie Stellen für hohe Schilder an den Enden), fluss (Bahn oder null), ausgang:[x…] wo es am Horizont verschwindet}
// Verlauf: 0 sanfter Bogen · 1 S-Kurve · 2 schräg nach oben zum Horizont · 3 vom Horizont schräg nach unten · 4 um einen großen Stein herum. In der Tiefe (Zeilen mehr als Spalten) zählt ein Punkt 1,1-fach.
var HALB=82,KURZ=1.1,LAUF=[];
function fern(y){return y>=430?1:Math.max(.3,.3+.7*(y-196)/234)}      // zum Horizont hin schmaler
function bahn(K,halb){var P=[],i,n,t,s=0;for(i=0;i<K.length-1;i++)for(n=0;n<9;n++){t=n/9;var a=K[Math.max(0,i-1)],p=K[i],q=K[i+1],c=K[Math.min(K.length-1,i+2)],f=function(k){return.5*(2*p[k]+(q[k]-a[k])*t+(2*a[k]-5*p[k]+4*q[k]-c[k])*t*t+(3*p[k]-a[k]-3*q[k]+c[k])*t*t*t)};P.push([f(0),f(1),0])}
 P.push([K[K.length-1][0],K[K.length-1][1],0]);for(i=1;i<P.length;i++)P[i][2]=s+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return{P:P,halb:halb,laenge:s}}
function auf(B,x,y){var P=B.P,m=1e18,k=1,w=0;for(var i=1;i<P.length;i++){var p=P[i-1],dx=P[i][0]-p[0],dy=(P[i][1]-p[1])*KURZ,u=x-p[0],v=(y-p[1])*KURZ,t=(u*dx+v*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;u-=dx*t;v-=dy*t;var d=u*u+v*v;if(d<m){m=d;k=i;w=t}}
 var a=P[k-1],e=P[k];return{bahn:B,d:Math.sqrt(m)/fern(y),s:a[2]+(e[2]-a[2])*w,seite:(e[0]-a[0])*(y-a[1])-(e[1]-a[1])*(x-a[0])<0?-1:1}}      // seite −1: links der Laufrichtung (oben), 1: rechts (unten)
function lauf(b){var g=b&&b.lauf;if(!g||!(b.g>1))return null;var k=b.seed+'|'+g.l+'|'+g.q+'|'+g.b,i;for(i=0;i<LAUF.length;i++)if(LAUF[i].k===k)return LAUF[i];
 var z=zufall(b.seed^0x19a)(1),s=z()<.5?-1:1,l=g.q?g.l&1:g.l,q=g.q|0,K=[],xi=0,x,j=function(n){return(z()*2-1)*n},a=j(24),c=1.1+z()*.35,e=j(40);
 if(l===2||l===3){K=[[-90,1090+a],[330,1030+a],[720,905],[1040,800],[1310,690],[1520,560],[1630+e,430],[1690+e,310],[1712+e,225],[1722+e,150]];if(l===3)K=K.map(function(p){return[2080-p[0],p[1]]}).reverse()}
 else{xi=Math.round(1040+j(80));for(x=-100;x<=2180;x+=190){var t=(x-1040)/1040;K.push([x,l===0?800+a+s*(t*t*165*c-10)+Math.sin(x/170+a)*7:l===1?800+a*.6+s*Math.sin(t*Math.PI*(.86+c*.12))*142*c+t*e:566+a+e*t*.6+214*Math.exp(-Math.pow((x-xi)/265,2))+Math.sin(x/150+e)*6])}}
 var H=bahn(K,HALB),B=[H],F=null,D=[],aus=[],R=[];
 function hoch(x){return H.P.reduce(function(m,p){return Math.abs(p[0]-x)<Math.abs(m[0]-x)?p:m})[1]}
 if(q){x=Math.round(1040+s*(q===1?150+z()*90:230+z()*150));var y=hoch(x),r=z()<.5?-1:1;if(q===1){B.push(bahn([[x-r*250,1540],[x-r*170,1330],[x-r*70,1080],[x,y+40],[x+r*52,y-120],[x+r*120,480],[x+r*146,330],[x+r*158,230],[x+r*160,150]],HALB*.8));aus.push(x+r*160)}
  else{F=bahn([[x+r*190,1540],[x+r*90,1340],[x-r*60,1120],[x-r*30,y+130],[x,y],[x-r*10,y-130],[x+r*90,480],[x+r*60,340],[x+r*110,240],[x+r*120,150]],q===2?70:88);aus.push(x+r*120)}}
 if(l===2)aus.push(1722+e);if(l===3)aus.push(358-e);
 var W={k:k,l:l,q:q,belag:g.b===2?2:1,bahnen:B,laenge:H.laenge,fluss:F,quer:q?[x,hoch(x)]:null,ausgang:aus,dinge:D,
  fern:fern,auf:auf,hoch:hoch,rand0:function(x,y){var n=auf(H,x,y);return(n.d-HALB)*fern(y)},
  naechst:function(x,y){return B.map(function(o){return auf(o,x,y)}).sort(function(p,q){return p.d-p.bahn.halb-q.d+q.bahn.halb})[0]},
  rand:function(x,y){var n=W.naechst(x,y);return(n.d-n.bahn.halb)*fern(y)},
  nass:function(x,y){if(!F)return-99;return Math.max(-99,(F.halb-auf(F,x,y).d)*fern(y))},
  punkt:function(s){var P=H.P,i=1;s=Math.max(0,Math.min(H.laenge,s));while(i<P.length-1&&P[i][2]<s)i++;var a=P[i-1],e=P[i],n=e[2]-a[2]||1,t=(s-a[2])/n,y=a[1]+(e[1]-a[1])*t;return{x:a[0]+(e[0]-a[0])*t,y:y,rx:(e[0]-a[0])/n,ry:(e[1]-a[1])/n,halb:HALB*fern(y)}},
  plaetze:R,frei:function(x,y,r,h){if(W.rand(x,y)<r||W.nass(x,y)>-r||R.some(function(p){return Math.abs(p.x-x)<r+84&&y>p.y-150-r&&y<p.y+30+r||h&&y>p.y&&y-h<p.y&&Math.abs(p.x-x)<(h>330?210:120)})||(y<350||h&&y-h<300)&&aus.some(function(e){return Math.abs(e-x)<(h?h*.36+30:112)}))return false;if(h)for(var i=.35;i<1;i+=.2)if(W.rand(x,y-h*i)<24)return false;return!D.some(function(d){return Math.hypot(d.x-x,d.y-y)<d.r+r+80||h&&y>d.y&&y-h<d.y&&Math.abs(d.x-x)<150})}};
 // zwei Plätze für hohe Schilder an den Enden des Wegs, außerhalb der Kampffläche
 [-1,1].forEach(function(e){var o=l===2&&e>0||l===3&&e<0,x=o?1040+e*(e*(aus[aus.length-1]-1040)-196):1040+e*924,y=o?374:Math.round(hoch(x)-HALB-30);R.push({x:Math.round(x),y:y,e:e})});
 if(l===4)D.push({x:xi,y:Math.round(574+a),r:58,hp:9999,typ:'stein',lauf:1,mb:330,mh:330});
 if(q===1)for(i=0;i<8;i++){x=Math.round(W.quer[0]+[-1,1][i&1]*(118+(i>>1)*16));y=Math.round(Math.min(720,W.quer[1]-132)-(i>>1)*8);if(W.rand(x,y)>10&&y<725&&y>400&&Math.hypot(x-1280,y-798)>70&&Math.hypot(x-1350,y-728)>70){D.push({x:x,y:y,r:10,hp:9999,typ:'wegweiser',lauf:1,mb:260,mh:260});break}}
 LAUF.unshift(W);LAUF.length=Math.min(6,LAUF.length);return W}

// ── Laden der Kartendatei auf der Seite ──
function lade(id){if(LISTE.indexOf(stamm(id))<0||aus(id)||KARTEN[id]||!G.document)return Promise.resolve();return an[id]||(an[id]=new Promise(function(ja){var s=document.createElement('script');s.src=basis+'kampfkarte/'+id+'.js'+version;s.onload=ja;
 s.onerror=function(){an[id]=null;console.warn('Kampfkarte fehlt: '+id);ja()};document.head.appendChild(s)}))}
var hier=G.document&&G.document.currentScript&&G.document.currentScript.src||'',basis=hier.replace(/[^/]*$/,'')||'',version=(hier.match(/\?.*$/)||['?v=a6800c21'])[0];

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
// KF20: Kleinigkeiten in der Kampffläche, die höher als NIEDRIG sind, als Ausschnitt: ohne Sperrkreis kann jemand dahinter stehen. Halb Durchsichtiges (eigener Schatten) bleibt weg.
function hoherKram(H,K,L){var R=[],B=360,Z=300,X=180,Y=250;K.forEach(function(d){if(d.x<130||d.x>1950||d.y<390||d.y>MASS.FELD[3]+130)return;var q=H.bild(B,Z,X,Y,d.k.male),g=q.c.getContext('2d'),I=g.getImageData(0,0,B,Z),P=new Uint32Array(I.data.buffer),x0=B,x1=-1,y0=Z,y1=-1,i,x,y;
 for(i=0,y=0;y<Z;y++)for(x=0;x<B;x++,i++)if(P[i]>>>24>199){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;y1=y}else if(P[i])P[i]=0;
 x=Math.round(d.x)-X+x0;y=Math.round(d.y)-Y+y0;if(x1<0||Y-y0<=MASS.NIEDRIG||y>MASS.FELD[3]-8)return;g.putImageData(I,0,0);var r=[x0,y0,x1-x0+1,y1-y0+1];R.push({fuss:Math.round(d.y),x:x,y:y,b:r[2],h:r[3],bild:belichte(H,teil(H,q.c,r),x,y,L).transferToImageBitmap()})});return R}
function halbiere(H,c){var h=H.leinwand(c.width/2,c.height/2),g=h.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(c,0,0,h.width,h.height);return h.transferToImageBitmap()}
function teil(H,c,r){var k=H.leinwand(r[2],r[3]);k.getContext('2d').drawImage(c,-r[0],-r[1]);return k}
async function male(A,b,w){var t0=performance.now(),tx={},WE=lauf(b)&&G.AT3KAMPFWEG;for(var tn of(A.texte||['kampfkarte-'+A.id]).concat(WE?['kampfweg']:[]))if(tn)try{var a=await fetch('sprache/'+tn+'-en.json'+w.v);if(a.ok){a=await a.json();tx=Object.assign({},a.texte||a,tx)}}catch(e){}
 try{var ff=new FontFace('AT3 Text','url(fonts/at3-text-vt323.woff)');G.fonts.add(await ff.load())}catch(e){}
 var H=hilfe(b,tx);if(A.werkzeug)A.werkzeug(H);var L=licht(A,b),c=H.leinwand(MASS.W,MASS.H),g=c.getContext('2d',{alpha:false});g.imageSmoothingEnabled=false;
 var da=false;if(WE)H.malWeg=function(d,w,y0,o){da=true;WE.boden(d,w,y0,b,H,Object.assign({},A.weg,o))};
 ['ferne','boden'].forEach(function(n){if(A[n]){g.save();A[n](g,b,H);g.restore()}if(WE&&n==='ferne')WE.ferne(g,b,H,L)});
 if(WE&&!da){var WI=g.getImageData(0,190,MASS.W,MASS.H-190);H.malWeg(new Uint32Array(WI.data.buffer),MASS.W,190);g.putImageData(WI,0,190)}
 // Hohes und Kleinigkeiten von hinten nach vorn; erst alle Schatten, damit keiner über ein Nachbarding fällt
 var steht={};FP().hindernisse(b).forEach(function(o){steht[o.nr]=1});
 var D=alle(A,b).map(function(o,nr){if(o.r&&o.hp>0&&!steht[nr])return null;var mb=o.mb||640,mh=o.mh||720;return{x:o.x,y:o.y,nr:nr,o:o,B:H.bild(mb,mh,mb>>1,mh-Math.min(160,mh>>2),function(q){(o.lauf?WE:A).male(q,o,b,H)})}}).filter(Boolean),
  K=(A.kram?A.kram(b,H):[]).slice(0,KRAM);
 if(WE)K=WE.kram(b,H,K,D);K=K.map(function(k){return{x:k.x,y:k.y,k:k}});
 var HA=D.filter(function(d){return d.o.art==='haufen'&&d.o.geruest}),leer=[];
 if(HA.length){var cl=H.leinwand(MASS.W,MASS.H),gl=cl.getContext('2d',{alpha:false});gl.imageSmoothingEnabled=false;gl.drawImage(c,0,0);stelle(gl,D.filter(function(d){return HA.indexOf(d)<0}));belichte(H,cl,0,0,L,true);leer=HA.map(function(d){var r=[d.x-70,d.y-90,230,130];return{x:r[0],y:r[1],bild:teil(H,cl,r).transferToImageBitmap()}});cl.width=1}
 stelle(g,D);
 function stelle(g,D){D.forEach(function(d){if(d.o.schatten!==false)H.schatten(g,d.B,d.x,d.y,L.richtung)});
 D.concat(K).sort(function(p,q){return p.y-q.y}).forEach(function(d){if(d.B)return H.setze(g,d.B,d.x,d.y);g.save();g.translate(Math.round(d.x),Math.round(d.y));d.k.male(g);g.restore()})}
 var kram=hoherKram(H,K,L);
 belichte(H,c,0,0,L,true);
 var halb=halbiere(H,c);
 var vorn=null,vornK=null;if(A.vorn){var v=H.leinwand(MASS.W,MASS.H-MASS.VORN),vg=v.getContext('2d');vg.imageSmoothingEnabled=false;vg.save();vg.translate(0,-MASS.VORN);A.vorn(vg,b,H);vg.restore();belichte(H,v,0,MASS.VORN,L);vornK=halbiere(H,v);vorn=v.transferToImageBitmap()}
 // Ausschnitte der Dinge, die jemanden verdecken können; werden es zu viele, in halber Größe
 var hoch=[],punkte=0;D.forEach(function(d){if(!steht[d.nr])return;var r=rand(d.B.c);if(!r||r[3]<(d.o.geruest?20:40))return;punkte+=r[2]*r[3];hoch.push({nr:d.nr,r:r,d:d})});var eng=punkte>1.4e6?.5:1;
 hoch=hoch.map(function(e){var x=Math.round(e.d.x-e.d.B.ax)+e.r[0],y=Math.round(e.d.y-e.d.B.ay)+e.r[1],k=belichte(H,teil(H,e.d.B.c,e.r),x,y,L);if(eng<1){var q=H.leinwand(k.width*eng,k.height*eng);q.getContext('2d').drawImage(k,0,0,q.width,q.height);k=q}return{nr:e.nr,x:x,y:y,b:e.r[2],h:e.r[3],bild:k.transferToImageBitmap()}});
 var LE=A.leben?A.leben(b,H):[];if(WE)LE=LE.filter(function(T){return WE.lebt(T,b,H)});var leben=LE.slice(0,TEILE).map(function(T){var n=T.n||1,s=H.leinwand(T.b*n,T.h),q=s.getContext('2d');q.imageSmoothingEnabled=false;for(var i=0;i<n;i++){q.save();q.beginPath();q.rect(i*T.b,0,T.b,T.h);q.clip();q.translate(i*T.b,0);T.male(q,i);q.restore()}
  if(!T.hell){var l1={richtung:L.richtung,farbe:L.farbe,quellen:[]};L.quellen.forEach(function(z){for(var i=0;i<n;i++)l1.quellen.push(Object.assign({},z,{x:z.x-T.x+i*T.b,y:z.y-T.y}))});belichte(H,s,0,0,l1)}
  return{x:T.x,y:T.y,b:T.b,h:T.h,n:n,fps:T.fps||6,pause:T.pause||0,vorn:!!T.vorn,bild:s.transferToImageBitmap()}});
 var stapel=(A.haufen?A.haufen(H):[]).map(function(e){return{w:e.w,bilder:e.bilder.map(function(q){return q.c.transferToImageBitmap()}),ax:e.bilder[0].ax,ay:e.bilder[0].ay}});
 return{art:'karte',leer:leer,stapel:stapel,grund:c.transferToImageBitmap(),klein:halb,vorn:vorn,vornK:vornK,hoch:hoch,kram:kram,leben:leben,ms:Math.round(performance.now()-t0)}}
// Weg durch ein Gelände, das noch keine neue Karte hat: Boden der alten Machart, darauf der Weg, darauf die alten Pflanzen (nur Zierde, was sperrt, malt fangplatz.js halb durchsichtig)
function altkarte(b){var F=FP(),m=F.groesse(b),n=Object.assign({},b,{ohneLicht:1,nurBoden:1}),V=F.lichtVon(b),B={};
 return{id:'alt',texte:[],dinge:function(){return F.plan(b).hoch.filter(function(e){return!e.lauf}).map(function(e){var k=e.bild+e.v,s=B[k]||(B[k]=F.ding(e.bild,e.v,b.schnee)),h=Math.max(s.ay,3*(s.h-s.ay))+3;return{x:e.x*2,y:e.y*2,s:s,schatten:false,mb:4*Math.max(s.ax,s.w-s.ax)+8,mh:Math.ceil(h*2/.75)+4}})},
  boden:function(g){var P=F.punkte(n),c=new OffscreenCanvas(m.B,m.Z);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(P.buffer),m.B,m.Z),0,0);g.drawImage(c,0,0,m.W,m.H)},
  male:function(g,o){var s=o.s,c=new OffscreenCanvas(s.w,s.h),T=s.T.slice();for(var i=0;i<T.length;i++)if(T[i]>>>24===254)T[i]=(T[i]|0xff000000)>>>0;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(T.buffer),s.w,s.h),0,0);g.drawImage(c,-2*s.ax,-2*s.ay,2*s.w,2*s.h)},
  licht:function(){return{farbe:[V[0],V[1],V[2]].map(function(v){return Math.min(1,v)}),himmel:1}}}}
var tagbild=null;      // Punkte des Ersatzbilds bei Tag: betriebzeichner.js nimmt sie als Boden, statt noch einmal zu rechnen
function ersatz(b){var t0=performance.now(),m=FP().groesse(b),P=FP().punkte(b);if(b.betrieb&&b.zeit==='tag'&&!b.notbild)tagbild=P;var c=new OffscreenCanvas(m.B,m.Z);c.getContext('2d',{alpha:false}).putImageData(new ImageData(new Uint8ClampedArray(P.buffer),m.B,m.Z),0,0);return{art:'ersatz',bild:c.transferToImageBitmap(),ms:Math.round(performance.now()-t0)}}
async function arbeit(e){var w=e.data,b=w.b,v=w.v,ich=G.onmessage;Q=w.suche||'';G.window=G;
 G.importScripts('fangplatz.js'+v,'../welt-natur.js'+v);G.MG=G.MG||{};G.Debt=G.Debt||{ART:2,rng32:function(s){return zufall(s)(0)}};G.importScripts('../outside-art.js'+v);
 var id=FP().datei(b);if(b.k!==0&&b.g===2&&!aus(id))try{G.importScripts('kampfkarte/'+id+'.js'+v)}catch(x){G.postMessage({art:'fehler',text:String(x&&x.stack||x)})}
 var BP=null;if(b.betrieb&&b.g>1){G.importScripts('betriebplatz.js'+v,'betriebzeichner.js'+v,'raubladen.js'+v);BP=G.AT3BETRIEBPLATZ;BP.suche(Q);if(BP.gilt(b)&&b.k!==0)try{G.importScripts('betrieb/'+b.betrieb+'.js'+v)}catch(x){G.postMessage({art:'fehler',text:String(x&&x.stack||x)})}if(!BP.gilt(b))BP=null}
 var A=BP?BP.malkarte(b):karte(id)&&KARTEN[id],W=lauf(b),r=ersatz(b);if(W){G.importScripts('kampfweg.js'+v);if(!A)A=altkarte(b)}r.ende=!A;G.postMessage(r,[r.bild]);if(!A)return;
 G.importScripts('kampfplatz.js'+v);G.onmessage=ich;
 if(BP)try{r=await male(A,b,w)}catch(x){G.postMessage({art:'fehler',text:String(x&&x.stack||x)});r=ersatz(Object.assign({},b,{notbild:1}));r.ende=true;return G.postMessage(r,[r.bild])}else r=await male(A,b,w);
 G.postMessage(r,[r.grund,r.klein].concat(r.vorn?[r.vorn,r.vornK]:[],r.hoch.map(function(x){return x.bild}),r.kram.map(function(x){return x.bild}),r.leben.map(function(x){return x.bild}),r.leer.map(function(x){return x.bild}),r.stapel.reduce(function(l,x){return l.concat(x.bilder)},[])))}
if(ARBEITER)G.onmessage=function(e){arbeit(e).catch(function(x){G.postMessage({art:'fehler',ende:true,text:String(x&&x.stack||x)})})};

// ── Seite: Maler wie in fangplatz.js. schritt() fragt nur nach; fertig = es steht ein Bild (Ersatz oder Karte), karte = die neue Karte ist da ──
// Derselbe Schauplatz wird nur einmal gemalt: Das Kampffenster bekommt denselben Maler wie das Fernrohr davor. Ohne Hintergrundkern malt fangplatz.js in Häppchen auf der Seite.
var letzter=null;
function schluessel(b){return JSON.stringify(b)}
function maler(b){var k=schluessel(b);if(letzter&&letzter.k===k&&!letzter.weg)return letzter;var m=FP().groesse(b),kern=null,lokal=null,K=null,t0=performance.now(),
 M={k:k,bild:null,punkte:null,fertig:false,karte:false,laengster:0,ms:{},weg:false,anteil:function(){return M.fertig?1:lokal?lokal.anteil():Math.min(.95,(performance.now()-t0)/1500)},plan:function(){return null},
  schritt:function(ms){if(M.fertig||M.weg)return true;if(!lokal&&(ms>=1e6||performance.now()-t0>WARTE))aufSeite();if(lokal){lokal.schritt(ms);M.bild=lokal.bild;M.laengster=lokal.laengster;M.fertig=lokal.fertig}return M.fertig},
  zeichne:zeichne,vorn:vorn,ueber:ueber,davor:davor,ganz:ganz,mb:mb,frei:frei,leer:leer,haufen:haufen};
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
 // hohe Kleinigkeiten, hinter denen gerade jemand steht: [{y,male(c)}], y = Fuß. Der Aufrufer malt sie nach der Tiefe zwischen die Figuren (fangplatz.js imKampf) oder zum Schluss (Fernrohre)
 function davor(L){return K?K.kram.filter(function(h){return hinter(h,h.fuss,L)}).map(function(h){return h.o||(h.o={type:'sprite',r:0,x:h.x+h.b/2,y:h.fuss,male:function(c){if(!M.weg)halbDurch(c,h)}})}):[]}
 function hinter(h,y,L){return L.some(function(a){var br=a.dog||a.bear||a.stier||a.katze?40:24;return a.y<y&&a.x>h.x-br&&a.x<h.x+h.b+br&&a.y>h.y+8})}
 function halbDurch(c,h){c.save();c.globalAlpha*=.5;c.imageSmoothingEnabled=false;c.drawImage(h.bild,h.x,h.y,h.b,h.h);c.restore()}
 // steht jemand hinter dem Ding, dieses halb durchsichtig darüber; null = noch keine Karte da
 function ueber(c,nr,y,L){if(!K)return null;var h=K.nach[nr];if(!h||!hinter(h,y,L))return false;halbDurch(c,h);return true}
 function bilder(){return(K?[K.grund,K.klein,K.vorn,K.vornK].concat(K.hoch.map(function(x){return x.bild}),K.kram.map(function(x){return x.bild}),K.leben.map(function(x){return x.bild}),K.leer.map(function(x){return x.bild}),K.stapel.reduce(function(l,x){return l.concat(x.bilder)},[])):[M.bild]).filter(Boolean)}
 function mb(){return+(bilder().reduce(function(s,x){return s+x.width*x.height*4},0)/1048576).toFixed(1)}
 function frei(){if(M.weg)return;var L=bilder();M.weg=true;schluss();L.forEach(function(x){if(x.close)x.close()});K=null;M.bild=null;if(letzter===M)letzter=null}
 return letzter=M}
// für fangplatz.js zeichner(b): (ctx, Hindernis, Figuren) → true, false oder null (Ersatzbild steht noch, dann malt fangplatz.js sein Ding)
function zeichner(b){var k=schluessel(b),nr=null;return function(c,o,figuren){if(!letzter||letzter.k!==k||!letzter.karte||o.type!=='sprite')return null;if(!nr)nr=FP().hindernisse(b).map(function(x){return x.nr});if(nr[o.sid]===-1)return null;      // -1: steht im Bild der alten Machart, das malt fangplatz.js
 return letzter.ueber(c,nr[o.sid],o.y,figuren||G.MG&&G.MG.s&&G.MG.s.battle&&G.MG.s.battle.actors||[])}}

var API={MASS:MASS,LISTE:LISTE,TEILE:TEILE,melde:melde,karte:karte,lauf:lauf,lade:lade,rechner:rechner,licht:licht,zeichner:zeichner,eintrag:function(id){return karte(id)?KARTEN[id]:null},stand:function(){return letzter},tagbild:function(){return tagbild}};if(!ARBEITER&&typeof G.Worker==='function'&&G.document)API.maler=maler;
if(typeof module!=='undefined'&&module.exports)module.exports=API;G.AT3KAMPFKARTE=API;
})(typeof self!=='undefined'?self:globalThis);
