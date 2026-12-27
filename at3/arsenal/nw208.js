// NW208 Four-Point (Dreizack 2+). Vorbild: das vierspitzige Werkzeug der Netzkämpfer (Grabrelief des Retiarius Skirtos, Tomis; vier Wunden im Quadrat an einem Knochen aus dem Gladiatorenfriedhof von Ephesos), hier auf einen Schaft gesetzt: eine Eisenplatte, an jeder Ecke ein langer Vierkantdorn.
// Die Platte steht schräg zu uns: zwei Zinken hinten und dunkler, zwei vorn und hell, so sieht man das Quadrat.
AT3ARSENALBILD.neu('nw208',{
 satz:'Four holes, neatly squared. The medicus charges by the corner.',
 spitze:51,
 flaechen:[[38,-9,13,19]],
 male(z,q){const R='#1e2022',M='#9ca9ae',L='#c5d0d3',H='#f3f9f8',D='#55626a',K='#74828a',X='#363f45',W='#a0703e',V='#cf9f60',S='#6a4625',B='#355c6c',E='#5b8a99',N='#213c48',Q='#d9c592',P='#8f774c',G='#c0903f',O='#8a4a28';
  // Schaft: Esche, hinten eine Eisenkappe
  z.rect(-14,-2,44,4,R);z.rect(-13,-1,42,2,W);z.line(-12,-1,28,-1,V);for(const x of[11,18])z.line(x,0,x+4,0,S);z.rect(-16,-3,4,6,R);z.rect(-15,-2,2,4,K);z.pix(-15,-2,L);z.pix(-14,-2,L);
  // Griff: blaues Tuch, an beiden Enden mit Netzleine abgebunden
  z.rect(-8,-3,16,6,R);z.rect(-7,-2,14,4,B);for(let x=-7;x<6;x+=3){z.line(x,1,x+2,-2,E);z.pix(x+2,1,N)}
  z.line(8,-3,8,2,Q);z.line(9,-3,9,2,P);z.line(-7,-3,-7,2,Q);
  // Zinken: Vierkant, läuft auf den letzten Punkten spitz zu; die hinteren zuerst
  const zinke=(x,y,h,m,d)=>{z.rect(x,y-1,44-x,4,R);z.rect(44,y-1,4,3,R);z.rect(48,y,3,1,R);z.rect(x,y,44-x,1,h);z.rect(x,y+1,44-x,1,d);z.rect(44,y,4,1,h);z.pix(43,y+1,m);z.pix(48,y,h);z.pix(49,y,m)};
  zinke(36,-8,K,D,X);zinke(36,3,K,D,X);
  zinke(33,-4,H,L,M);zinke(33,7,H,L,M);
  // Platte, von hinten schräg gesehen, mit Diagonalrippen
  z.poly([[31,-5],[36,-10],[39,-10],[39,5],[34,10],[31,10]],R);z.poly([[32,-4],[37,-9],[38,-9],[38,5],[34,9],[32,9]],K);
  z.line(32,-4,37,-9,H);z.line(32,-3,32,8,L);z.line(38,-8,38,4,D);z.line(34,8,38,4,D);z.line(33,-3,37,4,X);z.line(33,7,37,-7,X);
  z.pix(33,-3,G);z.pix(37,-7,G);z.pix(33,7,G);z.pix(37,3,G);z.pix(34,5,O);z.pix(36,-3,O);
  // Tülle sitzt mitten auf der Platte, zwei Federn mit Nieten halten den Schaft
  z.poly([[21,-3],[28,-3],[32,-4],[36,-4],[36,4],[32,4],[28,3],[21,3]],R);z.rect(22,-2,7,4,K);z.rect(29,-2,4,4,K);z.rect(33,-3,2,6,M);z.line(22,-2,32,-2,H);z.line(33,-3,34,-3,H);z.line(22,1,32,1,D);z.line(33,2,34,2,D);z.pix(24,0,G);z.pix(28,0,G)}
});
