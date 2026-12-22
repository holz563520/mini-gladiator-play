// NW143 Pear Mace (Streitkolben 1). Vorbild: birnenförmiger Keulenkopf, Ägypten um 3500 v. Chr. (Negade II): blank geschliffener rosa gebänderter Kalkstein, durchbohrt, das dicke Ende oben, auf einem schlanken Holzstiel, am Hals mit Lederriemen festgezogen.
AT3ARSENALBILD.neu('nw143',{
 satz:'It founded a kingdom, one skull at a time.',
 spitze:37,
 flaechen:[[22,-10,14,21]],
 male(z,q){const R='#2a2019',W='#8a5a34',V='#c08d56',X='#5c3820',C='#e8d8b4',H='#fffdf0',S='#c0a67c',D='#8d7452',A='#c9927a',O='#dcb098',L='#a33d28',K='#6b2419',E='#e0785a';
  // Stiel: schlank, unten breiter, damit er nicht aus der Faust rutscht
  z.poly([[-15,-4],[-12,-3],[-10,-2],[37,-2],[37,3],[-10,3],[-12,4],[-15,5]],R);z.poly([[-14,-3],[-12,-2],[-10,-1],[36,-1],[36,2],[-10,2],[-12,3],[-14,4]],W);
  z.line(-13,-2,-11,-1,V);z.line(-10,-1,16,-1,V);z.line(-13,2,-11,2,X);z.line(-10,1,16,1,X);z.pix(11,0,X);z.pix(12,0,X);z.pix(-14,0,V);
  // Griff: geflochtenes Schilfband
  z.rect(-8,-2,15,5,R);z.rect(-8,-1,15,3,S);for(let x=-8;x<7;x+=3){z.line(x,1,x+2,-1,D);z.pix(x,-1,H)}
  // Birne: schmaler, eingezogener Hals am Stiel, dickes Ende oben
  z.poly([[17,-3],[20,-4],[22,-6],[24,-9],[27,-10],[31,-10],[33,-9],[35,-6],[36,-3],[36,4],[35,7],[33,10],[31,11],[27,11],[24,10],[22,7],[20,5],[17,4]],R);
  z.poly([[18,-2],[20,-3],[22,-5],[24,-8],[27,-9],[31,-9],[33,-8],[34,-6],[35,-3],[35,4],[34,7],[33,9],[31,10],[27,10],[24,9],[22,6],[20,4],[18,3]],C);
  // rosa Bänder quer durch den Stein, dem Rund folgend
  z.line(21,-3,22,0,O);z.line(22,0,21,3,O);z.line(24,-7,26,-2,O);z.line(26,-2,26,3,O);z.line(26,3,24,8,O);z.line(25,-7,27,-2,A);z.line(27,-2,27,3,A);z.line(27,3,25,8,A);z.line(30,-9,32,-3,O);z.line(32,-3,32,4,O);z.line(32,4,30,9,O);
  // Rundung: Schatten unten, Glanz oben
  z.line(20,3,22,5,S);z.line(22,5,24,8,S);z.line(24,8,27,9,D);z.line(27,9,31,9,D);z.line(31,9,33,7,D);z.line(25,7,32,7,S);z.line(26,8,31,8,S);z.line(33,6,34,3,S);
  z.poly([[25,-7],[27,-8],[30,-8],[30,-6],[26,-4]],H);z.line(21,-3,23,-6,H);
  // Riemen: hält den Kopf am Hals fest, die Enden stehen ab
  z.line(15,3,13,7,R);z.line(16,3,14,7,L);z.rect(13,-3,5,7,R);z.rect(14,-3,1,7,L);z.rect(16,-3,1,7,L);z.pix(14,-3,E);z.pix(16,-3,E);z.pix(14,2,K);z.pix(16,2,K);
  z.rect(35,-2,2,5,R);z.rect(35,-1,1,3,V);z.pix(35,1,X)}
});
