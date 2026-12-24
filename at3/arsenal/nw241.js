// NW241 Plough Blade (Zweihänder 0). Vorbild: römische und mediterrane Pflugschar eines Hakenpflugs: pfeilförmiges, flaches Eisen mit zwei Schultern, hinten umgeschlagene Lappen als Tülle; hier zwischen zwei Bretter genagelt, die hinten auseinanderstehen wie die Sterzen am Pflug. Die Schultern sind breiter als ein Drittel der Klinge, weil man die Pflugschar genau an diesem Pfeil erkennt; der Griff ist mit 6 Punkten einen dicker als üblich, weil er aus zwei Brettern besteht.
AT3ARSENALBILD.neu('nw241',{
 satz:'Still used for putting things in the ground.',
 spitze:55,
 flaechen:[[20,-8,35,17]],
 male(z,q){const R='#1e1813',W='#8a6540',V='#aa8152',H='#cba46f',X='#5d4128',I='#e0c08a',M='#6f7472',L='#989d98',G='#d3d7cd',D='#4c5150',K='#35393a',O='#87472a',U='#b26b3d',B='#c2a569',C='#7f6439',E='#4a3423',F='#6f5136',N='#6f8a3c';
  // Pflugschar: Pfeil mit zwei Schultern, Mittelgrat, blank gescheuerte Schneiden
  z.poly([[13,-4],[20,-5],[23,-8],[26,-8],[34,-6],[44,-3],[52,-1],[55,0],[55,1],[52,2],[44,4],[34,7],[26,9],[23,9],[20,6],[13,5]],R);
  z.poly([[14,-3],[21,-4],[24,-7],[26,-7],[34,-5],[44,-2],[54,0],[44,3],[34,6],[26,8],[24,8],[21,5],[14,4]],G);
  z.poly([[14,-3],[21,-4],[24,-6],[26,-6],[34,-4],[44,-1],[53,0],[44,2],[34,5],[26,7],[24,7],[21,5],[14,4]],M);
  z.poly([[22,1],[53,1],[44,2],[34,5],[26,7],[24,7],[21,5]],D);z.line(24,-6,26,-6,L);z.line(26,-6,34,-4,L);z.line(24,0,50,0,L);z.line(24,1,46,1,K);z.pix(51,0,G);z.pix(52,0,G);z.line(27,-4,33,-3,L);
  // Rost, Kratzer vom Acker, angetrocknete Erde und ein Halm
  z.rect(28,-3,3,2,O);z.pix(31,-2,U);z.rect(36,2,3,1,O);z.pix(38,3,U);z.line(38,-2,43,-1,K);z.line(31,4,36,3,L);
  z.poly([[23,4],[27,3],[30,5],[28,7],[25,7]],E);z.pix(25,4,F);z.pix(26,5,F);z.pix(28,5,F);z.line(24,8,22,11,N);z.line(25,8,25,11,N);z.pix(23,9,R);
  // zwei dünne Bretter, hinten gespreizt; das untere liegt vorn und reicht weiter
  z.poly([[-19,-6],[-17,-7],[-11,-3],[17,-3],[19,-2],[18,1],[-12,1],[-19,-4]],R);z.poly([[-18,-5],[-17,-6],[-11,-2],[16,-2],[18,-1],[17,0],[-12,0],[-18,-4]],V);
  z.line(-17,-6,-11,-2,H);z.line(-10,-2,16,-2,H);z.pix(17,-1,I);z.pix(18,-1,I);z.pix(-18,-5,I);z.pix(-17,-5,I);z.line(3,-1,8,-1,X);
  z.poly([[-20,8],[-22,6],[-12,0],[21,0],[22,1],[19,2],[20,3],[-11,3]],R);z.poly([[-20,7],[-21,6],[-12,1],[20,1],[18,2],[-11,2]],W);
  z.line(-20,6,-12,1,V);z.line(-11,1,19,1,V);z.line(-9,2,-3,2,X);z.line(8,2,16,2,X);z.pix(19,1,I);z.pix(20,1,I);z.pix(-20,7,I);z.pix(-21,6,I);
  // krumme Nägel halten das Eisen
  for(const[x,y]of[[14,-1],[16,2],[11,2]]){z.rect(x-1,y-1,3,3,R);z.rect(x-1,y-1,2,2,L);z.pix(x-1,y-1,G)}
  // zwei Strickbünde: vor der Hand und wo die Bretter auseinandergehen
  for(const[x,b]of[[-12,3],[6,3]]){z.rect(x-1,-4,b+2,8,R);for(let i=0;i<b;i++)z.line(x+i,-3,x+i,2,i&1?C:B);z.pix(x,-3,I);z.pix(x+2,-3,I);z.pix(x,1,I)}
  z.line(-12,4,-13,8,R);z.line(-11,4,-12,8,B)}
});
