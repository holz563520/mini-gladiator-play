// NW008 Cinquedea (Dolch 2+). Vorbild: Cinquedea aus Ferrara und Bologna, spätes 15. Jh.: Klinge am Heft fünf Finger breit, schnurgerades Dreieck, Hohlkehlen in Reihen (erst vier, dann drei, dann zwei), Heft aus Elfenbein mit durchbrochenen Bronzerosetten, flacher Bogenknauf, Parier wie ein Schnurrbart zur Klinge gebogen.
// Regel 9: Klinge am Heft 13 breit auf 19 Länge, weil genau diese fünf Finger das Stück ausmachen; Griff und Parier bleiben schmal.
AT3ARSENALBILD.neu('nw008',{
 satz:'Five fingers wide. Counted by a man who now has four.',
 spitze:28,
 flaechen:[[10,-6,18,13]],
 male(z,q){const R='#24221f',M='#a2afb4',L='#ccd6d8',H='#f4faf9',D='#57656c',K='#74838a',E='#e4d5ae',F='#fbf3da',S='#ab935f',B='#b7863a',C='#f3d485',T='#76531f',G='#d6a94c';
  // Knauf: flacher Bogen, so breit wie der Griff, Bronzeband außen herum
  z.poly([[-13,-2],[-11,-4],[-6,-4],[-6,5],[-11,5],[-13,3]],R);z.poly([[-12,-1],[-10,-3],[-7,-3],[-7,4],[-10,4],[-12,2]],B);z.rect(-10,-2,3,5,E);z.line(-12,-1,-10,-3,C);z.line(-10,-3,-8,-3,C);z.line(-11,3,-8,4,T);z.line(-10,-2,-8,-2,F);z.pix(-9,0,B);
  // Griff: Elfenbein, tailliert, drei Rosetten
  z.rect(-7,-2,14,5,R);z.rect(-7,-1,14,3,E);z.line(-7,-1,6,-1,F);z.line(-7,1,6,1,S);z.line(-7,-2,-6,-2,E);z.line(-7,2,-6,2,S);
  for(const x of[-5,0,5]){z.pix(x,0,R);z.pix(x-1,0,G);z.pix(x+1,0,G);z.pix(x,-1,G);z.pix(x,1,G)}
  // Klinge: Dreieck ohne Bauch, von der vollen Breite bis auf den Punkt
  z.poly([[9,-6],[12,-6],[25,-1],[28,0],[28,1],[25,2],[12,7],[9,7]],R);z.poly([[9,-5],[12,-5],[25,0],[27,0],[27,1],[25,1],[12,6],[9,6]],M);
  z.line(11,-5,13,-5,H);z.line(13,-4,24,0,H);z.line(25,0,26,0,H);z.line(11,5,13,5,D);z.line(13,4,24,1,D);
  // Hohlkehlen: vier, drei, zwei, eine; je dunkle Kehle mit heller Kante darunter
  const kehle=(x,b,y)=>{z.line(x,y,x+b-1,y,K);z.pix(x,y,D)};
  z.rect(12,-3,4,7,M);z.line(12,-2,15,-2,L);z.line(12,0,15,0,L);z.line(12,2,15,2,L);for(const y of[-3,-1,1,3])kehle(12,4,y);
  z.line(17,-1,19,-1,L);z.line(17,1,19,1,L);for(const y of[-2,0,2])kehle(17,3,y);
  kehle(21,3,0);z.line(21,-1,23,-1,L);z.line(21,1,22,1,L);
  // vergoldete Gravur am Übergang der Reihen
  z.pix(16,0,G);z.pix(20,0,G);
  // Parier: schlanker Bügel, Enden hängen über die Klinge
  z.poly([[6,-3],[8,-6],[10,-7],[13,-7],[13,-5],[10,-4],[10,5],[13,6],[13,8],[10,8],[8,7],[6,4]],R);z.poly([[7,-2],[9,-5],[10,-6],[12,-6],[9,-3],[9,4],[12,7],[10,7],[8,6],[7,3]],B);z.line(7,-2,9,-5,C);z.line(9,-6,11,-6,C);z.line(8,-1,8,2,C);z.line(8,5,9,6,T);z.line(10,7,11,7,T)}
});
