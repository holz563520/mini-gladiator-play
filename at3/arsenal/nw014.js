// NW014 Katar (Dolch 4+). Vorbild: indischer Stoßdolch, 17. bis 19. Jh. (Royal Armouries, V&A O158370, Met 31864): Heft wie ein H, zwei gebauchte Querstege für die Faust zwischen zwei flachen Schienen, die am Unterarm entlanglaufen; die gerade Klinge sitzt vor der Faust, vertieftes Feld mit Mittelgrat, Spitze gegen Rüstung verdickt, Goldranken auf dem Stahl.
// Regel 9: Das Heft ist 15 breit, weil die Faust zwischen die Schienen passen muss und man den Katar nur an diesem H erkennt; Schienen und Stege bleiben 2 bis 4 dünn.
AT3ARSENALBILD.neu('nw014',{
 satz:'For people who already punch, but want it to count.',
 spitze:28,
 flaechen:[[10,-6,18,13]],
 male(z,q){const R='#161a22',M='#8f9ba8',L='#b9c4cd',H='#f4f9fa',D='#55616f',K='#353f4c',G='#dba83f',N='#ffe697',B='#8a5f1e',C='#a02c2c';
  // Schienen: laufen neben der Hand nach hinten und biegen sich am Ende leicht nach außen
  for(const s of [-1,1]){const y=a=>s<0?-a:a;
   z.poly(s<0?[[-14,-9],[-11,-9],[-6,-8],[9,-8],[9,-4],[-6,-4],[-11,-5],[-14,-6]]:[[-14,7],[-11,6],[-6,5],[9,5],[9,9],[-6,9],[-11,10],[-14,10]],R);
   z.line(-13,y(7),-11,y(7),M);z.line(-13,y(8),-11,y(8),s<0?L:D);z.line(-11,y(6),-6,y(6),M);z.line(-10,y(7),-6,y(7),s<0?L:D);z.line(-5,y(6),8,y(6),s<0?M:L);z.line(-5,y(7),8,y(7),s<0?H:D);z.line(-5,y(5),8,y(5),s<0?D:M);
   // Goldranke: Punkte und kurze Blätter im Wechsel
   for(let x=-10;x<8;x+=3){z.pix(x,y(6),G);z.pix(x+1,y(7),N);z.pix(x+1,y(6),B)}
   z.pix(-13,y(7),N)}
  // zwei Querstege, in der Mitte gebaucht
  for(const x of [-3,1]){z.rect(x-1,-4,4,9,R);z.rect(x-2,-2,6,5,R);z.rect(x,-5,2,11,G);z.line(x,-4,x,4,N);z.line(x+1,-4,x+1,4,B);z.rect(x-1,-1,4,3,G);z.pix(x-1,-1,N);z.pix(x,0,N);z.pix(x+2,1,B)}
  // Bogen, der Schienen und Klinge verbindet
  z.poly([[7,-8],[10,-8],[13,-5],[13,6],[10,9],[7,9]],R);z.rect(8,-7,2,15,M);z.rect(10,-5,2,11,M);z.line(8,-7,8,7,L);z.line(9,-6,9,6,G);z.pix(9,-3,N);z.pix(9,3,N);z.pix(9,0,C);z.pix(10,0,'#e0584a');z.pix(10,-1,G);z.pix(10,1,G);
  // Klinge: breites, schlankes Dreieck, vorn wieder ein wenig dicker
  z.poly([[12,-6],[20,-4],[22,-3],[25,-3],[28,0],[28,1],[25,4],[22,4],[20,5],[12,7]],R);
  z.poly([[12,-5],[20,-3],[22,-2],[25,-2],[27,0],[27,1],[25,3],[22,3],[20,4],[12,6]],M);
  z.line(12,-5,19,-3,H);z.line(20,-3,24,-2,H);z.line(12,5,19,4,L);z.line(20,3,24,2,D);
  // vertieftes Feld mit Mittelgrat und Goldknospe
  z.poly([[12,-3],[18,-2],[21,0],[21,1],[18,3],[12,4]],K);z.line(12,0,21,0,L);z.line(12,-3,17,-2,D);z.pix(13,-1,G);z.pix(14,-2,G);z.pix(15,-1,N);z.pix(13,1,G);z.pix(14,2,G);z.pix(15,1,B);z.pix(17,-1,B);z.pix(17,1,B);
  // verdickte Spitze
  z.rect(22,-1,3,3,L);z.line(22,0,27,0,H);z.pix(23,1,M);z.pix(25,1,D)}
});
