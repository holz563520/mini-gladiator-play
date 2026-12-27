// NW165 Bec de Corbin (Hammer 1+). Vorbild: Rabenschnabel, Frankreich und Burgund, 15. Jh.: eine Fußwaffe gegen Plattenpanzer. Der lange, kräftige Schnabel ist die Hauptwaffe und biegt sich zur Hand, der Hammer gegenüber bleibt klein, oben sitzt ein kurzer Stoßdorn, Eisenfedern halten den Kopf am Eschenstiel. Der Schnabel ist hier am Ansatz so hoch wie ein Vogelkopf, mit Niet als Auge.
AT3ARSENALBILD.neu('nw165',{
 satz:'French for crow\'s beak. It opens tins with people in them.',
 spitze:40,
 flaechen:[[16,5,18,16],[24,-12,9,5],[34,-2,6,5]],
 male(z,q){const R='#15181b',M='#79868e',L='#a9b7bd',H='#ecf4f3',D='#4f5b63',X='#313b42',W='#a37a4a',V='#cda268',S='#664526',B='#33435a',b='#566c88',K='#1d2838',G='#b98d4a',g='#e6c589';
  // Eschenstiel, hinten eiserner Schuh
  z.rect(-18,-2,42,5,R);z.rect(-17,-1,40,3,W);z.line(-17,-1,22,-1,V);z.line(-17,1,22,1,S);z.line(8,0,11,0,S);
  z.rect(-19,-3,5,7,R);z.rect(-18,-2,3,5,M);z.line(-18,-2,-16,-2,H);z.line(-18,2,-16,2,X);
  // Griff: blaues Leder
  z.rect(-10,-2,18,5,R);z.rect(-9,-1,16,3,B);for(let x=-9;x<7;x+=4){z.line(x,1,x+2,-1,b);z.pix(x+3,0,K);z.pix(x+3,1,K)}
  // Eisenfedern mit Nieten
  z.poly([[12,0],[14,-3],[25,-3],[25,4],[14,4]],R);z.rect(14,-2,11,5,M);z.line(14,-2,24,-2,L);z.line(14,2,24,2,X);z.line(15,0,24,0,D);for(const x of [16,20]){z.pix(x,0,g);z.pix(x,1,X)}
  // Schnabel: am Ansatz hoch, dann in einem Bogen zur Hand hin spitz; Licht auf dem Rücken, dunkle Kehle
  z.poly([[25,3],[34,3],[34,8],[32,13],[28,17],[22,20],[16,21],[16,20],[20,17],[23,13],[25,8]],R);
  z.poly([[26,4],[33,4],[33,8],[31,12],[27,16],[21,19],[18,20],[21,17],[24,13],[26,8]],M);
  z.poly([[30,4],[33,4],[33,8],[31,12],[27,16],[21,19],[19,19],[24,16],[28,11]],L);
  z.line(32,5,32,8,H);z.line(32,8,30,12,H);z.line(30,12,26,16,H);z.line(25,16,18,20,H);
  z.line(26,6,26,8,D);z.line(25,10,23,14,D);z.line(23,14,20,17,D);z.line(29,6,28,10,X);z.line(28,10,25,14,X);
  // Hammer: kurzer Hals, kleine vierkantige Schlagfläche mit Kerben
  z.rect(25,-8,7,6,R);z.rect(26,-8,5,6,M);z.rect(26,-8,1,6,L);z.rect(30,-8,1,6,X);
  z.rect(24,-12,9,5,R);z.rect(25,-11,7,3,M);z.rect(25,-11,7,1,H);z.rect(25,-9,7,1,D);z.pix(27,-12,L);z.pix(29,-12,L);z.pix(25,-12,L);z.pix(31,-12,L);
  // Mittelstück mit Niet als Auge
  z.rect(24,-4,11,9,R);z.rect(25,-3,9,7,M);z.rect(25,-3,9,1,H);z.rect(25,-2,1,6,L);z.rect(33,-2,1,6,D);z.rect(25,3,9,1,D);
  z.rect(28,-1,3,3,R);z.pix(29,0,g);z.pix(29,1,G);z.pix(28,0,G);
  // Stoßdorn auf der Achse
  z.poly([[34,-3],[36,-3],[40,-1],[40,1],[36,3],[34,3]],R);z.rect(35,-1,3,1,H);z.rect(35,0,5,1,L);z.rect(35,1,3,1,D)}
});
