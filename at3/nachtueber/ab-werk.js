// WAS DIE DATEI TUT: Werkzeug für die bewegten Bilder der Überraschungen der Gruppen A und B (self.AT3UEBER, Schritt NA18a, NACHTARBEIT_FAHRPLAN.md). Die Bilder selbst stehen in a.js (Türen, Böden, Schlösser) und b.js (Im Bett).
// · bild(id, {vorn(g, o) obenauf, teile(o) → [{x, fy, w, h, male(g)}], nah(o) → {x, y, z}, platz(o) → je Mann [x, y, Blick] oder nichts, ohne(o) → [ids], die das Bild selbst malt, leer, statt, tot}) meldet ein Bild bei AT3NACHTHAUS.ereignisbild an. o = q im Kopf von nachthaus.js.
// · stueck(o, Name, w, h, male(g), x, fy) = einmal gemalt (doppelt fein, volle Farben wie am Tag), dann ins Licht des Raums gesetzt und bis zum Verlassen des Raums gemerkt; mal(g, c, x, y) legt es hin.
// · farbe(o, x, fy) → R(g, x, y, w, h, Farbe), dieselben Farben im Licht dieser Stelle, für alles, was sich je Bild ändert.
// · figur(g, o, f, {x, y, di, col, k, dreh, unten, oben, waffe}) = echte Figur (Mann aus dem Trupp oder Bewohner {nr}) an anderer Stelle, gedreht oder abgeschnitten. Menschen und Tiere sind nie gemalt (Regel 22).
// Kosten: ein bis fünf kleine Bilder je Überraschung, nur solange sie wartet; alles hängt am Raum (S.nu) und verschwindet mit ihm. Notausschalter ?na18=0 (nachthaus.js).
(function(root){
'use strict';
var D=root.document,U={},Z=null,H=root.AT3NACHTHAUS;function werk(){return Z||(Z=root.AT3INNEN.werk)}
var O='#1d130c';U.O=O;
function lw(w,h){var c=D.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);return c}
function nu(o){return o.S.nu||(o.S.nu={})}
// Draußen gibt es keine Lichtrechnung: Mondblau, an der Laterne wärmer
function toene(o,c,x,fy){if(o.S.b)return root.AT3INNEN.toene(o.S.b,c,x,fy);var k=lw(c.width,c.height),g=k.getContext('2d');g.fillStyle=Math.abs(x-215)<70?'#d8c4c8':'#b0b6de';g.fillRect(0,0,k.width,k.height);g.globalCompositeOperation='multiply';g.drawImage(c,0,0);g.globalCompositeOperation='destination-in';g.drawImage(c,0,0);return k}
U.stueck=function(o,name,w,h,male,x,fy){var N=nu(o),s=N[name];if(s)return s;werk();var c=lw(Math.ceil(w*2),Math.ceil(h*2)),g=c.getContext('2d');g.scale(2,2);male(g,Z.R,Z);s=toene(o,c,x,fy);c.width=0;return N[name]=s};
U.mal=function(g,c,x,y,w,h){g.imageSmoothingEnabled=false;g.drawImage(c,x,y,w==null?c.width/2:w,h==null?c.height/2:h)};
U.farbe=function(o,x,fy){var N=nu(o),k='f'+(x/40|0)+'.'+(fy/40|0),f=N[k],T={};werk();if(!f){var c=lw(1,1),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,1,1);f=N[k]=toene(o,c,x,fy).getContext('2d').getImageData(0,0,1,1).data}
 return function(g,x,y,w,h,c){var t=T[c];if(!t){if(c.charAt(0)!=='#')t=c;else{var n=parseInt(c.slice(1),16);t='rgb('+[(n>>16)*f[0]/255|0,(n>>8&255)*f[1]/255|0,(n&255)*f[2]/255|0]+')'}T[c]=t}g.fillStyle=t;g.fillRect(x,y,w,h)}};
