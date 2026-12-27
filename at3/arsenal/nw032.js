// NW032 Barong (Kurzschwert 3+). Vorbild: Barong der Tausug und Sama, Sulu-Inseln, 19. Jh.: kurze, schwere Klinge als breites Blatt mit dickem Rücken und nur einer Schneide, keine Parierstange, lange Silberhülse mit Ringen, Knauf aus hellem Wurzelholz als Kopf eines Kakadus mit Haube und Schnabel.
// Regel 9: Der Knauf ist 13 hoch und das Blatt 11 breit, weil man den Barong genau an Kakadu und Blattform erkennt.
AT3ARSENALBILD.neu('nw032',{
 satz:'The bird on the grip has seen everything. It repeats most of it.',
 spitze:38,
 flaechen:[[9,-6,29,13]],
 male(z,q){const R='#1d1f21',M='#8b989d',L='#b4c0c3',H='#f2f8f6',D='#4c595f',K='#6c7a80',S='#cfd8da',G='#8e9a9f',T='#5c686e',W='#d8a968',V='#f2d49c',X='#99683a',B='#6b4426';
  // Silberhülse: glatt mit geflochtenen Ringen
  z.rect(-9,-2,18,5,R);z.rect(-8,-1,17,3,S);z.line(-8,-1,8,-1,H);z.line(-8,1,8,1,G);for(const x of [-6,-2,2,6]){z.line(x,-2,x,2,T);z.pix(x,-1,H);z.pix(x+1,0,G)}
  // Knauf: Kakadu, Haube steht nach hinten oben, der Schnabel hakt nach unten
  z.poly([[-8,-3],[-11,-4],[-13,-6],[-17,-8],[-20,-8],[-18,-5],[-21,-5],[-19,-2],[-20,1],[-19,5],[-16,7],[-14,7],[-14,5],[-15,4],[-13,3],[-8,4]],R);
  z.poly([[-9,-2],[-12,-3],[-14,-5],[-17,-7],[-18,-7],[-16,-4],[-18,-4],[-17,-2],[-18,1],[-18,4],[-16,6],[-15,6],[-16,4],[-14,2],[-9,3]],W);
  z.line(-17,-7,-13,-4,V);z.line(-12,-3,-9,-2,V);z.line(-17,-3,-15,-2,V);z.line(-13,2,-9,2,X);z.line(-16,-4,-14,-3,B);z.rect(-15,-2,3,3,V);z.pix(-14,-1,R);z.rect(-18,2,3,2,B);z.rect(-18,4,2,1,B);z.rect(-17,5,2,1,B);z.pix(-16,6,B);z.pix(-18,2,'#a3683c');z.pix(-18,3,'#a3683c');z.line(-11,-1,-10,1,X);
  // Blatt: am Griff schmal, größte Breite vor der Mitte, Rücken flacher als die Schneide
  z.poly([[8,-3],[13,-4],[20,-5],[27,-4],[33,-2],[38,0],[38,1],[34,3],[29,5],[23,6],[17,6],[12,4],[8,3]],R);
  z.poly([[9,-2],[13,-3],[20,-4],[27,-3],[33,-1],[37,0],[37,1],[33,2],[28,4],[23,5],[17,5],[12,3],[9,2]],M);
  // dicker Rücken, Faltenmuster im Stahl, breiter Schliff
  z.line(9,-2,13,-3,D);z.line(13,-3,20,-4,D);z.line(20,-4,26,-3,D);z.line(27,-3,33,-1,K);z.line(10,-1,20,-2,K);z.line(20,-2,29,-1,K);
  z.line(12,1,17,2,K);z.line(17,2,21,1,K);z.line(21,1,26,1,K);z.line(26,1,31,0,K);z.pix(15,0,L);z.pix(19,-1,L);z.pix(23,-1,L);z.pix(27,0,L);z.line(13,2,17,3,L);z.line(18,3,24,3,L);z.line(25,2,31,1,L);
  z.line(10,2,12,2,H);z.line(12,3,16,4,H);z.line(17,4,23,4,H);z.line(24,4,28,3,H);z.line(29,3,33,1,H);z.line(33,1,37,0,H);
  // Bund, wo die Klinge aus der Hülse kommt
  z.rect(7,-3,3,7,R);z.rect(8,-2,1,5,S);z.pix(8,-2,H)}
});
