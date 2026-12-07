// WAS DIE DATEI TUT: Bild der Wildlöwen von Arena Theory 3.0 (LOEWE_FAHRPLAN.md L3b3): zeichnet einmal einen Massai-Löwen der neuen Katze (katze.js KATZE.draw, dort
// unverändert) im Stehen, als Mähnenlöwe (Leittier des Rudels) und als Löwin, nach rechts und nach links (eigene Zeichnung, nicht gespiegelt), groß gemalt, weich
// verkleinert und auf die AT3-64-Palette gelegt (jeder Punkt ganz deckend oder leer), Maßstab wie das Reh der Kartei (rund 8 cm je Bildpunkt). Muster: hundblatt.js.
// Läuft im Kampfkern (Katzendateien wie L3b1); der Hauptkern bekommt nur fertige Farbnummern und malt sie wie jedes Wildtier (weltkarte.js wildBlatt).
// Blatt: Bild 0 Löwe nach rechts, 1 Löwe nach links, 2 Löwin nach rechts, 3 Löwin nach links; je Bild {w, h, ax, ay, p64}. Gleicher Aufruf = gleiches Blatt.
'use strict';
(function(G){
var F=3.5,CMPX=8.2,SORTE='masai',SEED=0x4c4f45;      // F: Vergrößerung beim Malen; CMPX: Zentimeter je Bildpunkt auf der Karte (Reh der Kartei: 70 cm Schulterhöhe ≈ 9 Punkte)
function katze(weib,eigen){var K=G.KATZE,D=K.create(SORTE,eigen!=null?(eigen>>>0):SEED+(weib?1:0)),A=D.appearance;
 if(weib){A.mane=.01;D.height=Math.round(D.height*.88);D.length=Math.round(D.length*.9);D.sex='Female';}else A.mane=eigen!=null?.8+((eigen>>>0)%41)/100:1.1;      // Löwin ohne Mähne, etwas kleiner; L3b4: Mähne je Löwe .8–1.2
 return D;}
function bild(D,face,pal,nah){var K=G.KATZE,a=K.actor(D,'stand'),sz=K.szOf(D,K.shapeOf(D)),k=F/CMPX*K.CM,RW=Math.ceil(150*sz*k/F)*F+20,RH=Math.ceil(80*sz*k/F)*F+12,
  c=new G.OffscreenCanvas(RW,RH),g=c.getContext('2d'),qw=Math.ceil(RW/F),qh=Math.ceil(RH/F),q=new G.OffscreenCanvas(qw,qh),kq=q.getContext('2d',{willReadFrequently:true}),FX=RW/2,FY=RH-6;
 K.draw(g,a,FX+face*6*sz*k,FY,k,face,{time:0,noShadow:true});
 kq.imageSmoothingEnabled=true;kq.imageSmoothingQuality='high';kq.drawImage(c,0,0,RW,RH,0,0,qw,qh);
 var d=kq.getImageData(0,0,qw,qh).data,m=new Uint8Array(qw*qh).fill(255),x0=qw,x1=-1,y0=qh,y1=-1,x,y;
 for(y=0;y<qh;y++)for(x=0;x<qw;x++){var p=(y*qw+x)*4;if(d[p+3]<=96)continue;var key=(d[p]<<16)|(d[p+1]<<8)|d[p+2],n=nah[key];if(n===undefined)n=nah[key]=pal(d[p],d[p+1],d[p+2]);
  m[y*qw+x]=n;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 if(x1<0)return null;var w=x1-x0+1,h=y1-y0+1,p64=new Uint8Array(w*h);
 for(y=0;y<h;y++)for(x=0;x<w;x++)p64[y*w+x]=m[(y0+y)*qw+x0+x];
 return{w:w,h:h,ax:Math.round(FX/F)-x0,ay:Math.min(h-1,Math.round(FY/F)-y0),p64:p64}}
// wunsch {palette} → {bilder:[4 Bilder], sorte, ms}. L3b4 (gefangene Löwen, loewe-fang.js): wunsch {seed, weib} → nur dieser eine Löwe, 2 Bilder (rechts, links),
// Fell und Mähne aus seinem Seed (KATZE.create), gleicher Seed = gleiches Bild.
function blatt(S64,w){if(typeof G.OffscreenCanvas!=='function')throw new Error('OffscreenCanvas fehlt');if(!G.KATZE||!G.KATZE.draw)throw new Error('KATZE.draw fehlt');
 var t0=G.performance.now(),palName=(w&&w.palette)||S64.PALETTE,pal=function(r,g,b){return S64.naechste(r,g,b,palName)},nah={},aus=[];
 (w&&w.seed!=null?[w.weib?1:0]:[0,1]).forEach(function(weib){var D=katze(weib,w&&w.seed!=null?w.seed:null);[1,-1].forEach(function(face){var b=bild(D,face,pal,nah);if(!b)throw new Error('leer');aus.push(b)})});
 return{bilder:aus,sorte:SORTE,ms:Math.round(G.performance.now()-t0)}}
G.AT3Loewenblatt={blatt:blatt,SORTE:SORTE,CMPX:CMPX};
})(typeof self!=='undefined'?self:globalThis);
