// NW093 Shepherd's Fokos (Axt 4). Vorbild: Hirtenaxt der Karpaten (Fokos, Valaška, Ciupaga), 18. bis 19. Jh.: kleiner, schmaler Kopf aus gegossenem Messing mit eingesetzter Stahlschneide, gegenüber ein kleiner Hammer, dazu ein sehr langer, dünner Stiel mit Messingringen und eiserner Spitze, der auch als Wanderstock dient.
AT3ARSENALBILD.neu('nw093',{
 satz:'Counts sheep. Then helps others fall asleep.',
 spitze:32,
 flaechen:[[20,3,12,16],[20,-10,10,7]],
 male(z,q){const R='#1c140f',W='#8a4f2c',V='#c07d4a',X='#54301b',G='#d5a03e',N='#ffeaa2',g='#8f6222',d='#5d3d14',M='#a8b6bc',H='#fafefd',D='#5c6b73',S='#a5362c',s='#dd6f56',B='#2f6a5c';
  // Stiel: dünn und lang, hinten eine eiserne Spitze in einer Messingzwinge
  z.rect(-18,-2,49,4,R);z.rect(-17,-1,47,2,W);z.line(-17,-1,29,-1,V);
  z.poly([[-24,0],[-20,-2],[-17,-2],[-17,2],[-20,2],[-24,1]],R);z.line(-23,0,-20,0,M);z.pix(-21,0,H);z.rect(-19,-1,2,2,G);z.pix(-19,-1,N);
  // Messingringe und Kerbschnitt entlang des Stiels
  for(const x of [-14,11,16]){z.rect(x,-2,3,4,R);z.rect(x,-1,2,2,G);z.pix(x,-1,N)}
  for(const x of [-16,-11,13,14]){z.pix(x,0,X)}
  // Griff: rotes Leder, grün gebunden
  z.rect(-9,-2,17,5,R);z.rect(-8,-1,15,3,S);for(let x=-7;x<6;x+=3)z.line(x,1,x+2,-1,s);z.line(-8,-1,-8,1,B);z.line(6,-1,6,1,B);z.pix(-8,-1,'#5fae98');z.pix(6,-1,'#5fae98');
  // Hammer oben: kurzer Hals, achteckige Bahn
  z.poly([[22,-2],[22,-6],[20,-7],[20,-10],[29,-10],[29,-7],[27,-6],[27,-2]],R);z.rect(23,-6,4,5,G);z.line(23,-6,23,-2,N);z.line(26,-6,26,-2,g);z.rect(21,-9,7,2,G);z.line(21,-9,26,-9,N);z.pix(27,-8,g);z.pix(21,-8,G);
  // Blatt unten: schmal, leicht zum Griff hin gezogen, vorn aus Stahl
  z.poly([[22,3],[27,3],[27,9],[29,14],[30,17],[27,19],[21,19],[17,17],[18,14],[21,9]],R);
  z.poly([[23,3],[26,3],[26,9],[28,14],[29,17],[26,18],[21,18],[18,16],[19,14],[22,9]],G);
  z.poly([[19,14],[28,14],[29,17],[26,18],[21,18],[18,16]],M);z.line(18,16,21,17,H);z.line(21,17,26,17,H);z.line(26,17,28,16,H);z.line(20,14,27,14,D);z.line(20,15,27,15,'#d2dde0');
  z.line(23,3,23,8,N);z.line(22,9,20,13,N);z.line(26,3,26,9,g);z.line(26,10,27,13,g);
  // Gravur: Sonnenrädchen und Kreuzkerben, rot eingelegt
  z.pix(24,10,S);z.pix(23,11,d);z.pix(25,11,d);z.pix(24,12,d);z.pix(24,11,N);z.pix(24,7,d);z.pix(25,6,d);z.pix(24,5,d);
  // Auge: Hülse um den Stiel, davor das Stielende mit Messingkappe
  z.rect(20,-4,10,8,R);z.rect(21,-3,8,6,G);z.line(21,-3,28,-3,N);z.line(21,2,28,2,g);z.line(21,-2,21,1,N);z.line(28,-2,28,1,g);z.rect(23,-1,3,2,d);z.pix(23,-1,S);z.pix(24,-1,s);z.pix(25,0,S);
  z.rect(29,-2,3,4,R);z.rect(29,-1,2,2,G);z.pix(30,-1,N)}
});
