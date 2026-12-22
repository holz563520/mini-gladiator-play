// NW183 Hasta (Speer 1). Vorbild: Stoßspeer der Legion, 1.–2. Jh.: langes schmales Weidenblatt mit Mittelrippe, runde Tülle mit Kupferniet, Eschenschaft, am hinteren Ende ein spitzer Eisenschuh zum Einstecken in den Boden.
AT3ARSENALBILD.neu('nw183',{
 satz:'Two sharp ends. Do not stand behind the hero.',
 spitze:50,
 flaechen:[[29,-4,21,9]],
 male(z,q){const R='#26211d',W='#a0713f',V='#d3a566',S='#6d4826',M='#a3afb3',H='#f0f6f5',D='#5c6a70',K='#7d8b91',C='#c07a45',L='#6b3226',P='#a4543c';
  // Schaft: Esche, dünner als beim Grundspeer
  z.rect(-15,-2,38,4,R);z.rect(-15,-1,38,2,W);z.line(-15,-1,22,-1,V);for(const x of [-11,10,17])z.line(x,0,x+2,0,S);
  // Eisenschuh: schlanker Kegel, die Spitze steckt sonst im Boden
  z.poly([[-22,-1],[-18,-2],[-12,-3],[-12,3],[-18,2],[-22,1]],R);z.poly([[-21,-1],[-18,-1],[-13,-2],[-13,2],[-18,1],[-21,0]],K);z.line(-21,-1,-13,-2,H);z.line(-17,1,-13,1,D);
  // Griff: rotbraunes Leder, schräg gewickelt
  z.rect(-9,-2,17,5,R);z.rect(-8,-1,15,3,L);for(let x=-8;x<6;x+=3)z.line(x,1,x+2,-1,P);
  // Tülle: Kegel, wird zum Blatt hin schmal, Kupferniet
  z.poly([[21,-3],[25,-3],[31,-2],[31,2],[25,3],[21,3]],R);z.poly([[22,-2],[25,-2],[31,-1],[31,1],[25,2],[22,2]],K);z.line(22,-2,25,-2,H);z.line(26,-1,30,-1,M);z.line(22,1,26,1,D);z.pix(24,-1,C);z.pix(24,0,C);
  // Blatt: lang und schmal, dickste Stelle im hinteren Drittel, lange ausgezogene Spitze
  z.poly([[28,-1],[30,-3],[33,-4],[37,-4],[42,-3],[47,-1],[50,0],[50,1],[47,2],[42,4],[37,5],[33,5],[30,4],[28,2]],R);
  z.poly([[29,-1],[31,-2],[33,-3],[37,-3],[42,-2],[47,0],[50,0],[50,1],[47,1],[42,3],[37,4],[33,4],[31,3],[29,2]],M);
  z.line(30,-2,33,-3,H);z.line(33,-3,37,-3,H);z.line(38,-2,43,-2,H);z.line(44,-1,49,0,H);z.line(31,2,41,2,K);z.line(33,3,38,3,D);z.line(39,2,45,1,D);
  // Mittelrippe
  z.line(28,0,46,0,H);z.line(30,1,43,1,D)}
});
