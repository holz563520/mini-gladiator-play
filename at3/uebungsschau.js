// WAS DIE DATEI TUT: Übungskampf der Tiere groß ansehen (TIERTRAINING_FAHRPLAN.md, Schritt BT6): self.AT3UEBUNGSSCHAU. Läuft nur im Kampffenster (kampffenster.js, Modus „tieruebung“); den Knopf dazu macht ludus/unten/zuschauen.js.
// · Es ist der gezählte Kampf: derselbe Auftrag, gerechnet von tieruebung.js (lauf) Schritt für Schritt mit eigenem Zufall. Die Spielschleife von 1.0 gibt nur den Takt, zeichnet und macht Geräusche.
//   Was es nur im Fenster gibt (Klang, Stimme, Blutspritzer), würfelt mit gewöhnlichem Zufall, und die Zusatzdateien des Fensters schweigen im Rechenschritt: So kommt genau das Ergebnis des Kampfkerns heraus.
// · Auftrag {id, modus:'tieruebung', wieder:{tag} (jederzeit zu verlassen, wird nie aufgezeichnet), uebung: Auftrag für tieruebung.js, namen:[a, b], soll: gebuchtes Ergebnis | null}. Zurück geht nur {auftrag, schau:1, erg, gleich}; gebucht wird hier nichts.
// · Bild: Sandgrube „The Nursery“ (einmal gemalt), Placida am hinteren Rand (Bildstreifen placida.png aus BT4), am Ende geht sie mit dem Löffel dazwischen. Kamera folgt den Tieren.
// · Keine Todes- und Abreißbilder: Nahaufnahmen und Kinobilder sind aus, und im Übungskampf stirbt und verliert niemand etwas (tieruebung.js). Kein Publikum, kein Moderator.
// Kosten: nichts, bis jemand zusieht; dann eine Kulisse (rund 1,2 MB) und je Bild eine Figur mehr. Texte sprache/uebungsschau-en.json. Notausschalter ?bt6=0, ?bt=0 (kein Knopf).
(function(G){
'use strict';
function pk7(u){var F=self.AT3FELDFIGUR;return F?F.pfad(u):u}/* PK7a (feldfigur.js): neue Köpfe und Körper */
var D=G.document,A={VERSION:1},TX,PJ,PB,X=null;
var S=52/81,B=668,H=722,OBEN=110,FELD=720*52/81,CX=334,CY=257,RX=315,RY=183,HOCH=44,VORN=19;      // Kulisse in Weltpunkten wie die Sandgrube, S = Weltpunkte je Bildpunkt des Kampfs; der Ring umschließt das ganze Kampffeld, OBEN = Rand über dem Feld (am Handy ist das Bild höher als das Feld)
var ANFANG=1.6,TEMPO=105,O='#1a110b',HOLZ=['#7a5a34','#5e4426','#3a2616','#94703f'],EISEN=['#3a3a3e','#6a6b71','#a3a5ac'],SAND=['#a08a5e','#97815a','#aa9468','#8e7952'],STROH=['#a08c52','#8a7a4a','#b59f60','#6f6138'];
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(a,k){return o[k]!=null?o[k]:a})}
function hs(x,y,s){var a=Math.imul(x|0,0x27d4eb2d)^Math.imul(y|0,0x165667b1)^Math.imul((s|0)+1,0x9e3779b9);a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return(a>>>0)/4294967296}
function satz(k,seed){var L=TX[k];return L[(seed>>>0)%L.length]}
function reihe(L,f){return L.reduce(function(p,n){return p.then(function(){return f(n)})},Promise.resolve())}

