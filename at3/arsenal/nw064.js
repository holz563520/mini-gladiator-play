// NW064 Viking Pattern (Langschwert 1). Vorbild: Wikingerschwert mit Heft Typ H nach Petersen, 9.–10. Jh.: dreieckige Knaufhaube auf einem Balken, kurze dicke Parierstange, beide mit eingeschlagenen Silber- und Kupferdrähten; breite, sich verjüngende Klinge mit breiter Hohlkehle aus gewelltem Damast.
AT3ARSENALBILD.neu('nw064',{
 satz:'One careful owner. He was buried with it.',
 spitze:50,
 flaechen:[[12,-4,38,9]],
 male(z,q){const R='#22252b',M='#a7b3b8',H='#eef6f6',D='#62717a',K='#74838b',L='#93a2a8',E='#4c565e',S='#c3cdc9',C='#b56c3c',W='#5b2f24',V='#8a4c36',X='#3b1e18';
  // Knauf: dreieckige Haube, darunter der Balken, dazwischen gedrehter Silberdraht
  z.poly([[-19,-1],[-19,2],[-16,4],[-12,8],[-6,8],[-6,-7],[-12,-7],[-16,-3]],R);
  z.poly([[-18,0],[-18,1],[-15,3],[-12,6],[-12,-5],[-15,-2]],E);z.line(-17,0,-13,-4,S);z.line(-15,0,-13,0,C);z.line(-15,1,-13,3,C);z.pix(-14,-1,C);
  for(let y=-6;y<8;y++)z.pix(-11,y,y%2?S:D);
  z.rect(-10,-6,3,13,E);for(let y=-6;y<7;y+=3){z.rect(-10,y,3,1,S);z.rect(-10,y+1,3,1,C)}
  // Griff: Lederwicklung, schräg
  z.rect(-7,-2,14,5,R);z.rect(-7,-1,14,3,W);for(let x=-6;x<6;x+=3){z.line(x,1,x+2,-1,V);z.pix(x+1,1,X)}
  // Parierstange: kurz und dick, Drahteinlagen quer
  z.rect(6,-7,7,15,R);z.rect(7,-6,5,13,E);for(let y=-6;y<7;y+=3){z.rect(7,y,5,1,S);z.rect(7,y+1,5,1,C)}z.rect(7,-6,1,13,D);
  // Klinge: am Heft am breitesten, verjüngt sich bis zur runden Spitze
  z.poly([[13,-4],[26,-4],[38,-3],[45,-2],[50,0],[50,1],[45,3],[38,4],[26,5],[13,5]],R);
  z.poly([[13,-3],[26,-3],[38,-2],[45,-1],[49,0],[49,1],[45,2],[38,3],[26,4],[13,4]],M);
  z.line(13,-3,26,-3,H);z.line(27,-2,38,-2,H);z.line(39,-1,45,-1,H);z.line(46,0,49,0,H);z.line(13,3,26,3,D);z.line(27,2,38,2,D);z.line(39,1,46,1,D);
  // breite Hohlkehle mit Damastwellen
  z.rect(13,-1,28,3,K);z.rect(13,-1,28,1,D);for(let x=14;x<39;x+=4){z.pix(x,1,L);z.pix(x+1,0,L);z.pix(x+2,0,L);z.pix(x+3,1,L)}}
});
