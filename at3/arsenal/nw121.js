// NW121 Table Leg (Keule 0). Vorbild: auf der Drehbank gedrechselte Möbelbeine der römischen Kaiserzeit (Glockenfuß, Ringe, Vasenbauch, eckiger Block, Zapfen). Aus dem Tisch herausgerissen: Vorn hängt quer noch ein Splitter der Platte, der Zapfen mit Keil steht durch.
AT3ARSENALBILD.neu('nw121',{
 satz:'The other three legs are still at the party.',
 spitze:29,
 flaechen:[[9,-13,20,24]],
 male(z,q){const R='#22170f',W='#9c6236',V='#c98b52',G='#e8b67a',X='#6e4022',N='#472814',F='#d9b27a',f='#f0d6a4',P='#7d5a3a',p='#a27a50',d='#553a24';
  // gedrechselter Verlauf: halbe Breite samt Rand je Bildpunkt, von x = −19 an
  const O=[4,5,5,4,3,2,2,3,3,2,2,2,2,2,2,2,2,2,2,2,2,2,2,3,5,5,3,3,5,5,3,4,5,6,7,7,7,6,5,4];
  O.forEach((h,i)=>z.rect(i-19,-h,1,2*h+1,R));
  O.forEach((h,i)=>{if(!i)return;const x=i-19,b=h-1;z.rect(x,-b,1,2*b+1,W);z.pix(x,-b,V);z.pix(x,b,X);if(b>2){z.pix(x,1-b,G);z.pix(x,b-1,X)}if(b>4)z.pix(x,2-b,V)});
  // Schatten in den Kehlen, Licht auf den Ringen
  for(const x of [-14,-10,4,7,8,11]){const b=O[x+19]-1;z.rect(x,-b,1,2*b+1,N);z.pix(x,-b,X)}for(const x of [5,9])z.pix(x,-4,G);z.rect(14,1,1,3,X);z.rect(16,-2,1,3,X);z.line(-8,0,2,0,X);
  // eckiger Block
  z.rect(20,-6,4,13,R);z.rect(20,-5,3,11,W);z.rect(20,-5,3,1,G);z.rect(20,-4,1,9,V);z.rect(20,4,3,2,X);
  // Splitter der Platte: steht quer, oben lang und spitz gerissen, unten kurz
  z.poly([[22,-7],[21,-10],[22,-14],[24,-12],[25,-10],[26,-13],[28,-9],[28,-3],[28,4],[27,9],[26,7],[25,11],[23,8],[22,7]],R);
  z.poly([[23,-7],[22,-10],[23,-12],[24,-10],[25,-8],[26,-10],[27,-8],[27,-3],[27,4],[26,6],[25,8],[24,7],[23,6]],P);
  z.rect(23,-7,1,13,p);z.rect(26,-7,1,11,d);z.line(25,-6,25,-2,d);z.line(25,2,25,6,d);
  z.line(22,-11,23,-8,f);z.pix(26,-10,f);z.pix(26,-9,F);z.pix(24,-9,F);z.pix(25,8,f);z.pix(24,7,F);z.pix(26,6,f);
  // Weinfleck auf der Oberseite, krummer Nagel
  z.rect(26,-6,1,3,'#6b2230');z.pix(26,3,'#6b2230');z.pix(23,4,'#aab4b6');
  // Zapfen mit Keil, auf der Achse
  z.rect(24,-2,5,5,R);z.rect(24,-1,5,3,V);z.rect(24,-1,5,1,G);z.rect(24,1,5,1,X);z.rect(26,0,3,1,N);z.pix(28,-1,f)}
});
