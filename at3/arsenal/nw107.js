// NW107 Bipennis (Doppelaxt 2). Vorbild: securis bipennis der Römer (Münzen, Reliefs, Opferbeile und Fasces): ein Eisenkopf mit Blatt auf beiden Seiten des Stiels, hier wie bei römischen Werkäxten mit fast rechteckigen Blättern auf schmalem Hals und nur leicht geschwungener Schneide; ein eiserner Querstift mit Ringkopf hält den Kopf auf dem Stiel.
AT3ARSENALBILD.neu('nw107',{
 satz:'Two blades, one pin. Nobody checks the pin.',
 spitze:36,
 flaechen:[[15,9,21,12],[15,-20,21,12]],
 male(z,q){const R='#1e2224',W='#8a4f2e',V='#b8764a',X='#5a301b',M='#7f8b90',L='#b3c0c3',H='#f1f8f7',D='#535f65',P='#98a5a9',K='#c23b2c',k='#7d231b',G='#d3a24a',g='#8a6428';
  // Stiel: roter Kornelkirschholz, hinten Bronzekappe, Griff mit rotem Riemen
  z.poly([[-17,-3],[-12,-3],[-12,-2],[34,-2],[34,3],[-12,3],[-12,4],[-17,4]],R);z.rect(-12,-1,45,3,W);z.rect(-12,-1,45,1,V);z.rect(-12,1,45,1,X);
  z.rect(-16,-2,4,5,G);z.rect(-16,-2,4,1,'#f4d58c');z.rect(-16,2,4,1,g);z.rect(-12,-2,1,5,R);
  for(let x=-7;x<5;x+=3){z.rect(x,-1,2,3,K);z.pix(x,1,k);z.pix(x+1,1,k);z.pix(x+1,-1,'#e8705c')}
  z.pix(8,0,X);z.pix(9,0,X);z.pix(12,0,V);
  // zwei rechteckige Blätter auf schmalem Hals, die Schneide leicht geschwungen; das obere fängt das Licht
  for(const s of[1,-1]){const o=s<0,p=(P,f)=>z.poly(P.map(([x,y])=>[x,s*y]),f),r=(x,y,b,h,f)=>z.rect(x,o?-y-h+1:y,b,h,f);
   p([[23,3],[30,3],[30,7],[34,8],[34,15],[36,18],[36,19],[31,21],[21,21],[16,19],[16,18],[18,15],[18,8],[23,7]],R);
   p([[24,3],[29,3],[29,8],[33,9],[33,15],[35,18],[31,20],[21,20],[17,18],[19,15],[19,9],[24,8]],H);
   p([[24,3],[29,3],[29,8],[33,9],[33,15],[30,17],[22,17],[19,15],[19,9],[24,8]],o?P:M);
   // dünn geschmiedet: Licht an der Kante, Schatten vorn, der Hals läuft als Grat aus
   r(19,9,4,1,L);r(19,9,1,6,L);r(33,10,1,5,D);r(30,8,3,1,o?L:D);r(24,4,1,5,L);r(28,4,1,5,D);r(25,8,3,3,L);r(26,11,1,2,L);
   // Schmiedefase
   for(let x=20;x<33;x++)z.pix(x,s*(x<22||x>30?16:17),D);
   for(const[x,y]of[[21,12],[22,13],[31,12],[30,13]])z.pix(x,s*y,o?M:D);
   z.pix(35,s*18,L);z.pix(34,s*18,L)}
  // Scharten
  z.loch(29,-21,2,1);z.pix(29,-20,R);z.pix(30,-20,R);z.loch(20,20,1,2);z.pix(20,19,R);
  // Haus, durch das der Stiel geht
  z.rect(21,-4,11,9,R);z.rect(22,-3,9,7,P);z.rect(22,-3,9,1,H);z.rect(22,3,9,1,D);z.rect(22,-3,1,7,L);z.rect(30,-3,1,7,D);z.rect(24,0,5,1,D);
  // Querstift durch den Stiel, dicht unter dem Kopf: oben Ring, unten umgeschlagen
  z.rect(16,-6,3,12,R);z.rect(17,-5,1,10,L);z.pix(17,4,D);z.pix(16,5,M);
  z.rect(15,-7,5,3,R);z.pix(16,-6,G);z.pix(18,-6,G);z.pix(17,-7,G);z.pix(17,-5,G)}
});
