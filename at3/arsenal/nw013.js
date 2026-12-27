// NW013 Kris (Dolch 4). Vorbild: Keris aus Java mit sieben Bögen (luk pitu): Klinge aus gefaltetem Eisen und nickelhaltigem Eisen, das Muster (Pamor) hell auf dunklem Grund; am Heft das schräge Querstück (Ganja), auf einer Seite lang und spitz, auf der anderen als kleiner Rüssel eingerollt; Ring mit Steinen, Griff aus geschnitztem Holz, wie eine Pistole abgeknickt.
AT3ARSENALBILD.neu('nw013',{
 satz:'Seven waves. You are washed out by the third.',
 spitze:28,
 flaechen:[[8,-4,20,9]],
 male(z,q){const R='#15161a',M='#5c6874',L='#c3d0d6',H='#f5fbfa',D='#3a444f',W='#6d3524',V='#a75d3b',X='#421d15',h='#d08a5a',G='#d3a144',C='#fbe29a',g='#84601f',T='#c23a34';
  // Griff: geschnitztes Holz, hinten nach unten abgeknickt
  z.poly([[-11,-2],[-8,-3],[-3,-2],[2,-2],[2,3],[-4,3],[-6,5],[-7,7],[-10,8],[-12,6],[-12,0]],R);
  z.poly([[-10,-1],[-8,-2],[-3,-1],[1,-1],[1,2],[-5,2],[-7,4],[-8,6],[-10,7],[-11,5],[-11,0]],W);
  z.line(-10,-1,-8,-2,h);z.line(-7,-1,0,-1,V);z.line(-11,1,-11,4,V);z.line(-7,3,-9,6,X);z.line(-5,1,0,1,X);
  z.pix(-9,0,X);z.pix(-8,1,X);z.pix(-10,1,h);z.pix(-10,3,X);z.pix(-9,2,X);z.pix(-10,5,X);z.pix(-5,0,X);z.pix(-3,0,h);z.pix(-1,0,X);
  // Klinge: sieben Bögen, beide Schneiden laufen gleich, nach vorn schmaler, Spitze auf der Achse: [oben, unten] je Spalte ab x 6
  const K=[[-2,2],[-3,1],[-3,0],[-3,0],[-2,1],[-1,2],[0,3],[0,3],[-1,2],[-2,1],[-3,0],[-2,0],[-1,1],[0,2],[0,2],[-1,1],[-2,0],[-1,0],[0,1],[0,1],[0,0],[0,0]];
  K.forEach(([a,b],i)=>{const n=i>19;z.rect(6+i,a-(n?0:1),1,b-a+(n?1:3),R)});
  // Pamor: heller Faden läuft in der Mitte jeden Bogen mit
  K.forEach(([a,b],i)=>{const x=6+i;for(let y=a;y<=b;y++)z.pix(x,y,y===a?H:y===b&&b-a>1?D:y===a+1?L:M)});
  // Ganja: oben die lange Spitze, unten der kleine Rüssel
  z.poly([[3,-3],[5,-8],[8,-8],[8,-4],[8,4],[10,5],[9,7],[6,7],[3,4]],R);
  z.poly([[4,-2],[6,-6],[7,-7],[7,-3],[7,4],[8,5],[7,6],[5,5],[4,3]],M);z.line(6,-7,6,-3,H);z.line(5,-3,5,2,L);z.pix(6,0,D);z.pix(6,2,D);z.pix(6,5,L);z.pix(8,5,H);
  // Ring mit Steinen
  z.rect(1,-3,3,7,R);z.rect(2,-2,1,5,G);z.pix(2,-2,C);z.pix(2,2,g);z.pix(2,0,T)}
});
