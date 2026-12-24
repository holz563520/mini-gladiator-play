// NW201 Hay Fork (Dreizack 0). Vorbild: hölzerne Heugabel, wie sie seit der Antike aus einem gewachsenen Ast gemacht wird: ein Ende gespalten, die Zinken auseinandergebogen, durch ein Querholz gespreizt, der Hals gegen das Weiterreißen umwickelt. Der untere Zinken ist abgebrochen, etwas Heu hängt noch dran.
AT3ARSENALBILD.neu('nw201',{
 satz:'Two and a half points. Nobody died of the half yet.',
 spitze:52,
 flaechen:[[34,-2,18,5],[34,-15,18,7],[34,9,10,7]],
 male(z,q){const R='#24190f',W='#a07642',V='#cda266',G='#eccf94',X='#70502c',N='#4a331c',B='#8f7d58',b='#c8b88c',E='#f3e2b4',S='#dcbf5c',s='#a88a35';
  // Schaft: krumm gewachsener Ast mit Rindenresten und Astknoten, hinten rund gewetzt
  const k=x=>x<-9?1:x<-2?0:x<9?0:x<15?-1:0;
  for(let x=-15;x<22;x++)z.rect(x,k(x)-2,1,5,R);for(let x=-14;x<22;x++){const y=k(x);z.rect(x,y-1,1,3,W);z.pix(x,y-1,V);z.pix(x,y+1,X)}
  z.rect(-14,0,2,2,V);z.rect(11,-4,3,2,R);z.pix(12,-3,V);z.pix(12,-2,N);z.pix(-6,0,N);z.pix(-5,0,X);z.line(3,0,7,0,X);z.pix(16,0,X);for(const x of [-11,-10,9,10])z.pix(x,k(x)+1,N);
  // äußere Zinken: biegen aus dem Spalt heraus und laufen nach vorn; o = oben, u = unten (abgebrochen)
  const y=x=>x<37?12*Math.sin((x-19)/18*Math.PI/2):12-(x-37)*.1;
  // die Spitze oben läuft fein und ohne Rand aus: Die Nahaufnahme nimmt die Mitte aller Zinken einer Spalte als Wunde, sonst säße sie neben dem Mittelzinken
  const zinken=(v,e)=>{const P=[];for(let x=19;x<e;x++){const a=Math.round(v*y(x)),c=Math.round(v*y(x+1));P.push([x,Math.min(a,c),Math.max(a,c)+(x<43?1:0)])}
   for(const[x,a,c]of P)if(x<43)z.rect(x-1,a-1,3,c-a+3,R);for(const[x,a,c]of P){z.rect(x,a,1,c-a+1,W);z.pix(x,a,x>e-9?E:V);if(c>a)z.pix(x,c,X)}};
  zinken(-1,49);zinken(1,38);
  // Bruchstelle: helle, lange Splitter
  z.poly([[36,10],[39,10],[43,9],[41,12],[45,12],[45,14],[41,15],[36,15]],R);z.rect(36,11,3,3,E);z.pix(39,11,E);z.pix(40,10,E);z.pix(39,13,E);z.pix(40,13,E);z.pix(41,13,G);z.pix(42,13,E);z.pix(43,13,E);z.pix(36,13,V);
  // Mittelzinken auf der Achse, vorn spitz geschnitzt
  z.rect(20,-2,25,4,R);z.poly([[44,-2],[50,-1],[52,0],[52,1],[50,2],[44,3]],R);z.rect(20,-1,25,2,W);z.rect(20,-1,25,1,V);z.rect(20,0,18,1,X);z.rect(43,-1,6,1,G);z.rect(41,0,11,1,E);z.rect(44,1,4,1,V);
  // Querholz mit drei Stiften, liegt über den Zinken
  z.rect(30,-13,4,27,R);z.rect(31,-12,2,25,W);z.rect(31,-12,1,25,G);z.rect(32,-12,1,25,X);for(const a of [-10,0,11])z.pix(31,a,N);
  // Wicklung am Hals: Hanfschnur, ein Ende steht ab
  z.rect(16,-3,8,7,R);for(let x=17;x<23;x+=2){z.line(x,-2,x,2,b);z.line(x+1,-2,x+1,2,B)}z.line(18,4,16,6,R);z.line(17,4,15,6,b);
  // ein paar Halme Heu, am Querholz hängen geblieben
  z.line(28,-7,37,-4,S);z.line(29,-3,35,-7,s);z.line(29,7,36,4,S);z.line(33,5,37,7,s);z.line(29,-14,34,-16,S);z.line(33,-14,35,-17,s)}
});
