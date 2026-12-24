// NW061 Farmer's Revenge (Langschwert 0). Vorbild: Bauernwaffen aus Sensen (deutscher Bauernkrieg 1525, Kosiniere 1794): Sensenblatt, gerade gehämmert, der dicke Rückenwulst läuft bis in die Spitze, hinten steht die Ferse ab, die Schneide schwingt nach innen; die umgebogene Hamme ist der Griff, mit Hanfseil umwickelt, der Haken bleibt als Knauf stehen.
AT3ARSENALBILD.neu('nw061',{
 satz:'Harvest came early. So did the landlord.',
 spitze:52,
 flaechen:[[14,-6,38,15]],
 male(z,q){const R='#1f1a18',M='#7f8481',L='#a9aeaa',H='#dfe3dc',D='#565b5a',K='#3d4041',O='#8a4b2a',U='#b56c3c',S='#c2a06a',G='#e6cd97',X='#7d5f38',N='#4e3a23';
  // loses Seilende hängt hinten herunter, aufgedröselt
  z.line(-11,2,-13,6,R);z.line(-9,3,-10,7,R);z.line(-13,6,-13,10,R);z.line(-10,7,-10,10,R);z.line(-10,2,-11,6,S);z.line(-11,6,-11,9,S);z.line(-12,6,-12,8,X);z.pix(-12,10,S);z.pix(-10,11,X);z.pix(-11,11,G);
  // Haken der Hamme als Knauf
  z.poly([[-17,-2],[-13,-2],[-13,2],[-15,2],[-15,5],[-18,5],[-18,0]],R);z.rect(-16,-1,3,2,D);z.rect(-17,0,2,4,M);z.pix(-17,0,L);z.pix(-16,-1,L);z.pix(-17,3,O);
  // Ferse und Blatt: der Rücken steigt leicht und fällt zur Spitze, die Schneide schwingt nach innen wie bei der Sense, hinten steht die Ferse ab
  z.poly([[7,-3],[13,-4],[22,-5],[31,-5],[39,-4],[46,-2],[52,0],[52,1],[44,2],[35,2],[27,3],[21,4],[17,6],[14,9],[10,9],[9,4],[7,3]],R);
  z.poly([[8,-2],[13,-3],[22,-4],[31,-4],[39,-3],[46,-1],[51,0],[44,1],[35,1],[27,2],[20,3],[16,5],[13,8],[11,8],[10,3],[8,2]],H);
  z.poly([[8,-2],[13,-3],[22,-4],[31,-4],[39,-3],[46,-1],[50,0],[43,0],[35,0],[27,1],[19,2],[15,4],[12,7],[11,7],[10,3],[8,2]],M);
  // Rückenwulst: hell oben, dunkle Kehle darunter
  z.line(9,-2,13,-3,L);z.line(13,-3,22,-4,L);z.line(22,-4,31,-4,H);z.line(31,-4,39,-3,L);z.line(39,-3,46,-1,L);
  z.line(9,-1,22,-2,K);z.line(22,-2,31,-2,K);z.line(31,-2,39,-1,K);z.line(39,-1,44,0,D);
  // Hammerspuren, Rost, Loch für den alten Sensenring
  for(const[x,y]of[[17,0],[23,0],[29,-1]])z.rect(x,y,2,1,D);
  z.rect(11,4,2,2,R);z.pix(13,4,L);z.rect(12,1,3,1,O);z.pix(13,2,U);z.pix(14,3,O);z.rect(33,-1,2,1,O);z.pix(20,1,U);
  // eine Scharte in der Schneide
  z.loch(30,2,2,1);z.pix(30,1,R);z.pix(31,1,R);
  // Seilgriff: Windungen schräg, vorn über die Ferse geschlagen
  z.rect(-13,-3,22,6,R);z.rect(-12,-2,20,4,X);for(let x=-12;x<8;x+=3){z.line(x+1,-2,x,1,S);z.pix(x+1,-2,G);z.pix(x+2,-1,G);z.pix(x+2,1,N)}
  z.rect(6,-4,4,8,R);z.rect(7,-3,2,6,S);z.pix(7,-3,G);z.pix(7,-1,X);z.pix(8,0,X);z.pix(7,2,X)}
});
