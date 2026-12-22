// NB015 Bell the Man (verstärkter Gürtel 5+). Bronzeplatten auf Leder, darunter fünf goldene Glöckchen an ungleich langen Riemen. Von hinten nur drei kleine, matte. Vorbild: römische tintinnabula.
AT3ARSENALBILD.neu('nb015',{
 satz:'So that they hear him coming. And stop laughing.',
 deckt:true,
 guertel(z,q,back){const f=z.f,p=z.p,B='#b5803c';
  const glocke=(x,y,c,klein)=>{const h=p.hell(c,.55),d=p.tief(c,.35);z.r(x-1,-28,3,y+28,f.k);z.r(x,-28,1,y+28,f.ledh);
   if(klein){z.r(x-2,y-1,5,5,f.k);z.r(x-1,y,3,3,c);z.r(x-1,y,1,2,h);z.r(x+1,y+1,1,2,d);return}
   z.r(x-1,y-2,3,2,f.k);z.r(x,y-1,1,1,h);z.r(x-2,y-1,5,5,f.k);z.r(x-3,y+3,7,4,f.k);z.r(x-1,y+7,3,1,f.k);z.r(x,y-1,1,1,h);
   z.r(x-1,y,3,4,c);z.r(x-1,y,1,4,h);z.r(x+1,y+1,1,3,d);z.r(x-2,y+4,5,1,c);z.r(x-2,y+5,5,1,h);z.r(x+2,y+5,1,1,c);z.r(x,y+6,1,1,'#5a3d1a')};
  if(back)[[0,-6,-24],[1,0,-22],[2,6,-24]].forEach(e=>{z.teil('behang',e[0],-27);glocke(e[1],e[2],p.tief(f.goldd,.05),1)});
  else for(const [n,L] of [[0,[[-5,-20],[-10,-24]]],[2,[[5,-20],[10,-24]]],[1,[[0,-23]]]]){z.teil('behang',n,-27);for(const [x,y] of L)glocke(x,y,f.gold)}
  z.teil('band');p.band(z,-35,8,f.led);z.r(-10,-35,20,1,f.bes);z.r(-10,-28,20,1,f.besd);
  for(let i=0;i<4;i++){const x=-10+i*5+(i>1?1:0);z.r(x,-34,4,6,B);z.r(x,-34,4,1,p.hell(B,.5));z.r(x,-34,1,6,p.hell(B,.25));z.r(x,-29,4,1,p.tief(B,.4));z.r(x+3,-33,1,4,p.tief(B,.2));z.r(x+1,-32,2,2,p.tief(B,.45));z.r(x+1,-32,1,1,p.hell(B,.7))}
  if(back)return;z.r(-2,-36,4,10,f.k);z.r(-1,-35,2,8,f.gold);z.r(-1,-35,1,8,f.goldh);z.r(-1,-31,2,1,f.goldd)}
});
