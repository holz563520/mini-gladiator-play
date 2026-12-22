// NB016 Kingfisher Row (verstärkter Gürtel 6+). Emailplatten in Silber, blau wie Eisvogelfedern, in der Mitte eine hohe Platte mit orangem Stein; darunter Silberkettchen mit blauen Tropfen, abwechselnd kurz und lang.
AT3ARSENALBILD.neu('nb016',{
 satz:'Blue as the lips of the last owner.',
 deckt:true,
 guertel(z,q,back){const f=z.f,p=z.p,S='#c9d4da',SH='#f4fafc',SD='#7d8b94',B='#1f6fa8',BH='#55bbe0',BD='#123f66',O='#e8893a';
  const tropfen=(x,l,gross)=>{const y=-27;z.r(x-1,y-1,3,l+2,f.k);for(let j=0;j<l;j++)z.r(x,y+j,1,1,j%2?SD:SH);const Y=y+l;z.r(x-2,Y-1,5,gross?7:5,f.k);z.r(x-1,Y+(gross?6:4),3,1,f.k);
   z.r(x,Y-1,1,1,S);z.r(x-1,Y,3,gross?5:3,B);z.r(x-1,Y,1,gross?4:2,BH);z.r(x,Y,1,1,SH);z.r(x+1,Y+2,1,gross?3:1,BD);z.r(x,Y+(gross?5:3),1,1,S)};
  const L=back?[[-8,3,0],[-4,3,0],[0,3,0],[4,3,0],[8,3,0]]:[[-10,3,0],[-7,7,1],[-3,4,0],[0,8,1],[3,4,0],[7,7,1],[10,3,0]];
  for(const n of [0,2,1]){z.teil('behang',n,-27);L.filter(e=>(e[0]<-3.5?0:e[0]>3.5?2:1)===n).forEach(e=>tropfen(...e))}
  z.teil('band');p.band(z,-35,9,S,{hell:SH,dunkel:SD});
  for(const x of back?[-9,-4,1,6]:[-9,-5,3,7]){const b=back?4:3;z.r(x-1,-34,b+1,7,SD);z.r(x,-33,b,5,B);z.r(x,-33,b,2,BH);z.r(x,-33,1,1,'#bfeaf6');z.r(x+b-1,-30,1,2,BD);z.r(x+(b>>1),-32,1,1,SH);z.r(x+(b>>1)-1,-31,1,1,SH);z.r(x+(b>>1),-30,1,1,B)}
  if(back)return;
  // Mittelplatte: hoch, Silberrand, drei Federreihen, oranger Stein
  z.r(-4,-38,8,2,f.k);z.r(-5,-37,10,13,f.k);z.r(-3,-24,6,1,f.k);z.r(-4,-36,8,11,S);z.r(-3,-37,6,1,SH);z.r(-4,-36,1,11,SH);z.r(3,-35,1,10,SD);z.r(-4,-25,8,1,SD);
  z.r(-3,-35,6,9,B);z.r(-3,-35,6,2,BH);z.r(-3,-33,1,2,BH);z.r(2,-33,1,2,BH);z.r(-3,-28,6,2,BD);for(const x of [-3,-1,1])z.r(x,-27,1,1,B);
  z.r(-2,-33,4,5,f.k);z.r(-1,-33,2,5,O);z.r(-2,-32,4,3,O);z.r(-1,-32,1,2,'#ffd2a0');z.r(0,-29,1,1,'#a4521c');z.r(1,-31,1,2,'#c2662a')}
});
