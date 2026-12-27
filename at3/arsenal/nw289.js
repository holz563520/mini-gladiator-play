// NW289 Hunga Munga (Wurfaxt 2+). Vorbild: Vogelkopfmesser musele oder onzil der Kota und Fang, Gabun, 19. Jh.: flache Eisenklinge als Kopf eines Nashornvogels, langer krummer Schnabel als Schneide, dreieckiges Loch als Auge, unten am Hals ein Sporn; Holzgriff mit Messing- und Kupferdraht umwickelt, eingeritzte Linien am Rand.
AT3ARSENALBILD.neu('nw289',{
 satz:'The early bird gets the face.',
 spitze:32,
 flaechen:[[10,7,22,18],[4,-11,9,8]],
 male(z,q){const R='#1a1f23',M='#6d7a81',N='#93a1a7',H='#eaf2f0',D='#465158',S='#b7c5c8',X='#20272c',O='#23140c',W='#7a4a28',V='#a8713f',B='#d0a24c',b='#8c6424',C='#b8623a';
  // Griff: Holz, zwei Felder Draht, Knauf als kleine Kugel
  z.rect(-13,-2,20,5,O);z.rect(-12,-1,18,3,W);z.line(-12,-1,5,-1,V);
  for(let x=-9;x<-2;x++){z.pix(x,-1,x%2?B:b);z.pix(x,0,x%2?b:B);z.pix(x,1,x%2?B:b)}for(let x=0;x<4;x++){z.line(x,-1,x,1,x%2?C:b)}
  z.poly([[-17,-1],[-15,-3],[-12,-3],[-12,3],[-15,3],[-17,2]],O);z.rect(-15,-2,3,5,B);z.line(-15,-2,-13,-2,'#f0d28a');z.line(-15,2,-13,2,b);
  // Sporn am Hals, zeigt nach hinten oben: die Schwanzfeder
  z.poly([[7,-2],[5,-7],[3,-12],[8,-10],[12,-6],[15,-2]],R);z.poly([[8,-2],[6,-7],[5,-10],[8,-9],[11,-6],[13,-2]],M);z.line(5,-10,8,-9,H);z.line(8,-9,12,-5,H);z.line(7,-7,9,-3,N);
  // Hals, runder Schädel, langer krummer Schnabel nach unten zurück
  z.poly([[6,-2],[13,-3],[19,-5],[25,-5],[30,-2],[32,2],[32,8],[30,14],[25,20],[18,24],[10,25],[10,24],[16,20],[20,15],[21,10],[19,6],[14,3],[6,3]],R);
  z.poly([[6,-1],[13,-2],[19,-4],[25,-4],[29,-1],[31,2],[31,8],[29,13],[24,19],[18,23],[12,24],[17,20],[21,15],[22,10],[20,5],[14,2],[6,2]],M);
  // Schädeldecke und Schneide außen, zwei Töne
  const s=[[13,-2],[19,-4],[25,-4],[29,-1],[31,3],[30,8],[28,13],[24,18],[18,22],[12,24]];for(let i=1;i<s.length;i++){const[a,b0]=s[i-1],[c,d]=s[i];z.line(a-(i>3?1:0),b0+(i>3?0:1),c-(i>3?1:0),d+(i>3?0:1),S);z.line(a,b0,c,d,H)}
  // Innenkante im Schatten, Kante zwischen Ober- und Unterschnabel
  z.line(14,2,20,5,D);z.line(20,6,22,10,D);z.line(21,11,20,15,D);z.line(27,6,26,11,D);z.line(26,11,22,17,D);z.line(22,17,17,21,D);z.line(26,6,25,11,N);z.line(25,11,21,16,N);
  // Auge: dreieckiges Loch in der Platte
  z.loch(23,0,4,1);z.loch(24,1,3,1);z.loch(25,2,2,1);z.line(22,-1,27,-1,X);z.pix(22,0,X);z.pix(23,1,X);z.pix(24,2,X);z.pix(27,0,N);z.pix(27,1,N);z.pix(27,2,N);z.line(25,3,26,3,X);
  // eingeritzte Linien und Punkte am Hals
  z.line(9,0,18,-1,X);z.pix(11,1,B);z.pix(14,1,B);z.pix(17,1,B);z.line(8,-1,12,-1,N)}
});
