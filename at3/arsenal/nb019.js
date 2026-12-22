// NB019 Lucky Shoes (Metall 0+): Hufeisen auf einem Eisenband, das vordere hängt nur noch an einem Draht.
AT3ARSENALBILD.neu('nb019',{
 satz:'The horse was not consulted.',
 guertel(z,q,back){const f=z.f,p=z.p,E='#8f8172',F={h:'#d6c8b0',m:'#a89a87',n:'#74685b',d:'#5a5047',K:'#2a211b',r:'#a2552f'};
  const EISEN=['.hhhhhh.','hhmmmmmn','hmKKKKmn','hdKKKKdn','hmKKKKmn','hdKKKKdn','hmKKKKmn','.mnKKmn.'],ROST=['.hhhhhh.','hhmmrrmn','hmKKKKrn','hdKKKKdn','hmKKKKmn','rdKKKKdn','rmKKKKmn','.mnKKmn.'];
  if(!back){z.teil('behang',1,-27);p.karte(z,-4,-25,['.hhhhhh.','hhmmmmmn','hmm..mmn','hd....dn','hm....mn','hd....dr','hm....rn','hmm..mmn','.mn..mn.'],F,f.k)}
  z.teil('band');p.band(z,-32,5,'#6b5a4a');for(let x=-9;x<10;x+=3)z.r(x,-30+(x&1),2,1,x%2?'#8d4a2c':'#584737');
  for(const x of [-13,5])p.karte(z,x,-34,x<0?EISEN:ROST,F,f.k);
  if(back){p.karte(z,-4,-34,EISEN,F,f.k);return}
  // Nagel und Drahtschlaufe für das lose Eisen
  z.r(-2,-32,4,3,f.k);z.r(-1,-31,2,1,'#f4ead4');z.r(-1,-30,2,1,F.m);z.r(-3,-30,1,6,'#c9b48a');z.r(2,-30,1,6,'#97815c');z.r(-2,-30,1,1,'#c9b48a');z.r(1,-30,1,1,'#97815c')}
});
