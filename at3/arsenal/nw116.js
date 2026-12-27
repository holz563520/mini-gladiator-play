// NW116 Butterfly of Knossos (Doppelaxt 5+). Vorbild: minoische Kultaxt, Kreta, um 1500 v. Chr.: Doppelaxt mit verdoppelten Schneiden, auf jeder Seite zwei Blätter, wie sie auf dem bemalten Sarkophag von Agia Triada stehen; dünnes, getriebenes Blatt mit eingeritzten Randlinien, runder Stiel mit Goldringen. Hier als Kampfwaffe aus vergoldeter Bronze.
AT3ARSENALBILD.neu('nw116',{
 satz:'Four wings, no flight. Someone else ascends.',
 spitze:36,
 flaechen:[[15,-17,21,14],[15,4,21,14]],
 male(z,q){const R='#24140a',M='#c78f35',L='#eabd5a',H='#fff0b0',D='#8c5a1e',T='#5e3a14',W='#5b2620',V='#8f4536',X='#34130f',K='#fffbe6',B='#2f6f86',b='#7cc3cf';
  // Stiel: dunkelrot lackiertes Holz, Goldringe, unten ein Knauf
  z.rect(-14,-2,46,5,R);z.rect(-13,-1,44,3,W);z.line(-13,-1,30,-1,V);z.line(-13,1,30,1,X);
  z.rect(-16,-3,4,7,R);z.rect(-15,-2,2,5,M);z.pix(-15,-2,H);z.pix(-14,-2,L);z.rect(-15,2,2,1,D);
  for(const x of[-11,9,14]){z.rect(x,-2,2,5,R);z.pix(x,-1,H);z.pix(x,0,M);z.pix(x,1,D)}
  // Griff: helles Leder zwischen zwei Ringen
  z.rect(-7,-1,14,3,'#a9764a');z.line(-7,-1,6,-1,'#cfa071');for(let x=-6;x<7;x+=3)z.line(x,1,x+1,-1,'#6b4527');for(const x of[-8,7]){z.pix(x,-1,H);z.pix(x,0,M);z.pix(x,1,D)}
  // vier Flügel: schmal am Stiel, nach außen weit geschwungen, vorn und hinten durch einen Spalt getrennt
  const F=[[26,1],[29,1],[31,5],[36,8],[36,11],[33,14],[29,16],[26,16],[27,11],[26,6]],I=[[27,2],[28,2],[30,6],[35,9],[35,11],[32,13],[29,15],[27,15],[28,11],[27,6]];
  for(const s of[-1,1])for(const v of[1,-1]){const X0=v>0?0:51,f=P=>P.map(([x,y])=>[v>0?x:X0-x+.01,s*y+(s<0?1:0)]),c=(x,y)=>[v>0?x:50-x,s*y],l=(a,b1,e,g,k)=>{const p=c(a,b1),r=c(e,g);z.line(p[0],p[1],r[0],r[1],k)};
   z.poly(f(F),R);z.poly(f(I),s<0?L:M);
   // Randrille, darin ein Sichelbogen wie auf den Goldäxten von Arkalochori
   l(29,5,31,7,s<0?M:D);l(31,7,34,9,s<0?M:D);l(28,8,29,12,s<0?D:T);l(29,12,32,11,s<0?D:T);
   // Schneide: blank geschliffen
   l(35,9,35,10,K);l(34,11,32,12,H);l(31,13,29,14,H);l(28,14,27,14,K);l(27,3,27,5,D);
   const p=c(30,9);z.pix(p[0],p[1],H)}
  // Hülse in der Mitte: Gold mit blauem Glasfluss
  z.rect(20,-4,11,9,R);z.rect(21,-3,9,7,M);z.rect(21,-3,9,1,H);z.rect(21,-2,9,1,L);z.rect(21,3,9,1,T);z.rect(24,-1,3,3,B);z.pix(24,-1,b);z.pix(25,-1,b);for(const x of[22,28]){z.pix(x,0,K);z.pix(x,1,T)}
  // Kopf des Stiels: kleiner Goldknopf
  z.rect(31,-2,3,5,R);z.rect(31,-1,2,3,L);z.pix(31,-1,H);z.pix(32,1,D)}
});
