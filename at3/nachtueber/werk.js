// WAS DIE DATEI TUT: Bühne für die eigenen Bilder der Überraschungen im Haus (NA18, NACHTARBEIT_FAHRPLAN.md), self.AT3NACHTWERK. nachthaus.js lädt sie vor nachtueber/<gruppe>.js, wenn in dieser Nacht eine Überraschung kommt.
// · bild(id, {…}) meldet ein Bild bei AT3NACHTHAUS.ereignisbild an:
//     wo [x, y] gewünschte Mitte, am 'bett' (beim Bett von nr), 'tuer' (nächste Tür), 'haustuer' (draußen), rad freier Platz um die Mitte, zoom, blick [dx, dy] Kamera gegen die Mitte
//     held {kleid, posen:{Name:[Haltung …]}} der Mann, den es trifft · trupp [Name der Haltung …] für die anderen (MANN) · steht(q, c) → Plätze gegen die Mitte, der erste gehört dem Helden
//     leute(q) → [{key, nr | saat, kleid, posen}] weitere echte Figuren (nr = Bewohner, saat = Fremder ohne Namen) · hund(q) → {rasse, seed, posen}
//     szene(q, B) je Bild: B.held(Pose, Bild, dx, dy, di, o), B.mann(i, …), B.leute(key, …), B.ding(name, dx, dy, o), B.oben(fn(g)) ohne Raumlicht, B.licht(dx, dy, r, a, farbe), B.blase(dx, dy, w, h, fn), B.kopf(g, key, x, y, k)
// · dinge({name:[w, h, fn(g, R, Z)]}): Requisiten, Fuß unten Mitte, zwei Bildpunkte je Weltpunkt, einmal gemalt und einmal ins Licht des Raums gesetzt.
// Echte Figuren und Tiere kommen aus dem Kampfkern (nachtueber/figur.js), nichts Lebendes ist gemalt (Regel 22). Solange sie laden, stehen die gewöhnlichen Figuren da. Nach dem Bild wird alles freigegeben. Nichts im Spielstand.
(function(root){
'use strict';
var D=root.document,TAU=Math.PI*2,O='#1c120c',DING={},BAU={},Z=null;
function kl(x,a,b){return x<a?a:x>b?b:x}
function glatt(x){x=kl(x,0,1);return x*x*(3-2*x)}
function leinwand(w,h){var c=D.createElement('canvas');c.width=w;c.height=h;return c}
// Haltungen für die übrigen aus dem Trupp
var MANN={steh:[{},{k:[.05,1,.5]}],arme:[{m:[7,-44],o:[13,-41],v:1},{m:[7,-44.6],o:[13,-41.6],v:1,k:[.08,1,1]}],palme:[{m:[8,-68],o:[-9,-33],k:[.22,2,3],a:1},{m:[8,-67],o:[-9,-33],k:[.28,2,4],a:1}],
 psst:[{m:[12,-63],o:[-9,-33],l:3},{m:[12,-64],o:[-9,-33],l:4,k:[.05,1,0]}],achsel:[{m:[23,-54],o:[-20,-52],k:[-.08,0,0]},{m:[23,-59],o:[-20,-57],t:-1,k:[.12,1,2]}],
 ohren:[{m:[10,-70],o:[-9,-70],w:'weh',k:[.1,0,2]},{m:[10,-71],o:[-9,-71],w:'weh',k:[.18,0,3]}],duck:[{t:11,l:9,n:.08,m:[13,-61],o:[12,-40],v:1,r:[12,0,0],f:[-9,0,.3]},{t:12,l:10,n:.08,m:[13,-61],o:[12,-40],v:1,r:[12,0,0],f:[-9,0,.3],k:[.08,1,1]}],
 zeig:[{m:[29,-52],o:[-9,-33],l:3},{m:[31,-53],o:[-9,-33],l:4}],hoch:[{m:[18,-80],o:[-14,-78],t:-1},{m:[14,-74],o:[-10,-73],t:1.5}],tanz:[{m:[22,-66],o:[-18,-44],k:[.1,1,0],f:[-9,-4,.3]},{m:[16,-44],o:[-21,-66],k:[-.1,-1,1],r:[10,-4,-.2]}],
 dolch:[{m:[29,-46],o:[-9,-33],l:4,d:'dolch'},{m:[31,-44],o:[-9,-33],l:5,d:'dolch',dw:.12}]};

function dinge(L){for(var k in L)BAU[k]=L[k]}
function roh(n){if(DING[n])return DING[n];var b=BAU[n],w=b[0],h=b[1],c=leinwand(w*2,h*2),g=c.getContext('2d');g.scale(2,2);g.translate(w/2,h-4);g.lineJoin='round';
 b[2](g,{r:function(x,y,w,h,f){g.fillStyle=f;g.fillRect(x,y,w,h)},k:function(x,y,w,h,f){g.fillStyle=O;g.fillRect(x-1,y-1,w+2,h+2);g.fillStyle=f;g.fillRect(x,y,w,h);g.fillStyle=Z.shade(f,1.28);g.fillRect(x,y,w,Math.min(1.5,h/3));g.fillStyle=Z.shade(f,.76);g.fillRect(x,y+h-Math.min(1.5,h/3),w,Math.min(1.5,h/3))},
  p:function(Q,f,rand){g.beginPath();Q.forEach(function(q,i){g[i?'lineTo':'moveTo'](q[0],q[1])});g.closePath();g.fillStyle=f;g.fill();if(rand!==0){g.strokeStyle=O;g.lineWidth=1.4;g.stroke()}},
  o:function(x,y,a,b2,f,rand){g.beginPath();g.ellipse(x,y,a,b2,0,0,TAU);g.fillStyle=f;g.fill();if(rand!==0){g.strokeStyle=O;g.lineWidth=1.4;g.stroke()}},s:function(w2,t){g.fillStyle='rgba(6,4,12,.4)';g.beginPath();g.ellipse(0,(t||0),w2/2,3.4,0,0,TAU);g.fill()}},Z);return DING[n]={c:c,w:w,h:h}}
// Gedankenwolke, je Größe einmal gemalt
var WOLKE={};function wolke(w,h){var k=w+'/'+h,c=WOLKE[k];if(c)return c;c=WOLKE[k]=leinwand(Math.ceil(w*3.72),Math.ceil(h*3.72));var g=c.getContext('2d');g.scale(3,3);g.translate(w*.62,h*.62);[[1.6,O],[0,'#f2ead6']].forEach(function(p){g.fillStyle=p[1];[[0,0,w/2,h/2],[-w*.3,h*.16,w*.26,h*.38],[w*.3,h*.16,w*.26,h*.38],[-w*.22,-h*.24,w*.28,h*.32],[w*.24,-h*.22,w*.28,h*.32]].forEach(function(e){g.beginPath();g.ellipse(e[0],e[1],e[2]+p[0],e[3]+p[0],0,0,TAU);g.fill()})});return c}
function mal(c,f){var k=leinwand(c.width,c.height),g=k.getContext('2d');g.fillStyle=f;g.fillRect(0,0,k.width,k.height);g.globalCompositeOperation='multiply';g.drawImage(c,0,0);g.globalCompositeOperation='destination-in';g.drawImage(c,0,0);return k}
// Licht des Raums, aber nicht ganz so dunkel: worum es geht, muss man sofort sehen
function licht(q,c,x,y){var k=q.S.b?root.AT3INNEN.toene(q.S.b,c,kl(x,12,508),kl(y,112,344)):mal(c,'#b9c0e8'),g=k.getContext('2d');g.globalCompositeOperation='source-atop';g.globalAlpha=.42;g.drawImage(c,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';return k}
var GLUT={};function glut(f){if(!GLUT[f]){var n=parseInt(f.slice(1),16);GLUT[f]=root.AT3NACHTBILD.schein(48,[n>>16,n>>8&255,n&255])}return GLUT[f]}

// ── Mitte: freier Boden, möglichst nah am Wunsch. S.hi = Hindernisse in Weltpunkten (nachthaus.js) ──
function platz(q,wx,wy,rad){if(!q.S.b)return[wx,wy];q.frei(300,230,6);var H=q.S.hi||[],T=q.S.P.tuer,r,x,y,b=null,bd;for(r=rad;r>=8&&!b;r-=6){bd=1e9;for(y=178;y<=300;y+=5)for(x=52+r*.6;x<=468-r*.6;x+=6){var d=Math.hypot(x-wx,(y-wy)*1.3);if(d>=bd||H.some(function(h){return Math.hypot(h[0]-x,(h[1]-y)*1.25)<h[2]+r}))continue;bd=d;b=[x,y]}}return b||[wx,wy]}
function mitte(q,d){if(q.c)return q.c;var P=q.S.P,b,i,c;if(!q.S.b)c=d.am==='haustuer'?[113,240]:[250,252];
 else if(d.am==='tuer'){c=platz(q,P.weiter[0]-(P.weiter[0]>260?34:-34),190,d.rad||20)}
 else if(d.am==='bett'){i=q.nr!=null?q.platz(q.nr):-1;if(i<0&&q.nr==null)i=Math.max(0,q.platz(q.haus.nr));if(i<0)i=0;b=P.betten[i];q.bett=b;q.bi=i;var s=b.x>330?-1:b.x<140?1:b.blick>0?1:-1;q.seite=s;c=platz(q,b.x+s*52,b.liege==='matte'?b.y-18:b.y+34,d.rad||20)}
 else c=platz(q,(d.wo||[272,236])[0],(d.wo||[272,236])[1],d.rad||40);
 q.c=c;q.zu=c[0]>260?-1:1;return c}
function index(q){for(var i=0;i<q.F.length;i++)if(q.F[i].id===q.wer)return i;return 0}
function alle(d,q){var c=mitte(q,d),n=q.leute.length,h=0,i,L,A=[],r;q.leute.forEach(function(m,j){if(m.id===q.wer)h=j});q.hi_=h;L=d.steht?d.steht(q,c):[[0,0,0],[-58,4,0],[62,8,1],[-84,20,0],[88,24,1]];
 L=L.map(function(p,i){var x=c[0]+p[0],y=c[1]+p[1],H=q.S.b&&q.S.hi||[];if(i&&q.S.b){r=platz(q,x,y,9);if(Math.hypot(r[0]-x,r[1]-y)<46&&!A.some(function(a){return Math.hypot(a[0]-r[0],a[1]-r[1])<20})){x=r[0];y=r[1]}}A.push([x,y]);return[kl(x,24,496),kl(y,q.S.b?124:224,318),p[2]!=null?p[2]:x>c[0]?1:0]});
 var aus=[],j=1;for(i=0;i<n;i++)aus.push(i===h?L[0]:L[j++]||[c[0]-100,c[1]+20,0]);q.pl=aus;return aus}

function laden(d,q){q.fig={};q.weg=0;var gs=[],W=[],h=index(q),namen=d.trupp||['steh','arme'],Q=[];
 function dazu(key,g,kleid,posen){var L=[],ix={};for(var n in posen){ix[n]=[L.length,posen[n].length];L=L.concat(posen[n])}gs.push({id:key,g:g,kleid:kleid||{},posen:L});W.push([key,ix])}
 function schub(){var G2=gs.splice(0,3),W2=W.splice(0,3);if(!G2.length||q.weg)return Promise.resolve();return q.kern('nachtbild',{gs:G2}).then(function(r){r.bilder.forEach(function(b,i){if(!b)return;if(q.weg){b.bild.close&&b.bild.close();return}b.ix=W2[i][1];q.fig[W2[i][0]]=b});return schub()})}
 var mp={};namen.forEach(function(n){mp[n]=MANN[n]||d.mann&&d.mann[n]});if(d.mann)for(var k in d.mann)mp[k]=d.mann[k];
 var ld=d.leute?d.leute(q):[];
 // zuerst der, um den es geht
 if(d.held)dazu('held',q.leute[h].g,d.held.kleid,Object.assign({_kopf:[{k:[0,0,0]}]},d.held.posen));else dazu('held',q.leute[h].g,{},mp);
 Promise.all(ld.map(function(e){return(e.nr!=null?q.figur(e.nr):e.nr===null?Promise.resolve(null):fremd(e.saat)).then(function(g){return g||fremd(77)}).catch(function(){return null}).then(function(g){if(g)dazu(e.key,g,e.kleid,e.posen)})})).then(function(){
  q.leute.forEach(function(m,i){if(i!==h)dazu('m'+i,m.g,{},mp)});return schub()}).then(function(){if(d.hund&&!q.weg)return q.kern('nachtbild',{gs:[],hund:d.hund(q)}).then(function(r){var b=r.bilder[0];if(b&&q.weg)b.bild.close&&b.bild.close();else if(b)q.fig.hund=b})}).catch(function(e){console.warn('NA18 Figuren:',e)}).then(function(){q.fertigLaden=1})}
function fremd(s){var K=root.AT3Kampf;return K.wuerfle({seed:s,n:1},'','7ac59166').then(function(r){var L=r.kandidaten||r.leute||r;return JSON.parse(JSON.stringify(L[0].g||L[0]))})}
function frei(q){q.weg=1;for(var k in q.fig||{}){var b=q.fig[k];if(b.bild.close)b.bild.close();if(b.t)b.t.width=0}for(k in q.dg||{})q.dg[k].width=0;q.fig={};q.dg={}}

function zeile(q,B,key,b,i,x,y,di,o){o=o||{};var kz=q.S.b?q.S.b.kerze:1;if(!b.t||b.kz!==kz){if(b.t)b.t.width=0;b.t=licht(q,b.bild,x,y);b.kz=kz}
 B.L.push({x:x,fy:y+(o.vor||0),w:b.cw*b.k+(o.dreh?40:0),h:b.ch*b.k+(o.hoch||0),male:function(g){g.save();g.imageSmoothingEnabled=false;if(!o.ohneSchatten){g.fillStyle='rgba(6,4,12,.36)';g.beginPath();g.ellipse(x,y,12,3.2,0,0,TAU);g.fill()}
  g.translate(Math.round(x*2)/2,Math.round((y-(o.hoch||0))*2)/2);if(o.dreh)g.rotate(o.dreh);if(di)g.scale(-1,1);if(o.schnitt){g.beginPath();g.rect(o.schnitt[0],o.schnitt[1],o.schnitt[2],o.schnitt[3]);g.clip()}if(o.al!=null)g.globalAlpha=o.al;g.drawImage(b.t,i*b.cw,0,b.cw,b.ch,-b.ax*b.k,-b.ay*b.k,b.cw*b.k,b.ch*b.k);g.restore()}})}
function bauer(d,q){var c=q.c,B={L:[],U:[],q:q,c:c,t:q.t,u:q.u,h:q.hi_,n:q.leute.length,s:q.seite||1};
 function pose(b,name,i){var e=b.ix[name]||b.ix[Object.keys(b.ix)[0]];return e[0]+((Math.floor(i||0)%e[1])+e[1])%e[1]}
 // Mann aus dem Trupp: solange er noch zu seinem Platz geht oder sein Bild lädt, malt ihn nachthaus.js wie immer
 function vomTrupp(i,key,name,b2,dx,dy,di,o){var f=q.F[i],b=q.fig[key];if(!f||!b||f.weg||f.p.length||f.warte>0){if(f&&b&&o&&o.immer)f.aus=1;else return null}f.aus=1;var x=dx==null?f.x:c[0]+dx,y=dy==null?f.y:c[1]+dy;zeile(q,B,key,b,pose(b,name,b2),x,y,di==null?f.di:di,o);return wo(b,pose(b,name,b2),x,y,di==null?f.di:di,o)}
 function wo(b,i,x,y,di,o){var p=b.punkte&&b.punkte[i],s=di?-1:1,h=o&&o.hoch||0;function w(q){return[x+s*q[0],y+q[1]-h]}return p?{m:w(p.m),o:w(p.o),k:w(p.k),b:w(p.b),x:x,y:y}:{x:x,y:y}}
 B.held=function(name,i,dx,dy,di,o){return vomTrupp(q.hi_,'held',name,i,dx,dy,di,o)};
 // j = 1 … die anderen in der Reihe der Plätze
 B.mann=function(j,name,i,dx,dy,di,o){for(var k=0,n=0;k<q.F.length;k++){if(k===q.hi_)continue;if(++n===j)return vomTrupp(k,'m'+k,name,i,dx,dy,di,o)}return null};
 B.andere=function(f){for(var j=1;j<q.F.length;j++)f(j)};
 B.leute=function(key,name,i,dx,dy,di,o){var b=q.fig[key];if(!b)return null;var k=pose(b,name,i),x=c[0]+dx,y=c[1]+dy;zeile(q,B,key,b,k,x,y,di,o);return wo(b,k,x,y,di,o)};
 B.hund=function(i,dx,dy,di,o){var b=q.fig.hund;if(b)zeile(q,B,'hund',b,((i|0)%b.n+b.n)%b.n,c[0]+dx,c[1]+dy,di,Object.assign({ohneSchatten:1},o))};
 B.ding=function(name,dx,dy,o){o=o||{};var r=roh(name),k=name+(o.nr||''),x=c[0]+dx,y=c[1]+dy,t;q.dg=q.dg||{};if(o.hell)t=r.c;else t=q.dg[k]||(q.dg[k]=licht(q,r.c,x,y));
  B.L.push({x:x,fy:y+(o.vor||0),w:r.w,h:r.h+(o.hoch||0),male:function(g){g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(x*2)/2,Math.round((y-(o.hoch||0))*2)/2);if(o.dreh){g.translate(0,-(o.um||0));g.rotate(o.dreh);g.translate(0,o.um||0)}if(o.sp)g.scale(-1,1);if(o.k)g.scale(o.k,o.k);g.drawImage(t,-r.w/2,4-r.h,r.w,r.h);g.restore()}});return[x,y]};
 B.teil=function(x,fy,w,h,f){B.L.push({x:x,fy:fy,w:w,h:h,male:f})};
 B.oben=function(f){B.U.push(f)};
 B.licht=function(dx,dy,r,a,f){B.U.push(function(g){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=kl(a,0,1);g.drawImage(glut(f||'#ffb04a'),c[0]+dx-r,c[1]+dy-r,r*2,r*2);g.restore()})};
 // Gedankenblase: hell, mit Kügelchen zum Kopf (zx, zy)
 B.blase=function(x,y,w,h,f,ziel){x=kl(x,w/2+6,514-w/2);y=Math.max(y,h/2+6);B.U.push(function(g){g.save();if(ziel)[.35,.66,.9].forEach(function(u,i){var a=x+(ziel[0]-x)*u,b=y+h*.4+(ziel[1]-y-h*.4)*u;[[1.6,O],[0,'#f2ead6']].forEach(function(e){g.fillStyle=e[1];g.beginPath();g.arc(a,b,3.6-i*.9+e[0],0,TAU);g.fill()})});var c=wolke(w,h);g.drawImage(c,x-w*.62,y-h*.62,w*1.24,h*1.24);g.translate(x,y);f(g);g.restore()})};
 // Kopf einer geladenen Figur, k-fach, Mitte (x, y)
 B.kopf=function(g,key,x,y,k,sp,name){var b=q.fig[key];if(!b||!b.punkte)return;var i0=(b.ix[name||'_kopf']||[0])[0],p=b.punkte[i0].k,w=26,sx=(b.ax*b.k+p[0]-w/2)/b.k,sy=(b.ay*b.k+p[1]-w/2-1)/b.k;g.save();g.translate(x,y);g.scale(sp?-k:k,k);g.beginPath();g.rect(-w/2,-w/2,w,w-5);g.clip();g.imageSmoothingEnabled=false;g.drawImage(b.bild,i0*b.cw+Math.max(0,sx),sy,w/b.k,w/b.k,-w/2,-w/2,w,w);g.restore()};
 return B}
function bild(id,d){function vor(q){if(!q.fig){q.dg={};alle(d,q);laden(d,q)}return q}
 root.AT3NACHTHAUS.ereignisbild(id,{worte:34,leer:d.raus?function(q){return q.nr==null?[]:[q.nr]}:null,trupp:function(q){vor(q);return alle(d,q).map(function(p){return p.slice()})},
  kamera:function(q){if(!q.c)return null;var b=d.blick||[0,-26];return{x:q.c[0]+(d.am==='bett'?-(q.seite||1)*20:0)+b[0]*(d.am==='bett'?q.seite||1:1),y:q.c[1]+b[1]-(d.am==='bett'?q.bett&&q.bett.liege==='matte'?12:24:0),z:q.S.b?(d.zoom||1.7)*1.24:d.zoomDraussen||d.zoom||1.5}},
  figuren:function(q){vor(q);var B=bauer(d,q);d.szene(q,B);q.U=B.U;return B.L},male:function(g,q){(q.U||[]).forEach(function(f){g.save();f(g);g.restore()})},ende:frei})}

// ── Kleine Zeichen, immer obenauf ──
var SCHR={},ZEI={
 herz:function(g,x,y,k,f){g.fillStyle=O;g.beginPath();g.arc(x-2.6*k,y,3.7*k,0,TAU);g.arc(x+2.6*k,y,3.7*k,0,TAU);g.fill();g.beginPath();g.moveTo(x-6.4*k,y+1*k);g.lineTo(x,y+8.4*k);g.lineTo(x+6.4*k,y+1*k);g.fill();g.fillStyle=f||'#e2465c';g.beginPath();g.arc(x-2.4*k,y,2.6*k,0,TAU);g.arc(x+2.4*k,y,2.6*k,0,TAU);g.fill();g.beginPath();g.moveTo(x-4.8*k,y+1*k);g.lineTo(x,y+6.4*k);g.lineTo(x+4.8*k,y+1*k);g.fill();g.fillStyle='#ffb8c0';g.fillRect(x-3.6*k,y-1.4*k,1.4*k,1.4*k)},
 note:function(g,x,y,k,f){g.fillStyle=O;g.beginPath();g.ellipse(x,y,4*k,3.2*k,-.3,0,TAU);g.fill();g.fillRect(x+1.6*k,y-12*k,3*k,12*k);g.fillRect(x+1.6*k,y-12.6*k,8*k,4.6*k);g.fillStyle=f;g.beginPath();g.ellipse(x,y,2.9*k,2.1*k,-.3,0,TAU);g.fill();g.fillRect(x+2.4*k,y-11.6*k,1.5*k,11*k);g.fillRect(x+2.4*k,y-11.6*k,6.2*k,2.6*k)},
 stern:function(g,x,y,r,f,w){g.save();g.translate(x,y);g.rotate(w||0);[[r+1,O],[r-.4,f||'#ffe07a']].forEach(function(e){g.fillStyle=e[1];g.beginPath();for(var i=0;i<8;i++){var a=i*Math.PI/4,q=i&1?e[0]*.36:e[0];g[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}g.closePath();g.fill()});g.restore()},
 blitz:function(g,x,y,k,f){[[1.7,O],[0,f||'#ff5a3c']].forEach(function(e){g.beginPath();[[2,-10],[-5,1],[-1,1],[-3,10],[5,-2],[1,-2],[4,-10]].forEach(function(q,i){g[i?'lineTo':'moveTo'](x+q[0]*k,y+q[1]*k)});g.closePath();g.fillStyle=e[1];g.fill();if(e[0]){g.strokeStyle=O;g.lineWidth=e[0]*1.6;g.stroke()}})},
 schrift:function(g,s,x,y,px,f){f=f||'#ffe07a';var k=s+f,c=SCHR[k];if(!c){c=SCHR[k]=leinwand(28*s.length+16,72);var q=c.getContext('2d');q.scale(2,2);[[-1,0],[1,0],[0,-1],[0,1],[1,1],[-1,1]].forEach(function(d){Z.text(q,s,c.width/4+d[0],18+d[1],32,'#14101a')});Z.text(q,s,c.width/4,18,32,f)}var m=px/64;g.drawImage(c,x-c.width*m/2,y-36*m,c.width*m,72*m)},      // je Zeichen einmal gemalt
 muenze:function(g,x,y,r){g.fillStyle=O;g.beginPath();g.arc(x,y,r+1,0,TAU);g.fill();g.fillStyle='#e8b83c';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.fillStyle='#fff0a8';g.fillRect(x-r*.3,y-r*.6,r*.5,r*1.2)},
 welle:function(g,x,y,r,a,f){g.globalAlpha=a;g.strokeStyle=f||'#ffe07a';g.lineWidth=1.8;g.beginPath();g.arc(x,y,r,-.8,.8);g.stroke();g.beginPath();g.arc(x,y,r,Math.PI-.8,Math.PI+.8);g.stroke();g.globalAlpha=1},
 tropfen:function(g,x,y,k){[[1,O],[0,'#9fd6f4']].forEach(function(e){g.fillStyle=e[1];g.beginPath();g.moveTo(x,y-5*k-e[0]);g.lineTo(x+3*k+e[0],y+k);g.arc(x,y+k,3*k+e[0],0,Math.PI);g.closePath();g.fill()})},
 kreuz:function(g,x,y,r,f){g.lineCap='round';[[4.6,O],[2.6,f||'#d8342c']].forEach(function(e){g.strokeStyle=e[1];g.lineWidth=e[0];g.beginPath();g.moveTo(x-r,y-r);g.lineTo(x+r,y+r);g.moveTo(x+r,y-r);g.lineTo(x-r,y+r);g.stroke()})},
 dolch:function(g,x,y,k,w){g.save();g.translate(x,y);g.rotate(w||0);g.scale(k,k);[[1.4,O],[0,null]].forEach(function(e){var a=e[0];g.fillStyle=e[1]||'#6d4a2c';g.fillRect(-12-a,-1.6-a,7+2*a,3.2+2*a);g.fillStyle=e[1]||'#d9b45a';g.fillRect(-5-a,-4-a,2.4+2*a,8+2*a);g.fillStyle=e[1]||'#dfe6ea';g.beginPath();g.moveTo(-2.6-a,-2.4-a);g.lineTo(9,-1.8-a);g.lineTo(13+a*1.6,0);g.lineTo(9,1.8+a);g.lineTo(-2.6-a,2.4+a);g.fill()});g.restore()}};
root.AT3NACHTWERK={bild:bild,dinge:dinge,Z:ZEI,glatt:glatt,kl:kl,leinwand:leinwand,TAU:TAU,O:O,MANN:MANN,_dinge:BAU,_roh:roh};
Object.defineProperty(root.AT3NACHTWERK,'werk',{get:function(){return Z||(Z=root.AT3INNEN.werk)}});
root.AT3NACHTWERK.start=function(){if(!Z)Z=root.AT3INNEN.werk};
var r0=roh;roh=function(n){if(!Z)Z=root.AT3INNEN.werk;return r0(n)};
var b0=bild;root.AT3NACHTWERK.bild=function(id,d){var s=d.szene;d.szene=function(q,B){if(!Z)Z=root.AT3INNEN.werk;return s(q,B)};b0(id,d)};
})(typeof self!=='undefined'?self:globalThis);
