// NW085 Francisca Grip (Axt 1+). Vorbild: Franziska der Franken, 5.–7. Jh.: Kopf ohne Bart, der sich in einem S-Schwung nach vorn oben zieht, Oberkante läuft in ein spitzes Horn aus, schräge gewölbte Schneide; kurzer Stiel, zum Kopf hin dicker, hier mit Riemenwicklung als Griff.
AT3ARSENALBILD.neu('nw085',{
 satz:'Made for throwing. This one came back with somebody attached.',
 spitze:32,
 flaechen:[[15,10,17,15]],
 male(z,q){const R='#22252a',W='#8e5f38',V='#c08a55',X='#5d3b22',M='#87949b',L='#b3c0c4',H='#f0f7f6',D='#525e66',S='#6b2f27',T='#a2503c',K='#c9a35a',B='#b8863e',C='#efcf86';
  // Stiel: hinten Knubbel, zum Kopf hin dicker, endet kurz vor dem Horn
  z.poly([[-15,-3],[-12,-3],[-10,-2],[14,-2],[25,-3],[25,4],[14,3],[-10,3],[-12,4],[-15,4]],R);
  z.rect(-14,-2,2,5,W);z.rect(-12,-1,36,3,W);z.rect(-14,-2,2,1,V);z.rect(-12,-1,36,1,V);z.rect(-12,1,36,1,X);z.pix(10,0,X);z.pix(11,0,X);
  // Griff: roter Riemen, enge Wicklung, Ende lose verknotet
  z.rect(-8,-2,16,5,R);z.rect(-7,-1,14,3,S);for(let x=-7;x<6;x+=2)z.line(x,1,x+1,-1,T);z.rect(-8,-1,1,3,K);z.rect(7,-1,1,3,K);z.line(-9,3,-11,6,S);z.pix(-11,7,T);
  // Kopf: schmaler Hals, schwingt nach vorn oben in ein spitzes Horn, unten kurze Ferse
  z.poly([[14,2],[23,2],[23,5],[25,8],[29,10],[32,10],[32,13],[31,17],[28,21],[23,24],[17,25],[15,24],[16,20],[16,15],[14,9]],R);
  z.poly([[15,3],[22,3],[22,6],[24,9],[28,11],[31,11],[31,13],[30,16],[27,20],[23,23],[17,24],[17,20],[17,15],[15,9]],M);
  // Licht am unteren Schwung, Schatten an der Oberkante, dann die geschliffene Schneide
  z.line(15,4,15,9,L);z.line(16,10,17,15,L);z.line(18,16,17,22,L);z.line(21,4,21,6,D);z.line(22,7,23,9,D);z.line(24,10,28,12,D);
  z.line(29,13,28,16,L);z.line(28,16,25,19,L);z.line(25,19,21,22,L);z.line(21,22,18,22,L);
  z.line(31,11,31,13,H);z.line(31,13,29,17,H);z.line(29,17,26,20,H);z.line(26,20,22,23,H);z.line(22,23,17,23,H);
  // Auge: Lappen über dem Stiel, Bronzering davor
  z.rect(13,-4,11,8,R);z.rect(14,-3,9,6,M);z.rect(14,-3,9,1,H);z.rect(14,2,9,1,D);z.rect(14,-2,1,4,L);z.rect(11,-3,2,7,R);z.rect(11,-2,1,5,B);z.pix(11,-2,C);
  z.rect(18,-1,2,2,D);z.pix(18,-1,R);
  // eingepunzte Punkte wie auf fränkischen Köpfen
  z.pix(18,8,D);z.pix(19,11,D);z.pix(21,13,D);z.pix(23,15,D)}
});