U.figur=function(g,o,f,q){q=q||{};var b=q.waffe?o.waffe(f):o.blatt(f),c=q.waffe?null:o.ton(f),x=q.x!=null?q.x:f.x,y=q.y!=null?q.y:f.y,di=q.di!=null?q.di:f.di||0,col=q.col!=null?q.col:8,k;if(q.waffe&&b){var N=nu(o),n='waffe'+f.id;c=N[n]||(N[n]=toene(o,b.bild,x,y))}if(!b||!c)return false;k=(b.k||1)*(q.k||1);
 g.save();g.imageSmoothingEnabled=false;if(q.unten!=null||q.oben!=null){g.beginPath();g.rect(x-70,q.oben!=null?q.oben:-50,140,(q.unten!=null?q.unten:500)-(q.oben!=null?q.oben:-50));g.clip()}
 g.translate(Math.round(x*2)/2,Math.round(y*2)/2);if(q.dreh){g.translate(0,-(q.achse||0));g.rotate(q.dreh);g.translate(0,q.achse||0)}if(q.alpha!=null)g.globalAlpha=q.alpha;g.drawImage(q.bild||c,col*b.cw,di*b.ch,b.cw,b.ch,-b.ax*k,-b.ay*k,b.cw*k,b.ch*k);g.restore();return true};
U.person=function(o,nr,x,y,di){var N=nu(o),k='p'+nr,f=N[k]||(N[k]={nr:nr});f.x=x;f.y=y;f.di=di||0;return f};
// Eine Haltung der Figur als eigenes Bild, umgefärbt: art 'riss' (ein Farbton, nur Umriss) oder male(g, w, h) darüber
U.haltung=function(o,name,f,col,di,farbe,atop){var N=nu(o);if(N[name])return N[name];var b=o.blatt(f),c0=atop?o.ton(f):b&&b.bild;if(!b||!c0)return null;var c=lw(b.cw,b.ch),g=c.getContext('2d');g.drawImage(c0,col*b.cw,di*b.ch,b.cw,b.ch,0,0,b.cw,b.ch);g.globalCompositeOperation=atop?'source-atop':'source-in';if(farbe){g.fillStyle=farbe;g.fillRect(0,0,b.cw,b.ch)}if(atop)atop(g,b);return N[name]={c:c,ax:b.ax,ay:b.ay,k:b.k||1,cw:b.cw,ch:b.ch}};
U.schatten=function(g,x,y,w){g.fillStyle='rgba(6,4,12,.42)';g.fillRect(x-w/2,y-2,w,3);g.fillRect(x-w/2+2,y-3,w-4,5)};
U.schein=function(g,o,x,y,r,a,f){var k='s'+(f||''),N=nu(o),c=N[k]||(N[k]=root.AT3NACHTBILD.schein(80,f==='blau'?[110,160,255]:f==='gold'?[255,220,120]:f==='lila'?[190,120,255]:[255,168,74]));g.save();g.globalCompositeOperation='lighter';g.globalAlpha=a;g.imageSmoothingEnabled=true;g.drawImage(c,x-r,y-r,r*2,r*2);g.restore()};
U.funkeln=function(g,x,y,t,c){var u=(t*.9)%1.6;if(u>.7)return;var n=Math.sin(u/.7*Math.PI)*4,R=werk().R;R(g,x-n,y-.5,n*2,1,c||'#fff6d0');R(g,x-.5,y-n,1,n*2,c||'#fff6d0');R(g,x-1,y-1,2,2,'#ffffff')};
U.z=function(g,x,y,gr,c){var R=werk().R,d=Math.max(1,gr/6),i;[[-.5,0],[.5,0],[0,-.5],[0,.5]].forEach(function(v){z1(x+v[0]*2,y+v[1]*2,'#14101a')});z1(x,y,c||'#e8ecf6');function z1(x,y,c){R(g,x,y,gr,d,c);for(i=0;i<gr;i+=d/2)R(g,x+gr-d-i*(gr-d)/gr,y+i,d,d,c);R(g,x,y+gr-d/2,gr,d,c)}};
U.schweiss=function(g,x,y,t){var R=werk().R,i;for(i=0;i<2;i++){var u=(t*.8+i*.5)%1;R(g,x+(i?9:-10)+(i?u*3:-u*3),y-3+u*u*13,1.5,2.5,'#9fd4ff');R(g,x+(i?9:-10)+(i?u*3:-u*3),y-3+u*u*13,.5,1,'#ffffff')}};
U.fragt=function(g,x,y,s,c,px){var Q=werk(),d;for(d=0;d<4;d++)Q.text(g,s,x+[-1,1,0,0][d],y+[0,0,-1,1][d],px||22,'#14101a');Q.text(g,s,x,y,px||22,c||'#ffe9a8')};
// Sprechblase mit Zipfel nach unten zu (zx, zy): SPR7 dunkles Glas mit gestrichelter Linie (er redet im Schlaf), sonst Pergament. U.neu() = neue Blase an? Notausschalter ?spr7=0, ?spr=0
function neu(){return /[?&]spr7=0(?![0-9])/.test(root.location&&root.location.search||'')?null:root.L4BLASE||null}
U.neu=function(){return !!neu()};
U.blase=function(g,x,y,w,h,zx,zy){var N=neu();if(N){N.rahmen(g,x,y,w,h,zx,zy,'fluester',.62);return}var R=werk().R,i,n=10;for(i=0;i<n;i++){var u=i/n,bx=x+w/2+(zx-x-w/2)*u,by=y+h-1+(zy-y-h)*u,d=(1-u)*9+2;R(g,bx-d/2-1,by-1,d+2,(zy-y-h)/n+2.5,'#24160c')}R(g,x+2,y-1,w-4,h+2,'#24160c');R(g,x-1,y+2,w+2,h-4,'#24160c');R(g,x,y+1,w,h-2,'#24160c');R(g,x+2,y,w-4,h,'#f2e8cc');R(g,x,y+2,w,h-4,'#f2e8cc');R(g,x+1,y+1,w-2,h-2,'#f2e8cc');R(g,x+2,y+h-2,w-4,1,'#c9b98e');
 for(i=0;i<n;i++){u=i/n;bx=x+w/2+(zx-x-w/2)*u;by=y+h-1.5+(zy-y-h)*u;d=(1-u)*9;R(g,bx-d/2,by-1,d,(zy-y-h)/n+1.5,'#f2e8cc')}};
