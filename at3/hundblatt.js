// WAS DIE DATEI TUT: N12k2c2 Rennhunde mit echten Bildern aus 1.0: zeichnet je Hund des Zwingers ein kleines Blatt mit der 1.0-Hundezeichnung (hund.js DOG.draw,
// dort unverändert) im Renngalopp (Modus 'race' wie hunderennen.js) und im Stehen, groß gemalt, weich verkleinert und auf die AT3-64-Palette gelegt (jeder Punkt
// ganz deckend oder leer, wie figurbild.js). Läuft im Kampfkern (1.0 ist dort schon geladen); der Hauptkern bekommt nur fertige Farbnummern.
// Blatt: Reihe 0 nach rechts, Reihe 1 nach links (eigene Zeichnung, nicht gespiegelt), Bild 0–7 Galopp, Bild 8 Stehen. Dazu die Decken der sechs Spuren als
// Farbnummern (Farben aus 1.0 hunderennen.js JACKET) und die Stelle der Decke auf dem Rücken (rk, Reihe 0).
// Der Hund selbst kommt aus derselben 1.0-Erzeugung wie das Hundebuch (KK.erzeuge mit Seed und Stufe des Zwingereintrags), verbraucht also keinen Spielzufall.
'use strict';
(function(G){
var RW=170,RH=110,FX=85,FY=96,F=3.5,BILDER=9,JACKET=['#c8302a','#2a55b8','#efe9da','#1d1d1d','#e2781e','#e6c23a'];
function akteur(D,mode){return{dog:D,P:G.DOG.params(D),id:null,g:{dead:false,name:D.name},team:0,mode:mode,clock:1,duration:1,cyc:0,moveSpeed:0,wounds:[],gore:{},bleed:{},mouthBlood:0,
 energy:100,hit:0,z:0,spray:[],a:0,down:false,raceStretch:1}}
function malen(k,D,i,face){k.clearRect(0,0,RW,RH);var d=akteur(D,i<8?'race':'stand');d.cyc=i/8;d.moveSpeed=i<8?200:0;
 try{G.DOG.draw(k,d,FX,FY,1,face,{time:i*.075,noShadow:true,pool:false})}catch(e){}}
// Ein Hund → {fw, fh, ax, ay, w, h, p64, decke, rk}
function blatt(D,S64,pal,nah){var c=new G.OffscreenCanvas(RW,RH),k=c.getContext('2d'),q=new G.OffscreenCanvas(Math.ceil(RW/F),Math.ceil(RH/F)),kq=q.getContext('2d',{willReadFrequently:true}),
  qw=q.width,qh=q.height,roh=[],x0=qw,x1=-1,y0=qh,y1=-1;
 for(var r=0;r<2;r++)for(var i=0;i<BILDER;i++){malen(k,D,i,r?-1:1);kq.clearRect(0,0,qw,qh);kq.imageSmoothingEnabled=true;kq.imageSmoothingQuality='high';kq.drawImage(c,0,0,RW,RH,0,0,qw,qh);
  var d=kq.getImageData(0,0,qw,qh).data,m=new Uint8Array(qw*qh).fill(255);
  for(var y=0;y<qh;y++)for(var x=0;x<qw;x++){var p=(y*qw+x)*4;if(d[p+3]<=96)continue;var key=(d[p]<<16)|(d[p+1]<<8)|d[p+2],n=nah[key];if(n===undefined)n=nah[key]=pal(d[p],d[p+1],d[p+2]);
   m[y*qw+x]=n;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  roh.push(m)}
 if(x1<0)return null;var fw=x1-x0+1,fh=y1-y0+1,W=fw*BILDER,H=fh*2,p64=new Uint8Array(W*H).fill(255);
 roh.forEach(function(m,n){var r=n>=BILDER?1:0,b=n%BILDER;for(var y=0;y<fh;y++)for(var x=0;x<fw;x++)p64[(r*fh+y)*W+b*fw+x]=m[(y0+y)*qw+x0+x]});
 // Decke: Mitte des Rumpfs im Standbild nach rechts (oberster Punkt über der Mitte, 2 Punkte darunter)
 var mx=Math.round(fw*.45),ry=0;for(var y=0;y<fh;y++)if(p64[y*W+8*fw+mx]!==255){ry=y;break}
 return{fw:fw,fh:fh,ax:Math.round(FX/F)-x0,ay:Math.round(FY/F)-y0,w:W,h:H,p64:p64,rk:[mx,Math.min(fh-1,ry+2)]}}
// wunsch {hunde:[{id, seed, stufe}] (höchstens 6), palette} → {blaetter:[{id, …blatt}|{id, fehler}], decke:[Farbnummern], ms}
function karte(KK,S64,w){if(typeof G.OffscreenCanvas!=='function')throw new Error('OffscreenCanvas fehlt');if(!G.DOG||!G.DOG.draw)throw new Error('DOG.draw fehlt (1.0)');
 var t0=G.performance.now(),palName=w.palette||S64.PALETTE,pal=function(r,g,b){return S64.naechste(r,g,b,palName)},nah={},aus=[];
 (w.hunde||[]).slice(0,6).forEach(function(h){try{if(h.rasse&&G.DOG.create){var Dw=G.DOG.create(String(h.rasse),h.seed>>>0),bw=Dw&&blatt(Dw,S64,pal,nah);if(!bw)throw new Error('leer');bw.id=String(h.id);aus.push(bw);return}      // T6b: gefangener Wolf (Rasse wie wildblatt.js)
   var T=KK.erzeuge({seed:h.seed>>>0,teams:{blau:{art:'dog',n:1,stufe:+h.stufe||0},rot:{art:'human',n:1,stufe:0}}}),
   D=T&&T.blau&&T.blau[0]&&T.blau[0].kaempfer&&T.blau[0].kaempfer.g;if(!D)throw new Error('kein Hund');var b=blatt(D,S64,pal,nah);if(!b)throw new Error('leer');b.id=String(h.id);aus.push(b)}
  catch(e){aus.push({id:String(h.id),fehler:String(e&&e.message||e)})}});
 var decke=JACKET.map(function(x){return pal(parseInt(x.slice(1,3),16),parseInt(x.slice(3,5),16),parseInt(x.slice(5,7),16))});
 return{blaetter:aus,decke:decke,bilder:BILDER,ms:Math.round(G.performance.now()-t0)}}
G.AT3Hundblatt={karte:karte,BILDER:BILDER};
})(typeof self!=='undefined'?self:globalThis);
