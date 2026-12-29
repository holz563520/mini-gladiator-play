// WAS DIE DATEI TUT: Schwester Valeria neu gezeichnet im Raster der Gladiatoren (KH6c, MEDICUS_FAHRPLAN.md; Wunsch von Thomas 28.12.2026): self.L4VALERIA2. Runder Kopf (KR1), Körper in Tönen mit hartem Rand (PK, Fassung B).
// Ein Punkt der Zeichnung = ein Figurenpunkt wie beim Gladiator (0,6 Weltpunkte, MASS). Teile einzeln: unten(phase 0–8, 8 = steht), rumpf(), kopf(miene), dann die Arme, zuletzt bueste() und locken(). Arme hängt der Benutzer an SCHULTER an (arm()).
// Alles einmal gemalt und gemerkt (leinwand vom Aufrufer), frei() gibt es zurück. Vorerst nur in der Szene am Tisch (kh-posse.js), überall sonst erst nach Freigabe. Bilder: tools/kh6c-posse.cjs valeria.
(function(root){
'use strict';
var MASS=.6,RAND='#33372b',W=48,H=100,OX=24,OY=94;
var HAUT=['#fbe6d4','#f5d6bc','#e4bd9d','#c99877'],KLEID=['#ffffff','#f3f0e6','#dcd6c6','#b9b2a0'],HAAR=['#f8dc8c','#e2b24c','#bd8834','#8f6224'],ROT=['#e2626c','#b8323a','#86222a'],AUGE='#3f86c4',SCHWARZ='#2a1a14';
var MERK={},MACH=null;
function leinwand(w,h){return MACH?MACH(w,h):Object.assign(root.document.createElement('canvas'),{width:w,height:h})}
// male(P) mit P(x, y, w, h, Farbe) um den Fußpunkt; danach der dunkle Rand ringsum, wie beim Gladiator
function teil(name,male,bis){if(MERK[name]&&MERK[name].width)return MERK[name];var c=leinwand(W,H),g=c.getContext('2d'),m={},k,x,y;
 male(function(px,py,w,h,f){for(var j=0;j<h;j++)for(var i=0;i<w;i++)m[(px+i+OX)+','+(py+j+OY)]=f});
 for(k in m){var a=k.split(',');x=+a[0];y=+a[1];g.fillStyle=RAND;g.fillRect(x-1,y,3,1);g.fillRect(x,y-1,1,bis!=null&&y-OY>=bis?2:3)}/* bis = ab dieser Zeile kein Rand darunter */
 for(k in m){a=k.split(',');g.fillStyle=m[k];g.fillRect(+a[0],+a[1],1,1)}
 return MERK[name]=c}
// Bein von der Hüfte zum Fuß in drei Tönen: Schenkel, Knie, Wade gewölbt, roter Absatzschuh
function bein(P,hx,fx,heb,hinten){var o=-27,u=-5-heb,T=hinten?[HAUT[2],HAUT[2],HAUT[3]]:[HAUT[0],HAUT[1],HAUT[2]],y,v,x,w,R=hinten?[ROT[1],ROT[2],ROT[2]]:ROT;
 for(y=o;y<=u;y++){v=(y-o)/(u-o);x=Math.round(hx+(fx-hx)*v+(heb?Math.sin(v*3.14)*2.4:0));w=v<.42?6-Math.round(v*3):v<.55?4:v<.8?5:3;P(x-(w>>1),y,w,1,T[1]);P(x-(w>>1),y,1,1,T[2]);if(w>4)P(x-(w>>1)+1,y,1,1,v>.5?T[2]:T[1]);if(v>.08&&v<.36||v>.6&&v<.74)P(x+(w>>1)-1-(w&1?0:1),y,1,1,T[0])}
 P(fx-2,u+1,4,1,T[1]);P(fx-3,u+2,7,2,R[1]);P(fx+3,u+3,2,1,R[1]);P(fx-2,u+2,3,1,R[0]);P(fx-3,u+4,2,2,R[2]);P(fx+1,u+4,4,1,R[2])}
function unten(ph){return teil('unten'+ph,function(P){var g=ph<8,L=[0,1].map(function(k){var f=ph/8*6.283+k*3.1416;return g?{x:Math.round(Math.sin(f)*7),h:Math.round(Math.max(0,Math.cos(f))*3),hx:k?2:-2}:{x:k?5:-4,h:0,hx:k?3:-3}});
 var v=g&&L[0].x>L[1].x?0:1;bein(P,L[1-v].hx,L[1-v].x,L[1-v].h,g);bein(P,L[v].hx,L[v].x,L[v].h,false)})}
var BREIT=[4,6,7,8,8,8,8,8,8,8,8,7,7,6,6,6, 6,6,6, 7,7,8,8,8,9,9,9,9,9,10,10];
function rumpf(){return teil('rumpf',function(P){var i,y,b,x,c;
 for(i=0;i<BREIT.length;i++){y=-57+i;b=BREIT[i];for(x=-b;x<b;x++){c=x<-b+2?KLEID[3]:x<-b+4?KLEID[2]:x>b-3&&i<14?KLEID[2]:KLEID[1];if(i>18&&(x+20)%5===0&&x>-b+3)c=KLEID[2];P(x,y,1,1,c)}}
 // Gürtel mit Schnalle, roter Saum, ein alter Fleck
 P(-6,-41,12,3,ROT[1]);P(-6,-41,12,1,ROT[0]);P(-6,-39,12,1,ROT[2]);P(-1,-41,3,3,'#e8c24a');P(0,-40,1,1,ROT[2]);P(-10,-28,20,1,ROT[1]);P(4,-34,2,2,'#c9807a');P(5,-32,1,2,'#c9807a')})}
// Oberteil und Ausschnitt liegen vor den Oberarmen: nach den Armen malen, ebenso die Locken
function bueste(){return teil('bueste',function(P){var x,c;
 // Oberteil (Thomas 29.12.2026: natürlicher, nicht so übertrieben rund): ein durchgehendes Stück Stoff, die Wölbung nur als weicher Schatten, kein dunkler Rand darunter
 for(var y=-55;y<=-45;y++){var b=y<-53?6:8;for(x=-b;x<b;x++){c=x<-b+1||x===b-1?KLEID[2]:KLEID[1];P(x,y,1,1,c)}}
 P(-6,-52,4,1,KLEID[0]);P(-6,-51,3,2,KLEID[0]);P(2,-52,4,1,KLEID[0]);P(2,-51,3,2,KLEID[0]);P(-7,-47,1,1,KLEID[2]);P(6,-47,1,1,KLEID[2]);P(-6,-46,5,1,KLEID[2]);P(1,-46,5,1,KLEID[2]);P(-5,-45,3,1,KLEID[3]);P(2,-45,3,1,KLEID[3]);P(-1,-51,1,5,KLEID[2]);
 // Ausschnitt mit rotem Saum, goldenes Kreuz
 P(-3,-57,6,1,HAUT[1]);P(-3,-56,6,1,HAUT[2]);P(-2,-55,4,1,HAUT[1]);P(-1,-54,2,1,HAUT[1]);P(-4,-57,1,2,ROT[1]);P(3,-57,1,2,ROT[1]);P(-3,-55,1,1,ROT[1]);P(2,-55,1,1,ROT[1]);P(-2,-54,1,1,ROT[1]);P(1,-54,1,1,ROT[1]);P(-1,-53,2,1,ROT[1]);P(0,-55,1,1,'#e8c24a');
 },-45)}
function locken(){return teil('locken',function(P){var y,h,i;
 // zwei Strähnen vor den Schultern, in Locken gedreht
 for(y=-60;y<=-52;y++){i=[0,1,1,0][(y+60)&3];h=y<-55?4:y<-53?3:2;[-11-i,7+i].forEach(function(x0,n){var b=n?x0:x0+(4-h);P(b,y,h,1,HAAR[1]);P(b,y,1,1,HAAR[2]);if(((y+60)&3)===3)P(b,y,h,1,HAAR[2]);if(((y+60)&3)===1)P(b+1,y,2,1,HAAR[0])})}
 })}
// Mienen: ruhe, lider (blinzelt), rollen, schreck, froh, ekel, reden
function kopf(mi){return teil('kopf-'+mi,function(P){var y,h,i,x;
 // Haar hinten, lang, mit Lockenenden
 for(y=-77;y<=-59;y++){h=y<-75?7:y<-73?9:10;P(-h,y,h*2,1,HAAR[1]);P(-h,y,2,1,HAAR[2])}
 for(i=0;i<4;i++){P(-9,-74+i*4,1,2,HAAR[0]);P(8,-74+i*4,1,2,HAAR[0])}
 P(-3,-60,6,4,HAUT[2]);
 // Gesicht rund wie KR1
 for(y=-75;y<=-59;y++){h=y<-62?7:y<-60?6:y<-59?5:3;P(-h,y,h*2,1,HAUT[1]);P(-h,y,2,1,HAUT[2])}P(-6,-61,3,1,HAUT[2]);P(5,-68,1,3,HAUT[0]);
 // Pony, zur Seite gekämmt
 P(-8,-76,16,3,HAAR[1]);P(-8,-73,6,2,HAAR[1]);P(-8,-71,3,3,HAAR[1]);P(5,-73,3,2,HAAR[1]);P(6,-71,2,4,HAAR[1]);P(-4,-75,6,1,HAAR[0]);P(-7,-73,3,1,HAAR[2]);
 // Augen
 var a=mi==='schreck'?-1:0;
 [[-5,0],[2,1]].forEach(function(e){var ex=e[0];if(mi==='lider'||mi==='froh'){P(ex,-67,4,1,SCHWARZ);if(mi==='froh'){P(ex,-66,1,1,SCHWARZ);P(ex+3,-66,1,1,SCHWARZ)}else P(ex+(e[1]?4:-1),-68,1,1,SCHWARZ);return}
  P(ex,-68+a,4,3-a,'#fdf7ea');P(ex,-69+a,4,1,SCHWARZ);P(ex+(e[1]?4:-1),-70+a,1,1,SCHWARZ);if(mi==='rollen')P(ex+1,-68,2,1,AUGE);else{P(ex+(mi==='ekel'?0:1),-68,2,3,AUGE);P(ex+(mi==='ekel'?0:1),-67,1,1,'#14222e')}if(mi==='ekel')P(ex,-68,4,1,HAUT[2])});
 P(-5,-71+a*2,4,1,HAAR[3]);P(2,-71+a*2+(mi==='ekel'?1:0),4,1,HAAR[3]);
 P(0,-66,1,3,HAUT[2]);P(-1,-64,3,1,HAUT[2]);P(-6,-64,2,1,'#f0a698');P(4,-64,2,1,'#f0a698');P(5,-62,1,1,SCHWARZ);
 if(mi==='schreck'){P(-1,-62,3,3,'#5c1a1a');P(-1,-62,3,1,ROT[1])}else if(mi==='reden'||mi==='froh'){P(-2,-62,5,1,ROT[1]);P(-1,-61,3,1,'#5c1a1a');P(-1,-60,3,1,ROT[0])}else if(mi==='ekel'){P(-1,-61,4,1,ROT[1]);P(-2,-60,1,1,ROT[1])}else{P(-1,-62,1,1,ROT[1]);P(1,-62,1,1,ROT[1]);P(-2,-61,5,1,ROT[1]);P(-1,-60,3,1,ROT[0])}
 // Haube mit Kreuz
 for(y=0;y<6;y++){h=[5,7,8,8,8,9][y];P(-h,-82+y,h*2,1,y===5?KLEID[2]:KLEID[1]);P(-h,-82+y,2,1,KLEID[2])}P(-1,-82,2,5,ROT[1]);P(-3,-80,6,1,ROT[1])})}
root.L4VALERIA2={MASS:MASS,W:W,H:H,OX:OX,OY:OY,RAND:RAND,HAUT:HAUT,KLEID:KLEID,ROT:ROT,SCHULTER:[[-8,-53],[7,-53]],HALS:[0,-58],MIENEN:['ruhe','lider','rollen','schreck','froh','ekel','reden'],unten:unten,rumpf:rumpf,bueste:bueste,locken:locken,kopf:kopf,
 mit:function(fn){if(MACH!==fn){MERK={};MACH=fn}},frei:function(){for(var k in MERK)MERK[k].width=MERK[k].height=0;MERK={}}};
})(typeof self!=='undefined'?self:this);
