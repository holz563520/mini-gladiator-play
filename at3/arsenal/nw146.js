// NW146 Pernach (Streitkolben 2). Vorbild: osteuropäischer Federkolben, 13.–17. Jh., Name von „pero“, Feder: sechs dünne Stahlblätter stehen wie die Befiederung eines Pfeils um ein Rohr, hinten flach, vorn ausgestellt und spitz (hier kräftig betont); hohler Stahlstiel mit vergoldeten Ringen, Samtgriff.
AT3ARSENALBILD.neu('nw146',{
 satz:'Six feathers. Still does not fly. You will.',
 spitze:37,
 flaechen:[[15,-13,22,27]],
 male(z,q){const R='#1b2127',M='#8896a0',L='#b7c5cc',H='#f3fbfc',D='#56646d',T='#37434c',G='#cf9f42',C='#f5d98a',S='#8f6625',B='#2c4a6e',E='#4d74a0',K='#1c3049',W='#d3dee2';
  // Stiel: Stahlrohr, Griff aus blauem Samt mit Golddraht, Ringe vergoldet
  z.rect(-14,-2,30,5,R);z.rect(-13,-1,28,3,M);z.line(-13,-1,14,-1,H);z.line(-13,1,14,1,D);
  z.rect(-10,-3,18,7,R);z.rect(-9,-2,16,5,B);z.rect(-9,-2,16,1,E);z.rect(-9,2,16,1,K);for(let x=-8;x<6;x+=4)z.line(x,2,x+3,-2,G);
  for(const x of[-11,7])for(let y=-3;y<=3;y++){z.pix(x,y,y<-1?C:y>1?S:G);z.pix(x+1,y,y<-1?C:y>1?S:G)}
  z.poly([[-17,-3],[-14,-3],[-12,-1],[-12,2],[-14,4],[-17,4]],R);z.rect(-16,-2,3,5,G);z.rect(-16,-2,3,1,C);z.rect(-16,2,3,1,S);
  // Rohr und Mutter in der Mitte
  z.rect(15,-2,21,5,R);z.rect(16,-1,19,3,D);z.line(16,-1,34,-1,M);
  // sechs Federn wie am Ende eines Pfeils: hinten flach am Rohr, vorn breit mit spitzer Ecke
  for(const s of[1,-1]){const o=s<0,p=(P,f)=>z.poly(P.map(([x,y])=>[x,s*y]),f),l=(a,b,c,d,f)=>z.line(a,s*b,c,s*d,f);
   // äußere, volle Breite: eine flache Platte, geschliffene Kante außen und vorn
   p([[14,2],[16,6],[20,11],[24,12],[34,13],[35,12],[33,8],[32,5],[32,1],[15,1]],R);
   p([[16,2],[17,6],[21,10],[24,11],[33,12],[34,12],[32,8],[31,5],[31,2]],H);
   p([[16,2],[18,6],[21,9],[24,10],[32,11],[31,8],[30,5],[30,2]],o?L:M);
   l(20,8,24,9,o?W:L);l(24,9,30,10,o?W:L);l(22,7,30,8,o?M:D);
   // mittlere, schräg zum Betrachter: schmaler, mit Schlagschatten auf der äußeren
   p([[17,2],[21,5],[25,6],[33,7],[34,6],[33,3],[33,1],[17,1]],R);p([[18,2],[21,4],[25,5],[32,6],[33,6],[32,3],[32,2]],o?M:D);l(22,4,32,6,o?H:L);l(18,2,31,2,R)}
  // vorderste Feder: nur die Kante, sie sticht auf uns zu
  z.line(16,1,32,1,T);z.line(16,0,33,0,H);z.line(16,-1,32,-1,L);
  // Ring am Hals, Mutter an der Spitze
  z.rect(13,-3,4,7,R);z.rect(14,-2,2,5,G);z.rect(14,-2,2,1,C);z.rect(14,2,2,1,S);z.rect(33,-2,4,5,R);z.rect(33,-1,3,3,G);z.rect(33,-1,3,1,C);z.rect(33,1,3,1,S)}
});
