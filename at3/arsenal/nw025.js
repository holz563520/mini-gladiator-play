// NW025 Hauswehr (Kurzschwert 1+). Vorbild: Bauern- oder Hauswehr, Süddeutschland, 15. Jh. (Landesmuseum Württemberg): einschneidiges Hiebmesser mit durchgehender Angel, zwei Griffschalen aus Holz mit vier Nieten, der Wehrnagel ragt seitlich durch den Griff; Rücken und Schneide laufen fast gleich, erst kurz vor der Spitze fällt der Rücken schräg ab. Der Griff endet als Vogelschnabel nach unten.
AT3ARSENALBILD.neu('nw025',{
 satz:'Legally a kitchen knife. The kitchen has complained.',
 spitze:38,
 flaechen:[[10,-4,28,9]],
 male(z,q){const R='#1d2022',M='#95a1a5',L='#b9c4c6',H='#f1f6f4',D='#59666b',K='#727f84',W='#7d4a2a',V='#ab7040',S='#4c2b18',N='#d8b872',E='#8f9a9d';
  // Griff: Angel sichtbar zwischen zwei Holzschalen, hinten als Schnabel nach unten gezogen
  z.poly([[-13,-3],[-9,-4],[9,-3],[9,4],[-6,4],[-9,5],[-11,8],[-14,8],[-15,4],[-15,-1]],R);
  z.poly([[-13,-2],[-9,-3],[8,-2],[8,3],[-7,3],[-10,4],[-12,7],[-13,7],[-14,4],[-14,-1]],W);
  z.line(-12,-2,7,-2,E);z.line(-13,-1,7,-1,V);z.line(-6,2,7,2,S);z.line(-13,3,-13,6,S);z.line(-10,1,-4,1,S);z.line(-1,0,4,0,S);z.pix(-11,2,V);z.pix(-12,4,V);
  // vier Nieten aus Messing
  for(const x of [-11,-6,-1,5]){z.pix(x,0,N);z.pix(x,1,'#8a6a34')}
  // Klinge: Rücken gerade, vorn schräg abfallend, Schneide leicht gebaucht
  z.poly([[9,-4],[29,-4],[33,-3],[38,0],[38,1],[34,3],[28,5],[9,4]],R);
  z.poly([[10,-3],[29,-3],[33,-2],[37,0],[37,1],[33,2],[28,4],[10,3]],M);
  // breiter Rücken, Schmiedehaut darunter, heller Keilschliff
  z.line(10,-3,28,-3,D);z.rect(10,-2,19,1,K);for(const [x,y] of [[13,-1],[18,-2],[21,-1],[25,-2],[27,-1]])z.pix(x,y,D);
  z.line(10,0,30,0,L);z.line(29,-3,33,-2,L);z.line(33,-2,37,0,H);
  z.line(10,2,27,2,L);z.line(10,3,27,3,H);z.line(28,3,33,2,H);z.line(33,1,36,1,H);
  // Scharten vom Alltag, Meistermarke
  z.pix(18,3,R);z.pix(23,3,D);z.pix(14,0,R);z.pix(15,-1,R);z.pix(16,0,R);z.pix(15,1,R);
  // Wehrnagel: kurzer Eisendorn mit breitem Kopf, steht vor der Hand nach oben
  z.poly([[6,-3],[6,-7],[5,-8],[5,-10],[11,-10],[11,-8],[10,-7],[10,-3]],R);z.rect(7,-8,2,7,E);z.line(7,-8,7,-2,H);z.rect(6,-9,4,1,H);z.pix(9,-9,E);
  z.rect(6,-2,4,3,R);z.rect(7,-2,2,2,L);z.pix(7,-2,H)}
});
