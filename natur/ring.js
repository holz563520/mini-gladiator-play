// WAS DIE DATEI TUT: FS41 (NATUERLICH_FAHRPLAN.md): der neue Boxring im Kampffenster. Nur Bild. Gerufen vom Boxkampf (natur/boxkampf.js, FS42).
// Zwei Hälften in einer Datei, wie bei kampfplatz/publikum.js:
//  · Hintergrundkern von at3/kampfplatz.js: malt einmal Boden (Sand mit Relief aus KP8, Blut, Spuren) und setzt die Plätze für das Publikum aus KP7 dicht um den Ring (id „box“).
//  · Kampffenster: M.natur.ring.starte({seed}) legt das Bild unter den Kampf. dinge(b) gibt arena.js in jedem Bild Pfosten, Seile, Ecken, Gong, Fackeln und Schild mit ihrer Tiefe, sie werden mit den Kämpfern einsortiert.
// Drunter und drüber: hintere Seile hinter allen im Ring, vordere davor. Die Seile an den Seiten laufen in die Tiefe und werden an der Tiefe jedes Kämpfers geteilt: das Stück hinter ihm liegt hinter ihm, das Stück vor ihm davor.
// Seile: Jedes der zwölf hat eine Auslenkung mit Federkraft. Ein Körper drückt es hinaus (koerper), lässt er los, schwingt es zurück. Es liest nur Lage und Neigung der Kämpfer und ändert nie etwas an ihnen.
// Für FS42/FS43: M.natur.ring.MASS (Ecken und Seilhöhen), gong() schlägt an, zustand() für Prüfungen. a.fsNeig = Neigung des Körpers im Bogenmaß (+ nach rechts), sonst zählt a.lift. a.fsNeigTief = Neigung in die Tiefe (+ zum Betrachter). a.ringAussen = steht draußen (Betreuer).
// Notausschalter ?fs41=0 und ?fs=0. Zahlen sind Vorschläge (Regel 11). Prüfen und ansehen: tools/fs-ring.cjs, tests/fs41.cjs.
(function(G){'use strict';
var MASS={x0:860,x1:1220,y0:680,y1:888,hoch:[18,34,50],pfosten:62},CX=1040,CY=784,HX=180,HY=104;
// Der Ring ist vorn 28 Punkte breiter als hinten, und die Pfosten stehen schräg nach außen: nur so sieht man an den Seiten alle drei Seile nebeneinander. kante = halbe Breite in der Tiefe y und der Höhe h
var KEIL=14,SCHRAEG=.3;function kante(y,h){return HX+(y-CY)/HY*KEIL+(h||0)*SCHRAEG}
var ARBEITER=typeof G.importScripts==='function'&&typeof G.document==='undefined';

// ══════ Hintergrundkern: Boden und Plätze ══════
function hex(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
var BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
// Abstand zum Ring: 0 drin, sonst wie weit draußen (Tiefe zählt mehr, weil sie verkürzt gezeichnet ist)
function draussen(x,y){var a=Math.max(0,Math.abs(x-CX)-kante(Math.max(MASS.y0,Math.min(MASS.y1,y)))),b=Math.max(0,Math.abs(y-CY)-HY)*1.35;return Math.hypot(a,b)}
function boden(g,H){var hs=H.hs,rau=H.rau,z=H.zufall(41),X0=430,Y0=300,B=1220,Z=1060,NACHT=[20,14,13];H.R(g,0,-260,2080,1940,'#140e0d');
 // Sand aus KP8, die Kampfspuren drängen sich im Ring statt in der ganzen Arena
 var Q=Object.create(H);Q.MASS={FELD:{cx:CX,cy:CY,rx:HX*1.05,ry:HY*1.02}};
 var S=G.AT3SANDRELIEF?G.AT3SANDRELIEF.baue(Q,{x0:X0,y0:Y0,b:B,h:Z,farbe:'gold',ton:[1.02,.95,.86],licht:1.15,seed:41,rand:function(x,y){return draussen(x,y)?.5:.25}}):null,F=[214,178,120];
 // Blut: alte braune Flecken, frischere dunkelrote, jeder mit Spritzern in eine Richtung
 var BLUT=[];function fleck(x,y,r,alt,w){BLUT.push([x,y,r,r*.55,alt]);for(var i=0;i<9;i++){var e=(w==null?z()*6.283:w+(z()-.5)*1.1),d=r*(1.1+z()*2.1);BLUT.push([x+Math.cos(e)*d,y+Math.sin(e)*d*.6,1.5+z()*r*.2,1.2+z()*r*.12,alt])}}
 [[962,752,21,1],[1102,812,25,1,.4],[1046,858,15,0,2.4],[1158,726,13,0,-.5],[905,838,17,1,3],[1018,712,11,1],[1196,846,14,0,.2],[884,706,10,0]].forEach(function(f){fleck(f[0]+z()*16-8,f[1]+z()*12-6,f[2],f[3],f[4])});
 var DREH=[118,58,36],ROT=[112,24,18];
 H.flaeche(g,X0,Y0,B,Z,function(x,y){var c=[0,0,0];if(S)S.an(x,y,c);else c=F.slice();var d=draussen(x,y),i=(x-X0)/2|0,j=(y-Y0)/2|0,by=(BAYER[(j&3)*4+(i&3)]+.5)/16,k,l;
  if(!d){// im Ring: Licht der Fackeln, zum Rand hin festgetreten und dunkler
   var e=Math.min(kante(y)-Math.abs(x-CX),(HY-Math.abs(y-CY))*1.35);l=e<5?.7:e<12?.86:1;if(e>=12&&e<30&&by>(e-12)/18)l=.93;
   for(k=0;k<3;k++)c[k]*=l*[1,.95,.86][k];
   var b=0,alt=0;for(k=0;k<BLUT.length;k++){var q=BLUT[k],u=(x-q[0])/q[2],v=(y-q[1])/q[3],r=u*u+v*v;if(r<2.2){r=Math.sqrt(r)+(rau(x/9,y/6,k%7+60)-.5)*.75;if(r<1&&1-r>b){b=1-r;alt=q[4]}}}
   if(b>0){var P=alt?DREH:ROT,m=(b>.28?.72:.5)+(by-.5)*.12;for(k=0;k<3;k++)c[k]=c[k]*(1-m)+P[k]*m}
   return c}
  // draußen: zertrampelte Erde mit Sandresten, im Dunkeln verschwindend
  var n=rau(x/46,y/26,71)*.6+rau(x/13,y/8,72)*.4;l=.62-Math.min(.2,d/700);if(n+by*.12>.55)l*=.8;if(d<5)l*=.72;for(k=0;k<3;k++)c[k]=c[k]*l*[1,.88,.76][k];
  var t=Math.min(1,Math.max(0,(d-120)/250));t=Math.floor(t*7+by)/7;for(k=0;k<3;k++)c[k]=c[k]*(1-t)+NACHT[k]*t;return c});
 // Stroh und Späne vor allem draußen, ein paar Zähne, um die sich keiner mehr kümmert
 var i,x,y,w;for(i=0;i<420;i++){x=CX+(z()-.5)*2*(HX+110);y=CY+(z()-.5)*2*(HY+75);if(!draussen(x,y)&&z()<.86)continue;w=z()<.5;H.R(g,x+1,y+1,w?6:3,1,'#00000040');H.R(g,x,y,w?6:3,1,['#a98b4c','#8c7038','#c7a75f'][i%3]);if(!w)H.R(g,x+3,y-1,3,1,'#a98b4c')}
 [[934,792],[1088,846],[1148,768],[1004,730],[1207,900]].forEach(function(p,n){x=p[0]+z()*14|0;y=p[1]+z()*8|0;H.R(g,x-1,y+1,5,2,'#4a301e');H.R(g,x,y-1,3,3,'#efe6cf');H.R(g,x+(n&1?0:2),y+2,1,1,'#efe6cf');H.R(g,x,y+1,3,1,n%2?'#a5402f':'#c9b990')});
 // aufgeworfene Erde und Keilsteine um die vier Pfostenlöcher
 [[CX-kante(680),680],[CX+kante(680),680],[CX-kante(888),888],[CX+kante(888),888]].forEach(function(p){H.oval(g,17,8,'#3a271a',p[0],p[1]+2);H.oval(g,14,6,'#5a4029',p[0]-1,p[1]+1);for(var a=0;a<7;a++){var r=a*.9+p[0],X=p[0]+Math.cos(r)*13,Y=p[1]+2+Math.sin(r)*6;H.R(g,X-3,Y-2,7,5,'#2a1d14');H.R(g,X-2,Y-2,5,3,a%2?'#8b8172':'#756b5e');H.R(g,X-2,Y-2,4,1,'#aca28f')}})}
// Publikum: dicht an dicht. Vorn so weit weg, dass auch hochgerissene Arme nicht bis an die vorderen Seile reichen; links und rechts Platz für die Ecken; zwei Gassen für den Einmarsch
function plaetze(H){var P=[],z=H.zufall(42),r,x,y;for(r=0,y=392;y<1330;y+=25,r++)for(x=560+(r%2)*15;x<1530;x+=30){var X=x+z()*9-4.5,Y=y+z()*9-4.5,dx=X-CX,dy=Y-CY,ax=Math.abs(dx);
  if(ax<HX+78&&dy>-HY-20&&dy<HY+110||Math.abs(X-952)<72&&dy>-HY-34&&dy<0)continue;if(Math.abs(dy-14)<21)continue;
  if(Math.hypot(Math.max(0,ax-HX*.75)/330,(dy<0?Math.min(0,dy+HY)/265:Math.max(0,dy-HY)/400))>1)continue;
  P.push({x:X,y:Y,blick:Math.atan2(dy/HY,dx/HX),reihe:0,hinten:dy>HY+50,sp:ax<30?(z()<.5?1:-1):dx<0?1:-1})}return P}
if(ARBEITER){G.AT3KAMPFPLATZ.melde({id:'box',boden:boden,plaetze:plaetze});return}

// ══════ Kampffenster ══════
var M=G.MG;if(!M)return;var N=M.natur=M.natur||{},TX={},S=null,ctx=null,PR=null;       // PR: Prüffarbe, siehe tools/fs-ring.cjs
var RAND='#22150c';
function R(x,y,w,h,c){ctx.fillStyle=PR||c;ctx.fillRect(x,y,w,h)}
function schatten(x,y,rx,ry){if(PR)return;ctx.fillStyle='#1a100a55';ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,6.2832);ctx.fill()}
// Kleine Druckschrift 3 × 5, ein Punkt = ein Feldpunkt
var ABC={A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57755',N:'65555',O:'25552',P:'65644',Q:'25563',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247',0:'75557',1:'26227',2:'71747',3:'71717',4:'55711',5:'74717',6:'74757',7:'71122',8:'75757',9:'75717','.':'00002',',':'00024',"'":'22000',':':'02020','(':'12221',')':'42224','-':'00700','!':'22202','?':'71202'};
function schrift(s,x,y,c){s=String(s).toUpperCase();x-=(s.length*4-1)/2;for(var i=0;i<s.length;i++){var b=ABC[s[i]];if(b)for(var r=0;r<5;r++)for(var k=0;k<3;k++)if(+b[r]&4>>k)R(x+i*4+k,y+r,1,1,c)}}

// ── Seile: Seite 0 hinten, 1 rechts, 2 vorn, 3 links; je drei Höhen ──
function neueSeile(){var L=[];for(var s=0;s<4;s++)for(var k=0;k<3;k++)L.push({s:s,k:k,h:MASS.hoch[k],l:s%2?MASS.y1-MASS.y0:2*kante(s?MASS.y1:MASS.y0,MASS.hoch[k]),q:0,v:0,c:s%2?HY:HX,w:9,frei:9,druck:0});return L}
var FED=2*Math.PI*4.6,DAEMPF=.13,MAXI=36;                      // Schwingungen je Sekunde, Dämpfung, weiteste Auslenkung
// Körper als schiefe Säule: Mitte und halbe Breite in der Höhe h
function koerper(a){var L=a.lift,f=Math.cos(a.a||0)>=0?1:-1,w=a.fsNeig!=null?a.fsNeig:L?(L.r||0)*f:0,k=((a.g&&a.g.height)||180)/180*(a.renderScale||1);
 var js=N.jubel&&N.jubel.amSeil&&N.jubel.amSeil(a);/* JB5: der Sieger lehnt sich im Bild an die Seile */if(js)w=js.w;
 return{x:a.x+(L&&L.dx||0)+(js?js.x:0),y:a.y+(js?js.y:0),w:w,k:k,tief:Math.tan(Math.max(-1,Math.min(1,a.fsNeigTief||0))),bei:function(h){return[this.x+Math.tan(Math.max(-1.1,Math.min(1.1,w)))*h,(h<26?8:h<42?9:11.5)*k]}}}
function liegt(a){return!!(a.g&&a.g.dead||a.down||a.state==='fallen'||a.state==='crawl')}
function innen(a){if(a.ringAussen){S.drin.delete(a.id);return false}var x=Math.abs(a.x-CX)-kante(a.y),y=Math.max(MASS.y0-a.y,a.y-MASS.y1),d=Math.max(x,y);if(d<=0)S.drin.add(a.id);else if(d>45)S.drin.delete(a.id);return S.drin.has(a.id)}
function rechne(b,dt){var A=S.leute,i,j;for(i=0;i<S.seile.length;i++)S.seile[i].druck=0;
 for(j=0;j<A.length;j++){if(liegt(A[j]))continue;var K=koerper(A[j]);for(i=0;i<S.seile.length;i++){var T=S.seile[i],m=K.bei(T.h),p,c;
  if(T.s===0){p=MASS.y0-(K.y-5+K.tief*T.h);c=m[0]-CX+T.l/2}else if(T.s===2){p=K.y+5+K.tief*T.h-MASS.y1;c=m[0]-CX+T.l/2}else if(T.s===1){p=m[0]+m[1]-CX-kante(K.y,T.h);c=K.y-MASS.y0}else{p=CX-kante(K.y,T.h)-(m[0]-m[1]);c=K.y-MASS.y0}
  if(p>T.druck&&c>-6&&c<T.l+6){T.druck=Math.min(MAXI,p);T.nc=Math.max(12,Math.min(T.l-12,c));T.nw=T.s%2?6:m[1]}}}
 for(i=0;i<S.seile.length;i++){T=S.seile[i];if(T.druck>0){if(T.q<=T.druck||T.frei>.05)T.c=T.nc;T.w=T.nw}
  // Der Körper schiebt das Seil vor sich her. Weicht er schneller zurück, als es federt, löst es sich und schwingt aus
  for(var n=Math.max(1,Math.ceil(dt*240)),h=dt/n,u=0;u<n;u++){T.v+=(-FED*FED*T.q-2*DAEMPF*FED*T.v)*h;T.q+=T.v*h}
  if(T.druck>0&&T.q<T.druck){T.q=T.druck;if(dt>0)T.v=Math.max(-260,Math.min(260,(T.druck-(T.alt||0))/dt));T.frei=0}else T.frei+=dt;
  if(T.druck<=0&&Math.abs(T.q)<.08&&Math.abs(T.v)<3)T.q=T.v=0;if(dt>0)T.alt=T.druck}/* dasselbe Bild noch einmal gemalt (Pause, Standbild): nichts bewegt sich */
 S.pf[0]=(S.seile[11].q)*-.09;S.pf[1]=S.seile[5].q*.09;S.pf[2]=S.seile[5].q*.09;S.pf[3]=S.seile[11].q*-.09;       // Pfosten geben oben ein wenig nach: hl, hr, vr, vl
 var g=S.gong;if(g.a||g.v){for(u=0;u<4;u++){g.v+=(-90*g.a-1.5*g.v)*dt/4;g.a+=g.v*dt/4}if(Math.abs(g.a)<.004&&Math.abs(g.v)<.05)g.a=g.v=0}}
// Form: gespanntes Dreieck um die Druckstelle, nach dem Loslassen geht es in eine runde Schwingung über
function bauch(T,t){var a=T.c-T.w,b=T.c+T.w,e=t<a?t/a:t>b?(T.l-t)/(T.l-b):1,r=Math.sin(Math.PI*t/T.l),m=Math.max(0,Math.min(1,T.frei*5));e=e<0?0:e;if(e<1)e=e*e*(.35)+e*.65;return T.q*(e+(r-e)*m)}
// FS43: wer durch die Seile steigt, drückt das mittlere hinunter und hebt das obere
var HUB=[-5,-14,15],HUBX=[-2,-8,10];function hub(T,t){var u=S.hub[T.s];if(!u||!u.k)return 0;var e=1-Math.abs(t-u.c)/46;return e>0?u.k*e*e*(3-2*e):0}
function ort(T,t,o){var q=bauch(T,t),haeng=2.2*4*t*(T.l-t)/(T.l*T.l)*(1-Math.min(1,Math.abs(T.q)/14)),h=T.h-haeng-Math.max(0,q)*.14,le=T.h/MASS.pfosten,u=hub(T,t);h+=u*HUB[T.k];
 if(T.s===0||T.s===2){var p=t/T.l,li=(T.s?S.pf[3]:S.pf[0])*le,re=(T.s?S.pf[2]:S.pf[1])*le;o[0]=CX-T.l/2+t+li+(re-li)*p;o[1]=(T.s?MASS.y1+q:MASS.y0-q)-h}
 else{o[0]=CX+(T.s===1?1:-1)*(kante(MASS.y0+t,T.h)+q+u*HUBX[T.k])+S.pf[T.s===1?1:0]*le*(1-Math.min(1,Math.abs(q)/20));o[1]=MASS.y0+t-h}}
var PT=[0,0];
function seil(T,von,bis){var L=[von],n=S.hub[T.s]&&S.hub[T.s].k?26:T.q?14:6,i,t;for(i=1;i<n;i++){t=T.l*i/n;if(t>von+1&&t<bis-1)L.push(t)}if(T.q){for(i=-1;i<2;i++){t=T.c+i*T.w;if(t>von&&t<bis)L.push(t)}L.sort(function(a,b){return a-b})}L.push(bis);
 ctx.beginPath();for(i=0;i<L.length;i++){ort(T,L[i],PT);i?ctx.lineTo(PT[0],PT[1]):ctx.moveTo(PT[0],PT[1])}
 ctx.lineJoin='round';ctx.lineCap='butt';ctx.strokeStyle=PR||RAND;ctx.lineWidth=5;ctx.stroke();if(PR)return;ctx.strokeStyle=T.k===2?'#a9824c':'#97733f';ctx.lineWidth=3;ctx.stroke();
 ctx.setLineDash([2.4,3]);ctx.lineDashOffset=-von;ctx.strokeStyle=T.k===2?'#dcbd84':'#c6a368';ctx.lineWidth=1.5;ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0}
// Alte Blutflecken auf den vorderen und hinteren Seilen, wandern mit
var TROPF=[[0,2,96],[0,1,251],[2,2,214],[2,0,120],[2,1,300]];
function tropfen(s){if(PR)return;for(var i=0;i<TROPF.length;i++){var t=TROPF[i];if(t[0]!==s)continue;ort(S.seile[s*3+t[1]],t[2],PT);R(PT[0]-3,PT[1]-1.5,7,3,'#74261c');R(PT[0]+1,PT[1]+1.5,1,3,'#74261c')}}

// ── Pfosten: dicker Stamm, Lederpolster in der Farbe der Ecke, Eisenband, Seilwicklung ──
var POLSTER=[['#2f5b86','#4478a8','#234463'],['#7b6346','#98795a','#584430'],['#8f3328','#b34a3a','#642219'],['#7b6346','#98795a','#584430']];
function pfosten(i){var y=i<2?MASS.y0:MASS.y1,s=i===0||i===3?-1:1,x=CX+s*kante(y),H=MASS.pfosten,P=POLSTER[i];schatten(x+7,y+2,16,5);ctx.save();ctx.translate(x,y);ctx.transform(1,0,-s*SCHRAEG-S.pf[i]/H,1,0,0);
 R(-7,-H-1,14,H+5,RAND);R(-6,-H,12,H+3,'#6d4a2b');R(-6,-H,3,H+3,'#8d653c');R(3,-H,3,H+3,'#4b311c');R(-1,-13,1,14,'#4b311c');R(1,-9,1,10,'#8d653c');
 R(-6,-H,12,3,'#b48a57');R(-4,-H+1,8,1,'#8d653c');
 R(-8,-H+8,16,40,RAND);R(-7,-H+9,14,38,P[0]);R(-7,-H+9,4,38,P[1]);R(4,-H+9,3,38,P[2]);for(var k=0;k<3;k++){var h=-MASS.hoch[k];R(-9,h-4,18,8,RAND);R(-8,h-3,16,6,'#97733f');R(-8,h-3,16,1,'#dcbd84');R(-8,h,16,1,'#6b5130');R(-8,h+2,16,1,'#6b5130');R(-5,h-3,1,6,'#6b5130');R(2,h-3,1,6,'#6b5130')}
 R(-7,-H+5,14,3,'#3b3c40');R(-7,-H+5,14,1,'#7c7e82');if(i===2){R(-3,-H+20,3,5,'#4a1610');R(-1,-H+25,1,5,'#4a1610')}ctx.restore()}

// ── Fackel: Flamme aus wechselnden Säulen ──
function flamme(x,y,nr,gross){if(PR){R(x-5*gross,y-19*gross,10*gross,19*gross,PR);return}var t=Math.floor(S.jetzt*11+nr*3.7),n=function(k){var v=Math.sin((t*1.7+k*5.3+nr*9.1))*43758.5;return v-Math.floor(v)};
 for(var s=0;s<3;s++){var c=['#c4431c','#f0902c','#ffe08a'][s],b=(6-s*1.8)*gross,hh=(20-s*6)*gross;for(var i=-3;i<=3;i++){var u=1-Math.abs(i)/3.6,h=hh*u*(.72+n(i+s*7)*.42),z=Math.sin(S.jetzt*7+nr+i)*.8;R(x+i*b/3.5-b/7+z*(s?.4:.8),y-h,b/3+.4,h,c)}}
 for(i=0;i<2;i++){h=((S.jetzt*(.8+i*.3)+i*.5+nr*.37)%1);R(x+Math.sin(h*9+i*3+nr)*5,y-16*gross-h*26,1.4,1.4,h<.6?'#ffb648':'#a8481f')}}
function fackelstange(x,y,nr){schatten(x+3,y+1,8,3);R(x-3,y-70,6,72,RAND);R(x-2,y-69,4,70,'#5f4127');R(x-2,y-69,1,70,'#8d653c');R(x-6,y-76,12,9,RAND);R(x-5,y-75,10,7,'#46474b');R(x-5,y-75,10,1,'#85878c');flamme(x,y-75,nr,1)}
function fackelarm(i,nr){var y=MASS.y0,s=i?1:-1,x=CX+s*kante(y,60)+S.pf[i];R(x+s*4-4,y-58,8,3,RAND);R(x+s*9-3,y-74,6,20,RAND);R(x+s*9-2,y-73,4,18,'#6d4a2b');R(x+s*9-4,y-76,8,6,RAND);R(x+s*9-3,y-75,6,4,'#46474b');flamme(x+s*9,y-75,nr,.85)}

// ── Ecken: Schemel, Eimer, Lappen ──
function schemel(x,y,f){schatten(x+2,y+1,15,4);R(x-11,y-14,4,16,RAND);R(x+7,y-14,4,16,RAND);R(x-10,y-14,2,15,'#6d4a2b');R(x+8,y-14,2,15,'#4b311c');R(x-6,y-14,3,12,RAND);R(x+3,y-14,3,12,RAND);R(x-9,y-7,18,2,RAND);
 R(x-14,y-20,28,8,RAND);R(x-13,y-19,26,4,'#a87d4d');R(x-13,y-19,26,1,'#cfa772');R(x-13,y-15,26,2,'#6d4a2b');R(x-3,y-19,1,4,'#6d4a2b');R(x+6,y-18,1,3,'#6d4a2b');
 // Lappen in der Farbe der Ecke, vorn heruntergerutscht, mit Blut
 R(x-11,y-21,14,4,RAND);R(x-12,y-18,10,15,RAND);R(x-10,y-20,12,3,f[1]);R(x-11,y-17,8,13,f[0]);R(x-11,y-17,2,13,f[1]);R(x-7,y-12,4,5,'#74261c');R(x-6,y-7,2,3,'#74261c');R(x-11,y-5,8,1,'#e0d2b0')}
function eimer(x,y,t){schatten(x+2,y+1,11,4);R(x-9,y-17,18,18,RAND);R(x-8,y-13,16,13,'#7a5533');R(x-8,y-13,3,13,'#a87d4d');R(x+4,y-13,4,13,'#553820');R(x-2,y-13,1,13,'#553820');R(x-8,y-11,16,2,'#4c4d51');R(x-8,y-11,5,1,'#909297');R(x-8,y-3,16,2,'#4c4d51');
 R(x-8,y-17,16,4,'#3a2a1b');R(x-7,y-16,14,3,'#8f4a42');R(x-5,y-16,6,1,'#c98a7c');if(!PR){ctx.strokeStyle=RAND;ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(x,y-15,9,Math.PI*1.03,Math.PI*1.97);ctx.stroke()}
 if(t){R(x+6,y-15,6,3,RAND);R(x+7,y-14,5,9,RAND);R(x+7,y-15,4,9,'#d8c9a4');R(x+7,y-9,4,3,'#a5463a')}}

// ── Gong: Bronzescheibe im Holzbock, schwingt nach dem Schlag ──
function gongBild(x,y){schatten(x+2,y+1,25,5);R(x-24,y-56,6,58,RAND);R(x+18,y-56,6,58,RAND);R(x-23,y-55,4,56,'#6d4a2b');R(x-23,y-55,1,56,'#a87d4d');R(x+19,y-55,4,56,'#5a3c22');R(x-29,y-1,16,4,RAND);R(x+13,y-1,16,4,RAND);R(x-28,y,14,2,'#6d4a2b');R(x+14,y,14,2,'#6d4a2b');
 R(x-28,y-60,56,7,RAND);R(x-27,y-59,54,5,'#8d653c');R(x-27,y-59,54,1,'#b48a57');var a=S.gong.a,dx=Math.sin(a)*24,sx=Math.max(.25,Math.cos(a*2.2));
 ctx.save();ctx.translate(x,y-55);if(!PR){ctx.strokeStyle=RAND;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-9,0);ctx.lineTo(dx-8*sx,14);ctx.moveTo(9,0);ctx.lineTo(dx+8*sx,14);ctx.stroke()}ctx.translate(dx,25);ctx.scale(sx,1);
 var K=[[16,RAND],[14.6,'#8a5a22'],[12.6,'#c08a37'],[8,'#a5712b'],[5,'#dcae58']];for(var i=0;i<K.length;i++){ctx.fillStyle=PR||K[i][1];ctx.beginPath();ctx.arc(0,0,K[i][0],0,6.2832);ctx.fill()}R(-8,-9,6,2,'#f0d08a');R(-10,-6,2,4,'#f0d08a');R(6,5,3,2,'#6d4418');R(-3,8,2,2,'#6d4418');ctx.restore();
 R(x+25,y-46,3,26,RAND);R(x+23,y-24,7,9,RAND);R(x+24,y-23,5,7,'#b9a988')}

// ── Hausordnung über dem hinteren Seil ──
function tafel(x,y){var Z=TX.zeilen||[],b=2;for(var i=0;i<Z.length;i++)b=Math.max(b,Z[i].length*4+9);var h=Z.length*7+7,o=y-48-h;R(x-b/2+7,o,5,48+h,RAND);R(x+b/2-12,o,5,48+h,RAND);R(x-b/2+8,o,3,47+h,'#5f4127');R(x+b/2-11,o,3,47+h,'#5f4127');
 R(x-b/2-1,o-1,b+2,h+2,RAND);R(x-b/2,o,b,h,'#a87d4d');R(x-b/2,o,b,1,'#cfa772');R(x-b/2,o+h-2,b,2,'#7a5533');for(i=1;i<Z.length;i++)R(x-b/2,o+i*7+2,b,1,'#8d653c');R(x-b/2+2,o+2,2,2,'#46474b');R(x+b/2-4,o+2,2,2,'#46474b');
 for(i=0;i<Z.length;i++)schrift(Z[i],x,o+4+i*7,'#2a160b')}

// ── Alles, was mit den Kämpfern sortiert wird: [{y, x, render}] ──
var FESTE=[{n:'tafel',x:952,y:MASS.y0-32,m:function(){tafel(952,MASS.y0-32)}},{n:'gong',x:MASS.x1+46,y:MASS.y0+6,m:function(){gongBild(MASS.x1+46,MASS.y0+6)}},
 {n:'schemel blau',x:MASS.x0-31,y:MASS.y0+24,m:function(){schemel(MASS.x0-31,MASS.y0+24,['#3f6fa8','#6b98c9'])}},{n:'eimer blau',x:MASS.x0-56,y:MASS.y0+36,m:function(){eimer(MASS.x0-56,MASS.y0+36,1)}},
 {n:'schemel rot',x:MASS.x1+50,y:MASS.y1-30,m:function(){schemel(MASS.x1+50,MASS.y1-30,['#a8473f','#cf6d5e'])}},{n:'eimer rot',x:MASS.x1+62,y:MASS.y1-8,m:function(){eimer(MASS.x1+62,MASS.y1-8,0)}},
 {n:'fackel links',x:MASS.x0-62,y:MASS.y1-22,m:function(){fackelstange(MASS.x0-62,MASS.y1-22,3)}},{n:'fackel rechts',x:MASS.x1+66,y:CY+34,m:function(){fackelstange(MASS.x1+66,CY+34,4)}}];
function dinge(b,flaeche){if(!S||!S.an||!M.arenaPlaetze||M.arenaPlaetze.key!==S.key||M.kinoCam&&M.kinoCam.hideScenery)return[];
 var t=N.ring.uhr?N.ring.uhr():b.time||0,dt=S.t==null?0:Math.max(0,Math.min(.05,t-S.t)),A=b.actors.filter(function(a){return!(a.g&&a.g.gone)&&innen(a)});S.t=t;S.jetzt=performance.now()/1000;S.leute=A;rechne(b,dt);
 /* FS47: Rückt der Bewegungskern einen im Bild zur Seite (FS10, FS57), teilt sich das Seil dort, wo er gemalt ist. Sonst lag in der Ecke ein Stück Seil vor ihm, das dahinter gehört */var wo=function(a,k){var q=N.kern&&N.kern.von&&N.kern.von(a);return q&&q[k]||0};
 var y0=MASS.y0,y1=MASS.y1,ya=y0,yb=y1,L=[],i;for(i=0;i<A.length;i++){var yi=A[i].y+wo(A[i],'vy');ya=Math.min(ya,yi,A[i].y);yb=Math.max(yb,yi,A[i].y)}
 function dazu(n,y,x,m,von,bis){L.push({y:y,x:x,ring:n,von:von==null?y:von,bis:bis==null?y:bis,render:function(){ctx=flaeche();ctx.save();if(N.ring.pruef)PR=N.ring.pruef(this);try{m()}finally{PR=null;ctx.restore();ctx=null}}})}
 for(i=0;i<FESTE.length;i++)dazu(FESTE[i].n,FESTE[i].y,FESTE[i].x,FESTE[i].m);
 dazu('hinten',ya-2,null,function(){for(var k=0;k<3;k++)seil(S.seile[k],0,S.seile[k].l);tropfen(0);fackelarm(0,1);fackelarm(1,2);pfosten(0);pfosten(1)});
 // Seiten: an jedem Kämpfer geteilt, der bis an dieses Seil reichen kann
 [3,1].forEach(function(s){var X=s===3?MASS.x0:MASS.x1,Y=A.concat(b.actors.filter(function(a){return a.ringAussen})/* FS43: auch wer draußen dicht am Seil steht */).reduce(function(l,a){var js=N.jubel&&N.jubel.amSeil&&N.jubel.amSeil(a);if(js)l.push({a:a,x:a.x+js.x,y:a.y+js.y});/* JB5 */l.push({a:a,x:a.x+wo(a,'vx'),y:a.y+wo(a,'vy')});return l},[]).filter(function(q){return Math.abs(q.x-X)<(liegt(q.a)?120:95)}).map(function(q){return q.y}).filter(function(y){return y>y0&&y<y1}).sort(function(p,q){return p-q}),K=[y0].concat(Y,[y1]);
  for(var j=0;j<K.length-1;j++){if(K[j+1]-K[j]<.01)continue;(function(von,bis,erstes){dazu(s===3?'links':'rechts',(von+bis)/2,X,function(){for(var k=0;k<3;k++)seil(S.seile[s*3+k],von-y0+(erstes?3:0),bis-y0)},von,bis)})(K[j],K[j+1],!j)}});
 dazu('vorn',yb+2,null,function(){for(var k=0;k<3;k++)seil(S.seile[6+k],0,S.seile[6+k].l);tropfen(2);pfosten(3);pfosten(2)});
 return L}

// ── Nacht um den Ring und Schein der Fackeln: unter den Kämpfern, über dem Publikum. Einmal gemalt, grob (4 Feldpunkte), harte Stufen ──
function nachtBild(){var B=520,Z=485,c=new OffscreenCanvas(B,Z),g=c.getContext('2d'),I=g.createImageData(B,Z),d=I.data,o=0,F=[[MASS.x0-13,MASS.y0-20],[MASS.x1+13,MASS.y0-20],[MASS.x0-62,MASS.y1-40],[MASS.x1+66,CY+10]];
 for(var j=0;j<Z;j++)for(var i=0;i<B;i++,o+=4){var x=i*4+2,y=j*4+2-260,e=draussen(x,y),v=Math.max(0,Math.min(1,(e-34)/235)),by=(BAYER[(j&3)*4+(i&3)]+.5)/16;v=Math.pow(v,.8)*.95;for(var k=0;k<4;k++){var r=Math.hypot(x-F[k][0],(y-F[k][1])*1.3);if(r<120)v-=(1-r/120)*.3}
  v=Math.max(0,Math.floor(v*12+by*.8))/12;d[o]=13;d[o+1]=8;d[o+2]=14;d[o+3]=Math.min(246,v*255)}
 g.putImageData(I,0,0);return c.transferToImageBitmap()}
function scheinBild(){var B=64,c=new OffscreenCanvas(B,B),g=c.getContext('2d'),I=g.createImageData(B,B),d=I.data,o=0;for(var j=0;j<B;j++)for(var i=0;i<B;i++,o+=4){var r=Math.hypot(i-31.5,j-31.5)/31,v=r<1?Math.floor((1-r)*(1-r)*6+(BAYER[(j&3)*4+(i&3)]+.5)/16)/6:0;d[o]=255;d[o+1]=150;d[o+2]=52;d[o+3]=v*105}g.putImageData(I,0,0);return c.transferToImageBitmap()}
function licht(c){c.imageSmoothingEnabled=false;c.drawImage(S.nacht,0,-130,1040,970);var t=performance.now()/1000,F=[[MASS.x0-13,MASS.y0-84],[MASS.x1+13,MASS.y0-84],[MASS.x0-62,MASS.y1-106],[MASS.x1+66,CY-50]];var a=c.globalAlpha;for(var i=0;i<4;i++){c.globalAlpha=a*(.72+.16*Math.sin(t*9+i*2)+.1*Math.sin(t*23+i*5));c.drawImage(S.schein,F[i][0]/2-34,F[i][1]/2-34,68,68)}c.globalAlpha=a}

function aus(n){var q=G.location&&G.location.search||'';try{if(G.parent!==G)q+='&'+G.parent.location.search.slice(1)}catch(e){}return new RegExp('[?&]'+n+'=0(?![0-9])').test(q)}
// o: {seed, basis (Pfad zu dist/at3/), v ('?v=…')}. Braucht kampfplatz.js und das damit geladene arena.js (Auftrag mit platz). Versprechen auf die Werte von kampfplatz.js oder null (alte Arena bleibt)
function starte(o){o=o||{};var K=G.AT3KAMPFPLATZ;if(!K||aus('fs')||aus('fs41'))return Promise.resolve(null);var basis=o.basis||'.',v=o.v||'';
 var text=fetch(new URL(basis,G.location.href).href.replace(/\/?$/,'/')+'sprache/kampfplatz-box-en.json'+v).then(function(r){return r.json()}).then(function(t){TX=t}).catch(function(){});
 return K.starte(M,{id:'box',datei:'../../natur/ring',stil:'holz',voll:.97,spiele:0,seed:(o.seed>>>0)||1,dicht:1,steht:1,kp8:1,kp7:1},{basis:basis,v:v}).then(function(r){return text.then(function(){if(!r)return null;ende();
  S={an:true,key:M.arenaPlaetze.key,seile:neueSeile(),pf:[0,0,0,0],gong:{a:0,v:0},drin:new Set(),hub:{},leute:[],t:null,jetzt:0,nacht:nachtBild(),schein:scheinBild()};
  var male=M.arenaKulisse;M.arenaKulisse=function(c,x){var r=male(c,x);if(S&&S.an)licht(c);return r};return r})})}
function ende(){if(S){S.nacht.close();S.schein.close();S=null}}
N.ring={MASS:MASS,starte:starte,ende:ende,dinge:dinge,hub:function(s,y,k){if(S)S.hub[s]=Math.abs(k)>.004?{c:y-MASS.y0,k:k}:null}/* FS43: Seite 1 rechts, 3 links; Tiefe; wie weit offen */,gong:function(k){if(S)S.gong.v+=(k||1)*5.2},zustand:function(){return S&&{seile:S.seile.map(function(T){return{s:T.s,k:T.k,q:T.q,druck:T.druck}}),pf:S.pf.slice(),gong:S.gong.a,drin:[...S.drin]}},uhr:null,pruef:null};
})(typeof self!=='undefined'?self:this);
