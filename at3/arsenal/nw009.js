// NW009 Baselard (Dolch 2+). Vorbild: Basler Dolch, Schweiz und Süddeutschland, 14.–15. Jh.: Knauf und Parierstück sind zwei fast gleich lange Querbalken, der Griff steht dazwischen wie ein großes I; Griffschalen aus Buchsbaum, Balken mit Messing gefasst. Klinge zweischneidig, schlank dreieckig, mit Grat. Knauf und Parierbalken sind mit Rand 13 lang (Kennzeichen des Vorbilds), innen nur 2 dick.
AT3ARSENALBILD.neu('nw009',{
 satz:'Swiss-made. Neutral until drawn.',
 spitze:28,
 flaechen:[[11,-4,17,9]],
 male(z,q){const R='#1f1a18',M='#9aa8ae',L='#c5d0d3',H='#f3f9f7',D='#627078',X='#434f56',W='#a87a48',V='#d3a970',S='#744f2c',s='#4d331d',G='#c08f3e',g='#f1d288',o='#7b581f';
  // Griff: schmal in der Mitte, breiter zu den Balken
  z.poly([[-8,-3],[-5,-2],[5,-2],[7,-3],[7,4],[5,3],[-5,3],[-8,4]],R);z.rect(-7,-1,14,3,W);z.line(-7,-1,5,-1,V);z.line(-7,1,5,1,S);z.line(-3,0,-1,0,S);z.line(2,0,3,0,S);
  for(const x of [-5,0,4]){z.pix(x,0,g);z.pix(x,1,s)}
  // Knaufbalken: schmal, Enden mit Messing
  z.rect(-9,-6,4,13,R);z.rect(-10,-5,1,11,R);z.rect(-9,-5,2,11,W);z.rect(-9,-5,1,11,V);z.line(-8,-3,-8,3,S);
  z.rect(-9,-5,2,2,G);z.pix(-9,-5,g);z.rect(-9,4,2,2,G);z.pix(-8,5,o);z.pix(-9,0,g);z.pix(-8,0,o);
  // Klinge: schlankes Dreieck, beide Schneiden hell, Grat in der Mitte
  const h=x=>x<13?3:Math.max(0,Math.round(3-(x-12)*3/14));
  for(let x=8;x<28;x++)z.rect(x,-h(x)-1,1,2*h(x)+3,R);
  for(let x=9;x<28;x++){const n=h(x);for(let y=-n;y<=n;y++)z.pix(x,y,Math.abs(y)===n?H:y===0?X:y<0?L:M)}
  z.line(10,1,18,1,D);z.rect(24,0,4,1,H);z.pix(12,-1,G);z.pix(13,-1,g);z.pix(12,1,G);
  // Parierbalken: das zweite Ende des I
  z.rect(6,-6,4,13,R);z.rect(10,-5,1,11,R);z.rect(7,-5,2,11,W);z.rect(7,-5,1,11,V);z.line(8,-3,8,3,S);
  z.rect(7,-5,2,2,G);z.pix(7,-5,g);z.rect(7,4,2,2,G);z.pix(8,5,o);z.pix(7,0,g);z.pix(8,0,o)}
});
