// NW263 Pilum (Wurfspieß 1). Vorbild: schweres Pilum der Legion, rund 2 m: Eschenschaft mit eisernem Schuh, vorn ein dicker Holzkeil mit zwei Nieten und Eisenzwinge, darin die fingerdünne lange Eisenstange mit kleiner Pyramidenspitze.
AT3ARSENALBILD.neu('nw263',{
 satz:'Throw once. After that it is his problem.',
 spitze:50,
 flaechen:[[22,-3,28,7]],
 male(z,q){const R='#241a14',W='#9a6a3c',V='#cf9f63',X='#6b4526',M='#a9b4b8',K='#eef4f5',D='#566167',L='#5a2f22',H='#8a4d36';
  // Eisenschuh am Ende
  z.poly([[-20,0],[-15,-2],[-13,-2],[-13,2],[-15,2],[-20,1]],R);z.line(-18,0,-14,0,M);z.line(-15,-1,-14,-1,K);
  // Eschenschaft
  z.rect(-13,-2,22,5,R);z.rect(-13,-1,22,3,W);z.line(-12,-1,8,-1,V);z.line(-12,1,8,1,X);z.pix(-10,0,X);
  // Lederwicklung an der Hand
  z.rect(-6,-2,12,5,R);z.rect(-6,-1,12,3,L);for(let x=-5;x<6;x+=3)z.line(x,-1,x+1,1,H);
  // Holzklotz: ein langer Keil, hinten kantig, vorn schmal, darin die Eisenzunge mit zwei Nieten; davor die Zwinge
  z.poly([[8,-2],[9,-4],[20,-3],[20,3],[9,4],[8,2]],R);
  z.rect(9,-3,6,7,W);z.rect(15,-2,5,5,W);z.line(9,-3,14,-3,V);z.line(15,-2,19,-2,V);z.line(9,3,14,3,X);z.line(15,2,19,2,X);
  z.rect(11,0,9,1,D);z.pix(12,0,K);z.pix(17,0,K);
  z.rect(19,-3,4,7,R);z.rect(20,-2,2,5,D);z.rect(20,-2,1,3,K);
  // lange dünne Eisenstange
  z.rect(22,-1,22,3,R,true);z.line(22,0,44,0,M,true);for(const x of [24,25,31,32,38])z.pix(x,0,K,true);
  // Pyramidenspitze
  z.poly([[41,0],[42,-3],[44,-3],[50,0],[44,3],[42,3]],R,true);z.poly([[42,0],[43,-2],[44,-2],[49,0],[44,2],[43,2]],M,true);
  z.line(43,-2,48,0,K,true);z.line(43,1,46,1,D,true);z.line(43,2,44,2,D,true)}
});