// ══════ Kulisse ══════ Formen und Farben wie ludus/unten/tiergrube.js, nur größer und mit flacheren Seiten
function s0(x){var u=(x-CX)/RX;return Math.pow(Math.max(0,1-u*u*u*u),.25)}
function yh(x){return Math.round(CY-RY*s0(x))}
function yv(x){return Math.round(CY+RY*s0(x))}
function kulisse(){var c=D.createElement('canvas');c.width=B;c.height=H;var g=c.getContext('2d'),x,y,i,j,b,n,z;g.translate(0,OBEN);function R(x,y,w,h,f){g.fillStyle=f;g.fillRect(x,y,w,h)}
 // Kellerwand und Platten draußen
 R(0,-OBEN,B,H,'#2c2520');for(y=-120,i=0;y<60;y+=12,i++)for(x=-(i&1)*10;x<B;x+=20){R(x+1,y+1,18,10,['#4a4037','#51463c','#443a32','#4d4238'][hs(i,x,1)*4|0]);R(x+1,y+1,18,1,'rgba(255,235,200,.07)')}
 for(y=60,i=0;y<H-OBEN;y+=14,i++)for(x=-(i&1)*14;x<B;x+=28){R(x+1,y+1,26,12,['#5a4f43','#544a3f','#60554a'][hs(i,x,2)*3|0]);R(x+1,y+1,26,1,'rgba(255,235,200,.06)')}
 // Sand
 for(x=CX-RX;x<CX+RX;x++){var o=yh(x),u=yv(x);for(y=o;y<u;y+=2)R(x,y,1,2,SAND[(y>>1)&1])}
 for(i=0;i<9000;i++){x=CX-RX+hs(i,1,3)*2*RX|0;y=CY-RY+hs(i,2,3)*2*RY|0;if(y>yh(x)&&y<yv(x)-1)R(x,y,1+(hs(i,3,3)*3|0),1,SAND[2+(hs(i,4,3)*2|0)])}
 for(i=0;i<110;i++){x=CX+(hs(i,1,4)-.5)*RX*1.5|0;y=CY+(hs(i,2,4)-.5)*RY*1.5|0;n=5+(hs(i,3,4)*8|0);R(x-n,y,2*n,2,'rgba(70,50,26,.26)');R(x-n+2,y+2,2*n-3,1,'rgba(222,204,156,.3)')}      // Scharrspuren
 for(i=0;i<9;i++){var f=.45+i*.055;for(j=0;j<420;j++){if(hs(j>>3,i>>1,5)<.4)continue;var a=j/420*6.283,ca=Math.cos(a),sa=Math.sin(a),q=f/Math.pow(ca*ca*ca*ca+sa*sa*sa*sa,.25);R(Math.round(CX+ca*q*RX),Math.round(CY+sa*q*RY),3,1,i%3===2?'rgba(214,194,146,.32)':'rgba(70,50,26,.2)')}}      // Harke
 [[250,290,11],[420,226,7],[470,330,6]].forEach(function(p,k){for(var d=-p[2];d<=p[2];d+=2){var w=Math.round(p[2]*1.9*Math.sqrt(1-d*d/(p[2]*p[2]))+hs(d,k,6)*4);if(w>0)R(p[0]-w,Math.round(p[1]+d*.5),2*w,2,'rgba(110,40,26,.3)')}});      // alte Flecken
 [[300,350],[512,206],[180,240],[396,300]].forEach(function(p){R(p[0],p[1]+2,4,1,'rgba(40,24,10,.4)');R(p[0],p[1],3,2,'#e9e0c6');R(p[0]+1,p[1]+1,1,1,'#b9ac8c')});      // Zähne
 // hintere Wand mit Schatten und Kratzern
 function nr(x){return Math.floor((Math.acos(Math.max(-1,Math.min(1,(x-CX)/RX)))*150+x)/10)}
 for(x=CX-RX;x<CX+RX;x++){b=yh(x);for(i=0;i<6;i++)if(b+i*3<yv(x))R(x,b+i*3,1,3,'rgba(30,18,8,'+(.34-i*.055)+')');n=nr(x);z=hs(n,1,7);var ob=Math.round(hs(n,2,7)*5),t=b-HOCH+ob;R(x,t-3,1,HOCH-ob+4,O);if(nr(x-1)!==n)continue;
  R(x,t,1,HOCH-ob,['#6d4f2e','#765634','#644828','#7d5d39'][z*4|0]);R(x,t-2,1,2,z<.5?'#a98452':'#9a7648');if(hs(x,n,8)>.8)R(x,t+4+(hs(x,3,8)*18|0),1,9,'rgba(30,16,6,.32)');R(x,b-7,1,7,'rgba(24,14,6,.32)');[14,32].forEach(function(q){R(x,b-q,1,4,EISEN[0]);R(x,b-q,1,1,EISEN[1])})}
 for(i=0;i<52;i++){var kx=CX-RX+30+hs(i,1,9)*(2*RX-70),ko=5+hs(i,2,9)*18,kl=9+hs(i,3,9)*17,ks=hs(i,4,9)<.5?-1:1;for(j=0;j<3+(i&1);j++)for(n=0;n<kl;n++){x=Math.round(kx+j*4+ks*n*.42);y=yh(x)-HOCH+Math.round(ko+n+j%2);if(y>yh(x)-4)continue;R(x,y,1,1,'#c49d64');R(x+1,y,1,1,'rgba(24,12,4,.55)')}}
 // Seiten: die Wand läuft auf den Betrachter zu und wird dabei niedriger, von hinten nach vorn gemalt
 for(y=CY-Math.round(RY*.9);y<=CY+Math.round(RY*.93);y++){var sy=(y-CY)/RY,ex=Math.round(RX*Math.pow(1-sy*sy*sy*sy,.25)),wh=Math.round(HOCH+(VORN-HOCH)*Math.max(0,Math.min(1,(sy+.9)/1.8)));z=hs(y>>3,1,11);[-1,1].forEach(function(v){var q=CX+v*ex-(v<0?6:2);R(q-1,y-wh,10,wh+1,HOLZ[2]);R(q,y-wh,8,wh,['#6d4f2e','#765634','#644828'][z*3|0]);R(q,y-wh,8,1,y%8===0?HOLZ[2]:z<.5?'#a98452':'#9a7648')})}
 // zwei Wartegitter und das Schild
 [150,518].forEach(function(m,k){var x0=m-46,x1=m+46;for(x=x0;x<x1;x++){b=yh(x);R(x,b-HOCH-6,1,HOCH+6,'#0d0907');R(x,b-9,1,9,STROH[(x*7)&3]);[4,24,44].forEach(function(q){R(x,b-q,1,3,EISEN[0]);R(x,b-q,1,1,EISEN[1])})}
  for(x=x0+7;x<x1-4;x+=8){b=yh(x);R(x-1,b-HOCH-6,3,HOCH+7,O);R(x,b-HOCH-6,1,HOCH+6,EISEN[2])}
  for(x=x0-4;x<x1+4;x++){b=yh(x)-HOCH-7;R(x,b-9,1,11,O);R(x,b-8,1,8,HOLZ[1]);R(x,b-8,1,2,HOLZ[3])}[x0,x1].forEach(function(p){b=yh(p);R(p-5,b-HOCH-18,10,HOCH+20,O);R(p-4,b-HOCH-17,8,HOCH+18,HOLZ[1]);R(p-4,b-HOCH-17,2,HOCH+18,HOLZ[0]);R(p-4,b-12,8,2,EISEN[1])})});
 g.font='10px "AT3 Text",monospace';var w=Math.ceil(g.measureText(TX.titel).width)+18;y=yh(CX)-HOCH-17;R(CX-(w>>1),y,w,17,O);R(CX-(w>>1)+1,y+1,w-2,15,'#cbb583');R(CX-(w>>1)+1,y+1,w-2,1,'#efe0b4');
 // vordere Wand
 for(x=CX-RX;x<CX+RX;x++){b=yv(x);n=nr(x)+500;z=hs(n,1,10);var o2=Math.round(hs(n,2,10)*4),t2=b-VORN+o2;R(x,t2-5,1,VORN-o2+6,O);R(x,b+1,1,3,'rgba(0,0,0,.35)');R(x,t2-4,1,4,z<.5?'#a98452':'#9a7648');R(x,t2-4,1,1,'#c39d66');if(nr(x-1)+500===n)R(x,t2,1,VORN-o2,['#5d4326','#664a2b','#543c21'][z*3|0]);R(x,b-9,1,3,EISEN[0]);R(x,b-9,1,1,EISEN[1])}
 return c}

