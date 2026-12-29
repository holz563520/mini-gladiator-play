// WAS DIE DATEI TUT: Bilder der Wildtiere aus den Zeichnern von 1.0 (AT3 Schritt T4, 07.12.2026, Grundformen Bär, Katze, Hund/Wolf): zeichnet je gewünschter
// Art einmal ein Tier der Sorte bzw. Rasse aus baer.js (BAER.draw), katze.js (KATZE.draw) oder hund.js (DOG.draw), dort alle unverändert, im Stehen nach rechts
// und nach links (eigene Zeichnung, nicht gespiegelt), groß gemalt, weich verkleinert und auf die AT3-64-Palette gelegt (jeder Punkt ganz deckend oder leer),
// Maßstab wie der Löwe aus L3b3 (loewenblatt.js, 8,2 cm je Bildpunkt). Muster und Rechenweg: loewenblatt.js und hundblatt.js.
// Läuft im Kampfkern (die 1.0-Zeichner liegen dort); der Hauptkern bekommt nur fertige Farbnummern und legt sie mit weltkarte.js wildBlatt ab (wie den Löwen).
// wunsch {arten:[{id, datei, sorte}] (höchstens 8), palette} → {blaetter:[{id, bilder:[rechts, links]}|{id, fehler}], ms}; je Bild {w, h, ax, ay, p64}.
// NK12c5: arten[].fein (1, 2 oder 4) = so viele Bildpunkte je Punkt der Karte, für das gefangene Tier im Käfigwagen auf 2× und 4×; ohne Angabe wie immer.
// Gleicher Wunsch = gleiche Bilder (fester Seed je Art). Kosten: einmal je Art beim ersten Sichten, 5–25 ms im Kampfkern, im Hauptkern nichts außer dem Ablegen.
'use strict';
(function(G){
var F=3.5,CMPX=8.2,SEED=0x54344c;
function hz(s){var h=SEED;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x9e3779b1)>>>0;return h}
// Zeichner je Grundform: Tier erzeugen, Akteur im Stehen, Größe (Einheiten), Maßstab-Konstante
var ART={
 baer:{da:function(){return G.BAER&&G.BAER.draw&&G.BAER.COATS},tier:function(s,seed){return G.BAER.create(s,seed)},
  akteur:function(D){return G.BAER.actor(D,'stand')},sz:function(D,a){return(a.P||(a.P=G.BAER.params(D))).sz},cm:function(){return G.BAER.CM},
  male:function(g,D,a,x,y,k,face){G.BAER.draw(g,a,x,y,k,face,{time:0,noShadow:true})}},
 katze:{da:function(){return G.KATZE&&G.KATZE.draw&&G.KATZE.COATS},tier:function(s,seed){return G.KATZE.create(s,seed)},
  akteur:function(D){return G.KATZE.actor(D,'stand')},sz:function(D){return G.KATZE.szOf(D,G.KATZE.shapeOf(D))},cm:function(){return G.KATZE.CM},
  male:function(g,D,a,x,y,k,face){G.KATZE.draw(g,a,x,y,k,face,{time:0,noShadow:true})}},
 hund:{da:function(){return G.DOG&&G.DOG.draw&&G.DOG.params},tier:function(s,seed){return G.DOG.create(s,seed)},
  akteur:function(D){return{dog:D,P:G.DOG.params(D),id:null,g:{dead:false,name:D.name},team:0,mode:'stand',clock:1,duration:1,cyc:0,moveSpeed:0,wounds:[],gore:{},bleed:{},
   mouthBlood:0,energy:100,hit:0,z:0,spray:[],a:0,down:false,raceStretch:1}},sz:function(){return 1},cm:function(){return 180/81},      // wie hundblatt.js; 81 Einheiten = 180 cm wie Bär und Katze
  male:function(g,D,a,x,y,k,face){G.DOG.draw(g,a,x,y,k,face,{time:0,noShadow:true,pool:false})}}};
// ein Bild: groß malen (F-fach), weich verkleinern, Palette; Anker = Mitte der Körperbreite am Boden
function bild(Z,D,a,face,pal,nah,fein){var k=F/CMPX*(fein||1)*Z.cm(),sz=Z.sz(D,a),RW=Math.ceil(200*sz*k/F)*F+28,RH=Math.ceil(110*sz*k/F)*F+16,
  c=new G.OffscreenCanvas(RW,RH),g=c.getContext('2d'),qw=Math.ceil(RW/F),qh=Math.ceil(RH/F),q=new G.OffscreenCanvas(qw,qh),kq=q.getContext('2d',{willReadFrequently:true}),FX=RW/2,FY=RH-8;
 Z.male(g,D,a,FX,FY,k,face);
 kq.imageSmoothingEnabled=true;kq.imageSmoothingQuality='high';kq.drawImage(c,0,0,RW,RH,0,0,qw,qh);
 var d=kq.getImageData(0,0,qw,qh).data,m=new Uint8Array(qw*qh).fill(255),x0=qw,x1=-1,y0=qh,y1=-1,x,y;
 for(y=0;y<qh;y++)for(x=0;x<qw;x++){var p=(y*qw+x)*4;if(d[p+3]<=96)continue;var key=(d[p]<<16)|(d[p+1]<<8)|d[p+2],n=nah[key];if(n===undefined)n=nah[key]=pal(d[p],d[p+1],d[p+2]);
  m[y*qw+x]=n;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 if(x1<0)return null;var w=x1-x0+1,h=y1-y0+1,p64=new Uint8Array(w*h);
 for(y=0;y<h;y++)for(x=0;x<w;x++)p64[y*w+x]=m[(y0+y)*qw+x0+x];
 return{w:w,h:h,ax:Math.round(w/2),ay:Math.min(h-1,Math.max(0,Math.round(FY/F)-y0)),p64:p64}}
function blatt(S64,w){if(typeof G.OffscreenCanvas!=='function')throw new Error('OffscreenCanvas fehlt');
 var t0=G.performance.now(),palName=(w&&w.palette)||S64.PALETTE,pal=function(r,g,b){return S64.naechste(r,g,b,palName)},nah={},aus=[];
 ((w&&w.arten)||[]).slice(0,8).forEach(function(e){try{var Z=ART[e.datei];if(!Z)throw new Error('Grundform '+e.datei);if(!Z.da())throw new Error(e.datei+' fehlt (1.0)');
   var D=Z.tier(String(e.sorte),hz(String(e.id))),a=Z.akteur(D),B=[1,-1].map(function(face){var b=bild(Z,D,a,face,pal,nah,e.fein);if(!b)throw new Error('leer');return b});
   aus.push({id:String(e.id),bilder:B})}catch(x){aus.push({id:String(e&&e.id),fehler:String(x&&x.message||x)})}});
 return{blaetter:aus,ms:Math.round(G.performance.now()-t0)}}
G.AT3Wildblatt={blatt:blatt,CMPX:CMPX,ART:Object.keys(ART)};
})(typeof self!=='undefined'?self:globalThis);
