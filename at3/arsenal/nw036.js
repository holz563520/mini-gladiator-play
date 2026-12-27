// NW036 Butterfly Twin (Kurzschwert 5+). Vorbild: hudiedao („Schmetterlingsschwert“), Kanton, 19. Jh., immer paarweise in einer Scheide: breite, einschneidige Klinge mit geradem Rücken, Kehlung und schräg abfallender Spitze; Handbügel aus Messing, der sich um die Finger schließt, am Rücken ein nach vorn gebogener Fanghaken; gerillter Griff aus dunklem Holz. Hier die Hälfte eines Paars, mit eingelegtem Schmetterling.
// Der Bügel steht weiter ab als eine Parierstange (Regel 9): an ihm und am Haken erkennt man das Vorbild.
AT3ARSENALBILD.neu('nw036',{
 satz:'One of a pair. The other one is still in somebody.',
 spitze:38,
 flaechen:[[11,-4,27,11]],
 male(z,q){const R='#181618',M='#a4b4bc',L='#d3dfe2',H='#fcfffe',D='#566872',K='#7f929b',G='#dda63f',N='#ffeaa6',g='#8c5f1f',W='#46211f',V='#7a3a31',X='#28100f',S='#b63a31',B='#3d8c8a';
  // Handbügel: vom Knauf unter den Fingern entlang zur Klinge, innen offen
  z.poly([[-11,-2],[-7,-2],[-7,3],[-8,5],[-6,7],[4,7],[6,5],[6,-2],[10,-2],[10,6],[7,10],[-7,10],[-11,6]],R);
  z.poly([[-10,-1],[-8,-1],[-8,3],[-9,5],[-6,8],[4,8],[7,5],[7,-1],[9,-1],[9,6],[6,9],[-7,9],[-10,6]],G);
  z.line(-10,-1,-10,5,N);z.line(-5,8,3,8,N);z.line(-8,8,-10,6,g);z.line(-6,9,5,9,g);z.line(9,0,9,5,g);
  // Griff: dunkles Holz mit Längsrillen, vorn und hinten eine Zwinge
  z.rect(-9,-3,17,6,R);z.rect(-8,-2,15,4,W);z.line(-7,-2,6,-2,V);z.line(-7,0,6,0,V);z.line(-7,1,6,1,X);z.rect(-9,-2,2,4,G);z.line(-9,-2,-9,1,N);
  // Klinge, Spalte für Spalte: Rücken gerade, Schneide mit Bauch, Rücken fällt vorn schräg zur Spitze
  const o=x=>x<29?-4:x<31?-3:x<33?-2:x<35?-1:0,u=x=>x<14?3:x<21?4:x<30?5:x<33?4:x<35?3:x<36?2:x<37?1:0;
  for(let x=9;x<38;x++)z.rect(x,o(x)-(x<36?1:0),1,u(x)-o(x)+(x<36?3:x<37?2:1),R);z.pix(37,1,R);
  for(let x=9;x<37;x++){const a=o(x),b=u(x);for(let y=a;y<=b;y++)z.pix(x,y,y===b?H:y===b-1&&b-a>3?L:y===a?(x>28?H:D):M)}z.pix(37,0,H);
  // Kehlung am Rücken
  z.line(12,-3,27,-3,K);z.line(12,-2,28,-2,L);
  // eingelegter Schmetterling: Leib aus Messing, vier Flügel, zwei Fühler
  z.line(20,0,20,3,g);z.pix(20,1,N);z.rect(17,0,3,2,G);z.rect(21,0,3,2,G);z.pix(17,0,N);z.pix(23,0,N);z.pix(18,1,S);z.pix(22,1,S);z.rect(18,2,2,1,G);z.rect(21,2,2,1,G);z.pix(18,3,g);z.pix(22,3,g);z.pix(19,-1,g);z.pix(21,-1,g);
  z.line(27,1,32,1,L);z.pix(13,1,g);z.pix(13,0,g);z.pix(14,1,g);
  // Parierstück mit Fanghaken: steigt am Rücken auf und biegt sich nach vorn
  z.poly([[6,-4],[7,-8],[9,-10],[14,-11],[16,-9],[13,-8],[11,-6],[11,4],[6,4]],R);z.poly([[7,-4],[8,-8],[10,-9],[14,-10],[14,-9],[11,-8],[9,-5],[10,-3],[10,3],[7,3]],G);
  z.line(7,-4,8,-7,N);z.line(9,-9,13,-10,N);z.line(7,-3,7,2,N);z.line(9,-3,9,2,g);z.pix(8,0,B);z.pix(8,-1,'#8fd0c8');z.pix(11,-8,g)}
});