// ══════ Rechnen: der gezählte Kampf ══════
// Während des Rechenschritts wie im Kampfkern: kein Schauplatz, keine Zusatzdateien von 1.0, und was dort fehlt (Klang, Stimme, Spritzer), nimmt gewöhnlichen Zufall
var EXTRA=['gait','blockContact','hitContact'],mr0=null;
function neutral(o,k){var alt=o&&o[k];if(typeof alt!=='function'||alt.bt6)return;o[k]=function(){if(!mr0)return alt.apply(this,arguments);var z=Math.random,s=G.MG.s,r=s.rng;Math.random=mr0;try{return alt.apply(this,arguments)}catch(e){/* ein Tonfehler darf den Kampf nicht verändern */}finally{Math.random=z;s.rng=r}};o[k].bt6=1}
function leise(M){['sound','voice','speakLine','crowdShout','scream'].forEach(function(k){neutral(M,k)});[M.audioEngine,M.injuryShots,M.kinoCam,M.fallFx,M.deathFx,G.TIER_SHOTS].forEach(function(o){if(o)Object.keys(o).forEach(function(k){neutral(o,k)})});
 [G.DOG,G.BAER,G.KATZE,G.STIER].forEach(function(W){[W,W&&W.K].forEach(function(o){if(o)['playSound','shotNote','playFor'].concat(o===(G.KATZE&&G.KATZE.K)?[]:['sound']).forEach(function(k){neutral(o,k)})});if(W&&W.audio)Object.keys(W.audio).forEach(function(k){neutral(W.audio,k)})})}
