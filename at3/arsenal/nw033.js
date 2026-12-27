// NW033 Hanger (Kurzschwert 4). Vorbild: Hirschfänger, Deutschland und England, 18. Jh.: kurze, leicht gebogene, einschneidige Klinge mit schmaler Kehlung und geätztem, vergoldetem Laub; Griff aus rauem Hirschhorn, Messingkappe, S-förmige Parierstange mit Eichelenden, zur Schneide hin eine gerippte Muschel über den Fingern.
// Die Muschel ist größer als eine Parierstange (Regel 9): an ihr erkennt man den Hirschfänger.
AT3ARSENALBILD.neu('nw033',{
 satz:'For finishing off game. Nobody said which game.',
 spitze:38,
 flaechen:[[12,-6,26,10]],
 male(z,q){const R='#1a1714',M='#a7b5bb',L='#d2dee1',H='#fcfffe',D='#5a6a73',G='#d39d3d',N='#ffe7a0',g='#855a20',K='#d8c39a',k='#a98c62',X='#63492f',h='#f3e7c8';
  // Klinge, Spalte für Spalte: der Rücken wölbt sich, die Spitze sinkt zurück auf die Achse
  const o=x=>x<13?-2:x<17?-3:x<22?-4:x<29?-5:x<32?-4:x<34?-3:x<36?-2:x<37?-1:0,u=x=>x<13?3:x<18?2:x<24?1:x<34?0:x<36?1:0;
  for(let x=9;x<38;x++)z.rect(x,o(x)-(x<37?1:0),1,u(x)-o(x)+(x<37?3:2),R);
  for(let x=9;x<38;x++){const a=o(x),b=u(x);for(let y=a;y<=b;y++)z.pix(x,y,y===b?H:y===a?(x>28?H:D):y===a+1?L:M)}
  z.line(29,-3,34,-1,L);z.line(35,-1,37,0,H);
  // geätztes Eichenlaub, vergoldet, am Fuß der Klinge
  for(const [x,y,c] of [[14,-1,G],[15,0,g],[16,-1,N],[17,-1,G],[18,-2,G],[18,0,g],[19,-1,N],[20,-2,G],[21,-3,g],[22,-2,N],[23,-3,G]])z.pix(x,y,c);
  // Griff: Hirschhorn, leicht gebogen, raue Rillen, Messingkappe mit Knopf
  z.poly([[7,-3],[-4,-3],[-9,-2],[-11,0],[-11,4],[-8,4],[-4,3],[7,3]],R);z.poly([[7,-2],[-4,-2],[-9,-1],[-10,1],[-10,3],[-8,3],[-4,2],[7,2]],K);
  z.line(5,-2,-4,-2,h);z.line(6,1,-4,1,k);z.line(-5,2,-8,2,k);for(const [a,b,c] of [[3,-1,0],[0,0,1],[-2,-1,-1],[-4,0,1],[-7,-1,0]]){z.pix(a,b,X);z.pix(a+1,b,X);z.pix(a-1,c,k)}z.pix(5,0,X);z.pix(-5,-1,h);
  z.poly([[-9,-3],[-13,-2],[-15,1],[-14,5],[-10,6],[-8,5],[-8,-2]],R);z.poly([[-9,-2],[-12,-1],[-14,1],[-13,4],[-10,5],[-9,4]],G);z.line(-10,-2,-13,0,N);z.line(-13,3,-10,4,g);z.pix(-11,1,g);z.pix(-12,1,N);
  // Muschel unter der Parierstange: Rippen laufen aus dem Schloss, gewellter Rand
  z.poly([[5,2],[4,5],[4,8],[6,10],[8,11],[11,11],[14,10],[16,8],[16,5],[13,2]],R);
  z.poly([[6,3],[5,5],[5,8],[7,10],[11,10],[14,9],[15,7],[15,5],[12,3]],G);
  for(const [x,y] of [[5,7],[8,9],[11,9],[14,7]])z.line(9,3,x,y,N);for(const [x,y] of [[6,8],[10,9],[13,8]])z.line(9,4,x,y,g);z.line(13,3,15,5,g);
  // Parierstange als liegendes S, Eicheln an den Enden
  z.poly([[6,-4],[6,-8],[8,-9],[11,-9],[12,-7],[10,-6],[10,4],[6,4]],R);z.rect(7,-5,2,9,G);z.line(7,-5,7,3,N);z.line(8,-7,8,-5,G);z.pix(9,-8,N);z.pix(8,-8,N);z.pix(10,-8,G);z.pix(10,-7,g);z.pix(9,-7,g);z.line(8,-3,8,3,g);z.pix(8,0,'#a8382e');z.pix(7,0,'#e58068')}
});
