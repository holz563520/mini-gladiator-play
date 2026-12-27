// NW045 Hispaniensis (Gladius 1+). Vorbild: Gladius Hispaniensis der Republik, 2. und 1. Jh. v. Chr. (Es Soumes, Delos): länger und schlanker als spätere Gladii, Klinge leicht tailliert mit langer Spitze; keltische Herkunft, darum ein geschwungenes Glocken-Heft und ein dreilappiger Knauf, dazwischen ein Griff aus Horn mit breiten Rippen.
AT3ARSENALBILD.neu('nw045',{
 satz:'Borrowed from Spain. The Spanish were dead at the time.',
 spitze:45,
 flaechen:[[12,-4,33,9]],
 male(z,q){const R='#23252a',M='#a3b0b6',L='#c9d3d6',H='#f2f8f8',D='#65737b',E='#7e8c93',N='#5e4632',V='#8f6c48',C='#c79d68',X='#3a2a1e',B='#b98a3e',G='#f0cd80',S='#79561f';
  // dreilappiger Knauf aus dunklem Holz, jeder Lappen mit Bronzeniet
  for(const[x,y]of[[-10,-4],[-12,0],[-10,4]]){z.rect(x-2,y-1,5,3,R);z.rect(x-1,y-2,3,5,R)}
  for(const[x,y]of[[-10,-4],[-12,0],[-10,4]]){z.rect(x-1,y-1,3,3,N);z.pix(x-1,y-1,V);z.pix(x,y-1,V);z.pix(x,y,B)}
  z.rect(-9,-2,3,5,N);z.line(-9,-2,-7,-2,V);z.pix(-12,0,G);
  // Horngriff: vier Rippen stehen vor, dazwischen Bronzedraht
  z.rect(-7,-2,14,5,R);for(const x of[-6,-3,0,3]){z.rect(x,-3,2,7,R);z.rect(x,-2,2,5,V);z.rect(x,-2,2,1,C);z.rect(x,2,2,1,X);z.pix(x,-1,'#e6c792');z.rect(x+2,-1,1,3,B);z.pix(x+2,-1,G)}
  // Klinge: schmale Schultern, sanfte Taille, breiteste Stelle erst im vorderen Drittel, lange Spitze
  z.poly([[9,-4],[13,-4],[19,-3],[25,-3],[31,-4],[35,-3],[41,-1],[45,0],[45,1],[41,2],[35,4],[31,5],[25,4],[19,4],[13,5],[9,5]],R);
  z.poly([[9,-3],[13,-3],[19,-2],[25,-2],[31,-3],[35,-2],[41,0],[44,0],[44,1],[41,1],[35,3],[31,4],[25,3],[19,3],[13,4],[9,4]],M);
  z.line(12,-3,14,-3,H);z.line(15,-2,26,-2,L);z.line(27,-3,32,-3,H);z.line(33,-2,37,-1,H);z.line(38,-1,43,0,H);
  z.line(12,3,15,3,D);z.line(16,2,26,2,D);z.line(27,3,32,3,D);z.line(33,2,39,1,D);
  // flacher Grat, darunter die Schattenseite
  z.line(12,0,42,0,L);z.line(13,1,36,1,E);z.line(18,0,24,0,H);
  // zwei Scharten vom Gebrauch, eine ausgeschliffen
  z.pix(22,-3,R);z.pix(22,-2,E);z.pix(28,4,R);z.pix(28,3,E);
  // Glockenheft: Eisenblech, schwingt sich wie ein Helmrand über die Klingenschultern
  z.poly([[6,-2],[8,-4],[10,-6],[14,-7],[14,-5],[12,-3],[12,4],[14,6],[14,8],[10,7],[8,5],[6,3]],R);
  z.poly([[7,-1],[9,-3],[11,-5],[13,-6],[13,-5],[11,-3],[11,4],[13,6],[13,7],[11,6],[9,4],[7,2]],B);
  z.line(8,-2,12,-6,G);z.line(8,-1,8,2,G);z.line(10,-2,10,3,S);z.line(9,4,12,6,S);z.pix(9,0,R)}
});
