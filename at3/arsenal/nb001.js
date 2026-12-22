// NB001 Clean Bandage (Leder 0+). Vorbild: Leinenbinden der Faustkämpfer und Wagenlenker (fasciae), mehrfach schräg um den Bauch gewickelt. Ein Fleck, zwei lose Enden an der Hüfte.
AT3ARSENALBILD.neu('nb001',{
 satz:'It was clean when he put it on.',
 guertel(z,q,back){const f=z.f,L='#d6caa8',H='#efe6c8',S='#b3a57e',T='#81744f';
  // lose Enden: ein langes, ein kurzes, unten ausgefranst
  if(!back)[[-9,14,4,0],[-4,8,3,1]].forEach(([x,l,b,i])=>{z.teil('behang',i,-26);z.r(x-1,-29,b+2,l+2,f.k);z.r(x,-29,b,l+1,L);z.r(x,-29,1,l+1,H);z.r(x+b-1,-29,1,l,S);
   for(let y=-20;y<-29+l-2;y+=5)z.r(x+1,y,b-2,1,S);if(i===0){z.r(x+1,-20,2,3,'#b9705a');z.r(x+2,-19,1,1,'#8e2f28')}
   z.r(x,-28+l,1,2,L);z.r(x+2,-28+l,1,b>3?3:1,H)});
  z.teil('band');z.r(-11,-35,22,10,f.k);z.r(-10,-34,20,8,L);
  // breite, flach ansteigende Wicklungen: Licht oben, darunter die Falte
  for(let x=-10;x<10;x++)for(let y=0;y<8;y++){const u=(y*3+(back?-x:x)+42)%12;if(u<3)z.r(x,-34+y,1,1,H);else if(u>8)z.r(x,-34+y,1,1,u>10?T:S)}
  // ungleiche Kante
  [-8,-1,5].forEach(x=>z.r(x,-35,3,1,H));[-6,3].forEach(x=>z.r(x,-26,4,1,S));
  if(back)return;
  // der Fleck, zur Mitte dunkler
  z.r(3,-32,5,4,'#b9705a');z.r(4,-33,3,6,'#b9705a');z.r(4,-32,3,4,'#9a3a30');z.r(5,-31,1,2,'#6a1d1b');z.r(8,-30,1,1,'#c9967c');z.r(2,-29,1,1,'#c9967c');
  // Knoten: runder Wulst, quer eingeschnürt
  z.r(-8,-34,6,9,'#4d422c');z.r(-9,-33,8,7,'#4d422c');z.r(-7,-33,4,7,L);z.r(-8,-32,6,5,L);z.r(-7,-33,4,1,H);z.r(-8,-32,2,1,H);z.r(-6,-32,2,5,H);z.r(-4,-32,1,5,S);z.r(-7,-31,1,3,T);z.r(-3,-30,1,2,T);z.r(-7,-27,4,1,S)}
});
