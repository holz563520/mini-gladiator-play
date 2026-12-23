// NW224 Voulge (Hellebarde 1). Vorbild: das „Hackbeil am Stiel“, die frühe Hellebardenform des 14. Jh., die seit dem 19. Jh. Voulge heißt: langes, schweres Blatt wie ein Fleischerbeil, mit zwei geschmiedeten Ösen seitlich auf den Schaft geschoben, dazwischen Luft; vorn läuft der Rücken in eine Stoßspitze aus.
AT3ARSENALBILD.neu('nw224',{
 satz:'The butcher wanted to stay further away.',
 spitze:57,
 flaechen:[[20,4,37,15]],
 male(z,q){const R='#1b1d1f',M='#77828a',N='#94a0a6',D='#4c565d',H='#e9efef',S='#b6c1c5',W='#8a5a32',V='#bd8850',X='#573620',O='#23170f',G='#5b6267',L='#3d4a35',K='#2a3325',P='#64775a';
  // Schaft: läuft durch beide Ösen bis vor das Blatt; hinten Eisenkappe, am Griff grünes Tuchband
  z.rect(-14,-2,61,5,O);z.rect(-13,-1,59,3,W);z.line(-12,-1,45,-1,V);z.line(-12,1,45,1,X);for(const x of [11,16,31])z.line(x,0,x+2,0,X);
  z.rect(-14,-2,4,5,R);z.rect(-13,-1,2,3,G);z.pix(-13,-1,N);z.pix(-12,-1,N);
  z.rect(-9,-2,17,5,K);for(let x=-9;x<7;x+=3){z.line(x,1,x+2,-1,P);z.line(x+1,1,x+3,-1,L)}
  // Blatt: gerader Rücken mit Abstand zum Schaft, Schneide unten, vorn hoch zur Spitze in der Achse
  z.poly([[20,7],[44,7],[47,3],[47,-2],[50,-2],[57,0],[57,1],[55,5],[51,11],[46,16],[41,18],[22,16],[20,15]],R);
  z.poly([[21,8],[45,8],[48,4],[48,-1],[50,-1],[56,0],[56,1],[54,5],[50,10],[45,15],[41,17],[22,15],[21,14]],M);
  z.line(22,8,44,8,S);z.line(45,7,48,3,S);z.line(48,-1,51,-1,S);z.line(51,0,56,0,H);
  // Hohlschliff und blanke Schneide
  z.line(23,10,44,10,N);z.line(44,10,50,3,N);z.line(23,12,42,13,D);z.line(42,13,50,6,D);
  z.line(22,14,41,16,S);z.line(41,16,45,14,S);z.line(45,13,50,8,S);z.line(51,7,54,3,S);
  z.line(22,15,41,17,H);z.line(42,17,45,15,H);z.line(46,14,50,10,H);z.line(51,9,54,5,H);z.line(55,4,56,1,H);
  z.line(21,9,21,13,N);
  // Loch zum Aufhängen und Schmiedemarke
  z.rect(46,8,2,2,R);z.pix(32,11,D);z.pix(34,11,D);z.pix(33,12,D);z.pix(27,12,D);
  // zwei Ösen um den Schaft, mit dem Blattrücken verschweißt
  for(const x of [22,37]){z.rect(x,-4,7,13,R);z.rect(x+1,-3,5,11,G);z.rect(x+1,-3,5,1,H);z.rect(x+1,-2,1,10,N);z.rect(x+5,-2,1,10,D);z.rect(x+1,2,5,1,D);z.pix(x+3,0,R);z.pix(x+3,-1,S);z.rect(x+2,8,3,1,M)}
 }
});
