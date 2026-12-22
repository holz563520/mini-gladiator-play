// WAS DIE DATEI TUT: Malkasten für die bewegten Bilder der Überraschungen (self.AT3NACHTBUEHNE, Schritt NA18b, NACHTARBEIT_FAHRPLAN.md): Truhen, Münzen, Knochen, Rauch, Flammen, Funken, Noten,
// Schweiß, Gedankenblasen und Schallringe im Pixelraster der Räume (halbe Weltpunkte). Benutzt von nachtueber/c.js und d.js, gemalt wird in nachthaus.js (Bühne: plan, takt, figuren, vorn; q = Zettel dort).
// · bild(q, key, w, h, male[, hell]) malt einmal eine kleine Leinwand (Fußpunkt unten in der Mitte) und setzt sie ins Licht des Raums; mal(g, c, x, y, o) setzt sie hin (dreh, sx, sy, al).
// · Menschen und Tiere sind nie gemalt (Regel 22): Figuren kommen aus q.streifen, Hahn und Katze aus ihren echten Zeichnern (hahn, katze).
(function(root){
'use strict';
var D=root.document,O='#24160c',TAU=Math.PI*2,HIER=(D.currentScript&&D.currentScript.src||'').replace(/[^/?#]*([?#].*)?$/,''),V=((D.currentScript&&D.currentScript.src||'').match(/[?&]v=([^&#]+)/)||[])[1]||'4e81050c';
function I(){return root.AT3INNEN.werk}
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function sh(c,f){return I().shade(c,f)}
function hs(a,b,c){return I().hs(a,b,c||0)}
function kl(x,a,b){return x<a?a:x>b?b:x}
function glatt(x){x=kl(x,0,1);return x*x*(3-2*x)}
// Stempel: kleine Formen einmal malen, danach je ein drawImage statt vieler Rechtecke. Höchstens 500, dann von vorn
var ST=new Map();function stempel(g,key,x,y,w,h,male){var c=ST.get(key);if(!c){if(ST.size>500){ST.forEach(function(k){k.width=0});ST.clear()}c=leinwand(Math.ceil(w*2)+2,Math.ceil(h*2)+2);var q=c.getContext('2d');q.scale(2,2);q.translate(c.width/4,c.height/4);male(q);ST.set(key,c)}g.imageSmoothingEnabled=false;g.drawImage(c,Math.round((x-c.width/4)*2)/2,Math.round((y-c.height/4)*2)/2,c.width/2,c.height/2)}
function oval(g,x,y,rx,ry,c){rx=Math.round(rx*2)/2;ry=Math.round(ry*2)/2;if(rx<.5||ry<.5)return;if(ry<=1){R(g,x-rx,y-ry,rx*2,ry*2,c);return}stempel(g,'o'+rx+'/'+ry+c,x,y,rx*2+1,ry*2+1,function(g){g.fillStyle=c;for(var j=-Math.ceil(ry*2);j<=ry*2;j++){var u=1-(j*j)/(ry*ry*4);if(u<=0)continue;var w=Math.round(rx*2*Math.sqrt(u))/2;if(w>0)g.fillRect(-w,j/2,w*2,.5)}})}
function linie(g,x0,y0,x1,y1,c,b){var n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*(b>=1.5?1:2))),i;g.fillStyle=c;b=b||1;for(i=0;i<=n;i++)g.fillRect(Math.round((x0+(x1-x0)*i/n)*2)/2-b/2,Math.round((y0+(y1-y0)*i/n)*2)/2-b/2,b,b)}
function K(g,x,y,w,h,c,r){R(g,x-1,y-1,w+2,h+2,r||O);R(g,x,y,w,h,c);if(h>2){R(g,x,y,w,1,sh(c,1.3));R(g,x,y+h-1,w,1,sh(c,.68))}if(w>4)R(g,x+w-1,y+1,1,h-1,sh(c,.78))}
function leinwand(w,h){var c=D.createElement('canvas');c.width=w;c.height=h;return c}
function bild(q,key,w,h,male,hell){var c=q.D[key],g,t;if(c)return c;c=leinwand(w*2,h*2);g=c.getContext('2d');g.imageSmoothingEnabled=false;g.scale(2,2);g.translate(w/2,h-6);male(g);if(!hell){t=q.toene(c,q.x,q.y);c.width=0;c=t}return q.D[key]=c}
function mal(g,c,x,y,o){if(!c||!c.width)return;var w=c.width/2,h=c.height/2;o=o||{};g.save();if(o.al!=null)g.globalAlpha*=o.al;g.translate(Math.round(x*2)/2,Math.round(y*2)/2);if(o.dreh)g.rotate(o.dreh);if(o.sx||o.sy)g.scale(o.sx||1,o.sy||1);g.imageSmoothingEnabled=false;g.drawImage(c,-w/2,6-h,w,h);g.restore()}
function teil(x,fy,w,h,male){return{x:x,fy:fy,w:w,h:h,male:male}}
function schatten(g,x,y,w){R(g,x-w/2,y-2,w,5,'rgba(6,4,12,.38)');R(g,x-w/2+3,y-3.5,w-6,8,'rgba(6,4,12,.25)')}
function mann(q,k){return q.F[q.leute[k]]||null}
// Trupp aufstellen: P[k] = [dx, dy, di] neben der Szene, k = 0 ist der, um den es geht; die übrigen bleiben an der Tür
function stelle(q,L,P){P.forEach(function(p,k){var i=q.leute[k];if(i!=null&&p)L[i]=[kl(q.x+p[0],24,496),kl(q.y+p[1],150,336),p[2]]})}
function stelleFrei(q,L,P){P.forEach(function(p,k){var i=q.leute[k];if(i!=null){var s=q.frei(q.x+p[0],q.y+p[1],10);L[i]=[s[0],s[1],s[0]>q.x?1:0]}})}
function halt(q,k,u){var f=mann(q,k);if(f&&!f.p.length&&!(f.warte>0))f.u=u;return f}

// ── Dinge ──
var HOLZ='#8a5a34',EISEN='#5c606c',GOLD='#f0c050';
function holz(g,x,y,w,h,c,s){K(g,x,y,w,h,c);for(var j=0;j<h;j+=6)R(g,x,y+j+5,w,1,sh(c,.62));for(j=0;j<w*h/40;j++)R(g,x+1+hs(j,1,s)*(w-8),y+1+hs(j,2,s)*(h-2),3+hs(j,3,s)*5,.5,sh(c,hs(j,4,s)<.5?.78:1.18))}
// Truhe: Deckel offen hinten (auf 0–1), Innenraum; vorn die Wand. Breite w, Wandhöhe h, Fuß bei y = 0
function truheHinten(g,w,h,auf,o){o=o||{};var c=o.holz||HOLZ,m=o.metall||EISEN,d=6+18*auf;K(g,-w/2+1,-h-d-4,w-2,d+6,sh(c,.72));for(var j=5;j<d;j+=6)R(g,-w/2+2,-h-d-4+j,w-4,1,sh(c,.5));[-w/2+8,w/2-13].forEach(function(x){R(g,x,-h-d-4,5,d+4,sh(m,.8));R(g,x,-h-d-4,1,d+4,m)});R(g,-w/2+1,-h-d-4,w-2,1.5,sh(c,1.35));K(g,-w/2,-h-5,w,8,'#140c0a')}
function truheVorn(g,w,h,o){o=o||{};var c=o.holz||HOLZ,m=o.metall||EISEN;holz(g,-w/2,-h,w,h,c,w);[-w/2+7,w/2-13].forEach(function(x){K(g,x,-h,6,h,m);R(g,x+2,-h+3,2,2,sh(m,1.6));R(g,x+2,-6,2,2,sh(m,1.6))});R(g,-w/2,-3,w,3,sh(c,.55));if(!o.ohneSchloss){K(g,-6,-h+2,12,11,GOLD);R(g,-1.5,-h+5,3,3,O);R(g,-.5,-h+7,1,4,O)}}
function truheZu(g,w,h,o){o=o||{};var c=o.holz||HOLZ,m=o.metall||EISEN;K(g,-w/2-1,-h-11,w+2,12,sh(c,1.12));R(g,-w/2+2,-h-13,w-4,2,O);R(g,-w/2+2,-h-12,w-4,1.5,sh(c,1.5));[-w/2+7,w/2-13].forEach(function(x){K(g,x,-h-12,6,13,m);R(g,x+2,-h-7,2,2,sh(m,1.6))});truheVorn(g,w,h,o)}
function muenze(g,x,y,b){R(g,x-b/2-.5,y-2.5,b+1,3.5,'#6a4312');R(g,x-b/2,y-2,b,2.5,'#c88a28');R(g,x-b/2,y-2,b,1.5,'#f3d383')}
function haufen(g,x,y,w,h,s){for(var j=0;j<h;j+=1.5){var b=w*Math.sqrt(1-j/h);for(var i=-b/2;i<b/2;i+=4)muenze(g,x+i+hs(i|0,j|0,s)*2,y-j,4.5)}for(i=0;i<w/9;i++)R(g,x-w/2.6+hs(i,7,s)*w*.75,y-h*.7+hs(i,8,s)*h*.5,1.5,1.5,'#fff6d0')}
function glanz(g,x,y,r,t){var a=Math.max(0,Math.sin(t));if(a<.15)return;r=Math.round(r*a*2)/2;R(g,x-r,y-.5,r*2,1,'#fff6d0');R(g,x-.5,y-r,1,r*2,'#fff6d0');R(g,x-1,y-1,2,2,'#ffffff')}
// Knochenhand (Rest eines Früheren), Finger nach oben oder um etwas geschlossen
function knochenhand(g,x,y,zu,c){c=c||'#e6dcc2';var d=sh(c,.68);[[-4,9],[-1.5,11],[1,10.5],[3.5,8.5]].forEach(function(f,i){var h=f[1]*(zu?.55:1);R(g,x+f[0]-.5,y-h-.5,2.5,h+1,O);R(g,x+f[0],y-h,1.5,h,c);R(g,x+f[0],y-h*.5,1.5,.5,d);if(zu)R(g,x+f[0]-.5,y-h,2.5,1.5,c)});R(g,x-7,y-5,3,1.5,O);R(g,x-6.5,y-4.5,2.5,1,c);R(g,x-4.5,y-1,9.5,6,O);R(g,x-4,y-.5,8.5,5,c);R(g,x-2,y,.5,4,d);R(g,x+1,y,.5,4,d);R(g,x-2.5,y+5,2,9,O);R(g,x-2,y+5,1.5,9,c);R(g,x+.5,y+5,2.5,9,O);R(g,x+1,y+5,1.5,9,c)}
function schaedel(g,x,y,kiefer,c){c=c||'#e6dcc2';var d=sh(c,.7);K(g,x-4,y+2.5+kiefer,8,3.5,sh(c,.9));for(var i=-3;i<3;i+=1.5)R(g,x+i,y+2.5+kiefer,1,1.5,'#f6efdc');oval(g,x,y-3.5,7.5,7,O);oval(g,x,y-3.5,6.5,6,c);R(g,x-4,y,8,3,c);R(g,x-4.5,y-5,3.5,3.5,'#170f0d');R(g,x+1,y-5,3.5,3.5,'#170f0d');R(g,x-.5,y-1,1,2,'#170f0d');for(i=-3;i<3;i+=1.5)R(g,x+i,y+1.5,1,1.5,'#f6efdc');R(g,x-5,y-7,3,1,'#f8f2e0');R(g,x+4,y-6,1.5,5,d)}
function sack(g,x,y,w,h,s,c){c=c||'#8a6c42';oval(g,x,y-h*.42,w/2+1,h*.46+1,O);R(g,x-w/2+1,y-h*.3,w-2,h*.3+1,O);oval(g,x,y-h*.42,w/2,h*.46,c);R(g,x-w/2+2,y-h*.3,w-4,h*.3,c);oval(g,x-w*.14,y-h*.55,w*.24,h*.2,sh(c,1.2));for(var i=0;i<w*h/30;i++)R(g,x-w*.36+hs(i,1,s)*w*.7,y-h*.75+hs(i,2,s)*h*.7,1.5,.5,sh(c,hs(i,3,s)<.6?.76:1.25));R(g,x-w/2+3,y-1.5,w-6,1.5,sh(c,.6));// zugebundener Hals: enge Schnur, darüber der ausgefranste Zipfel
 [[1,O],[0,sh(c,1.08)]].forEach(function(p){var e=p[0];for(var i=0;i<8;i++){var b=w*(.075+.013*i);R(g,x-b-e,y-h*.86-i-e,b*2+2*e,1+2*e,p[1])}});for(i=-3;i<4;i+=2)R(g,x+i,y-h*.86-7+(i&2?0:1),1,5,sh(c,.72));K(g,x-w*.13,y-h*.86-2,w*.26,2,'#d8c48a');R(g,x+w*.13,y-h*.86,1,5,'#d8c48a');R(g,x+w*.13+2,y-h*.86,1,4,'#d8c48a')}
function kerzeAn(g,x,y,t,h){R(g,x-2,y-h-.5,4,h+1,O);R(g,x-1.5,y-h,3,h,'#e8dcc0');R(g,x-1.5,y-h,1,h,'#fff6e0');flamme(g,x,y-h,5,t)}
function flamme(g,x,y,h,t,b){b=Math.round((b||h*.5)*2)/2;h=Math.max(2,Math.round(h));var f=Math.floor((t+x*.13)*12)%14;if(f<0)f+=14;stempel(g,'f'+h+'/'+b+'/'+f,x,y,b*2+4,h*2+4,function(g){flammeMalen(g,0,0,h,f/14*6.2832/1.857,b)})}
function flammeMalen(g,x,y,h,t,b){for(var i=0;i<7;i++){var u=i/6,w=b*(1-u*.85)*(.85+.15*Math.sin(t*13+i));R(g,x-w/2+Math.sin(t*11+i*.8+x)*u*b*.35,y-(i+1)*h/7,w,h/7+.5,['#c83a18','#e8601e','#f58a28','#fbb040','#ffd060','#ffe99a','#fff8dc'][i])}}
function rauch(g,x,y,t,o){for(var i=0,n=o.n||9;i<n;i++){var u=(t*(o.v||.28)+i/n)%1,a=Math.sin(u*Math.PI)*(o.al||.6),r=(o.r||4)+u*(o.r2||12);g.save();g.globalAlpha*=a;var xx=x+Math.sin(u*4+i*2.1+t*.4)*(o.breit||8)*u+(o.wind||0)*u*u,yy=y-u*(o.hoch||80);oval(g,xx,yy,r,r*.72,o.c||'#2a2630');if(r>3)oval(g,xx-r*.25,yy-r*.2,r*.55,r*.35,o.c2||'#4a4452');g.restore()}}
function funken(g,x,y,t,n,b,h,c){for(var i=0;i<n;i++){var u=(t*.7+hs(i,3))%1;R(g,x+(hs(i,1)-.5)*b+Math.sin(u*7+i)*3,y-u*h,1.5,1.5,u<.6?c||'#ffd060':'#e8601e')}}
function note(g,x,y,c,k){k=Math.round((k||1)*5)/5;stempel(g,'n'+k+c,x,y,26*k,28*k,function(g){noteMalen(g,0,0,c,k)})}
function noteMalen(g,x,y,c,k){[[1,O],[0,c]].forEach(function(p){var e=p[0];oval(g,x,y,3*k+e,2.2*k+e,p[1]);R(g,x+2*k-e*.5,y-11*k-e,1.5*k+e,11*k+e,p[1]);R(g,x+2*k-e*.5,y-11*k-e,6*k+e,2.5*k+e*1.5,p[1])})}
function herz(g,x,y,k,c){k=Math.round(k*5)/5;stempel(g,'h'+k+c,x,y,10*k+2,10*k+2,function(g){herzMalen(g,0,0,k,c)})}
function herzMalen(g,x,y,k,c){var M=['.XX.XX.','XXXXXXX','XXXXXXX','.XXXXX.','..XXX..','...X...'];[[1,O],[0,c]].forEach(function(p){M.forEach(function(z,j){for(var i=0;i<7;i++)if(z[i]==='X')R(g,x+(i-3.5)*k-p[0]*.7,y+(j-3)*k-p[0]*.7,k+p[0]*1.4,k+p[0]*1.4,p[1])})});R(g,x-2.4*k,y-2*k,k,k,'#ffe0e4')}
// Schweißtropfen, die vom Kopf wegspringen
function schweiss(g,x,y,t,n){for(var i=0;i<(n||3);i++){var u=(t*1.5+i/3)%1,s=i&1?1:-1,xx=x+s*(8+u*9),yy=y-6-Math.sin(u*2.4)*9+u*6;R(g,xx-.5,yy-1.5,2.5,4,'#1c2c48');R(g,xx,yy-1,1.5,3,'#a8dcff')}}
// Scheitelhöhe eines Mannes über dem Fuß (Leute sind verschieden groß), einmal aus seinem Streifen gelesen
function scheitel(q,f){var k='hoehe'+f.id,s,c,d,x,y;if(q.merk[k])return q.merk[k];s=q.streifen(f.id);if(!s)return 50;c=leinwand(s.cw,s.ch);c.getContext('2d').drawImage(s.bild,8*s.cw,0,s.cw,s.ch,0,0,s.cw,s.ch);d=c.getContext('2d').getImageData(0,0,s.cw,s.ch).data;for(y=0;y<s.ch;y++)for(x=Math.max(0,Math.round(s.ax-4));x<s.ax+4;x++)if(d[(y*s.cw+x)*4+3]>120)return q.merk[k]=(s.ay-y)*(s.k||1);return 50}
function schall(g,x,y,t,o){o=o||{};for(var i=0;i<3;i++){var u=(t*(o.v||1.1)+i/3)%1,r=(o.r0||8)+u*(o.r||34),n=o.auf>2?14:7,k;g.save();g.globalAlpha*=1-u;for(k=-n;k<=n;k++){var w=(o.w||0)+k/n*(o.auf||.8);R(g,Math.round((x+Math.cos(w)*r)*2)/2,Math.round((y+Math.sin(w)*r)*2)/2,2,2,o.c||'#ffe9a0')}g.restore()}}
function blase(g,x,y,w,h,tx,ty){stempel(g,'b'+[w,h,Math.round(tx-x),Math.round(ty-y)],x,y,Math.max(w*1.5,Math.abs(tx-x)*2)+16,Math.max(h*2,Math.abs(ty-y)*2)+16,function(g){blaseMalen(g,0,0,w,h,Math.round(tx-x),Math.round(ty-y))})}
function blaseMalen(g,x,y,w,h,tx,ty){[[1,O],[0,'#f4ead0']].forEach(function(p){var e=p[0],c=p[1];for(var i=0;i<=8;i++){oval(g,x-w/2+w*i/8,y-h/2,w/11+e,w/11+e,c);oval(g,x-w/2+w*i/8,y+h/2,w/11+e,w/11+e,c)}oval(g,x-w/2,y,w/10+e,h/2+e,c);oval(g,x+w/2,y,w/10+e,h/2+e,c);R(g,x-w/2-e,y-h/2-e,w+2*e,h+2*e,c);[.35,.7].forEach(function(u,i){oval(g,x+(tx-x)*(.3+u*.7),y+h/2+(ty-y-h/2)*(.15+u*.7),4.5-i*2+e,3.5-i*1.5+e,c)})});R(g,x-w/2,y-h/2,w,h,'#f4ead0')}
function ausruf(g,x,y,c){K(g,x-1.5,y-13,3,8,c||'#ff7a5a');K(g,x-1.5,y-3,3,3,c||'#ff7a5a')}
function zet(g,x,y,k,c){x=Math.round(x*2)/2;y=Math.round(y*2)/2;k=Math.round(k*2)/2;[[.8,O],[0,c||'#e8ecf6']].forEach(function(p){var e=p[0];R(g,x-e,y-e,5*k+2*e,k+2*e,p[1]);for(var i=0;i<3;i++)R(g,x+(3-i)*k-e,y+(i+1)*k-e,k+2*e,k+2*e,p[1]);R(g,x-e,y+4*k-e,5*k+2*e,k+2*e,p[1])})}
function dunkel(g,a){g.fillStyle='rgba(5,5,24,'+a+')';g.fillRect(-20,-20,560,400)}
var HE={};function hell(g,x,y,r,a,c){var k=HE[c];if(!k){k=HE[c]=leinwand(96,96);var q=k.getContext('2d'),G=q.createRadialGradient(48,48,1,48,48,48);G.addColorStop(0,'rgba('+c+',1)');G.addColorStop(1,'rgba('+c+',0)');q.fillStyle=G;q.fillRect(0,0,96,96)}g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=Math.min(1,a);g.imageSmoothingEnabled=false;g.drawImage(k,x-r,y-r,r*2,r*2);g.restore()}
// Ganze Figur als Schattenriss oder umgefärbt (Statue, Spieluhr), einmal gerechnet
function faerbe(q,s,key,farbe,misch){var c=q.D[key],g;if(c||!s)return c;c=q.D[key]=leinwand(s.bild.width,s.bild.height);g=c.getContext('2d');g.drawImage(s.bild,0,0);if(misch){g.globalCompositeOperation='saturation';g.fillStyle='#808080';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation=misch;g.fillStyle=farbe;g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='destination-in';g.drawImage(s.bild,0,0)}else{g.globalCompositeOperation='source-in';g.fillStyle=farbe;g.fillRect(0,0,c.width,c.height)}return c}
function figur(g,s,c,col,di,x,y,k,dreh){if(!s||!c)return;var m=(s.k||1)*k;g.save();g.translate(x,y);if(dreh)g.rotate(dreh);g.imageSmoothingEnabled=false;g.drawImage(c,col*s.cw,di*s.ch,s.cw,s.ch,-s.ax*m,-s.ay*m,s.cw*m,s.ch*m);g.restore()}
// ── Echte Tiere ──
var LAD={};function skript(f){return LAD[f]||(LAD[f]=new Promise(function(ja,nein){var s=D.createElement('script');s.src=HIER+'../../'+f+'?v='+V;s.onload=ja;s.onerror=function(){delete LAD[f];nein(new Error(f+' fehlt'))};D.head.appendChild(s)}))}
// Hahn aus hahn-engine.js, vier Haltungen in einem Streifen: ruhig, holt Luft, kräht, kräht mit Flügelschlag. Nach rechts gewandt, Fuß bei 6 über dem unteren Rand
function hahn(q){if(q.merk.hahn)return;q.merk.hahn=1;(root.CF?Promise.resolve():skript('hahn-engine.js')).then(function(){var CF=root.CF,H=CF.createRooster({seed:4711+q.seed%7,minQuality:4,maxQuality:6}),w=88,h=88,c=leinwand(w*4,h);
  [{hackle:.4,bob:.6},{lean:.2,hackle:.8,headY:2,crouch:.25},{lean:-.5,hackle:1.3,wing:.5,flap:1,beakOpen:1,headY:-2.5},{lean:-.6,hackle:1.4,wing:1,flap:2.4,beakOpen:1,headY:-3.5}].forEach(function(p,i){var G=new CF.PixGrid(w,h),P=new CF.Painter(G),k=leinwand(w,h);P.setT(40,h-12,h*.6/CF.WORLD.roosterModelUnits,1,0,0,-14);CF.drawRoosterSide(P,H,p,0);k.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(G.d.buffer),w,h),0,0);c.getContext('2d').drawImage(k,i*w,0)});
  q.D.hahn=q.toene(c,q.x,q.y)}).catch(function(e){console.warn('NA18b Hahn:',e)})}
