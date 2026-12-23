// NW044 Pompeii Pattern (Gladius 1). Vorbild: Gladius Typ Pompeji, 1. Jh. n. Chr.: schnurgerade parallele Schneiden, eckige Schultern, kurze dreieckige Spitze; Kugelknauf und halbrundes Querstück aus Bein, geriffelter Holzgriff.
AT3ARSENALBILD.neu('nw044',{
 satz:'Mass-produced. So were the holes it made.',
 spitze:42,
 flaechen:[[13,-4,29,9]],
 male(z,q){const R='#25262a',M='#9fadb3',H='#f0f7f8',D='#5f6e76',B='#e2d3ab',C='#fbf2d6',S='#a88f62',W='#5a3524',V='#8d5b3c',G='#d3a548';
  // Knauf: Kugel aus Bein mit Bronzeknopf
  z.rect(-18,-1,3,3,R);z.rect(-17,0,2,1,G);z.poly([[-14,-4],[-9,-4],[-7,-2],[-7,3],[-9,5],[-14,5],[-16,3],[-16,-2]],R);z.poly([[-14,-3],[-9,-3],[-8,-2],[-8,3],[-9,4],[-14,4],[-15,3],[-15,-2]],B);z.rect(-13,-2,3,1,C);z.rect(-14,-1,2,1,C);z.line(-13,3,-10,3,S);z.line(-9,1,-9,2,S);
  // Griff: dunkles Holz, sechskantig, vier Rillen
  z.rect(-7,-2,12,5,R);for(let x=-7;x<5;x+=3){z.rect(x,-2,2,5,W);z.rect(x,-2,2,2,V);z.pix(x+2,-1,W);z.pix(x+2,0,W);z.pix(x+2,1,W)}
  // Querstück: halbe Kugel, flache Seite zur Klinge, Messingblech
  z.poly([[4,-3],[6,-6],[9,-7],[13,-7],[13,8],[9,8],[6,7],[4,4]],R);z.poly([[5,-3],[7,-5],[9,-6],[11,-6],[11,7],[9,7],[7,6],[5,4]],B);z.line(6,-3,9,-5,C);z.line(6,-2,6,1,C);z.line(8,6,10,6,S);z.line(10,-4,10,5,S);z.rect(11,-6,1,13,G);
  // Klinge: überall gleich breit, eckig angesetzt, kurze Spitze
  z.poly([[12,-4],[36,-4],[42,0],[42,1],[36,5],[12,5]],R);
  z.poly([[13,-3],[36,-3],[41,0],[41,1],[36,4],[13,4]],M);
  z.rect(13,-3,23,1,H);z.line(36,-3,41,0,H);z.rect(13,3,23,1,D);z.line(36,3,40,1,D);
  // Rautenquerschnitt: Grat bis in die Spitze, untere Hälfte im Schatten
  z.rect(13,0,28,1,H);z.rect(13,1,25,1,D);
  // Schmiedestempel
  z.pix(15,-1,D);z.pix(17,-1,D)}
});
