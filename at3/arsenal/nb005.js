// NB005 Kidney Bill (Leder 4+). Vorbild: gefütterte Nierengurte der Wagenlenker und Gewichtheber. An den Seiten hochgezogen, vorn mit heller Schnur über Goldösen geschnürt, hinten eine Rückenlasche.
AT3ARSENALBILD.neu('nb005',{
 satz:'Two kidneys, one invoice.',
 guertel(z,q,back){const f=z.f,L=f.led,H=f.ledh,T=f.ledd,B=f.bes,BH=f.besh,S='#e8dbb6',SD='#a8966a';
  // Schnurenden mit Goldspitzen, verschieden lang
  if(!back)[[-3,10,0],[1,7,2]].forEach(([x,l,n])=>{z.teil('behang',n,-26);z.r(x-1,-29,4,l+4,f.k);z.r(x,-29,2,l+1,S);for(let y=-28;y<-29+l;y+=2)z.r(x+1,y,1,1,SD);z.r(x,-28+l,2,2,B);z.r(x,-28+l,1,1,BH)});
  z.teil('band');
  // Umriss: Mitte niedrig, Seiten in Stufen hoch; von hinten umgekehrt
  const o=x=>{const a=x<0?-1-x:x;return back?(a<4?-37:a<6?-36:a<8?-35:-34):(a<4?-33:a<6?-34:a<8?-36:-37)},u=x=>{const a=x<0?-1-x:x;return a>7&&!back?-24:-25};
  for(let x=-11;x<11;x++)z.r(x-1,o(x)+0-1+1-1,3,u(x)-o(x)+2,f.k);
  for(let x=-11;x<11;x++){const y=o(x),e=u(x);z.r(x,y,1,e-y,L);z.r(x,y,1,1,BH);z.r(x,y+1,1,1,B);z.r(x,e-1,1,1,B);z.r(x,y+2,1,1,H)}
  // Steppung der Polster: ruhige Rauten, an jeder Kreuzung ein Goldknopf
  const N=z.p.mix(L,T,.55);for(let x=-10;x<11;x++){const a=x<0?-1-x:x;if(a>9||!back&&a<5)continue;for(let y=o(x)+3;y<u(x)-1;y++){const p=(x+y+66)%6===0,m=(x-y+66)%6===0;if(p||m)z.r(x,y,1,1,p&&m?B:N)}}
  if(back)return;
  // Schnürung: drei Lagen heller Schnur über dem dunklen Spalt, Goldösen
  z.r(-4,-32,8,6,T);z.r(-2,-33,4,8,f.k);
  [-32,-30,-28].forEach(y=>{z.r(-4,y,8,1,'#fff6dc');z.r(-3,y+1,6,1,SD);z.r(-6,y,2,1,BH);z.r(4,y,2,1,BH);z.r(-6,y+1,2,1,B);z.r(4,y+1,2,1,B)});
  // Schleife
  z.r(-4,-27,8,4,f.k);z.r(-3,-26,2,2,S);z.r(1,-26,2,2,S);z.r(-1,-26,2,2,'#fff6dc');z.r(-3,-25,1,1,SD);z.r(2,-25,1,1,SD)}
});