// Katze aus katze.js (Serval, die schlanke Hauskatze der reichen Häuser): sechs Bilder: sitzt, schaut, Pfote hoch, schiebt, schiebt weit, schaut unschuldig
function katze(q){if(q.merk.katze)return;q.merk.katze=1;(root.KATZE?Promise.resolve():skript('katze.js')).then(function(){return root.KATZE.HEADS&&root.KATZE.HEADS.serval?0:skript('katze-koepfe.js')}).then(function(){var C=root.KATZE,X=C.create('serval',31+q.seed%5),a=C.actor(X,'sit'),w=224,h=200,c=leinwand(w*6,h),g=c.getContext('2d'),t=0,i;a.facing=1;for(i=0;i<60;i++){t+=1/30;C.step(a,1/30,t)}
  [{},{ne:-.1,he:.12},{nx:16,ny:-26,na:1.3,claws:.4},{nx:27,ny:-25,na:1.5,he:.1},{nx:38,ny:-21,na:1.6,he:.15},{he:-.1,blink:1}].forEach(function(o,i){g.save();g.beginPath();g.rect(i*w,0,w,h);g.clip();a.over=o;C.draw(g,a,i*w+88,h-24,2,1,{time:t,noShadow:true});g.restore()});// dunkler Rand, damit sie sich vom Raum abhebt
  var k=leinwand(c.width,c.height),r=k.getContext('2d');[[-2,0],[2,0],[0,-2],[0,2]].forEach(function(p){r.drawImage(c,p[0],p[1])});r.globalCompositeOperation='source-in';r.fillStyle=O;r.fillRect(0,0,k.width,k.height);r.globalCompositeOperation='source-over';r.drawImage(c,0,0);q.D.katze=q.toene(k,q.x,q.y)}).catch(function(e){console.warn('NA18b Katze:',e)})}
