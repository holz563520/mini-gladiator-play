// WAS DIE DATEI TUT: TH6b (TOTENHALLE_FAHRPLAN.md): Bildstreifen des Freiwilligen, den Grom im Intro der Halle der Toten durchteilt. Läuft nur im Rechenkern feldkern.js (Auftrag 'opferbild', erst beim ersten Auftrag geladen).
// Derselbe Zeichner wie 1.0 (smith-wrath.js): splitPiece teilt die Figur am Gürtel, fallTimer lässt sie umkippen, traderPose zieht den Oberkörper Arm für Arm weiter. Alles mit Blick nach links (zur Treppe).
// Zellen 104 × 76, Fußpunkt 70/68. Zeile 0 Oberkörper: kippen 0–9, sterbend 10, tot 11 · Zeile 1 Oberkörper kriecht 0–11 (ein Zug je Arm) · Zeile 2 Beine: kippen 0–9, liegen 10 · Zeile 3 ganzer Mann: ängstlich nach rechts 0, nach links 1.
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
 return{bild:c.transferToImageBitmap(),cw:CW,ch:CH,ax:AX,ay:AY,n:N}}
})(self);
