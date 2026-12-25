// WAS DIE DATEI TUT: HM6c (HAUPTMENUE_FAHRPLAN.md): die Fahrt des Hauptmenüs unter die Erde. self.AT3MENUEUNTEN. Geladen nur von hauptmenue.js, kurz bevor sie gebraucht wird.
// · Einmal je Durchlauf, in „Panis nullus“: vom Pfahl durchs Tor der Kaserne, die Treppe hinab zu den Schlafenden und zu dem einen vor seinem leeren Napf, und wieder hoch. Ohne Blende, ohne Ladepause (Bildrechnung aus HM4, tools/hm-fahrt-seite.js).
// · Unten ist es die echte Karte aus dem Spiel (ludus/unten/kaserne.js). Sie öffnet schon während der Anfahrt verdeckt (L4U.oeffne(…, {vorab:true})) und zeichnet sich in Häppchen vor; das Feld oben läuft weiter, bis der Schacht das Bild ganz füllt, dann ruht es.
//   Es malt also immer nur eine Karte. Der Schacht liegt als eigene Leinwand darüber (höchstens FLAECHE Punkte) und hat zwei Fenster: oben die Tür, unten die Karte.
// · Zu langsam: Ist die Karte kurz vor der Tür nicht fertig oder ruckelt das Bild schon vorher, kehrt die Kamera um und bleibt danach oben; dann fährt sie wie in HM6b1 zu den Ochsen.
// · Kein Spielstand: Schlafende aus hauptmenue/unten.webp (tools/hm6-unten.cjs). Solange die Karte offen ist, bekommt sie Leute und Räume geliehen (L4LEUTE, AT3SPIELSTAND.untenLage), gespeichert wird nichts.
// · zu(): alles weg, auch mitten in der Fahrt (Menüblatt, New game, Load, Standbild). Notausschalter ?hmunten=0.
(function(root){'use strict';
var FAHRT={id:'kaserne',lied:'panis',ab:12.4,an:4.6,auf:4.6,tief:10.6,tor:{x:329.4,y:592,w:42,h:61},weg:[[0,256,246,3.2],[2.8,300,252,3.1],[5.6,700,712,2.9],[7.6,868,756,3.1],[10.6,876,768,3.4]]};
var TS=2,LANG=3,NAH=.3,SICHT=2.05,ABST=.55,PRUEF=1.1;      // Sekunden im Schacht · Länge des Schachts · Abstand, ab dem die Öffnung das Bild deckt · ab hier sieht man das untere Fenster · Abstand der Bögen · so lange vor der Tür muss die Karte fertig sein
FAHRT.len=FAHRT.an+TS+FAHRT.tief+TS+FAHRT.auf;FAHRT.da=FAHRT.ab+FAHRT.len;
if(typeof module!=='undefined'&&module.exports){module.exports={FAHRT:FAHRT,TS:TS};return}
var D=root.document,V='181c7a4e',DAT=null,BILD=null,E=null,LAD=null,FLAECHE=330000;
var Z=null,NEIN=false,LANGSAM='',M={fahrten:0,abbruch:0,grund:'',oeffnenMs:0,bereitS:-1,ms:0,max:0,n:0,fehler:''};
function fehl(e){M.fehler=String(e&&e.stack||e).slice(0,300);if(root.console)console.warn('HM6c:',e)}
function klemm(x){return x<0?0:x>1?1:x}
function weich(x){x=klemm(x);return x*x*x*(x*(6*x-15)+10)}
function lw(w,h){var c=D.createElement('canvas');c.width=w;c.height=h;return c}
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}

// ══════ Schacht ══════ gemauerte Bögen aus HM4, einmal gemalt
var OW=48,OH=84,RW=OW*4,RH=OH*3,OX=(RW-OW)/2,OY=OH,STEIN=['#6e604f','#7a6a5a','#665849','#5c5043'],FUGE='#17110d',NACHT='#050407',MASKE=null,RING=[],SCHATTEN=null,GLUT=null;
function hs(a,b,c){var h=(a*374761393+b*668265263+(c||0)*1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
function rand(y){var r=OW/2;return y>=r?0:Math.round(r-Math.sqrt(Math.max(0,r*r-(r-y-.5)*(r-y-.5))))}
function loch(g){g.globalCompositeOperation='destination-out';for(var y=0;y<OH-5;y++){var a=rand(y);R(g,OX+a,OY+y,OW-2*a,1,'#000')}g.globalCompositeOperation='source-over'}
function ring(n){var c=lw(RW,RH),g=c.getContext('2d'),x,y,i;
 for(y=0,i=0;y<RH;y+=9,i++)for(x=-(i&1)*8;x<RW;){var l=13+(hs(i,x,n)*9|0);R(g,x,y,l,9,FUGE);R(g,x+1,y+1,l-1,8,STEIN[hs(x,i,n+7)*4|0]);R(g,x+1,y+1,l-1,1,'rgba(255,235,200,.16)');if(hs(x,i,n+3)>.75)R(g,x+3,y+4,4,1,'rgba(0,0,0,.35)');x+=l}
 for(i=0;i<=12;i++){var w=Math.PI*i/12;g.save();g.translate(Math.round(OX+OW/2-Math.cos(w)*(OW/2+5)),Math.round(OY+OW/2-Math.sin(w)*(OW/2+5)));g.rotate(w-Math.PI/2);R(g,-4,-6,8,12,FUGE);R(g,-3,-5,6,10,STEIN[(i+n)%4]);R(g,-3,-5,6,2,'rgba(255,235,200,.22)');g.restore()}
 for(y=OW/2,i=0;y<OH;y+=10,i++)[OX-9,OX+OW].forEach(function(q,s){R(g,q,OY+y,9,10,FUGE);R(g,q+1,OY+y+1,7,8,STEIN[(i+s+n)%4]);R(g,q+1,OY+y+1,7,1,'rgba(255,235,200,.22)')});
 R(g,OX-9,OY+OH-5,OW+18,1,FUGE);R(g,OX-8,OY+OH-4,OW+16,5,'#8d7c68');R(g,OX-8,OY+OH-4,OW+16,1,'#b8a58b');R(g,OX-9,OY+OH+1,OW+18,1,FUGE);R(g,OX-8,OY+OH+2,OW+16,9,'#5a4d40');
 for(i=0;i<5;i++)R(g,OX+hs(i,2,n)*OW,OY+OH-3+hs(i,3,n)*2,4,1,'#6e604f');
 if(n===1){R(g,OX+6,OY+OH-7,6,4,'#d8ccac');R(g,OX+7,OY+OH-6,1,1,FUGE);R(g,OX+10,OY+OH-6,1,1,FUGE);R(g,OX+13,OY+OH-5,9,1,'#d8ccac')}      // jemand hat die Treppe nicht geschafft
 loch(g);return c}
function malen(){if(RING.length)return;var g,y,a;MASKE=lw(OW,OH);g=MASKE.getContext('2d');for(y=0;y<OH;y++){a=rand(y);R(g,a,y,OW-2*a,1,'#000')}
 for(var n=0;n<3;n++)RING.push(ring(n));SCHATTEN=lw(RW,RH);g=SCHATTEN.getContext('2d');R(g,0,0,RW,RH,NACHT);loch(g);
 GLUT=lw(52,52);g=GLUT.getContext('2d');var v=g.createRadialGradient(26,26,0,26,26,26);v.addColorStop(0,'rgba(255,160,60,.34)');v.addColorStop(1,'rgba(255,120,30,0)');g.fillStyle=v;g.fillRect(0,0,52,52)}
function malenWeg(){[MASKE,SCHATTEN,GLUT].concat(RING).forEach(function(c){if(c)c.width=c.height=0});MASKE=SCHATTEN=GLUT=null;RING=[]}
function fackel(g,s,x,y,t,i){var k=s/OW,f=Math.floor(t*9+i*3)%3;function q(a,b,w,h,c){g.fillStyle=c;g.fillRect(x+a*k,y+b*k,w*k+.5,h*k+.5)}
 q(-1,0,3,9,'#3a2616');q(-2,-1,5,2,'#5f686a');q(-2,-5-f,5,5+f,'#c8481a');q(-1,-7+f,3,6-f,'#f08a24');q(0,-4,1,3,'#ffe28a');g.drawImage(GLUT,x-26*k,y-29*k,52*k,52*k)}
function biegung(d){return Math.sin(d*1.9)*.2}
// c = Ort der Kamera im Schacht (Tür 0, unteres Fenster LANG); das untere Fenster ist ein Loch in der Leinwand, darunter liegt die echte Karte
function schacht(g,G,c,t){var F=G.F,W=G.w,H=G.h,i,d,e,s,x,y=G.my,h;g.globalCompositeOperation='source-over';g.globalAlpha=1;g.imageSmoothingEnabled=false;g.fillStyle=NACHT;g.fillRect(0,0,W,H);e=LANG-c;
 if(e<SICHT){s=F/Math.max(e,.02);h=s*OH/OW;x=G.mx+(biegung(LANG)-biegung(Math.max(0,c)))*s;g.globalCompositeOperation='destination-out';g.globalAlpha=weich((SICHT-e)/1.1);g.drawImage(MASKE,x-s/2,y-h/2,s,h);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
 for(i=Math.floor((LANG-.01)/ABST);i>=0;i--){d=.25+i*ABST;if(d>=LANG-.05)continue;e=d-c;if(e<.1||e>3.4)continue;s=F/e;if(s>F*8.4)continue;x=G.mx+(biegung(d)-biegung(Math.max(0,c)))*s;var k=s/OW,l=x-s/2-OX*k,o=y-OH*k/2-OY*k;
  g.drawImage(RING[i%3],l,o,RW*k,RH*k);if(i%2===0){fackel(g,s,x-s*.62,y-s*.2,t,i);fackel(g,s,x+s*.62,y-s*.2,t,i+1)}
  g.globalAlpha=Math.min(.97,klemm((e-.15)/2.3)*1.05);g.drawImage(SCHATTEN,l,o,RW*k,RH*k);g.globalAlpha=1;
  g.fillStyle=NACHT;if(l>0)g.fillRect(0,0,l+1,H);if(l+RW*k<W)g.fillRect(l+RW*k-1,0,W,H);if(o>0)g.fillRect(0,0,W,o+1);if(o+RH*k<H)g.fillRect(0,o+RH*k-1,W,H)}}

// ══════ Rechnung der Fahrt ══════ alles hängt nur an der Sekunde u seit Beginn; ein Sprung der Uhr macht nichts kaputt
function kurve(u,v0,v1){var a=-NAH,b=LANG-NAH,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*a+(u3-2*u2+u)*v0*TS+(-2*u3+3*u2)*b+(u3-u2)*v1*TS}
// Bildmaße: Mitte der freien Fläche, und wie breit die Tür sein muss, bis ihr Bogen den ganzen Bildschirm deckt (voll)
function masse(){var f=E.flaeche(),w=root.innerWidth,h=root.innerHeight,mx=f.x+f.w/2,my=f.y+f.h/2,X=Math.max(mx,w-mx),v=200,q=Math.min(1,Math.sqrt(FLAECHE/(w*h)));
 while(v<9000&&!(X<v/2&&h-my<v*.875-v*.06&&.375*v+Math.sqrt(Math.max(0,v*v/4-X*X))>my+4))v*=1.03;
 var b=Math.min(f.w,Math.max(390,h*.62))/720,z0=E.pfahl()[2]*b;z0=Math.min(3,z0,f.h/128);return{W:w,H:h,cx:mx,cy:my,b:b,z0:z0,z1:v/FAHRT.tor.w,voll:v,q:q,w:Math.max(1,Math.round(w*q)),h:Math.max(1,Math.round(h*q)),mx:mx*q,my:my*q,F:v*NAH*q}}
function hin(G,s){var T=FAHRT.tor,P=E.pfahl(),l=Math.log(G.z1/G.z0),q=.5*s*s+.5*s*s*s,b=16*s*s*(1-s)*(1-s),dip=Math.max(0,Math.log(G.z0/(1.25*G.b))+l*.19),z=G.z0*Math.exp(l*q-dip*b),k=(1-weich(s/.8))*Math.min(1,Math.pow(G.z0/z,.7)),x=T.x,y=T.y+T.h/2;
 return{x:x+(P[0]-x)*k,y:y+(P[1]-y)*k,z:z,c:-NAH*G.z1/z,l:l}}
function kameraFuer(G,p){return{x:p.x-(G.cx-G.W/2)/p.z,y:p.y-(G.cy-G.H/2)/p.z,z:p.z}}
function lage(G,u){var f=FAHRT,ab=u<f.len/2,z=ab?u:f.len-u,an=ab?f.an:f.auf,q;if(z<an){q=hin(G,Math.max(0,z/an));q.wo='oben';return q}
 if(z<an+TS)return{wo:'schacht',c:kurve((z-an)/TS,NAH*2.5*Math.log(G.z1/G.z0)/an,.5)};return{wo:'unten',c:LANG}}
function wegPunkt(t){var P=FAHRT.weg,i=0;if(t<=P[0][0])return P[0].slice(1);while(i<P.length-1&&t>P[i+1][0])i++;if(i>=P.length-1)return P[P.length-1].slice(1);
 var a=P[i],b=P[i+1],h=b[0]-a[0],u=(t-a[0])/h,u2=u*u,u3=u2*u;function st(j,k){if(j<=0||j>=P.length-1)return 0;var l=(P[j][k]-P[j-1][k])/(P[j][0]-P[j-1][0]),r=(P[j+1][k]-P[j][k])/(P[j+1][0]-P[j][0]);return l*r<=0?0:2*l*r/(l+r)}
 return[1,2,3].map(function(k){return(2*u3-3*u2+1)*a[k]+(u3-2*u2+u)*h*st(i,k)+(-2*u3+3*u2)*b[k]+(u3-u2)*h*st(i+1,k)})}
function untenBlick(G,u){var f=FAHRT,t2=f.an+TS,q=wegPunkt(u-t2),z0=u<f.len/2?u-f.an:f.len-f.auf-u,m=.62+.38*weich((z0-.6)/(TS+.8));return{x:q[0],y:q[1],z:Math.min(3,q[2]*m*G.b)}}

// ══════ Leihen ══════ Schlafende und Räume; zurueck() stellt alles wieder her
var ALT=null;
function leihen(){var LL=root.L4LEUTE,S=root.AT3SPIELSTAND,per={},B={},L=DAT.leute,LG={kaserne:DAT.lage};L.forEach(function(q,i){per[q[0]]={name:q[1],hp:100,alter:30,talent:60,gv:0,rue:null};
  var c=lw(216,44);c.getContext('2d').drawImage(BILD,i%DAT.reihe*24,Math.floor(i/DAT.reihe)*44,24,44,192,0,24,44);B[q[0]]={bild:c,cw:24,ch:44,ax:12,ay:72,k:1}});
 ALT={LL:LL,S:S,B:B,quelle:LL.quelle,bild:LL.bild,nahe:LL.nahe,lage:S&&S.untenLage};
 LL.quelle=function(){return{seed:DAT.seed,per:per,uhr:1440*3+60}};LL.bild=function(id){return B[id]||null};LL.nahe=function(){};
 if(S)S.untenLage=function(id,v){if(id==null)return LG;if(v!==undefined)LG[id]=v;return LG[id]||null}}
function zurueck(){if(!ALT)return;var a=ALT;ALT=null;a.LL.quelle=a.quelle;a.LL.bild=a.bild;a.LL.nahe=a.nahe;if(a.S)a.S.untenLage=a.lage;Object.keys(a.B).forEach(function(k){a.B[k].bild.width=a.B[k].bild.height=0})}
// Der eine, der nicht schlafen kann, vor seinem leeren Napf (aus HM4; Napf wie in der Kellerszene „brei“)
function hungriger(K){var m=DAT.mann,C=lw(m.w*11,m.h*2),g=C.getContext('2d'),f,O='#1a110b',x=850,y=812;[8,9,10].forEach(function(s,i){g.drawImage(BILD,i*m.w,m.y,m.w,m.h,s*m.w,m.h,m.w,m.h)});
 f=root.L4U.figur({id:'hm-hunger',x:880,fy:806,bild:{bild:C,cw:m.w,ch:m.h,ax:m.ax,ay:m.ay,k:1},name:m.name});f.col=8;f.row=1;Z.mann=f;Z.C=C;
 K.leben({id:'hm-napf',rect:{x:x-10,y:y-8,w:20,h:10},ebene:'sortiert',fy:y,fps:2,male:function(g){R(g,x-9,y-1,18,2,'rgba(0,0,0,.35)');R(g,x-8,y-6,16,3,O);R(g,x-7,y-5,14,1,'#4a2f1a');R(g,x-6,y-4,12,5,O);R(g,x-5,y-4,10,4,'#8a5a33');R(g,x-5,y-4,3,4,'#b98b55')}})}

// ══════ Ablauf ══════ Z = laufende Fahrt: phase 'an' (Karte öffnet verdeckt), 'unten' (oben ruht), 'auf' (Karte ist wieder zu)
function kann(){return !!(DAT&&BILD&&!LANGSAM&&root.L4U&&root.L4U.oeffne&&root.L4KASERNE&&root.L4U.karteVon('barracks')&&root.L4U.karteVon('barracks').id==='kaserne'&&root.L4LEUTE&&root.L4LEUTE.quelle&&root.L4PLAN&&!root.L4U.offen()&&E.L4()._zmax)}
function anfang(){var L4=E.L4(),t=root.performance.now();malen();Z={phase:'an',L4:L4,G:masse(),zmax:L4._zmax(),da:{},cv:lw(1,1),nach:null,alt:null,u:0,schn:0};L4._zmax(200);
 var c=Z.cv;c.id='hmSchacht';c.setAttribute('aria-hidden','true');c.width=Z.G.w;c.height=Z.G.h;c.style.visibility='hidden';E.el.insertBefore(c,E.el.firstChild);
 // genau im selben Bild wie das Feld malen, sonst schwömme der Schacht in der Tür
 Z.alt=L4.nachBild;Z.nach=function(ts,K){if(Z&&Z.alt)Z.alt(ts,K);if(Z&&Z.phase!=='unten')tuer(K)};L4.nachBild=Z.nach;
 M.fahrten++;M.bereitS=-1;Z.t0=t}
function karteAuf(){leihen();var t=root.performance.now();if(!root.L4U.oeffne('kaserne',{sofort:true,vorab:true}))throw Error('Karte Kaserne fehlt');Z.K=root.L4U.instanz();Z.K._randFrei(true);hungriger(Z.K);var b=untenBlick(Z.G,FAHRT.an+TS*.6);Z.K.kamera(kameraFuer(Z.G,b));M.oeffnenMs=Math.round(root.performance.now()-t)}
function fertig(){if(!Z.K||Z.K._offen()>0)return false;var P=root.L4KASERNE.plaetze(),n=0;for(var i=0;i<P.length;i++)if(P[i].liegt){if(!P[i].bild)return false;n++}return n>0}
function tuer(K){var G=Z.G,o=lage(G,Z.u),c=Z.cv,g=c.getContext('2d'),T=FAHRT.tor;if(o.wo!=='oben'){c.style.visibility='visible';schacht(g,G,o.c,Z.u);return}
 var z=K.s/K.dpr,w=T.w*z,a=klemm((w/G.voll-.12)/.27);if(a<=0){c.style.visibility='hidden';return}
 schacht(g,G,-NAH*G.z1/z,Z.u);g.globalCompositeOperation='destination-in';g.globalAlpha=weich(a);g.imageSmoothingEnabled=false;var q=G.q;g.drawImage(MASKE,(K.ox/K.dpr+(T.x-T.w/2)*z)*q,(K.oy/K.dpr+T.y*z)*q,w*q,T.h*z*q);g.globalAlpha=1;g.globalCompositeOperation='source-over';c.style.visibility='visible'}
function hinab(){Z.phase='unten';Z.K.verdeckt(null);var u=D.querySelector('#ludus4 .l4u');if(u)u.classList.add('hmAuf');Z.L4.ruhe(true)}
function hinauf(){Z.phase='auf';karteZu();Z.L4.ruhe(false)}
function karteZu(){if(Z.K){root.L4U.zu({sofort:true,still:true});Z.K=null;if(Z.C)Z.C.width=Z.C.height=0}}      // geliehen bleibt bis zum Ende der Fahrt, sonst wechselte draußen das Schild mit den Betten vor den Augen
function sicher(f){try{f()}catch(e){fehl(e);return false}return true}
// Alles weg. blende: das Dunkel über dem Bild löst sich weich auf (Abbruch mitten in der Fahrt)
function zu(blende){if(!Z)return false;var q=Z,L4=q.L4,tief=q.phase==='unten'||lage(q.G,q.u).wo!=='oben';sicher(function(){karteZu()});zurueck();if(L4.nachBild===q.nach)L4.nachBild=q.alt;L4._zmax(q.zmax);if(q.phase==='unten')L4.ruhe(false);Z=null;
 if(blende&&tief){var g=q.cv.getContext('2d');g.globalCompositeOperation='source-over';g.globalAlpha=1;g.fillStyle=NACHT;g.fillRect(0,0,q.cv.width,q.cv.height);q.cv.style.visibility='visible';q.cv.style.transition='opacity .35s';q.cv.getBoundingClientRect();q.cv.style.opacity=0;root.setTimeout(function(){q.cv.remove();q.cv.width=0},400)}else{q.cv.remove();q.cv.width=0}
 return true}
function umkehren(grund){M.abbruch++;M.grund=LANGSAM=grund;NEIN=true;zu(false);E.zurueck()}
// Was unten geschieht und zu hören ist
function ereignisse(dt){var u=Z.u-FAHRT.an-TS,K=Z.K,d=Z.da;if(!K)return;
 if(Z.mann)Z.mann.col=u<4?8:Math.floor(u/1.7)%3===1?9:Math.floor(u/1.7)%3===2?10:8;
 if(u>6.4&&!d.n){d.n=1;E.klang('magenknurren',880,790,1)}
 if(u>6.9&&!d.z){d.z=1;K.zeige({x:880,y:750},'Supper was at six. It was a smell.')}
 if(u>8.4&&!d.s){d.s=1;E.klang('napf-schaben',850,812,.7)}
 if(u>1.6&&!d.r){d.r=1;E.klang('ratten',420,150,.5)}
 Z.schn-=dt;if(u>-1.2&&Z.schn<=0){Z.schn=.9+Math.random()*.7;var c=untenBlick(Z.G,Z.u),P=root.L4KASERNE.plaetze().filter(function(p){return p.liegt&&Math.abs(p.x-c.x)<170&&Math.abs(p.fy-c.y)<170});if(P.length){var p=P[Math.floor(Math.random()*P.length)];E.klang('schnarchen',p.x+20,p.fy-20,.8)}}}
// Aufruf je Takt, solange kein Blatt offen ist. true = die Kamera gehört der Fahrt
function takt(dt,id,t,darf){var u=t-FAHRT.ab,drin=id===FAHRT.lied&&u>=0&&u<FAHRT.len;if(!drin){NEIN=false;if(Z)zu(false);return false}
 if(!Z){if(NEIN||u>.6||!darf||!kann())return false;if(!sicher(anfang)){zu(false);NEIN=true;return false}}
 var a=root.performance.now(),o,ok=sicher(function(){Z.u=u;o=lage(Z.G,u);
  if(Z.phase==='an'){if(!Z.K&&u>.15)karteAuf();if(Z.K&&M.bereitS<0&&fertig())M.bereitS=+u.toFixed(2);
   if(u>FAHRT.an-PRUEF&&M.bereitS<0){umkehren('Karte nicht rechtzeitig fertig');return}if(o.wo!=='oben'&&u<FAHRT.len/2)hinab();else if(u>=FAHRT.len/2){umkehren('Uhr gesprungen');return}}
  if(Z.phase==='unten'&&u>FAHRT.len-FAHRT.auf-.5)hinauf();
  if(o.wo==='oben')Z.L4.kamera(kameraFuer(Z.G,o));
  else if(Z.phase==='auf'){Z.L4.kamera(kameraFuer(Z.G,hin(Z.G,1)));Z.cv.style.visibility='visible';schacht(Z.cv.getContext('2d'),Z.G,o.c,u)}
  if(Z.phase==='unten'){Z.K.kamera(kameraFuer(Z.G,untenBlick(Z.G,u)));if(o.wo==='schacht'){Z.cv.style.visibility='visible';schacht(Z.cv.getContext('2d'),Z.G,o.c,u)}else Z.cv.style.visibility='hidden';ereignisse(dt)}});
 if(!ok){M.abbruch++;LANGSAM='Fehler';NEIN=true;zu(true);E.zurueck();return true}
 a=root.performance.now()-a;M.n++;M.ms+=(a-M.ms)/Math.min(M.n,300);if(a>M.max)M.max=a;return true}
// Für die Geräusche: tief = 0 oben bis 1 unten, K = Bildmitte in der Karte unten (null, solange das Feld zu sehen ist)
function ohr(){if(!Z)return null;var o=lage(Z.G,Z.u),b=Z.phase==='unten'?untenBlick(Z.G,Z.u):null;return{tief:weich((o.c+.8)/(LANG+.3)),K:b&&{x:b.x,y:b.y,z:b.z,w:Z.G.W,h:Z.G.H}}}
// env = {L4(), el, flaeche(), pfahl(), zurueck(), klang(name, x, y, stärke)}
function lade(env){E=env;return LAD||(LAD=Promise.all([root.fetch('hauptmenue/unten.json?v='+V).then(function(r){if(!r.ok)throw Error('unten.json '+r.status);return r.json()}),new Promise(function(ok,no){var i=new root.Image();i.onload=function(){ok(i)};i.onerror=function(){no(Error('unten.webp'))};i.src='hauptmenue/unten.webp?v='+V})]).then(function(a){DAT=a[0];BILD=a[1];return true}))}
root.AT3MENUEUNTEN={FAHRT:FAHRT,lade:lade,takt:takt,ohr:ohr,zu:zu,groesse:function(){if(!Z)return;Z.G=masse();Z.cv.width=Z.G.w;Z.cv.height=Z.G.h},ende:function(){zu(false);malenWeg();DAT=BILD=null;LANGSAM='Ende'},mess:M,_:{stand:function(){return Z},lage:function(u){return Z&&lage(Z.G,u)},langsam:function(){return LANGSAM},kann:function(){return kann()}}};
})(typeof self!=='undefined'?self:this);
