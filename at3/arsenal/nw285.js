// NW285 Hurlbat (Wurfaxt 1+). Vorbild: ganz eiserne Wurfaxt, Süddeutschland und Österreich, um 1500 bis 1650 (Germanisches Nationalmuseum Nürnberg): aus einer einzigen Eisenplatte geschnitten, ohne Holz, vorn eine Spitze, hinten eine Spitze am Griff, im Nacken ein dreieckiger Dorn, die Schneide lang ausgezogen; durchbohrtes Dreiblatt als Schmuck.
AT3ARSENALBILD.neu('nw285',{
 satz:'Four sharp ends. Even a bad throw hurts someone.',
 spitze:32,
 flaechen:[[8,5,20,15],[21,-3,11,7],[13,-15,8,10]],
 male(z,q){const R='#181c21',M='#77838a',N='#98a5ab',H='#e6efee',D='#4a555d',S='#bccacd',X='#2c343b',r='#7c4a33';
  // Griff: flacher Eisenstab, hinten zur Spitze geschmiedet, zwei Kerben für die Finger
  z.poly([[-24,0],[-17,-2],[-13,-3],[-11,-2],[14,-2],[14,2],[-11,2],[-13,3],[-17,2]],R);
  z.line(-22,0,-16,0,N);z.rect(-16,-1,4,3,M);z.rect(-12,-1,27,3,M);z.line(-16,-1,14,-1,N);z.line(-15,1,14,1,D);z.pix(-23,0,H);z.pix(-22,0,H);
  for(const x of [-11,-8,-5,-2,1,4])z.line(x,1,x+1,-1,X);z.pix(-6,0,r);z.pix(3,0,r);
  // Spitze nach vorn: vierkantig, schlank
  z.poly([[20,-4],[23,-3],[32,0],[32,0],[23,3],[20,4]],R);z.poly([[20,-3],[23,-2],[31,0],[23,2],[20,3]],M);z.line(21,-2,31,0,H);z.line(21,2,27,1,D);
  // Dorn im Nacken: Dreieck, leicht nach hinten geneigt
  z.poly([[13,-2],[13,-6],[14,-10],[14,-15],[17,-11],[20,-6],[22,-2]],R);z.poly([[14,-2],[14,-6],[15,-10],[15,-13],[17,-9],[19,-6],[21,-2]],M);z.line(15,-13,14,-5,H);z.line(16,-9,16,-4,N);z.line(18,-7,20,-3,D);
  // Blatt: schmaler Hals, die Schneide zieht vorn und hinten in Hörner aus
  z.poly([[13,1],[14,7],[12,11],[6,15],[6,17],[11,19],[17,20],[23,19],[28,15],[28,13],[24,11],[22,7],[22,1]],R);
  z.poly([[14,1],[15,7],[13,12],[8,15],[8,16],[12,18],[17,19],[22,18],[27,14],[23,12],[21,7],[21,1]],M);
  z.rect(13,-2,9,4,M);z.line(14,-1,20,-1,N);z.line(15,2,16,7,N);z.line(20,3,20,8,D);z.line(21,9,23,12,D);
  z.line(9,15,13,17,S);z.line(13,17,18,17,S);z.line(18,17,22,16,S);z.line(22,16,25,14,S);
  z.line(7,16,12,18,H);z.line(12,18,17,19,H);z.line(17,19,22,18,H);z.line(22,18,27,14,H);
  // Dreiblatt, durch die Platte gebohrt
  z.rect(17,8,2,2,X);z.rect(15,11,2,2,X);z.rect(19,11,2,2,X);z.pix(17,7,N);z.pix(15,10,N);z.pix(19,10,N);
  // Marke des Schmieds
  z.pix(17,1,X);z.pix(18,2,X);z.pix(16,2,X)}
});
