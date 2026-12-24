// NW001 Bone Awl (Dolch 0). Vorbild: Knochendolche und Pfrieme der Jungsteinzeit (Schweizer Seeufersiedlungen, Themse bei London): ein Mittelfußknochen, der Länge nach gespalten und spitz geschliffen; der Gelenkkopf mit seinen zwei Rollen bleibt als Knauf stehen, vorn liegt die Markhöhle offen.
AT3ARSENALBILD.neu('nw001',{
 satz:'Part of the last owner. The useful part.',
 spitze:27,
 flaechen:[[8,-3,19,6]],
 male(z,q){const R='#2b2118',M='#dcc386',H='#fbf0c8',L='#eddba6',S='#b4935a',D='#866539',T='#4c3722',B='#8b4a30',b='#5c2c1d',h='#b76d4a',P='#fffdf0';
  // Gelenkkopf: zwei Rollen mit Furche dazwischen
  z.poly([[-19,-4],[-17,-5],[-13,-5],[-11,-4],[-9,-3],[-9,4],[-11,4],[-13,6],[-17,6],[-19,4],[-19,2],[-17,1],[-17,0],[-19,-1]],R);
  z.poly([[-18,-2],[-18,-3],[-16,-4],[-14,-4],[-12,-3],[-10,-2],[-10,2],[-12,3],[-14,4],[-16,4],[-18,3],[-18,2],[-16,0],[-18,-1]],M);
  z.line(-17,-4,-14,-4,H);z.line(-18,-3,-18,-2,H);z.line(-16,-3,-13,-3,L);z.line(-17,4,-14,4,D);z.line(-15,3,-12,3,S);z.pix(-18,3,S);
  z.line(-18,0,-15,0,T);z.pix(-14,0,D);z.line(-17,1,-14,1,S);z.pix(-13,-1,S);z.pix(-12,1,D);
  // Schaft des Knochens, in der Mitte tailliert
  z.poly([[-12,-3],[-8,-2],[6,-2],[10,-3],[16,-3],[21,-2],[25,-1],[27,0],[27,1],[23,3],[16,4],[10,5],[6,4],[-8,4],[-12,5]],R);
  z.rect(-11,-1,18,3,M);z.line(-11,-1,6,-1,H);z.line(-11,1,6,1,S);z.pix(-10,-2,L);z.pix(-10,2,S);
  z.poly([[6,-1],[10,-2],[16,-2],[21,-1],[24,0],[26,0],[22,1],[16,2],[10,3],[6,2]],M);
  // aufgespaltene Markhöhle, läuft zur Spitze aus
  z.line(8,0,17,0,T);z.line(10,1,15,1,D);z.line(9,-1,18,-1,L);z.pix(18,0,D);z.pix(19,0,S);z.pix(12,0,'#6e5230');
  z.line(9,-2,16,-2,H);z.line(17,-1,20,-1,H);z.line(9,2,15,2,S);z.line(16,1,20,1,S);
  // geschliffene Spitze
  z.line(20,0,26,0,P);z.line(21,-1,23,-1,H);z.pix(21,1,L);z.pix(22,1,S);
  // Riss und Zahnspuren
  z.line(-9,0,-7,0,D);z.pix(-8,1,D);z.pix(-10,1,D);
  // Griff mit Fellriemen umwickelt, das Ende hängt lose
  z.rect(-6,-3,11,7,R);z.rect(-5,-2,9,5,B);for(let x=-5;x<4;x+=2){z.line(x,2,x+1,-2,b);z.pix(x+1,-2,h)}z.rect(-5,-2,1,5,h);
  z.line(3,3,5,5,R);z.line(2,3,4,5,B);z.pix(5,6,R);z.pix(4,6,h)}
});
