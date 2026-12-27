// NW293 Danish Skipper (Wurfaxt 4). Vorbild: Bartaxt der Wikingerzeit (skeggøx, ab dem 8. Jh.), das Blatt unten weit zum Stiel hin ausgezogen; Äxte mit durchbrochenem Blatt gibt es aus Dänemark (Ludvigshave, Sortehøj). Dass ein rundes, mit Messing gefasstes Loch im Flug pfeift, ist erfunden, ebenso der Stiel mit geschnitztem Bootssteven als Knauf.
AT3ARSENALBILD.neu('nw293',{
 satz:'Whistles on the way over, so you know the ferry has left.',
 spitze:33,
 flaechen:[[7,9,26,14]],
 male(z,q){const R='#1b1e21',M='#8797a0',L='#b9c8ce',H='#f6fcfc',D='#5d6c75',T='#3e4a52',O='#2a1a10',W='#a9713a',w='#d6a463',X='#6f4522',G='#d2a040',C='#ffe89a',g='#87601e',r='#9a2c26',o='#cf5b48';
  // Stiel aus Esche, leicht geschwungen, hinten ein eingerollter Bootssteven
  z.poly([[-13,-2],[2,-3],[16,-2],[29,-2],[29,3],[16,3],[2,2],[-13,3]],O);z.poly([[-13,-1],[2,-2],[16,-1],[28,-1],[28,2],[16,2],[2,1],[-13,2]],W);z.line(-12,-1,2,-2,w);z.line(2,-2,16,-1,w);z.line(-12,1,2,0,X);z.line(3,1,18,1,X);
  z.poly([[-19,1],[-19,6],[-16,8],[-12,6],[-11,2],[-11,-2],[-15,-3],[-18,-2]],O);z.poly([[-18,1],[-18,5],[-16,7],[-13,5],[-12,2],[-12,-1],[-15,-2],[-17,-1]],W);z.line(-17,-1,-15,-2,w);z.line(-18,1,-18,4,w);z.rect(-16,1,2,3,O);z.pix(-15,4,X);z.line(-13,2,-14,5,X);
  // Griffwicklung aus rotem Leder, Kerben für jeden Treffer
  z.poly([[-8,-2],[5,-3],[5,2],[-8,3]],O);z.poly([[-7,-1],[4,-2],[4,1],[-7,2]],r);for(let x=-6;x<3;x+=3)z.line(x,1,x+2,-1,o);for(const x of[8,10,12,14])z.line(x,-1,x,0,X);
  // Auge mit Nacken und Lappen über dem Stiel
  z.poly([[18,-3],[20,-5],[27,-5],[29,-3],[29,3],[27,5],[20,5],[18,3]],R);z.rect(20,-4,7,9,M);z.rect(19,-2,9,4,M);z.line(20,-4,26,-4,H);z.line(19,-2,19,1,L);z.line(27,-2,27,3,D);z.rect(21,-1,5,2,T);z.rect(22,-1,3,2,w);z.pix(24,0,X);
  // Blatt: vorn fast gerade, hinten weit zum Bart ausgezogen
  z.poly([[20,3],[27,3],[28,8],[30,13],[33,17],[33,18],[29,21],[22,23],[14,23],[7,20],[7,18],[9,13],[13,10],[17,9],[19,7]],R);
  z.poly([[21,4],[26,4],[27,9],[29,14],[32,17],[29,20],[22,22],[14,22],[8,19],[10,14],[13,11],[18,10],[20,7]],M);
  // Licht auf der Rückenkante, Schatten vorn, Schliff unten
  z.line(21,4,20,8,L);z.line(18,10,13,11,L);z.line(13,11,10,14,L);z.line(10,14,8,18,L);z.line(26,5,27,9,D);z.line(27,10,30,16,D);
  z.line(10,17,15,19,D);z.line(15,19,23,19,D);z.line(23,19,29,17,D);z.line(9,19,14,21,H);z.line(14,21,22,21,H);z.line(22,21,29,19,H);z.line(29,19,32,17,H);z.line(10,18,14,20,L);z.line(14,20,22,20,L);z.line(22,20,28,18,L);
  // Loch mit Messinglippe: hier pfeift es, man sieht hindurch
  for(let y=-5;y<=5;y++)for(let x=-5;x<=5;x++){const e=x*x+y*y;if(e<=20)z.pix(19+x,14+y,e>12?R:-x-y>1?C:-x-y>-3?G:g)}
  for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)if(x*x+y*y<=5)z.loch(19+x,14+y,1,1);
  // Knoten in Silber neben dem Loch
  z.line(25,9,24,12,H);z.line(24,9,26,12,T);z.pix(25,10,H);z.pix(26,14,H);z.pix(27,16,H);z.pix(12,15,H);z.pix(12,17,T)}
});
