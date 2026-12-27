// NW082 Cooper's Loan (Axt 0+). Vorbild: einseitig geschliffene Breitaxt der Böttcher zum Behauen von Fassdauben (Europa, bis ins 19. Jh. kaum verändert): kurzer, zur Seite gekröpfter Stiel, großes dünnes Rechteckblatt mit langer gerader Schneide. Vorn ist die Ecke abgebrochen, der Stiel mit einem Stück Fassreifen geflickt, auf dem Blatt stehen Kreidestriche.
// Breites Blatt mit Absicht: Daran erkennt man die Böttcheraxt, es ist dünn und bleibt mit 18 Bildpunkten Schneide weit unter der Länge des Stiels.
AT3ARSENALBILD.neu('nw082',{
 satz:'Borrowed from a cooper. He stopped asking after the third barrel.',
 spitze:32,
 flaechen:[[7,8,25,11]],
 male(z,q){const f=z.farben,R='#221d1a',W='#96713f',V='#c39c62',X='#694a28',M='#7d8385',L='#a4adae',H='#e4ebe9',D='#53595c',S='#8b5532',T='#6a3f26',C='#efeade',K='#30363a';
  // Stiel: gekröpft, das Ende biegt vom Blatt weg, damit die Knöchel heil bleiben
  z.poly([[-15,-7],[-12,-8],[-7,-5],[-1,-2],[29,-2],[29,3],[-2,3],[-8,0],[-13,-3],[-15,-3]],R);
  z.poly([[-14,-6],[-12,-7],[-7,-4],[-1,-1],[29,-1],[29,2],[-1,2],[-7,-1],[-13,-4],[-14,-4]],W);
  z.line(-12,-7,-7,-4,V);z.line(-7,-4,-2,-1,V);z.line(-1,-1,19,-1,V);z.line(-12,-4,-7,-2,X);z.line(-6,-1,-2,1,X);z.line(-1,1,19,1,X);
  z.pix(11,0,X);z.pix(12,0,X);z.pix(14,0,X);z.pix(-10,-5,X);
  // Flicken aus Fassreifen, zwei Nägel
  z.rect(6,-2,4,5,R);z.rect(7,-2,2,5,M);z.pix(7,-1,H);z.pix(8,1,D);z.pix(7,-2,L);
  // Blatt: kurzer Hals, dann ein großes Rechteck, das zur Hand hin übersteht; vorn unten fehlt die Ecke
  z.poly([[21,3],[31,3],[31,7],[32,8],[32,12],[30,13],[30,15],[27,15],[27,17],[25,19],[8,19],[7,18],[7,9],[8,8],[18,7]],R);
  z.poly([[22,3],[30,3],[30,7],[31,9],[31,11],[29,12],[29,14],[26,14],[26,16],[25,18],[9,18],[8,17],[8,10],[9,9],[19,8]],M);
  z.line(21,4,20,8,L);z.line(9,9,19,9,L);z.line(8,10,8,15,L);z.line(28,4,30,8,D);z.line(29,9,29,11,D);z.line(20,9,28,9,D);
  // Schliff: gerade, lang, eine Scharte
  z.rect(8,15,18,1,D);z.rect(8,16,17,2,L);z.rect(8,17,17,1,H);z.pix(15,17,R);z.pix(15,16,D);z.pix(22,17,D);
  // Bruchkante: frisch und hell
  for(const[x,y]of[[30,11],[29,12],[28,13],[27,14],[25,15],[26,14],[25,16]])z.pix(x,y,H);z.pix(28,12,K);z.pix(26,13,K);z.pix(27,12,K);
  // Rost
  for(const[x,y]of[[9,11],[10,11],[9,12],[24,11],[25,11],[25,12],[22,6],[23,13],[11,14]])z.pix(x,y,S);z.pix(10,12,T);z.pix(24,12,T);
  // Kreide: vier Striche, so oft wurde nachgefragt
  for(const x of[12,14,16,18])z.line(x,11,x,13,C);
  // Haus mit Auge, der Stiel mit Keil schaut vorn heraus
  z.rect(21,-4,11,8,R);z.rect(22,-3,9,6,M);z.rect(22,-3,9,1,L);z.rect(22,-3,1,5,L);z.rect(22,2,9,1,D);z.rect(25,-1,4,3,R);z.rect(26,0,2,1,V);z.pix(23,-2,H);z.pix(29,-2,S);z.pix(30,1,T)}
});
