// NW304 Herring Net (Netz 1). Vorbild: Treibnetz der Heringsfischer: ein langer Vorhang aus feinen Maschen, kaum 2,5 cm weit, oben am Kopfseil eine Reihe Korkschwimmer, unten ein beschwertes Seil. In den Maschen hängen noch die Schuppen vom letzten Fang und blitzen.
(function(){
// Tuch zwischen Kopfseil und Bleiseil, beide hängen durch; die Seiten sind eingezogen
const oben=x=>Math.round(-12+3*Math.sin((x+25)*Math.PI/25)),unten=x=>Math.round(11+2.4*Math.cos((x+4)*Math.PI/17)),links=y=>Math.round(-23+2.5*Math.cos(y*Math.PI/26)),rechts=y=>Math.round(24-2.5*Math.cos(y*Math.PI/26));
const SCHUPPEN=[[-17,-5],[-9,6],[-3,-7],[5,8],[9,-3],[15,5],[18,-9],[-13,2],[1,2],[-19,9]];
AT3ARSENALBILD.neu('nw304',{
 satz:'Washed twice. Your enemy will still smell you coming.',
 spitze:24,
 flaechen:[[-24,-17,49,33]],
 male(z,q){const R='#22282a',S='#9fb0a4',H='#d3ded0',D='#5d7068',W='#6e5636',T='#c7a56c',V='#edd19a',X='#8a6638',B='#6f7a80',K='#c3cfd3',A='#e9f4f7',C='#8fb6c6';
  // feine Rautenmaschen
  for(let y=-15;y<14;y++)for(let x=links(y);x<=rechts(y);x++){if(y<=oben(x)||y>=unten(x))continue;const a=((x+y)%5+5)%5===0,b=((x-y)%5+5)%5===0;if(a&&b)z.pix(x,y,H);else if(a)z.pix(x,y,S);else if(b)z.pix(x,y,D)}
  // Seitenseile
  for(let y=-9;y<12;y++){z.pix(links(y),y,W);z.pix(rechts(y),y,W)}
  // Kopfseil und Bleiseil
  for(let x=-22;x<=23;x++){z.pix(x,oben(x)+1,R);z.pix(x,oben(x),(x&3)<2?T:X);z.pix(x,unten(x)+1,R);z.pix(x,unten(x),(x&3)<2?X:W)}
  // Korkschwimmer oben, runde Scheiben
  for(let x=-21;x<=22;x+=7){const y=oben(x);z.rect(x-1,y-3,4,7,R);z.rect(x-2,y-2,6,5,R);z.rect(x-1,y-2,4,5,T);z.line(x-1,y-2,x+1,y-2,V);z.pix(x-1,y-1,V);z.line(x+2,y,x+2,y+2,X);z.pix(x,y+1,X)}
  // kleine Bleie unten
  for(let x=-18;x<=20;x+=6){const y=unten(x);z.rect(x-1,y-1,4,4,R);z.rect(x,y,2,2,B);z.pix(x,y,K)}
  // hängen gebliebene Schuppen
  for(const [x,y] of SCHUPPEN){z.pix(x,y,A);z.pix(x+1,y,C);z.pix(x,y+1,C)}}
});
})();
