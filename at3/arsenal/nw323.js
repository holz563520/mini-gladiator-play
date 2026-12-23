// NW323 Holmegaard (Bogen 1). Vorbild: Ulmenbogen aus dem Moor von Holmegaard, Dänemark, um 7000 v. Chr., gut anderthalb Meter: schmaler, tiefer, steifer Griff, gleich daneben die breiten, flachen Arme, dann lange dünne Enden; ein einfacher Bogen ohne Gegenschwung.
AT3ARSENALBILD.neu('nw323',{
 satz:'Nine thousand years in a bog. Still in better shape than you.',
 spitze:13,
 flaechen:[[4,-18,9,14],[4,4,9,14]],
 male(z,q){const R='#2b1a10',W='#925f32',V='#c08a4c',H='#e6bf82',X='#5e3a1f',D='#74481f',L='#d3c29a',T='#8f7c56',G='#5c6b34';
  for(const s of [1,-1]){const o=s<0?-1:0,P=L=>L.map(([x,y])=>[x,y*s]),l=(a,b,c,d,f)=>z.line(a,b*s+o,c,d*s+o,f),p=(x,y,f)=>z.pix(x,y*s+o,f);
   // Arm: springt neben dem Griff auf volle Breite, läuft als flaches Blatt, dann dünn bis zur Kerbe
   z.poly(P([[5,2],[10,2],[12,4],[13,7],[13,10],[12,14],[10,17],[7,18],[2,22],[-3,24],[-6,25],[-7,24],[-5,21],[-1,20],[3,18],[4,16],[5,12],[5,7],[4,4]]),R);
   z.poly(P([[5,3],[10,3],[11,4],[12,7],[12,10],[11,14],[9,16],[6,17],[1,21],[-3,23],[-6,24],[-5,22],[-1,21],[4,18],[5,16],[6,12],[6,7],[5,4]]),W);
   // Rücken hell, Bauch dunkel, Jahresringe folgen dem Blatt
   l(10,4,11,7,V);l(11,7,11,10,H);l(11,11,9,15,V);l(9,4,9,12,V);l(7,5,7,14,D);l(6,7,6,12,X);l(6,13,5,16,X);l(8,16,3,19,V);l(2,20,-3,22,V);
   p(8,7,V);p(8,8,V);p(8,12,V);p(10,8,D);p(10,12,D);
   // Kerbe mit Sehnenwicklung
   z.rect(-5,s>0?21:-23,3,2,L);p(-4,22,T);p(-7,24,X)}
  // Astauge oben, ein Rest Moor im Riss unten
  z.pix(8,-9,R);z.pix(9,-9,X);z.pix(8,-10,X);z.pix(8,10,G);z.pix(8,11,G);z.pix(7,12,G);
  // Griff: schmal und tief, Bastwicklung
  z.rect(4,-4,6,8,R);z.rect(5,-4,4,8,W);z.line(8,-4,8,3,V);
  for(let y=-3;y<3;y+=2){z.line(5,y,8,y,L);z.line(5,y+1,8,y+1,T)}}
});