U.schluessel=function(g,x,y,k,r){var R=r||werk().R;function q(a,b,w,h,c){R(g,x+a*k,y+b*k,w*k,h*k,c)}q(-1,-1,9,9,O);q(7,1.5,14,5,O);q(14,5,3,5,O);q(18,5,3,6,O);q(0,0,7,7,'#e0b64c');q(2,2,3,3,O);q(0,0,7,1,'#fff0b0');q(7,2.5,13,2.5,'#e0b64c');q(7,2.5,13,.8,'#fff0b0');q(15,5,1.5,4,'#c8962e');q(19,5,1.5,5,'#c8962e')};

// ── Tür ── eigene Tür mit Rahmen über der Tür des Raums: x = Mitte, steht auf y = 109 (draußen 216). auf 0 zu … 1 weit offen, Blatt schwenkt zum Betrachter
U.tuerWo=function(o){return o.S.b?{x:o.S.P.weiter[0],y:109}:{x:113,y:216}};
U.rahmen=function(o,x,y,drin){return U.stueck(o,'rahmen',60,86,function(g,R,Z){var i,c='#6e4a2e';R(g,4,2,52,84,O);R(g,5,3,50,83,c);R(g,5,3,50,2,Z.shade(c,1.5));R(g,5,3,2,83,Z.shade(c,1.3));R(g,53,3,2,83,Z.shade(c,.65));for(i=0;i<9;i++)R(g,6+(i&1)*46,12+i*8,3,.5,Z.shade(c,.6));R(g,1,0,58,7,O);R(g,2,1,56,5,Z.shade(c,1.15));R(g,2,1,56,1,Z.shade(c,1.7));R(g,2,5,56,1,Z.shade(c,.6));
   R(g,10,9,40,77,O);for(i=0;i<76;i++)R(g,11,10+i,38,1,drin==='dunkel'?(i>62?'#1d1620':'#0d0a12'):i>60?['#8a5a2e','#7a4c26'][i>>2&1]:'#3a2216');
   if(drin!=='dunkel'){for(i=0;i<26;i++){R(g,30-i*.7,60-i*1.7,i*1.4,2,'rgba(255,190,96,.10)')}R(g,16,52,14,2,'#a47a46');R(g,17,54,2,12,'#5a3a20');R(g,27,54,2,12,'#5a3a20');R(g,21,45,3,7,'#efe4c4');R(g,21.5,41,2,4,'#ffd060');R(g,22,40,1,3,'#fff6c8');R(g,34,30,11,14,O);R(g,35,31,9,12,'#a8583c');R(g,37,33,5,7,'#e8c070')}
  },x,y+4)};