function rechnung(M,L){var St=M.s,innen=M.fixedStep,drin=false;leise(M);
 M.fixedStep=function(){if(!X||St.battle!==L.b||drin)return innen.apply(this,arguments);var b=L.b;if(b.paused||X.fertig||X.uhr<ANFANG)return;
  var mb=M.missionBackdrop,kz=G.KATZE&&G.KATZE.K,bs=kz&&kz.bodenStep,w=[M.reachAI].concat(EXTRA.map(function(k){return M[k]&&M[k].active}));drin=true;b.obstacles=[];M.missionBackdrop=undefined;M.reachAI=undefined;if(kz)kz.bodenStep=undefined;EXTRA.forEach(function(k){if(M[k])M[k].active=false});mr0=Math.random;
  try{if(L.schritt(1))X.fertig=true}finally{mr0=null;drin=false;M.missionBackdrop=mb;M.reachAI=w[0];if(kz)kz.bodenStep=bs;EXTRA.forEach(function(k,i){if(M[k])M[k].active=w[i+1]})}
  if(X.fertig)schluss()}}

// ══════ Placida ══════ x, y = Fußpunkt in Bildpunkten des Kampfs
var RUHE=[0,1,0,1,0,2,2,2,0,1,3,0,1,0,1,3];
function tiere(){var u=X.L.b.uebung;return[u.a,u.b]}
function halb(t){return t.hahn?16:t.dog?40:t.katze?52:66}
function placida(dt){var P=X.pl,T=tiere(),mx=(T[0].x+T[1].x)/2,my=(T[0].y+T[1].y)/2,zx,zy,v=TEMPO;
 if(X.fertig){var l=T[0].x<=T[1].x?0:1,s=X.erg.sieger>=0?X.erg.sieger:l,dran=X.nach<2?s:1-s,r=T[dran].x>=mx;zx=mx-(r?1:-1)*8;zy=my-(X.gross?34:12);v=Math.max(230,X.weg/1.1);X.nach+=X.da?dt:0;P.dran=r}
 else{zx=Math.max(230,Math.min(810,mx+(mx<520?70:-70)));zy=(yh(zx*S)+15)/S;if(Math.abs(zx-P.x)<(P.geht?6:60))zx=P.x}
 var dx=zx-P.x,dy=zy-P.y,d=Math.hypot(dx,dy),w=Math.min(d,v*dt);P.geht=d>3;if(P.geht){P.x+=dx/d*w;P.y+=dy/d*w;P.s+=w;if(Math.abs(dx)>4)P.l=dx<0}else{if(X.fertig){X.da=true;P.l=!P.dran}else P.l=mx<P.x}
 P.h=P.geht?'gehen':X.fertig?(X.gross?'signal':'loeffel'):X.uhr<ANFANG+.35?'signal':'stehen';
 var n=X.nach%2;P.i=P.h==='gehen'?Math.floor(P.s*S/6)&7:P.h==='signal'?(X.fertig?(n<1.2?Math.floor(n*6)&1:0):X.uhr<ANFANG?0:1):P.h==='loeffel'?(n<.25?0:n<1.2?1+(Math.floor(n*8)&1)*2:1):RUHE[Math.floor(X.uhr*1.2)%RUHE.length]}
