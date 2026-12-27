// NW225 Fauchard (Hellebarde 1+). Vorbild: Fauchard, Italien und Frankreich, 14. bis 16. Jh. (Met 26702, um 1550): messerartiges Blatt, der Länge nach gebogen, Schneide nur außen am Bogen, auf dem Rücken ein eigener, nach vorn gekrümmter Haken, unter dem Blatt zwei kleine Ohren, geschlitzte Tülle mit Schaftfedern.
AT3ARSENALBILD.neu('nw225',{
 satz:'The hook brings them down. The blade does the talking.',
 spitze:57,
 flaechen:[[25,-14,32,26]],
 male(z,q){const R='#1c1f22',M='#98a4a8',L='#bcc7ca',H='#eef5f4',D='#67747a',K='#4a555b',W='#7d5a34',V='#b18a54',X='#4d351e',O='#241910',G='#3f5a3a',F='#5f8053',N='#263a25';
  // Schaft: Esche, hinten Eisenspitze, grüner Lederwickel
  z.rect(-13,-2,38,4,O);z.rect(-12,-1,37,2,W);z.line(-12,-1,24,-1,V);z.pix(10,0,X);z.pix(-10,0,X);z.pix(12,-1,W);
  z.poly([[-16,0],[-13,-2],[-10,-2],[-10,2],[-13,2]],R);z.line(-14,-1,-11,-1,L);z.line(-14,0,-11,0,D);
  z.rect(-8,-2,16,4,N);for(let x=-7;x<7;x+=3){z.line(x,-2,x+2,1,F);z.line(x+1,-2,x+3,1,G)}
  // Schaftfedern und Tülle
  z.rect(13,-3,13,6,R);z.rect(14,-2,12,4,D);z.line(14,-2,25,-2,L);z.rect(14,-1,7,2,W);z.line(14,-1,20,-1,V);z.pix(16,0,H);z.pix(19,0,H);z.rect(21,-1,5,1,M);
  // zwei Ohren unter dem Blatt
  z.poly([[23,-2],[22,-6],[24,-7],[27,-5],[28,-2]],R);z.poly([[24,-2],[23,-5],[24,-6],[26,-4],[27,-2]],M);z.pix(24,-5,H);
  z.poly([[23,2],[22,6],[24,8],[27,6],[28,2]],R);z.poly([[24,2],[23,6],[24,7],[26,5],[27,2]],M);z.pix(24,3,L);
  // Haken auf dem Rücken: steigt steil auf und krümmt sich nach vorn
  z.poly([[31,2],[31,-5],[33,-9],[36,-12],[41,-13],[42,-12],[42,-11],[39,-10],[37,-8],[36,-5],[37,2]],R);
  z.poly([[32,2],[32,-5],[34,-9],[36,-11],[41,-12],[41,-11],[38,-10],[36,-8],[35,-5],[36,2]],M);
  z.line(32,-4,34,-9,H);z.line(34,-9,36,-11,H);z.line(37,-12,40,-12,H);z.line(35,-3,35,-6,D);
  // Blatt: ein langer Bogen, Rücken hohl, Schneide unten
  z.poly([[25,-3],[29,-3],[34,-1],[40,1],[46,2],[51,1],[55,-1],[57,0],[57,1],[54,5],[49,9],[43,11],[37,11],[31,8],[27,4],[25,3]],R);
  z.poly([[26,-2],[29,-2],[34,0],[40,2],[46,3],[51,2],[56,0],[56,1],[53,5],[48,8],[43,10],[37,10],[32,7],[28,3],[26,2]],H);
  z.poly([[26,-2],[29,-2],[34,0],[40,2],[46,3],[51,2],[55,0],[52,4],[48,6],[43,8],[37,8],[32,5],[28,2],[26,1]],M);
  // Rücken mit Glanz, Kehlung, Schliffkante
  z.line(27,-2,34,0,L);z.line(34,0,40,2,L);z.line(40,2,46,3,L);z.line(46,3,51,2,L);z.line(33,2,38,4,D);z.line(38,4,46,5,D);z.line(34,2,39,3,'#acb7bb');
  z.line(32,5,37,8,D);z.line(37,8,43,8,D);z.line(43,8,48,6,D);z.line(48,6,53,3,D);
  // Schmiedezeichen: drei Punkte
  z.pix(29,0,K);z.pix(31,1,K);z.pix(30,2,K)}
});
