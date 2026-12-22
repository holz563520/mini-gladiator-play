// NB008 Purple Knot (Leder 6++). Vorbild: Herkulesknoten (nodus herculaneus) an griechischem Goldschmuck: zwei ineinander gelegte Schlaufen aus Gold. Purpurleder, zwei lange Enden mit Lorbeernaht.
AT3ARSENALBILD.neu('nb008',{
 satz:'Only one man could untie it. He is under it.',
 guertel(z,q,back){const f=z.f,P='#6f2c80',PH='#a45bb4',PD='#3d1549',G='#e8b942',H='#fff3b8',D='#9c6a22';
  // zwei breite Enden: Goldsaum, Lorbeerzweig, Quaste
  if(!back)[[-8,14,0],[3,12,2]].forEach(([x,l,n])=>{z.teil('behang',n,-26);z.r(x-1,-29,7,l+2,f.k);z.r(x,-29,5,l,P);z.r(x,-29,1,l,PH);z.r(x+4,-29,1,l,PD);
   for(let y=-25;y<-31+l;y+=3){z.r(x+2,y,1,3,D);z.r(x+1,y,1,1,H);z.r(x+3,y+1,1,1,G);z.r(x+1,y+1,1,1,G)}
   z.r(x,-31+l,5,1,H);z.r(x,-30+l,5,1,G);z.r(x-1,-29+l,7,3,f.k);for(let i=0;i<5;i++)z.r(x+i,-29+l,1,i%2?1:2,i%2?D:G)});
  // Gurt: Goldkanten, darauf Lorbeerblätter zu Paaren
  z.teil('band');z.r(-11,-36,22,11,f.k);z.r(-10,-35,20,9,P);z.r(-10,-35,20,1,H);z.r(-10,-34,20,1,G);z.r(-10,-33,20,1,PH);z.r(-10,-27,20,1,G);z.r(-10,-26,20,1,D);
  z.r(-10,-30,20,1,D);for(let x=-10;x<10;x+=4){z.r(x+1,-32,1,1,H);z.r(x+2,-31,2,1,G);z.r(x+2,-29,2,1,G);z.r(x+1,-28,1,1,H)}
  if(back)return;
  // Knoten: zwei dicke Goldstränge, zweimal gekreuzt (links liegt der eine vorn, rechts der andere), außen zur Schlaufe geschlossen, in der Mitte ein Amethyst
  z.r(-11,-37,22,12,f.k);z.r(-10,-36,20,10,P);z.r(-10,-36,20,1,PD);z.r(-10,-27,20,1,PD);
  const y=(x,s)=>Math.round(-32-s*4*Math.cos((x+.5)*Math.PI/10)),strang=(s,a,b)=>{for(let x=a;x<b;x++)z.r(x,y(x,s)-1,1,4,f.k);for(let x=a;x<b;x++){const o=y(x,s),v=y(x-1,s),n=Math.min(o,v),h=Math.abs(o-v)>1&&x>a?1:0;z.r(x,o-(v<o?h:0),1,2+h,G);z.r(x,o-(v<o?h:0),1,1,H);z.r(x,o+1+(v>o?h:0),1,1,D)}};
  strang(1,-10,10);strang(-1,-10,10);strang(1,1,8);
  // geschlossene Enden
  [-11,9].forEach(x=>{z.r(x-1,-36,4,10,f.k);z.r(x,-35,2,8,G);z.r(x,-35,1,7,H);z.r(x+1,-34,1,7,D)});
  // Amethyst im mittleren Auge
  z.p.scheibe(z,0,-32,2,'#a040b8');z.r(-1,-34,2,1,'#f3c6fa');z.r(-2,-33,1,1,'#d58be4');z.r(1,-31,1,1,'#6d2482')}
});
