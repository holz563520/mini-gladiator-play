// NW147 Shestopyor (Streitkolben 2). Vorbild: russischer „Sechsfeder“-Kolben, 15.–17. Jh., Rangzeichen der Heerführer: sechs breite, eckig geschmiedete Blätter, die größte Breite in der Mitte und jedes mit einem Loch, obenauf ein Knopf als Eichel; Eisenrohr, Griff mit rotem Leder und Messingband.
AT3ARSENALBILD.neu('nw147',{
 satz:'Six plates of authority. Objections are flattened.',
 spitze:37,
 flaechen:[[14,-13,23,27]],
 male(z,q){const R='#1c1f22',M='#87929a',L='#b4c0c6',H='#f1f8f8',D='#58646c',T='#363f45',G='#c2923f',C='#f0d184',S='#7d5722',B='#8c3328',E='#bb5844',K='#521c17';
  // Stiel: Eisenrohr, Griff aus rotem Leder, Messingband darum
  z.rect(-14,-2,30,5,R);z.rect(-13,-1,28,3,M);z.line(-13,-1,14,-1,H);z.line(-13,1,14,1,D);
  z.rect(-12,-2,18,5,R);z.rect(-11,-1,16,3,B);z.rect(-11,-1,16,1,E);z.rect(-11,1,16,1,K);for(let x=-10;x<4;x+=5){z.line(x,-1,x+2,1,G);z.pix(x,-1,C)}
  // Knaufscheibe hinten, Ring vorn am Griff
  z.poly([[-15,-4],[-13,-4],[-12,-3],[-12,3],[-13,4],[-15,4],[-16,3],[-16,-3]],R);z.rect(-15,-3,2,7,G);z.rect(-15,-3,2,2,C);z.rect(-15,2,2,2,S);
  z.rect(5,-3,4,7,R);z.rect(6,-2,2,5,G);z.rect(6,-2,2,1,C);z.rect(6,2,2,1,S);
  // Kernrohr und Hals zum Knopf
  z.rect(13,-2,20,5,R);z.rect(14,-1,18,3,D);
  for(const s of [1,-1]){const o=s<0,p=(P,f)=>z.poly(P.map(([x,y])=>[x,s*y]),f),l=(a,b,c,d,f)=>z.line(a,s*b,c,s*d,f);
   // äußeres Blatt: flach zu uns, eckig, größte Breite in der Mitte
   p([[13,1],[13,4],[18,11],[20,12],[24,12],[26,11],[30,5],[30,1]],R);
   p([[14,1],[14,4],[19,11],[24,11],[29,4],[29,1]],o?L:M);
   // geschliffene Kante rundum, helle Seite oben
   l(14,3,19,10,H);l(19,11,24,11,H);l(25,10,29,4,o?L:D);l(24,10,28,4,o?M:D);
   // Loch im Blatt, mit Kante
   p([[20,7],[23,7],[24,8],[24,9],[23,10],[20,10],[19,9],[19,8]],T);z.loch(20,s>0?8:-9,4,2);
   // mittleres Blatt: schräg, schmaler, wirft Schatten auf das äußere
   p([[13,1],[14,3],[19,6],[24,6],[29,3],[30,1]],R);p([[14,1],[15,2],[19,5],[24,5],[28,2],[29,1]],o?M:D);l(15,2,19,5,o?H:L);l(19,5,24,5,o?H:L)}
  // vorderstes Blatt: nur die Kante, es zeigt auf uns
  z.rect(13,-1,17,3,R);z.line(14,-1,29,-1,L);z.line(14,0,29,0,H);z.line(14,1,29,1,D);
  // Ring unter den Blättern
  z.rect(11,-3,4,7,R);z.rect(12,-2,2,5,G);z.rect(12,-2,2,1,C);z.rect(12,2,2,1,S);
  // Knopf als Eichel auf kurzem Hals
  z.rect(30,-1,3,3,D);z.pix(30,-1,L);z.pix(31,-1,L);z.poly([[32,-3],[34,-3],[36,-1],[36,1],[34,3],[32,3],[31,2],[31,-2]],R);z.poly([[32,-2],[34,-2],[35,-1],[35,1],[34,2],[32,2]],G);z.line(32,-2,34,-2,C);z.pix(33,-1,'#fff3cf');z.line(32,2,34,2,S);z.line(32,-1,32,1,S);z.pix(36,0,C)}
});
