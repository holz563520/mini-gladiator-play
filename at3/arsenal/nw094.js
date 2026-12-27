// NW094 Zande Moon (Axt 4+). Vorbild: Prunkbeil der Zande und ihrer Nachbarn, Kongobecken, 19. Jh.: die Angel der Eisenklinge steckt quer in einem dicken Holzkopf und schaut hinten wieder heraus, das Blatt wächst schmal heraus und schwingt sich wie eine Zunge zur Seite; Mittelgrat, geritzte Bögen, Stiel mit Kupferdraht umwickelt.
AT3ARSENALBILD.neu('nw094',{
 satz:'Licks once. It never needs a second taste.',
 spitze:32,
 flaechen:[[6,6,26,21]],
 male(z,q){const R='#15191d',M='#6f7d85',N='#9babb1',H='#f2f8f5',D='#46535b',S='#c3d1d3',X='#262e34',O='#1c0f0b',W='#552b1b',w='#7a4128',V='#b06a3f',G='#dd9c62',C='#c8703a',c='#8a4422',E='#f0ae74',B='#e0b558';
  // Stiel: dunkles Holz, Kupferdraht in zwei Feldern
  z.rect(-15,-2,34,5,O);z.rect(-14,-1,32,3,W);z.line(-14,-1,17,-1,V);z.line(-14,0,17,0,w);
  for(let x=-9;x<4;x++){z.pix(x,-1,x%2?E:C);z.pix(x,0,C);z.pix(x,1,x%2?C:c)}for(let x=8;x<13;x++){z.pix(x,-1,x%2?E:C);z.pix(x,0,C);z.pix(x,1,c)}
  z.poly([[-19,-1],[-17,-3],[-14,-3],[-13,-2],[-13,2],[-14,3],[-17,3],[-19,1]],O);z.rect(-17,-2,3,5,w);z.line(-17,-2,-15,-2,G);z.pix(-18,0,V);z.line(-17,2,-15,2,W);
  // Klinge: schmaler Hals, dann eine breite Zunge, die nach vorn ausschwingt und hinten spitz zurückzieht
  z.poly([[20,4],[25,4],[25,9],[27,12],[30,14],[32,18],[31,22],[27,26],[21,27],[14,25],[8,21],[6,17],[7,16],[12,18],[17,16],[20,12],[20,9]],R);
  z.poly([[21,4],[24,4],[24,9],[26,13],[29,15],[31,18],[30,21],[26,25],[21,26],[15,24],[9,21],[7,17],[12,19],[18,17],[21,13],[21,9]],M);
  z.line(21,4,21,13,N);z.line(20,14,17,18,N);z.line(24,5,24,9,D);z.line(25,11,27,14,D);z.line(23,5,23,17,D);z.line(22,5,22,18,S);z.line(22,18,21,21,S);
  // geritzte Bögen gleich über der Schneide, Kupferpunkte
  z.line(17,21,21,22,X);z.line(21,22,25,21,X);z.line(25,21,27,18,X);z.pix(19,19,C);z.pix(21,19,E);z.pix(24,18,E);z.pix(26,16,C);
  // Schneide, zwei Töne
  const s=[[29,15],[30,18],[30,21],[26,25],[21,26],[15,24],[9,21],[7,18]];for(let i=1;i<s.length;i++){const[a,b]=s[i-1],[d,e]=s[i];z.line(a-1,b-(i>2?1:0),d-1+(i>4?1:0),e-(i>1?1:0),S);z.line(a,b,d,e,H)}z.line(30,18,30,21,H);
  // Holzkopf: dicke Keule, die Angel der Klinge schaut oben heraus
  z.poly([[20,-8],[22,-9],[25,-8],[25,-3],[20,-3]],R);z.rect(21,-7,3,3,M);z.line(21,-7,21,-5,H);z.line(23,-7,23,-5,D);
  z.poly([[16,-2],[19,-4],[23,-5],[27,-4],[29,-2],[29,3],[27,5],[23,5],[19,4],[16,3]],O);z.poly([[17,-1],[20,-3],[23,-4],[26,-3],[28,-1],[28,2],[26,4],[23,4],[20,3],[17,2]],w);
  z.poly([[18,2],[23,3],[28,2],[26,4],[20,4]],W);z.line(20,-3,25,-3,G);z.line(18,-1,21,-2,V);z.line(22,-2,26,-2,V);
  // Kupferreif am Hals, Messingnägel auf dem Kopf
  z.line(15,-1,15,1,C);z.pix(15,-1,E);z.pix(15,1,c);z.pix(20,0,B);z.pix(23,0,B);z.pix(26,0,B);z.pix(20,1,c);z.pix(23,1,c);z.pix(26,1,c);
  // Zwinge, wo die Klinge aus dem Holz tritt
  z.rect(20,6,5,2,R);z.rect(21,6,3,1,C);z.pix(21,6,E)}
});
