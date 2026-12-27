// NW011 Stiletto (Dolch 3). Vorbild: norditalienisches Stilett, 1500 bis 1550 (Pitt Rivers Museum, Oxford): ganz aus Stahl, Heft wie eine Säule auf der Drehbank gedreht, Knauf mit Knöpfchen, dünne Parierstange mit Kugeln, kurzer gedrehter Fuß, davor eine dreikantige Nadel ohne Schneide.
AT3ARSENALBILD.neu('nw011',{
 satz:'No edge at all. It only has one point to make.',
 spitze:28,
 flaechen:[[8,-2,20,5]],
 male(z,q){const R='#171b20',D='#3f4a55',M='#76858f',L='#b3c0c7',H='#f2f9fa',B='#c99a3e',C='#f5dc90',V='#4a2230';
  // gedrehtes Teil: je Spalte die halbe Dicke samt Rand, Licht von oben, dunkler Bauch
  const dreh=(x0,P)=>{P.forEach((h,i)=>z.rect(x0+i,-h,1,2*h+1,R));
   P.forEach((h,i)=>{const x=x0+i;if(h<2){if(h)z.pix(x,0,M);return}z.rect(x,1-h,1,2*h-1,M);z.pix(x,1-h,h>2?H:L);if(h>2)z.pix(x,2-h,L);z.pix(x,h-1,D)})};
  // Knöpfchen, Knauf, Hals, bauchige Säule, Hals
  z.rect(-15,-1,2,3,R);z.pix(-14,0,L);dreh(-13,[2,3,3,2]);dreh(-9,[1,1,2,2,2,2,2,2,1,1,1]);
  // Ringe: Messing eingelegt, damit wenigstens etwas daran freundlich glänzt
  z.line(-11,-2,-11,2,B);z.pix(-11,-2,C);z.line(-5,-1,-5,1,B);z.pix(-5,-1,C);z.line(-2,-1,-2,1,B);z.pix(-2,-1,C);
  // Parierstange: dünner Stab, an den Enden kleine Kugeln
  z.rect(2,-5,3,11,R);z.rect(3,-4,1,9,M);z.line(3,-3,3,-2,L);z.line(3,2,3,3,D);
  for(const y of[-5,5]){z.rect(1,y-1,5,3,R);z.rect(2,y-2,3,5,R);z.rect(2,y-1,3,3,M);z.rect(2,y-1,2,1,H);z.pix(4,y+1,D);z.pix(3,y,L)}
  z.rect(1,-2,5,5,R);z.rect(2,-1,3,3,M);z.line(2,-1,4,-1,H);z.line(2,1,4,1,D);
  // gedrehter Fuß der Klinge: eine Einschnürung, ein Wulst
  dreh(6,[1,2]);
  // Nadel: drei Kanten, oben helle Fläche, Grat, unten dunkle Fläche; keine Schneide
  z.poly([[8,-2],[16,-2],[24,-1],[28,0],[28,1],[24,2],[16,3],[8,3]],R);
  z.line(8,-1,19,-1,L);z.line(8,0,27,0,H);z.line(8,1,19,1,D);z.line(20,0,23,0,L);
  // Kerbe je Kunde, winzig, am Fuß der Nadel; ein dunkler Rest in der Hohlkehle
  z.pix(10,1,V);z.pix(12,1,V);z.pix(14,1,V)}
});
