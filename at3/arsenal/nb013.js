// NB013 Steppe Toll (verstärkter Gürtel 3+). Senkrechte Plättchen, mit roten Schnüren verbunden, unten in Stufen: außen länger als in der Mitte. Vorbild: Lamellenpanzer der Reitervölker.
AT3ARSENALBILD.neu('nb013',{
 satz:'Payable at sword point.',
 deckt:true,
 guertel(z,q,back){const f=z.f,p=z.p,R='#b3392f',Rh='#e0695a',Rd='#74211c',c=f.met,h=f.kan,d=f.metd;
  const X=[-11,-8,-5,-2,1,4,7],L=[13,12,10,9,10,12,13];
  // untere Lage: lange Plättchen, hängen und schwingen in drei Gruppen
  X.forEach((x,i)=>{const n=i<2?0:i<5?1:2,l=back?11:L[i],y=-27;if(i===0||i===2||i===5)z.teil('behang',n,y);
   z.r(x-1,y-1,5,l+2,f.k);z.r(x+1,y+l,1,2,f.k);z.r(x,y,3,l-1,c);z.r(x,y,1,l-1,h);z.r(x+2,y,1,l-1,d);z.r(x+1,y+l-1,1,1,h);z.r(x,y+l-2,1,1,p.hell(h,.5));
   z.r(x,y+3,3,1,R);z.r(x,y+3,1,1,Rh);z.r(x+1,y+6,1,1,f.k);if(l>10){z.r(x,y+8,3,1,R);z.r(x,y+8,1,1,Rh)}});
  // rote Quasten an den beiden äußeren Ecken
  if(!back)for(const [n,x] of [[0,-13],[2,10]]){z.teil('behang',n,-27);z.r(x-1,-28,4,10,f.k);z.r(x,-28,2,1,f.gold);z.r(x,-27,1,8,R);z.r(x+1,-27,1,7,Rd);z.r(x,-24,2,1,f.gold)}
  // obere Lage sitzt fest am Leib
  z.teil('band');z.r(-12,-35,23,9,f.k);for(const x of X){z.r(x,-33,3,6,c);z.r(x,-33,1,6,h);z.r(x+2,-32,1,5,d);z.r(x+1,-33,1,1,p.hell(h,.4))}
  for(const [x,y] of [[-11,-34],[-11,-28]]){z.r(x,y,21,1,R);for(let i=0;i<21;i+=3){z.r(x+i,y,1,1,Rh);z.r(x+i+2,y,1,1,Rd)}}
  for(const x of X){z.r(x+1,-31,1,1,R);z.r(x+1,-30,1,1,Rd)}}
});
