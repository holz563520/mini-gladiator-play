// WAS DIE DATEI TUT: TH6b (TOTENHALLE_FAHRPLAN.md): Bildstreifen des Freiwilligen, den Grom im Intro der Halle der Toten durchteilt. Läuft nur im Rechenkern feldkern.js (Auftrag 'opferbild', erst beim ersten Auftrag geladen).
// Derselbe Zeichner wie 1.0 (smith-wrath.js): splitPiece teilt die Figur am Gürtel, fallTimer lässt sie umkippen, traderPose zieht den Oberkörper Arm für Arm weiter. Alles mit Blick nach links (zur Treppe).
// Zellen 104 × 76, Fußpunkt 70/68. Zeile 0 Oberkörper: kippen 0–9, sterbend 10, tot 11 · Zeile 1 Oberkörper kriecht 0–11 (ein Zug je Arm) · Zeile 2 Beine: kippen 0–9, liegen 10 · Zeile 3 ganzer Mann: ängstlich nach rechts 0, nach links 1.
// geist() (TH6c): der Geist beim Aufräumen, eingefärbt wie KK.geisterbild (kampfkern.js), Blick nach rechts, Zellen 100 × 92, Fußpunkt 40/86, drei Zeilen Schwaden. Spalten: ruhig 0, ziehen 1, bücken und greifen 2,
//   ausholen 3–6, werfen 7–13, zeigen 14, Arme hochreißen 15, treten 16–19, Hand vors Gesicht 20.
// Schatten der 1.0-Figur liegen beim Liegenden an der falschen Stelle: halb durchsichtige Punkte fallen weg, die Bühne malt eigene. Verbraucht keinen Spielzufall.
(function(G){'use strict';
var CW=104,CH=76,AX=70,AY=68,N=12;
G.AT3OPFERBILD=function(M,g0){var rng=M.s.rng,P=Math.PI,g=JSON.parse(JSON.stringify(g0)),tot=JSON.parse(JSON.stringify(g0)),c=new G.OffscreenCanvas(CW*N,CH*4),k=c.getContext('2d',{willReadFrequently:true});tot.dead=true;
 function zelle(r,i,x){k.save();k.beginPath();k.rect(i*CW,r*CH,CW,CH);k.clip();k.translate(i*CW+AX,r*CH+AY);
  try{(M.renderForgeActors||M.renderLudusActors)(k,[Object.assign({g:g,id:'th-opfer',team:1,ammo:0,energy:100,index:0,baseX:0,baseY:0,x:0,y:0,a:P,fallSide:1,state:'idle',moveSpeed:0,phase:0,bloodMarks:{}},x)])}finally{k.restore()}}
 try{var i;for(i=0;i<10;i++){zelle(0,i,{splitPiece:'upper',facePain:1,fallTimer:2.1-i*.05,fallDuration:2.1});zelle(2,i,{splitPiece:'lower',fallTimer:2.1-i*.05,fallDuration:2.1})}
  zelle(0,10,{splitPiece:'upper',down:true,facePain:1});zelle(0,11,{splitPiece:'upper',down:true,g:tot});zelle(2,10,{splitPiece:'lower',down:true,g:tot});
  for(i=0;i<12;i++)zelle(1,i,{splitPiece:'upper',down:true,facePain:1,traderPose:i<6?'point':'pat',gest:i/12*2*P,phase:i/12*2*P});
  zelle(3,0,{a:0,facePain:.8,retreat:1});zelle(3,1,{facePain:.8,retreat:1});
  var q=k.getImageData(0,0,c.width,CH*3),d=q.data;for(i=3;i<d.length;i+=4)if(d[i]<150)d[i]=0;k.putImageData(q,0,0)}
 finally{M.s.rng=rng}
 // Mitte der liegenden Stücke, gemessen vom Fußpunkt: darum drehen sie sich beim Werfen
 function mitte(sp,z){var x0=1e9,x1=-1,y0=1e9,y1=-1,x,y;for(y=0;y<CH;y++)for(x=0;x<CW;x++)if(d[((z*CH+y)*c.width+sp*CW+x)*4+3]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return[(x0+x1)/2-AX,(y0+y1)/2-AY]}
 var mo=mitte(11,0),mu=mitte(10,2);
 return{mo:mo,mu:mu,bild:c.transferToImageBitmap(),cw:CW,ch:CH,ax:AX,ay:AY,n:N}}
G.AT3OPFERBILD.geist=function(M,g0){var rng=M.s.rng,W=100,H=92,X0=40,Y0=86,n=21,f,i,x,y,c=new G.OffscreenCanvas(W*n,H),k=c.getContext('2d',{willReadFrequently:true}),g=JSON.parse(JSON.stringify(g0)),L=[{},{traderPose:'pull',gest:.3},{traderPose:'pull',gest:.3,kneeTimer:1,kneeDuration:2,kneeRise:.4}];
 for(i=0;i<4;i++)L.push({technique:'overhead',windMax:.3,wind:.3*(1-i/4)});for(i=0;i<7;i++)L.push({swingKind:'slash',swingMax:.25,swing:.25*(1-i/7)});L.push({traderPose:'point',gest:1},{state:'celebrate',phase:1,facePain:1});for(i=0;i<4;i++)L.push({kickTimer:.48*(1-i/4)});L.push({forgePose:'throw'});
 try{L.forEach(function(a,i){k.save();k.beginPath();k.rect(i*W,0,W,H);k.clip();k.translate(i*W+X0,Y0);try{(M.renderForgeActors||M.renderLudusActors)(k,[Object.assign({g:g,id:'th-geist-opfer',team:1,ammo:0,energy:100,index:0,baseX:0,baseY:0,x:0,y:0,a:0,state:'idle',moveSpeed:0,phase:0,bloodMarks:{}},a)])}finally{k.restore()}})}finally{M.s.rng=rng}
 var B=[[0,20,34,66],[70,58,100,160],[140,126,180,232],[235,232,247,255]],BW=W*n,d=k.getImageData(0,0,BW,H).data,t=new G.OffscreenCanvas(BW,H*3),z=t.getContext('2d'),o=z.createImageData(BW,H*3),a=o.data;
 function voll(q,y){return q>=0&&q<BW&&y>=0&&y<H&&d[(y*BW+q)*4+3]>150}
 for(f=0;f<3;f++)for(y=0;y<H;y++)for(x=0;x<BW;x++){var h=Y0-y,sx=x,al=1,zx=x%W;if(h<-1)continue;if(h<20){var u=(20-h)/20,v=Math.round(Math.sin(y*.55+f*2.09)*2.6*u);if(zx+v<0||zx+v>=W)continue;sx=x+v;al=Math.pow(Math.max(0,h+1)/21,.8);if(((zx*7+y*13+f*5)*2654435761>>>0)/4294967296<u*.62)continue}
  var q=(y*BW+sx)*4,j=((f*H+y)*BW+x)*4;if(d[q+3]<150){if(h>6&&(voll(sx-1,y)||voll(sx+1,y)||voll(sx,y-1)||voll(sx,y+1))){a[j]=196;a[j+1]=228;a[j+2]=255;a[j+3]=Math.round(92*al)}continue}
  var l=d[q]*.3+d[q+1]*.59+d[q+2]*.11,b=0;while(b<2&&l>B[b+1][0])b++;var A=B[b],C=B[b+1],w=Math.max(0,Math.min(1,(l-A[0])/(C[0]-A[0])));for(i=0;i<3;i++)a[j+i]=(A[i+1]+(C[i+1]-A[i+1])*w)*.86+d[q+i]*.14;a[j+3]=Math.round(196*al)}
 z.putImageData(o,0,0);return{bild:t.transferToImageBitmap(),cw:W,ch:H,ax:X0,ay:Y0}};
})(self);
