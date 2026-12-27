// NW268 Soliferrum (Wurfspeer 2+). Vorbild: Soliferrum der Iberer, 5.–1. Jh. v. Chr.: Schaft und Spitze aus einem einzigen Stück Eisen geschmiedet, daumendünn, fast zwei Meter lang; kleine Spitze mit zwei Widerhaken, in der Mitte ein Griffstück mit umlaufenden Rippen, hinten spitz auslaufend. In Gräbern liegt es oft absichtlich verbogen, daher die Hammerspuren vom Geradeklopfen.
AT3ARSENALBILD.neu('nw268',{
 satz:'One piece of iron. Nothing to repair, only to pull out.',
 spitze:41,
 flaechen:[[27,-5,14,11]],
 male(z,q){const R='#17191c',M='#6c7579',L='#a3b0b3',H='#e6efee',D='#454d52',F='#8a5233',G='#5f3825',C='#8f9b9e';
  // Stange: rundes Eisen, hinten zur Spitze ausgezogen, auf der ganzen Länge Hammerflächen
  z.poly([[-23,0],[-18,-1],[30,-1],[30,2],[-18,2],[-23,1]],R);z.line(-22,0,30,0,M);z.line(-20,0,-16,0,L);for(let x=-14;x<30;x+=5){z.pix(x,0,H);z.pix(x+1,0,L);z.pix(x+3,0,D)}
  // Rost in den alten Knickstellen
  for(const[x,c]of[[-20,F],[-19,G],[15,F],[16,G],[22,F]])z.pix(x,0,c);
  // Griffstück: Verdickung mit Rippen, damit es in schwitziger Hand nicht rutscht
  z.poly([[-10,-1],[-8,-2],[9,-2],[11,-1],[11,2],[9,3],[-8,3],[-10,2]],R);z.rect(-9,-1,19,3,M);z.line(-8,-1,8,-1,L);z.line(-8,1,8,1,D);
  for(const x of[-8,-5,-2,1,4,7]){z.line(x,-1,x,1,C);z.pix(x,-1,H);z.pix(x+1,0,D)}
  // Ring vor der Spitze, aus demselben Eisen gestaucht
  z.rect(23,-2,4,5,R);z.rect(24,-1,2,3,C);z.pix(24,-1,H);z.pix(25,1,D);
  // Spitze: schmal, zwei lange Widerhaken, scharf geschliffen
  z.poly([[29,-1],[26,-5],[29,-5],[36,-2],[41,0],[41,1],[36,3],[29,6],[26,6],[29,2]],R);
  z.poly([[30,0],[29,-3],[35,-1],[40,0],[40,1],[30,1]],L);z.poly([[30,0],[40,0],[40,1],[35,2],[29,4],[30,1]],M);
  z.line(28,-4,30,-3,H);z.line(30,-3,36,-1,H);z.line(28,4,30,3,D);z.line(31,3,36,1,D);z.line(31,0,40,0,H);z.pix(28,5,D)}
});
