// NB004 Rider Hooks (Leder 3+). Vorbild: Gehängegürtel der Steppenreiter (Awaren, frühes Ungarn): kleine Goldbeschläge rundum, Hängeriemen in ungleicher Länge, unten ein Haken für Köcher, Messer und Beute.
AT3ARSENALBILD.neu('nb004',{
 satz:'Made for a horse. He has no horse.',
 guertel(z,q,back){const f=z.f,G=f.gold,H=f.goldh,D=f.goldd,L=z.p.hell(f.led,.1);
  // Hängeriemen: oben Beschlag, unten Haken nach außen gebogen
  [[-9,11,0,-1],[-4,6,0,-1],[2,8,1,1],[7,12,2,1]].forEach(([x0,l0,nr,s])=>{const x=back?-x0-2:x0,l=l0,r=back?-s:s;z.teil('behang',back?2-nr:nr,-26);
   z.r(x-1,-29,4,l+4,f.k);z.r(x,-29,2,l+3,L);z.r(x,-29,1,l+3,z.p.hell(L,.25));
   if(l>8){z.r(x-1,-24,4,4,f.k);z.r(x,-23,2,2,G);z.r(x,-23,1,1,H)}if(l>9){z.r(x,-19,2,1,G)}
   // Haken
   const y=-26+l,a=r<0?x-2:x;z.r(a-1,y-2,6,5,f.k);z.r(x,y-2,2,1,H);z.r(r<0?x+1:x,y-1,1,2,G);z.r(a,y+1,4,1,G);z.r(r<0?a:a+3,y-1,1,2,H);z.r(a+1,y+1,2,1,D);z.r(r<0?a+1:a+2,y-1,1,2,f.k)});
  z.teil('band');z.p.band(z,-33,6,f.led);
  // Beschläge: Schildchen mit Spitze nach unten, dazwischen Leder
  for(let i=0;i<5;i++){const x=-10+i*4+(i>2?1:0);if(!back&&i===2)continue;z.r(x,-32,3,4,D);z.r(x,-32,3,3,G);z.r(x+1,-28,1,1,G);z.r(x,-32,3,1,H);z.r(x,-32,1,3,H)}
  if(back)return;
  // Schnalle: Hufeisen, unten offen, mit Nagellöchern; dahinter das Leder
  z.r(-5,-34,10,8,f.k);z.r(-4,-36,8,10,f.k);z.r(-3,-35,6,2,G);z.r(-4,-34,3,6,G);z.r(1,-34,3,6,G);z.r(-3,-35,6,1,H);z.r(-4,-34,1,5,H);z.r(-1,-33,2,7,f.ledd);z.r(3,-33,1,5,D);z.r(-3,-28,2,2,G);z.r(1,-28,2,2,G);z.r(-3,-27,2,1,D);z.r(1,-27,2,1,D);
  [[-3,-32],[-3,-30],[2,-32],[2,-30]].forEach(p=>z.r(p[0],p[1],1,1,f.k))}
});
