// NB011 Chain of Custody (verstärkter Gürtel 1+). Leder mit drei Eisenplatten, darunter zwei kurze Ketten und eine lange im Bogen; an der langen hängt noch eine offene Handschelle.
AT3ARSENALBILD.neu('nb011',{
 satz:'It has passed through many hands. Some still attached.',
 deckt:true,
 guertel(z,q,back){const f=z.f,p=z.p,E=f.met;
  z.teil('behang',0,-27);p.kette(z,-10,-1,-27,back?5:3,p.tief(E,.1));
  z.teil('behang',2,-27);p.kette(z,1,10,-27,back?5:3,p.tief(E,.1));
  if(!back){z.teil('behang',1,-27);p.kette(z,-10,10,-26,9,f.kan);
   // offene Handschelle: Bügel mit Gelenk, rechts klafft er
   z.r(-4,-18,9,7,f.k);z.r(-3,-17,7,5,E);z.r(-3,-17,7,1,f.kan);z.r(-3,-17,1,4,f.kan);z.r(-2,-16,5,3,f.k);z.r(-1,-16,3,2,p.tief(f.led,.35));z.r(3,-15,2,2,f.k);z.r(1,-13,3,1,f.metd);z.r(0,-18,1,1,f.kan)}
  z.teil('band');p.band(z,-32,6,f.led);
  for(const x of back?[-9,-2,5]:[-10,-2,6]){const b=x===-2?5:4;p.schnalle(z,x,-32,b,6,E);z.r(x,-32,1,6,p.hell(E,.3));z.r(x+b-1,-31,1,5,p.tief(E,.25));z.r(x+1,-29,b-2,1,f.metd);z.r(x+1,-28,b-2,1,p.hell(E,.35))}
  if(back)return;
  // Ringe, an denen die Ketten hängen
  for(const x of [-5,3]){z.r(x,-31,3,4,f.k);z.r(x+1,-30,1,1,f.kan);z.r(x+1,-28,1,1,f.kan)}z.r(-1,-31,3,1,f.bes)}
});