U.blattBild=function(o,name,x,y,male){return U.stueck(o,name,38,76,function(g,R,Z){var c='#8a5a34',i;R(g,0,0,38,76,O);for(i=0;i<5;i++){var f=Z.shade(c,[1,.92,1.06,.95,1.02][i]);R(g,1+i*7.2,1,6.8,74,f);R(g,1+i*7.2,1,.5,74,Z.shade(c,1.3));for(var k=0;k<7;k++)R(g,2.5+i*7.2+Z.hs(i,k,3)*3,4+k*10+Z.hs(k,i,5)*6,.5,3+Z.hs(i,k,9)*5,Z.shade(c,.72))}R(g,1,1,36,1,Z.shade(c,1.5));[12,58].forEach(function(b){R(g,1,b-1,36,8,O);R(g,1,b,36,6,'#5a5c66');R(g,1,b,36,1,'#9a9eac');for(var n=0;n<5;n++){R(g,4+n*7,b+2,2,2,'#c4c8d2');R(g,4.5+n*7,b+3.5,2,.5,'#2a2c34')}});if(male)male(g,R,Z)},x,y+4)};
U.tuerblatt=function(g,c,x,y,auf){var a=Math.max(0,Math.min(1,auf))*1.35,co=Math.cos(a),si=Math.sin(a),w=38,n=Math.max(2,Math.round(w*co)),i;g.imageSmoothingEnabled=false;for(i=0;i<n;i++){var u=i/n;g.drawImage(c,Math.min(c.width-1,u*c.width|0),0,Math.max(1,c.width/n),c.height,x-19+i,y-76-u*si*5,1.1,76+u*si*14)}if(si>.05){g.fillStyle='rgba(8,4,10,'+(.28*si)+')';g.beginPath();g.moveTo(x-19,y-76);g.lineTo(x-19+n,y-76-si*5);g.lineTo(x-19+n,y+si*9);g.lineTo(x-19,y);g.fill();g.fillStyle=O;g.fillRect(x-19+n,y-76-si*5,2.2*si,76+si*14);g.fillStyle='#a87446';g.fillRect(x-19+n,y-75-si*5,1.2*si,74+si*14)}};
// Lichtkeil aus dem Türspalt auf den Boden
U.keil=function(g,x,y,auf,fy,a){var b=38*(1-Math.cos(auf*1.35));if(b<1)return;g.save();g.globalCompositeOperation='lighter';for(var i=0;i<4;i+=2){g.fillStyle='rgba(255,172,72,'+(a||.09)*2+')';g.beginPath();g.moveTo(x+19-b,y);g.lineTo(x+19,y);g.lineTo(x+19+i*3+16,fy-i*6);g.lineTo(x+19-b*1.9-10-i*4,fy-i*6);g.fill()}g.restore()};
// Unter freiem Himmel (Hof, Garten) hängt das Dach tiefer: dort ist die Tür etwas kleiner, damit sie nie über der Traufe liegt
U.hof=function(o){return !!(o.S.b&&/^(hof|garten)$/.test(o.S.b.art))};
U.klein=function(g,o,t){if(U.hof(o)){g.translate(t.x,t.y);g.scale(.84,.84);g.translate(-t.x,-t.y)}};
// Trupp vor der Tür: der Mann, um den es geht, ganz vorn
U.anTuer=function(o,dx){var t=U.tuerWo(o),i=o.m.i,P=[],n=0;o.F.forEach(function(f,j){if(j===i)P[j]=[t.x+(dx==null?-36:dx),t.y+30,dx>0?1:0];else{n++;P[j]=[Math.max(24,t.x-46-n*26),t.y+36+(n&1)*12,0]}});return P};
U.nurM=function(o,p){var P=[];P[o.m.i]=p;return P};
U.beim=function(o,p,reihe){var P=[],n=0;o.F.forEach(function(f,j){if(j===o.m.i)P[j]=p;else{P[j]=reihe[n++]||null}});return P};
// ── Bett ── B(o, nr) = {x Mitte, y Fußlinie, top, kopf ±1, u(0 Kopfende … 61 Fußende) → x}
U.bett=function(o,nr){var P=o.S.P,b=o.bett(nr==null?o.ziel:nr)||P.betten[0],r=b.blick>0?1:-1,m=b.liege==='matte';return{x:b.x,y:b.y,r:r,top:b.y-(m?26:39),matte:m,u:function(u){return r>0?b.x-30+u:b.x+31-u}}};
U.bettzeug=function(g,c,B,dy){g.save();g.imageSmoothingEnabled=false;g.translate(B.r>0?B.x-30:B.x+31,B.top+(dy||0));g.scale(B.r,1);g.drawImage(c,0,0,c.width/2,c.height/2);g.restore()};
U.nahBett=function(o,z,dy){var B=U.bett(o);return{x:Math.round(B.x),y:Math.round(B.y-20+(dy||0)),z:z||2}};
U.haut=function(o,nr){var N=nu(o),k='haut'+nr;if(N[k])return N[k];var b=o.blatt({nr:nr});if(!b)return'#b98d62';try{var h=root.AT3INNEN.kopf(b).haut;return N[k]=h?'#'+((1<<24)|(h[0]<<16)|(h[1]<<8)|h[2]).toString(16).slice(1):'#b98d62'}catch(e){return N[k]='#b98d62'}};
// Zwei nackte Sohlen nebeneinander, die aus der Decke schauen (Teil eines Schläfers, wie der hängende Arm in innenraum.js): (x, y) = Mitte unten, zeh = der große Zeh der linken wackelt, ring = Goldring
U.sohlen=function(R,g,x,y,c,o){o=o||{};var Q=werk(),d=Q.shade(c,.74),l=Q.shade(c,1.2),r=Q.shade(c,.9);[-1,1].forEach(function(s){var a=x+s*4.6,w=s<0?(o.zeh||0):0,k;
  R(g,a-3.4,y-9.6,6.8,10,O);R(g,a-4,y-9.2,8,5,O);R(g,a-2.6,y-2,5.2,3,O);R(g,a-2.8,y-9,5.6,9,c);R(g,a-3.4,y-8.6,6.8,4,c);R(g,a-2,y-1.4,4,1.8,c);R(g,a-3,y-8.4,6,1.6,l);R(g,a-1.6,y-3,3.2,2.4,l);R(g,a-1,y-6,2,2.6,r);R(g,a+(s<0?1.8:-2.8),y-6,1,4,d);
  for(k=0;k<5;k++){var gr=k===0,tx=a+(s<0?1:-1)*(2.2-k*1.35)-(gr?1.2:.6),th=gr?3.4:2.4-k*.2,ty=y-9-th+k*.45-(gr?w:0);R(g,tx-.5,ty-.6,(gr?2.4:1.3)+1,th+1,O);R(g,tx,ty,gr?2.4:1.3,th,k&1?c:l);if(gr&&o.ring&&s<0)R(g,tx-.4,ty+1.6,3.2,1.2,'#ffe07a')}})};
