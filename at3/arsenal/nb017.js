// NB017 Chain of Command (verstärkter Gürtel 6++). Breiter dunkler Gurt mit Goldkanten, drei goldene Ketten im großen Bogen zwischen zwei Siegelscheiben; an der längsten hängt das letzte Siegel.
AT3ARSENALBILD.neu('nb017',{
 satz:'Every link gave the last order of his life.',
 deckt:true,
 guertel(z,q,back){const f=z.f,p=z.p,D='#33262e',R='#9c2f3e',G=f.gold;
  if(back){z.teil('behang',0,-27);p.kette(z,-9,0,-27,5,f.goldd);z.teil('behang',2,-27);p.kette(z,0,9,-27,5,f.goldd)}
  else{z.teil('behang',0,-27);p.kette(z,-7,7,-27,3,G);
   z.teil('behang',1,-27);p.kette(z,-10,10,-27,11,G);p.kette(z,-8,8,-27,7,f.goldh);
   z.r(-3,-17,7,6,f.k);z.r(-2,-18,5,1,f.k);z.r(-2,-17,5,5,G);z.r(-2,-17,5,1,f.goldh);z.r(-2,-13,5,1,f.goldd);z.r(-1,-16,3,3,R);z.r(-1,-16,1,1,'#ffd9c8')}
  z.teil('band');p.band(z,-35,9,D);z.r(-10,-35,20,2,G);z.r(-10,-35,20,1,f.goldh);z.r(-10,-28,20,2,G);z.r(-10,-27,20,1,f.goldd);
  for(let x=-9;x<9;x+=4){z.r(x,-32,3,3,f.met);z.r(x,-32,3,1,f.kan);z.r(x+1,-31,1,1,R);z.r(x,-30,3,1,f.metd)}
  for(const x of [-9,9]){p.scheibe(z,x,-30,4,G);p.kreis(z,x,-30,2,p.tief(R,.45));z.r(x-1,-31,3,3,R);z.r(x-1,-31,1,1,'#ffd9c8');z.r(x,-34,1,1,'#fffbe0');z.r(x-3,-32,1,1,'#fffbe0')}
  if(back)return;
  // Mittelschließe: Goldrahmen, roter Stein
  z.r(-4,-37,8,12,f.k);z.r(-3,-36,6,10,G);z.r(-3,-36,6,1,'#fffbe0');z.r(-3,-36,1,10,f.goldh);z.r(2,-35,1,9,f.goldd);z.r(-3,-27,6,1,f.goldd);z.r(-2,-34,4,6,p.tief(R,.5));z.r(-1,-34,2,6,R);z.r(-2,-33,4,4,R);z.r(-1,-33,1,2,'#ff9d8a')}
});
