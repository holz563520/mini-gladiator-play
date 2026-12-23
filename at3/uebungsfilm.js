// WAS DIE DATEI TUT: Der Übungskampf als kleiner Bildstreifen für die Sandgrube The Nursery (Schritt BT4, TIERTRAINING_FAHRPLAN.md; self.AT3UEBUNGSFILM). Läuft nur im Kampfkern (kampfkern.js KK.uebungsfilm).
// Gezeichnet wird der echte Kampf aus tieruebung.js (lauf) mit den Tierzeichnern aus 1.0 (M.drawRex), je Tier ein eigenes Bild. Gleicher Auftrag = gleiches Ergebnis wie das gebuchte.
//
// frage(wunsch), jede Antwort {bilder:[ImageBitmap …], …}:
//  {tun:'start', auftrag, rp} → rechnet den Kampf einmal ohne Bild: {erg, n (Bilder, FPS je Kampfsekunde), spur (je Bild 6 Zahlen: x, y, Blick von a, dann von b, in Weltpunkten der Karte), Zelle cw × ch der Kampfbilder, cw × sh der Streifen, rp, tiere:[Maße, Maße]},
//    bilder = je Tier ein Streifen mit SP Bildern: gehen 0–7, stehen 8, liegen 9. Maße = {hals:[[x, oben, unten] je Bild], nase:[[x, y] je Bild], halb, hoch}: Weltpunkte ab Fußpunkt, Blick nach rechts
//  {tun:'bilder', i:[Bildnummern, aufsteigend]} → die beiden Tiere je Bild nebeneinander, bilder = [a, b]
//  {tun:'nachher'} → wie die Streifen am Anfang, aber mit den Wunden aus diesem Kampf; dazu liegt:[0|1, 0|1] = lag am Ende
//  {tun:'frei'} → Kampf vergessen
//  dateien(auftrag) → Zeichner, die der Kampf selbst nicht braucht (BT7: Rassenzeichner der Hähne, at3/hahn/), erst nach den Kampfdateien fragen
// Schrift der Zeichner („flieht“) bleibt weg. Nichts im Spielstand, kein Spielzufall. Notausschalter ?bt4=0, ?bt=0 (dann fragt niemand).
(function(root){
'use strict';
var FPS=10,GEH=8,SP=10,CW=190,CH=150,FUSS=8,WELT=52/180*(180/81);      // größte Zelle in Weltpunkten (zum Messen; geliefert wird passend zugeschnitten: ein aufgerichteter Riesenbär ist 110 hoch, ein Windspiel 20); WELT = Weltpunkte je Bildpunkt der Arena (Figur 180 cm = 52 Weltpunkte)
var F=null;
function skala(a){return a.dog||a.hahn?WELT:WELT/1.08}      // Bär, Rind und Katze zeichnet ihr Kampf mit 1,08: hier wieder so groß wie im Käfig
function zelle(g,i,rp,fn,cw,ch){var w=Math.round((cw||CW)*rp),h=Math.round((ch||CH)*rp);g.save();g.beginPath();g.rect(i*w,0,w,h);g.clip();g.translate(i*w+w/2,h-FUSS*rp);try{fn()}finally{g.restore()}}
function leinwand(n,rp,cw,ch){var c=new root.OffscreenCanvas(Math.max(208,Math.round((cw||CW)*rp)*n),      /* unter 200 Punkten hält hahn-arena.js das Bild für ein Porträt */Math.round((ch||CH)*rp)),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.fillText=function(){};return{c:c,g:g}}
// Ein Tier an seinem Platz im Kampf, Fußpunkt in die Zelle gerückt. _R merkt sich der Zeichner; ohne Bild gäbe es das nicht, darum danach zurück
function tier(g,a,rp){var s=skala(a)*rp,f=a.fig,r=f&&f._R;g.save();g.scale(s,s);g.translate(-Math.round(a.x),-Math.round(a.y));try{if(a.hahn)hahnMal(g,a);else{root.MG.drawRex(g,a);if(root.MG.afterActor)root.MG.afterActor(g,a)}}finally{if(f)f._R=r;g.restore()}}
// Der Hahn malt über eine eigene Leinwand; im Kampfkern gibt es kein document, dafür kurz eine OffscreenCanvas
function hahnMal(g,a){var d=root.document,ce=d.createElement;d.createElement=function(x){return x==='canvas'?new root.OffscreenCanvas(1,1):ce.apply(d,arguments)};try{root.HahnArena.drawRooster(g,a)}finally{d.createElement=ce}}
function dateien(w){var A=root.AT3HAHN,L=[];if(w.sorte!=='hahn'||!A)return L;L.push('at3/hahn/zeichner');[w.a,w.b].forEach(function(t){var r=A.nach[t.hahn&&t.hahn.r];if(r&&L.indexOf('at3/hahn/gruppe-'+r.grp)<0)L.push('at3/hahn/gruppe-'+r.grp)});return L}
function blick(a){return a.hahn?Math.cos(a.a||0)>=0?1:-1:a.dog?(a.mode==='grip'&&a.gripFace?a.gripFace:Math.cos(a.a||0)>=0?1:-1):a.bear?(root.BAER.facing(a.fig)<0?-1:1):a.katze?(root.KATZE.facing(a.fig)<0?-1:1):root.STIER.state(a.fig).facing<0?-1:1}

// Maße aus dem fertigen Bild: Nase = vorderster Punkt unterhalb der Halsoberkante, Hals = Spalte vor den Vorderbeinen (dort, wo unter dem Tier wieder Luft ist)
function masse(g,n,rp){var W=Math.round(CW*rp),H=Math.round(CH*rp),hals=[],nase=[],halb=0,hoch=0,i,x,y;
 for(i=0;i<n;i++){var d=g.getImageData(i*W,0,W,H).data,fy=Math.round((CH-FUSS)*rp),S=[],x0=-1,x1=-1;
  for(x=0;x<W;x++){var o=-1,u=-1;for(y=0;y<fy+2;y++)if(d[(y*W+x)*4+3]>200){if(o<0)o=y;u=y}S.push([o,u]);if(o>=0&&fy-o>5*rp){if(x0<0)x0=x;x1=x}}
  if(x1<0){hals.push([20,-20,-10]);nase.push([30,-18]);continue}
  var L=x1-x0,bein=x1;for(x=x1;x>x0;x--)if(S[x][1]>fy-4*rp){bein=x;break}
  var k=Math.round(Math.max(x1-L*.36,Math.min(x1-L*.26,bein+2*rp))),q=S[k][0]<0?S[x1]:S[k],un=q[1];if(un>fy-5*rp){var j=k;while(j<x1&&S[j][1]>fy-5*rp)j++;un=S[j][1]}
  var nx=k,ny=(q[0]+un)/2,ab=Math.round(q[0]+(un-q[0])*.4);for(y=ab;y<fy-3*rp;y++)for(x=x1;x>nx;x--)if(d[(y*W+x)*4+3]>200){nx=x;ny=y;break}      // Nase, nicht die Hornspitzen
  hals.push([(k+.5)/rp-CW/2,(q[0]-fy)/rp,(un-fy)/rp]);nase.push([(nx+1)/rp-CW/2,(ny-fy)/rp]);for(x=0;x<W;x++)if(S[x][0]>=0)hoch=Math.max(hoch,(fy-S[x][0])/rp);halb=Math.max(halb,(x1+1)/rp-CW/2,CW/2-x0/rp)}
 return{hals:hals,nase:nase,halb:Math.round(halb),hoch:Math.round(hoch)}}

// Gehen, stehen, liegen: dieselbe Figur wie im Kampf, nur ohne Gegner. Die Figur wird dabei verstellt, darum nur mit einem Lauf, der nicht weitergerechnet wird
function streifen(L,a,rp){return L.mal(function(){var l=leinwand(SP,rp),g=l.g,i,t=0;a.pool=null;a.spray=[];if(a.dust)a.dust=[];if(a.debris)a.debris=[];if(a.spur)a.spur=null;a.submit=a.fled=a.fleeing=a.surrendered=a.aufgabe=false;a.hit=0;a.z=0;
  if(a.dog){a.victim=null;a.target=null;a.a=0;a.down=false;a.lie=0;a.id=null;
   for(i=0;i<SP;i++)zelle(g,i,rp,function(){a.mode=i===SP-1?'rest':'stand';a.moveSpeed=i<GEH?38*a.P.sz:0;a.cyc=i<GEH?i/GEH:0;var s=skala(a)*rp;g.scale(s,s);root.DOG.draw(g,a,0,0,1,1,{time:i<GEH?i*.07:0,pool:false})})}
  else if(a.hahn){root.HahnArena.resetScene();a.react=null;a.down=false;a.a=0;a.x=a.y=0;a.state='idle';
   for(i=0;i<SP;i++)zelle(g,i,rp,function(){var u=i/GEH*2*Math.PI;a.hpose=i<GEH?{stepN:Math.sin(u)*2||.01,stepF:-Math.sin(u)*2,headX:Math.cos(u)*1.2}:i===GEH?{}:{crouch:1,lean:.25,blink:true};tier(g,a,rp)})}
  else{var X=a.bear?root.BAER:a.katze?root.KATZE:root.STIER,b=X.actor(a.bear||a.katze||a.stier,'stand');b.facing=1;b.P=a.fig.P||b.P;['SH','wounds','mouthBlood','hornBr'].forEach(function(k){if(a.fig[k]!=null)b[k]=a.fig[k]});a.fig=b;a.x=a.y=0;if(a.g&&a.g.dead)a.g.dead=false;
   var lauf=function(n){while(n-->0){t+=1/30;X.step(b,1/30,t)}},bild=function(i){zelle(g,i,rp,function(){L.b.time=t;var ns=g.fill;tier(g,a,rp);g.fill=ns})};
   X.go(b,'walk');lauf(150);var c0=b.cyc||0;for(i=0;i<GEH;i++){b.cyc=c0+i/GEH;bild(i)}
   X.go(b,null);lauf(150);bild(GEH);X.pose(b,'lie');lauf(240);bild(GEH+1)}
  var m=masse(g,SP,rp);return{m:m,b:l.c.transferToImageBitmap()}})}

// Streifen auf die Zelle cw × ch zuschneiden, Fußpunkt bleibt unten in der Mitte
function schnitt(b,rp,cw,ch){var w=Math.round(CW*rp),h=Math.round(CH*rp),W=Math.round(cw*rp),H=Math.round(ch*rp),c=new root.OffscreenCanvas(W*SP,H),g=c.getContext('2d');for(var i=0;i<SP;i++)g.drawImage(b,i*w+Math.round((w-W)/2),h-H,W,H,i*W,0,W,H);b.close();return c.transferToImageBitmap()}
function start(w){if(w.auftrag.sorte==='hahn'&&root.AT3HAHNBILD)root.AT3HAHNBILD.haken(root.CF);var U=root.AT3TIERUEBUNG,rp=Math.max(.5,Math.min(3,+w.rp||1.15)),L=U.lauf(w.auftrag),A=L.b.uebung.a,B=L.b.uebung.b,S=[],k=function(){[A,B].forEach(function(a){S.push(Math.round(a.x*WELT*10)/10,Math.round(a.y*WELT*10)/10,blick(a))})};
 k();while(!L.ende()){L.schritt(60/FPS);k()}
 var erg=L.ergebnis();F={w:w.auftrag,rp:rp,L:null,i:1e9,n:S.length/6};      // immer nur ein Lauf zugleich: die Tierdateien merken sich manches für alle Kämpfe
 var V=U.lauf(w.auftrag),s=[streifen(V,V.b.uebung.a,rp),streifen(V,V.b.uebung.b,rp)];
 var hb=Math.max(s[0].m.halb,s[1].m.halb),ho=Math.max(s[0].m.hoch,s[1].m.hoch);F.cw=Math.min(CW,Math.ceil(hb*2.4/2)*2+12);F.sh=Math.min(CH,ho+FUSS+4);F.ch=Math.min(CH,Math.max(ho*1.35,hb*2.1)+FUSS+8|0);
 return{erg:erg,n:F.n,fps:FPS,spur:S,cw:F.cw,ch:F.ch,sh:F.sh,fuss:FUSS,rp:rp,gehen:GEH,tiere:[s[0].m,s[1].m],bilder:[schnitt(s[0].b,rp,F.cw,F.sh),schnitt(s[1].b,rp,F.cw,F.sh)]}}
function bis(i){if(i<F.i){F.L=root.AT3TIERUEBUNG.lauf(F.w);F.i=0}if(i>F.i){F.L.schritt((i-F.i)*60/FPS);F.i=i}}
function bilder(w){if(!F)throw new Error('uebungsfilm: kein Kampf');var L=w.i.slice(0,24),a=leinwand(L.length,F.rp,F.cw,F.ch),b=leinwand(L.length,F.rp,F.cw,F.ch);
 L.forEach(function(i,j){bis(Math.max(0,Math.min(F.n-1,i|0)));F.L.mal(function(){var u=F.L.b.uebung;[[a,u.a],[b,u.b]].forEach(function(q){zelle(q[0].g,j,F.rp,function(){tier(q[0].g,q[1],F.rp)},F.cw,F.ch)})})});
 return{i:L,ende:F.L.ende(),erg:F.L.ende()?F.L.ergebnis():null,bilder:[a.c.transferToImageBitmap(),b.c.transferToImageBitmap()]}}
// Höhe im letzten Bild: liegt ein Tier am Ende?
function hoch(L,a,rp){return L.mal(function(){var l=leinwand(1,rp),W=Math.round(CW*rp),H=Math.round(CH*rp),i,n=0;zelle(l.g,0,rp,function(){tier(l.g,a,rp)});var d=l.g.getImageData(0,0,W,H).data;for(var y=0;y<H;y++){for(n=0,i=0;i<W;i++)if(d[(y*W+i)*4+3]>200)n++;if(n>4*rp)return(CH-FUSS)-y/rp}return 0})}
function nachher(){if(!F)throw new Error('uebungsfilm: kein Kampf');bis(F.n-1);var L=F.L,h=[hoch(L,L.b.uebung.a,F.rp),hoch(L,L.b.uebung.b,F.rp)],s=[streifen(L,L.b.uebung.a,F.rp),streifen(L,L.b.uebung.b,F.rp)];F.L=null;F.i=1e9;return{liegt:s.map(function(x,k){return h[k]<-x.m.hals[8][1]*.8?1:0}),tiere:[s[0].m,s[1].m],bilder:[schnitt(s[0].b,F.rp,F.cw,F.sh),schnitt(s[1].b,F.rp,F.cw,F.sh)]}}
root.AT3UEBUNGSFILM={FPS:FPS,dateien:dateien,frage:function(w){if(w.tun==='start')return start(w);if(w.tun==='bilder')return bilder(w);if(w.tun==='nachher')return nachher();F=null;return{bilder:[]}}};
})(typeof self!=='undefined'?self:globalThis);