function plMalen(c){var P=X.pl,h=PJ.halt[P.h],i=P.i%h.n,r=PJ.rp;c.save();c.translate(Math.round(P.x),Math.round(P.y));c.fillStyle='rgba(30,20,10,.3)';c.beginPath();c.ellipse(0,1,19,6,0,0,7);c.fill();if(P.l)c.scale(-1,1);c.imageSmoothingEnabled=false;c.drawImage(PB,(h.x+i*h.cw)*r,h.y*r,h.cw*r,h.ch*r,-h.ax/S,-h.ay/S,h.cw/S,h.ch/S);c.restore()}

// ══════ Fenster ══════
var CSS='@font-face{font-family:"AT3 Text";src:url(fonts/at3-text-vt323.woff) format("woff");font-display:swap}'+
'body.at3-schau.bhud #battleView{grid-template-rows:minmax(0,1fr) auto}@media(max-aspect-ratio:11/10){body.at3-schau.bhud #arenaCanvas{height:calc(100dvh - 304px)}body.at3-schau #bhud{height:304px}}@media(min-aspect-ratio:11/10){body.at3-schau .bh-head{padding-right:62px!important}}'+
'body.at3-schau #battleBottom,body.at3-schau .mg-gold,body.at3-schau .bh-mod,body.at3-schau .bh-opts,body.at3-schau #battleView [data-action=surrender],body.at3-schau #battleView [data-action=profilemenu]{display:none!important}'+
'.us{--papier:#d8c499;--papier2:#b49c6c;--tinte:#24140a;--tinte2:#5f3d23;--blut:#5d0b07;--rand:#412614;--knopf:#c09a6c;--knopf-an:#f6ecd0;font:20px/1.15 "AT3 Text",ui-monospace,monospace;color:var(--tinte)}'+
'#usTafel{position:fixed;inset:0;z-index:9700;display:flex;align-items:center;justify-content:center;background:rgba(14,12,11,.5);padding:12px}#usTafel>div{box-sizing:border-box;width:min(440px,100%);max-height:100%;overflow-y:auto;background:var(--papier);border:3px solid var(--rand);box-shadow:inset 0 0 0 3px var(--papier2),0 8px 0 rgba(0,0,0,.4);padding:14px 16px}'+
'#usTafel h2{margin:0;font:normal 34px/1 "AT3 Text",ui-monospace,monospace;color:var(--blut);overflow-wrap:anywhere}#usTafel p{margin:6px 0 10px}#usTafel ul{list-style:none;margin:0;padding:0}#usTafel li{display:flex;justify-content:space-between;gap:12px;padding:4px 0;border-top:2px dotted var(--papier2)}#usTafel li span{white-space:nowrap;color:var(--tinte2)}'+
'#usTafel button{display:block;width:100%;min-height:48px;margin-top:6px;font:22px/1.1 "AT3 Text",ui-monospace,monospace;color:var(--tinte);background:var(--knopf);border:3px solid var(--rand);box-shadow:inset 0 0 0 2px var(--knopf-an);cursor:pointer}#usTafel button:active{background:var(--knopf-an)}'+
'#usBlase{position:fixed;z-index:9400;max-width:230px;padding:5px 9px;background:var(--papier);border:3px solid var(--rand);transform:translate(-50%,-100%);pointer-events:none;text-align:center;font-size:18px}';
function blase(t,sek){var e=D.getElementById('usBlase')||D.body.appendChild(D.createElement('div'));e.id='usBlase';e.className='us';e.textContent=t;X.blase=sek;blaseOrt()}
function blaseOrt(){var e=D.getElementById('usBlase'),v=G.MG.arenaView,cv=D.getElementById('arenaCanvas');if(!e)return;if(X.blase<=0){e.remove();return}if(!v||!cv)return;var r=cv.getBoundingClientRect(),k=r.width/v.width,w=e.offsetWidth/2+6;
 e.style.left=Math.max(w,Math.min(G.innerWidth-w,r.left+(v.width/2+(X.pl.x-v.cx)*v.scale)*k))+'px';e.style.top=Math.max(e.offsetHeight+6,r.top+(v.height/2+(X.pl.y-(X.pl.h==='signal'?112:86)-v.cy)*v.scale)*k)+'px'}
