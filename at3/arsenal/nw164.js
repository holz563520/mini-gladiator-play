// NW164 Lucerne Junior (Hammer 1). Vorbild: Luzerner Hammer, Schweiz, 15. bis 17. Jh. (ein Kopf um 1520 im Metropolitan Museum): vier gespreizte Zinken statt einer Schlagbahn, gegenüber ein krummer Schnabel, vorn ein noch längerer Stoßdorn, Eisenfedern am Schaft. Hier auf Einhandlänge gekürzt, das abgesägte Ende ist mit Schnur umwickelt. Frei gezeichnet.
// Regel 9: Der Kopf ist 35 hoch, weil erst Zinken und Schnabel zusammen den Luzerner ausmachen; alle Teile sind dafür dünn.
AT3ARSENALBILD.neu('nw164',{
 satz:'The full-size one needs two hands and a grudge. This needs the grudge.',
 spitze:40,
 flaechen:[[10,-18,23,13],[13,4,12,14],[26,-2,14,5]],
 male(z,q){const R='#1c1d1e',M='#7f8a8e',L='#aab5b7',H='#e3ebe8',D='#4c565b',K='#343c40',W='#a47848',V='#c99c66',X='#69451f',B='#c9b489',b='#8b7750';
  // Stiel: Esche, hinten schief abgesägt
  z.poly([[-18,-2],[22,-2],[22,3],[-17,3]],R);z.rect(-16,-1,38,3,W);z.line(-16,-1,20,-1,V);z.line(-16,1,20,1,X);z.pix(-17,-1,V);z.pix(-17,0,'#e4c391');z.pix(-17,1,W);z.line(6,0,12,0,X);z.pix(-13,0,X);
  // Schnurwicklung an der Hand
  for(let x=-8;x<5;x++){z.pix(x,-1,x%2?B:b);z.pix(x,0,x%2?b:B);z.pix(x,1,b)}z.rect(-9,-2,1,5,R);z.rect(5,-2,1,5,R);z.pix(5,3,b);z.pix(6,4,b);
  // Eisenfedern mit zwei Nägeln
  z.rect(9,-2,9,5,R);z.rect(10,-1,8,3,D);z.line(10,-1,17,-1,L);z.pix(12,0,H);z.pix(15,0,H);z.line(10,1,17,1,K);
  // Schnabel: unten, krümmt sich zur Hand
  z.poly([[17,2],[25,2],[25,6],[23,11],[19,15],[13,17],[13,16],[17,12],[18,8],[17,5]],R);
  z.poly([[19,3],[24,3],[24,6],[22,10],[18,14],[15,15],[18,12],[19,8],[18,5]],M);z.line(24,4,22,10,D);z.line(22,10,18,14,D);z.line(19,4,20,8,L);z.line(20,8,18,12,H);z.pix(15,15,H);
  // Zinken: gespreizt, zwei hinten dunkler, zwei vorn hell, jede läuft spitz aus
  const zinke=(x0,x1,f,l,h)=>{const P=[];for(let y=-5;y>-17;y--){const t=(-5-y)/11;P.push([Math.round(x0+(x1-x0)*t),y,t])}
   for(const[x,y,t]of P)z.rect(x-1,y-1,t>.65?3:4,3,R);for(const[x,y,t]of P){z.pix(x,y,t>.65?h:l);if(t<=.65)z.pix(x+1,y,f)}};
  zinke(20,18,D,M,L);zinke(22,24,D,M,L);zinke(18,11,M,L,H);zinke(24,31,M,L,H);
  // Block, aus dem alles wächst
  z.rect(17,-5,9,9,R);z.rect(18,-4,7,7,M);z.line(18,-4,24,-4,L);z.line(18,-3,18,1,L);z.line(24,-3,24,1,D);z.line(18,2,24,2,K);z.rect(20,-1,3,2,D);z.pix(20,-1,H);
  // Stoßdorn: vierkantig, sehr lang, mit kleinem Absatz
  z.poly([[25,-3],[28,-3],[40,0],[40,1],[28,4],[25,4]],R);z.poly([[26,-2],[28,-2],[38,0],[28,3],[26,3]],M);z.line(26,-2,28,-2,H);z.line(29,-1,34,-1,H);z.line(26,0,39,0,L);z.line(26,2,29,2,D);z.line(29,1,35,1,D);z.pix(39,0,H)}
});
