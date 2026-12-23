// NW084 Dolabra (Axt 1). Vorbild: Pionieraxt der Legion, 1.–2. Jh.: eiserner Doppelkopf, vorn eine ausgestellte Axtklinge, im Nacken eine lange, leicht gebogene Spitzhacke; ovales Auge mit Lappen am Schaft, gerader Eschenstiel.
AT3ARSENALBILD.neu('nw084',{
 satz:'Digs the ditch. Fills it, too.',
 spitze:32,
 flaechen:[[18,5,14,13],[14,-20,11,15]],
 male(z,q){const R='#22262a',W='#a27845',V='#cfa568',X='#6f4c29',M='#7f8b91',L='#a9b6ba',H='#edf5f5',D='#4f5b62',G='#c99a45',S='#7b3f2b',T='#a65a3d';
  // Stiel: Esche, am Ende verdickt, Lederwicklung für die Hand
  z.poly([[-15,-3],[-12,-3],[-10,-2],[30,-2],[30,3],[-10,3],[-12,4],[-15,4]],R);z.rect(-14,-2,3,5,W);z.rect(-11,-1,40,3,W);z.rect(-14,-2,3,1,V);z.rect(-11,-1,40,1,V);z.rect(-11,1,40,1,X);
  z.pix(12,0,X);z.pix(13,0,X);z.pix(17,0,X);z.rect(-6,-2,12,5,R);z.rect(-6,-1,12,3,S);for(let x=-5;x<6;x+=3)z.line(x,1,x+1,-1,T);
  // Hacke: vierkantig, wird schmaler und neigt sich zur Hand
  z.poly([[21,-3],[21,-8],[19,-13],[16,-17],[13,-20],[15,-20],[20,-18],[24,-14],[27,-9],[28,-3]],R);
  z.poly([[22,-3],[22,-8],[20,-13],[17,-17],[15,-19],[19,-17],[23,-13],[26,-9],[27,-3]],M);
  z.line(22,-4,22,-8,L);z.line(22,-8,20,-13,L);z.line(20,-13,16,-18,H);z.line(24,-4,24,-8,H);z.line(24,-8,21,-14,L);z.line(26,-4,25,-9,D);z.line(25,-9,20,-16,D);
  // Klinge: schmaler Hals, zur Schneide weit ausgestellt
  z.poly([[21,3],[28,3],[28,7],[30,12],[32,15],[32,16],[29,18],[21,18],[18,16],[18,15],[20,12],[21,7]],R);
  z.poly([[22,3],[27,3],[27,7],[29,12],[31,15],[28,17],[22,17],[19,15],[21,12],[22,7]],M);
  z.line(22,4,22,8,L);z.line(22,8,20,14,L);z.line(26,4,26,8,D);z.line(27,9,29,13,D);z.line(20,14,22,15,L);z.line(22,15,28,15,L);z.line(28,15,30,14,L);
  z.line(19,15,22,16,H);z.line(22,16,28,16,H);z.line(28,16,31,15,H);
  // Auge mit Lappen, Messingring; der Stiel schaut vorn heraus
  z.rect(18,-4,12,9,R);z.rect(20,-4,9,9,R);z.rect(21,-3,7,7,L);z.rect(21,-3,7,1,H);z.rect(21,3,7,1,D);z.rect(19,-3,2,2,M);z.rect(19,2,2,2,M);z.rect(28,-3,1,2,M);z.rect(28,2,1,2,M);
  z.rect(23,-1,3,3,G);z.pix(24,0,R);
  // Stempel der Legion auf der Klinge
  z.pix(24,10,D);z.pix(24,11,D);z.pix(26,11,D);z.pix(24,12,D);z.pix(26,10,D)}
});