function kopfbild(a){return a&&(a.bear?G.BAER:a.stier?G.STIER:a.katze?G.KATZE:null)}
function bilder(M,St){var bild=X.bild,an=function(b){return X&&b===X.L.b};
 M.missionBackdrop=function(c){c.save();c.imageSmoothingEnabled=false;c.drawImage(bild,0,-OBEN/S,B/S,H/S);c.font='16px "AT3 Text",monospace';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#2a170c';c.fillText(TX.titel,CX/S,(yh(CX)-HOCH-8)/S);c.restore()};
 var un=M.battleUnderlay,ov=M.battleOverlay,sp=M.drawSprite;M.battleUnderlay=function(c,b){var r=un&&un.apply(this,arguments);if(an(b))b.obstacles=[{type:'sprite',bt6:1,x:X.pl.x,y:X.pl.y,r:0}];return r};
 M.battleOverlay=function(c,b){if(an(b))b.obstacles=[];return ov&&ov.apply(this,arguments)};M.drawSprite=function(c,o){return o.bt6?plMalen(c):sp&&sp.apply(this,arguments)};
 // Kamera: beide Tiere und Placida im Bild, so nah wie möglich
 var cam=null;M.battleCamera=function(b,w,h,W,HH){var L=tiere().map(function(t){return[t.x,t.y,halb(t)]}),q=Math.min(w/W,h/HH),P=X.pl,x0=Math.min(L[0][0]-L[0][2],L[1][0]-L[1][2],P.x-24)-26,x1=Math.max(L[0][0]+L[0][2],L[1][0]+L[1][2],P.x+24)+26,y0=Math.min(L[0][1]-95,L[1][1]-95,P.y-165),y1=Math.max(L[0][1],L[1][1])+44,
   oben=-OBEN/S,unten=(H-OBEN)/S,z=Math.max(1,h/(unten-oben)/q,Math.min(2.6,Math.min(w/(x1-x0),h/(y1-y0))/q)),vw=w/(q*z),vh=h/(q*z),x=vw>=W?W/2:Math.max(vw/2,Math.min(W-vw/2,(x0+x1)/2)),y=Math.max(oben+vh/2,Math.min(unten-vh/2,(y0+y1)/2));
  if(!cam)cam={x:x,y:y,zoom:z};else{cam.x+=(x-cam.x)*.06;cam.y+=(y-cam.y)*.06;cam.zoom+=(z-cam.zoom)*(z<cam.zoom?.12:.03)}
  cam.zoom=Math.max(cam.zoom,Math.max(1,h/(unten-oben)/q));vh=h/(q*cam.zoom);cam.y=Math.max(oben+vh/2,Math.min(unten-vh/2,cam.y));return cam};
 // Köpfe in der Kampftafel und Rufe am Tier englisch
 var dr=M.drawRex;M.drawRex=function(c,a){var W=kopfbild(a);if(W&&W.mini&&a.x===0&&a.y===0&&a.mode==='threaten'){c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;c.drawImage(W.mini(a.bear||a.stier||a.katze,'head',80),0,10);c.restore();return}
  var f=c.fillText;c.fillText=function(t,x,y){return f.call(c,a&&a.submit?TX['ruf.genug']:TX['ruf.weg'],x,y)};try{return dr.apply(this,arguments)}finally{delete c.fillText;if(c.fillText!==f)c.fillText=f}};
 var hud=M.updateBattleHUD;M.updateBattleHUD=function(){var r=hud.apply(this,arguments);if(X&&an(St.battle))['a','b'].forEach(function(k,i){var e=D.querySelector('#bhud .bh-name.t'+i+' b');if(e&&e.textContent!==TX['ecke.'+k])e.textContent=TX['ecke.'+k]});return r};
 var pr=M.presentationStep;M.presentationStep=function(dt){var r=pr&&pr.apply(this,arguments);if(X&&an(St.battle)&&!St.battle.paused)bildzeit(dt);return r};
 var se=M.speakLine;M.speakLine=function(t,wer){return wer==='moderator'?undefined:se&&se.apply(this,arguments)};
 [[M,'sound'],[M.audioEngine,'sound']].forEach(function(p){var o=p[0],f=o&&o[p[1]];if(typeof f==='function')try{o[p[1]]=function(k){return/^(crowd|jubel|laugh|boo|win|applause)$/.test(k)?undefined:f.apply(this,arguments)}}catch(e){}})}
// Je Bild: Placida, ihre Blase, am Ende die Tafel
function bildzeit(dt){X.uhr+=dt;placida(dt);if(X.blase!=null){X.blase-=dt;blaseOrt();if(X.blase<=0)X.blase=null}if(X.fertig&&X.nach>4&&!X.tafel)tafel()}
function schluss(){var P=X.pl,T=tiere();X.erg=X.L.ergebnis();X.gross=halb(T[0])+halb(T[1])>100;X.weg=Math.hypot((T[0].x+T[1].x)/2-P.x,(T[0].y+T[1].y)/2-P.y);X.nach=0;if(!X.aus)blase(satz('trennen',X.a.uebung.seed),4)}
function tafel(){X.tafel=true;var a=X.a,e=a.soll||X.erg,N=a.namen,gleich=!a.soll||JSON.stringify(a.soll)===JSON.stringify(X.erg),v=D.createElement('div'),s=e.sieger;
 var z=e.ende==='aufgabe'?(s<0?'ende.beide':'ende.aufgabe'):'ende.'+e.ende;if(!gleich)console.warn('BT6: anders als gebucht',JSON.stringify([a.soll,X.erg]));
 v.id='usTafel';v.className='us';v.innerHTML='<div role="dialog" aria-labelledby="usT"><h2 id="usT">'+esc(s<0?TX.remis:fuell(TX.sieg,{name:N[s]}))+'</h2><p>'+esc(fuell(TX[z],{name:s<0?'':N[1-s]}))+'</p><ul>'+['a','b'].map(function(k,i){return'<li><b>'+esc(N[i])+'</b><span>'+esc(fuell(TX.gesund,{hp:e[k].hp}))+'</span></li>'}).join('')+'</ul><p>'+esc(TX[!gleich?'anders':a.soll?'gebucht':'laeuft'])+'</p><button type="button">'+esc(TX.zurueck)+'</button></div>';
 D.body.appendChild(v);v.querySelector('button').onclick=function(){if(X.gesendet)return;X.gesendet=true;X.K.melde({art:'ergebnis',ergebnis:{auftrag:a.id,schau:1,erg:X.erg,gleich:gleich}})}}

function holeJson(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u+' '+r.status);return r.json()})}
function dateien(w,hole){var F,U,da=function(n){return hole('../'+n)};
 return reihe((/[?&]th5=0(?![0-9])/.test(G.location.search)?[]:['kampfmitschrift']/* zuerst: sie gibt jedem Rechenschritt seinen Zufall, im Kampfkern genauso */).concat(['fangplatz','fangtier','tieruebung']),hole).then(function(){F=G.AT3FANGTIER;U=G.AT3TIERUEBUNG;if(F.AUS||U.AUS)throw new Error('switched off');
   return reihe(U.klassen(w),function(k){var n=F.NAME[k];return hole('fangtier/'+F.DATEI[n]).then(function(){var d=G.AT3FANGART[n].dateien;return reihe(d.kern.concat(d.bild.filter(function(x){return/-(sound|mini|nahkopf)$/.test(x)})),da)})})})
 .then(function(){if(w.sorte!=='hahn')return reihe(U.dateien(w.sorte),da);return hole('hahn/anschluss').then(function(){return G.AT3HAHNAN.bereit(G,[w.a,w.b].map(function(t){return{rasse:t.hahn.r}}))}).then(function(){if(!G.AT3HAHN)return hole('hahn/rassen')})})}