// ── Anschluss an nachthaus.js (Naht NA18) ── B: ort(q) → [x, y] Fußpunkt der Szene (sonst freie Stelle bei B.wo, B.rad) · plan(q, L) stellt den Trupp auf (L[i] = [x, y, di]) · kamera(q) (sonst z = B.z||1.8) ·
//   takt(q) je Bild: Haltungen über halt() · figuren(q) → Teile zwischen Möbel und Leuten · vorn(q, g) obenauf. Der Zettel p von dort wird zu q: x, y Fußpunkt, t Uhr, dt, seit, P Plätze, F Trupp, wer = Stelle in F, um den es geht,
//   leute = Reihenfolge, w = Antwort (sonst null), gut, a = Sekunden seit dem Ergebnis (vorher 0), al = Deckkraft, merk = Merkzettel. Am Ende der Antwort verblasst das Bild.
function anmelden(id,B){
 function zettel(p){var q=p.zettel,i=0;if(!q){q=p.zettel={Z:I(),S:p.S,P:p.S.P,F:p.F,typ:p.S.typ,er:{id:p.id,wer:p.wer,nr:p.nr},nr:p.nr,D:p.D,haus:p.haus,merk:{},seed:(p.haus.q|0)*31+(p.S.r|0)*7+(p.haus.nr|0),bett:p.bett,streifen:p.streifen,toene:p.toene,warm:p.warm,ruck:p.ruck,
    kern:function(w,a){return p.kern(a,w)},frei:function(x,y,r){return p.S.b?p.frei(x,y,r):[x,y]}};p.F.forEach(function(f,n){if(f.id===p.wer)i=n});q.wer=i;q.leute=[i].concat(p.F.map(function(_,n){return n}).filter(function(n){return n!==i}));q.ort=B.ort?B.ort(q):p.S.b?p.frei((B.wo||[300,250])[0],(B.wo||[300,250])[1],B.rad||34):[250,270]}
  q.dt=kl(p.t-(q.t||p.t),0,.1);q.t=p.t;q.x=q.ort[0];q.y=q.ort[1];q.seit=p.u;q.w=p.wahl;q.gut=p.sicher&&p.wahl?true:p.gut;q.a=p.sicher?p.w+(p.fertig?1.5:0):p.fertig?p.w:0;q.al=p.fertig?kl((1.5+(p.tot||0)-p.w)/.35,0,1):1;return q}
 root.AT3NACHTHAUS.ereignisbild(id,{bilder:20,szene:B,
  trupp:function(p){var q=zettel(p),L=[],T=q.P&&q.P.tuer,n=p.F.length||p.leute.length,i;for(i=0;i<n;i++)L.push(T?[[T[0]+58,200,0],[T[0]+30,212,0],[T[0]+4,202,0],[T[0]+34,234,0],[T[0]+6,232,0]][i]:[152+i*27,238+(i&1)*11,1]);B.plan(q,L);return L.slice(0,n)},
  kamera:function(p){var q=zettel(p);return q.al<1?null:B.kamera?B.kamera(q):{x:q.x,y:q.y-34,z:B.z||1.8}},
  figuren:function(p){var q=zettel(p);if(id==='it-is-a-bed'&&p.wahl==='e2'&&p.gut)p.tot=1.1;B.takt(q);var L=B.figuren(q);return q.al>=1?L:L.map(function(t){return Object.assign({},t,{male:function(g){g.save();g.globalAlpha=q.al;t.male(g);g.restore()}})})},
  male:function(g,p){if(!B.vorn)return;var q=zettel(p);g.save();g.globalAlpha=q.al;B.vorn(q,g);g.restore()},
  ende:function(p){for(var k in p.D)if(p.D[k]&&p.D[k].width)p.D[k].width=0;p.zettel=null}})}
root.AT3NACHTBUEHNE={anmelden:anmelden,O:O,TAU:TAU,R:R,sh:sh,hs:hs,kl:kl,glatt:glatt,oval:oval,linie:linie,K:K,leinwand:leinwand,bild:bild,mal:mal,teil:teil,schatten:schatten,mann:mann,stelle:stelle,stelleFrei:stelleFrei,halt:halt,scheitel:scheitel,holz:holz,truheHinten:truheHinten,truheVorn:truheVorn,truheZu:truheZu,muenze:muenze,haufen:haufen,glanz:glanz,knochenhand:knochenhand,schaedel:schaedel,
 sack:sack,kerzeAn:kerzeAn,flamme:flamme,rauch:rauch,funken:funken,note:note,herz:herz,schweiss:schweiss,schall:schall,blase:blase,ausruf:ausruf,zet:zet,dunkel:dunkel,hell:hell,faerbe:faerbe,figur:figur,hahn:hahn,katze:katze,GOLD:GOLD,EISEN:EISEN,HOLZ:HOLZ};
})(typeof self!=='undefined'?self:this);
