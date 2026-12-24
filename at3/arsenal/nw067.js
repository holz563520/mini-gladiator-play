// NW067 Kilij (Langschwert 2). Vorbild: osmanischer Säbel, 16. bis 18. Jh. (u. a. Met 31300, Worcester 2014.289.1): gebogene, einschneidige Klinge mit verstärktem T-Rücken; im letzten Drittel springt der Rücken als „Yelman“ nach außen und ist dort ebenfalls scharf. Kreuzförmige Parierstange mit Mittelzunge, Griff aus Horn zwischen Silberbändern, nach unten gerollter Pistolenknauf.
AT3ARSENALBILD.neu('nw067',{
 satz:'It smiles at you first. Then you do, somewhat lower.',
 spitze:50,
 flaechen:[[14,-3,36,14]],
 male(z,q){const R='#20262b',M='#a9b6bb',H='#f1f8f6',D='#62717a',K='#87959c',L='#cad6d8',S='#c2ccce',s='#7b888e',B='#4a3024',V='#7a5238',G='#dcb25e';
  // Pistolengriff: Horn, hinten nach unten gerollt, Silberband am Rücken, Loch für die Schlaufe
  z.poly([[7,-2],[-7,-2],[-11,-3],[-14,-1],[-15,3],[-13,7],[-9,7],[-7,4],[-5,3],[7,3]],R);
  z.poly([[7,-1],[-7,-1],[-11,-2],[-13,0],[-14,3],[-12,6],[-10,6],[-8,3],[-5,2],[7,2]],B);
  z.line(-6,-1,6,-1,S);z.line(-10,-2,-7,-1,S);z.line(-13,0,-11,-2,S);z.line(-13,1,-13,3,s);z.line(-5,0,5,0,V);z.line(-11,0,-9,1,V);z.pix(-11,3,G);z.pix(-11,4,R);z.pix(-3,1,G);z.pix(3,1,G);
  // Klinge Spalte für Spalte: o = Rücken, u = Schneide
  const P=[[11,-1,1],[16,-1,2],[22,1,5],[28,3,8],[33,4,9],[36,4,9],[37,2,9],[40,1,8],[44,0,6],[47,0,3],[49,0,0]];
  const yy=x=>{let i=1;while(P[i][0]<x)i++;const a=P[i-1],b=P[i],t=(x-a[0])/(b[0]-a[0]);return[Math.round(a[1]+(b[1]-a[1])*t),Math.round(a[2]+(b[2]-a[2])*t)]};
  for(let x=11;x<50;x++){const[o,u]=yy(x);z.rect(x,o-1,1,u-o+3,R)}
  for(let x=12;x<50;x++){const[o,u]=yy(x);z.rect(x,o,1,u-o+1,M);if(x<37){z.pix(x,o,L);z.pix(x,o+1,D);if(x>18&&x<35)z.pix(x,o+2,K)}else z.pix(x,o,H);if(x>14)z.pix(x,u,H)}
  // Grat des Yelman: läuft vom alten Rücken zur Spitze
  z.line(37,5,41,4,D);z.line(42,3,46,1,D);z.line(37,6,41,5,L);z.pix(36,4,S);
  // Goldmarke des Schmieds
  z.rect(20,3,2,1,G);z.pix(23,4,G);
  // Parierstange: schlankes Kreuz mit Knöpfen, die Zunge greift über die Klinge
  z.rect(8,-6,4,13,R);z.rect(7,-7,6,3,R);z.rect(7,5,6,3,R);z.rect(9,-5,2,11,S);z.line(10,-4,10,5,s);z.rect(8,-6,4,1,S);z.rect(8,6,4,1,s);z.pix(8,-6,H);z.pix(8,6,S);
  z.rect(5,-1,12,3,R);z.rect(6,0,10,1,S);z.rect(8,-1,4,3,S);z.pix(8,-1,H);z.pix(9,-1,H);z.pix(10,0,G);z.pix(11,1,s)}
});
