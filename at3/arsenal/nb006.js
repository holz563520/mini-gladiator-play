// NB006 Fringe Benefits (Leder 5+). Vorbild: gewebte Schärpen der Perser und Parther: Streifen mit Zickzack, seitlich zum breiten Knoten gebunden, zwei lange Enden mit Fransen.
AT3ARSENALBILD.neu('nb006',{
 satz:'Every thread belonged to somebody.',
 guertel(z,q,back){const f=z.f,A='#2f6f7c',H='#58a3ab',T='#1c4650',R='#a8402f',RH='#d2694c',G=f.gold,GH=f.goldh,GD=f.goldd;
  // Enden: Weberkante, Goldstreifen, Raute, Fransen einzeln
  if(!back)[[-4,9,4,1],[-10,11,6,0]].forEach(([x,l,b,n])=>{z.teil('behang',n,-26);z.r(x-1,-29,b+2,l+3,f.k);z.r(x,-29,b,l+2,A);z.r(x,-29,1,l+2,H);z.r(x+b-1,-29,1,l+2,T);
   z.r(x,-25,b,1,G);z.r(x,-24,b,2,R);z.r(x,-24,1,2,RH);z.r(x,-22,b,1,G);
   if(b>4){z.r(x+2,-20,2,3,G);z.r(x+1,-19,4,1,G);z.r(x+2,-19,2,1,R)}z.r(x,-28+l,b,1,GH);
   for(let i=0;i<b;i++){const t=2+((i*2+n)%3);z.r(x+i-(i?0:1),-27+l,i?2:3,t+1,f.k)}for(let i=0;i<b;i++){const t=2+((i*2+n)%3);z.r(x+i,-27+l,1,t,i%2?GD:G);z.r(x+i,-27+l,1,1,i%2?G:GH)}});
  // Schärpe
  z.teil('band');z.r(-11,-36,22,11,f.k);z.r(-10,-35,20,9,A);z.r(-10,-35,20,1,H);z.r(-10,-34,20,1,R);z.r(-10,-27,20,1,R);z.r(-10,-26,20,1,T);
  for(let x=-10;x<10;x++){const u=(x+42)%6,y=u<3?u:6-u;z.r(x,-33+y,1,2,G);z.r(x,-33+y,1,1,GH);z.r(x,-30+y,1,1,T)}
  for(let x=-10;x<8;x+=6)z.r(x+2,-33,1,1,RH);
  if(back)return;
  // breiter Knoten an der Hüfte: zwei Schlaufen, zur Mitte hin zusammengezogen
  const S=[5,7,9,10,8],oben=h=>-31-(h>>1);
  for(const m of [-1,1])S.forEach((h,i)=>{const x=m<0?-7-i:-2+i;z.r(x-1,oben(h)-1,3,h+2,f.k)});
  for(const m of [-1,1])S.forEach((h,i)=>{const x=m<0?-7-i:-2+i,y=oben(h);z.r(x,y,1,h,A);z.r(x,y,1,i>1?2:1,H);z.r(x,y+h-1,1,1,T);if(i<4){z.r(x,-32-(i>>1),1,1,T);z.r(x,-29+(i>>1),1,1,T);z.r(x,-31,1,1,H)}else z.r(x,y+1,1,h-2,m<0?H:T)});
  z.r(-7,-35,6,9,f.k);z.r(-6,-34,4,7,R);z.r(-6,-34,4,1,RH);z.r(-6,-34,1,7,RH);z.r(-3,-33,1,6,'#7a2a1f');z.r(-6,-32,4,1,G);z.r(-6,-29,4,1,G);z.r(-6,-32,1,1,GH);z.r(-6,-29,1,1,GH)}
});
