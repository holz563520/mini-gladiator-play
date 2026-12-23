// NW264 Verutum (Wurfspieß 1). Vorbild: Verutum der Legion, der kleine Wurfspieß neben dem schweren Pilum: nur gut 1,1 m Schaft, dünn wie ein Stock, vorn eine rund 13 cm lange dreieckige Eisenspitze mit kurzer Hinterkante auf kurzer Tülle, mit Garn festgebunden.
AT3ARSENALBILD.neu('nw264',{
 satz:'The small one. They hand you six and expect one back.',
 spitze:38,
 flaechen:[[20,-5,18,11]],
 male(z,q){const R='#261a12',W='#b98a55',V='#e2b97e',X='#80552f',M='#a3aeb2',K='#eef4f5',D='#566167',G='#d8c79a',S='#8c7a52';
  // dünner Schaft, hinten schlicht angespitzt
  z.rect(-20,-1,40,3,R);z.pix(-21,0,R);z.line(-20,0,20,0,W);for(const x of [-18,-14,-10,8,12,16])z.line(x,0,x+1,0,V);for(const x of [-16,-12,10,15])z.pix(x,0,X);
  // Garnwicklung an der Hand
  z.rect(-5,-2,10,5,R);z.rect(-4,-1,8,3,S);for(let x=-4;x<4;x+=2)z.line(x,-1,x,1,G);
  // Garn hinter der Tülle, ein loses Ende
  z.rect(15,-2,5,5,R);z.rect(16,-1,3,3,S);z.line(16,-1,16,1,G);z.line(18,-1,18,1,G);z.pix(14,2,G);z.pix(13,3,G);z.pix(12,3,S);
  // Tülle
  z.rect(19,-2,4,5,R);z.rect(19,-1,4,3,D);z.line(19,-1,22,-1,M);
  // dreieckige Spitze, hinten kaum eingezogen
  z.poly([[20,-4],[22,-5],[24,-5],[38,0],[38,1],[24,6],[22,6],[20,5],[22,0]],R,true);z.poly([[21,-3],[23,-4],[24,-4],[36,0],[36,1],[24,5],[23,5],[21,4],[23,0]],M,true);
  z.line(24,-4,35,0,K,true);z.line(23,0,36,0,K,true);z.line(24,4,33,1,D,true);z.line(23,1,32,1,D,true)}
});
