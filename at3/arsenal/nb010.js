// NB010 Jailer's Spare (verstärkter Gürtel 0+). Riemen mit großem Eisenring, daran sechs alte Schlüssel, abwechselnd kurz und lang, jeder mit anderem Bart. Vorbild: römische Hebe- und Drehschlüssel am Ring.
AT3ARSENALBILD.neu('nb010',{
 satz:'None of the keys fit anything he owns.',
 deckt:true,
 guertel(z,q,back){const f=z.f,p=z.p,G='#d8a640',E='#c9c3b4',R='#b0653c';
  // Schlüssel: Griffring, Schaft, Bart; [Mitte, Oberkante, Unterkante, Farbe, Bart]
  const key=([x,o,u,c,bart])=>{const h=p.hell(c,.45),d=p.tief(c,.35);z.r(x-2,o-1,5,5,f.k);z.r(x-1,o+3,3,u-o-2,f.k);z.r(x,u-5,4,6,f.k);
   z.r(x-1,o,3,3,c);z.r(x-1,o,3,1,h);z.r(x,o+1,1,1,f.k);z.r(x,o+3,1,u-o-3,c);z.r(x,o+3,1,2,h);
   z.r(x+1,u-1,2,1,c);if(bart>0)z.r(x+1,u-3,2,1,c);if(bart>1)z.r(x+2,u-2,1,1,d);z.r(x,u-1,1,1,d)};
  if(!back)[[[-10,-26,-16,G,1],[-7,-24,-12,E,2]],[[-4,-22,-15,R,0],[-1,-22,-12,G,1]],[[2,-24,-15,E,1],[5,-26,-13,R,2]]].forEach((L,i)=>{z.teil('behang',i,-26);L.forEach(key)});
  if(back)p.riemen(z,3,-27,8,f.led,f.met,{b:3,ab:6});
  z.teil('band');p.band(z,-33,5,f.led);for(const x of [-9,-5,3,7]){z.r(x,-31,2,2,f.met);z.r(x,-31,1,1,f.kan);z.r(x+1,-30,1,1,f.metd)}
  if(back){z.r(-2,-34,4,7,f.k);z.r(-1,-33,2,5,f.ledh);z.r(-1,-31,2,1,f.kan);return}
  // Eisenring, innen offen
  const ring=(R1,R2,c)=>{for(let j=-R1;j<=R1;j++){const w=Math.round(Math.sqrt((R1+.4)*(R1+.4)-j*j)),v=Math.abs(j)<=R2?Math.round(Math.sqrt((R2+.4)*(R2+.4)-j*j)):-1,X=-2,y=-26+j,C=typeof c==='function'?c(j):c;if(v<0)z.r(X-w,y,2*w+1,1,C);else{z.r(X-w,y,w-v,1,C);z.r(X+v+1,y,w-v,1,C)}}};
  ring(7,3,f.k);ring(6,4,j=>j<-2?'#e4dfd2':j>3?'#77736a':'#a8a396');
  // Lasche, die den Ring am Riemen hält
  z.r(-5,-35,7,6,f.k);z.r(-4,-34,5,4,f.ledh);z.r(-4,-34,5,1,p.hell(f.ledh,.3));z.r(-4,-31,5,1,f.ledd);z.r(-2,-33,1,1,f.kan)}
});
