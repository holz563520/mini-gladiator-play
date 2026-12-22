// NB022 Personal Space (Metall 3+): Eisenband mit Dornen ringsum, darunter zwei Reifen, auch deren Enden sind spitz.
AT3ARSENALBILD.neu('nb022',{
 satz:'Politely enforced.',
 deckt:true,
 guertel(z,q,back){const f=z.f,p=z.p,W='#f4fffb',D=p.tief(f.met,.35);
  p.riemen(z,4,-20,5,'#4a3a30',f.kan,{ab:5,spitz:1});
  z.teil('band');p.reifen(z,2,-29,4,f.met,f.kan,1);
  const seite=(y,x,l)=>{for(const s of [-1,1]){const X=i=>s<0?-x-1-i:x+i;for(let i=0;i<l;i++){const h=i<l-2?3:1;z.r(X(i),y-(h>>1)-1,1,h+2,f.k)}for(let i=0;i<l-1;i++){const h=i<l-3?3:1;z.r(X(i),y-(h>>1),1,h,i<l-3?f.met:f.kan);z.r(X(i),y-(h>>1),1,1,i>1?W:f.kan)}}};
  p.band(z,-35,7,p.tief(f.met,.22),{hell:f.kan});
  seite(-32,10,4);seite(-26,11,3);
  // Dornen von vorn: dunkler Teller, Kegel mit hellem Grat
  for(const x of [-8,-3,2,7]){z.r(x-2,-34,5,5,f.k);z.r(x-1,-35,3,7,f.k);p.karte(z,x-1,-34,['.h.','hhm','hmd','mdd','.d.'],{h:f.kan,m:f.met,d:D});z.r(x,-33,1,2,W)}
  for(const x of [-6,5])for(const y of [-27,-23]){z.r(x,y,1,1,f.kan)}
  if(!back){z.r(0,-28,1,7,f.kan);z.r(1,-28,1,7,D)}}
});
