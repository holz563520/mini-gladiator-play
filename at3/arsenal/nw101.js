// NW101 Two Hatchets, One Rope (Doppelaxt 0). Vorbild: erfunden, frei nach billigen Bauernbeilen: zwei ungleiche Beile, Nacken an Nacken an einen krummen Pfahl gebunden, das obere weiter vorn und größer, das untere kleiner und rostiger; beide behalten ihren eigenen kurzen Stiel, Hanfstrick in zwei Wickeln und über Kreuz, die Enden ausgefranst.
AT3ARSENALBILD.neu('nw101',{
 satz:'A double axe for the price of one rope.',
 spitze:36,
 flaechen:[[20,-17,16,12],[10,9,18,9]],
 male(z,q){const R='#241c16',W='#8c6a45',H='#b6935f',D='#5d432b',A='#b98f55',AH='#dcb87a',AD='#80602f',B='#6d4a33',BH='#946a48',BD='#472f20',M='#7d878a',L='#a3adad',E='#dfe6e2',U='#4e585c',S='#8a4b2a',T='#6b361f',O='#4d3a20',P='#cdb07a',Q='#97793f';
  // Pfahl: krumm, mit Astknoten, vorn roh abgesägt
  z.poly([[-15,-1],[-9,-2],[2,-2],[14,-2],[33,-2],[33,3],[14,3],[2,3],[-9,3],[-15,4]],R);z.poly([[-14,0],[-9,-1],[32,-1],[32,2],[-9,2],[-14,3]],W);
  z.line(-13,0,-9,-1,H);z.line(-8,-1,31,-1,H);z.line(-13,2,-9,2,D);z.line(-8,1,31,1,D);z.rect(32,-1,1,3,AH);z.pix(-3,0,D);z.pix(6,0,D);z.pix(5,0,R);z.rect(8,-3,3,1,R);z.pix(9,-3,W);
  // Lappen als Griff, schlecht gewickelt
  z.rect(-8,-2,12,5,R);z.rect(-7,-1,10,3,'#8f8064');for(let x=-6;x<3;x+=3){z.line(x,1,x+1,-1,'#5f543f')}z.line(-7,-1,2,-1,'#b9a985');z.poly([[-6,2],[-3,2],[-5,6]],R);z.pix(-5,3,'#8f8064');z.pix(-5,4,'#8f8064');
  // eigener Stiel des oberen Beils (hell, liegt schräg) und des unteren (dunkel, kürzer)
  z.poly([[8,-5],[12,-6],[32,-5],[32,-1],[8,-2]],R);z.poly([[9,-4],[12,-5],[31,-4],[31,-2],[9,-3]],A);z.line(10,-4,30,-4,AH);z.line(10,-3,30,-3,AD);
  z.poly([[5,2],[28,2],[28,6],[10,7],[5,5]],R);z.poly([[6,3],[27,3],[27,5],[10,6],[6,4]],B);z.line(6,3,26,3,BH);z.line(10,5,26,5,BD);
  // oberes Beil: schmaler Hals, die Schneide zieht nach hinten
  z.poly([[25,-1],[25,-8],[22,-11],[19,-13],[20,-16],[26,-17],[32,-16],[36,-13],[35,-10],[32,-8],[32,-1]],R);
  z.poly([[26,-2],[26,-8],[23,-12],[21,-13],[21,-15],[26,-16],[31,-15],[35,-12],[34,-11],[31,-8],[31,-2]],M);
  z.line(21,-14,22,-15,E);z.line(23,-15,30,-15,E);z.line(31,-15,34,-12,E);z.line(23,-13,30,-13,L);z.line(27,-11,27,-7,L);z.line(30,-10,30,-3,U);z.rect(26,-6,5,1,U);z.rect(26,-3,5,1,U);z.pix(28,-5,E);
  z.loch(26,-17,1,2);z.pix(25,-15,R);z.pix(26,-15,R);z.pix(27,-15,R);z.pix(26,-14,R);z.pix(24,-12,S);z.pix(31,-12,S);z.pix(28,-9,S);z.pix(29,-9,T);
  // unteres Beil: kleiner, kantig ausgestellt, voller Rost
  z.poly([[17,1],[24,1],[24,8],[28,13],[28,16],[26,18],[12,18],[10,16],[10,14],[15,12],[17,8]],R);
  z.poly([[18,2],[23,2],[23,9],[27,14],[27,16],[25,17],[13,17],[11,15],[16,13],[18,9]],S);
  z.poly([[18,2],[21,2],[21,8],[22,14],[15,14],[18,10]],M);z.line(13,16,25,16,E);z.pix(12,15,L);z.pix(26,15,L);z.pix(16,16,S);z.pix(23,16,S);z.line(18,3,18,9,L);z.rect(18,6,5,1,U);z.pix(20,11,T);z.pix(18,13,T);z.pix(24,12,T);z.pix(25,14,T);z.pix(14,15,T);z.pix(22,4,T);z.pix(22,9,T);
  // Strick: zwei Wickel über alles, zwischen den Köpfen über Kreuz
  for(const [x,a,b,w] of [[10,-6,7,3],[27,-6,4,3]]){z.rect(x-1,a,w+2,b-a,O);for(let i=0;i<w;i++)for(let y=a+1;y<b-1;y++)z.pix(x+i,y,(y+i)%3?P:Q)}
  z.line(18,-4,24,3,O);z.line(19,-4,25,3,P);z.line(20,-4,26,3,O);z.line(24,-4,18,3,O);z.line(25,-4,19,3,P);z.line(26,-4,20,3,O);
  // Knoten und zwei ausgefranste Enden
  z.rect(9,-7,4,2,O);z.rect(10,-7,2,1,P);z.line(9,7,7,10,O);z.line(10,7,8,10,P);z.pix(8,11,Q);z.pix(7,11,O);z.line(12,7,12,9,P);z.line(13,7,13,9,O)}
});
