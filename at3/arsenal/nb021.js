// NB021 Iron Petals (Metall 2+): zwei Lagen Eisenblätter als Schurz, jedes läuft in eine Klinge aus; vorn eine Blüte als Schnalle.
AT3ARSENALBILD.neu('nb021',{
 satz:'He loves me. He loves me not. He bleeds.',
 deckt:true,
 guertel(z,q,back){const f=z.f,p=z.p,H=p.hell(f.met,.45),D=p.tief(f.met,.3),DD=p.tief(f.met,.5);
  const blatt=(cx,l,hinten)=>{z.teil('behang',cx<-4?0:cx>4?2:1,-27);const L=[];for(let j=0;j<l;j++)L.push(j<1?'.hmd.':j<l-4?'hmmmd':j<l-2?'.hmd.':'..h..');
   p.karte(z,cx-2,-28,L,hinten?{h:f.met,m:D,d:DD}:{h:H,m:f.met,d:D},f.k);
   // Blattader und Niet
   if(!hinten){z.r(cx,-23,1,l-7,p.hell(H,.4));z.r(cx+1,-23,1,l-9,D);z.r(cx,-25,1,1,f.besh)}};
  for(const x of [-11,-6,0,6,11])blatt(x,Math.abs(x)>9?10:15,true);
  for(const x of [-9,-3,3,9])blatt(x,Math.abs(x)>5?12:13,false);
  z.teil('band');p.band(z,-33,6,f.met,{hell:H});z.r(-10,-31,20,1,f.bes);z.r(-10,-30,20,1,p.tief(f.bes,.3));for(let x=-9;x<10;x+=3)z.r(x,-29,1,1,D);
  if(back)return;
  p.karte(z,-4,-35,['...hh...','.hhmmhh.','.hmbbmd.','hmbggbmd','hmbggbmd','.hmbbmd.','.dhmmdd.','...dd...'],{h:H,m:f.met,d:D,b:f.besd,g:f.besh},f.k)}
});
