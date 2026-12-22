// NW103 Labrys (Doppelaxt 1). Vorbild: minoische Doppelaxt, Kreta um 1700–1450 v. Chr.: Bronze in einem Guss, rundes Schaftloch in der Mitte, zwei Blätter mit schmaler Taille, die zu leicht gebogenen Schneiden weit ausschwingen.
AT3ARSENALBILD.neu('nw103',{
 satz:'Found in a maze. So was the previous owner.',
 spitze:36,
 flaechen:[[16,9,20,9],[16,-18,20,9]],
 male(z,q){const R='#2c1c10',B='#b67a35',H='#ffdf94',L='#dba04c',D='#7d4d1f',S='#935f28',W='#7a4f30',V='#a97648',X='#54331d',C='#d6c39a',T='#8d7650';
  // Stiel: glattes Olivenholz, hinten Knauf, Griff mit heller Schnur
  z.rect(-14,-3,3,6,R);z.rect(-13,-2,2,4,V);z.rect(-11,-2,43,4,R);z.rect(-11,-1,42,2,W);z.line(-11,-1,30,-1,V);z.pix(10,0,X);z.pix(15,0,X);z.pix(16,-1,X);
  for(let x=-8;x<7;x+=3){z.line(x,-1,x+1,0,C);z.pix(x+1,-1,C);z.pix(x+2,0,T)}
  // zwei gleiche Blätter: schmale Taille, hohle Flanken, Schneide als flacher Bogen
  for(const s of [1,-1]){const o=s<0?-1:0,P=L=>L.map(([x,y])=>[x,y*s]),l=(a,b,c,d,f)=>z.line(a,b*s+o,c,d*s+o,f);
   z.poly(P([[22,1],[31,1],[31,5],[32,8],[34,11],[36,13],[36,15],[33,17],[29,18],[23,18],[19,17],[16,15],[16,13],[18,11],[20,8],[22,5]]),R);
   z.poly(P([[23,1],[30,1],[30,5],[31,8],[33,11],[35,13],[35,15],[32,16],[29,17],[23,17],[20,16],[17,15],[17,13],[19,11],[21,8],[23,5]]),B);
   // Licht auf der linken Flanke, Schatten rechts, flacher Grat
   l(23,2,23,5,L);l(22,6,21,8,L);l(20,9,18,12,L);l(29,2,29,5,D);l(30,6,31,9,D);l(32,10,33,11,D);l(26,5,26,12,L);l(27,5,27,12,S);
   // eine Ritzlinie am Hals, geschliffene Schneide
   l(23,4,29,4,D);l(20,13,32,13,S);
   l(17,14,20,15,H);l(20,15,23,16,H);l(23,16,28,16,H);l(29,16,32,15,H);l(32,15,34,14,H)}
  // Schaftloch: verdickte Mitte, Stiel kommt vorn wieder heraus, Holzkeil
  z.rect(21,-3,11,6,R);z.rect(22,-2,9,4,B);z.rect(22,-2,9,1,L);z.rect(22,1,9,1,D);z.rect(24,-1,5,2,S);z.pix(24,-1,D);z.pix(28,0,L);
  z.rect(32,-2,3,4,R);z.rect(32,-1,2,2,V);z.pix(33,0,X)}
});
