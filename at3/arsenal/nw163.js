// NW163 Lead Maul (Hammer 1). Vorbild: Bleihammer der englischen Bogenschützen, Azincourt 1415, zum Einschlagen der Pfähle: Walze aus Blei, zu beiden Schlagflächen hin etwas dicker, langer Eschenstiel, vorn ein kurzer Eisendorn (so 1562 beschrieben).
AT3ARSENALBILD.neu('nw163',{
 satz:'Issued to drive stakes. Knights kept getting in the way.',
 spitze:40,
 flaechen:[[21,8,15,8],[21,-15,15,8]],
 male(z,q){const R='#1f2226',B='#6d747b',L='#8f979d',H='#bcc3c6',D='#4c5258',X='#383d43',W='#9a6c40',V='#cfa06a',S='#694524',E='#b9c4c8',K='#eef5f4',N='#2e241c',T='#7d5a38';
  // Stiel: Esche, vom Pfahlschlagen abgewetzt, hinten ein Strick
  z.rect(-14,-2,46,5,R);z.rect(-13,-1,45,3,W);z.line(-13,-1,30,-1,V);z.line(-13,1,30,1,S);z.line(9,0,14,0,S);z.line(17,0,20,0,S);z.pix(12,-1,W);
  z.rect(-9,-2,3,5,N);z.line(-8,-1,-8,1,V);z.rect(3,-2,3,5,N);z.line(4,-1,4,1,V);
  for(let x=-6;x<3;x+=3){z.line(x,1,x+1,-1,T);z.pix(x+1,0,N)}
  // Eisendorn vorn
  z.poly([[34,-3],[37,-2],[40,0],[40,1],[37,3],[34,4]],R);z.rect(34,-1,3,3,E);z.line(34,-1,37,-1,K);z.line(37,0,39,0,E);z.line(34,1,36,1,B);
  // Bleiwalze: schmale Mitte, die Schlagflächen sind breit geklopft und haben einen Wulst
  z.poly([[23,-7],[22,-11],[21,-12],[21,-14],[23,-15],[34,-15],[36,-13],[36,-12],[35,-11],[34,-7],[34,8],[35,11],[36,12],[36,14],[34,16],[23,16],[21,15],[21,12],[22,11],[23,8]],R);
  z.poly([[24,-7],[23,-11],[22,-12],[23,-14],[34,-14],[35,-13],[34,-11],[33,-7],[33,8],[34,11],[35,13],[34,15],[23,15],[22,14],[23,11],[24,8]],B);
  z.rect(25,-11,2,22,L);z.rect(31,-11,2,22,D);z.line(33,-9,33,9,X);z.line(25,-9,25,-4,H);z.line(25,5,25,9,H);
  // Wulst an beiden Schlagflächen, oben Licht, unten Schatten
  z.line(23,-14,33,-14,H);z.line(22,-13,34,-13,L);z.line(24,-12,33,-12,D);z.line(23,12,34,12,L);z.line(23,13,34,13,B);z.line(23,14,33,14,D);z.line(24,11,33,11,D);
  // Dellen und weiße Oxidflecken
  z.rect(28,-9,2,2,D);z.pix(28,-7,H);z.rect(29,6,2,2,D);z.pix(29,8,H);z.pix(27,-5,X);z.pix(30,-4,L);z.pix(27,9,H);z.pix(26,4,X);z.pix(29,-13,X);z.pix(26,13,X);
  // Loch mit Holzkeil: der Stiel steckt quer in der Walze
  z.rect(24,-4,9,1,D);z.rect(24,4,9,1,D);z.rect(33,-2,2,5,R);z.rect(33,-1,1,3,V);z.pix(33,1,S)}
});