// Platz an der Rückwand für etwas, das w breit ist: möglichst wenig Möbel davor, weg von den Türen
U.wand=function(o,w){var N=nu(o),k='wand'+w;if(N[k])return N[k];var P=o.S.P,T=root.AT3INNEN._teile(o.S.b),bx=1e9,b=260,x;for(x=40+w/2;x<=480-w/2;x+=5){if(Math.abs(x-P.weiter[0])<w/2+27||Math.abs(x-P.tuer[0])<w/2+27)continue;var s=Math.abs(x-250)*.05+(o.S.b.art==='hof'&&x>190&&x<315?90:0);T.forEach(function(t){if(t.fy>190)return;var l=Math.max(x-w/2,t.x),r=Math.min(x+w/2,t.x+t.w);if(r>l)s+=(r-l)*Math.max(4,109-t.fy+(+t.h||(t.d&&+t.d.h)||40))/40});if(s<bx){bx=s;b=x}}return N[k]=b};
// Auf die gemeinsame Naht (Kopf von nachthaus.js): wer im Bild steckt, fällt im Trupp weg, sobald er angekommen ist; wer keinen Platz bekommt, wartet an der Tür
U.bild=function(id,q){H.ereignisbild(id,{figuren:function(o){(q.ohne?q.ohne(o):[]).forEach(function(i){o.F.forEach(function(f){if(f.id===i&&!(f.p.length&&!(f.warte>0)))f.aus=1})});return q.teile?q.teile(o):[]},kamera:q.nah,male:q.vorn,leer:q.leer,statt:q.statt,tot:q.tot,
 trupp:q.platz&&function(o){var P=q.platz(o)||[],t=o.S.b?o.S.P.tuer[0]:152,W=[[58,200],[30,212],[4,202],[34,234],[6,232]];return o.F.map(function(f,i){return P[i]||(o.S.b?[t+W[i%5][0],W[i%5][1],0]:[152+i*27,238+(i&1)*11,1])})}})};
root.AT3UEBER=U;
})(typeof self!=='undefined'?self:globalThis);
