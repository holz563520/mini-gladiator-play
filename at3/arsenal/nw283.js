// NW283 Francisca (Wurfaxt 1). Vorbild: fränkische Wurfaxt, 5.–7. Jh.: der eiserne Kopf ist ein einziger Bogen, die Oberkante schwingt s-förmig zur weit hochgezogenen vorderen Spitze, die Unterkante ist wie ein Ellbogen gehöhlt; kurzer, nach vorn dicker werdender Holzstiel ohne Nacken.
AT3ARSENALBILD.neu('nw283',{
 satz:'It bounces. Nobody knows where. That is the tactic.',
 spitze:31,
 flaechen:[[13,6,18,13]],
 male(z,q){const R='#1d2428',M='#7d8a90',N='#9facb0',H='#e6edeb',D='#525f66',S='#b8c3c4',O='#2a1b12',W='#80552f',V='#b58450',X='#573720',L='#b9a06c',T='#75603a',F='#8a4d2e';
  // Stiel: kurz, hinten schmal, zum Kopf hin dicker, Ende leicht nach unten gezogen
  z.poly([[-13,0],[-11,-2],[0,-2],[19,-3],[21,-2],[21,2],[19,3],[0,2],[-9,3],[-12,4]],O);
  z.poly([[-12,0],[-10,-1],[0,-1],[19,-2],[20,-1],[20,1],[18,2],[0,1],[-9,2],[-11,3]],W);
  z.line(-10,-1,0,-1,V);z.line(1,-1,13,-2,V);z.pix(8,0,X);z.pix(4,1,X);z.pix(11,1,X);
  // zwei Schnurwickel, Kerben für getroffene Schilde
  for(const x of [-7,-4,2,5]){z.line(x,-2,x,2,L);z.pix(x+1,-1,T);z.pix(x+1,1,T)}
  // Kopf: ein Bogen vom Schaftloch zur Schneide, vordere Spitze weit hochgezogen
  z.poly([[12,-3],[14,-5],[19,-5],[22,-3],[23,1],[24,5],[26,8],[30,10],[31,11],[31,12],[28,15],[23,18],[17,19],[14,18],[13,17],[16,14],[17,10],[16,6],[13,3]],R);
  z.poly([[13,-3],[15,-4],[19,-4],[21,-2],[22,2],[23,6],[25,9],[29,11],[30,12],[27,14],[22,17],[17,18],[15,17],[17,14],[18,10],[17,6],[14,2]],M);
  // Licht auf der Oberkante, Schatten im Ellbogen, Schaftloch mit Keil
  z.line(15,-4,19,-4,N);z.line(20,-3,21,1,N);z.line(21,2,23,7,S);z.line(24,8,28,11,S);
  z.line(14,1,17,6,D);z.line(17,7,17,12,D);z.line(16,14,15,16,D);
  z.line(19,3,20,8,N);z.line(20,9,22,12,N);z.pix(19,11,D);z.pix(22,10,D);z.pix(16,-1,F);z.pix(18,1,F);
  z.rect(21,-1,1,2,V);z.line(14,-2,14,1,D);
  // Schneide: blank geschliffen, davor ein matter Streifen
  z.line(17,16,22,15,S);z.line(22,15,27,12,S);z.line(15,17,18,17,H);z.line(18,17,22,16,H);z.line(22,16,27,13,H);z.line(27,13,30,11,H)}
});