A.start=function(a,K){var M=G.MG,St=M.s,boot=D.getElementById('kfBoot'),em=boot&&boot.querySelector('em');
 return Promise.all([holeJson('sprache/uebungsschau-en.json?v='+K.v),holeJson(pk7('ludus/unten/placida.json?v='+K.v)),new Promise(function(ja,nein){PB=new Image();PB.onload=ja;PB.onerror=function(){nein(new Error('placida.png'))};PB.src=pk7('ludus/unten/placida.png?v='+K.v)})])
 .then(function(r){TX=r[0];PJ=r[1];if(em)em.textContent=TX.laedt;var st=D.createElement('style');st.textContent=CSS;D.head.appendChild(st);return Promise.all([dateien(a.uebung,K.hole),D.fonts?D.fonts.load('18px "AT3 Text"').catch(function(){}):0])})
 .then(function(){St.battle=null;St.roster=[];try{M.ui.click('nav:home')}catch(e){console.warn(e)}M.stains=[];M.limbs=[];M.swings=[];M.floaters=[];M.shake=0;[].concat(M.fx||[],M.shots||[]).forEach(function(p){p.active=false});
   Object.assign(St.options,{closeups:'off',speed:1});if(G.CF)G.CF.RoosterShot=null;if(G.DOG)G.DOG.shotNote=function(){};var L=G.AT3TIERUEBUNG.lauf(a.uebung),b=L.b;b.league=0;b.lesson=true;b.opponent=TX['ecke.b'];
   [b.uebung.a,b.uebung.b].forEach(function(t,i){t.g.name=a.namen[i];if(t.dog)t.dog.name=a.namen[i];if(t.hahn)t.hahn.name=a.namen[i]});
   X={a:a,K:K,L:L,uhr:0,nach:0,bild:kulisse(),pl:{x:520,y:(yh(CX)+15)/S,s:0,l:false,h:'signal',i:0}};bilder(M,St);rechnung(M,L);D.body.classList.add('at3-schau');St.battle=b;if(boot)boot.remove();M.ui.render();K.melde({art:'laeuft'});blase(satz('anfang',a.uebung.seed),ANFANG+1.2)})};
A.stand=function(){return X};
G.AT3UEBUNGSSCHAU=A;
})(self);
