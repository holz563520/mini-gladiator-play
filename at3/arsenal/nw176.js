// NW176 Two-Faced Judge (Hammer 5+). Vorbild: Hämmer der Steinmetze mit zwei Bahnen (Fäustel auf der einen, gezahnter Stockhammer auf der anderen Seite), dazu der Rabenschnabel der Streithämmer als kurzer Dorn vorn: oben eine glatte, gewölbte Bahn aus poliertem Silberstahl, unten eine schwarze mit fünf Zahnreihen; dazwischen ein Block mit goldener Waage, Stiel aus Ebenholz mit Purpurwicklung.
// Regel 9: Kopf 17 breit und 36 hoch, weil erst die beiden ungleichen Bahnen das Stück ausmachen; der Hals dazwischen ist dafür eingezogen.
AT3ARSENALBILD.neu('nw176',{
 satz:'The smooth side means guilty. The other side also means guilty.',
 spitze:40,
 flaechen:[[21,-17,17,9],[21,8,17,11],[35,-2,5,5]],
 male(z,q){const R='#17171c',M='#b4c0c7',L='#dde6ea',H='#ffffff',D='#6d7a84',K='#929fa9',I='#4a4f5a',J='#6c7380',X='#2b2e36',A='#9aa4b0',G='#d8a640',C='#ffe69a',T='#805818',W='#2e2422',V='#5e4a40',P='#5a2a5e',Q='#8d4f90',S='#371539';
  // Stiel: Ebenholz, hinten goldene Kappe
  z.rect(-19,-2,43,5,R);z.rect(-18,-1,41,3,W);z.line(-17,-1,22,-1,V);z.line(9,1,13,1,X);
  z.poly([[-22,-1],[-20,-3],[-16,-3],[-16,4],[-20,4],[-22,2]],R);z.rect(-20,-2,3,5,G);z.line(-20,-2,-18,-2,C);z.line(-20,2,-18,2,T);z.pix(-21,0,G);z.pix(-19,0,S);
  // Wicklung: Purpur wie die Robe, Goldringe an den Enden
  z.rect(-11,-2,20,5,R);z.rect(-10,-1,18,3,P);for(let x=-9;x<7;x+=3){z.line(x,1,x+2,-1,Q);z.pix(x+2,1,S)}z.rect(-11,-2,1,5,G);z.pix(-11,-2,C);z.rect(8,-2,1,5,G);z.pix(8,-2,C);
  // zwei Eisenfedern halten den Kopf
  z.poly([[13,-1],[15,-3],[25,-3],[25,4],[15,4],[13,2]],R);z.rect(15,-2,10,5,K);z.line(15,-2,24,-2,L);z.line(15,2,24,2,D);z.rect(14,0,11,1,W);z.pix(16,-1,G);z.pix(20,-1,G);z.pix(16,2,T);z.pix(20,2,T);
  // Dorn vorn
  z.poly([[34,-3],[37,-1],[40,0],[40,1],[37,2],[34,4]],R);z.rect(34,-1,3,3,M);z.rect(37,0,2,1,L);z.line(34,-1,36,-1,H);z.line(34,2,35,2,D);
  // oben: die glatte Bahn, Hals eingezogen, breite Kappe mit runder Wölbung
  z.poly([[25,-4],[26,-8],[22,-10],[21,-12],[22,-15],[25,-17],[34,-17],[37,-15],[38,-12],[37,-10],[33,-8],[34,-4]],R);
  z.poly([[26,-4],[27,-9],[23,-11],[22,-12],[23,-14],[26,-16],[33,-16],[36,-14],[37,-12],[36,-11],[32,-9],[33,-4]],M);
  z.line(25,-16,33,-16,H);z.line(23,-14,24,-15,H);z.line(23,-13,31,-13,L);z.rect(25,-15,4,1,H);z.line(23,-11,35,-11,D);z.line(35,-13,36,-12,K);z.line(27,-9,27,-5,H);z.line(28,-9,28,-5,L);z.line(31,-9,31,-5,K);z.line(32,-8,32,-5,D);z.rect(27,-10,6,1,G);z.pix(28,-10,C);
  // unten: die gezahnte Bahn, schwarzes Eisen, blanke Zahnspitzen
  z.poly([[25,5],[34,5],[33,9],[37,10],[38,12],[38,14],[21,14],[21,12],[22,10],[26,9]],R);z.poly([[26,5],[33,5],[32,10],[36,11],[37,13],[37,14],[22,14],[22,12],[23,11],[27,10]],I);
  z.line(23,11,27,11,J);z.line(27,5,27,9,J);z.line(32,5,32,9,X);z.line(23,13,36,13,X);z.rect(27,9,6,1,G);z.pix(28,9,C);
  for(let i=0;i<5;i++){const x=21+i*3.5|0;z.poly([[x,14],[x+4,14],[x+3,17],[x+2,18],[x+1,17]],R);z.rect(x+1,14,2,1,A);z.pix(x+3,14,J);z.pix(x+1,15,A);z.pix(x+2,15,J);z.pix(x+1,16,H)}
  // Block in der Mitte, die obere Hälfte hell, die untere dunkel, quer darüber die goldene Waage
  z.rect(23,-5,13,11,R);z.rect(24,-4,11,5,K);z.rect(24,1,11,4,I);z.line(24,-4,34,-4,L);z.line(24,-3,24,0,L);z.line(34,1,34,4,X);z.line(24,4,34,4,X);
  z.line(26,-2,32,-2,G);z.line(29,-3,29,3,G);z.pix(29,-3,C);z.line(28,3,30,3,G);z.pix(26,-1,T);z.pix(32,-1,T);z.line(25,0,27,0,C);z.line(31,0,33,0,C);z.pix(26,1,G);z.pix(32,1,G)}
});
