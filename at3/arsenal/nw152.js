// NW152 Shishpar (Streitkolben 3+). Vorbild: indischer Blattkolben (shishpar), 17. und 18. Jh. (Metropolitan Museum, Royal Armouries): ganz aus Stahl, sieben wie Wellen geschwungene Schlagblätter mit Haken nach vorn, dazu der Korbgriff eines Khanda-Schwerts: Stichplatte, breiter Bügel vor den Fingern, Tellerknauf mit langem Dorn. Der Korb ist größer als sonst eine Parierstange, weil man das Vorbild gerade an ihm erkennt.
AT3ARSENALBILD.neu('nw152',{
 satz:'Seven blades, one basket. It is not for flowers.',
 spitze:37,
 flaechen:[[16,-14,21,29]],
 male(z,q){const R='#15171c',M='#8593a0',L='#b9c6cf',H='#f2f8fa',D='#4b5763',T='#2f3841',B='#c4933a',G='#ffe08c',S='#7a5520',C='#7b2430',CH='#b04a50',CD='#4a141d';
  // Dorn und Tellerknauf hinten
  z.poly([[-22,0],[-17,-2],[-13,-2],[-13,3],[-17,3],[-22,1]],R);z.line(-21,0,-14,0,L);z.line(-17,-1,-14,-1,H);z.line(-17,1,-14,1,D);
  z.rect(-14,-5,4,11,R);z.rect(-13,-4,2,9,B);z.line(-13,-4,-13,3,G);z.line(-12,1,-12,4,S);
  // Stiel aus Stahl mit Goldringen
  z.rect(6,-2,14,5,R);z.rect(6,-1,14,3,M);z.line(6,-1,19,-1,H);z.line(6,1,19,1,D);for(const x of [12,15]){z.line(x,-1,x,1,B);z.pix(x,-1,G)}
  // Griff: Polster aus rotem Samt
  z.rect(-10,-2,15,5,R);z.rect(-10,-1,15,3,C);z.line(-10,-1,4,-1,CH);z.line(-10,1,4,1,CD);for(let x=-8;x<4;x+=3)z.pix(x,0,G);
  // Korb: Stichplatte vorn, von ihr läuft der Bügel unter den Fingern zurück zum Knauf
  z.poly([[8,5],[8,8],[5,10],[-6,10],[-11,7],[-13,4],[-10,4],[-9,6],[-5,8],[4,8],[5,5]],R);z.line(-11,5,-9,7,M);z.line(-9,7,-5,9,L);z.line(-5,9,5,9,L);z.line(5,9,7,7,M);for(const x of [-4,0,4])z.pix(x,9,G);
  z.poly([[3,-7],[6,-8],[9,-6],[9,7],[6,9],[3,8]],R);z.poly([[4,-6],[6,-7],[8,-5],[8,6],[6,8],[4,7]],M);z.line(4,-6,4,6,H);z.line(5,-6,5,-4,L);z.line(7,-4,7,6,D);z.line(6,-4,6,5,B);z.pix(6,-4,G);z.pix(6,-2,G);z.pix(6,0,G);z.pix(6,3,G);
  // Blätter: je Seite außen ein großes, davor ein verkürztes; hinten flach ansteigend, vorn ein Haken nach vorn
  const F=[[17,2],[19,3],[21,6],[23,10],[26,13],[31,13],[29,11],[29,9],[30,7],[33,4],[33,2]],f=[[18,2],[20,3],[22,5],[25,7],[29,7],[28,5],[29,4],[32,3],[32,2]];
  for(const s of [-1,1]){const o=s>0?1:0,P=A=>A.map(([x,y])=>[x,y*s+o]),l=(a,b,c,d,k)=>z.line(a,b*s,c,d*s,k);
   z.poly(P(F),R);z.poly(P([[19,2],[21,4],[23,8],[24,10],[26,12],[29,12],[28,11],[28,8],[29,6],[32,4],[32,2]]),s<0?M:D);
   l(20,4,22,7,s<0?H:M);l(22,8,24,10,s<0?H:M);l(24,11,29,12,s<0?H:L);l(27,10,28,7,s<0?L:M);l(28,7,31,4,s<0?L:M);z.pix(25,8*s,B);z.pix(26,8*s,G);
   z.poly(P(f),R);z.poly(P([[19,2],[22,3],[25,6],[28,6],[27,5],[28,3],[31,2]]),s<0?L:M);l(21,3,24,5,s<0?H:L);l(25,6,27,6,s<0?H:L)}
  // siebtes Blatt zeigt genau nach vorn: nur seine Schneide ist zu sehen
  z.rect(17,-2,17,5,R);z.rect(18,-1,15,3,T);z.line(18,0,32,0,H);z.line(21,-1,29,-1,L);z.line(21,1,29,1,D);
  // Kragen und Knospe vorn
  z.rect(16,-3,3,7,R);z.rect(17,-2,1,5,B);z.pix(17,-2,G);z.poly([[31,-3],[34,-3],[37,0],[37,1],[34,4],[31,4]],R);z.rect(32,-2,2,5,B);z.line(32,-2,33,-2,G);z.line(34,-1,34,1,B);z.line(34,0,36,0,G);z.pix(35,1,S)}
});
