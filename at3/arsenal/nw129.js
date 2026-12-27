// NW129 Gunstock (Keule 2+). Vorbild: Gewehrkolbenkeule der Völker an den Großen Seen und in den Plains, 18./19. Jh.: flaches Hartholz in der Form einer Muskete ohne Lauf, am Knick eine geschmiedete Speerklinge, Reihen von Messingnägeln, Kanten mit Brandstrichen, Fell- oder Lederriemen am Griff.
AT3ARSENALBILD.neu('nw129',{
 satz:'A gun that never misfires, never reloads and never apologises.',
 spitze:29,
 flaechen:[[8,-12,21,33]],
 male(z,q){const R='#20140e',W='#82492a',V='#b1703f',H='#d79a61',X='#532b19',N='#9a5a34',G='#d6a243',C='#ffe6a0',S='#7d5720',M='#93a1a6',L='#c1ced0',K='#f2f8f6',D='#56646b',A='#8c2f25',B='#c9b083',F='#8f7750';
  // Klinge am Knick: Speerblatt, sitzt in einem Schlitz und wird vom Holz überdeckt
  z.poly([[11,5],[18,4],[20,10],[19,15],[17,21],[16,21],[13,16],[11,10]],R);
  z.poly([[12,5],[17,4],[19,10],[18,15],[17,20],[14,16],[12,10]],M);z.poly([[12,5],[15,5],[16,19],[14,16],[12,10]],L);
  z.line(15,8,16,17,D);z.line(12,9,14,15,K);z.line(14,15,16,19,K);z.line(18,11,17,16,D);z.pix(17,9,K);
  // Kolben: ein Brett, am Griff schmal, hinter dem Knick breit wie die Schulterstütze
  z.poly([[-17,-5],[-15,-6],[-8,-4],[0,-2],[9,-1],[15,-4],[23,-12],[25,-12],[29,-2],[29,0],[23,6],[15,9],[8,7],[0,3],[-9,1],[-17,0]],R);
  z.poly([[-16,-4],[-15,-5],[-8,-3],[0,-1],[9,0],[16,-3],[23,-10],[24,-11],[28,-1],[22,5],[15,8],[8,6],[0,2],[-9,0],[-16,-1]],W);
  // oben helle Kante, unten Schatten, Maserung läuft dem Knick nach
  z.line(-14,-5,-8,-3,V);z.line(-7,-3,0,-1,V);z.line(1,-1,9,0,V);z.line(9,0,16,-4,H);z.line(16,-4,23,-10,H);z.line(-14,-1,-8,0,X);z.line(1,2,8,5,X);z.line(8,5,15,7,X);z.line(16,7,22,4,X);z.line(23,3,27,-1,X);
  z.line(9,3,15,1,N);z.line(16,1,24,-6,N);z.line(10,4,15,4,N);z.line(16,3,25,-4,V);z.line(18,4,24,0,N);
  // Stirnfläche mit Brandstrichen
  z.line(24,-10,27,-2,V);for(const[x,y]of[[23,-8],[24,-6],[25,-4],[26,-2]])z.line(x-1,y+1,x,y,X);
  // rot gefärbte Rille und Messingnägel am Rand entlang
  z.line(12,2,17,-1,A);z.line(17,-1,23,-7,A);
  for(const[x,y]of[[9,2],[12,4],[15,5],[18,4],[21,1],[24,-2]]){z.pix(x,y,G);z.pix(x+1,y,C);z.pix(x,y+1,S);z.pix(x+1,y+1,S)}
  // zwei Niete halten die Klinge
  z.pix(13,7,K);z.pix(16,6,K);
  // Riemen um den Griff, zwei Enden hängen hinten heraus
  for(let x=-6;x<6;x++){const y=Math.round(x*.22);z.rect(x,y-2,1,5,R);z.rect(x,y-1,1,3,x&1?B:F)}z.pix(-6,-2,B);z.pix(4,0,'#eadcb4');z.pix(0,-1,'#eadcb4');
  z.line(-15,-1,-17,4,R);z.line(-14,-1,-15,6,R);z.line(-16,-1,-18,4,B);z.line(-15,0,-16,6,F);z.rect(-16,-4,2,3,G);z.pix(-16,-4,C)}
});
