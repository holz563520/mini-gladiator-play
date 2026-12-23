// NW324 Longbow (Bogen 1). Vorbild: englischer Langbogen aus Eibe, wie die Bogen der Mary Rose (1545), im Schnitt 1,98 m: aus einem Stück, gleichmäßig zu den Enden dünner, heller Splint außen, rötliches Kernholz innen, kein abgesetzter Griff, Hornspitzen über der Sehnenkerbe.
AT3ARSENALBILD.neu('nw324',{
 satz:'Taller than the archer. Usually brighter, too.',
 spitze:10,
 flaechen:[[4,-16,7,12],[4,4,7,12]],
 male(z,q){const R='#2a150e',K='#97502b',D='#6d331c',S='#ecd29a',V='#d0a765',H='#2e2824',L='#8d8377',B='#e2d5b4';
  for(const s of [1,-1]){const o=s<0?-1:0,P=L=>L.map(([x,y])=>[x,y*s]),l=(a,b,c,d,f)=>z.line(a,b*s+o,c,d*s+o,f),p=(x,y,f)=>z.pix(x,y*s+o,f);
   // Arm: ein einziger ruhiger Bogen vom Griff bis zum Horn, nirgends eine Stufe
   z.poly(P([[5,0],[10,0],[10,5],[9,10],[7,15],[3,20],[-2,24],[-5,25],[-5,22],[-1,20],[3,15],[5,10],[6,5]]),R);
   z.poly(P([[6,0],[9,0],[9,5],[8,10],[6,15],[2,20],[-3,23],[-4,22],[0,20],[4,15],[6,10],[7,5]]),K);
   // Splint: heller Streif am Rücken, scharfe Grenze zum Kernholz; Bauch dunkel gerundet
   l(9,0,9,5,S);l(9,5,8,10,S);l(8,10,6,15,S);l(6,15,2,20,S);l(2,20,-3,23,V);
   l(7,3,6,9,D);l(6,9,4,14,D);l(4,14,0,19,D);
   // Hornspitze: dunkler Haken nach vorn, eine Glanzkante, Sehnenschlaufe in der Kerbe
   z.poly(P([[-3,22],[-3,24],[-5,26],[-4,29],[-6,29],[-8,26],[-6,22]]),H);l(-7,26,-6,28,L);l(-3,22,-5,22,B)}
  // Aststellen in der Eibe, Zeichen des Bogners, Pfeilauflage aus Horn
  z.pix(7,-12,R);z.pix(7,9,R);
  z.line(6,2,8,4,B);z.line(8,2,6,4,B);z.rect(9,-3,1,2,H)}
});
