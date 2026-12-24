// NW186 Boar Spear (Speer 2). Vorbild: deutsche Saufeder, 16. Jh. (Metropolitan Museum 27059): kurzes, breites, ovales Blatt mit starkem Mittelgrat, darunter ein Knebel aus Hirschhorn, mit Lederriemen an die Tülle gebunden, Schaft aus knorrig gewachsener Esche mit kreuzweise aufgenagelten Lederstreifen.
// Regel 9: Knebel 17 lang und Blatt 11 breit, weil man die Saufeder genau an diesen beiden erkennt; der Knebel bleibt dafür nur 4 dick.
AT3ARSENALBILD.neu('nw186',{
 satz:'The crossbar stops the boar. Nobody has told the boar.',
 spitze:49,
 flaechen:[[28,-5,21,11]],
 male(z,q){const R='#241c16',W='#b3834f',V='#d6ab70',S='#8a6038',L='#42201a',P='#7a3d2a',N='#d9b45c',M='#9aa6aa',H='#f1f7f6',D='#525f65',K='#76848a',A='#d9c7a0',B='#f3e8cb',C='#94794f';
  // Schaft: Esche mit Narben im Holz, hinten blank und knorrig
  z.rect(-21,-2,44,5,R);for(const [x,y] of [[-19,-3],[-16,3],[-13,-3],[-11,3]])z.rect(x,y,2,1,R);
  z.rect(-20,-1,42,3,W);z.line(-20,-1,21,-1,V);z.line(-20,1,21,1,S);for(const [x,y] of [[-19,-2],[-13,-2]])z.rect(x,y,2,1,V);for(const [x,y] of [[-16,2],[-11,2]])z.rect(x,y,2,1,S);
  // Lederkreuze: Streifen laufen über die Schaftkante, in der Mitte je ein Messingnagel
  for(const x of [-9,-2,5,12]){z.line(x,-2,x+4,2,L);z.line(x,2,x+4,-2,L);z.pix(x,-2,P);z.pix(x+4,-2,P);z.pix(x,2,P);z.pix(x+4,2,P);z.pix(x+2,0,N)}
  // Tülle
  z.poly([[20,-3],[25,-3],[30,-2],[30,2],[25,3],[20,3]],R);z.rect(21,-2,5,5,K);z.rect(26,-1,4,3,K);z.line(21,-2,25,-2,H);z.line(26,-1,29,-1,M);z.line(21,2,25,2,D);z.line(26,1,29,1,D);
  // Blatt: oval, stumpf zugespitzt, Mittelgrat
  const HW=[2,3,3,4,4,5,5,5,5,5,5,5,5,4,4,3,3,2,1,0];
  HW.forEach((h,i)=>z.rect(29+i,-h,1,2*h+1,R));
  HW.forEach((h,i)=>{const x=29+i,k=h-1;if(k<0){z.pix(x,0,H);return}for(let y=-k;y<=k;y++)z.pix(x,y,y===-k?H:y<0?M:y===k?D:K)});
  z.line(29,0,47,0,H);z.line(29,1,43,1,D);
  // Knebel aus Hirschhorn, liegt vor der Tülle, mit Riemen über Kreuz gebunden
  z.poly([[22,-8],[25,-8],[26,-7],[26,8],[25,9],[22,9],[21,8],[21,-7]],R);z.rect(22,-7,3,15,A);z.line(22,-6,22,6,B);z.line(24,-6,24,6,C);z.pix(23,-5,C);z.pix(23,5,C);z.rect(22,-7,3,1,C);z.rect(22,7,3,1,C);
  z.line(21,-2,25,2,L);z.line(25,-2,21,2,L);z.pix(23,0,P)}
});
