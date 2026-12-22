// NB003 Wolf Tax (Leder 2+). Vorbild: Fellgurte und Wolfsfelle, wie sie die Velites der frühen Legion trugen. Fellrolle rundum, Lederband mit Reißzähnen darüber, an der Hüfte hängt der Schweif.
AT3ARSENALBILD.neu('nb003',{
 satz:'The wolf filed an appeal. Denied.',
 guertel(z,q,back){const f=z.f,A='#5a524b',B='#877d72',C='#aea495',D='#ded6c6';
  // Schweif: buschig, zottige Ränder, dunkle Spitze
  const s=back?-1:1,X=(x,b)=>back?-x-b:x,R=(x,y,b,h,c)=>z.r(X(x,b),y,b,h,c),W=[[-9,3],[-10,4],[-11,6],[-10,5],[-12,7],[-11,6],[-12,7],[-11,5],[-11,6],[-10,4],[-10,3],[-9,2],[-9,1]];
  z.teil('behang',back?2:0,-26);W.forEach(([x,b],i)=>R(x-1,-27+i,b+2,i>11?2:3,f.k));
  W.forEach(([x,b],i)=>{const y=-26+i,sp=i>8;R(x,y,b,1,sp?'#38322f':B);if(b>2){R(x+b-1,y,1,1,sp?'#231f1d':A);R(x+1,y,b>5?2:1,1,sp?A:i%3===2?C:D);if(b>5)R(x+4,y,1,1,i%2?C:A)}});
  // Fellrolle: Zotten laufen spitz aus, oben kurz, unten lang
  z.teil('band');const U=[5,7,6,8,5,7,8,6],T=i=>U[(i*3+(back?2:0))%8];
  for(let x=-12;x<12;x++){const t=(x+12)%3,o=(x+12)/3|0;z.r(x-1,-35-(t===1&&o%2?1:0),3,9,f.k)}
  for(let i=0;i<8;i++)for(let j=0;j<T(i)-1;j++){const b=j<3?4:j<5?3:2;z.r(-13+i*3+(j>4?1:0),-29+j,b+(j>4?1:1),2,f.k)}
  z.r(-12,-34,24,9,B);for(let x=-12;x<12;x++){const t=(x+12)%3,o=(x+12)/3|0;if(t===1&&o%2)z.r(x,-35,1,1,D);z.r(x,-34,1,3,t===0?C:t===1?D:B);if(t===2)z.r(x,-33,1,2,A)}
  for(let i=0;i<8;i++){const x=-12+i*3,l=T(i)-2;for(let j=0;j<l;j++){const b=j<l-2?3:j<l-1?2:1;z.r(x,-28+j,b,1,j>l-3?A:B);z.r(x+(j%4>2?1:0),-28+j,1,1,j>l-3?B:i%2?D:C);if(b>2)z.r(x+2,-28+j,1,1,A)}}
  // Lederband drückt das Fell ein
  z.r(-12,-32,24,5,'#2a201a');z.r(-11,-31,22,3,f.led);z.r(-11,-31,22,1,f.ledh);z.r(-11,-29,22,1,f.ledd);for(let x=-10;x<11;x+=4)z.r(x,-30,1,1,'#d9b47c');
  if(back)return;
  // zwei Reißzähne als Schließe
  z.r(-4,-34,9,5,f.k);z.r(-4,-30,4,6,f.k);z.r(1,-30,4,6,f.k);z.r(-3,-33,7,3,'#8a5a34');z.r(-3,-33,7,1,'#c98f5c');z.r(-3,-31,7,1,'#5f3b20');z.r(0,-33,1,2,f.gold);
  [-3,2].forEach(x=>{z.r(x,-30,2,3,'#f5ecd2');z.r(x,-30,1,4,'#fffaea');z.r(x+1,-28,1,1,'#cbb98d');z.r(x,-26,1,1,'#e2d3ab')})}
});
