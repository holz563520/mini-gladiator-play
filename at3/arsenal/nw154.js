// NW154 Seven Sins (Streitkolben 4+). Erfunden, Bauart nach den Flügelkolben des 15. und 16. Jh. (Italien, Deutschland): sieben Blätter rund um ein Stahlrohr, jedes mit einem anderen Rand: oben Sägezähne, unten drei Haken, schräg nach vorn vergoldete Wellen und kupferne Zinnen, zum Betrachter eine gekerbte Schneide; die zwei hinteren zeigen nur ihre Dornen. Am Schaft sieben Ringe.
AT3ARSENALBILD.neu('nw154',{
 satz:'Seven different edges. Most men only get to know two.',
 spitze:37,
 flaechen:[[14,-13,23,27]],
 male(z,q){const R='#17191d',M='#8b9aa4',L='#bccad1',H='#f4fbfc',D='#52606a',b='#4b6d8c',B='#2f4a66',h='#a9cbe0',G='#c8963a',C='#f6dc8e',S='#855d20',K='#a8553a',k='#6a2f22',c='#e29a72',N='#2a2023',n='#4d3a3c';
  // Schaft: schwarzes Leder mit Golddraht, davor blankes Rohr mit sieben Ringen
  z.rect(-13,-2,29,5,R);z.rect(-12,-1,27,3,M);z.line(-12,-1,14,-1,H);z.line(-12,1,14,1,D);
  z.rect(-9,-2,14,5,R);z.rect(-9,-1,14,3,N);for(let x=-8;x<4;x+=3){z.line(x,1,x+2,-1,G);z.pix(x+1,-1,n)}
  for(const x of [-11,-9,4,6,8,10,12]){z.pix(x,-1,C);z.pix(x,0,G);z.pix(x,1,S)}
  // Knauf: kleiner Stahlkegel mit Goldknopf
  z.poly([[-16,-3],[-14,-4],[-12,-3],[-12,4],[-14,5],[-16,4]],R);z.rect(-15,-2,3,5,M);z.line(-15,-2,-13,-2,H);z.line(-15,2,-13,2,D);z.rect(-18,-1,3,3,R);z.rect(-17,-1,2,3,G);z.pix(-17,-1,C);
  // die zwei hinteren Blätter: nur je ein Dorn schaut vorn hervor
  for(const s of [-1,1]){z.poly([[32,s*2],[37,s*4],[37,s*6],[31,s*5]],R);z.line(33,s*4,35,s*5,D)}
  // oberes Blatt: Sägezähne, nach vorn geneigt, am Hals schmal
  z.poly([[14,-1],[17,-6],[20,-11],[21,-8],[25,-13],[26,-10],[30,-14],[31,-10],[35,-13],[35,-6],[33,-1]],R);
  z.poly([[16,-2],[18,-6],[19,-9],[20,-7],[24,-11],[25,-8],[29,-12],[30,-9],[34,-11],[34,-6],[32,-2]],M);
  z.line(18,-6,19,-9,H);z.line(21,-8,24,-11,H);z.line(26,-9,29,-12,H);z.line(31,-10,34,-11,H);z.line(21,-7,32,-8,L);z.line(24,-10,24,-8,D);z.line(29,-11,29,-9,D);z.line(34,-10,34,-7,D);
  // unteres Blatt: gebläut, drei Haken nach hinten
  z.poly([[14,1],[33,1],[36,6],[36,10],[33,13],[29,13],[31,10],[28,8],[27,11],[23,12],[25,8],[22,7],[20,10],[16,10],[18,6]],R);
  z.poly([[16,2],[32,2],[35,6],[35,10],[32,12],[32,9],[28,7],[26,10],[25,11],[26,7],[22,6],[19,9],[18,9],[19,5]],b);
  z.line(35,6,35,9,h);z.line(34,10,32,12,h);z.line(28,7,26,10,h);z.line(21,7,18,9,h);z.line(20,5,33,6,B);
  // schräg oben: dunkler Stahl, der Wellenrand vergoldet
  z.poly([[14,0],[17,-3],[19,-5],[21,-4],[23,-6],[25,-6],[27,-4],[29,-6],[31,-6],[33,-4],[34,-5],[34,0]],R);
  z.poly([[16,0],[18,-3],[19,-4],[21,-3],[23,-5],[25,-5],[27,-3],[29,-5],[31,-5],[33,-3],[33,0]],D);
  for(const [x,y] of [[18,-3],[19,-4],[20,-3],[21,-3],[22,-4],[23,-5],[24,-5],[25,-4],[26,-3],[27,-3],[28,-4],[29,-5],[30,-5],[31,-4],[32,-3],[33,-3]])z.pix(x,y,y<-3?C:G);z.line(22,-2,32,-2,M);
  // schräg unten: dunkler Stahl mit Zinnen, Kante aus Kupfer
  z.poly([[14,0],[34,0],[35,3],[18,3]],R);for(const x of [20,25,30])z.rect(x-1,3,5,3,R);
  z.rect(18,1,15,2,'#3a4650');for(const x of [20,25,30]){z.rect(x,3,3,1,'#3a4650');z.line(x,4,x+2,4,c)}z.line(18,2,19,2,K);z.pix(23,2,K);z.pix(24,2,K);z.pix(28,2,K);z.pix(29,2,K);
  // vorderstes Blatt: nur die gekerbte Schneide
  z.rect(14,-1,22,3,R);z.line(15,0,34,0,H);for(const x of [18,22,26,30])z.pix(x,0,D);
  // Ring am Hals, vergoldete Mutter an der Spitze
  z.rect(13,-3,3,7,R);z.rect(14,-2,1,5,G);z.pix(14,-2,C);z.pix(14,2,S);z.poly([[33,-3],[35,-3],[37,-1],[37,2],[35,4],[33,4]],R);z.rect(34,-2,2,5,G);z.rect(36,-1,1,3,G);z.line(34,-2,35,-2,C);z.line(34,2,35,2,S)}
});
