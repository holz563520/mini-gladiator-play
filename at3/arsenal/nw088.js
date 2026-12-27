// NW088 Tabarzin (Axt 2+). Vorbild: persische Satteltaschenaxt, 18. Jh. (V&A 111-1888 von Lotf Ali, Met 30897): Mondklinge aus Tiegelstahl mit geschnittenen Ranken an schmalem, durchbrochenem Hals, gegenüber ein kleiner Hammerkopf, der Stiel ganz aus Stahl mit Spiralrillen, vorn und hinten ein Messingknopf.
AT3ARSENALBILD.neu('nw088',{
 satz:'Hung under a saddle. Comes out when manners run out.',
 spitze:32,
 flaechen:[[10,10,22,13]],
 male(z,q){const R='#1b2028',M='#8593a0',L='#aebac4',H='#f1f6f8',D='#55626e',K='#38434e',G='#d6a845',N='#fae09a',B='#8d6424';
  // Stiel: Stahl mit Spiralrillen, dazwischen ein glattes Stück für die Hand
  z.rect(-13,-2,43,5,R);z.rect(-12,-1,41,3,M);z.line(-12,-1,28,-1,L);z.line(-12,1,28,1,D);
  for(let x=8;x<18;x+=3){z.pix(x,1,K);z.pix(x+1,0,K);z.pix(x+2,-1,H)}
  // Griff: rotes Leder zwischen Messingringen
  z.rect(-8,-1,14,3,'#6d2330');for(let x=-7;x<5;x+=3)z.line(x,1,x+2,-1,'#a8475a');
  for(const x of [-9,6]){z.rect(x,-2,2,5,B);z.rect(x,-1,2,3,G);z.pix(x,-1,N)}
  // Knopf hinten
  z.poly([[-16,-1],[-15,-3],[-12,-3],[-11,-2],[-11,3],[-12,4],[-15,4],[-16,2]],R);z.rect(-15,-1,3,3,G);z.rect(-14,-2,2,5,G);z.pix(-14,-1,N);z.pix(-13,2,B);
  // Hammer im Nacken: kurzer Hals, achtkantige Bahn
  z.rect(21,-6,6,4,R);z.rect(22,-6,4,4,M);z.line(22,-6,22,-3,L);z.rect(20,-10,8,5,R);z.rect(21,-9,6,3,L);z.line(21,-9,26,-9,H);z.rect(25,-8,2,2,D);z.line(22,-6,25,-6,G);
  // Mondklinge: schmaler Hals, beide Hörner frei
  z.poly([[21,3],[27,3],[26,8],[28,11],[30,10],[31,7],[32,7],[32,13],[30,18],[26,21],[21,22],[16,20],[12,16],[10,10],[10,6],[11,6],[13,10],[16,12],[20,11],[22,8]],R);
  z.poly([[22,3],[26,3],[25,8],[27,12],[30,11],[31,9],[31,13],[29,17],[25,20],[21,21],[17,19],[13,16],[11,11],[11,9],[13,12],[16,13],[20,12],[23,8]],H);
  z.poly([[22,3],[26,3],[25,8],[27,12],[30,12],[28,16],[25,18],[21,19],[17,17],[13,14],[12,11],[16,13],[20,12],[23,8]],M);
  z.line(14,13,17,16,D);z.line(17,17,21,18,D);z.line(21,18,25,17,D);z.line(25,17,28,14,D);
  // geschnittene Ranken in Gold auf dem Blatt, Loch im Hals
  z.line(17,14,20,14,G);z.pix(21,13,N);z.pix(22,12,G);z.pix(23,11,G);z.pix(24,12,N);z.pix(25,13,G);z.line(22,15,25,15,G);z.pix(19,15,B);z.pix(21,16,N);z.pix(24,16,B);z.pix(27,13,G);
  z.rect(23,5,2,2,R);z.pix(22,4,L);
  // Haus: Messingband um den Stiel, kleine Nieten
  z.rect(19,-4,10,8,R);z.rect(20,-3,8,6,M);z.line(20,-3,27,-3,H);z.line(20,2,27,2,D);z.rect(20,-2,1,4,G);z.rect(27,-2,1,4,G);z.pix(20,-2,N);z.pix(27,-2,N);z.line(22,0,25,0,G);z.pix(23,-1,N);z.pix(24,1,B);
  // Knopf vorn
  z.rect(29,-2,2,5,R);z.rect(29,-1,2,3,G);z.pix(29,-1,N)}
});
