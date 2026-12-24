// NW161 Mason's Mistake (Hammer 0). Vorbild: Fäustel der Steinmetzen: kurzer schwerer Eisenklotz mit zwei quadratischen Schlagbahnen, leicht zur Hand hin gebogen, die Bahnen vom Meißel blank und breit geklopft. Der Fehler: An den kurzen Stiel ist mit Strick ein viel zu langer krummer Ast angesetzt, der vorn noch aus dem Auge ragt.
AT3ARSENALBILD.neu('nw161',{
 satz:'Measured once. Swung twice.',
 spitze:40,
 flaechen:[[23,-11,14,7],[23,5,14,7]],
 male(z,q){const R='#201c1a',M='#5f676a',L='#7f898b',H='#c9d2d0',D='#42494c',X='#2f3537',B='#e4eae5',W='#a8804f',V='#d4b07a',S='#75552f',A='#6f5a41',G='#95805f',K='#4c3b2a',T='#d8c69a',N='#97834f',P='#d9d5c6';
  // angesetzter Ast: krumm, Rinde, Aststummel, hinten schief abgesägt
  z.poly([[-23,1],[-22,-1],[-17,-1],[-10,-3],[4,-3],[4,3],[-9,3],[-16,5],[-22,5],[-23,4]],R);z.poly([[-18,-1],[-17,-5],[-15,-5],[-14,-2]],R);
  z.poly([[-22,1],[-21,0],[-16,0],[-9,-2],[4,-2],[4,2],[-10,2],[-17,4],[-22,4]],A);z.rect(-17,-4,2,4,A);z.pix(-17,-4,V);z.pix(-16,-4,V);
  z.line(-20,0,-17,0,G);z.line(-16,0,-10,-2,G);z.line(-9,-2,3,-2,G);z.line(-21,3,-17,3,K);z.line(-16,3,-10,1,K);z.line(-9,1,3,1,K);z.rect(-22,1,1,3,V);
  for(const [x,y] of [[-19,1],[-18,2],[-12,0],[-11,0],[-5,-1],[-4,0],[1,0]])z.pix(x,y,K);
  // der eigentliche Stiel: kurz, helle Esche, mit Maßkerben des Meisters
  z.rect(4,-2,36,5,R);z.rect(4,-1,35,3,W);z.line(4,-1,38,-1,V);z.line(4,1,38,1,S);for(const x of [17,19,21,23])z.pix(x,-1,R);z.pix(23,0,R);
  // Strickbund über der Nahtstelle, ein loses Ende
  z.rect(1,-4,12,8,R);z.rect(2,-3,10,6,N);for(let x=2;x<12;x+=2)z.line(x,2,x+1,-3,T);z.line(5,-3,9,2,R);z.line(9,3,11,6,R);z.line(8,3,10,6,T);
  // Kopf: vierkantiges Eisen, zur Hand gebogen, Zeile für Zeile
  const weg=y=>Math.round(y*y/60);
  for(let y=-11;y<=11;y++){const o=weg(y),e=Math.abs(y)===11,b=Math.abs(y)>=9?1:0;z.rect(27-o-b+(e?1:0),y,11+2*b-(e?2:0),1,R)}
  for(let y=-10;y<=10;y++){const o=weg(y),b=Math.abs(y)>=9?1:0,x=28-o-b,w=9+2*b;z.rect(x,y,w,1,M);z.rect(x,y,2,1,L);z.rect(x+w-3,y,3,1,D);z.pix(x+w-1,y,X);if(Math.abs(y)<9)z.pix(x+1,y,H)}
  // blanke, gestauchte Schlagbahnen mit Fase und Bart
  z.rect(26,-10,9,1,B);z.rect(26,-9,10,1,L);z.rect(26,10,9,1,B);z.rect(26,9,10,1,L);
  // Auge: der Stiel geht durch, vorn Keil und Überstand
  z.rect(28,-3,9,1,X);z.rect(28,3,9,1,H);z.pix(32,-6,X);z.pix(33,-6,X);z.pix(32,6,X);z.pix(31,-7,P);z.pix(30,7,P);z.pix(33,5,P);
  z.rect(38,-1,1,3,W);z.pix(38,0,D);z.pix(38,-1,V)}
});
