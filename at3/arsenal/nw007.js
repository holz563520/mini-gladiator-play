// NW007 Kidney Dagger (Dolch 2). Vorbild: Nierendolch (ballock dagger), England 14. bis 16. Jh., viele davon auf der Mary Rose: Heft aus einem Stück Buchsbaum, das nach hinten wie eine Trompete breiter wird, vorn zwei runde Knubbel statt einer Parierstange, dazwischen eine Zwinge aus Messing; schmale, einschneidige Klinge mit dickem Rücken.
AT3ARSENALBILD.neu('nw007',{
 satz:'The shape is a coincidence. The aim is not.',
 spitze:28,
 flaechen:[[10,-3,18,6]],
 male(z,q){const R='#2a1a10',W='#b98647',H='#e6bd7c',D='#80562b',X='#5d3b1d',S='#23292c',M='#9caab0',L='#c3ced1',K='#eff7f6',U='#5d6b72',B='#c99a3e',C='#f3d98c';
  // Heft: hinten flach gedrechselte Kappe mit Messingniet, in der Mitte schmal
  z.poly([[-13,-2],[-12,-3],[-10,-3],[-8,-2],[3,-2],[3,3],[-8,3],[-10,4],[-12,4],[-13,3]],R);
  z.poly([[-12,-1],[-11,-2],[-10,-2],[-8,-1],[3,-1],[3,2],[-8,2],[-10,3],[-11,3],[-12,2]],W);
  z.pix(-11,-2,H);z.line(-10,-1,2,-1,H);z.pix(-11,2,D);z.line(-10,1,2,1,D);
  z.rect(-13,0,2,1,B);z.pix(-13,0,C);z.line(-9,-1,-9,1,D);z.line(-6,0,-4,0,D);z.line(-1,0,1,0,D);z.pix(-4,1,X);
  // die beiden Knubbel, rund wie Nüsse, Licht von oben
  for(const s of [-1,1]){
   for(const [y,x,b] of [[6,3,3],[5,2,5],[4,1,7],[3,1,7],[2,1,7],[1,2,5]])z.rect(x,y*s,b,1,R);
   z.rect(3,5*s,3,1,W);z.rect(2,2*s-1*(s<0?2:0),5,3,W);z.rect(3,s,3,1,W);
   const o=s<0?-5:1;z.line(3,o,4,o,H);z.line(2,o+1,2,o+2,H);z.rect(3,o+1,2,1,'#fbe3b0');z.line(6,o+2,6,o+3,D);z.line(3,o+4,5,o+4,D);z.pix(5,o+3,D)}
  z.rect(2,0,5,1,X);z.pix(2,0,D);
  // Zwinge aus Messing
  z.rect(8,-3,2,7,S);z.rect(8,-2,1,5,B);z.pix(8,-2,C);
  // Klinge: dicker dunkler Rücken oben, Schneide unten, läuft gleichmäßig zur Spitze zu
  z.poly([[10,-3],[17,-3],[25,-1],[28,0],[28,1],[24,2],[17,3],[10,3]],S);
  z.poly([[10,-2],[17,-2],[24,0],[27,0],[27,1],[23,1],[17,2],[10,2]],M);
  z.line(10,-2,16,-2,U);z.line(17,-1,19,-1,U);z.line(10,-1,16,-1,L);z.line(10,1,18,1,K);z.line(19,0,26,0,K);z.pix(27,0,K);
  // Schmiedezeichen
  z.pix(12,0,B);z.pix(13,0,B)}
});
