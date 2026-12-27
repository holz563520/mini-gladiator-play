// NW029 Akrafena (Kurzschwert 2+). Vorbild: Hofschwert der Asante, Westafrika, 18. und 19. Jh. (afena, British Museum): dunkle Eisenklinge, die nach vorn breiter wird, nahe der Spitze durchbrochen, am Rücken ein nach hinten geschwungener Schweif; Griff aus geschnitztem Holz mit Blattgold, vor und hinter der Hand je eine große gerippte Kugel. An den Kugeln erkennt man das Vorbild, darum sitzen dort keine Parierstange und kein Knauf.
AT3ARSENALBILD.neu('nw029',{
 satz:'Oaths are sworn on it. Broken ones are settled with it.',
 spitze:37,
 flaechen:[[11,-11,26,19]],
 male(z,q){const R='#191512',M='#6f7a80',L='#98a5aa',H='#edf4f2',D='#434d53',K='#58636a',B='#cf972f',G='#ffdc7c',S='#865815',W='#fff3c4';
  // Schweif am Rücken: wächst aus der Klinge und schwingt nach hinten aus
  z.poly([[29,-3],[27,-6],[24,-9],[20,-11],[16,-11],[16,-9],[19,-8],[21,-6],[22,-3]],R);z.poly([[28,-3],[26,-6],[23,-8],[20,-10],[17,-10],[20,-8],[22,-6],[23,-3]],M);
  z.line(27,-4,25,-7,H);z.line(24,-7,20,-10,H);z.line(19,-10,17,-10,L);z.line(23,-4,22,-6,D);
  // Klinge: am Griff schmal, wird nach vorn immer breiter, schräge Spitze
  z.poly([[9,-2],[17,-2],[24,-4],[30,-4],[33,-3],[37,0],[37,1],[34,5],[30,7],[26,7],[20,5],[15,3],[10,3]],R);
  z.poly([[10,-1],[17,-1],[24,-3],[30,-3],[33,-2],[36,0],[36,1],[33,4],[30,6],[26,6],[20,4],[15,2],[10,2]],M);
  z.line(10,-1,17,-1,D);z.line(18,-1,24,-3,D);z.line(25,-3,30,-3,D);z.line(31,-3,35,0,L);
  // Ritzmuster auf der Fläche: zwei Linien und Punkte
  z.line(12,0,20,0,K);z.line(13,1,20,2,L);z.pix(16,1,D);z.pix(19,1,D);z.pix(22,0,D);z.pix(22,2,L);
  // Durchbruch: runde Öffnung mit dunklem Rand
  z.poly([[25,-1],[26,-2],[29,-2],[30,-1],[30,3],[29,4],[26,4],[25,3]],R);z.loch(26,0,3,2);z.loch(27,-1,1,4);z.line(26,4,28,4,L);
  // Schneide: breiter heller Schliff
  z.line(15,2,20,4,H);z.line(20,4,26,6,H);z.line(26,5,30,5,H);z.line(30,5,33,3,H);z.line(33,3,36,0,H);z.line(21,3,25,4,L);z.line(30,4,33,1,L);
  // Griff: Blattgold über geschnitzten Rillen, in der Hand schmal
  z.rect(-7,-2,10,5,R);z.rect(-7,-1,10,3,B);z.line(-7,-1,3,-1,G);z.line(-7,1,3,1,S);for(let x=-5;x<3;x+=3)z.line(x,-1,x,1,S);
  // zwei Kugeln, gerippt
  for(const x of [-10,5]){z.poly([[x-2,-3],[x+3,-3],[x+4,-2],[x+4,3],[x+3,4],[x-2,4],[x-3,3],[x-3,-2]],R);
   z.rect(x-2,-2,5,5,B);z.line(x-1,2,x+2,2,S);z.line(x+2,0,x+2,2,S);z.line(x,-1,x,2,S);z.line(x-2,-2,x+1,-2,G);z.line(x-2,-1,x-2,1,G);z.pix(x-1,-2,W);z.pix(x-1,-1,W);z.pix(x+1,-1,G);z.pix(x-2,-2,R);z.pix(x+2,-2,R);z.pix(x-2,2,R);z.pix(x+2,2,R);z.rect(x-1,-3,3,1,G);z.rect(x-1,3,3,1,S);z.rect(x-1,-4,3,1,R);z.rect(x-1,4,3,1,R)}
  // Goldmanschette an der Klinge
  z.rect(9,-2,3,5,R);z.rect(9,-1,2,3,B);z.pix(9,-1,G);z.pix(10,-1,G)}
});
