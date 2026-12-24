// NW166 Horseman's Pick (Hammer 2). Vorbild: Reiterhammer, Deutschland um 1550 (V&A M.538-1956, Met 34089): schlanker Schaft ganz aus Stahl, Kopf mit Mutter aufgeschraubt, kleiner facettierter Hammer, gegenüber ein langer gebogener Dorn mit Rautenquerschnitt, seitlich am Schaft ein flacher Gürtelhaken, Griff aus Leder zwischen zwei Scheiben.
AT3ARSENALBILD.neu('nw166',{
 satz:'Opens knights the way a fork opens oysters.',
 spitze:40,
 flaechen:[[20,8,20,22],[31,-15,9,6]],
 male(z,q){const R='#1f2327',M='#9aa7ad',L='#c3ced2',H='#eef5f5',D='#647279',X='#444f55',G='#5b3322',V='#8a5436',N='#331c14',B='#b08a48',C='#e6c884';
  // Schaft: schlanker Stahlstab, sechskantig
  z.rect(8,-2,26,5,R);z.rect(8,-1,26,3,M);z.line(8,-1,33,-1,H);z.line(8,1,33,1,D);
  // Griff: dunkles Leder mit Drahtwicklung zwischen zwei kleinen Scheiben
  z.rect(-11,-2,20,5,R);z.rect(-10,-1,18,3,G);z.line(-10,-1,7,-1,V);z.line(-10,1,7,1,N);for(let x=-9;x<8;x+=3){z.pix(x,1,B);z.pix(x+1,0,B);z.pix(x+2,-1,C)}
  z.rect(-14,-3,4,7,R);z.rect(-13,-2,2,5,M);z.line(-13,-2,-13,2,H);
  z.rect(8,-4,4,9,R);z.rect(9,-3,2,7,M);z.line(9,-3,9,3,H);
  // Gürtelhaken: flache Feder, vorn am Kopf fest, hinten frei und aufgebogen
  z.poly([[14,-8],[16,-8],[18,-6],[33,-6],[33,-3],[17,-3],[14,-6]],R);z.line(18,-5,33,-5,H);z.line(17,-4,33,-4,M);z.pix(16,-6,L);z.pix(15,-7,H);z.pix(16,-5,M);
  // Dorn: lange schmale Kralle, erst gerade, dann zum Griff gebogen, Rautenquerschnitt mit Grat
  z.poly([[33,2],[39,2],[39,10],[37,16],[33,22],[28,26],[22,29],[21,28],[26,24],[30,19],[32,14],[33,9]],R);
  z.poly([[34,2],[38,2],[38,10],[36,16],[32,21],[27,25],[23,28],[27,24],[31,19],[33,14],[34,9]],M);
  z.line(34,4,34,9,H);z.line(34,9,33,14,H);z.line(33,14,31,19,H);z.line(31,19,27,24,H);z.line(27,24,23,28,L);
  z.line(37,4,37,10,D);z.line(37,10,35,16,D);z.line(35,16,31,21,D);z.pix(22,28,H);
  // Kragen, an dem der Dorn aus dem Block wächst
  z.rect(32,5,8,3,R);z.rect(33,6,6,1,L);
  // Hammer: schlanker Hals, achtkantiger Kopf mit kleiner Schlagfläche
  z.poly([[34,-3],[34,-8],[32,-10],[32,-14],[33,-15],[39,-15],[40,-14],[40,-10],[38,-8],[38,-3]],R);z.rect(35,-9,3,6,M);z.line(35,-9,35,-4,H);z.line(37,-9,37,-4,D);
  z.rect(32,-10,8,1,R);z.rect(31,-15,9,5,R);z.rect(32,-14,7,4,M);z.line(32,-14,38,-14,H);z.line(32,-13,32,-11,L);z.line(34,-13,34,-11,H);z.rect(37,-13,2,3,D);z.line(33,-10,37,-10,X);z.line(32,-12,38,-12,D);z.pix(34,-12,L);
  // Mittelblock und Mutter
  z.rect(31,-4,8,9,R);z.rect(32,-3,6,7,L);z.line(32,-3,37,-3,H);z.line(32,3,37,3,D);z.rect(34,-1,2,3,X);z.pix(34,-1,C);z.pix(35,1,B);z.rect(38,-2,2,5,R);z.rect(38,-1,1,3,B)}
});
