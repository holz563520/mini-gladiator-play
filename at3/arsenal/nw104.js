// NW104 Woodcutter's Pair (Doppelaxt 1). Vorbild: Fälleraxt der Holzfäller mit zwei Schneiden (Michigan-Form): gerader Eschenstiel, langer keilförmiger Kopf, eine Schneide fein geschliffen zum Fällen, die andere stumpfer und dicker für Äste und Dreck, mit einem Farbtupfer als Warnung.
AT3ARSENALBILD.neu('nw104',{
 satz:'Fine edge for oak. Rough edge for opinions.',
 spitze:36,
 flaechen:[[17,9,19,10],[20,-17,13,9]],
 male(z,q){const R='#25221f',W='#b98b55',V='#dcb67c',X='#80592f',M='#77807f',L='#a3adab',H='#f0f6f4',D='#4b5453',O='#8a5a3a',N='#5c4030',F='#b8402e',C='#c9b98f';
  // Stiel: gerade Esche, hinten ausgestellt, Kerben für jeden Baum, Schnur gegen das Rutschen
  z.poly([[-16,-4],[-13,-4],[-10,-2],[32,-2],[32,2],[-10,2],[-13,4],[-16,4]],R);z.poly([[-15,-3],[-13,-3],[-10,-1],[31,-1],[31,1],[-10,1],[-13,3],[-15,3]],W);
  z.line(-15,-3,-15,2,X);z.line(-13,-2,-11,-1,V);z.line(-10,-1,31,-1,V);for(const x of [10,12,14,16])z.line(x,-1,x,0,N);z.pix(18,0,X);
  for(const x of [-7,-5,3,5]){z.line(x,-1,x,0,C)}
  // feine Schneide (unten): langer Keil, weit ausgeschwungen, dünn und blank
  z.poly([[22,2],[32,2],[32,6],[33,10],[36,14],[36,16],[33,18],[29,19],[24,19],[20,18],[17,16],[17,14],[20,10],[22,6]],R);
  z.poly([[23,2],[31,2],[31,6],[32,10],[35,14],[35,16],[32,17],[29,18],[24,18],[20,17],[18,16],[18,14],[21,10],[23,6]],M);
  z.line(23,4,23,6,L);z.line(23,6,19,14,L);z.line(30,4,30,6,D);z.line(31,8,33,13,D);z.line(26,5,26,13,L);z.line(27,5,27,13,D);
  z.line(20,14,33,14,L);z.line(19,15,34,15,H);z.line(20,16,33,16,H);z.line(24,17,30,17,H);
  // grobe Schneide (oben): kürzer, dicker, gerade, rostig, zwei Scharten
  z.poly([[22,-2],[22,-6],[20,-13],[20,-16],[33,-16],[33,-13],[32,-6],[32,-2]],R);z.poly([[23,-2],[23,-6],[21,-13],[21,-15],[32,-15],[32,-13],[31,-6],[31,-2]],D);
  z.line(23,-4,23,-7,M);z.line(22,-8,21,-13,M);z.rect(25,-12,5,7,M);z.line(25,-12,25,-6,L);z.pix(28,-6,O);z.pix(30,-10,O);z.pix(23,-10,O);z.pix(24,-9,O);z.pix(29,-9,O);
  z.line(21,-15,32,-15,L);z.line(21,-14,32,-14,M);z.loch(23,-16,1,1);z.pix(23,-15,R);z.loch(20,-16,1,2);z.pix(21,-15,R);z.loch(30,-16,3,1);z.loch(31,-15,2,1);z.pix(30,-15,R);z.rect(31,-14,2,1,R)
  // Farbtupfer: Achtung, stumpfe Seite
  z.rect(26,-10,3,3,F);z.pix(26,-10,'#e0705a');
  // Auge: der Stiel geht durch, vorn schaut er mit Eisenkeil heraus
  z.rect(21,-4,12,8,R);z.rect(22,-3,10,6,M);z.rect(22,-3,10,1,L);z.rect(22,2,10,1,D);z.rect(25,-1,4,2,D);z.line(25,-1,28,-1,L);
  z.rect(32,-3,3,5,R);z.rect(32,-2,2,3,V);z.pix(33,-1,D);z.pix(33,0,D)}
});
