// NW185 Winged Spear (Speer 1+). Vorbild: Flügellanze der Karolinger, 8. bis 10. Jh.: langes, schmales Blatt mit eckigen Schultern und Mittelgrat, sehr lange achtkantige Tülle, an ihr zwei aus Eisen geschmiedete Flügel, die sich nach vorn biegen; Tülle mit Rillenbündeln verziert, Eschenschaft mit Kreuzschnürung und Eisenkappe.
// Regel 9: Flügel zusammen 17 breit, weil man die Lanze genau an ihnen erkennt; jeder ist dafür nur 4 dick.
AT3ARSENALBILD.neu('nw185',{
 satz:'Wings, so it stops going in. It was enjoying itself.',
 spitze:49,
 flaechen:[[31,-4,18,9]],
 male(z,q){const R='#211d1c',W='#9a6a3c',V='#cb9a5e',S='#694524',L='#d8c391',Q='#8d7549',X='#4a2f1c',M='#98a5aa',H='#f0f7f6',D='#525f66',K='#74828a',I='#c0ccd0',G='#c79a45',C='#f2d68c';
  // Schaft: dünn, nachgedunkelt, hinten Eisenkappe mit stumpfem Dorn
  z.rect(-17,-2,37,4,R);z.rect(-17,-1,37,2,W);z.line(-17,-1,19,-1,V);for(const x of[-13,11,15])z.line(x,0,x+3,0,S);
  z.poly([[-21,-1],[-19,-2],[-15,-3],[-15,3],[-19,2],[-21,1]],R);z.rect(-19,-1,4,2,K);z.line(-20,0,-16,0,D);z.line(-18,-1,-16,-1,I);
  // Kreuzschnürung für die Hand, ein Ende hängt durch
  z.rect(-9,-3,17,6,R);z.rect(-8,-2,15,4,Q);for(let x=-8;x<6;x+=4){z.line(x,-2,x+3,1,L);z.line(x,1,x+3,-2,L);z.pix(x+1,1,X)}z.line(-8,3,-10,6,R);z.line(-9,3,-11,6,L);z.pix(-11,7,L);
  // Flügel: wachsen aus der Tülle und biegen sich nach vorn, Spitzen gerundet
  for(const s of[-1,1]){const p=A=>A.map(([x,y])=>[x,s<0?-y+1:y]);
   z.poly(p([[20,2],[26,2],[26,5],[28,7],[30,8],[29,9],[25,9],[21,7],[20,4]]),R);
   z.poly(p([[21,2],[25,2],[25,5],[27,7],[28,8],[25,8],[22,6],[21,4]]),s<0?M:K)}
  z.line(21,-3,21,-4,H);z.line(22,-6,25,-7,H);z.line(25,-7,27,-7,I);z.line(24,-2,24,-4,D);z.line(21,3,21,4,I);z.line(22,6,24,8,D);z.line(25,8,27,8,D);z.line(24,3,25,6,M);
  // lange achtkantige Tülle mit Rillenbündeln
  z.poly([[17,-3],[24,-3],[33,-2],[33,3],[24,4],[17,4]],R);z.poly([[18,-2],[24,-2],[33,-1],[33,2],[24,3],[18,3]],K);z.line(18,-2,24,-2,H);z.line(25,-1,32,-1,H);z.line(18,0,32,0,I);z.line(18,2,24,2,D);z.line(25,1,32,1,D);
  for(const x of[18,20,27,29])z.line(x,x<25?-2:-1,x,x<25?2:1,R);z.line(19,-2,19,2,G);z.pix(19,-2,C);z.line(28,-1,28,1,G);z.pix(28,-1,C);
  // Blatt: eckige Schultern, dann schnurgerade zur Spitze
  z.poly([[30,-1],[33,-4],[36,-4],[43,-2],[49,0],[49,1],[43,3],[36,5],[33,5],[30,2]],R);
  z.poly([[32,-1],[33,-3],[36,-3],[43,-1],[48,0],[48,1],[43,2],[36,4],[33,4],[32,2]],M);
  z.poly([[33,1],[47,1],[43,2],[36,4],[33,4]],K);z.line(33,-3,36,-3,H);z.line(37,-2,42,-1,H);z.line(43,-1,47,0,H);z.line(33,3,36,3,D);z.line(37,2,42,2,D);
  z.line(31,0,47,0,H);z.pix(48,0,H);z.line(33,1,40,1,D);z.pix(34,2,D);
  // eine Scharte von einem Helm
  z.pix(39,-3,R);z.pix(39,-2,D)}
});
