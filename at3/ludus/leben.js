// WAS DIE DATEI TUT: Spielfeld 4.0 (SPIELFELD_FAHRPLAN.md, Schritt SF7): Lebendiges im eigenen Ludus. Rauch aus Schmiede, Kaserne und Medicus, Glut der Esse
// (mit Funken), Fackeln am Trainingskeller, Feuerschalen und Kerzen der Halle der Toten, Laternen an Tor, Kaserne und Medicus flackern; Fahnen (Tor, Waffenkammer,
// Kaserne, Truppenplatz) und Wäsche (Kaserne, Ludus) wehen; Olivenbaum und Zypressen wiegen sich; Vogelschwarm über dem Feld, Krähen auf der Nordmauer,
// scharrende Hühner, ein Hund, der schläft und manchmal einem Gladiator hinterherläuft, Fliegen am Lagerhaus und an der Schubkarre des Medicus, Ratten auf den Kornsäcken.
// · Zeichnen (Regeln 5, 12, 13): alles aus kleinen, einmal vorgezeichneten Bildstreifen in wenigen Bildbögen 1024 × 1024, je Sache eigene Bildrate; je Bild nur drawImage.
//   Flackern, Wehen und Wiegen sind Überzüge: die betroffenen Bildpunkte des fertigen Gebäudebilds werden einmal gelesen (L4._render, nur beim Vorzeichnen) und je
//   Einzelbild umgefärbt bzw. verschoben vorgezeichnet; der Überzug liegt mit der Fußlinie seines Gebäudes (+0,01) darüber, Figuren davor bleiben davor.
//   Rauch, Vogelschwarm: ebene 'oben' (über allen Dächern). Hühner und Hund sind echte Figuren (L4.figur), nach der Fußlinie sortiert, nur auf freien Feldern der Gehkarte.
// · Vorzeichnen erst, wenn Boden und Häuser fertig sind (L4._offen), höchstens 2 ms je Bild; bis dahin bleibt das ruhige Gebäudebild stehen (kein Loch).
// · Tiere: eigener kleiner Takt (requestAnimationFrame) nur solange das Feld läuft (L4.laeuft); außerhalb des Bildausschnitts nur alle 0,5 s.
// · Für andere Schritte: self.L4LEBEN.glut(0…1) macht die Esse heller (SF4, Blasebalg); der Hund folgt Figuren mit gladiator:true, art:'gladiator' oder der Kennung sf5-… (SF5).
// Notausschalter: ?sf7=0.
(function(root){
'use strict';
var L4=root.L4;if(!L4||!L4.leben)return;
if(/[?&]sf7=0\b/.test(root.location&&root.location.search||''))return;
var MASS=L4.MASS||52,TAU=Math.PI*2,BAU_MS=2;
var jetzt=root.performance&&root.performance.now?function(){return root.performance.now()}:function(){return Date.now()};
function hash(n){var x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
var saat=20261214;function zufall(){saat=(saat*16807)%2147483647;return saat/2147483647}
function m(f){return Math.round(f*MASS)}
var E=root.L4LEBEN={teile:[],tiere:[],staerke:0,stat:{bauMs:0,bauMax:0,auftraege:0,bytes:0},bereit:false};

// ── Bildbögen: wenige große Leinwände, Einzelbilder im Regal ──
var BOGEN=1024,BOGENH=512 /* GB14: halb so hoch, das Anlegen dauerte am Stück zu lang */,boegen=[],reg=null,GB13=!/[?&]gb13=0\b/.test(root.location&&root.location.search||'');   // GB13: Notausschalter ?gb13=0 (Bögen nicht zuschneiden)
function platz(w,h){if(reg&&reg.x+w>BOGEN){reg.y+=reg.zh+1;reg.x=0;reg.zh=0}
 if(!reg||reg.y+h>BOGENH){if(reg)reg.s.hoch=reg.y+reg.zh;var c=L4._leinwand(BOGEN,BOGENH);reg={s:{c:c,l:c},g:c.getContext('2d'),x:0,y:0,zh:0};reg.g.imageSmoothingEnabled=false;boegen.push(reg.s);E.stat.bytes+=BOGEN*BOGENH*4}
 var p={s:reg.s,g:reg.g,x:reg.x,y:reg.y};reg.x+=w+1;reg.zh=Math.max(reg.zh,h);reg.s.breit=Math.max(reg.s.breit||0,reg.x);return p}
function streifen(w,h,n){return{w:w,h:h,n:n,f:[]}}
function bildMalen(st,k,male){var p=platz(st.w,st.h),g=p.g;g.save();g.beginPath();g.rect(p.x,p.y,st.w,st.h);g.clip();g.translate(p.x,p.y);male(g,k);g.restore();st.f[k]=p}
function setze(g,st,k,x,y){var p=st.f[k];if(p)g.drawImage(p.s.c,p.x,p.y,st.w,st.h,x,y,st.w,st.h)}
// Nach dem Vorzeichnen jeden Bogen einmal benutzen, damit Chrome ihn gleich rastert (sonst kostet das erste Zeichnen daraus einige Millisekunden)
// GB13: Bögen auf die belegte Fläche zuschneiden. Ein Bild fasst jeden angefassten Bogen ganz an (VB2: über rund 24 MB Quellbilder je Bild wird das Wischen langsam); ein halb leerer 1024er kostete 4 MB
function zuschneiden(){if(!GB13)return;boegen.forEach(function(s){var u=s===(reg&&reg.s)?reg.y+reg.zh:s.hoch||BOGENH,b=s.breit||BOGEN;if(u>=BOGENH&&b>=BOGEN||s.c.height<=u)return;u=Math.max(1,u);var c=L4._leinwand(b,u),g=c.getContext('2d');g.drawImage(s.c,0,0,b,u,0,0,b,u);E.stat.bytes-=(s.c.width*s.c.height-b*u)*4;s.c=s.l=c});reg=null}
function versiegeln(){zuschneiden();var c=L4._leinwand(1,1),g=c.getContext('2d');boegen.forEach(function(s){g.drawImage(s.c,0,0,1,1,0,0,1,1)})}   // anwärmen: erstes Nachrastern jetzt, nicht beim ersten Zeichnen
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function scheibe(g,x,y,r,c){for(var dy=-Math.floor(r);dy<=r;dy++){var w=Math.floor(Math.sqrt(Math.max(0,r*r-dy*dy)));R(g,x-w,y+dy,2*w+1,1,c)}}

// ── Aufträge beim Vorzeichnen (erst wenn Boden und Häuser fertig sind) ──
var bau=[],offen0=L4._offen,alles0=L4._allesVorzeichnen;
function andereFertig(){return !offen0||offen0()===0}
function arbeiten(budget){if(!bau.length||!andereFertig())return;var t0=jetzt();
 E.stat.auftraege+=L4.baue(bau,budget);
 var d=jetzt()-t0;E.stat.bauMs+=d;E.stat.bauMax=Math.max(E.stat.bauMax,d);if(!bau.length){E.bereit=true;versiegeln()}}
L4._offen=function(){return(offen0?offen0():0)+bau.length};
L4._allesVorzeichnen=function(){if(alles0)alles0();var war=bau.length;E.stat.auftraege+=L4.baue(bau,1/0);E.bereit=true;if(war)versiegeln()};

function bildVon(id){var b=L4.bilder();for(var i=0;i<b.length;i++)if(b[i].id===id)return b[i];return null}
// ab: kleinste Gerätepunkte je Weltpunkt, ab der es gezeichnet wird; weiter weg (ganzes Feld) wären Flämmchen und Fliegen kleiner als ein Punkt: dann steht es still
var skala=1.1;function leben(o){var m0=o.male;o.ab=o.ab||0;o.fps0=o.fps;o.male=function(g,t){if(skala>=o.ab)m0(g,t)};var l=L4.leben(o);E.teile.push(l);return l}
// Werkzeug-Bilder (L4._render mit eigener Kamera) zeichnen mit ihrem eigenen Maßstab
var render0=L4._render;L4._render=function(g,o){var alt=skala;skala=(o&&o.cam?o.cam.z:L4.kamera().z)*(o&&o.dpr||1);try{return render0(g,o)}finally{skala=alt}};
function fernNah(){var neu=0;for(var i=0;i<E.teile.length;i++){var l=E.teile[i],soll=skala<l.ab?1e-6:l.fps0;if(l.fps!==soll){l.fps=soll;neu=1}}if(neu&&L4.neuZeichnen)L4.neuZeichnen()}   // Wechsel nah/fern: einmal ganz neu, damit kein altes Einzelbild stehen bleibt

// ── Überzüge: Bildpunkte eines fertigen Gebäudebilds auswählen und je Einzelbild umfärben (Flackern, Wehen, Wiegen) ──
// o: {id, quellen:[Bild-Kennungen], q:{x,y,w,h} Quellbereich, rand:[l,o,r,u], n, fps, wahl(r,g,b,x,y), farbe(P,i,k,aus), dx(y,k) Verschiebung, saum(k,x) Saum unten,
//     unter(g,k) / ueber(g,k) in Streifenpunkten, folge(t) Einzelbild, groesse:{fehlt}}
var schmier=null,GEB=root.L4GEB||null;   // GB0: Ist das Haus ersetzt (L4GEB), enden seine Effekte mit ihm
function ersetzt(id){return !!(GEB&&GEB.ersetzt(id))}
function ueberzug(o){if(GEB&&o.quellen.some(GEB.weg))return null;var hb=[],fyMax=-1e9;o.quellen.forEach(function(id){var b=bildVon(id);if(b){hb.push(b);fyMax=Math.max(fyMax,b.fy)}});if(!hb.length)return null;
 var rd=o.rand||[0,0,0,0],q=o.q,Rr={x:q.x-rd[0],y:q.y-rd[1],w:q.w+rd[0]+rd[2],h:q.h+rd[1]+rd[3]},st=streifen(Rr.w,Rr.h,o.n),fps=o.fps;
 var l=leben({id:o.id,rect:Rr,fps:fps,ab:o.ab==null?.8:o.ab,ebene:'sortiert',fy:fyMax+.01,male:function(g,t){setze(g,st,o.folge?o.folge(t):Math.floor(t*fps+.5)%o.n,Rr.x,Rr.y)}});
 l.art=o.art;l.quellen=o.quellen;l.zahl=0;
 bau.push(function(){var c=L4._leinwand(q.w,q.h),g=c.getContext('2d');
  L4._render(g,{cam:{x:q.x+q.w/2,y:q.y+q.h/2,z:1},bw:q.w,bh:q.h,dpr:1,nur:o.quellen,ohneBoden:true});
  var d=g.getImageData(0,0,q.w,q.h).data,xs=[],ys=[],cs=[],unten={};
  for(var y=0;y<q.h;y++)for(var x=0;x<q.w;x++){var i=(y*q.w+x)*4;if(d[i+3]<200)continue;if(!o.wahl(d[i],d[i+1],d[i+2],x+q.x,y+q.y))continue;
   xs.push(x);ys.push(y);cs.push(d[i],d[i+1],d[i+2]);if(unten[x]==null||y>unten[x])unten[x]=y}
  l.zahl=xs.length;var P={xs:xs,ys:ys,cs:cs,unten:unten};
  for(var k=0;k<o.n;k++)(function(k){bau.push(function*(){var w=Rr.w,h=Rr.h;
   if(!schmier){schmier=L4._leinwand(w,h)}schmier.width=w;schmier.height=h;var sg=schmier.getContext('2d'),id=sg.createImageData(w,h),a=id.data,aus=[0,0,0];
   function setz(x,y,r,gg,b){if(x<0||y<0||x>=w||y>=h)return;var j=(y*w+x)*4;a[j]=r;a[j+1]=gg;a[j+2]=b;a[j+3]=255}
   for(var i=0;i<xs.length;i++){if((i&63)===63)yield;o.farbe(P,i,k,aus);var dx=o.dx?o.dx(ys[i],k,xs[i]):0;setz(xs[i]+rd[0]+dx,ys[i]+rd[1],aus[0],aus[1],aus[2])}
   if(o.saum)for(var sx in unten){if(!(sx&7))yield;var e=o.saum(k,+sx);if(e<=0)continue;var yb=unten[sx],j0=-1;for(var n=0;n<xs.length;n++)if(xs[n]===+sx&&ys[n]===yb){j0=n;break}if(j0<0)continue;
    for(var s=1;s<=e;s++)setz(+sx+rd[0],yb+rd[1]+s,cs[j0*3]*.82|0,cs[j0*3+1]*.82|0,cs[j0*3+2]*.82|0)}
   sg.putImageData(id,0,0);bildMalen(st,k,function(g2,k2){if(o.unter)o.unter(g2,k2);g2.drawImage(schmier,0,0);if(o.ueber)o.ueber(g2,k2)})})})(k)});
 return l}
function warm(r,g,b){return r>185&&g>80&&r-b>60}
// Flammenfarbe: Helligkeit je Einzelbild und Fleck (2 × 2 Punkte) verschieden, Hellstes wird weißgelb
function flammFarbe(staerke){return function(P,i,k,aus){var r=P.cs[i*3],g=P.cs[i*3+1],b=P.cs[i*3+2],z=hash(k*31.7+(P.xs[i]>>1)*3.1+(P.ys[i]>>1)*7.9),
 f=(staerke||1)*(.78+.4*z);var w=f>1?(f-1)*150:0;aus[0]=Math.min(255,r*f+w)|0;aus[1]=Math.min(255,g*f+w*.9)|0;aus[2]=Math.min(255,b*f+w*.5)|0}}
function zungen(cx,top,breite,anzahl){return function(g,k){for(var i=0;i<anzahl;i++){var z=hash(k*13.3+i*5.1+cx),hz=1+Math.floor(hash(k*7.7+i*2.3+cx)*4);if(z<.25)continue;
 var x=cx+Math.round((z-.6)*breite);for(var j=0;j<hz;j++)R(g,x,top-j,1,1,j===hz-1?'#fff0b0':j?'#f7c64a':'#f0a030')}}}
function schein(cx,cy,r,a){return function(g,k){var z=hash(k*3.7+cx*.1);g.globalAlpha=a*(.6+.6*z);scheibe(g,cx,cy,r+(z>.5?1:0),'#f3c25a');g.globalAlpha=1}}
function flackern(id,quellen,q,rand,o){o=o||{};var rd=rand;
 return ueberzug({id:id,art:'flamme',quellen:quellen,q:q,rand:rd,n:o.n||8,fps:o.fps||10,wahl:o.wahl||warm,farbe:flammFarbe(o.staerke),
  folge:function(t){return Math.floor(hash(Math.floor(t*(o.fps||10)+.5)*.37+q.x)*(o.n||8))},
  unter:o.schein?schein(o.schein[0]-q.x+rd[0],o.schein[1]-q.y+rd[1],o.schein[2],o.schein[3]||.14):null,
  ueber:o.zungen?zungen(o.zungen[0]-q.x+rd[0],o.zungen[1]-q.y+rd[1],o.zungen[2],o.zungen[3]||2):(o.ueber||null)})}
// Stoff: Wellen aus Licht und Schatten laufen durch, der Saum flattert
function wehen(id,quellen,q,wahl,o){o=o||{};var A=o.staerke||.13,S=o.saum==null?3:o.saum;
 return ueberzug({id:id,art:'stoff',quellen:quellen,q:q,rand:[0,0,0,S],n:o.n||8,fps:o.fps||8,wahl:wahl,
  farbe:function(P,i,k,aus){var v=Math.round(Math.sin(TAU*k/(o.n||8)-P.xs[i]*.45+P.ys[i]*.12)*2)/2,f=1+A*v;aus[0]=Math.min(255,P.cs[i*3]*f)|0;aus[1]=Math.min(255,P.cs[i*3+1]*f)|0;aus[2]=Math.min(255,P.cs[i*3+2]*f)|0},
  saum:S?function(k,x){return Math.round(S*.45+S*.55*Math.sin(TAU*k/(o.n||8)-x*.6))}:null})}
// Laub: Lichtflecken wandern, die obere Krone neigt sich um höchstens 1–2 Punkte
function wiegen(id,quelle,q,amp,o){o=o||{};var n=o.n||12,hoch=q.h*(o.anteil||.65),ph=o.ph||0;
 function rand(x,y){return Math.min(1,Math.min(x,q.w-1-x,q.h-1-y)/5)}   // zum Rand des Ausschnitts hin ausklingen: keine Kante, wo der Überzug endet (oben bleibt der Kronenrand frei)
 return ueberzug({id:id,art:'laub',ab:.5,quellen:[quelle],q:q,rand:[2,0,2,0],n:n,fps:o.fps||4,wahl:function(r,g,b){return g>=r-6&&g>b-4},
  farbe:function(P,i,k,aus){var v=Math.round(Math.sin(TAU*k/n+ph-P.xs[i]*.09-P.ys[i]*.05)*2)/2,f=1+.07*v*rand(P.xs[i],P.ys[i]);aus[0]=Math.min(255,P.cs[i*3]*f)|0;aus[1]=Math.min(255,P.cs[i*3+1]*f)|0;aus[2]=Math.min(255,P.cs[i*3+2]*f)|0},
  dx:function(y,k,x){var rel=Math.max(0,1-y/hoch)*rand(x,y);return Math.round(amp*Math.sin(TAU*k/n+ph)*rel)}})}
function rot(r,g,b){return r>80&&r>g+38&&r>b+30}
function stoff(r,g,b){return rot(r,g,b)||(r>170&&g>120&&b<100)}   // rotes Tuch mit goldenem Zeichen, nicht das Schild davor

// ════════ Feuer und Licht ════════
var HALLE=['hall-of-dead','hall-of-dead-s1','hall-of-dead-s2','hall-of-dead-s3'];
// Feuerschalen der Halle der Toten (Flamme 1,2–1,4 Figurenhöhen, oben bei y 347)
[['l',266],['r',410]].forEach(function(e){var bx=e[1];flackern('sf7-feuer-'+e[0],['hall-of-dead-feuer-'+e[0]],{x:bx-12,y:340,w:24,h:34},[6,10,6,0],{zungen:[bx,346,10,3],schein:[bx,358,11,.12],fps:10})});
// Kerzen im Bogen der Krypta (je fünf links und rechts)
(function(){var CX=338,ueber=function(g,k){for(var cd=0;cd<5;cd++)for(var s=-1;s<=1;s+=2){var kx=CX+s*(27-6*cd),ky=348-9*cd;if(hash(k*5.3+cd*2+s)>.55)R(g,kx-(CX-36),ky-3-296,1,1,'#fff0b0')}};
 flackern('sf7-kerzen',HALLE,{x:CX-36,y:298,w:72,h:56},[0,2,0,0],{n:8,fps:7,ueber:ueber})})();
// Fackeln am Trainingskeller (Flamme auf 1,3 Figurenhöhen)
(function(){var o=L4.ortVon('training-cellar');if(!o)return;var FY=o.rect.y+o.rect.h,ft=FY-m(1.3);
 [-46,46].forEach(function(d,i){var x=o.tuer.x+d;flackern('sf7-fackel-'+i,['sf3-training-cellar'],{x:x-6,y:ft-7,w:13,h:14},[6,8,6,6],{zungen:[x,ft-7,6,2],schein:[x,ft+1,10,.13],fps:10})})})();
// Laternen: Tor (zwei), Kaserne, Medicus
(function(){var B=root.L4BODEN,fy=1376,tb=B&&B.tor?B.tor:{x0:700,x1:902};if(B&&B.tor&&B.tor.y1)fy=B.tor.y1;var ly=fy-m(1.3);
 [tb.x0+4,tb.x1-4].forEach(function(x,i){flackern('sf7-laterne-tor-'+i,['sf1-tor'],{x:x-6,y:ly-9,w:13,h:16},[8,6,8,6],{schein:[x,ly-2,12,.1],fps:8})})})();
flackern('sf7-laterne-kaserne',['barracks','barracks-s1','barracks-s2'],{x:294,y:615,w:14,h:14},[6,6,6,6],{schein:[301,622,10,.12],fps:8});
flackern('sf7-laterne-medicus',['medicus','medicus-s1','medicus-s2'],{x:476,y:892,w:14,h:14},[6,6,6,6],{schein:[483,899,10,.12],fps:8});
// Esse der Schmiede: Glut atmet, Funken steigen im Herd; L4LEBEN.glut(0…1) macht sie heller (Blasebalg, SF4)
(function(){var o=L4.ortVon('forge');if(!o)return;var FY=o.rect.y+o.rect.h,EX=o.tuer.x+40,EW=78,EH=m(.85),q={x:EX+6,y:FY-EH-6,w:EW-12,h:EH+6},N=8;
 var funken=function(g,k){var hell=k>=N,kk=k%N;for(var j=0;j<(hell?5:3);j++){var p=(kk/N+j/(hell?5:3))%1,sx=8+hash(j*7.1+Math.floor(kk/N+j))*(q.w-16),sy=q.h-14-p*(q.h-20);
   g.globalAlpha=1-p*.7;R(g,sx+Math.sin(p*9+j)*2,sy,1,1,p<.4?'#ffe890':'#f0a030');g.globalAlpha=1}};
 var l=ueberzug({id:'sf7-esse',art:'flamme',ab:.5,quellen:['sf3-forge'],q:q,rand:[0,0,0,0],n:2*N,fps:8,wahl:warm,
  farbe:function(P,i,k,aus){var hell=k>=N,kk=k%N,puls=.88+.16*Math.sin(TAU*kk/N),z=hash(k*17.1+(P.xs[i]>>1)*3.3+(P.ys[i]>>1)*5.7),f=(hell?1.22:1)*puls*(.86+.24*z),w=f>1?(f-1)*160:0;
   aus[0]=Math.min(255,P.cs[i*3]*f+w)|0;aus[1]=Math.min(255,P.cs[i*3+1]*f+w*.85)|0;aus[2]=Math.min(255,P.cs[i*3+2]*f+w*.4)|0},
  ueber:funken,folge:function(t){return Math.floor(t*8+.5)%N+(E.staerke>.5?N:0)}});
 E.glut=function(v){E.staerke=Math.max(0,Math.min(1,+v||0))}})();
if(!E.glut)E.glut=function(){};

// ════════ Fahnen und Wäsche ════════
(function(){var B=root.L4BODEN,fy=B&&B.tor&&B.tor.y1||1376,tb=B&&B.tor?B.tor:{x0:700,x1:902};
 [tb.x0+33,tb.x1-33].forEach(function(cx,i){wehen('sf7-fahne-tor-'+i,['sf1-tor'],{x:cx-14,y:fy-124,w:28,h:49},function(r,g,b,x,y){return y<fy-84||Math.abs(x-cx)<=14-(y-(fy-84))*14/8})})})();
(function(){var o=L4.ortVon('armoury');if(!o)return;var FY=o.rect.y+o.rect.h,TX=o.tuer.x,WH=m(2.0);
 [TX-58,TX+42].forEach(function(fx,i){wehen('sf7-fahne-waffenkammer-'+i,['sf3-armoury'],{x:fx,y:FY-WH+8,w:16,h:46},stoff,{staerke:.12,saum:2})})})();
wehen('sf7-fahne-kaserne',['barracks','barracks-s1','barracks-s2'],{x:185,y:566,w:20,h:45},rot,{staerke:.12,saum:2});   // die zweite Bucht ist der Abgang, dort hängt keine Fahne
[668,762,856].forEach(function(bx,i){wehen('sf7-feldzeichen-'+i,['troop-yard-zeichen-'+i],{x:bx-20,y:910,w:48,h:52},rot,{staerke:.14,saum:2,n:8,fps:7})});
// Wäsche der Kaserne (Stücke wie in haeuser-west.js) und unter dem Laubengang des Ludus
(function(){var LX=96,y0=617,ST=[[16,22,26],[42,14,16],[60,24,30],[88,10,12],[100,20,24]],R2=ST.map(function(w){var t=(w[0]+w[1]/2-8)/120;return{x:LX+w[0],y:y0+Math.round(Math.sin(Math.PI*t)*7)-1,w:w[1],h:w[2]+2}});
 wehen('sf7-waesche-kaserne',['barracks-waesche'],{x:LX+14,y:612,w:110,h:52},function(r,g,b,x,y){for(var i=0;i<R2.length;i++){var s=R2[i];if(x>=s.x&&x<s.x+s.w&&y>=s.y&&y<s.y+s.h)return true}return false},{staerke:.1,saum:2,n:8,fps:6})})();
(function(){var o=L4.ortVon('ludus'),MA=L4.mauer;if(!o||!MA)return;var r=o.rect,X=r.x,X1=Math.min(r.x+r.w,MA.x1-MA.d-3),W=X1-X,FY=r.y+r.h,p1=X+Math.round(W*.36),y=FY-m(.9);
 wehen('sf7-waesche-ludus',['sf3-ludus-laube'],{x:p1+14,y:y-1,w:22*3+16,h:22},function(rr,g,b,x,yy){return yy>y&&(x-p1-16)%22<12&&x>=p1+16},{staerke:.1,saum:2,n:8,fps:6})})();

// ════════ Bäume ════════
// Nur Büschel am oberen Kronenrand und die Spitzen der Zypressen bewegen sich: so bleibt die neu zu malende Fläche klein (eine ganze Krone kostete beim
// Hineinzoomen gedrosselt bis 30 ms je Bild, gemessen am 14.12.2026)
(function(){if(root.L4GEL)return;var B=root.L4BODEN,BA=B&&B.baum||{x:905,y:730},cx=BA.x,cy=BA.y-138;
 [168,196,224,252,280,308,336,8].forEach(function(a,i){var r=a*Math.PI/180,x=Math.round(cx+Math.cos(r)*72),y=Math.round(cy+Math.sin(r)*31);
  wiegen('sf7-olive-'+i,'sf1-olive',{x:x-11,y:y-11,w:22,h:20},1.2,{n:12,fps:4,ph:i*1.3,anteil:.8})})})();
(function(){var B=root.L4BODEN,Z=B&&B.zypressen||[];Z.forEach(function(z,i){var hz=Math.ceil(110*z[2]);wiegen('sf7-zypresse-'+i,'sf1-zypresse-'+i,{x:z[0]-10,y:z[1]-hz,w:20,h:Math.round(hz*.45)},1.3,{n:12,fps:4,anteil:1,ph:i*2.1})})})();

// ════════ Rauch (ebene 'oben': über allen Dächern) ════════
function rauch(id,cx,top,o){var H=o.hoehe,Rr={x:cx-14,y:top-H,w:52,h:H+4},n=24,st=streifen(Rr.w,Rr.h,n);
 var l=leben({id:id,rect:Rr,fps:8,ebene:'oben',male:function(g,t){setze(g,st,Math.floor(t*8+.5)%n,Rr.x,Rr.y)}});l.art='rauch';
 bau.push(function(){for(var k=0;k<n;k++)bildMalen(st,k,function(g,k){for(var i=0;i<o.wolken;i++){var p=(k/n+i/o.wolken)%1,x=14+p*o.wind+Math.sin(p*7+i*2.1)*2.5*p,y=H-p*(H-8),r=1.5+p*o.r,
   a=o.a*(1-p)*(p<.1?p/.1:1);g.globalAlpha=a;scheibe(g,x,y,r,o.farbe[i%2]);g.globalAlpha=a*.6;scheibe(g,x-r*.3,y-r*.3,r*.55,o.farbe[2])}g.globalAlpha=1})});return l}
(function(){var o=L4.ortVon('forge');if(o&&!ersetzt('forge'))rauch('sf7-rauch-schmiede',o.tuer.x+79,o.rect.y-46,{hoehe:76,wolken:7,wind:24,r:7,a:.8,farbe:['#4e4a44','#5e5a52','#7a766c']})})();
if(!ersetzt('barracks'))rauch('sf7-rauch-kaserne',131,452,{hoehe:70,wolken:5,wind:18,r:6,a:.62,farbe:['#a8a496','#c9c6b4','#e6e2d2']});
var KHH=!!bildVon('khh-haus');      // neues Medicus-Haus (medicushaus.js): Rauch, Laterne und Fliegen hat es selbst
if(!KHH)rauch('sf7-rauch-medicus',404,765,{hoehe:66,wolken:5,wind:18,r:5,a:.55,farbe:['#a8a496','#c9c6b4','#e6e2d2']});

// ════════ Kleine Tiere als Leben: Fliegen, Ratten, Krähen, Vogelschwarm ════════
var FLIEGE=streifen(1,1,1),RATTE=streifen(9,6,6),KRAEHE=streifen(9,7,4),VOGEL=streifen(7,4,2);
bau.push(function*(){bildMalen(FLIEGE,0,function(g){R(g,0,0,1,1,'#1a1612')});
 for(var k=0;k<6;k++){yield;bildMalen(RATTE,k,function(g,k){var l=k>=3,kk=k%3;g.save();if(l){g.translate(9,0);g.scale(-1,1)}   // 0 sitzt, 1 schnuppert, 2 läuft
  R(g,1,2,5,3,'#5e5650');R(g,2,2,3,1,'#6e665e');R(g,5,kk===1?1:2,3,2,'#6e665e');R(g,5,kk===1?0:1,1,1,'#8a7a72');R(g,8,kk===1?2:3,1,1,'#c08080');R(g,7,kk===1?1:2,1,1,'#111');
  R(g,0,4,1,1,'#8a7a72');R(g,kk===2?0:1,5,kk===2?2:1,1,'#8a7a72');if(kk===2){R(g,2,5,1,1,'#4a4440');R(g,5,5,1,1,'#4a4440')}g.restore()})}
 for(k=0;k<4;k++)bildMalen(KRAEHE,k,function(g,k){var l=k>=2,pk=k%2;g.save();if(l){g.translate(9,0);g.scale(-1,1)}   // nach 1.0 (ludus.js: Krähen auf der Nordmauer)
  R(g,1,2,5,3,'#1d1b1e');R(g,5,pk?3:0,3,3,'#1d1b1e');R(g,8,pk?4:1,1,1,'#b08a3c');R(g,6,pk?3:1,1,1,'#6a6a70');R(g,0,3,2,1,'#2a282c');R(g,2,5,1,2,'#1d1b1e');R(g,4,5,1,2,'#1d1b1e');g.restore()});
 for(k=0;k<2;k++)bildMalen(VOGEL,k,function(g,k){if(k){R(g,0,0,1,1,'#2a2420');R(g,1,1,2,1,'#2a2420');R(g,3,2,1,1,'#2a2420');R(g,4,1,2,1,'#2a2420');R(g,6,0,1,1,'#2a2420')}
  else{R(g,0,2,2,1,'#2a2420');R(g,2,2,3,1,'#2a2420');R(g,5,2,2,1,'#2a2420');R(g,3,1,1,1,'#2a2420')}})});
// Fliegen (Lagerhaus: Kornsäcke; Medicus: Schubkarre mit dem Fuß)
function fliegen(id,host,cx,cy,anz){var h=bildVon(host);if(!h)return;var Rr={x:cx-10,y:cy-7,w:21,h:15};
 var l=leben({id:id,rect:Rr,fps:12,ab:1,ebene:'sortiert',fy:h.fy+.01,male:function(g,t){for(var i=0;i<anz;i++){var q=t*(3+i)+i*2;setze(g,FLIEGE,0,Math.round(cx+Math.sin(q)*6+Math.sin(q*2.7)*2),Math.round(cy+Math.cos(q*1.3)*4))}}});l.art='tier'}
(function(){var o=L4.ortVon('warehouse');if(!o)return;var FY=o.rect.y+o.rect.h,sx=o.tuer.x-m(1.3)/2+m(1.3)+14;
 fliegen('sf7-fliegen-lager','sf3-warehouse',sx+6,FY-22,5);
 // Ratten auf den Kornsäcken: eine sitzt oben und knabbert, eine kommt hinter den Säcken hervor, schnuppert und huscht zurück
 var h=bildVon('sf3-warehouse');if(!h)return;var Rr={x:sx-12,y:FY-m(.32)-10,w:48,h:m(.32)+14},top=FY-m(.32)-3;
 var l=leben({id:'sf7-ratten',rect:Rr,fps:8,ab:1,ebene:'sortiert',fy:h.fy+.01,male:function(g,t){var p=t%14,q=(t*8)|0;
  setze(g,RATTE,(q%5===0?1:0)+(p>7&&p<11?3:0),sx-5,top-4);   // knabbert, schnuppert, dreht sich ab und zu um
  var p2=(t+5)%11,ex=sx+28,f=RATTE.f[2];if(p2<1){var w=Math.round(p2*9);if(f&&w>0)g.drawImage(f.s.c,f.x+9-w,f.y,w,6,ex-2,FY-6,w,6)}   // kommt hinter den Säcken hervor
  else if(p2<3.5)setze(g,RATTE,q%3===0?1:0,ex-2,FY-6);else if(p2<4.2)setze(g,RATTE,5,Math.round(ex-2-(p2-3.5)*12),FY-6)}});l.art='tier'})();
(function(){var h=bildVon('medicus-karre');if(h)fliegen('sf7-fliegen-karre','medicus-karre',h.x+h.w/2+6,h.y+8,4)})();
// Krähen auf der Nordmauer (wie 1.0): hüpfen und picken ab und zu; sitzen auf der Mauerkrone
var kraehen=[];
(function(){var h=bildVon('sf1-mauer-nord');if(!h)return;[[420,0],[905,1.7],[1290,3.1]].forEach(function(e,i){var c={x:e[0],y:h.y+12,ph:e[1],l:i===1};kraehen.push(c);
 var l=leben({id:'sf7-kraehe-'+i,rect:{x:e[0]-1,y:h.y-9,w:11,h:33},fps:8,ab:1,ebene:'sortiert',fy:h.fy+.01,male:function(g,t){var p=(t+c.ph*2.3)%6,hop=p<.3?-2:0,pk=p>3&&p<3.4?1:0;
  setze(g,KRAEHE,pk+(c.l?2:0),c.x,c.y-7+hop)}});l.art='tier'});
 // Mauerkrone suchen (erste deckende Zeile von oben), nur beim Vorzeichnen
 bau.push(function(){if(!h.img)return;var g=h.img.getContext('2d');kraehen.forEach(function(c){var d=g.getImageData(Math.round(c.x+4-h.x),0,1,Math.min(60,h.img.height)).data;
  for(var y=0;y<d.length/4;y++){var r=d[y*4],gg=d[y*4+1],b=d[y*4+2];if(d[y*4+3]>200&&r>140&&b>90&&Math.abs(r-gg)<30){c.y=h.y+y;break}}})})})();
// Vogelschwarm: alle 55 s einmal quer über das Feld (oben, über allem)
var SCHWARM=7,schwarmR={x:-999,y:-999,w:1,h:1},SW={C:55,D:11};
function schwarmLage(t,i,aus){var c=Math.floor(t/SW.C),u=(t-c*SW.C)/SW.D;if(u<0||u>1)return false;var dir=hash(c*1.1)>.5?1:-1,y0=260+hash(c*3.3)*880,dy=(hash(c*5.7)-.5)*500;
 var x=dir>0?-80+u*1760:1680-u*1760,y=y0+dy*u+Math.sin(u*9+c)*12,row=Math.ceil(i/2),side=i%2?1:-1;
 aus[0]=Math.round(x-dir*row*9+Math.sin(t*2+i)*1.5);aus[1]=Math.round(y+side*row*6+Math.cos(t*2.3+i)*1.5);return true}
var LG=[0,0];
var schwarm=leben({id:'sf7-schwarm',rect:schwarmR,fps:12,ebene:'oben',male:function(g,t){for(var i=0;i<SCHWARM;i++)if(schwarmLage(t,i,LG))setze(g,VOGEL,Math.floor(t*8+i*.7)%2,LG[0]-3,LG[1]-2)}});schwarm.art='tier';
function schwarmRahmen(t){var q=Math.floor(t*12),x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 for(var d=-3;d<=1;d++)for(var i=0;i<SCHWARM;i++)if(schwarmLage((q+d)/12,i,LG)){x0=Math.min(x0,LG[0]);y0=Math.min(y0,LG[1]);x1=Math.max(x1,LG[0]);y1=Math.max(y1,LG[1])}
 if(x0>x1){schwarmR.x=-999;schwarmR.y=-999;schwarmR.w=1;schwarmR.h=1}else{schwarmR.x=x0-5;schwarmR.y=y0-4;schwarmR.w=x1-x0+11;schwarmR.h=y1-y0+8}}

// ════════ Hühner und Hund: echte Figuren (L4.figur), nach der Fußlinie sortiert ════════
var GK=L4.gehkarte;function frei(x,y){return GK.wert(x,y)!==2}
function linieFrei(ax,ay,bx,by,lang){var n=Math.ceil(Math.hypot(bx-ax,by-ay)/5);for(var i=1;i<=n;i++){var x=ax+(bx-ax)*i/n,y=ay+(by-ay)*i/n;if(!frei(x,y)||lang&&(!frei(x-lang,y)||!frei(x+lang,y)))return false}return true}
var HL=18;function hundFrei(x,y){return frei(x,y)&&frei(x-HL,y)&&frei(x+HL,y)}   // der Hund ist länger als eine Figur breit ist: Schnauze und Schwanz bleiben aus Häusern
// Huhn 0,15 Figurenhöhen (8 Punkte), Bild 14 × 12, Fuß bei (7, 10); 7 Haltungen × 2 Richtungen
var HPAL=[['#e8e2d0','#c4bba4','#d4ccb8'],['#a8683a','#7e4a28','#94592f'],['#3a3430','#26221f','#4a423a']],HUHN=HPAL.map(function(){return streifen(14,12,14)});
function huhnMalen(g,p,pose){var ox=7,oy=10,B=p[0],S=p[1],W=p[2],kopf=pose===3?1:pose===4?2:0;
 g.globalAlpha=.2;R(g,ox-4,oy,9,1,'#1c1410');g.globalAlpha=1;
 var bein=pose===1?1:pose===2?-1:0;R(g,ox-1+bein,oy-2,1,2,'#d09a40');R(g,ox+1-bein,oy-2,1,2,'#d09a40');
 if(pose===5||pose===6){R(g,ox-3,oy-1,2,1,'#d09a40');if(pose===6){R(g,ox-6,oy-1,1,1,'#b89a68');R(g,ox-7,oy-2,1,1,'#b89a68')}}
 R(g,ox-4,oy-6,8,4,B);R(g,ox-3,oy-7,6,1,B);R(g,ox-4,oy-3,8,1,S);R(g,ox-6,oy-9,2,4,S);R(g,ox-5,oy-8,1,2,B);R(g,ox-2,oy-5,4,2,W);
 if(kopf===0){R(g,ox+3,oy-9,3,3,B);R(g,ox+4,oy-10,2,1,'#c83a2a');R(g,ox+6,oy-8,1,1,'#e0a030');R(g,ox+4,oy-8,1,1,'#111');R(g,ox+5,oy-6,1,1,'#c83a2a')}
 else if(kopf===1){R(g,ox+4,oy-6,3,3,B);R(g,ox+5,oy-7,2,1,'#c83a2a');R(g,ox+7,oy-5,1,1,'#e0a030');R(g,ox+5,oy-5,1,1,'#111')}
 else{R(g,ox+4,oy-4,3,3,B);R(g,ox+5,oy-5,2,1,'#c83a2a');R(g,ox+7,oy-2,1,1,'#e0a030');R(g,ox+5,oy-3,1,1,'#111')}}
bau.push(function*(){for(var pi=0;pi<HPAL.length;pi++)for(var k=0;k<14;k++){yield;bildMalen(HUHN[pi],k,function(g,k){g.save();if(k>=7){g.translate(14,0);g.scale(-1,1)}huhnMalen(g,HPAL[pi],k%7);g.restore()})}});
// Hund nach 1.0 (village-life.js, drawDogVector), Maßstab 0,8 → 0,35 Figurenhöhen; dazu Schlafen (neu im selben Stil). Bild 46 × 28, Fuß bei (20, 24)
var HS=.8,HUND=streifen(46,28,26),HAX=20,HAY=24;
function hundMalen(g,pose){var r=function(x,y,w,h,c){var x0=Math.round(x*HS),y0=Math.round(y*HS);R(g,HAX+x0,HAY+y0,Math.max(1,Math.round((x+w)*HS)-x0),Math.max(1,Math.round((y+h)*HS)-y0),c)};
 g.globalAlpha=.25;r(-14,0,30,3,'#26332d');g.globalAlpha=1;
 if(pose>=9){var a=pose%2;r(-15,-9-a,29,9+a,'#483c2e');r(-14,-9-a,27,6,'#97744d');r(-10,-9-a,9,3,'#584536');r(4,-3,12,3,'#8d6745');
  r(9,-12,11,9,'#ae8758');r(17,-8,7,4,'#c3a476');r(22,-8,3,3,'#30382d');r(12,-8,3,1,'#202822');r(9,-12,3,7,'#503c2e');r(-20,-5,7,3,'#715039');r(-21,-7,3,3,'#aa8558');
  if(pose>=11){r(14,-20-a*2,3,1,'#e8e2d0');r(16,-19-a*2,1,1,'#e8e2d0');r(14,-18-a*2,3,1,'#e8e2d0')}return}
 var walk=pose<4,ph=walk?pose*Math.PI/2:0,step=walk?Math.round(Math.sin(ph)*3):0,sniff=pose===5||pose===6,pee=pose===7||pose===8;
 [[-9,1],[8,-1]].forEach(function(e){r(e[0]+step*e[1],-8,3,9,'#594432');if(!(pee&&e[0]<0))r(e[0]-2-step*e[1],-7,3,8,'#8d6745')});
 if(pee){r(-12,-10,7,3,'#a17d51');for(var n=0;n<4;n++)r(-15-n*2,-7+n*2+(pose===8?(n%2):0),2,1,'#dcc365')}
 r(-13,-17,24,11,'#483c2e');r(-12,-17,22,8,'#97744d');r(-9,-17,9,4,'#584536');r(-9,-8,16,3,'#b08f63');
 var hy=sniff?(pose===6?-17:-18):-21,hx=sniff?13:11;r(hx-3,hy,10,10,'#ae8758');r(hx+5,hy+5,7,4,'#c3a476');r(hx+10,hy+5,3,3,'#30382d');r(hx+3,hy+3,2,2,'#202822');r(hx-3,hy,3,8,'#503c2e');r(hx+5,hy+9,4,2,'#b87b68');
 var sw=walk?Math.round(Math.sin(ph)*2):0;r(-17,-19+sw,3,9,'#715039');r(-20,-23+sw,4,5,'#aa8558');if(pose===6)r(26,-13,2,1,'#b8b5a1')}
bau.push(function*(){for(var k=0;k<26;k++){yield;bildMalen(HUND,k,function(g,k){g.save();if(k>=13){g.translate(46,0);g.scale(-1,1)}hundMalen(g,k%13);g.restore()})}});
// Haltungen: 0–3 gehen, 4 stehen, 5–6 schnuppern, 7–8 pinkeln, 9–10 schlafen, 11–12 schlafen mit „z“

function figur(id,x,y,st,ax,ay,bw,bh,tier){var f=L4.figur({id:id,x:x,y:y,fy:y,bw:bw,bh:bh,art:'tier',male:function(g){setze(g,st,tier.k,f.x-ax,f.fy-ay)}});return f}
// Hühner: drei auf der Wiese zwischen Kaserne und Medicus, zwei picken das verstreute Korn vor dem Lagerhaus
var ZONEN=[KHH?{x:108,y:742,r:42}:{x:190,y:738,r:70},{x:1190,y:1112,r:26}];
function zonenPunkt(z,aus){for(var v=0;v<12;v++){var a=zufall()*TAU,d=Math.sqrt(zufall())*z.r,x=Math.round(z.x+Math.cos(a)*d),y=Math.round(z.y+Math.sin(a)*d*.7);if(frei(x,y)&&frei(x-6,y)&&frei(x+6,y)){aus[0]=x;aus[1]=y;return true}}return false}
var ZP=[0,0];
[[0,0],[0,1],[0,2],[1,1],[1,0]].forEach(function(e,i){var z=ZONEN[e[0]];if(!zonenPunkt(z,ZP)){ZP[0]=z.x;ZP[1]=z.y}
 var t={art:'huhn',z:z,x:ZP[0],y:ZP[1],zu:'stehen',rest:zufall()*3,tx:0,ty:0,blick:zufall()<.5?-1:1,ph:zufall()*4,k:0,pal:e[1]};
 t.f=figur('sf7-huhn-'+i,t.x,t.y,HUHN[e[1]],7,10,8,13,t);t.st=HUHN[e[1]];E.tiere.push(t)});
function huhnTakt(t,dt){t.ph+=dt;
 if(t.zu==='gehen'){var dx=t.tx-t.x,dy=t.ty-t.y,d=Math.hypot(dx,dy),s=Math.min(d,15*dt);if(d>.3){t.x+=dx/d*s;t.y+=dy/d*s;if(Math.abs(dx)>.3)t.blick=dx>0?1:-1}
  if(d<.6){t.zu=['picken','scharren','picken','stehen'][(zufall()*4)|0];t.rest=1.5+zufall()*4}t.k=1+((t.ph*7|0)&1)}
 else{t.rest-=dt;if(t.rest<=0){if(zufall()<.55&&zonenPunkt(t.z,ZP)&&linieFrei(t.x,t.y,ZP[0],ZP[1])){t.tx=ZP[0];t.ty=ZP[1];t.zu='gehen'}else{t.zu=['picken','scharren','stehen'][(zufall()*3)|0];t.rest=1+zufall()*3;if(zufall()<.3)t.blick=-t.blick}}
  t.k=t.zu==='picken'?((t.ph*4|0)%3===2?0:3+((t.ph*6|0)&1)):t.zu==='scharren'?5+((t.ph*3.5|0)&1):0}
 t.k+=t.blick<0?7:0;t.f.x=Math.round(t.x);t.f.fy=t.f.y=Math.round(t.y)}

// Hund: schläft vor dem Heu am Lagerhaus; wacht ab und zu auf, läuft einem Gladiator hinterher (wie 1.0: schnuppert, pinkelt), geht wieder schlafen
var BETT={x:962,y:1112};(function(){if(!hundFrei(BETT.x,BETT.y)){var o=L4.ortVon('warehouse');if(o){BETT.x=o.tuer.x;BETT.y=o.tuer.y+10}}})();
var hund={art:'hund',x:BETT.x,y:BETT.y,zu:'schlafen',rest:8+zufall()*20,blick:1,ph:0,k:9,ziel:null,weg:null,neu:0,folge:0};
hund.f=figur('sf7-hund',hund.x,hund.y,HUND,HAX,HAY,23,25,hund);E.tiere.push(hund);E.hund=hund;
function gladiatoren(){var a=L4.figuren(),o=[];for(var i=0;i<a.length;i++){var f=a[i];if((f.gladiator===true||f.art==='gladiator'||/^sf5-/.test(f.id))&&f.x>0)o.push(f)/* SF5: Gladiatorfiguren heißen sf5-…, ausgeblendete parken weit draußen */}return o}
function wegZu(t,x,y){if(linieFrei(t.x,t.y,x,y,t.art==='hund'?HL:0)){t.weg=[{x:x,y:y}];return true}var w=L4.weg({x:Math.round(t.x),y:Math.round(t.y)},{x:x,y:y});if(!w){t.weg=null;return false}t.weg=w.slice(1);return true}
function gehen(t,v,dt){if(!t.weg||!t.weg.length)return true;var p=t.weg[0],dx=p.x-t.x,dy=p.y-t.y,d=Math.hypot(dx,dy),s=Math.min(d,v*dt);
 if(d>.1){t.x+=dx/d*s;t.y+=dy/d*s;if(Math.abs(dx)>.3)t.blick=dx>0?1:-1}
 if(d<v*dt+.4)t.weg.shift();return!t.weg.length}
function hundTakt(t,dt){t.ph+=dt;var gang=0;
 if(t.zu==='schlafen'){t.rest-=dt;t.k=9+((t.ph*.7|0)&1)+(((t.ph/4)|0)%3===1?2:0);if(t.rest>0)return setzen(t);
  var g=gladiatoren(),c=null,bd=420;for(var i=0;i<g.length;i++){var d=Math.hypot(g[i].x-t.x,g[i].fy-t.y);if(d<bd){bd=d;c=g[i]}}
  t.zu='aufstehen';t.rest=1.2;t.ziel=c;}
 else if(t.zu==='aufstehen'){t.rest-=dt;t.k=4;if(t.rest<=0){if(t.ziel){t.zu='folgen';t.folge=8+zufall()*10;t.neu=0}else{var w=L4.netz().knoten,n=w[(zufall()*w.length)|0];
   if(n&&Math.hypot(n.x-BETT.x,n.y-BETT.y)<320&&wegZu(t,n.x,n.y))t.zu='bummeln';else{t.zu='schlafen';t.rest=20+zufall()*30}}}}
 else if(t.zu==='folgen'){var z=t.ziel;t.folge-=dt;t.neu-=dt;if(!z||z.x<0||L4.figuren().indexOf(z)<0||t.folge<=0){t.zu='schnueffeln';t.rest=3;t.ziel=null}
  else{if(t.neu<=0){t.neu=.5;var fx=z.x-(t.zlx!=null&&z.x<t.zlx?-1:1)*27,fy=z.fy-4;t.zlx=z.x;if(!hundFrei(fx,fy)){fx=z.x;fy=z.fy+6}if(!hundFrei(fx,fy)){t.weg=null;fx=t.x;fy=t.y}if(Math.hypot(fx-t.x,fy-t.y)>8)wegZu(t,fx,fy);else t.weg=null}
   if(t.weg&&t.weg.length){gehen(t,58,dt);gang=1}else{t.k=5+((t.ph*3|0)&1);if(z.x!==t.x)t.blick=z.x>t.x?1:-1}}}
 else if(t.zu==='bummeln'){if(gehen(t,34,dt)){t.zu=zufall()<.3?'pinkeln':'schnueffeln';t.rest=t.zu==='pinkeln'?2.8:3}else gang=1}
 else if(t.zu==='schnueffeln'||t.zu==='pinkeln'){t.rest-=dt;t.k=t.zu==='pinkeln'?7+((t.ph*6|0)&1):5+((t.ph*3|0)&1);if(t.rest<=0){if(t.zu==='schnueffeln'&&zufall()<.22){t.zu='pinkeln';t.rest=2.8}else{t.zu='heim';wegZu(t,BETT.x,BETT.y)}}}
 else if(t.zu==='heim'){if(gehen(t,34,dt)||!t.weg){if(Math.hypot(t.x-BETT.x,t.y-BETT.y)>2&&!t.weg)wegZu(t,BETT.x,BETT.y);if(!t.weg||!t.weg.length){t.x=BETT.x;t.y=BETT.y;t.zu='schlafen';t.rest=25+zufall()*45;t.blick=1}}else gang=1}
 if(gang)t.k=(t.ph*8|0)%4;setzen(t)}
function setzen(t){t.f.x=Math.round(t.x);t.f.fy=t.f.y=Math.round(t.y);t.k=t.k%13+(t.blick<0?13:0)}

// ── Takt: Vorzeichnen in Häppchen, Schwarmrahmen, Tiere; nur solange das Feld läuft ──
var raf=0,letzt=0,sicht={x0:0,y0:0,x1:1600,y1:1600},sichtUhr=0,weit=0,halt=false;
function sichtNeu(){var k=L4.kamera();if(!k.cw)return;skala=k.z*k.dpr;fernNah();var w=k.cw/k.z/2+120,h=k.ch/k.z/2+120;sicht.x0=k.x-w;sicht.x1=k.x+w;sicht.y0=k.y-h;sicht.y1=k.y+h}
function drin(t){return t.x>sicht.x0&&t.x<sicht.x1&&t.y>sicht.y0&&t.y<sicht.y1}
function tiere(dt){weit+=dt;var alle=weit>=.5;for(var i=0;i<E.tiere.length;i++){var t=E.tiere[i];if(!drin(t)&&!alle)continue;var d=drin(t)?dt:Math.min(weit,.5);if(t.art==='huhn')huhnTakt(t,d);else hundTakt(t,d)}if(alle)weit=0}
function takt(ts){raf=0;if(!(L4.laeuft&&L4.laeuft())){letzt=0;setTimeout(wecken,500);return}
 var t=ts/1000,dt=letzt?Math.min(.1,t-letzt):0;letzt=t;arbeiten(BAU_MS);schwarmRahmen(t);
 sichtUhr-=dt;if(sichtUhr<=0){sichtUhr=.25;sichtNeu()}if(!halt)tiere(dt)
 raf=root.requestAnimationFrame(takt)}
function wecken(){if(!raf&&root.requestAnimationFrame)raf=root.requestAnimationFrame(takt)}
// MV11 (marktleben.js): dieselben Tiere für den Markt. tier(name) = Bildstreifen {w,h,n,f}, setze(g,streifen,bild,x,y)
E.tier=function(n){return{hund:HUND,huhn:HUHN,ratte:RATTE,kraehe:KRAEHE,fliege:FLIEGE}[n]};E.setze=setze;E.hundMalen=hundMalen;
E.halt=function(v){halt=!!v};E.takt=function(dt){tiere(dt||1/30)};E.schwarmRahmen=schwarmRahmen;E.schwarmLage=schwarmLage;E.boegen=boegen;E.bett=BETT;
if(root.requestAnimationFrame)wecken();
})(typeof self!=='undefined'?self:this);
