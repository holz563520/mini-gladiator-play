// NW223 English Bill (Hellebarde 1). Vorbild: englische „brown bill“, 15./16. Jh., aus der Hippe der Heckenschneider: breite, einschneidige Klinge, vorn ein zurückgebogener Schnabel, in der Achse ein langer Vierkantdorn, am Rücken ein gerader Querdorn; schwarzbraun gelassenes Eisen, nur die Schneide blank.
AT3ARSENALBILD.neu('nw223',{
 satz:'Trims hedges, horses and noble families.',
 spitze:57,
 flaechen:[[23,-14,34,31]],
 male(z,q){const R='#1c1a19',M='#5d534b',N='#7a6e62',D='#40382f',H='#dde2de',S='#a9aca5',W='#6f4a2c',V='#a5764a',X='#452d1b',O='#23170f',L='#8a3b2b',K='#5e251c',E='#c9c4b4';
  // Schaft: achtkantige Esche, hinten Eisenschuh, roter Lederwickel, Eisenschienen vor der Tülle
  z.rect(-14,-2,42,4,O);z.rect(-13,-1,41,2,W);z.line(-12,-1,27,-1,V);z.pix(11,0,X);z.pix(13,-1,W);z.rect(-14,-2,3,4,R);z.pix(-13,-1,N);z.pix(-12,-1,N);
  z.rect(-9,-2,17,4,K);for(let x=-9;x<8;x+=3){z.line(x,-2,x+2,1,L);z.pix(x+1,-2,'#b65a44')}
  z.rect(12,-3,12,6,R);z.rect(13,-2,11,4,D);z.line(13,-2,23,-2,N);z.rect(13,-1,10,2,W);z.line(13,-1,22,-1,V);z.pix(15,0,S);z.pix(20,0,S);
  // Vierkantdorn in der Achse
  z.poly([[40,-3],[45,-2],[56,0],[57,0],[57,1],[56,1],[45,3],[40,4]],R);z.poly([[40,-2],[45,-1],[55,0],[56,1],[45,2],[40,3]],N);z.line(41,-1,47,-1,S);z.line(47,0,56,0,H);z.line(43,1,52,1,D);
  // Querdorn am Rücken: schmal und gerade
  z.poly([[31,-4],[32,-8],[33,-13],[34,-13],[36,-8],[37,-4]],R);z.poly([[32,-3],[33,-8],[33,-12],[34,-12],[35,-8],[36,-3]],N);z.line(33,-12,33,-5,S);z.line(35,-7,35,-4,D);
  // Klinge: langes, gerades Blatt, Schneide unten; vorn löst sich der Schnabel und biegt nach unten zurück
  z.poly([[23,-2],[26,-4],[40,-4],[44,-2],[47,2],[48,7],[47,11],[44,15],[42,16],[42,14],[44,11],[44,8],[42,5],[40,5],[37,7],[30,8],[25,7],[23,4]],R);
  z.poly([[24,-1],[27,-3],[39,-3],[43,-1],[46,3],[47,7],[46,11],[43,14],[45,11],[45,7],[42,4],[39,4],[36,6],[30,7],[26,6],[24,3]],M);
  z.line(27,-3,39,-3,N);z.line(40,-2,43,0,N);z.line(43,0,45,4,N);z.line(46,5,46,9,N);
  z.line(26,-1,38,-1,D);z.line(26,0,39,0,N);z.pix(29,2,D);z.pix(33,3,D);z.pix(41,1,D);z.pix(28,-2,E);z.pix(29,-2,E);z.pix(28,-1,E);
  // blanke Schneide, läuft innen in den Schnabel weiter
  z.line(25,4,30,5,S);z.line(30,5,36,4,S);z.line(36,4,40,2,S);z.line(40,2,43,4,S);
  z.line(25,5,30,6,H);z.line(30,6,36,5,H);z.line(36,5,40,3,H);z.line(40,3,43,5,H);z.line(43,5,45,8,H);z.line(45,8,45,11,H);z.line(45,11,43,14,H)}
});
