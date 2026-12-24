// NW081 Knapped Hatchet (Axt 0). Vorbild: jungsteinzeitliches Feuersteinbeil, durch das verdickte Ende eines Holms gesteckt (wie Etton und Ehenside, England), mit Birkenteer verklebt und mit Lederriemen über Kreuz gebunden wie beim Mann aus dem Eis. Klinge aus behauenem Feuerstein mit Schlagnarben und gezackter Schneide, am Nacken noch die weiße Kreiderinde.
AT3ARSENALBILD.neu('nw081',{
 satz:'Made in an afternoon. The afternoon was long ago.',
 spitze:32,
 flaechen:[[15,5,17,14]],
 male(z,q){const R='#211a15',W='#7f5b38',V='#a98253',X='#573a22',B='#4a3a2e',F='#5d6268',G='#81888c',H='#c3cbcb',D='#3c4146',E='#e6ebe6',K='#d9d2bd',Q='#a79f8b',L='#c9a878',S='#8a6843',T='#17120f';
  // Stein: weißer Nacken oben, unten ein Keil, der zur Schneide weit ausstellt; der Rand springt vom Abschlagen
  z.poly([[21,-3],[21,-7],[23,-9],[26,-8],[27,-3]],R);z.poly([[22,-3],[22,-7],[24,-8],[25,-7],[26,-3]],K);z.line(22,-6,22,-4,'#f6f1e2');z.line(25,-6,25,-4,Q);
  z.poly([[20,4],[28,4],[28,8],[30,10],[30,13],[32,15],[31,17],[28,17],[26,19],[22,19],[20,17],[17,17],[15,15],[18,12],[17,10],[20,8]],R);
  z.poly([[21,4],[27,4],[27,8],[29,10],[29,13],[31,15],[27,16],[25,18],[22,18],[21,16],[17,16],[16,15],[19,12],[18,10],[21,8]],F);
  // vier große Abschläge: links hell, rechts dunkel, Grat in der Mitte
  z.poly([[21,5],[24,5],[23,11],[19,10],[21,8]],G);z.poly([[19,12],[23,12],[21,16],[17,15]],G);z.poly([[25,6],[27,6],[28,10],[25,11]],D);z.poly([[26,12],[29,12],[30,15],[26,16]],D);
  z.line(21,6,21,8,H);z.line(19,12,17,14,H);z.line(24,5,24,14,H);z.line(20,11,23,11,D);z.line(25,11,28,11,F);
  // frisch geschlagene, gezackte Schneide
  for(const [x,y] of [[16,15],[17,15],[18,16],[19,15],[20,16],[21,16],[22,17],[23,17],[24,17],[25,16],[26,16],[27,15],[28,16],[29,15],[30,15]])z.pix(x,y,E);
  // Holm: Ast mit Rinde, vorn zur Keule verdickt
  z.poly([[-15,-1],[-13,-2],[4,-2],[13,-2],[18,-4],[28,-4],[31,-3],[32,-2],[32,3],[31,4],[27,5],[18,5],[13,3],[4,3],[-13,3],[-15,2]],R);
  z.poly([[-14,-1],[4,-1],[13,-1],[18,-3],[28,-3],[30,-2],[31,-1],[31,3],[30,3],[27,4],[18,4],[13,2],[4,2],[-14,2]],W);
  z.line(-13,-1,13,-1,V);z.line(14,-2,18,-3,V);z.line(19,-3,29,-3,V);z.line(-13,1,13,1,X);z.line(14,2,18,3,X);z.line(19,3,29,3,X);z.line(30,-1,30,3,X);
  // Rindenreste, Astloch, angesengtes Stirnholz
  for(const [x,y,w] of [[-12,0,3],[-5,-1,2],[3,0,3],[9,-1,2],[12,1,2]])z.rect(x,y,w,1,B);z.pix(6,1,R);z.pix(6,0,X);
  // zwei Lederbänder und ein Kreuz vor dem Stein, Birkenteer in der Fuge
  z.rect(20,-4,8,1,T);z.rect(20,5,8,1,T);
  z.line(20,-2,27,3,X);z.line(27,-2,20,3,X);z.line(20,-3,27,2,L);z.line(27,-3,20,2,L);
  for(const x of [18,28]){z.rect(x-1,-3,4,8,R);z.rect(x,-3,2,8,L);z.rect(x+1,-3,1,8,S)}
  // loses Riemenende
  z.line(16,4,14,7,R);z.line(15,4,14,6,L);z.pix(13,7,S)}
});
