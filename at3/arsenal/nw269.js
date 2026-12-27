// NW269 Atlatl Dart (Wurfspieß 2+). Vorbild: aztekische Speerschleuder (Holz mit Goldfolie und Fingerschlaufen aus Muschel, 14. bis 16. Jh., British Museum Am.5226) samt Wurfpfeil: dünner, biegsamer Schaft mit drei Federn, Vorschaft aus Hartholz, Klinge aus Obsidian. Das Pfeilende sitzt am Haken der Schleuder, die Schleuder liegt in der Hand.
AT3ARSENALBILD.neu('nw269',{
 satz:'Longer arm, shorter argument.',
 spitze:50,
 flaechen:[[34,-5,16,11]],
 male(z,q){const R='#1c1815',W='#b98c55',V='#e0bb80',X='#7a5630',N='#5f3520',NV='#8a5231',O='#23262d',OL='#4d5866',OH='#b9c8d4',S='#ead9b4',G='#d8a63f',GH='#ffe08c',GD='#8c6420',T='#1f8b7c',TH='#5fd0b8',F='#b8372b',FH='#e3705a',M='#f4ecdc',MD='#b3a68f';
  // Federn: zwei Reihen, oben steht die Fahne ab, unten schaut nur ein schmaler Rand vor
  z.poly([[-20,-1],[-21,-6],[-18,-7],[-9,-4],[-6,-1]],R);z.poly([[-19,-1],[-20,-5],[-18,-6],[-10,-3],[-8,-1]],T);z.line(-19,-5,-11,-3,TH);for(const x of[-17,-14,-11])z.line(x,-1,x-1,-4,'#14594f');
  z.poly([[-20,-1],[-20,-4],[-14,-3],[-10,-1]],F);z.line(-19,-3,-14,-2,FH);
  // Schleuder: flaches Brett unter dem Pfeil, hinten der Haken, vorn der Griff
  z.poly([[-24,-1],[-21,-1],[-20,2],[-8,3],[7,3],[9,4],[9,8],[7,9],[-8,8],[-22,5],[-24,3]],R);z.poly([[-23,0],[-22,0],[-21,3],[-8,4],[7,4],[8,5],[8,7],[7,8],[-8,7],[-22,4]],N);z.line(-20,3,-8,4,NV);z.line(-7,4,7,4,NV);
  z.rect(-23,-1,2,3,G);z.pix(-23,-1,GH);
  // Goldfolie mit Stufenmuster
  for(let x=-18;x<-7;x+=4){const y=x<-13?4:5;z.rect(x,y,3,2,G);z.pix(x,y,GH);z.pix(x+1,y,GH);z.pix(x+2,y+1,GD)}
  // Fingerschlaufen aus Muschel, eine über, eine unter dem Griff sichtbar
  z.poly([[1,7],[8,7],[9,9],[9,12],[7,14],[2,14],[0,12],[0,9]],R);z.poly([[2,8],[7,8],[8,9],[8,12],[7,13],[2,13],[1,12],[1,9]],M);z.line(3,13,7,13,MD);z.line(7,10,7,12,MD);z.loch(3,10,3,2);z.pix(3,9,MD);z.rect(1,6,8,2,S);for(let x=1;x<9;x+=2)z.pix(x,7,F);
  // Pfeil: dünner heller Schaft, läuft über der Schleuder
  z.rect(-21,-2,52,4,R);z.line(-20,-1,30,-1,V);z.line(-20,0,30,0,W);for(const x of[-6,8,19])z.pix(x,0,X);z.pix(13,-1,X);z.pix(14,0,X);
  // bemalte Ringe, Sehnenwicklung an den Federn
  for(const x of[-20,-7]){z.rect(x,-2,2,4,R);z.line(x,-1,x,0,S);z.line(x+1,-1,x+1,0,S)}for(const x of[12,16]){z.line(x,-1,x,0,F)}z.line(14,-1,14,0,T);
  // Vorschaft aus Hartholz, mit Sehne eingebunden
  z.rect(27,-2,13,5,R);z.rect(28,-1,12,3,N);z.line(28,-1,39,-1,NV);for(const x of[27,29,31]){z.line(x,-1,x,1,S);z.pix(x,1,X)}
  // Obsidianklinge: breites Blatt mit seitlichen Kerben, Muschelbrüche als Glanz
  z.poly([[36,-3],[38,-5],[42,-5],[47,-2],[50,0],[50,1],[47,3],[42,6],[38,6],[36,4]],R);z.poly([[37,-2],[39,-4],[42,-4],[47,-1],[49,0],[47,2],[42,5],[39,5],[37,3]],O);
  z.line(39,-4,42,-4,OH);z.line(43,-3,47,-1,OH);z.poly([[39,-3],[42,-3],[45,-1],[41,0]],OL);z.pix(41,-2,OH);z.line(39,4,42,4,OL);z.line(43,3,46,2,OL);z.pix(44,1,OL);z.pix(40,2,OL);z.pix(48,0,OH);z.pix(49,0,OH);
  z.line(36,-2,39,2,S);z.line(39,-2,36,2,S);z.pix(38,0,X)}
});
