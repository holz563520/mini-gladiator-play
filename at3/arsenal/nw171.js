// NW171 Poleaxe Hammer (Hammer 3). Vorbild: Mordaxt (Hache), Burgund und Frankreich um 1450: statt des Beils ein Hammer, dessen Schlagfläche in vier Zinken ausläuft (Krone), hinten ein Dorn, oben ein vierkantiger Stoßdorn, Eisenfedern am eckigen Eichenstiel und eine Scheibe, die die vordere Hand schützt.
AT3ARSENALBILD.neu('nw171',{
 satz:'A hammer, a spike and a crown. Two of them are for you.',
 spitze:40,
 flaechen:[[19,-15,13,8],[20,6,9,10],[32,-2,8,5]],
 male(z,q){const R='#17191c',M='#8a979e',L='#b7c4c8',H='#f1f8f7',D='#59656c',X='#363f45',W='#7c5232',V='#a8764a',S='#4d3120',G='#c99b45',g='#f0d288',o='#80591f',B='#6b2a24',b='#97443a',K='#3a1714';
  // eckiger Eichenstiel, hinten der Schuh mit kurzem Dorn
  z.rect(-17,-2,38,5,R);z.rect(-16,-1,36,3,W);z.line(-16,-1,19,-1,V);z.line(-16,1,19,1,S);
  z.poly([[-22,0],[-19,-2],[-15,-3],[-14,-3],[-14,3],[-15,3],[-19,2]],R);z.line(-21,0,-19,0,L);z.rect(-19,-1,4,3,M);z.line(-19,-1,-16,-1,H);z.line(-19,1,-16,1,X);z.rect(-16,-2,1,5,G);z.pix(-16,-2,g);
  // Griff: dunkelrotes Leder, schräg gewickelt
  z.rect(-10,-2,17,5,R);z.rect(-9,-1,15,3,B);for(let x=-9;x<6;x+=4){z.line(x,1,x+2,-1,b);z.pix(x+3,1,K);z.pix(x+3,0,K)}
  // Eisenfedern vom Kopf herab, mit Nieten
  z.poly([[11,0],[13,-2],[21,-2],[21,2],[13,2]],R);z.rect(12,-1,9,3,M);z.line(12,-1,20,-1,L);z.line(12,1,20,1,D);for(const x of [14,18]){z.pix(x,0,g);z.pix(x+1,0,o)}
  // Scheibe vor der Hand, von der Seite: gewölbt, mit Messingrand
  z.poly([[7,-5],[8,-6],[10,-6],[11,-4],[11,4],[10,6],[8,6],[7,5]],R);z.rect(8,-5,2,11,M);z.rect(8,-5,1,11,L);z.rect(10,-3,1,7,D);z.rect(8,-5,2,1,g);z.rect(8,5,2,1,o);z.pix(8,-3,H);z.pix(8,-2,H);
  // Dorn hinten: kräftig am Ansatz, leicht zur Hand gebogen
  z.poly([[21,2],[31,2],[30,6],[27,11],[21,17],[20,16],[22,11],[21,6]],R);
  for(let y=3;y<=15;y++){const t=(y-3)/12,m=25.5-4.6*t*t*.95,h=3.4*(1-t)+.3;for(let x=Math.round(m-h);x<=Math.round(m+h);x++)z.pix(x,y,x<m-h*.35?L:x<m+h*.3?M:X)}
  z.line(24,5,22,12,H);
  // Hammer: Hals, Block, dann die Krone aus Zinken
  z.rect(21,-7,10,6,R);z.rect(22,-7,8,6,M);z.rect(22,-7,2,6,L);z.rect(28,-7,2,6,D);
  z.rect(19,-12,14,6,R);z.rect(20,-11,12,4,M);z.rect(20,-11,12,1,H);z.rect(20,-8,12,1,D);z.rect(20,-10,2,2,L);z.rect(30,-10,2,3,X);
  for(const x of [19,24,29]){z.poly([[x,-11],[x,-13],[x+1,-16],[x+2,-16],[x+3,-13],[x+3,-11]],R);z.rect(x+1,-14,2,4,x===24?D:M);z.rect(x+1,-15,1,5,x===24?L:H);z.pix(x+2,-13,X)}
  z.line(23,-10,23,-9,D);z.line(28,-10,28,-9,D);
  // Mitte des Kopfs: Kasten mit Seitendorn, der auf uns zeigt
  z.rect(20,-4,13,8,R);z.rect(21,-3,11,6,M);z.rect(21,-3,11,1,L);z.rect(21,2,11,1,X);z.rect(21,-3,1,6,H);z.rect(31,-3,1,6,D);
  z.rect(24,-2,5,4,X);z.rect(25,-2,2,2,L);z.pix(25,-2,'#ffffff');z.rect(27,-2,1,2,M);z.rect(25,0,3,1,D);z.pix(22,1,g);z.pix(30,1,g);
  // Stoßdorn: vierkantig, Spitze auf der Achse
  z.poly([[32,-4],[34,-3],[40,-1],[40,1],[34,3],[32,4]],R);z.rect(33,-2,2,5,G);z.rect(33,-2,2,1,g);z.rect(33,2,2,1,o);z.rect(35,-1,3,1,H);z.rect(35,0,5,1,L);z.rect(35,1,3,1,D)}
});
