// NS043 Aspis (Mittlerer Rundschild 1). Vorbild: der argivische Schild der griechischen Hopliten (7. bis 4. Jh. v. Chr.), gewölbtes Holz mit abgesetztem Bronzerand, innen Armschiene (Porpax) und Griffseil am Rand. Unten die Lederschürze der Vasenbilder gegen Pfeile auf die Beine.
AT3ARSENALBILD.neu('ns043',{
 satz:'Come home with it or on it. Mother has not decided.',
 umriss:(x,y)=>x*x+(y+4)**2<=132||(y>4&&y<=15&&Math.abs(x)<=6+(y-4)*.16)||(y>15&&y<=17&&Math.abs(x)<=8&&(x+8)%4!==3),
 vorn(z,q){const f=z.farben,B='#c4883a',H='#f0cd86',D='#7a4c22',C='#efe3c2',L='#a4623a';
  // Schürze: Leder mit Borte und Zickzack, hängt hinter dem Rand
  z.rect(-9,4,19,16,L);z.rect(-9,8,3,12,'#bd7a4a');z.rect(5,8,4,12,'#83492b');
  for(let x=-9;x<=9;x++){z.pix(x,13,'#5b321f');z.pix(x,10+Math.abs((x+20)%4-2),C);z.pix(x,14,C)}
  // Bronzerand: oben links hell, unten rechts dunkel; darin die gewölbte Fläche
  z.kreis(0,-4,12,B);for(let y=-17;y<=8;y++)for(let x=-12;x<=12;x++){const r=Math.hypot(x,y+4),l=(-x-y-4)/(r||1);if(r<=11.8&&r>8.6)z.pix(x,y,r<9.5?'#4b2f18':l>.9?H:l>-.5?B:D)}
  const F=f.stoff==='#854b3e'?['#8c3f31','#b0604a','#632b23']:['#2f6079','#4f8ba3','#214658'];
  z.kreis(0,-4,8,F[0]);z.poly([[-8,-5],[-6,-10],[0,-13],[4,-12],[-3,-9],[-6,-4]],F[1]);z.poly([[8,-3],[7,2],[1,5],[-5,3],[2,2],[6,-2]],F[2]);
  // ein Band brechender Wellen quer über die Wölbung, darunter eine Wasserlinie
  const W=['..###...','.##..#..','.##.##..','.##.....','###.....','########'];
  for(let j=0;j<6;j++)for(let x=-8;x<=8;x++)if(W[j][(x+28)%8]==='#'&&x*x+(j-3)**2<72)z.pix(x,j-7,x>3?'#d3c6a1':C);
  for(let x=-6;x<=6;x++)if(x&3)z.pix(x,1,F[1]);
  // Licht auf der Wölbung, vier Randniete
  z.pix(-4,-10,'#cfe3e6');z.pix(-3,-11,'#cfe3e6');for(const [x,y] of [[0,-14],[0,6],[-10,-4],[10,-4]])z.pix(x,y,D)},
 hinten(z,q){const f=z.farben,B='#c4883a',D='#7a4c22',H='#f0cd86';
  z.rect(-9,4,19,16,'#7d4a2d');for(const x of [-5,0,5])z.line(x,8,x,18,'#673a23');z.rect(-9,13,19,1,'#4d2a1a');
  z.kreis(0,-4,12,B);for(let y=-17;y<=8;y++)for(let x=-12;x<=12;x++){const r=Math.hypot(x,y+4),l=(-x-y-4)/(r||1);if(r>9.5)z.pix(x,y,l>.9?H:l>-.5?B:D)}
  z.kreis(0,-4,9,'#4b2f18');z.kreis(0,-4,8,'#8d623b');z.poly([[-8,-7],[-4,-12],[3,-12],[-5,-4],[-8,-2]],'#74502f');for(let x=-6;x<=7;x+=4)z.line(x,-10,x,2,'#6b482b');
  // Porpax in der Mitte, Griffseil am Rand
  z.rect(-2,-9,5,11,D);z.rect(-2,-9,4,10,B);z.rect(-2,-9,1,10,H);z.rect(-3,-10,7,1,D);z.rect(-3,1,7,1,D);z.line(7,-8,6,-4,'#e2d0a4');z.line(6,-4,7,0,'#b89f6c');z.pix(7,-8,D);z.pix(7,0,D)}
});
